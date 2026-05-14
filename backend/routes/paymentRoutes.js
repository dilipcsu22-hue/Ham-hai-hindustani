const express = require("express");
const router  = express.Router();
const {
  getPlans, createOrder, verifyPayment, webhook, getHistory,
} = require("../controllers/paymentController");
const { protect } = require("../middleware/authMiddleware");

router.get("/plans",                    getPlans);
router.post("/webhook", express.raw({ type:"application/json" }), webhook);
router.post("/create-order", protect,  createOrder);
router.post("/verify",       protect,  verifyPayment);
router.get("/history",       protect,  getHistory);

module.exports = router;
