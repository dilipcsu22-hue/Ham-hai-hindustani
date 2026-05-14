const express = require("express");
const router = express.Router();
const { body, validationResult } = require("express-validator");
const rateLimit = require("express-rate-limit");
const User = require("../models/User");
const { sendMobileOTP, sendEmailOTP, verifyOTP } = require("../utils/sendOTP");
const { protect, generateToken } = require("../middleware/auth");

// Rate limiter for OTP requests
const otpLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,   // 10 minutes
  max: 5,
  message: { success: false, message: "बहुत अधिक OTP अनुरोध। 10 मिनट बाद प्रयास करें।" },
});

// ─── POST /api/auth/register ──────────────────────────────────────────────────
router.post(
  "/register",
  [
    body("name").trim().notEmpty().withMessage("नाम आवश्यक है"),
    body("mobile")
      .optional()
      .matches(/^[6-9]\d{9}$/)
      .withMessage("सही मोबाइल नंबर दर्ज करें"),
    body("email").optional().isEmail().withMessage("सही ईमेल दर्ज करें"),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ success: false, errors: errors.array() });
      }

      const { name, email, mobile } = req.body;
      if (!email && !mobile) {
        return res.status(400).json({ success: false, message: "Email या Mobile आवश्यक है" });
      }

      // Check duplicate
      const existing = await User.findOne({ $or: [email ? { email } : null, mobile ? { mobile } : null].filter(Boolean) });
      if (existing) {
        return res.status(400).json({ success: false, message: "यह Email/Mobile पहले से रजिस्टर है" });
      }

      // Create unverified user
      const user = await User.create({ name, email, mobile, isVerified: false });

      // Send OTP
      if (mobile) await sendMobileOTP(mobile, "register");
      else await sendEmailOTP(email, "register");

      res.status(201).json({ success: true, message: "OTP भेजा गया", userId: user._id });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  }
);

// ─── POST /api/auth/send-otp ──────────────────────────────────────────────────
router.post("/send-otp", otpLimiter, async (req, res) => {
  try {
    const { contact, type } = req.body; // type: "mobile" | "email"
    if (!contact || !type) {
      return res.status(400).json({ success: false, message: "contact और type आवश्यक है" });
    }

    if (type === "mobile") {
      if (!/^[6-9]\d{9}$/.test(contact)) {
        return res.status(400).json({ success: false, message: "सही मोबाइल नंबर दर्ज करें" });
      }
      const user = await User.findOne({ mobile: contact });
      if (!user) {
        return res.status(404).json({ success: false, message: "यह नंबर रजिस्टर नहीं है। पहले रजिस्टर करें।" });
      }
      await sendMobileOTP(contact, "login");
    } else {
      if (!/^\S+@\S+\.\S+$/.test(contact)) {
        return res.status(400).json({ success: false, message: "सही ईमेल दर्ज करें" });
      }
      const user = await User.findOne({ email: contact });
      if (!user) {
        return res.status(404).json({ success: false, message: "यह ईमेल रजिस्टर नहीं है। पहले रजिस्टर करें।" });
      }
      await sendEmailOTP(contact, "login");
    }

    res.json({ success: true, message: "OTP भेजा गया" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ─── POST /api/auth/verify-otp ────────────────────────────────────────────────
router.post("/verify-otp", async (req, res) => {
  try {
    const { contact, otp, type, purpose } = req.body;
    if (!contact || !otp || !type) {
      return res.status(400).json({ success: false, message: "सभी फील्ड आवश्यक हैं" });
    }

    await verifyOTP(contact, otp, type);

    // Find or mark verified
    const query = type === "mobile" ? { mobile: contact } : { email: contact };
    const user = await User.findOne(query);
    if (!user) {
      return res.status(404).json({ success: false, message: "उपयोगकर्ता नहीं मिला" });
    }

    if (!user.isVerified) {
      user.isVerified = true;
    }
    user.lastLogin = new Date();
    user.loginCount += 1;
    await user.save();

    const token = generateToken(user._id);
    res.json({
      success: true,
      message: "लॉग इन सफल!",
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        mobile: user.mobile,
        role: user.role,
        subscription: user.subscription,
        isPremium: user.isPremium,
      },
    });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// ─── POST /api/auth/admin-login ───────────────────────────────────────────────
router.post(
  "/admin-login",
  [
    body("email").isEmail().withMessage("ईमेल आवश्यक है"),
    body("password").notEmpty().withMessage("पासवर्ड आवश्यक है"),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ success: false, errors: errors.array() });
      }

      const { email, password } = req.body;
      const admin = await User.findOne({ email, role: "admin" }).select("+password");
      if (!admin || !(await admin.matchPassword(password))) {
        return res.status(401).json({ success: false, message: "गलत Email या Password" });
      }

      admin.lastLogin = new Date();
      await admin.save();
      const token = generateToken(admin._id);

      res.json({
        success: true,
        message: "Admin Login सफल",
        token,
        user: { _id: admin._id, name: admin.name, email: admin.email, role: admin.role },
      });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  }
);

// ─── GET /api/auth/me ─────────────────────────────────────────────────────────
router.get("/me", protect, async (req, res) => {
  const user = await User.findById(req.user._id);
  user.checkSubscription();
  res.json({ success: true, user });
});

// ─── POST /api/auth/logout ────────────────────────────────────────────────────
router.post("/logout", protect, (req, res) => {
  res.clearCookie("token");
  res.json({ success: true, message: "लॉग आउट सफल" });
});

module.exports = router;
