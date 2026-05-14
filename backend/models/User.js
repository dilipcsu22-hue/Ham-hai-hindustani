const mongoose = require("mongoose");
const bcrypt   = require("bcryptjs");

const userSchema = new mongoose.Schema(
  {
    name:  { type: String, required: [true,"नाम आवश्यक है"], trim: true, maxlength: 60 },
    email: { type: String, unique: true, sparse: true, lowercase: true, trim: true,
             match: [/^\S+@\S+\.\S+$/, "सही ईमेल दर्ज करें"] },
    mobile:{ type: String, unique: true, sparse: true,
             match: [/^[6-9]\d{9}$/, "सही मोबाइल नंबर दर्ज करें"] },
    password:{ type: String, minlength: 6, select: false },

    role:  { type: String, enum: ["user","admin"], default: "user" },

    // Verification flags
    isEmailVerified:  { type: Boolean, default: false },
    isMobileVerified: { type: Boolean, default: false },
    isActive:         { type: Boolean, default: true  },
    avatar:           String,

    // JWT refresh token (stored for rotation / revocation)
    refreshToken: { type: String, select: false },

    // Subscription
    subscription: {
      plan:    { type: String, enum: ["free","monthly","quarterly","yearly"], default: "free" },
      startDate: Date,
      endDate:   Date,
      isActive:  { type: Boolean, default: false },
      razorpayPaymentId: String,
    },

    // Stats
    downloadedContent: [{ type: mongoose.Schema.Types.ObjectId, ref: "Content" }],
    lastLogin:  Date,
    loginCount: { type: Number, default: 0 },
  },
  { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } }
);

// ── Virtual: isPremium ────────────────────────────────────────────────────────
userSchema.virtual("isPremium").get(function () {
  return (
    this.subscription?.isActive &&
    this.subscription?.endDate &&
    new Date() < new Date(this.subscription.endDate)
  );
});

// ── Virtual: isVerified (backwards compat) ────────────────────────────────────
userSchema.virtual("isVerified").get(function () {
  return this.isEmailVerified || this.isMobileVerified;
});

// ── Hash password ─────────────────────────────────────────────────────────────
userSchema.pre("save", async function (next) {
  if (!this.isModified("password") || !this.password) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.matchPassword = async function (entered) {
  return bcrypt.compare(entered, this.password);
};

// ── Check & auto-expire subscription ─────────────────────────────────────────
userSchema.methods.checkSubscription = function () {
  if (this.subscription?.endDate && new Date() > new Date(this.subscription.endDate)) {
    this.subscription.isActive = false;
    this.subscription.plan     = "free";
    this.save().catch(() => {});
    return false;
  }
  return this.subscription?.isActive || false;
};

module.exports = mongoose.model("User", userSchema);
