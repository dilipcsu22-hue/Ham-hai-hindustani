import { useState, useRef, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { api } from "../api";
import { useAuth } from "../context/AuthContext";
import { PageShell } from "./Login";

export default function OTPVerify() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const { login } = useAuth();
  const [otp, setOtp] = useState(Array(6).fill(""));
  const [timer, setTimer] = useState(60);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const refs = useRef([]);

  useEffect(() => {
    if (!state?.contact) navigate("/login");
  }, []);

  useEffect(() => {
    if (timer > 0) { const t = setTimeout(() => setTimer(t => t - 1), 1000); return () => clearTimeout(t); }
  }, [timer]);

  const handleChange = (val, idx) => {
    if (!/^\d*$/.test(val)) return;
    const next = [...otp]; next[idx] = val;
    setOtp(next);
    if (val && idx < 5) refs.current[idx + 1]?.focus();
  };

  const handleKeyDown = (e, idx) => {
    if (e.key === "Backspace" && !otp[idx] && idx > 0) refs.current[idx - 1]?.focus();
  };

  const verify = async () => {
    const code = otp.join("");
    if (code.length < 6) return setError("6 अंक का OTP दर्ज करें");
    setLoading(true); setError("");
    try {
      const res = await api.verifyOTP(state.contact, code, state.type, state.purpose);
      login(res.token, res.user);
      navigate(res.user.role === "admin" ? "/admin" : "/dashboard");
    } catch (e) {
      setError(e.message);
      setOtp(Array(6).fill(""));
      refs.current[0]?.focus();
    } finally { setLoading(false); }
  };

  const resend = async () => {
    if (timer > 0) return;
    try {
      await api.sendOTP(state.contact, state.type);
      setTimer(60);
      setError("");
    } catch (e) { setError(e.message); }
  };

  return (
    <PageShell title="OTP सत्यापन" subtitle={`${state?.type === "mobile" ? "📱" : "📧"} ${state?.contact} पर OTP भेजा गया`}>
      {error && <div style={{ background: "#dc262620", border: "1px solid #dc2626", borderRadius: 8, padding: "10px 14px", color: "#f87171", fontSize: 13, marginBottom: 16 }}>{error}</div>}
      <div style={{ display: "flex", gap: 10, justifyContent: "center", marginBottom: 28 }}>
        {otp.map((d, i) => (
          <input key={i} ref={el => refs.current[i] = el} value={d}
            onChange={e => handleChange(e.target.value, i)} onKeyDown={e => handleKeyDown(e, i)}
            maxLength={1} style={{ width: 48, height: 56, textAlign: "center", fontSize: 22, fontWeight: 700, background: "#0d0d1a", border: `2px solid ${d ? "#ff6b00" : "#2d2d4e"}`, borderRadius: 10, color: "#fff", outline: "none", fontFamily: "inherit" }} />
        ))}
      </div>
      <button onClick={verify} disabled={loading} style={{ width: "100%", background: "linear-gradient(135deg,#ff6b00,#ff8c00)", border: "none", color: "white", padding: 14, borderRadius: 10, fontSize: 15, fontWeight: 700, cursor: "pointer", fontFamily: "inherit" }}>
        {loading ? "सत्यापित हो रहा है..." : "✅ OTP सत्यापित करें"}
      </button>
      <p style={{ textAlign: "center", marginTop: 18, color: "#555", fontSize: 13 }}>
        {timer > 0 ? `OTP पुनः भेजें (${timer}s)` : <span style={{ color: "#ff6b00", cursor: "pointer" }} onClick={resend}>OTP पुनः भेजें</span>}
      </p>
    </PageShell>
  );
}
