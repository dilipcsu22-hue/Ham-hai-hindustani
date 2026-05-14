const crypto = require("crypto");

// Verify Razorpay payment signature
const verifyRazorpaySignature = (orderId, paymentId, signature) => {
  const text = `${orderId}|${paymentId}`;
  const generated = crypto
    .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
    .update(text)
    .digest("hex");
  return generated === signature;
};

// Verify Razorpay webhook signature
const verifyWebhookSignature = (body, signature) => {
  const generated = crypto
    .createHmac("sha256", process.env.RAZORPAY_WEBHOOK_SECRET)
    .update(JSON.stringify(body))
    .digest("hex");
  return generated === signature;
};

// Calculate subscription end date
const getSubscriptionEndDate = (durationDays) => {
  const date = new Date();
  date.setDate(date.getDate() + durationDays);
  return date;
};

// Format file size
const formatFileSize = (bytes) => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

// Sanitize filename for S3
const sanitizeFilename = (filename) => {
  return filename.replace(/[^a-zA-Z0-9.-]/g, "_").replace(/__+/g, "_");
};

// Pagination helper
const paginate = (page = 1, limit = 10) => {
  const skip = (parseInt(page) - 1) * parseInt(limit);
  return { skip, limit: parseInt(limit) };
};

module.exports = {
  verifyRazorpaySignature,
  verifyWebhookSignature,
  getSubscriptionEndDate,
  formatFileSize,
  sanitizeFilename,
  paginate,
};
