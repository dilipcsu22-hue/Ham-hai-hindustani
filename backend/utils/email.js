const nodemailer = require("nodemailer");
const OTP = require("../models/OTP");
const logger = require("./logger");
const { generateOTP } = require("./otp");

// ─── Transporter ──────────────────────────────────────────────────────────────
const createTransporter = () =>
  nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT) || 587,
    secure: process.env.SMTP_PORT === "465",
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    tls: { rejectUnauthorized: false },
  });

// ─── Email Templates ──────────────────────────────────────────────────────────
const otpTemplate = (otp, purpose) => `
<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"><style>
  body { font-family: Arial, sans-serif; background: #f4f4f4; margin: 0; padding: 20px; }
  .container { max-width: 500px; margin: 0 auto; background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.1); }
  .header { background: linear-gradient(135deg, #FF6B00, #FF8C00); padding: 30px; text-align: center; }
  .header h1 { color: white; margin: 0; font-size: 22px; }
  .body { padding: 32px; text-align: center; }
  .otp-box { background: #f8f8f8; border: 2px dashed #FF6B00; border-radius: 10px; padding: 20px; margin: 20px 0; }
  .otp { font-size: 40px; font-weight: bold; color: #FF6B00; letter-spacing: 8px; }
  .footer { background: #f8f8f8; padding: 16px; text-align: center; font-size: 12px; color: #888; }
  .flag { font-size: 30px; }
</style></head>
<body>
  <div class="container">
    <div class="header">
      <div class="flag">🇮🇳</div>
      <h1>हम हैं हिंदुस्तानी</h1>
      <p style="color:#ffe4cc;margin:4px 0 0">State PCS Exam Platform</p>
    </div>
    <div class="body">
      <h2 style="color:#333">आपका OTP</h2>
      <p style="color:#666">नीचे दिया गया OTP उपयोग करें:</p>
      <div class="otp-box">
        <div class="otp">${otp}</div>
      </div>
      <p style="color:#666">यह OTP <strong>${process.env.OTP_EXPIRES_MINUTES || 10} मिनट</strong> में समाप्त हो जाएगा।</p>
      <p style="color:#999;font-size:13px">यह OTP किसी से साझा न करें। हम कभी OTP नहीं माँगते।</p>
    </div>
    <div class="footer">
      © 2026 हम हैं हिंदुस्तानी • सभी अधिकार सुरक्षित
    </div>
  </div>
</body>
</html>
`;

const welcomeTemplate = (name) => `
<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"><style>
  body { font-family: Arial, sans-serif; background: #f4f4f4; margin: 0; padding: 20px; }
  .container { max-width: 500px; margin: 0 auto; background: white; border-radius: 12px; overflow: hidden; }
  .header { background: linear-gradient(135deg, #FF6B00, #138808); padding: 30px; text-align: center; }
  .body { padding: 32px; }
  .btn { display: inline-block; background: #FF6B00; color: white; padding: 12px 30px; border-radius: 8px; text-decoration: none; font-weight: bold; }
</style></head>
<body>
  <div class="container">
    <div class="header">
      <div style="font-size:40px">🇮🇳</div>
      <h1 style="color:white;margin:8px 0">हम हैं हिंदुस्तानी</h1>
    </div>
    <div class="body">
      <h2 style="color:#333">स्वागत है, ${name}! 🎉</h2>
      <p style="color:#666">हम हैं हिंदुस्तानी परिवार में आपका हार्दिक स्वागत है।</p>
      <p style="color:#666">अब आप सभी GS नोट्स, करंट अफेयर्स और वीडियो लेक्चर देख सकते हैं।</p>
      <p style="color:#888;font-size:13px;margin-top:24px">आपकी PCS यात्रा शुभ हो! 🙏</p>
    </div>
  </div>
</body>
</html>
`;

// ─── Send Email OTP ───────────────────────────────────────────────────────────
const sendEmailOTP = async ({ email, purpose, ipAddress, userAgent }) => {
  const otp = generateOTP();

  if (process.env.NODE_ENV === "development") {
    logger.info(`[DEV] Email OTP for ${email}: ${otp}`);
    await OTP.create({
      contact: email, otp, type: "email", purpose, ipAddress, userAgent,
      expiresAt: new Date(Date.now() + 10 * 60 * 1000),
    });
    return { success: true, message: `OTP: ${otp} (Development Mode)`, otp };
  }

  const transporter = createTransporter();
  const purposeLabels = { login: "लॉगिन", register: "रजिस्ट्रेशन", reset_password: "पासवर्ड रीसेट" };

  await transporter.sendMail({
    from: process.env.EMAIL_FROM,
    to: email,
    subject: `${otp} - हम हैं हिंदुस्तानी ${purposeLabels[purpose] || ""} OTP`,
    html: otpTemplate(otp, purpose),
  });

  await OTP.create({
    contact: email, otp, type: "email", purpose, ipAddress, userAgent,
    maxAttempts: 3,
    expiresAt: new Date(Date.now() + (parseInt(process.env.OTP_EXPIRES_MINUTES) || 10) * 60 * 1000),
  });

  logger.info(`Email OTP sent to ${email}`);
  return { success: true, message: `OTP ${email} पर भेजा गया` };
};

// ─── Send Welcome Email ───────────────────────────────────────────────────────
const sendWelcomeEmail = async (email, name) => {
  if (process.env.NODE_ENV === "development") return;
  try {
    const transporter = createTransporter();
    await transporter.sendMail({
      from: process.env.EMAIL_FROM,
      to: email,
      subject: "हम हैं हिंदुस्तानी में आपका स्वागत है! 🇮🇳",
      html: welcomeTemplate(name),
    });
  } catch (err) {
    logger.error(`Welcome email failed: ${err.message}`);
  }
};

module.exports = { sendEmailOTP, sendWelcomeEmail };
