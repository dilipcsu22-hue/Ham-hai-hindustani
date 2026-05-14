const mongoose = require("mongoose");

const SUBJECTS = [
  "सामान्य अध्ययन I",
  "सामान्य अध्ययन II",
  "सामान्य अध्ययन III",
  "सामान्य अध्ययन IV",
  "करंट अफेयर्स",
  "निबंध",
  "प्रारंभिक परीक्षा",
  "अन्य",
];

const contentSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "शीर्षक आवश्यक है"],
      trim: true,
      maxlength: [200, "शीर्षक 200 अक्षरों से कम होना चाहिए"],
    },
    description: {
      type: String,
      trim: true,
      maxlength: 1000,
    },
    type: {
      type: String,
      enum: ["pdf", "video"],
      required: true,
    },
    subject: {
      type: String,
      enum: SUBJECTS,
      required: [true, "विषय चुनें"],
    },
    tags: [String],

    // Cloudinary File Info
    fileUrl: {
      type: String,
      required: true,
    },
    publicId: {           // Cloudinary public_id for deletion
      type: String,
      required: true,
    },
    thumbnailUrl: String, // Auto-generated for videos
    fileSize: Number,     // bytes
    duration: String,     // "HH:MM:SS" for videos
    pages: Number,        // for PDFs

    // Access Control
    isPublic: {
      type: Boolean,
      default: false,         // Admin must manually publish
    },
    isPremium: {
      type: Boolean,
      default: false,         // Requires paid subscription
    },
    accessLevel: {
      type: String,
      enum: ["free", "premium"],
      default: "free",
    },

    // Stats
    downloadCount: { type: Number, default: 0 },
    viewCount: { type: Number, default: 0 },

    // Who uploaded
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

// Text index for search
contentSchema.index({ title: "text", description: "text", tags: "text" });

module.exports = mongoose.model("Content", contentSchema);
