import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { api } from "../api";

export default function Pricing() {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(false);
  const [paying, setPaying] = useState(null);
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    api.getPlans().then(r => setPlans(r.plans)).catch(console.error);
  }, []);

  const handleBuy = async (planId) => {
    if (!user) { navigate("/login"); return; }
    setPaying(planId); setLoading(true);
    try {
      const res = await api.createOrder(planId);
      const options = {
        key: res.keyId,
        amount: res.order.amount,
        currency: res.order.currency,
        name: "हम हैं हिंदुस्तानी",
        description: res.plan.nameHindi,
        image: "https://via.placeholder.com/100x100?text=HHH",
        order_id: res.order.id,
        handler: async (response) => {
          try {
            const verify = await api.verifyPayment(response);
            alert("🎉 " + verify.message);
            navigate("/dashboard");
          } catch (e) { alert("Payment verification failed: " + e.message); }
        },
        prefill: { name: res.user.name, email: res.user.email, contact: "+91" + res.user.mobile },
        theme: { color: "#ff6b00" },
        modal: { ondismiss: () => setPaying(null) },
      };
      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (e) { alert(e.message); } finally { setLoading(false); }
  };

  return (
    <div style={{ minHeight: "100vh", background: "#0d0d1a", fontFamily: "'Noto Sans Devanagari', sans-serif", padding: "40px 20px" }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Noto+Sans+Devanagari:wght@400;600;700;800&display=swap'); *{box-sizing:border-box;}`}</style>
      <script src="https://checkout.razorpay.com/v1/checkout.js" async />

      <div style={{ maxWidth: 1000, margin: "0 auto" }}>
        <div style={{ textAlign: "center", marginBottom: 48 }}>
          <span style={{ fontSize: 50 }}>💎</span>
          <h1 style={{ color: "#fff", fontSize: 32, fontWeight: 800, marginTop: 12 }}>Premium Plans</h1>
          <div style={{ display: "flex", justifyContent: "center", gap: 4, margin: "14px 0" }}>
            {["#ff6b00", "#fff", "#138808"].map((c, i) => <div key={i} style={{ height: 4, width: 60, background: c, borderRadius: 2 }} />)}
          </div>
          <p style={{ color: "#888", fontSize: 16 }}>राज्य PCS परीक्षा की सम्पूर्ण सामग्री unlock करें</p>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 24 }}>
          {plans.map((plan, idx) => {
            const isPopular = idx === 1;
            return (
              <div key={plan.id} style={{ background: "#141428", border: `2px solid ${isPopular ? "#ff6b00" : "#2d2d4e"}`, borderRadius: 20, padding: 28, position: "relative", transform: isPopular ? "scale(1.04)" : "scale(1)" }}>
                {isPopular && <div style={{ position: "absolute", top: -14, left: "50%", transform: "translateX(-50%)", background: "linear-gradient(135deg,#ff6b00,#ff8c00)", color: "white", padding: "4px 18px", borderRadius: 20, fontSize: 12, fontWeight: 700, whiteSpace: "nowrap" }}>🔥 सबसे लोकप्रिय</div>}
                <div style={{ textAlign: "center", marginBottom: 20 }}>
                  <h3 style={{ color: "#fff", fontSize: 18, fontWeight: 700 }}>{plan.name}</h3>
                  <p style={{ color: "#888", fontSize: 13, marginTop: 4 }}>{plan.nameHindi}</p>
                  <div style={{ marginTop: 16 }}>
                    <span style={{ color: "#ff6b00", fontSize: 42, fontWeight: 800 }}>₹{plan.amount / 100}</span>
                    <span style={{ color: "#666", fontSize: 14 }}> / {plan.duration} दिन</span>
                  </div>
                </div>
                <ul style={{ listStyle: "none", marginBottom: 24 }}>
                  {plan.features.map(f => (
                    <li key={f} style={{ color: "#ccc", fontSize: 14, padding: "6px 0", borderBottom: "1px solid #1a1a2e", display: "flex", gap: 8 }}>
                      <span style={{ color: "#22c55e" }}>✓</span> {f}
                    </li>
                  ))}
                </ul>
                <button onClick={() => handleBuy(plan.id)} disabled={paying === plan.id} style={{ width: "100%", background: isPopular ? "linear-gradient(135deg,#ff6b00,#ff8c00)" : "transparent", border: "2px solid #ff6b00", color: isPopular ? "white" : "#ff6b00", padding: 14, borderRadius: 10, fontSize: 15, fontWeight: 700, cursor: "pointer", fontFamily: "inherit" }}>
                  {paying === plan.id ? "Processing..." : `💳 ₹${plan.amount / 100} में खरीदें`}
                </button>
              </div>
            );
          })}
        </div>

        <p style={{ textAlign: "center", marginTop: 36, color: "#444", fontSize: 13 }}>
          🔒 100% Secure Payment via Razorpay • UPI, Card, Net Banking • GST Invoice उपलब्ध
        </p>
        <p style={{ textAlign: "center", marginTop: 12, color: "#555", fontSize: 13, cursor: "pointer" }} onClick={() => navigate("/")}>← वापस होम पर</p>
      </div>
    </div>
  );
}
