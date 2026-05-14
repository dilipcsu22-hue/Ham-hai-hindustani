const express = require("express");
const router = express.Router();
const User = require("../models/User");
const Content = require("../models/Content");
const Payment = require("../models/Payment");
const { protect, adminOnly } = require("../middleware/auth");

// All routes require admin
router.use(protect, adminOnly);

// ─── GET /api/admin/stats ─────────────────────────────────────────────────────
router.get("/stats", async (req, res) => {
  try {
    const [
      totalUsers,
      activeSubscriptions,
      totalContent,
      publicContent,
      totalRevenue,
    ] = await Promise.all([
      User.countDocuments({ role: "user" }),
      User.countDocuments({ "subscription.isActive": true, "subscription.endDate": { $gt: new Date() } }),
      Content.countDocuments(),
      Content.countDocuments({ isPublic: true }),
      Payment.aggregate([
        { $match: { status: "paid" } },
        { $group: { _id: null, total: { $sum: "$amount" } } },
      ]),
    ]);

    const [pdfCount, videoCount, privateContent] = await Promise.all([
      Content.countDocuments({ type: "pdf" }),
      Content.countDocuments({ type: "video" }),
      Content.countDocuments({ isPublic: false }),
    ]);

    res.json({
      success: true,
      stats: {
        users: { total: totalUsers, premium: activeSubscriptions, free: totalUsers - activeSubscriptions },
        content: { total: totalContent, public: publicContent, private: privateContent, pdfs: pdfCount, videos: videoCount },
        revenue: {
          total: totalRevenue[0]?.total || 0,
          totalInRupees: ((totalRevenue[0]?.total || 0) / 100).toFixed(2),
        },
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ─── GET /api/admin/users ─────────────────────────────────────────────────────
router.get("/users", async (req, res) => {
  try {
    const { page = 1, limit = 20, search } = req.query;
    const query = { role: "user" };
    if (search) {
      query.$or = [
        { name: new RegExp(search, "i") },
        { email: new RegExp(search, "i") },
        { mobile: new RegExp(search, "i") },
      ];
    }
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const [users, total] = await Promise.all([
      User.find(query).sort({ createdAt: -1 }).skip(skip).limit(parseInt(limit)).select("-password"),
      User.countDocuments(query),
    ]);
    res.json({ success: true, data: users, total, pages: Math.ceil(total / parseInt(limit)) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ─── PATCH /api/admin/users/:id/toggle-active ────────────────────────────────
router.patch("/users/:id/toggle-active", async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user || user.role === "admin") {
      return res.status(404).json({ success: false, message: "उपयोगकर्ता नहीं मिला" });
    }
    user.isActive = !user.isActive;
    await user.save();
    res.json({ success: true, message: user.isActive ? "उपयोगकर्ता सक्रिय किया" : "उपयोगकर्ता निष्क्रिय किया", isActive: user.isActive });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ─── GET /api/admin/payments ──────────────────────────────────────────────────
router.get("/payments", async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const [payments, total] = await Promise.all([
      Payment.find({ status: "paid" })
        .populate("user", "name email mobile")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit)),
      Payment.countDocuments({ status: "paid" }),
    ]);
    res.json({ success: true, data: payments, total });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
