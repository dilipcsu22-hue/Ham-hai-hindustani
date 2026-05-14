const Razorpay = require("razorpay");

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

const PLANS = {
  monthly: {
    id: "monthly",
    name: "मासिक प्लान",
    nameHindi: "1 महीना - पूर्ण एक्सेस",
    amount: 19900,        // ₹199 in paise
    currency: "INR",
    duration: 30,         // days
    features: [
      "सभी PDF नोट्स",
      "सभी वीडियो लेक्चर",
      "करंट अफेयर्स",
      "मॉक टेस्ट",
    ],
  },
  quarterly: {
    id: "quarterly",
    name: "तिमाही प्लान",
    nameHindi: "3 महीने - सर्वोत्तम मूल्य",
    amount: 49900,        // ₹499
    currency: "INR",
    duration: 90,
    features: [
      "सभी PDF नोट्स",
      "सभी वीडियो लेक्चर",
      "करंट अफेयर्स",
      "मॉक टेस्ट",
      "डाउनलोड (Offline)",
    ],
  },
  yearly: {
    id: "yearly",
    name: "वार्षिक प्लान",
    nameHindi: "12 महीने - सर्वश्रेष्ठ डील",
    amount: 149900,       // ₹1499
    currency: "INR",
    duration: 365,
    features: [
      "सभी PDF नोट्स",
      "सभी वीडियो लेक्चर",
      "करंट अफेयर्स",
      "मॉक टेस्ट",
      "डाउनलोड (Offline)",
      "1-1 Mentorship",
      "Study Plan",
    ],
  },
};

module.exports = { razorpay, PLANS };
