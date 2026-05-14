const twilio = require("twilio");
const axios = require("axios");
const crypto = require("crypto");
const OTP = require("../models/OTP");
const logger = require("./logger");

// ─── Generate Secure OTP ──────────────────────────────────────────────────────
const generateOTP = (length = parseInt(process.env.OTP_LENGTH) || 6) => {
  const digits = crypto.randomInt(Math.pow(10, length - 1), Math.pow(10, length));
  return digits.toString();
};

// ─── Save OTP to DB ───────────────────────────────────────────────────────────
const saveOTP = async ({ contact, otp, type, purpose, ipAddress, userAgent }) => {
  // Invalidate old OTPs for same contact + purpose
  await OTP.updateMany({ contact, purpose, isUsed: false }, { isUsed: true });

  const expiresAt = new Date(Date.now() + (parseInt(process.env.OTP_EXPIRES_MINUTES) || 10) * 60 * 1000);
  const otpDoc = await OTP.create({
    contact,
    otp,
    type,
    purpose,
    ipAddress,
    userAgent,
    maxAttempts: parseInt(process.env.OTP_MAX_ATTEMPTS) || 3,
    expiresAt,
  });
  return otpDoc;
};

// ─── Send SMS via Twilio ──────────────────────────────────────────────────────
const sendViaTwilio = async (mobile, otp) => {
  const client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
  const message = await client.messages.create({
    body: `हम हैं हिंदुस्तानी: आपका OTP है ${otp}। यह ${process.env.OTP_EXPIRES_MINUTES || 10} मिनट में समाप्त होगा। किसी से साझा न करें।`,
    from: process.env.TWILIO_PHONE_NUMBER,
    to: `+91${mobile}`,
  });
  logger.info(`Twilio SMS sent to ${mobile}: SID ${message.sid}`);
  return message;
};

// ─── Send SMS via MSG91 ───────────────────────────────────────────────────────
const sendViaMSG91 = async (mobile, otp) => {
  const url = "https://api.msg91.com/api/v5/otp";
  const response = await axios.post(
    url,
    {
      template_id: process.env.MSG91_TEMPLATE_ID,
      mobile: `91${mobile}`,
      authkey: process.env.MSG91_AUTH_KEY,
      otp,
    },
    { headers: { "Content-Type": "application/json" } }
  );
  if (response.data.type !== "success") {
    throw new Error(`MSG91 Error: ${response.data.message}`);
  }
  logger.info(`MSG91 SMS sent to ${mobile}`);
  return response.data;
};

// ─── Main: Send Mobile OTP ────────────────────────────────────────────────────
const sendMobileOTP = async ({ mobile, purpose, ipAddress, userAgent }) => {
  const otp = generateOTP();

  if (process.env.NODE_ENV === "development") {
    logger.info(`[DEV] OTP for ${mobile}: ${otp}`);
    await saveOTP({ contact: mobile, otp, type: "mobile", purpose, ipAddress, userAgent });
    return { success: true, message: `OTP: ${otp} (Development Mode)`, otp };
  }

  const provider = process.env.OTP_PROVIDER || "twilio";
  if (provider === "twilio") {
    await sendViaTwilio(mobile, otp);
  } else {
    await sendViaMSG91(mobile, otp);
  }

  await saveOTP({ contact: mobile, otp, type: "mobile", purpose, ipAddress, userAgent });
  return { success: true, message: `OTP ${mobile} पर भेजा गया` };
};

// ─── Verify OTP from DB ───────────────────────────────────────────────────────
const verifyOTP = async ({ contact, otp, purpose }) => {
  const otpDoc = await OTP.findOne({
    contact,
    purpose,
    isUsed: false,
    expiresAt: { $gt: new Date() },
  }).sort({ createdAt: -1 });

  if (!otpDoc) {
    return { valid: false, reason: "OTP नहीं मिला या समय सीमा समाप्त हो गई" };
  }

  const result = otpDoc.verify(otp);
  await otpDoc.save();
  return result;
};

module.exports = { sendMobileOTP, verifyOTP, generateOTP };
