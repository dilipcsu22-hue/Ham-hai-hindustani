const express = require("express");
const router  = express.Router();
const { getStats, getUsers, toggleUserActive, getPayments } =
  require("../controllers/adminController");
const { protect, adminOnly } = require("../middleware/authMiddleware");

router.use(protect, adminOnly);
router.get("/stats",                   getStats);
router.get("/users",                   getUsers);
router.patch("/users/:id/toggle-active", toggleUserActive);
router.get("/payments",                getPayments);

module.exports = router;
