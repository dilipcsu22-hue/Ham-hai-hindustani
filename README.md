# 🇮🇳 हम हैं हिंदुस्तानी — State PCS Exam Platform

> हिंदी माध्यम में राज्य PCS परीक्षा की सम्पूर्ण तैयारी — PDF, Video, Current Affairs, Premium Subscription

---

## 🏗️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite + React Router |
| Backend | Node.js + Express.js |
| Database | MongoDB + Mongoose |
| OTP SMS | Twilio |
| OTP Email | Nodemailer (Gmail SMTP) |
| File Storage | Cloudinary (PDF + Video) |
| Payments | Razorpay |
| Auth | JWT (Access + Refresh Tokens) |
| Deployment | Docker + Nginx |

---

## 📁 Project Structure

```
ham-hai-hindustani/
├── backend/
│   ├── config/          # DB + Cloudinary + Razorpay config
│   ├── controllers/     # Business logic (auth, content, payment, admin)
│   ├── middleware/       # Auth guard + file upload (Multer+Cloudinary)
│   ├── models/          # Mongoose schemas (User, OTP, Content, Payment)
│   ├── routes/          # Express route files
│   ├── utils/           # OTP sender, JWT generator, logger, seed
│   ├── logs/            # Winston log files (auto-created)
│   ├── server.js        # Express app entry point
│   ├── .env.example     # Copy → .env and fill values
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── components/  # Spinner, Toast, Button, Input, Badge, Modal, ContentCard
│   │   ├── context/     # AuthContext (login/logout/updateUser)
│   │   ├── hooks/       # useToast, useContent, useUpload
│   │   ├── pages/       # Landing, Login, Register, OTPVerify, Dashboard, Admin, Pricing
│   │   ├── services/    # Axios API client (authAPI, contentAPI, paymentAPI, adminAPI)
│   │   └── index.css    # Global CSS variables
│   ├── nginx/           # Nginx config for production
│   ├── Dockerfile
│   └── .env.example
├── docker-compose.yml   # Full stack with MongoDB
└── .gitignore
```

---

## ⚡ Quick Start (Development)

### 1️⃣ Clone & Setup

```bash
git clone <your-repo-url>
cd ham-hai-hindustani
```

### 2️⃣ Backend Setup

```bash
cd backend
npm install

# Create .env file
cp .env.example .env
# Fill in all values (MongoDB, Twilio, Email, Cloudinary, Razorpay)
```

**Backend `.env` values needed:**

| Key | How to get |
|-----|-----------|
| `MONGO_URI` | [MongoDB Atlas](https://cloud.mongodb.com) → Free Cluster → Connect |
| `TWILIO_ACCOUNT_SID` | [Twilio Console](https://console.twilio.com) |
| `TWILIO_AUTH_TOKEN` | Twilio Console |
| `TWILIO_PHONE_NUMBER` | Buy a Twilio number |
| `EMAIL_USER` | Gmail address |
| `EMAIL_PASS` | Gmail → Settings → App Passwords (2FA must be on) |
| `CLOUDINARY_CLOUD_NAME` | [Cloudinary Dashboard](https://cloudinary.com) |
| `CLOUDINARY_API_KEY` | Cloudinary Dashboard |
| `CLOUDINARY_API_SECRET` | Cloudinary Dashboard |
| `RAZORPAY_KEY_ID` | [Razorpay Dashboard](https://dashboard.razorpay.com) → Settings → API Keys |
| `RAZORPAY_KEY_SECRET` | Razorpay Dashboard |
| `JWT_SECRET` | Any random 32+ character string |

```bash
npm run dev   # Starts on http://localhost:5000
```

### 3️⃣ Frontend Setup

```bash
cd ../frontend
npm install

cp .env.example .env
# Set VITE_API_URL=http://localhost:5000/api
# Set VITE_RAZORPAY_KEY_ID=your_razorpay_key_id

npm run dev   # Starts on http://localhost:3000
```

---

## 🐳 Production with Docker

```bash
# 1. Fill backend/.env with production values

# 2. Update docker-compose.yml with your domain and Razorpay live keys

# 3. Run
docker-compose up -d --build

# Logs
docker-compose logs -f backend
docker-compose logs -f frontend
```

---

## 🔐 API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/send-otp` | Send OTP (mobile/email) |
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login with OTP |
| POST | `/api/auth/admin-login` | Admin login with password |
| GET | `/api/auth/me` | Get logged-in user |
| POST | `/api/auth/logout` | Logout |
| POST | `/api/auth/refresh` | Refresh access token |

### Content
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/content` | List content (filters: type, subject, search) |
| POST | `/api/content/upload/pdf` | 🔒 Admin: Upload PDF |
| POST | `/api/content/upload/video` | 🔒 Admin: Upload Video |
| PATCH | `/api/content/:id/toggle-public` | 🔒 Admin: Toggle Private/Public |
| DELETE | `/api/content/:id` | 🔒 Admin: Delete content |
| POST | `/api/content/:id/download` | Get download URL |

### Payment
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/payment/plans` | Get subscription plans |
| POST | `/api/payment/create-order` | Create Razorpay order |
| POST | `/api/payment/verify` | Verify payment signature |
| GET | `/api/payment/history` | User payment history |

### Admin
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/admin/stats` | Dashboard stats |
| GET | `/api/admin/users` | All registered users |
| PATCH | `/api/admin/users/:id/toggle-active` | Block/Unblock user |
| GET | `/api/admin/payments` | All successful payments |

---

## 💰 Subscription Plans

| Plan | Price | Duration |
|------|-------|----------|
| मासिक | ₹199 | 30 दिन |
| तिमाही | ₹499 | 90 दिन |
| वार्षिक | ₹1499 | 365 दिन |

---

## 🔒 Security Features

- JWT Access Token (7d) + Refresh Token (30d)
- OTP brute-force protection (max 5 attempts)
- OTP auto-expire (10 min) via MongoDB TTL index
- Rate limiting (200 req/15min global, 5 OTP req/10min)
- Helmet.js security headers
- MongoDB sanitization (NoSQL injection prevention)
- Admin-only content upload + publish control
- Cloudinary secure URLs for all files

---

## 📞 Support

**Admin Credentials (Development):**
- Email: Set in `ADMIN_EMAIL` env
- Password: Set in `ADMIN_PASSWORD` env

---

*Built with ❤️ for India's PCS aspirants • हम हैं हिंदुस्तानी 🇮🇳*
