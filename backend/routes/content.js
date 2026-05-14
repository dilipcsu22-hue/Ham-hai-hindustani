const express = require("express");
const router = express.Router();
const Content = require("../models/Content");
const { cloudinary, uploadPDF, uploadVideo } = require("../config/cloudinary");
const { protect, adminOnly, premiumOnly } = require("../middleware/auth");

// ─── GET /api/content  (Public list) ─────────────────────────────────────────
router.get("/", protect, async (req, res) => {
  try {
    const { type, subject, search, page = 1, limit = 20, premium } = req.query;
    const isAdmin = req.user?.role === "admin";

    const query = {};

    // Non-admins only see public content
    if (!isAdmin) query.isPublic = true;

    // Filter by type
    if (type && ["pdf", "video"].includes(type)) query.type = type;

    // Filter by subject
    if (subject) query.subject = subject;

    // Search
    if (search) {
      query.$text = { $search: search };
    }

    // Premium filter
    if (premium !== undefined) query.isPremium = premium === "true";

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const [items, total] = await Promise.all([
      Content.find(query)
        .populate("uploadedBy", "name")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit)),
      Content.countDocuments(query),
    ]);

    res.json({
      success: true,
      data: items,
      pagination: {
        total,
        page: parseInt(page),
        pages: Math.ceil(total / parseInt(limit)),
        limit: parseInt(limit),
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ─── POST /api/content/upload/pdf  (Admin) ────────────────────────────────────
router.post(
  "/upload/pdf",
  protect,
  adminOnly,
  uploadPDF.single("file"),
  async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ success: false, message: "PDF फ़ाइल चुनें" });
      }
      const { title, subject, description, tags, isPremium } = req.body;
      if (!title || !subject) {
        return res.status(400).json({ success: false, message: "शीर्षक और विषय आवश्यक है" });
      }

      const content = await Content.create({
        title,
        description,
        subject,
        type: "pdf",
        tags: tags ? JSON.parse(tags) : [],
        fileUrl: req.file.path,
        publicId: req.file.filename,
        fileSize: req.file.size,
        isPremium: isPremium === "true",
        accessLevel: isPremium === "true" ? "premium" : "free",
        isPublic: false,
        uploadedBy: req.user._id,
      });

      res.status(201).json({ success: true, message: "PDF अपलोड हुई", data: content });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  }
);

// ─── POST /api/content/upload/video  (Admin) ─────────────────────────────────
router.post(
  "/upload/video",
  protect,
  adminOnly,
  uploadVideo.single("file"),
  async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ success: false, message: "Video फ़ाइल चुनें" });
      }
      const { title, subject, description, tags, duration, isPremium } = req.body;

      const content = await Content.create({
        title,
        description,
        subject,
        type: "video",
        tags: tags ? JSON.parse(tags) : [],
        fileUrl: req.file.path,
        publicId: req.file.filename,
        thumbnailUrl: req.file.eager?.[0]?.secure_url,
        fileSize: req.file.size,
        duration,
        isPremium: isPremium === "true",
        accessLevel: isPremium === "true" ? "premium" : "free",
        isPublic: false,
        uploadedBy: req.user._id,
      });

      res.status(201).json({ success: true, message: "Video अपलोड हुई", data: content });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  }
);

// ─── PATCH /api/content/:id/toggle-public  (Admin) ───────────────────────────
router.patch("/:id/toggle-public", protect, adminOnly, async (req, res) => {
  try {
    const content = await Content.findById(req.params.id);
    if (!content) return res.status(404).json({ success: false, message: "सामग्री नहीं मिली" });

    content.isPublic = !content.isPublic;
    await content.save();

    res.json({
      success: true,
      message: content.isPublic ? "सामग्री Public की गई" : "सामग्री Private की गई",
      isPublic: content.isPublic,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ─── PATCH /api/content/:id  (Admin update) ──────────────────────────────────
router.patch("/:id", protect, adminOnly, async (req, res) => {
  try {
    const allowed = ["title", "description", "subject", "tags", "isPremium", "accessLevel", "isPublic"];
    const updates = {};
    allowed.forEach((k) => { if (req.body[k] !== undefined) updates[k] = req.body[k]; });

    const content = await Content.findByIdAndUpdate(req.params.id, updates, { new: true });
    if (!content) return res.status(404).json({ success: false, message: "सामग्री नहीं मिली" });

    res.json({ success: true, data: content });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ─── DELETE /api/content/:id  (Admin) ────────────────────────────────────────
router.delete("/:id", protect, adminOnly, async (req, res) => {
  try {
    const content = await Content.findById(req.params.id);
    if (!content) return res.status(404).json({ success: false, message: "सामग्री नहीं मिली" });

    // Delete from Cloudinary
    await cloudinary.uploader.destroy(content.publicId, {
      resource_type: content.type === "video" ? "video" : "raw",
    });

    await content.deleteOne();
    res.json({ success: true, message: "सामग्री हटाई गई" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ─── POST /api/content/:id/download ──────────────────────────────────────────
router.post("/:id/download", protect, async (req, res) => {
  try {
    const content = await Content.findById(req.params.id);
    if (!content || !content.isPublic) {
      return res.status(404).json({ success: false, message: "सामग्री उपलब्ध नहीं" });
    }
    if (content.isPremium && !req.user.isPremium && req.user.role !== "admin") {
      return res.status(402).json({ success: false, message: "Premium सब्सक्रिप्शन आवश्यक है" });
    }

    content.downloadCount += 1;
    await content.save();

    res.json({ success: true, url: content.fileUrl });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ─── POST /api/content/:id/view ───────────────────────────────────────────────
router.post("/:id/view", protect, async (req, res) => {
  try {
    await Content.findByIdAndUpdate(req.params.id, { $inc: { viewCount: 1 } });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
