const express = require("express");
const router = express.Router();
const crypto = require("crypto");
const { razorpay, PLANS } = require("../config/razorpay");
const Payment = require("../models/Payment");
const User = require("../models/User");
const { protect } = require("../middleware/auth");

// ─── GET /api/payment/plans ───────────────────────────────────────────────────
router.get("/plans", (req, res) => {
  res.json({ success: true, plans: Object.values(PLANS) });
});

// ─── POST /api/payment/create-order ──────────────────────────────────────────
router.post("/create-order", protect, async (req, res) => {
  try {
    const { planId } = req.body;
    const plan = PLANS[planId];
    if (!plan) return res.status(400).json({ success: false, message: "अमान्य प्लान" });

    // Create Razorpay order
    const order = await razorpay.orders.create({
      amount: plan.amount,
      currency: plan.currency,
      receipt: `hhh_${req.user._id}_${Date.now()}`,
      notes: {
        userId: req.user._id.toString(),
        planId,
        userName: req.user.name,
        userEmail: req.user.email || "",
        userMobile: req.user.mobile || "",
      },
    });

    // Save pending payment
    await Payment.create({
      user: req.user._id,
      plan: planId,
      amount: plan.amount,
      currency: plan.currency,
      status: "created",
      razorpayOrderId: order.id,
    });

    res.json({
      success: true,
      order: {
        id: order.id,
        amount: order.amount,
        currency: order.currency,
      },
      plan,
      keyId: process.env.RAZORPAY_KEY_ID,
      user: {
        name: req.user.name,
        email: req.user.email,
        mobile: req.user.mobile,
      },
    });
  } catch (err) {
    console.error("Razorpay order error:", err);
    res.status(500).json({ success: false, message: "Order बनाने में समस्या: " + err.message });
  }
});

// ─── POST /api/payment/verify ─────────────────────────────────────────────────
router.post("/verify", protect, async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

    // Signature verification
    const expectedSig = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    if (expectedSig !== razorpay_signature) {
      await Payment.findOneAndUpdate(
        { razorpayOrderId: razorpay_order_id },
        { status: "failed", failureReason: "Signature mismatch" }
      );
      return res.status(400).json({ success: false, message: "भुगतान सत्यापन विफल" });
    }

    // Update payment record
    const payment = await Payment.findOneAndUpdate(
      { razorpayOrderId: razorpay_order_id },
      {
        status: "paid",
        razorpayPaymentId: razorpay_payment_id,
        razorpaySignature: razorpay_signature,
      },
      { new: true }
    );

    // Activate subscription
    const plan = PLANS[payment.plan];
    const startDate = new Date();
    const endDate = new Date();
    endDate.setDate(endDate.getDate() + plan.duration);

    payment.subscriptionStart = startDate;
    payment.subscriptionEnd = endDate;
    await payment.save();

    await User.findByIdAndUpdate(req.user._id, {
      subscription: {
        plan: payment.plan,
        startDate,
        endDate,
        isActive: true,
        razorpaySubscriptionId: razorpay_payment_id,
      },
    });

    res.json({
      success: true,
      message: `🎉 ${plan.name} सक्रिय! ${endDate.toLocaleDateString("hi-IN")} तक Valid`,
      subscriptionEnd: endDate,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ─── POST /api/payment/webhook ────────────────────────────────────────────────
// Razorpay sends POST here on payment events
router.post("/webhook", express.raw({ type: "application/json" }), async (req, res) => {
  try {
    const signature = req.headers["x-razorpay-signature"];
    const body = req.body.toString();
    const expected = crypto
      .createHmac("sha256", process.env.RAZORPAY_WEBHOOK_SECRET)
      .update(body)
      .digest("hex");

    if (signature !== expected) {
      return res.status(400).json({ message: "Invalid signature" });
    }

    const event = JSON.parse(body);
    console.log("Razorpay Webhook:", event.event);

    if (event.event === "payment.failed") {
      const orderId = event.payload.payment.entity.order_id;
      await Payment.findOneAndUpdate({ razorpayOrderId: orderId }, { status: "failed" });
    }

    res.json({ received: true });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ─── GET /api/payment/history ─────────────────────────────────────────────────
router.get("/history", protect, async (req, res) => {
  try {
    const payments = await Payment.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json({ success: true, data: payments });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
