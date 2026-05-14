import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../api";
import { PageShell, styles as s } from "./Login";

export default function Register() {
  const [form, setForm] = useState({ name: "", email: "", mobile: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleRegister = async () => {
    setError("");
    if (!form.name.trim()) return setError("नाम आवश्यक है");
    if (!form.mobile && !form.email) return setError("Mobile या Email आवश्यक है");
    if (form.mobile && !/^[6-9]\d{9}$/.test(form.mobile)) return setError("सही मोबाइल नंबर दर्ज करें");
    setLoading(true);
    try {
      await api.register(form);
      const contact = form.mobile || form.email;
      const type = form.mobile ? "mobile" : "email";
      navigate("/verify-otp", { state: { contact, type, purpose: "register" } });
    } catch (e) { setError(e.message); } finally { setLoading(false); }
  };

  return (
    <PageShell title="नया खाता बनाएं" subtitle="हम हैं हिंदुस्तानी परिवार में शामिल हों">
      {error && <div style={{ background: "#dc262620", border: "1px solid #dc2626", borderRadius: 8, padding: "10px 14px", color: "#f87171", fontSize: 13, marginBottom: 14 }}>{error}</div>}
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        {[
          { label: "पूरा नाम *", key: "name", type: "text", ph: "अपना पूरा नाम" },
          { label: "ईमेल पता", key: "email", type: "email", ph: "email@example.com" },
          { label: "मोबाइल नंबर *", key: "mobile", type: "tel", ph: "10 अंक का मोबाइल नंबर", max: 10 },
        ].map(({ label, key, type, ph, max }) => (
          <div key={key}>
            <label style={{ color: "#888", fontSize: 12, display: "block", marginBottom: 6 }}>{label}</label>
            <input style={{ background: "#0d0d1a", border: "1.5px solid #2d2d4e", color: "#f0f0f0", padding: "12px 16px", borderRadius: 10, fontSize: 14, width: "100%", outline: "none", fontFamily: "inherit" }} placeholder={ph} value={form[key]} onChange={e => setForm({ ...form, [key]: e.target.value })} type={type} maxLength={max} />
          </div>
        ))}
        <div style={{ background: "#13880820", border: "1px solid #13880850", borderRadius: 8, padding: "10px 14px" }}>
          <p style={{ color: "#22c55e", fontSize: 12 }}>📱 मोबाइल पर OTP भेजकर सत्यापित किया जाएगा</p>
        </div>
        <button style={{ background: "linear-gradient(135deg,#ff6b00,#ff8c00)", border: "none", color: "white", padding: 14, borderRadius: 10, fontSize: 15, fontWeight: 700, cursor: "pointer", fontFamily: "inherit" }} onClick={handleRegister} disabled={loading}>
          {loading ? "रजिस्टर हो रहे हैं..." : "📩 OTP से रजिस्टर करें"}
        </button>
        <p style={{ textAlign: "center", color: "#555", fontSize: 13 }}>पहले से खाता है? <Link to="/login" style={{ color: "#ff6b00", textDecoration: "none" }}>लॉग इन करें</Link></p>
      </div>
    </PageShell>
  );
}
