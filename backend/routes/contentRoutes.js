const express = require("express");
const router  = express.Router();
const {
  getContent, uploadPDF, uploadVideo,
  togglePublic, updateContent, deleteContent,
  downloadContent, trackView,
} = require("../controllers/contentController");
const { protect, adminOnly } = require("../middleware/authMiddleware");
const { multerPDF, multerVideo } = require("../middleware/uploadMiddleware");

// All content routes require login
router.use(protect);

router.get("/",                          getContent);
router.post("/upload/pdf",   adminOnly, multerPDF.single("file"),   uploadPDF);
router.post("/upload/video", adminOnly, multerVideo.single("file"), uploadVideo);
router.patch("/:id/toggle-public", adminOnly, togglePublic);
router.patch("/:id",               adminOnly, updateContent);
router.delete("/:id",              adminOnly, deleteContent);
router.post("/:id/download",                  downloadContent);
router.post("/:id/view",                      trackView);

module.exports = router;
