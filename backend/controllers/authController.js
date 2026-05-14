const User = require("../models/User");
const OTP = require("../models/OTP");
const { generateOTP, sendSMSOTP, sendEmailOTP } = require("../utils/sendOTP");
const { generateAccessToken, generateRefreshToken, verifyRefreshToken } = require("../utils/generateToken");
const bcrypt = require("bcryptjs");
const logger = require("../utils/logger");

// ─── Send OTP ─────────────────────────────────────────────────────────────────
const sendOTP = async (req, res) => {
  try {
    const { contact, type, purpose } = req.body;
    if (!contact || !type || !purpose) {
      return res.status(400).json({ success: false, message: "contact, type और purpose आवश्यक हैं।" });
    }
    if (type === "mobile" && !/^[6-9]\d{9}$/.test(contact)) {
      return res.status(400).json({ success: false, message: "10 अंक का सही मोबाइल नंबर दर्ज करें।" });
    }
    if (type === "email" && !/^\S+@\S+\.\S+$/.test(contact)) {
      return res.status(400).json({ success: false, message: "सही email address दर्ज करें।" });
    }

    // Invalidate old OTPs
    await OTP.updateMany(
      { contact, type, purpose, isUsed: false },
      { isUsed: true }
    );

    const otp = generateOTP();
    let user = null;

    if (purpose === "login") {
      user = type === "mobile"
        ? await User.findOne({ mobile: contact })
        : await User.findOne({ email: contact });
      if (!user) {
        return res.status(404).json({ success: false, message: "यह account registered नहीं है। कृपया पहले register करें।" });
      }
    }

    const otpDoc = new OTP({ contact, type, purpose, otpHash: otp });
    await otpDoc.save();

    if (type === "mobile") {
      await sendSMSOTP(contact, otp);
    } else {
      await sendEmailOTP(contact, otp, user?.name || "");
    }

    logger.info(`OTP sent | ${type}: ${contact} | purpose: ${purpose}`);
    res.json({
      success: true,
      message: `OTP ${type === "mobile" ? `+91-${contact}` : contact} पर भेजा गया।`,
      expiresIn: 600,
    });
  } catch (err) {
    logger.error(`sendOTP error: ${err.message}`);
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─── Register ─────────────────────────────────────────────────────────────────
const register = async (req, res) => {
  try {
    const { name, email, mobile, otp, otpType } = req.body;
    if (!name || !otp || !otpType) {
      return res.status(400).json({ success: false, message: "name, otp और otpType आवश्यक हैं।" });
    }
    if (!email && !mobile) {
      return res.status(400).json({ success: false, message: "Email या Mobile में से एक आवश्यक है।" });
    }
    const contact = otpType === "mobile" ? mobile : email;

    // Verify OTP
    const otpDoc = await OTP.findOne({
      contact,
      type: otpType,
      purpose: "register",
      isUsed: false,
      expiresAt: { $gt: new Date() },
    }).sort({ createdAt: -1 });

    if (!otpDoc) {
      return res.status(400).json({ success: false, message: "OTP नहीं मिला। नया OTP माँगें।" });
    }

    const result = await otpDoc.verifyOTP(otp);
    if (!result.valid) {
      return res.status(400).json({ success: false, message: result.message });
    }

    // Check duplicate
    if (email) {
      const emailExists = await User.findOne({ email: email.toLowerCase() });
      if (emailExists) return res.status(409).json({ success: false, message: "यह Email पहले से registered है।" });
    }
    if (mobile) {
      const mobileExists = await User.findOne({ mobile });
      if (mobileExists) return res.status(409).json({ success: false, message: "यह Mobile नंबर पहले से registered है।" });
    }

    const user = await User.create({
      name: name.trim(),
      email: email?.toLowerCase(),
      mobile,
      isEmailVerified: otpType === "email",
      isMobileVerified: otpType === "mobile",
    });

    const accessToken = generateAccessToken({ id: user._id, role: user.role });
    const refreshToken = generateRefreshToken({ id: user._id });
    user.refreshToken = refreshToken;
    user.lastLogin = new Date();
    user.loginCount += 1;
    await user.save();

    res.status(201).json({
      success: true,
      message: "Registration सफल! हम हैं हिंदुस्तानी में आपका स्वागत है! 🇮🇳",
      accessToken,
      refreshToken,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        mobile: user.mobile,
        role: user.role,
        subscription: user.subscription,
      },
    });
  } catch (err) {
    logger.error(`Register error: ${err.message}`);
    res.status(500).json({ success: false, message: "Registration failed। पुनः प्रयास करें।" });
  }
};

// ─── Login with OTP ───────────────────────────────────────────────────────────
const loginWithOTP = async (req, res) => {
  try {
    const { contact, otp, type } = req.body;

    const otpDoc = await OTP.findOne({
      contact,
      type,
      purpose: "login",
      isUsed: false,
      expiresAt: { $gt: new Date() },
    }).sort({ createdAt: -1 });

    if (!otpDoc) {
      return res.status(400).json({ success: false, message: "OTP नहीं मिला या expire हो गया। नया OTP माँगें।" });
    }

    const result = await otpDoc.verifyOTP(otp);
    if (!result.valid) return res.status(400).json({ success: false, message: result.message });

    const user = type === "mobile"
      ? await User.findOne({ mobile: contact })
      : await User.findOne({ email: contact });

    if (!user) return res.status(404).json({ success: false, message: "User नहीं मिला।" });
    if (!user.isActive) return res.status(403).json({ success: false, message: "Account निष्क्रिय है।" });

    // Mark verified
    if (type === "mobile") user.isMobileVerified = true;
    else user.isEmailVerified = true;

    const accessToken = generateAccessToken({ id: user._id, role: user.role });
    const refreshToken = generateRefreshToken({ id: user._id });
    user.refreshToken = refreshToken;
    user.lastLogin = new Date();
    user.loginCount += 1;
    await user.save();

    res.json({
      success: true,
      message: `लॉग इन सफल! नमस्ते ${user.name}!`,
      accessToken,
      refreshToken,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        mobile: user.mobile,
        role: user.role,
        subscription: user.subscription,
        isPremium: user.isPremium,
      },
    });
  } catch (err) {
    logger.error(`Login error: ${err.message}`);
    res.status(500).json({ success: false, message: "Login failed। पुनः प्रयास करें।" });
  }
};

// ─── Admin Login ──────────────────────────────────────────────────────────────
const adminLogin = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (
      email !== process.env.ADMIN_EMAIL ||
      password !== process.env.ADMIN_PASSWORD
    ) {
      logger.warn(`Failed admin login attempt: ${email}`);
      return res.status(401).json({ success: false, message: "Email या Password गलत है।" });
    }
    const token = generateAccessToken({ id: "admin", role: "admin", email });
    res.json({
      success: true,
      message: "Admin login सफल!",
      accessToken: token,
      admin: { email, role: "admin", name: "Admin" },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─── Refresh Token ────────────────────────────────────────────────────────────
const refreshToken = async (req, res) => {
  try {
    const { refreshToken: token } = req.body;
    if (!token) return res.status(400).json({ success: false, message: "Refresh token आवश्यक है।" });

    const decoded = verifyRefreshToken(token);
    const user = await User.findById(decoded.id);

    if (!user || user.refreshToken !== token) {
      return res.status(401).json({ success: false, message: "Invalid refresh token।" });
    }

    const newAccessToken = generateAccessToken({ id: user._id, role: user.role });
    const newRefreshToken = generateRefreshToken({ id: user._id });
    user.refreshToken = newRefreshToken;
    await user.save();

    res.json({ success: true, accessToken: newAccessToken, refreshToken: newRefreshToken });
  } catch (err) {
    res.status(401).json({ success: false, message: "Token refresh failed।" });
  }
};

// ─── Logout ───────────────────────────────────────────────────────────────────
const logout = async (req, res) => {
  try {
    req.user.refreshToken = undefined;
    await req.user.save();
    res.json({ success: true, message: "Logout सफल।" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─── Get Me ───────────────────────────────────────────────────────────────────
const getMe = async (req, res) => {
  res.json({ success: true, user: req.user });
};

module.exports = { sendOTP, register, loginWithOTP, adminLogin, refreshToken, logout, getMe };
