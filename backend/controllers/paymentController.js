const crypto   = require("crypto");
const Razorpay = require("razorpay");
const Payment  = require("../models/Payment");
const User     = require("../models/User");
const logger   = require("../utils/logger");

const PLANS = {
  monthly:   { name:"मासिक प्लान",   nameHindi:"1 महीना",   amount:19900,  currency:"INR", duration:30,  features:["सभी PDF नोट्स","सभी वीडियो लेक्चर","करंट अफेयर्स","मॉक टेस्ट"] },
  quarterly: { name:"तिमाही प्लान",  nameHindi:"3 महीने",   amount:49900,  currency:"INR", duration:90,  features:["सभी PDF नोट्स","सभी वीडियो लेक्चर","करंट अफेयर्स","मॉक टेस्ट","Offline Download"] },
  yearly:    { name:"वार्षिक प्लान", nameHindi:"12 महीने",  amount:149900, currency:"INR", duration:365, features:["सभी PDF नोट्स","सभी वीडियो लेक्चर","करंट अफेयर्स","मॉक टेस्ट","Offline Download","1-1 Mentorship","Personal Study Plan"] },
};

const getRazorpay = () => new Razorpay({
  key_id:     process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

// GET /api/payment/plans
const getPlans = (req, res) =>
  res.json({ success:true, plans: Object.entries(PLANS).map(([id,p]) => ({ id, ...p })) });

// POST /api/payment/create-order
const createOrder = async (req, res) => {
  try {
    const { planId } = req.body;
    const plan = PLANS[planId];
    if (!plan) return res.status(400).json({ success:false, message:"अमान्य प्लान।" });
    const razorpay = getRazorpay();
    const order = await razorpay.orders.create({
      amount: plan.amount, currency: plan.currency,
      receipt: `hhh_${req.user.id}_${Date.now()}`,
      notes: { userId: String(req.user.id), planId },
    });
    await Payment.create({
      user: req.user.id, plan: planId, amount: plan.amount,
      currency: plan.currency, status:"created", razorpayOrderId: order.id,
    });
    res.json({ success:true, order:{ id:order.id, amount:order.amount, currency:order.currency }, plan, keyId: process.env.RAZORPAY_KEY_ID, user:{ name:req.user.name, email:req.user.email, mobile:req.user.mobile } });
  } catch (err) { res.status(500).json({ success:false, message:err.message }); }
};

// POST /api/payment/verify
const verifyPayment = async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
    const expectedSig = crypto.createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`).digest("hex");
    if (expectedSig !== razorpay_signature) {
      await Payment.findOneAndUpdate({ razorpayOrderId:razorpay_order_id }, { status:"failed", failureReason:"Signature mismatch" });
      return res.status(400).json({ success:false, message:"भुगतान सत्यापन विफल।" });
    }
    const payment = await Payment.findOneAndUpdate(
      { razorpayOrderId:razorpay_order_id },
      { status:"paid", razorpayPaymentId:razorpay_payment_id, razorpaySignature:razorpay_signature },
      { new:true }
    );
    const plan = PLANS[payment.plan];
    const startDate = new Date();
    const endDate   = new Date(Date.now() + plan.duration * 86400000);
    payment.subscriptionStart = startDate;
    payment.subscriptionEnd   = endDate;
    await payment.save();
    await User.findByIdAndUpdate(req.user.id, {
      subscription:{ plan:payment.plan, startDate, endDate, isActive:true, razorpayPaymentId:razorpay_payment_id },
    });
    logger.info(`Payment verified: ${razorpay_payment_id} | User: ${req.user.id} | Plan: ${payment.plan}`);
    res.json({ success:true, message:`🎉 ${plan.name} सक्रिय! ${endDate.toLocaleDateString("hi-IN")} तक Valid।`, subscriptionEnd:endDate });
  } catch (err) { res.status(500).json({ success:false, message:err.message }); }
};

// POST /api/payment/webhook (raw body)
const webhook = async (req, res) => {
  try {
    const sig  = req.headers["x-razorpay-signature"];
    const body = req.body.toString();
    const exp  = crypto.createHmac("sha256", process.env.RAZORPAY_WEBHOOK_SECRET).update(body).digest("hex");
    if (sig !== exp) return res.status(400).json({ message:"Invalid signature" });
    const event = JSON.parse(body);
    if (event.event === "payment.failed") {
      await Payment.findOneAndUpdate({ razorpayOrderId: event.payload.payment.entity.order_id }, { status:"failed" });
    }
    res.json({ received:true });
  } catch (err) { res.status(500).json({ message:err.message }); }
};

// GET /api/payment/history
const getHistory = async (req, res) => {
  try {
    const data = await Payment.find({ user:req.user.id }).sort({ createdAt:-1 });
    res.json({ success:true, data });
  } catch (err) { res.status(500).json({ success:false, message:err.message }); }
};

module.exports = { getPlans, createOrder, verifyPayment, webhook, getHistory, PLANS };
