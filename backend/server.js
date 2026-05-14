require("dotenv").config();
const express       = require("express");
const cors          = require("cors");
const helmet        = require("helmet");
const morgan        = require("morgan");
const compression   = require("compression");
const mongoSanitize = require("express-mongo-sanitize");
const rateLimit     = require("express-rate-limit");
const connectDB     = require("./config/database");
const logger        = require("./utils/logger");

const app = express();
connectDB();

// ── Security ──────────────────────────────────────────────────────────────────
app.use(helmet());
app.use(mongoSanitize());
app.use(compression());
app.use(morgan(process.env.NODE_ENV === "production" ? "combined" : "dev"));

// ── Rate Limit (global) ───────────────────────────────────────────────────────
app.use(rateLimit({
  windowMs: 15 * 60 * 1000, max: 200,
  message: { success:false, message:"बहुत अधिक अनुरोध। बाद में प्रयास करें।" },
  standardHeaders: true, legacyHeaders: false,
}));

// ── CORS ──────────────────────────────────────────────────────────────────────
app.use(cors({
  origin: [process.env.FRONTEND_URL, "http://localhost:3000", "http://localhost:5173"].filter(Boolean),
  credentials: true,
  methods: ["GET","POST","PUT","PATCH","DELETE","OPTIONS"],
  allowedHeaders: ["Content-Type","Authorization"],
}));

// ── Body Parsers (webhook needs raw body, must be before express.json) ────────
app.use("/api/payment/webhook", express.raw({ type:"application/json" }));
app.use(express.json({ limit:"10mb" }));
app.use(express.urlencoded({ extended:true, limit:"10mb" }));

// ── Routes ────────────────────────────────────────────────────────────────────
app.use("/api/auth",    require("./routes/authRoutes"));
app.use("/api/content", require("./routes/contentRoutes"));
app.use("/api/payment", require("./routes/paymentRoutes"));
app.use("/api/admin",   require("./routes/adminRoutes"));

// ── Health ────────────────────────────────────────────────────────────────────
app.get("/api/health", (_, res) =>
  res.json({ success:true, message:"🇮🇳 हम हैं हिंदुस्तानी API चालू है", env: process.env.NODE_ENV })
);

// ── 404 ───────────────────────────────────────────────────────────────────────
app.use((req, res) => res.status(404).json({ success:false, message:`Route नहीं मिला: ${req.method} ${req.path}` }));

// ── Error Handler ─────────────────────────────────────────────────────────────
app.use((err, req, res, next) => {
  logger.error(`${err.name}: ${err.message}`);
  if (err.name === "MulterError") return res.status(400).json({ success:false, message:`File Error: ${err.message}` });
  if (err.name === "ValidationError") {
    const msgs = Object.values(err.errors).map(e => e.message).join(", ");
    return res.status(400).json({ success:false, message:msgs });
  }
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    return res.status(409).json({ success:false, message:`${field} पहले से registered है।` });
  }
  res.status(err.status || 500).json({
    success:false,
    message: process.env.NODE_ENV === "production" ? "Server में समस्या आई।" : err.message,
  });
});

// ── Start ─────────────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => logger.info(`🚀 Server: http://localhost:${PORT} [${process.env.NODE_ENV}]`));
module.exports = app;
