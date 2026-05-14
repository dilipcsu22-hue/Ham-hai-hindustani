const cloudinary = require("cloudinary").v2;
const { CloudinaryStorage } = require("multer-storage-cloudinary");
const multer = require("multer");

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// PDF Storage
const pdfStorage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: "ham-hai-hindustani/pdfs",
    resource_type: "raw",            // For non-image files
    allowed_formats: ["pdf"],
    use_filename: true,
    unique_filename: true,
  },
});

// Video Storage
const videoStorage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: "ham-hai-hindustani/videos",
    resource_type: "video",
    allowed_formats: ["mp4", "mov", "avi", "mkv"],
    use_filename: true,
    unique_filename: true,
    // Cloudinary auto-generates thumbnail
    eager: [{ width: 400, height: 300, crop: "fill", format: "jpg" }],
    eager_async: true,
  },
});

// Multer instances
const uploadPDF = multer({
  storage: pdfStorage,
  limits: { fileSize: 50 * 1024 * 1024 }, // 50 MB
  fileFilter: (req, file, cb) => {
    if (file.mimetype === "application/pdf") cb(null, true);
    else cb(new Error("केवल PDF फ़ाइल अनुमत है"), false);
  },
});

const uploadVideo = multer({
  storage: videoStorage,
  limits: { fileSize: 2 * 1024 * 1024 * 1024 }, // 2 GB
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith("video/")) cb(null, true);
    else cb(new Error("केवल Video फ़ाइल अनुमत है"), false);
  },
});

module.exports = { cloudinary, uploadPDF, uploadVideo };
