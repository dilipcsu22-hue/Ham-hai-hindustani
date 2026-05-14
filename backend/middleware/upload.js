const multer = require("multer");
const multerS3 = require("multer-s3");
const path = require("path");
const { v4: uuidv4 } = require("uuid");
const { s3Client } = require("../config/s3");

const ALLOWED_PDF = ["application/pdf"];
const ALLOWED_VIDEO = ["video/mp4", "video/quicktime", "video/x-msvideo", "video/webm"];
const ALLOWED_IMAGE = ["image/jpeg", "image/png", "image/webp"];

const MAX_PDF_SIZE = 50 * 1024 * 1024;    // 50 MB
const MAX_VIDEO_SIZE = 2 * 1024 * 1024 * 1024; // 2 GB
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;    // 5 MB

// ── S3 Storage Engine ─────────────────────────────────────────────────────────
const createS3Storage = (folder) =>
  multerS3({
    s3: s3Client,
    bucket: process.env.AWS_BUCKET_NAME,
    acl: "private", // All files are private by default
    contentType: multerS3.AUTO_CONTENT_TYPE,
    metadata: (req, file, cb) => {
      cb(null, {
        uploadedBy: req.user?._id?.toString() || "unknown",
        originalName: file.originalname,
        uploadedAt: new Date().toISOString(),
      });
    },
    key: (req, file, cb) => {
      const ext = path.extname(file.originalname).toLowerCase();
      const filename = `${uuidv4()}${ext}`;
      const type = ALLOWED_PDF.includes(file.mimetype) ? "pdfs" : ALLOWED_VIDEO.includes(file.mimetype) ? "videos" : "images";
      cb(null, `${folder}/${type}/${filename}`);
    },
  });

// ── File Filter ───────────────────────────────────────────────────────────────
const contentFileFilter = (req, file, cb) => {
  const allowed = [...ALLOWED_PDF, ...ALLOWED_VIDEO];
  if (allowed.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error("केवल PDF और Video फ़ाइलें अनुमत हैं"), false);
  }
};

const imageFileFilter = (req, file, cb) => {
  if (ALLOWED_IMAGE.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error("केवल JPG, PNG, WEBP इमेज अनुमत हैं"), false);
  }
};

// ── Upload Middlewares ────────────────────────────────────────────────────────
const uploadContent = multer({
  storage: createS3Storage("content"),
  fileFilter: contentFileFilter,
  limits: { fileSize: MAX_VIDEO_SIZE },
}).fields([
  { name: "file", maxCount: 1 },
  { name: "thumbnail", maxCount: 1 },
]);

const uploadAvatar = multer({
  storage: createS3Storage("avatars"),
  fileFilter: imageFileFilter,
  limits: { fileSize: MAX_IMAGE_SIZE },
}).single("avatar");

// ── Upload Error Handler ──────────────────────────────────────────────────────
const handleUploadError = (err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === "LIMIT_FILE_SIZE") {
      return res.status(400).json({ success: false, message: "फ़ाइल का आकार बहुत बड़ा है" });
    }
    return res.status(400).json({ success: false, message: err.message });
  }
  if (err) {
    return res.status(400).json({ success: false, message: err.message });
  }
  next();
};

module.exports = { uploadContent, uploadAvatar, handleUploadError };
