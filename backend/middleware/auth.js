const jwt = require("jsonwebtoken");
const User = require("../models/User");

// ─── Protect Route (any logged-in user) ──────────────────────────────────────
const protect = async (req, res, next) => {
  try {
    const token =
      req.cookies?.token ||
      (req.headers.authorization?.startsWith("Bearer ")
        ? req.headers.authorization.split(" ")[1]
        : null);

    if (!token) {
      return res.status(401).json({ success: false, message: "लॉग इन आवश्यक है" });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select("-password");

    if (!user) {
      return res.status(401).json({ success: false, message: "उपयोगकर्ता नहीं मिला" });
    }

    if (!user.isActive) {
      return res.status(403).json({ success: false, message: "खाता निष्क्रिय कर दिया गया है" });
    }

    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ success: false, message: "टोकन अमान्य है" });
  }
};

// ─── Admin Only ───────────────────────────────────────────────────────────────
const adminOnly = (req, res, next) => {
  if (req.user?.role !== "admin") {
    return res.status(403).json({ success: false, message: "केवल Admin के लिए" });
  }
  next();
};

// ─── Premium Content Gate ─────────────────────────────────────────────────────
const premiumOnly = (req, res, next) => {
  if (req.user?.role === "admin") return next();
  if (!req.user?.isPremium) {
    return res.status(402).json({
      success: false,
      message: "यह सामग्री Premium है। सब्सक्रिप्शन लें।",
      requiresSubscription: true,
    });
  }
  next();
};

// ─── Generate Token ───────────────────────────────────────────────────────────
const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE });

module.exports = { protect, adminOnly, premiumOnly, generateToken };
