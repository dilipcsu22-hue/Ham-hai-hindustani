const User = require("../models/User");

const seedAdmin = async () => {
  try {
    const existing = await User.findOne({ email: process.env.ADMIN_EMAIL });
    if (existing) return;

    await User.create({
      name: process.env.ADMIN_NAME || "Super Admin",
      email: process.env.ADMIN_EMAIL,
      password: process.env.ADMIN_PASSWORD,
      role: "admin",
      isVerified: true,
    });
    console.log("✅ Admin account created");
  } catch (err) {
    console.error("Seed error:", err.message);
  }
};

module.exports = { seedAdmin };
