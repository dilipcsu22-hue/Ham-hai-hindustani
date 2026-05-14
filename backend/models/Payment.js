const mongoose = require("mongoose");

const paymentSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    plan: {
      type: String,
      enum: ["monthly", "quarterly", "yearly"],
      required: true,
    },
    amount: {
      type: Number,
      required: true,    // in paise (₹1 = 100 paise)
    },
    currency: {
      type: String,
      default: "INR",
    },
    status: {
      type: String,
      enum: ["created", "attempted", "paid", "failed", "refunded"],
      default: "created",
    },

    // Razorpay IDs
    razorpayOrderId: { type: String, required: true, unique: true },
    razorpayPaymentId: String,
    razorpaySignature: String,

    // Subscription period
    subscriptionStart: Date,
    subscriptionEnd: Date,

    // Extra info
    notes: String,
    failureReason: String,
    refundId: String,
    refundAmount: Number,
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Payment", paymentSchema);
