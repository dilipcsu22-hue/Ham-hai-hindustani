import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { api } from "../api";

export default function Login() {
  const [tab, setTab] = useState("user");
  const [method, setMethod] = useState("mobile");
  const [contact, setContact] = useState("");
  const [adminEmail, setAdminEmail] = useState("");
  const [adminPass, setAdminPass] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleUserLogin = async () => {
    setError("");
    if (!contact) return setError("कृपया " + (method === "mobile" ? "मोबाइल नंबर" : "ईमेल") + " दर्ज करें");
    setLoading(true);
    try {
      await api.sendOTP(contact, method);
      navigate("/verify-otp", { state: { contact, type: method, purpose: "login" } });
    } catch (e) { setError(e.message); } finally { setLoading(false); }
  };

  const handleAdminLogin = async () => {
    setError("");
    if (!adminEmail || !adminPass) return setError("सभी फील्ड भरें");
    setLoading(true);
    try {
      const res = await api.adminLogin(adminEmail, adminPass);
      login(res.token, res.user);
      navigate("/admin");
    } catch (e) { setError(e.message); } finally { setLoading(false); }
  };

  return (
    <PageShell title="लॉग इन करें" subtitle="अपने खाते में प्रवेश करें">
      <div style={styles.tabRow}>
        {[["user", "👤 छात्र"], ["admin", "🛡️ Admin"]].map(([t, l]) => (
          <button key={t} onClick={() => { setTab(t); setError(""); }} style={{ ...styles.tabBtn, background: tab === t ? "linear-gradient(135deg,#ff6b00,#ff8c00)" : "transparent", color: tab === t ? "#fff" : "#666" }}>{l}</button>
        ))}
      </div>

      {error && <div style={styles.errorBox}>{error}</div>}

      {tab === "user" && (
        <>
          <div style={styles.methodRow}>
            {[["mobile", "📱 मोबाइल"], ["email", "📧 ईमेल"]].map(([m, l]) => (
              <button key={m} onClick={() => { setMethod(m); setContact(""); }} style={{ ...styles.methodBtn, borderColor: method === m ? "#ff6b00" : "#2d2d4e", color: method === m ? "#ff6b00" : "#666", background: method === m ? "#ff6b0015" : "transparent" }}>{l}</button>
            ))}
          </div>
          <input style={styles.input} placeholder={method === "mobile" ? "10 अंक का मोबाइल नंबर" : "ईमेल पता"} value={contact} onChange={e => setContact(e.target.value)} type={method === "email" ? "email" : "tel"} maxLength={method === "mobile" ? 10 : undefined} />
          <button style={styles.primaryBtn} onClick={handleUserLogin} disabled={loading}>{loading ? "OTP भेज रहे हैं..." : "📩 OTP भेजें"}</button>
          <p style={styles.linkText}>खाता नहीं है? <Link to="/register" style={styles.link}>रजिस्टर करें</Link></p>
        </>
      )}

      {tab === "admin" && (
        <>
          <input style={styles.input} placeholder="admin@hamhaihindustani.in" value={adminEmail} onChange={e => setAdminEmail(e.target.value)} type="email" />
          <input style={{ ...styles.input, marginTop: 12 }} placeholder="पासवर्ड" value={adminPass} onChange={e => setAdminPass(e.target.value)} type="password" />
          <button style={{ ...styles.primaryBtn, marginTop: 16 }} onClick={handleAdminLogin} disabled={loading}>{loading ? "लॉग इन..." : "🛡️ Admin लॉग इन"}</button>
        </>
      )}
      <p style={{ ...styles.linkText, marginTop: 24 }}><Link to="/" style={styles.link}>← होम पर जाएं</Link></p>
    </PageShell>
  );
}

// ── Shared Login/Register Shell ────────────────────────────────────────────────
export function PageShell({ title, subtitle, children }) {
  return (
    <div style={{ minHeight: "100vh", background: "#0d0d1a", display: "flex", alignItems: "center", justifyContent: "center", padding: 20, fontFamily: "'Noto Sans Devanagari', sans-serif" }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Noto+Sans+Devanagari:wght@400;600;700;800&display=swap'); *{box-sizing:border-box;margin:0;padding:0;} @keyframes fadeUp{from{transform:translateY(30px);opacity:0}to{transform:translateY(0);opacity:1}}`}</style>
      <div style={{ width: "100%", maxWidth: 440, animation: "fadeUp 0.5s ease" }}>
        <div style={{ textAlign: "center", marginBottom: 28 }}>
          <span style={{ fontSize: 52 }}>🇮🇳</span>
          <h2 style={{ color: "#fff", fontSize: 24, fontWeight: 800, marginTop: 10 }}>{title}</h2>
          <p style={{ color: "#666", fontSize: 14, marginTop: 6 }}>{subtitle}</p>
        </div>
        <div style={{ background: "#141428", border: "1px solid #2d2d4e", borderRadius: 18, padding: 32 }}>
          {children}
        </div>
      </div>
    </div>
  );
}

const styles = {
  tabRow: { display: "flex", gap: 4, background: "#0d0d1a", padding: 4, borderRadius: 10, marginBottom: 24 },
  tabBtn: { flex: 1, padding: 10, borderRadius: 8, border: "none", fontWeight: 600, cursor: "pointer", fontSize: 14, fontFamily: "inherit", transition: "all 0.2s" },
  methodRow: { display: "flex", gap: 8, marginBottom: 14 },
  methodBtn: { flex: 1, padding: 10, borderRadius: 8, border: "1.5px solid", fontWeight: 600, cursor: "pointer", fontSize: 13, fontFamily: "inherit", transition: "all 0.2s" },
  input: { background: "#0d0d1a", border: "1.5px solid #2d2d4e", color: "#f0f0f0", padding: "13px 16px", borderRadius: 10, fontSize: 15, width: "100%", outline: "none", fontFamily: "inherit" },
  primaryBtn: { width: "100%", background: "linear-gradient(135deg,#ff6b00,#ff8c00)", border: "none", color: "white", padding: "14px", borderRadius: 10, fontSize: 15, fontWeight: 700, cursor: "pointer", marginTop: 14, fontFamily: "inherit" },
  errorBox: { background: "#dc262620", border: "1px solid #dc2626", borderRadius: 8, padding: "10px 14px", color: "#f87171", fontSize: 13, marginBottom: 14 },
  linkText: { textAlign: "center", color: "#555", fontSize: 13, marginTop: 16 },
  link: { color: "#ff6b00", textDecoration: "none" },
};
