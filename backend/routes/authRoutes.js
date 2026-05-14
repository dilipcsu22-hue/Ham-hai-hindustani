const express        = require("express");
const rateLimit      = require("express-rate-limit");
const router         = express.Router();
const {
  sendOTP, register, loginWithOTP, adminLogin, refreshToken, logout, getMe,
} = require("../controllers/authController");
const { protect } = require("../middleware/authMiddleware");

const otpLimiter = rateLimit({
  windowMs: 10 * 60 * 1000, max: 5,
  message: { success: false, message: "बहुत अधिक OTP अनुरोध। 10 मिनट बाद प्रयास करें।" },
  standardHeaders: true, legacyHeaders: false,
});

// Public
router.post("/send-otp",     otpLimiter, sendOTP);
router.post("/register",     register);
router.post("/login",        loginWithOTP);
router.post("/admin-login",  adminLogin);
router.post("/refresh",      refreshToken);

// Protected
router.post("/logout",  protect, logout);
router.get("/me",       protect, getMe);

module.exports = router;
