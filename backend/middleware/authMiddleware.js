const jwt    = require("jsonwebtoken");
const User   = require("../models/User");
const logger = require("../utils/logger");

// ── protect ────────────────────────────────────────────────────────────────────
const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith("Bearer ")) {
      return res.status(401).json({ success: false, message: "लॉग इन आवश्यक है।" });
    }
    const token   = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Admin shortcut (no DB lookup needed)
    if (decoded.role === "admin" && decoded.id === "admin") {
      req.user = { id: "admin", role: "admin", email: decoded.email, name: "Admin" };
      return next();
    }

    const user = await User.findById(decoded.id).select("-password");
    if (!user) return res.status(401).json({ success: false, message: "उपयोगकर्ता नहीं मिला।" });
    if (!user.isActive) return res.status(403).json({ success: false, message: "Account निष्क्रिय है।" });

    req.user = user;
    next();
  } catch (err) {
    logger.warn(`Auth middleware: ${err.message}`);
    res.status(401).json({ success: false, message: "Token अमान्य या expire हो गया।" });
  }
};

// ── adminOnly ──────────────────────────────────────────────────────────────────
const adminOnly = (req, res, next) => {
  if (req.user?.role !== "admin") {
    return res.status(403).json({ success: false, message: "केवल Admin के लिए।" });
  }
  next();
};

// ── premiumOrAdmin ─────────────────────────────────────────────────────────────
const premiumOrAdmin = (req, res, next) => {
  if (req.user?.role === "admin") return next();
  if (!req.user?.isPremium) {
    return res.status(402).json({
      success: false,
      requiresSubscription: true,
      message: "यह Premium सामग्री है। सब्सक्रिप्शन लें।",
    });
  }
  next();
};

module.exports = { protect, adminOnly, premiumOrAdmin };
