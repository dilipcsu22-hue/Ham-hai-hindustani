const multer = require("multer");
const { CloudinaryStorage } = require("multer-storage-cloudinary");
const cloudinary = require("cloudinary").v2;

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key:    process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const pdfStorage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder:          "ham-hai-hindustani/pdfs",
    resource_type:   "raw",
    allowed_formats: ["pdf"],
    use_filename:    true,
    unique_filename: true,
  },
});

const videoStorage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder:          "ham-hai-hindustani/videos",
    resource_type:   "video",
    allowed_formats: ["mp4","mov","avi","mkv","webm"],
    use_filename:    true,
    unique_filename: true,
    eager: [{ width: 400, height: 300, crop: "fill", format: "jpg" }],
    eager_async: true,
  },
});

const multerPDF = multer({
  storage: pdfStorage,
  limits: { fileSize: 50 * 1024 * 1024 },
  fileFilter: (_, file, cb) =>
    file.mimetype === "application/pdf"
      ? cb(null, true)
      : cb(new Error("केवल PDF फ़ाइल अनुमत है।")),
});

const multerVideo = multer({
  storage: videoStorage,
  limits: { fileSize: 2 * 1024 * 1024 * 1024 },
  fileFilter: (_, file, cb) =>
    file.mimetype.startsWith("video/")
      ? cb(null, true)
      : cb(new Error("केवल Video फ़ाइल अनुमत है।")),
});

module.exports = { cloudinary, multerPDF, multerVideo };
