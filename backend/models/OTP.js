const mongoose = require("mongoose");
const crypto   = require("crypto");

const otpSchema = new mongoose.Schema({
  contact: { type: String, required: true, index: true },
  otpHash:  { type: String, required: true },   // bcrypt/sha256 hash of OTP
  type:    { type: String, enum: ["mobile","email"], required: true },
  purpose: { type: String, enum: ["register","login","reset"], default: "login" },
  attempts:{ type: Number, default: 0 },
  isUsed:  { type: Boolean, default: false },
  expiresAt:{
    type: Date,
    default: () => new Date(Date.now() + 10 * 60 * 1000), // 10 min
    index: { expireAfterSeconds: 0 },
  },
});

// ── Store plain OTP as sha256 hash ────────────────────────────────────────────
otpSchema.pre("save", function (next) {
  if (this.isModified("otpHash") && this.otpHash.length <= 6) {
    // Plain OTP passed – hash it
    this.otpHash = crypto.createHash("sha256").update(this.otpHash).digest("hex");
  }
  next();
});

// ── Instance method: verifyOTP(plainOtp) ─────────────────────────────────────
otpSchema.methods.verifyOTP = async function (plainOtp) {
  if (this.isUsed)      return { valid: false, message: "OTP पहले ही use हो चुका है।" };
  if (new Date() > this.expiresAt) return { valid: false, message: "OTP expire हो गया। नया OTP माँगें।" };

  this.attempts += 1;
  if (this.attempts > 5) {
    this.isUsed = true;
    await this.save();
    return { valid: false, message: "बहुत अधिक गलत प्रयास। नया OTP माँगें।" };
  }

  const hash = crypto.createHash("sha256").update(plainOtp).digest("hex");
  if (hash !== this.otpHash) {
    await this.save();
    return { valid: false, message: `गलत OTP। ${5 - this.attempts} प्रयास शेष।` };
  }

  this.isUsed = true;
  await this.save();
  return { valid: true, message: "OTP सत्यापित।" };
};

// ── Static: generateOTP() ─────────────────────────────────────────────────────
otpSchema.statics.generateOTP = function () {
  return String(Math.floor(100000 + Math.random() * 900000));
};

module.exports = mongoose.model("OTP", otpSchema);
