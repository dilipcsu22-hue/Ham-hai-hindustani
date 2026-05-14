const Content    = require("../models/Content");
const { cloudinary } = require("../middleware/uploadMiddleware");
const logger     = require("../utils/logger");

// GET /api/content
const getContent = async (req, res) => {
  try {
    const { type, subject, search, page = 1, limit = 20, premium } = req.query;
    const isAdmin = req.user?.role === "admin";
    const query   = {};
    if (!isAdmin) query.isPublic = true;
    if (type && ["pdf","video"].includes(type)) query.type = type;
    if (subject)  query.subject  = subject;
    if (search)   query.$text    = { $search: search };
    if (premium !== undefined) query.isPremium = premium === "true";
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const [data, total] = await Promise.all([
      Content.find(query).populate("uploadedBy","name").sort({ createdAt:-1 }).skip(skip).limit(parseInt(limit)),
      Content.countDocuments(query),
    ]);
    res.json({ success:true, data, pagination:{ total, page:+page, pages:Math.ceil(total/+limit) } });
  } catch (err) { res.status(500).json({ success:false, message:err.message }); }
};

// POST /api/content/upload/pdf
const uploadPDF = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ success:false, message:"PDF फ़ाइल चुनें।" });
    const { title, subject, description, isPremium } = req.body;
    if (!title || !subject) return res.status(400).json({ success:false, message:"शीर्षक और विषय आवश्यक हैं।" });
    const content = await Content.create({
      title, description, subject, type:"pdf",
      fileUrl: req.file.path, publicId: req.file.filename,
      fileSize: req.file.size,
      isPremium: isPremium === "true",
      accessLevel: isPremium === "true" ? "premium" : "free",
      isPublic: false,
      uploadedBy: req.user.id,
    });
    logger.info(`PDF uploaded: ${title} by ${req.user.email || req.user.id}`);
    res.status(201).json({ success:true, message:"PDF अपलोड सफल!", data:content });
  } catch (err) { res.status(500).json({ success:false, message:err.message }); }
};

// POST /api/content/upload/video
const uploadVideo = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ success:false, message:"Video फ़ाइल चुनें।" });
    const { title, subject, description, duration, isPremium } = req.body;
    const content = await Content.create({
      title, description, subject, type:"video",
      fileUrl: req.file.path, publicId: req.file.filename,
      thumbnailUrl: req.file.eager?.[0]?.secure_url,
      fileSize: req.file.size, duration,
      isPremium: isPremium === "true",
      accessLevel: isPremium === "true" ? "premium" : "free",
      isPublic: false,
      uploadedBy: req.user.id,
    });
    logger.info(`Video uploaded: ${title}`);
    res.status(201).json({ success:true, message:"Video अपलोड सफल!", data:content });
  } catch (err) { res.status(500).json({ success:false, message:err.message }); }
};

// PATCH /api/content/:id/toggle-public
const togglePublic = async (req, res) => {
  try {
    const c = await Content.findById(req.params.id);
    if (!c) return res.status(404).json({ success:false, message:"सामग्री नहीं मिली।" });
    c.isPublic = !c.isPublic;
    await c.save();
    res.json({ success:true, message: c.isPublic ? "सामग्री Public की गई ✅" : "सामग्री Private की गई 🔒", isPublic:c.isPublic });
  } catch (err) { res.status(500).json({ success:false, message:err.message }); }
};

// PATCH /api/content/:id
const updateContent = async (req, res) => {
  try {
    const allowed = ["title","description","subject","tags","isPremium","accessLevel","isPublic"];
    const updates = {};
    allowed.forEach(k => { if (req.body[k] !== undefined) updates[k] = req.body[k]; });
    const c = await Content.findByIdAndUpdate(req.params.id, updates, { new:true, runValidators:true });
    if (!c) return res.status(404).json({ success:false, message:"नहीं मिली।" });
    res.json({ success:true, data:c });
  } catch (err) { res.status(500).json({ success:false, message:err.message }); }
};

// DELETE /api/content/:id
const deleteContent = async (req, res) => {
  try {
    const c = await Content.findById(req.params.id);
    if (!c) return res.status(404).json({ success:false, message:"नहीं मिली।" });
    await cloudinary.uploader.destroy(c.publicId, {
      resource_type: c.type === "video" ? "video" : "raw",
    });
    await c.deleteOne();
    logger.info(`Content deleted: ${c.title}`);
    res.json({ success:true, message:"सामग्री हटाई गई।" });
  } catch (err) { res.status(500).json({ success:false, message:err.message }); }
};

// POST /api/content/:id/download
const downloadContent = async (req, res) => {
  try {
    const c = await Content.findById(req.params.id);
    if (!c || !c.isPublic) return res.status(404).json({ success:false, message:"उपलब्ध नहीं।" });
    if (c.isPremium && !req.user.isPremium && req.user.role !== "admin") {
      return res.status(402).json({ success:false, requiresSubscription:true, message:"Premium सब्सक्रिप्शन आवश्यक।" });
    }
    await Content.findByIdAndUpdate(req.params.id, { $inc:{ downloadCount:1 } });
    res.json({ success:true, url:c.fileUrl });
  } catch (err) { res.status(500).json({ success:false, message:err.message }); }
};

// POST /api/content/:id/view
const trackView = async (req, res) => {
  try {
    await Content.findByIdAndUpdate(req.params.id, { $inc:{ viewCount:1 } });
    res.json({ success:true });
  } catch { res.json({ success:true }); }
};

module.exports = { getContent, uploadPDF, uploadVideo, togglePublic, updateContent, deleteContent, downloadContent, trackView };
