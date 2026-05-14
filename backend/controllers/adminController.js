const User    = require("../models/User");
const Content = require("../models/Content");
const Payment = require("../models/Payment");

const getStats = async (req, res) => {
  try {
    const [totalUsers, premiumUsers, totalContent, publicContent, revenueAgg, pdfs, videos, privateContent] =
      await Promise.all([
        User.countDocuments({ role:"user" }),
        User.countDocuments({ role:"user", "subscription.isActive":true, "subscription.endDate":{ $gt:new Date() } }),
        Content.countDocuments(),
        Content.countDocuments({ isPublic:true }),
        Payment.aggregate([{ $match:{ status:"paid" } }, { $group:{ _id:null, total:{ $sum:"$amount" } } }]),
        Content.countDocuments({ type:"pdf" }),
        Content.countDocuments({ type:"video" }),
        Content.countDocuments({ isPublic:false }),
      ]);
    res.json({
      success:true,
      stats:{
        users:{ total:totalUsers, premium:premiumUsers, free:totalUsers-premiumUsers },
        content:{ total:totalContent, public:publicContent, private:privateContent, pdfs, videos },
        revenue:{ totalPaise: revenueAgg[0]?.total || 0, totalRupees: ((revenueAgg[0]?.total||0)/100).toFixed(2) },
      },
    });
  } catch (err) { res.status(500).json({ success:false, message:err.message }); }
};

const getUsers = async (req, res) => {
  try {
    const { page=1, limit=20, search } = req.query;
    const query = { role:"user" };
    if (search) query.$or = [{ name:new RegExp(search,"i") },{ email:new RegExp(search,"i") },{ mobile:new RegExp(search,"i") }];
    const skip = (parseInt(page)-1)*parseInt(limit);
    const [data, total] = await Promise.all([
      User.find(query).sort({ createdAt:-1 }).skip(skip).limit(+limit).select("-password -refreshToken"),
      User.countDocuments(query),
    ]);
    res.json({ success:true, data, total, pages:Math.ceil(total/+limit) });
  } catch (err) { res.status(500).json({ success:false, message:err.message }); }
};

const toggleUserActive = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user || user.role==="admin") return res.status(404).json({ success:false, message:"नहीं मिला।" });
    user.isActive = !user.isActive;
    await user.save();
    res.json({ success:true, message: user.isActive ? "उपयोगकर्ता सक्रिय किया।" : "उपयोगकर्ता Block किया।", isActive:user.isActive });
  } catch (err) { res.status(500).json({ success:false, message:err.message }); }
};

const getPayments = async (req, res) => {
  try {
    const { page=1, limit=20 } = req.query;
    const skip = (parseInt(page)-1)*parseInt(limit);
    const [data, total] = await Promise.all([
      Payment.find({ status:"paid" }).populate("user","name email mobile").sort({ createdAt:-1 }).skip(skip).limit(+limit),
      Payment.countDocuments({ status:"paid" }),
    ]);
    res.json({ success:true, data, total });
  } catch (err) { res.status(500).json({ success:false, message:err.message }); }
};

module.exports = { getStats, getUsers, toggleUserActive, getPayments };
