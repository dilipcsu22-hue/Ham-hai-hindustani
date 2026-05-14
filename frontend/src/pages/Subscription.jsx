import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { paymentAPI } from "../services/api";
import { useAuth } from "../context/AuthContext";

const PLAN_DISPLAY = {
  monthly:   { emoji: "📅", color: "#3b82f6", badge: "" },
  quarterly: { emoji: "⭐", color: "#ff6b00", badge: "लोकप्रिय" },
  yearly:    { emoji: "👑", color: "#a855f7", badge: "Best Value" },
};

export default function Subscription() {
  const { user, updateUser } = useAuth();
  const navigate = useNavigate();
  const [plans, setPlans] = useState({});
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(null);

  useEffect(() => {
    paymentAPI.getPlans()
      .then(({ data }) => setPlans(data.data))
      .catch(() => toast.error("Plans load नहीं हो सके"))
      .finally(() => setLoading(false));

    // Load Razorpay script
    if (!window.Razorpay) {
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      document.body.appendChild(script);
    }
  }, []);

  const handleSubscribe = async (planKey) => {
    setPaying(planKey);
    try {
      const { data } = await paymentAPI.createOrder(planKey);
      const orderData = data.data;

      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount: orderData.amount,
        currency: orderData.currency,
        name: "हम हैं हिंदुस्तानी",
        description: orderData.plan.name,
        image: "https://via.placeholder.com/100",
        order_id: orderData.orderId,
        prefill: orderData.prefill,
        notes: orderData.notes,
        theme: { color: "#FF6B00" },
        modal: { ondismiss: () => { setPaying(null); toast("Payment रद्द किया गया", { icon: "ℹ️" }); } },
        handler: async (response) => {
          try {
            const { data: verifyData } = await paymentAPI.verifyPayment({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });
            toast.success(verifyData.message);
            // Update user in context
            updateUser({ ...user, subscription: { plan: planKey, isActive: true, endDate: verifyData.data.subscriptionEnd } });
            navigate("/dashboard");
          } catch (err) {
            toast.error(err.response?.data?.message || "Payment verify नहीं हो सका");
          } finally {
            setPaying(null);
          }
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) {
      toast.error(err.response?.data?.message || "Order नहीं बना");
      setPaying(null);
    }
  };

  const isPremium = user?.subscription?.isActive && new Date(user?.subscription?.endDate) > new Date();

  return (
    <div style={{ minHeight: "100vh", background: "#0d0d1a", padding: "40px 20px" }}>
      <div style={{ maxWidth: 900, margin: "0 auto" }}>

        {/* Header */}
        <div className="fade-up" style={{ textAlign: "center", marginBottom: 48 }}>
          <div style={{ fontSize: 50, marginBottom: 12 }}>👑</div>
          <h1 style={{ fontFamily: "'Tiro Devanagari Hindi', serif", fontSize: 32, color: "#fff" }}>Premium Subscription</h1>
          <p style={{ color: "#888", fontSize: 15, marginTop: 8 }}>हमारे Premium सदस्य बनें और सब कुछ Access करें</p>
        </div>

        {/* Current Status */}
        {isPremium && (
          <div style={{ background: "#16a34a15", border: "1px solid #22c55e40", borderRadius: 14, padding: "20px 24px", marginBottom: 32, display: "flex", alignItems: "center", gap: 16 }}>
            <span style={{ fontSize: 32 }}>✅</span>
            <div>
              <div style={{ color: "#22c55e", fontWeight: 700, fontSize: 16 }}>आप Premium सदस्य हैं!</div>
              <div style={{ color: "#888", fontSize: 13 }}>
                Plan: {user.subscription.plan} • समाप्ति: {new Date(user.subscription.endDate).toLocaleDateString("hi-IN")}
              </div>
            </div>
          </div>
        )}

        {/* Plans */}
        {loading ? (
          <div style={{ textAlign: "center", color: "#555", padding: 60 }}>Plans Load हो रहे हैं...</div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 20 }}>
            {Object.entries(plans).map(([key, plan]) => {
              const display = PLAN_DISPLAY[key];
              const price = plan.amount / 100;
              const isCurrentPlan = user?.subscription?.plan === key && isPremium;

              return (
                <div key={key} className="fade-up" style={{
                  background: "#141428", border: `2px solid ${isCurrentPlan ? "#22c55e" : display.color + "40"}`,
                  borderRadius: 18, padding: "28px 24px", position: "relative", transition: "transform 0.2s",
                }}
                  onMouseEnter={e => e.currentTarget.style.transform = "translateY(-6px)"}
                  onMouseLeave={e => e.currentTarget.style.transform = "translateY(0)"}>

                  {display.badge && (
                    <div style={{ position: "absolute", top: -12, left: "50%", transform: "translateX(-50%)", background: display.color, color: "white", padding: "4px 16px", borderRadius: 20, fontSize: 12, fontWeight: 700, whiteSpace: "nowrap" }}>
                      {display.badge}
                    </div>
                  )}

                  <div style={{ textAlign: "center", marginBottom: 24 }}>
                    <div style={{ fontSize: 40 }}>{display.emoji}</div>
                    <h3 style={{ color: "#fff", fontSize: 20, marginTop: 8 }}>{plan.name}</h3>
                    <div style={{ marginTop: 12 }}>
                      <span style={{ color: display.color, fontSize: 40, fontWeight: 800 }}>₹{price}</span>
                      <span style={{ color: "#666", fontSize: 14 }}>/{plan.duration} दिन</span>
                    </div>
                  </div>

                  <ul style={{ listStyle: "none", marginBottom: 24 }}>
                    {plan.features.map((f) => (
                      <li key={f} style={{ color: "#ccc", fontSize: 14, padding: "6px 0", display: "flex", gap: 8, alignItems: "center" }}>
                        <span style={{ color: display.color }}>✓</span> {f}
                      </li>
                    ))}
                  </ul>

                  <button
                    disabled={paying === key || isCurrentPlan}
                    onClick={() => handleSubscribe(key)}
                    style={{
                      width: "100%", padding: "13px", border: "none", borderRadius: 10, fontSize: 15, fontWeight: 700, cursor: isCurrentPlan ? "default" : "pointer", fontFamily: "inherit", transition: "all 0.2s",
                      background: isCurrentPlan ? "#16a34a20" : `linear-gradient(135deg, ${display.color}, ${display.color}dd)`,
                      color: isCurrentPlan ? "#22c55e" : "white",
                      opacity: paying && paying !== key ? 0.7 : 1,
                    }}>
                    {isCurrentPlan ? "✅ Active Plan" : paying === key ? "Processing..." : `Razorpay से भुगतान करें`}
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {/* Features */}
        <div style={{ marginTop: 48, background: "#141428", border: "1px solid #2d2d4e", borderRadius: 16, padding: 28 }}>
          <h3 style={{ color: "#ccc", fontSize: 18, marginBottom: 20, textAlign: "center" }}>🔒 100% सुरक्षित भुगतान</h3>
          <div style={{ display: "flex", gap: 20, justifyContent: "center", flexWrap: "wrap" }}>
            {["🔐 SSL Encrypted", "🏦 Razorpay Secured", "↩️ Refund Policy", "📱 UPI / Card / NetBanking"].map(f => (
              <span key={f} style={{ color: "#888", fontSize: 13 }}>{f}</span>
            ))}
          </div>
        </div>

        <div style={{ textAlign: "center", marginTop: 24 }}>
          <button onClick={() => navigate("/dashboard")} className="btn-outline" style={{ padding: "10px 24px" }}>← Dashboard पर वापस जाएं</button>
        </div>
      </div>
    </div>
  );
}
