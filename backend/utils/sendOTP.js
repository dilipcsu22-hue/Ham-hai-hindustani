const twilio       = require("twilio");
const nodemailer   = require("nodemailer");
const logger       = require("./logger");

// ── Twilio client (lazy – won't crash on missing env in dev) ──────────────────
let twilioClient;
const getTwilio = () => {
  if (!twilioClient) {
    twilioClient = twilio(
      process.env.TWILIO_ACCOUNT_SID,
      process.env.TWILIO_AUTH_TOKEN
    );
  }
  return twilioClient;
};

// ── Nodemailer transporter ────────────────────────────────────────────────────
let transporter;
const getTransporter = () => {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST || "smtp.gmail.com",
      port: parseInt(process.env.EMAIL_PORT || "587"),
      secure: false,
      auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
    });
  }
  return transporter;
};

// ── generateOTP ───────────────────────────────────────────────────────────────
const generateOTP = () => String(Math.floor(100000 + Math.random() * 900000));

// ── sendSMSOTP (alias: sendMobileOTP) ────────────────────────────────────────
const sendSMSOTP = async (mobile, otp) => {
  const msg = `🇮🇳 हम हैं हिंदुस्तानी\nआपका OTP: ${otp}\n10 मिनट में expire होगा।\nकिसी से share न करें।`;
  try {
    if (process.env.NODE_ENV === "development" && !process.env.TWILIO_ACCOUNT_SID) {
      logger.info(`[DEV] SMS OTP for ${mobile}: ${otp}`);
      return;
    }
    await getTwilio().messages.create({
      body: msg,
      from: process.env.TWILIO_PHONE_NUMBER,
      to:   `+91${mobile}`,
    });
    logger.info(`SMS OTP sent to +91${mobile}`);
  } catch (err) {
    logger.error(`Twilio SMS error: ${err.message}`);
    throw new Error("SMS भेजने में समस्या। बाद में प्रयास करें।");
  }
};
const sendMobileOTP = sendSMSOTP;   // alias for old code

// ── sendEmailOTP ──────────────────────────────────────────────────────────────
const sendEmailOTP = async (email, otp, userName = "") => {
  const html = `
  <!DOCTYPE html><html><body style="background:#0d0d1a;font-family:Arial,sans-serif;padding:30px;">
    <div style="max-width:480px;margin:0 auto;background:#141428;border-radius:16px;overflow:hidden;border:1px solid #2d2d4e;">
      <div style="background:linear-gradient(135deg,#ff6b00,#ff8c00);padding:22px;text-align:center;">
        <h1 style="color:#fff;margin:0;font-size:20px;">🇮🇳 हम हैं हिंदुस्तानी</h1>
        <p style="color:rgba(255,255,255,0.8);margin:4px 0 0;font-size:12px;">State PCS Exam Platform</p>
      </div>
      <div style="padding:28px;text-align:center;">
        ${userName ? `<p style="color:#ccc;font-size:15px;">नमस्ते <strong>${userName}</strong>!</p>` : ""}
        <p style="color:#888;margin:10px 0 4px;">आपका One-Time Password:</p>
        <div style="background:#0d0d1a;border:2px solid #ff6b00;border-radius:10px;padding:16px 24px;display:inline-block;margin:12px 0;">
          <span style="color:#ff6b00;font-size:34px;font-weight:800;letter-spacing:10px;">${otp}</span>
        </div>
        <p style="color:#888;font-size:12px;">⏱️ 10 मिनट में expire होगा</p>
        <p style="color:#555;font-size:11px;margin-top:12px;">🔒 OTP किसी से share न करें</p>
      </div>
      <div style="background:#0d0d1a;padding:14px;text-align:center;">
        <p style="color:#444;font-size:11px;margin:0;">© 2026 हम हैं हिंदुस्तानी</p>
      </div>
    </div>
  </body></html>`;
  try {
    if (process.env.NODE_ENV === "development" && !process.env.EMAIL_USER) {
      logger.info(`[DEV] Email OTP for ${email}: ${otp}`);
      return;
    }
    await getTransporter().sendMail({
      from:    process.env.EMAIL_FROM || `हम हैं हिंदुस्तानी <noreply@hamhaihindustani.in>`,
      to:      email,
      subject: `${otp} — आपका OTP | हम हैं हिंदुस्तानी`,
      html,
    });
    logger.info(`Email OTP sent to ${email}`);
  } catch (err) {
    logger.error(`Email OTP error: ${err.message}`);
    throw new Error("Email भेजने में समस्या। बाद में प्रयास करें।");
  }
};

module.exports = { generateOTP, sendSMSOTP, sendMobileOTP, sendEmailOTP };
