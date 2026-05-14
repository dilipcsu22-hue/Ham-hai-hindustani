// ══════════════════════════════════════════════════════════
//  हम हैं हिंदुस्तानी  —  Frontend (React + Real API)
//  frontend/HamHaiHindustani.jsx
// ══════════════════════════════════════════════════════════
import { useState, useEffect, useRef, useCallback } from "react";

// ─── API Base URL ─────────────────────────────────────────
const API = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

// ─── API Helper ───────────────────────────────────────────
const api = async (endpoint, method = "GET", body = null, token = null) => {
  const headers = { "Content-Type": "application/json" };
  if (token) headers["Authorization"] = `Bearer ${token}`;
  const config = { method, headers, credentials: "include" };
  if (body && method !== "GET") config.body = JSON.stringify(body);
  const res = await fetch(`${API}${endpoint}`, config);
  const data = await res.json();
  if (!data.success) throw new Error(data.message || "Server error");
  return data;
};

// ─── Load Razorpay script ─────────────────────────────────
const loadRazorpay = () =>
  new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.onload = () => resolve(true);
    s.onerror = () => resolve(false);
    document.body.appendChild(s);
  });

const SUBJECTS = [
  { id: 1, name: "सामान्य अध्ययन I",  icon: "📜", desc: "इतिहास, भूगोल, कला एवं संस्कृति" },
  { id: 2, name: "सामान्य अध्ययन II", icon: "⚖️", desc: "राजव्यवस्था, शासन, संविधान" },
  { id: 3, name: "सामान्य अध्ययन III",icon: "📊", desc: "अर्थव्यवस्था, विज्ञान, पर्यावरण" },
  { id: 4, name: "सामान्य अध्ययन IV", icon: "🧭", desc: "नैतिकता, सत्यनिष्ठा, अभिरुचि" },
  { id: 5, name: "करंट अफेयर्स",      icon: "📰", desc: "दैनिक, मासिक समसामयिकी" },
  { id: 6, name: "निबंध",             icon: "✍️", desc: "हिंदी निबंध एवं प्रारूप लेखन" },
];

// ─── Toast ────────────────────────────────────────────────
function Toast({ msg, type, onClose }) {
  useEffect(() => { const t = setTimeout(onClose, 4000); return () => clearTimeout(t); }, [onClose]);
  const colors = { success: "#22c55e", error: "#ef4444", info: "#f59e0b", warn: "#eab308" };
  return (
    <div style={{ position:"fixed",top:24,right:24,zIndex:9999,background:"#141428",border:`2px solid ${colors[type]||colors.info}`,borderRadius:14,padding:"14px 20px",minWidth:280,maxWidth:380,boxShadow:`0 8px 40px rgba(0,0,0,0.5),0 0 24px ${colors[type]}30`,display:"flex",alignItems:"center",gap:12,animation:"slideIn 0.3s ease" }}>
      <span style={{ fontSize:20 }}>{type==="success"?"✅":type==="error"?"❌":type==="warn"?"⚠️":"ℹ️"}</span>
      <span style={{ color:"#f0f0f0",fontSize:14,fontFamily:"inherit",lineHeight:1.4 }}>{msg}</span>
      <button onClick={onClose} style={{ marginLeft:"auto",background:"none",border:"none",color:"#555",cursor:"pointer",fontSize:18 }}>×</button>
    </div>
  );
}

// ─── Main App ─────────────────────────────────────────────
export default function App() {
  const [screen, setScreen] = useState("landing");
  const [token,  setToken]  = useState(() => localStorage.getItem("hhh_token"));
  const [user,   setUser]   = useState(null);
  const [toast,  setToast]  = useState(null);
  const [otpState, setOtpState] = useState(null);

  const showToast = useCallback((msg, type = "info") => setToast({ msg, type }), []);

  // Auto-restore session
  useEffect(() => {
    if (token) {
      api("/auth/me", "GET", null, token)
        .then(data => { setUser(data.user); setScreen(data.user.role === "admin" ? "admin" : "dashboard"); })
        .catch(() => { localStorage.removeItem("hhh_token"); setToken(null); });
    }
  }, []);

  const login = (userData, tkn) => {
    localStorage.setItem("hhh_token", tkn);
    setToken(tkn); setUser(userData);
    setScreen(userData.role === "admin" ? "admin" : "dashboard");
  };

  const logout = async () => {
    try { await api("/auth/logout", "POST", null, token); } catch (_) {}
    localStorage.removeItem("hhh_token");
    setToken(null); setUser(null); setScreen("landing");
    showToast("सफलतापूर्वक लॉग आउट हो गए", "info");
  };

  return (
    <div style={{ minHeight:"100vh", background:"#0d0d1a", fontFamily:"'Noto Sans Devanagari','Noto Sans',sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Noto+Sans+Devanagari:wght@300;400;500;600;700;800&family=Tiro+Devanagari+Hindi:ital@0;1&display=swap');
        *{box-sizing:border-box;margin:0;padding:0}
        ::-webkit-scrollbar{width:6px}::-webkit-scrollbar-track{background:#1a1a2e}::-webkit-scrollbar-thumb{background:#ff6b00;border-radius:3px}
        @keyframes slideIn{from{transform:translateX(120px);opacity:0}to{transform:translateX(0);opacity:1}}
        @keyframes fadeUp{from{transform:translateY(28px);opacity:0}to{transform:translateY(0);opacity:1}}
        @keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}
        @keyframes pulse{0%,100%{opacity:1}50%{opacity:0.55}}
        @keyframes glow{0%,100%{box-shadow:0 0 20px rgba(255,107,0,0.3)}50%{box-shadow:0 0 40px rgba(255,107,0,0.6)}}
        .btn{border:none;cursor:pointer;font-family:inherit;font-weight:600;border-radius:10px;transition:all 0.2s}
        .btn-primary{background:linear-gradient(135deg,#ff6b00,#ff8c00);color:white;padding:13px 28px;font-size:15px}
        .btn-primary:hover{transform:translateY(-2px);box-shadow:0 8px 28px rgba(255,107,0,0.45)}
        .btn-primary:disabled{opacity:0.6;cursor:not-allowed;transform:none}
        .btn-outline{background:transparent;border:2px solid #ff6b00;color:#ff6b00;padding:11px 24px;font-size:14px}
        .btn-outline:hover{background:#ff6b0018}
        .btn-green{background:linear-gradient(135deg,#15803d,#22c55e);color:white;padding:9px 18px;font-size:13px}
        .btn-red{background:linear-gradient(135deg,#b91c1c,#ef4444);color:white;padding:9px 18px;font-size:13px}
        .btn-ghost{background:transparent;border:1px solid #2d2d4e;color:#888;padding:9px 18px;font-size:13px}
        .btn-ghost:hover{border-color:#ff6b00;color:#ff6b00}
        .input{background:#1a1a2e;border:1.5px solid #2d2d4e;color:#f0f0f0;padding:13px 16px;border-radius:10px;font-size:15px;width:100%;outline:none;transition:border-color 0.2s;font-family:inherit}
        .input:focus{border-color:#ff6b00;box-shadow:0 0 0 3px rgba(255,107,0,0.12)}
        .input::placeholder{color:#444}
        .card{background:#141428;border:1px solid #2d2d4e;border-radius:16px;padding:24px}
        .tab{padding:10px 18px;border-radius:8px;cursor:pointer;font-size:14px;color:#777;border:none;background:none;font-family:inherit;font-weight:500;transition:all 0.2s}
        .tab.active{background:#ff6b0020;color:#ff6b00;border:1px solid #ff6b0040}
        .tab:hover:not(.active){color:#ccc;background:#ffffff08}
        .badge{display:inline-flex;align-items:center;gap:4px;padding:3px 10px;border-radius:20px;font-size:11px;font-weight:600}
        .badge-green{background:#16a34a20;color:#22c55e;border:1px solid #22c55e40}
        .badge-red{background:#dc262620;color:#f87171;border:1px solid #f8717140}
        .badge-orange{background:#ff6b0020;color:#ff8c00;border:1px solid #ff8c0040}
        .badge-blue{background:#1d4ed820;color:#60a5fa;border:1px solid #60a5fa40}
        .row{display:flex;align-items:center;gap:14px;padding:16px;border-radius:12px;border:1px solid #2d2d4e;background:#0d0d1a;transition:all 0.2s}
        .row:hover{border-color:#ff6b0050;background:#141428;transform:translateX(4px)}
        select.input option{background:#141428}
      `}</style>

      {toast && <Toast msg={toast.msg} type={toast.type} onClose={() => setToast(null)} />}

      {screen === "landing"   && <LandingScreen setScreen={setScreen} />}
      {screen === "login"     && <LoginScreen setScreen={setScreen} setOtpState={setOtpState} showToast={showToast} login={login} />}
      {screen === "otp"       && <OTPScreen otpState={otpState} setScreen={setScreen} showToast={showToast} login={login} setOtpState={setOtpState} />}
      {screen === "register"  && <RegisterScreen setScreen={setScreen} setOtpState={setOtpState} showToast={showToast} login={login} />}
      {screen === "dashboard" && <UserDashboard user={user} token={token} subjects={SUBJECTS} logout={logout} showToast={showToast} setScreen={setScreen} />}
      {screen === "admin"     && <AdminDashboard user={user} token={token} subjects={SUBJECTS} logout={logout} showToast={showToast} />}
    </div>
  );
}

// ─── Landing ──────────────────────────────────────────────
function LandingScreen({ setScreen }) {
  return (
    <div style={{ minHeight:"100vh",display:"flex",flexDirection:"column",position:"relative",overflow:"hidden" }}>
      <div style={{ position:"absolute",inset:0,background:"radial-gradient(ellipse at 15% 15%,rgba(255,107,0,0.18) 0%,transparent 55%),radial-gradient(ellipse at 85% 85%,rgba(19,136,8,0.13) 0%,transparent 55%)" }} />
      <div style={{ position:"absolute",top:-120,right:-120,width:450,height:450,borderRadius:"50%",border:"1px solid rgba(255,107,0,0.08)",animation:"spin 40s linear infinite" }} />

      <div style={{ flex:1,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",padding:"48px 24px",position:"relative",animation:"fadeUp 0.8s ease" }}>
        <div style={{ fontSize:88,marginBottom:4,filter:"drop-shadow(0 0 40px rgba(255,107,0,0.5))" }}>🇮🇳</div>
        <h1 style={{ fontFamily:"'Tiro Devanagari Hindi',serif",fontSize:46,color:"#fff",fontWeight:700,textAlign:"center",lineHeight:1.15,textShadow:"0 0 50px rgba(255,107,0,0.4)" }}>हम हैं हिंदुस्तानी</h1>
        <div style={{ display:"flex",justifyContent:"center",margin:"14px 0" }}>
          {["#ff6b00","white","#138808"].map((c,i) => <div key={i} style={{ height:3,width:56,background:c,borderRadius:2,margin:"0 3px" }} />)}
        </div>
        <p style={{ color:"#aaa",fontSize:15,marginBottom:4,textAlign:"center" }}>राज्य PCS परीक्षा तैयारी प्लेटफॉर्म • हिंदी माध्यम</p>
        <p style={{ color:"#555",fontSize:13,textAlign:"center",marginBottom:36 }}>सम्पूर्ण GS • करंट अफेयर्स • PDF & Video</p>

        <div style={{ display:"flex",gap:10,flexWrap:"wrap",justifyContent:"center",marginBottom:40 }}>
          {["📄 PDF नोट्स","🎥 वीडियो लेक्चर","📰 करंट अफेयर्स","🔒 Secured Content","💳 Premium Plans"].map(f => (
            <span key={f} style={{ background:"#141428",border:"1px solid #2d2d4e",color:"#bbb",padding:"8px 16px",borderRadius:20,fontSize:13 }}>{f}</span>
          ))}
        </div>

        <div style={{ display:"flex",gap:32,marginBottom:44,flexWrap:"wrap",justifyContent:"center" }}>
          {[["500+","PDF नोट्स"],["200+","वीडियो"],["50+","विषय"],["10K+","छात्र"]].map(([n,l]) => (
            <div key={l} style={{ textAlign:"center" }}>
              <div style={{ fontSize:28,fontWeight:800,color:"#ff6b00" }}>{n}</div>
              <div style={{ fontSize:12,color:"#555" }}>{l}</div>
            </div>
          ))}
        </div>

        <div style={{ display:"flex",gap:16,flexWrap:"wrap",justifyContent:"center" }}>
          <button className="btn btn-primary" style={{ fontSize:16,padding:"15px 44px",animation:"glow 2.5s ease infinite" }} onClick={() => setScreen("register")}>📝 अभी रजिस्टर करें</button>
          <button className="btn btn-outline" style={{ fontSize:16,padding:"15px 44px" }} onClick={() => setScreen("login")}>🔑 लॉग इन करें</button>
        </div>
      </div>
      <div style={{ padding:"16px 24px",borderTop:"1px solid #1a1a2e",textAlign:"center" }}>
        <p style={{ color:"#333",fontSize:12 }}>© 2026 हम हैं हिंदुस्तानी • Powered by Node.js • MongoDB • Cloudinary • Razorpay</p>
      </div>
    </div>
  );
}

// ─── Login Screen ─────────────────────────────────────────
function LoginScreen({ setScreen, setOtpState, showToast, login }) {
  const [tab, setTab]   = useState("user");
  const [method, setMethod] = useState("mobile");
  const [contact, setContact] = useState("");
  const [adminEmail, setAdminEmail] = useState("");
  const [adminPass,  setAdminPass]  = useState("");
  const [loading, setLoading] = useState(false);

  const sendOTP = async () => {
    if (!contact.trim()) return showToast("संपर्क जानकारी दर्ज करें","error");
    if (method==="mobile" && !/^[6-9]\d{9}$/.test(contact)) return showToast("सही 10 अंक का मोबाइल नंबर दर्ज करें","error");
    if (method==="email"  && !/\S+@\S+\.\S+/.test(contact)) return showToast("सही ईमेल दर्ज करें","error");
    setLoading(true);
    try {
      const data = await api("/auth/send-otp","POST",{ contact, type:method, purpose:"login" });
      setOtpState({ contact, type:method, purpose:"login", otpId:data.otpId });
      showToast(data.message,"success");
      setScreen("otp");
    } catch(e) { showToast(e.message,"error"); }
    finally    { setLoading(false); }
  };

  const adminLogin = async () => {
    if (!adminEmail||!adminPass) return showToast("ईमेल और पासवर्ड दर्ज करें","error");
    setLoading(true);
    try {
      const data = await api("/auth/admin-login","POST",{ email:adminEmail, password:adminPass });
      login(data.user, data.token);
      showToast(data.message,"success");
    } catch(e) { showToast(e.message,"error"); }
    finally    { setLoading(false); }
  };

  return (
    <div style={{ minHeight:"100vh",display:"flex",alignItems:"center",justifyContent:"center",padding:20,background:"radial-gradient(ellipse at top,#1a0800,#0d0d1a 65%)" }}>
      <div style={{ width:"100%",maxWidth:440,animation:"fadeUp 0.5s ease" }}>
        <div style={{ textAlign:"center",marginBottom:28 }}>
          <span style={{ fontSize:52 }}>🇮🇳</span>
          <h2 style={{ fontFamily:"'Tiro Devanagari Hindi',serif",fontSize:28,color:"#fff",marginTop:8 }}>हम हैं हिंदुस्तानी</h2>
          <p style={{ color:"#555",fontSize:13,marginTop:4 }}>लॉग इन करें</p>
        </div>

        <div className="card" style={{ padding:32 }}>
          {/* Tabs */}
          <div style={{ display:"flex",gap:4,background:"#0d0d1a",padding:4,borderRadius:10,marginBottom:26 }}>
            {[["user","👤 छात्र"],["admin","🛡️ Admin"]].map(([t,l]) => (
              <button key={t} onClick={() => setTab(t)} style={{ flex:1,padding:10,borderRadius:8,border:"none",background:tab===t?"linear-gradient(135deg,#ff6b00,#ff8c00)":"transparent",color:tab===t?"white":"#555",fontWeight:600,cursor:"pointer",fontSize:14,fontFamily:"inherit",transition:"all 0.2s" }}>{l}</button>
            ))}
          </div>

          {tab === "user" && (
            <div style={{ display:"flex",flexDirection:"column",gap:16 }}>
              <div style={{ display:"flex",gap:8 }}>
                {[["mobile","📱 मोबाइल"],["email","📧 ईमेल"]].map(([m,l]) => (
                  <button key={m} onClick={() => { setMethod(m); setContact(""); }} style={{ flex:1,padding:10,border:`1.5px solid ${method===m?"#ff6b00":"#2d2d4e"}`,background:method===m?"#ff6b0015":"transparent",color:method===m?"#ff6b00":"#555",borderRadius:8,cursor:"pointer",fontSize:13,fontWeight:600,fontFamily:"inherit",transition:"all 0.2s" }}>{l}</button>
                ))}
              </div>
              <input className="input" placeholder={method==="mobile"?"10 अंक का मोबाइल नंबर":"email@example.com"} value={contact} onChange={e=>setContact(e.target.value)} type={method==="mobile"?"tel":"email"} maxLength={method==="mobile"?10:undefined} onKeyDown={e=>e.key==="Enter"&&sendOTP()} />
              <button className="btn btn-primary" style={{ width:"100%",padding:14 }} onClick={sendOTP} disabled={loading}>{loading?<span style={{animation:"pulse 1s infinite"}}>OTP भेज रहे हैं...</span>:"📩 OTP भेजें"}</button>
              <p style={{ textAlign:"center",color:"#444",fontSize:13 }}>खाता नहीं है? <span style={{ color:"#ff6b00",cursor:"pointer" }} onClick={()=>setScreen("register")}>रजिस्टर करें</span></p>
            </div>
          )}

          {tab === "admin" && (
            <div style={{ display:"flex",flexDirection:"column",gap:16 }}>
              <div><label style={{ color:"#666",fontSize:12,display:"block",marginBottom:6 }}>Admin ईमेल</label><input className="input" placeholder="admin@example.com" value={adminEmail} onChange={e=>setAdminEmail(e.target.value)} type="email" /></div>
              <div><label style={{ color:"#666",fontSize:12,display:"block",marginBottom:6 }}>पासवर्ड</label><input className="input" placeholder="••••••••" value={adminPass} onChange={e=>setAdminPass(e.target.value)} type="password" onKeyDown={e=>e.key==="Enter"&&adminLogin()} /></div>
              <button className="btn btn-primary" style={{ width:"100%",padding:14 }} onClick={adminLogin} disabled={loading}>{loading?"लॉग इन हो रहे हैं...":"🛡️ Admin लॉग इन"}</button>
            </div>
          )}
        </div>
        <p style={{ textAlign:"center",marginTop:20,color:"#444",fontSize:13,cursor:"pointer" }} onClick={()=>setScreen("landing")}>← वापस जाएं</p>
      </div>
    </div>
  );
}

// ─── OTP Screen ───────────────────────────────────────────
function OTPScreen({ otpState, setScreen, showToast, login, setOtpState }) {
  const [digits, setDigits] = useState(["","","","","",""]);
  const [timer,  setTimer]  = useState(60);
  const [loading,setLoading]= useState(false);
  const refs = useRef([]);

  useEffect(() => { if(timer>0){const t=setTimeout(()=>setTimer(t=>t-1),1000);return()=>clearTimeout(t);} },[timer]);

  const handleInput = (val,i) => {
    if(!/^\d*$/.test(val)) return;
    const n=[...digits]; n[i]=val; setDigits(n);
    if(val&&i<5) refs.current[i+1]?.focus();
  };

  const verify = async () => {
    const otp = digits.join("");
    if(otp.length<6) return showToast("6 अंक का OTP दर्ज करें","error");
    setLoading(true);
    try {
      const data = await api("/auth/verify-otp","POST",{ contact:otpState.contact, otp, type:otpState.type, purpose:otpState.purpose });
      if(otpState.purpose==="login") {
        login(data.user, data.token);
        showToast(data.message,"success");
      } else if(otpState.purpose==="register") {
        setOtpState(s=>({...s, verified:true, verifiedContact:otpState.contact}));
        showToast("OTP सत्यापित! अब पंजीकरण पूरा करें।","success");
        setScreen("register");
      }
    } catch(e) { showToast(e.message,"error"); setDigits(["","","","","",""]); refs.current[0]?.focus(); }
    finally   { setLoading(false); }
  };

  const resend = async () => {
    if(timer>0) return;
    try {
      const data = await api("/auth/send-otp","POST",{ contact:otpState.contact, type:otpState.type, purpose:otpState.purpose });
      showToast(data.message,"success"); setTimer(60);
    } catch(e) { showToast(e.message,"error"); }
  };

  return (
    <div style={{ minHeight:"100vh",display:"flex",alignItems:"center",justifyContent:"center",padding:20,background:"radial-gradient(ellipse at top,#1a0800,#0d0d1a 65%)" }}>
      <div style={{ width:"100%",maxWidth:400,animation:"fadeUp 0.5s ease" }}>
        <div style={{ textAlign:"center",marginBottom:28 }}><div style={{ fontSize:64 }}>🔐</div><h2 style={{ color:"#fff",fontSize:24,marginTop:8 }}>OTP सत्यापन</h2><p style={{ color:"#666",fontSize:13,marginTop:6 }}>{otpState?.type==="mobile"?`📱 +91 ${otpState.contact}`:`📧 ${otpState.contact}`} पर OTP भेजा गया</p></div>
        <div className="card" style={{ padding:32 }}>
          <div style={{ display:"flex",gap:10,justifyContent:"center",marginBottom:32 }}>
            {digits.map((d,i) => (
              <input key={i} ref={el=>refs.current[i]=el} value={d} onChange={e=>handleInput(e.target.value,i)} onKeyDown={e=>{if(e.key==="Backspace"&&!d&&i>0)refs.current[i-1]?.focus();if(e.key==="Enter"&&i===5)verify();}} maxLength={1} style={{ width:48,height:56,textAlign:"center",fontSize:24,fontWeight:800,background:"#0d0d1a",border:`2px solid ${d?"#ff6b00":"#2d2d4e"}`,borderRadius:10,color:"#fff",outline:"none",transition:"border-color 0.2s",fontFamily:"monospace" }} />
            ))}
          </div>
          <button className="btn btn-primary" style={{ width:"100%",padding:14 }} onClick={verify} disabled={loading}>{loading?"सत्यापित हो रहा है...":"✅ OTP सत्यापित करें"}</button>
          <div style={{ textAlign:"center",marginTop:18 }}>
            {timer>0 ? <span style={{ color:"#444",fontSize:13 }}>पुनः OTP ({timer}s)</span> : <span style={{ color:"#ff6b00",fontSize:13,cursor:"pointer" }} onClick={resend}>🔄 OTP पुनः भेजें</span>}
          </div>
        </div>
        <p style={{ textAlign:"center",marginTop:20,color:"#444",fontSize:13,cursor:"pointer" }} onClick={()=>setScreen("login")}>← लॉग इन पर वापस</p>
      </div>
    </div>
  );
}

// ─── Register Screen ──────────────────────────────────────
function RegisterScreen({ setScreen, setOtpState, showToast, login }) {
  const [step, setStep]   = useState(1); // 1=contact, 2=details
  const [method, setMethod] = useState("mobile");
  const [contact, setContact] = useState("");
  const [form, setForm]   = useState({ name:"", email:"", mobile:"", state:"", district:"" });
  const [loading, setLoading] = useState(false);
  const [verifiedContact, setVerifiedContact] = useState(null);

  const sendOTP = async () => {
    if(method==="mobile"&&!/^[6-9]\d{9}$/.test(contact)) return showToast("सही मोबाइल नंबर दर्ज करें","error");
    if(method==="email"&&!/\S+@\S+\.\S+/.test(contact)) return showToast("सही ईमेल दर्ज करें","error");
    setLoading(true);
    try {
      const data = await api("/auth/send-otp","POST",{ contact, type:method, purpose:"register" });
      setOtpState({ contact, type:method, purpose:"register" });
      showToast(data.message,"success");
      // Go to OTP screen, when verified it will come back here
      setScreen("otp");
    } catch(e) { showToast(e.message,"error"); }
    finally   { setLoading(false); }
  };

  const register = async () => {
    if(!form.name.trim()) return showToast("नाम दर्ज करें","error");
    if(!/^[6-9]\d{9}$/.test(form.mobile)) return showToast("सही मोबाइल नंबर दर्ज करें","error");
    if(!/\S+@\S+\.\S+/.test(form.email)) return showToast("सही ईमेल दर्ज करें","error");
    setLoading(true);
    try {
      const data = await api("/auth/register","POST",{ ...form, verifiedContact:contact });
      login(data.user, data.token);
      showToast(data.message,"success");
    } catch(e) { showToast(e.message,"error"); }
    finally   { setLoading(false); }
  };

  return (
    <div style={{ minHeight:"100vh",display:"flex",alignItems:"center",justifyContent:"center",padding:20,background:"radial-gradient(ellipse at bottom,#001500,#0d0d1a 65%)" }}>
      <div style={{ width:"100%",maxWidth:460,animation:"fadeUp 0.5s ease" }}>
        <div style={{ textAlign:"center",marginBottom:28 }}><span style={{ fontSize:52 }}>📝</span><h2 style={{ color:"#fff",fontSize:26,marginTop:8 }}>नया खाता बनाएं</h2><p style={{ color:"#555",fontSize:13,marginTop:4 }}>हम हैं हिंदुस्तानी परिवार में शामिल हों</p></div>
        <div className="card" style={{ padding:32 }}>
          {/* Step 1: Verify contact */}
          <div style={{ display:"flex",flexDirection:"column",gap:16 }}>
            <div><label style={{ color:"#666",fontSize:12,display:"block",marginBottom:6 }}>पूरा नाम *</label><input className="input" placeholder="अपना पूरा नाम दर्ज करें" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} /></div>
            <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:10 }}>
              <div><label style={{ color:"#666",fontSize:12,display:"block",marginBottom:6 }}>मोबाइल *</label><input className="input" placeholder="10 अंक" value={form.mobile} onChange={e=>setForm({...form,mobile:e.target.value})} type="tel" maxLength={10} /></div>
              <div><label style={{ color:"#666",fontSize:12,display:"block",marginBottom:6 }}>ईमेल *</label><input className="input" placeholder="email@example.com" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} type="email" /></div>
            </div>
            <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:10 }}>
              <div><label style={{ color:"#666",fontSize:12,display:"block",marginBottom:6 }}>राज्य</label><input className="input" placeholder="उत्तर प्रदेश" value={form.state} onChange={e=>setForm({...form,state:e.target.value})} /></div>
              <div><label style={{ color:"#666",fontSize:12,display:"block",marginBottom:6 }}>जिला</label><input className="input" placeholder="लखनऊ" value={form.district} onChange={e=>setForm({...form,district:e.target.value})} /></div>
            </div>

            <div style={{ background:"#138808"+"18",border:"1px solid #138808"+"40",borderRadius:8,padding:"10px 14px" }}>
              <p style={{ color:"#22c55e",fontSize:12 }}>📱 रजिस्टर करने के लिए मोबाइल OTP से सत्यापन होगा</p>
            </div>

            <div style={{ display:"flex",gap:10 }}>
              <select className="input" style={{ maxWidth:100 }} value={method} onChange={e=>setMethod(e.target.value)}>
                <option value="mobile">📱 Mobile</option>
                <option value="email">📧 Email</option>
              </select>
              <input className="input" placeholder={method==="mobile"?form.mobile||"मोबाइल नंबर":form.email||"ईमेल"} value={contact} onChange={e=>setContact(e.target.value)} />
            </div>

            <button className="btn btn-primary" style={{ width:"100%",padding:14 }} onClick={sendOTP} disabled={loading}>{loading?<span style={{animation:"pulse 1s infinite"}}>OTP भेज रहे हैं...</span>:"📩 OTP से सत्यापित करें"}</button>
            <p style={{ textAlign:"center",color:"#444",fontSize:13 }}>पहले से खाता है? <span style={{ color:"#ff6b00",cursor:"pointer" }} onClick={()=>setScreen("login")}>लॉग इन करें</span></p>
          </div>
        </div>
        <p style={{ textAlign:"center",marginTop:20,color:"#444",fontSize:13,cursor:"pointer" }} onClick={()=>setScreen("landing")}>← वापस जाएं</p>
      </div>
    </div>
  );
}

// ─── User Dashboard ───────────────────────────────────────
function UserDashboard({ user, token, subjects, logout, showToast, setScreen }) {
  const [tab, setTab]           = useState("home");
  const [contents, setContents] = useState([]);
  const [plans, setPlans]       = useState([]);
  const [loading, setLoading]   = useState(false);
  const [filter, setFilter]     = useState({ type:"", subject:"", search:"" });

  const loadContent = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if(filter.type)    params.set("type",   filter.type);
      if(filter.subject) params.set("subject",filter.subject);
      if(filter.search)  params.set("search", filter.search);
      if(tab==="current")params.set("subject","करंट अफेयर्स");
      const data = await api(`/content?${params}`, "GET", null, token);
      setContents(data.contents);
    } catch(e) { showToast(e.message,"error"); }
    finally   { setLoading(false); }
  }, [tab, filter, token]);

  const loadPlans = useCallback(async () => {
    try { const d = await api("/payment/plans"); setPlans(d.plans); }
    catch(e) { showToast(e.message,"error"); }
  }, []);

  useEffect(() => { if(tab!=="home"&&tab!=="premium") loadContent(); if(tab==="premium") loadPlans(); }, [tab, filter]);

  const handleDownload = async (item) => {
    try {
      const data = await api(`/content/${item._id}/download`, "POST", null, token);
      window.open(data.downloadUrl, "_blank");
      showToast(`"${item.title}" डाउनलोड शुरू हो गया!`,"success");
    } catch(e) {
      if(e.message.includes("Premium")||e.message.includes("subscription")) {
        showToast("यह Premium सामग्री है। Subscribe करें!","warn");
        setTab("premium");
      } else { showToast(e.message,"error"); }
    }
  };

  const handlePlay = async (item) => {
    try {
      const data = await api(`/content/${item._id}`, "GET", null, token);
      window.open(data.content.signedUrl, "_blank");
      showToast(`"${item.title}" चल रही है...`,"success");
    } catch(e) { showToast(e.message,"error"); }
  };

  const handleSubscribe = async (planId) => {
    const loaded = await loadRazorpay();
    if(!loaded) return showToast("Razorpay लोड नहीं हुआ","error");
    try {
      const orderData = await api("/payment/create-order","POST",{ plan:planId },token);
      const options = {
        key:         orderData.keyId,
        amount:      orderData.amount,
        currency:    orderData.currency,
        name:        "हम हैं हिंदुस्तानी",
        description: orderData.planDetails.name,
        image:       "https://upload.wikimedia.org/wikipedia/en/4/41/Flag_of_India.svg",
        order_id:    orderData.orderId,
        prefill:     orderData.prefill,
        theme:       { color: "#ff6b00" },
        handler: async (response) => {
          try {
            const verified = await api("/payment/verify","POST",{ ...response, paymentDbId:orderData.paymentId },token);
            showToast(verified.message,"success");
            setTab("home");
          } catch(e) { showToast("Payment सत्यापन असफल: "+e.message,"error"); }
        },
      };
      new window.Razorpay(options).open();
    } catch(e) { showToast(e.message,"error"); }
  };

  const isPremium = user?.isPremium || user?.role==="admin";

  return (
    <div style={{ minHeight:"100vh",display:"flex",flexDirection:"column" }}>
      {/* Navbar */}
      <nav style={{ background:"#141428",borderBottom:"1px solid #2d2d4e",padding:"0 20px",position:"sticky",top:0,zIndex:100 }}>
        <div style={{ maxWidth:920,margin:"0 auto",display:"flex",alignItems:"center",justifyContent:"space-between",height:60 }}>
          <div style={{ display:"flex",alignItems:"center",gap:10 }}>
            <span style={{ fontSize:24 }}>🇮🇳</span>
            <div><div style={{ color:"#fff",fontWeight:700,fontSize:15 }}>हम हैं हिंदुस्तानी</div><div style={{ color:"#555",fontSize:10 }}>State PCS Platform</div></div>
          </div>
          <div style={{ display:"flex",alignItems:"center",gap:10 }}>
            {isPremium ? <span className="badge badge-orange">⭐ Premium</span> : <button className="btn btn-green" style={{ padding:"6px 14px",fontSize:12 }} onClick={()=>setTab("premium")}>⭐ Premium लें</button>}
            <span style={{ color:"#888",fontSize:13,display:"none" }}>👤 {user?.name}</span>
            <button className="btn btn-ghost" style={{ padding:"6px 14px",fontSize:12 }} onClick={logout}>लॉग आउट</button>
          </div>
        </div>
      </nav>

      {/* Tabs */}
      <div style={{ background:"#141428",borderBottom:"1px solid #1a1a2e",padding:"0 20px" }}>
        <div style={{ maxWidth:920,margin:"0 auto",display:"flex",gap:4,padding:"8px 0",overflowX:"auto" }}>
          {[["home","🏠 होम"],["pdf","📄 PDF"],["video","🎥 वीडियो"],["current","📰 करंट"],["premium","⭐ Premium"]].map(([t,l])=>(
            <button key={t} className={`tab ${tab===t?"active":""}`} onClick={()=>setTab(t)}>{l}</button>
          ))}
        </div>
      </div>

      <div style={{ flex:1,padding:"24px 20px",maxWidth:920,margin:"0 auto",width:"100%" }}>

        {tab==="home" && (
          <div style={{ animation:"fadeUp 0.4s ease" }}>
            <div style={{ background:"linear-gradient(135deg,#1a0800,#0d1a00)",border:"1px solid #ff6b0030",borderRadius:16,padding:"28px 32px",marginBottom:28,position:"relative",overflow:"hidden" }}>
              <div style={{ position:"absolute",right:24,top:"50%",transform:"translateY(-50%)",fontSize:80,opacity:0.12 }}>🎯</div>
              <h2 style={{ color:"#fff",fontSize:22,marginBottom:6 }}>स्वागत है, {user?.name}! 🙏</h2>
              <p style={{ color:"#888",fontSize:14 }}>राज्य PCS परीक्षा की तैयारी जारी रखें। आज का लक्ष्य पूरा करें!</p>
              {!isPremium && <div style={{ marginTop:14,display:"inline-flex",alignItems:"center",gap:8,background:"#ff6b0020",border:"1px solid #ff6b0040",borderRadius:8,padding:"8px 14px",cursor:"pointer" }} onClick={()=>setTab("premium")}><span style={{ fontSize:14 }}>⭐</span><span style={{ color:"#ff8c00",fontSize:13,fontWeight:600 }}>Premium लें — सभी PDF & Video अनलॉक करें</span></div>}
            </div>

            <h3 style={{ color:"#ccc",fontSize:15,marginBottom:14 }}>📚 विषय</h3>
            <div style={{ display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(250px,1fr))",gap:14,marginBottom:28 }}>
              {subjects.map(s=>(
                <div key={s.id} onClick={()=>{setTab("pdf");setFilter(f=>({...f,subject:s.name}));}} style={{ background:"#141428",border:"1px solid #2d2d4e",borderRadius:14,padding:18,cursor:"pointer",display:"flex",gap:12,alignItems:"flex-start",transition:"all 0.2s" }}
                  onMouseEnter={e=>{e.currentTarget.style.borderColor="#ff6b00";e.currentTarget.style.transform="translateY(-3px)";}}
                  onMouseLeave={e=>{e.currentTarget.style.borderColor="#2d2d4e";e.currentTarget.style.transform="translateY(0)";}}>
                  <span style={{ fontSize:28,background:"#ff6b0015",padding:"8px",borderRadius:10 }}>{s.icon}</span>
                  <div><div style={{ color:"#f0f0f0",fontWeight:600,fontSize:14 }}>{s.name}</div><div style={{ color:"#555",fontSize:12,marginTop:3 }}>{s.desc}</div></div>
                </div>
              ))}
            </div>
          </div>
        )}

        {(tab==="pdf"||tab==="video"||tab==="current") && (
          <div style={{ animation:"fadeUp 0.4s ease" }}>
            <div style={{ display:"flex",gap:10,marginBottom:20,flexWrap:"wrap" }}>
              <input className="input" style={{ maxWidth:260 }} placeholder="🔍 खोजें..." value={filter.search} onChange={e=>setFilter(f=>({...f,search:e.target.value}))} />
              {tab!=="current"&&<select className="input" style={{ maxWidth:220 }} value={filter.subject} onChange={e=>setFilter(f=>({...f,subject:e.target.value}))}>
                <option value="">सभी विषय</option>
                {subjects.map(s=><option key={s.id} value={s.name}>{s.name}</option>)}
              </select>}
              <button className="btn btn-primary" style={{ padding:"10px 18px",fontSize:13 }} onClick={loadContent}>{loading?"⏳ खोज रहे हैं...":"🔍 खोजें"}</button>
            </div>
            {loading ? <div style={{ textAlign:"center",padding:60,color:"#555" }}><div style={{ fontSize:32,animation:"spin 1s linear infinite" }}>⏳</div><p style={{ marginTop:12 }}>लोड हो रहा है...</p></div>
            : contents.length===0 ? <div style={{ textAlign:"center",padding:60,color:"#555" }}><div style={{ fontSize:40 }}>📭</div><p style={{ marginTop:12 }}>कोई सामग्री नहीं मिली</p></div>
            : <div style={{ display:"flex",flexDirection:"column",gap:10 }}>
                {contents.filter(c=>tab==="pdf"?c.type==="pdf":tab==="video"?c.type==="video":true).map(item=>(
                  <div key={item._id} className="row">
                    <div style={{ width:46,height:46,borderRadius:10,background:item.type==="pdf"?"#ff6b0020":"#3b82f620",display:"flex",alignItems:"center",justifyContent:"center",fontSize:22,flexShrink:0 }}>{item.type==="pdf"?"📄":"🎥"}</div>
                    <div style={{ flex:1 }}>
                      <div style={{ color:"#f0f0f0",fontWeight:600,fontSize:14 }}>{item.title}{item.isPremium&&<span className="badge badge-orange" style={{ marginLeft:8,fontSize:10 }}>⭐ Premium</span>}</div>
                      <div style={{ color:"#555",fontSize:12,marginTop:3 }}><span className="badge badge-orange" style={{ marginRight:8,fontSize:10 }}>{item.subject}</span>{item.type==="pdf"?`📁 ${item.formattedSize||"—"}`:`⏱️ ${item.formattedDuration||"—"}`}</div>
                    </div>
                    <button className={`btn ${item.isPremium&&!isPremium?"btn-ghost":"btn-green"}`} onClick={()=>item.type==="pdf"?handleDownload(item):handlePlay(item)}>
                      {item.isPremium&&!isPremium?"🔒 Premium":item.type==="pdf"?"⬇️ Download":"▶️ Play"}
                    </button>
                  </div>
                ))}
              </div>
            }
          </div>
        )}

        {tab==="premium" && (
          <div style={{ animation:"fadeUp 0.4s ease" }}>
            <div style={{ textAlign:"center",marginBottom:32 }}>
              <div style={{ fontSize:52 }}>⭐</div>
              <h2 style={{ color:"#fff",fontSize:24,marginTop:8 }}>Premium सदस्यता</h2>
              <p style={{ color:"#888",fontSize:14,marginTop:6 }}>सभी PDF, वीडियो और Mock Tests अनलॉक करें</p>
            </div>

            {user?.isPremium && <div style={{ textAlign:"center",background:"#22c55e15",border:"1px solid #22c55e40",borderRadius:14,padding:24,marginBottom:28 }}>
              <div style={{ fontSize:40 }}>🎉</div>
              <h3 style={{ color:"#22c55e",marginTop:8 }}>आप पहले से Premium सदस्य हैं!</h3>
              <p style={{ color:"#888",fontSize:13,marginTop:6 }}>समाप्ति: {user.subscription?.endDate ? new Date(user.subscription.endDate).toLocaleDateString("hi-IN") : "—"}</p>
            </div>}

            <div style={{ display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(260px,1fr))",gap:16 }}>
              {plans.map(plan=>(
                <div key={plan.id} style={{ background:"#141428",border:`1px solid ${plan.id==="yearly"?"#ff6b00":"#2d2d4e"}`,borderRadius:16,padding:24,position:"relative" }}>
                  {plan.id==="yearly" && <div style={{ position:"absolute",top:-12,left:"50%",transform:"translateX(-50%)",background:"linear-gradient(135deg,#ff6b00,#ff8c00)",color:"white",padding:"4px 16px",borderRadius:20,fontSize:12,fontWeight:700,whiteSpace:"nowrap" }}>⭐ सबसे लोकप्रिय</div>}
                  <h3 style={{ color:"#fff",fontSize:18 }}>{plan.nameHindi}</h3>
                  <div style={{ color:"#ff6b00",fontSize:36,fontWeight:800,margin:"12px 0" }}>₹{plan.amountInRs}<span style={{ fontSize:14,color:"#555" }}>/{plan.duration} दिन</span></div>
                  <ul style={{ listStyle:"none",marginBottom:20 }}>
                    {plan.features.map(f=><li key={f} style={{ color:"#888",fontSize:13,padding:"4px 0" }}>✅ {f}</li>)}
                  </ul>
                  <button className="btn btn-primary" style={{ width:"100%",padding:12 }} onClick={()=>handleSubscribe(plan.id)} disabled={user?.isPremium}>
                    {user?.isPremium?"✅ Subscribed":"💳 अभी Subscribe करें"}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Admin Dashboard ──────────────────────────────────────
function AdminDashboard({ user, token, subjects, logout, showToast }) {
  const [tab, setTab]         = useState("overview");
  const [stats, setStats]     = useState(null);
  const [contents, setContents]= useState([]);
  const [users, setUsers]     = useState([]);
  const [showUpload, setShowUpload] = useState(false);
  const [uploadData, setUploadData] = useState({ title:"", subject:subjects[0].name, type:"pdf", isPremium:false, description:"" });
  const [uploading, setUploading] = useState(false);
  const [file, setFile]       = useState(null);
  const fileRef               = useRef();

  const loadDashboard = useCallback(async () => {
    try { const d = await api("/admin/dashboard","GET",null,token); setStats(d.stats); }
    catch(e) { showToast(e.message,"error"); }
  }, [token]);

  const loadContent = useCallback(async () => {
    try { const d = await api("/content/admin/all","GET",null,token); setContents(d.contents); }
    catch(e) { showToast(e.message,"error"); }
  }, [token]);

  const loadUsers = useCallback(async () => {
    try { const d = await api("/admin/users","GET",null,token); setUsers(d.users); }
    catch(e) { showToast(e.message,"error"); }
  }, [token]);

  useEffect(() => {
    if(tab==="overview") loadDashboard();
    if(tab==="content")  loadContent();
    if(tab==="users")    loadUsers();
  }, [tab]);

  const togglePublic = async (id, current) => {
    try {
      const d = await api(`/content/${id}/toggle-public`,"PATCH",null,token);
      setContents(cs=>cs.map(c=>c._id===id?{...c,isPublic:d.isPublic}:c));
      showToast(d.message,"success");
    } catch(e) { showToast(e.message,"error"); }
  };

  const deleteContent = async (id) => {
    if(!confirm("क्या आप इस सामग्री को हटाना चाहते हैं?")) return;
    try {
      await api(`/content/${id}`,"DELETE",null,token);
      setContents(cs=>cs.filter(c=>c._id!==id));
      showToast("सामग्री हटाई गई","info");
    } catch(e) { showToast(e.message,"error"); }
  };

  const handleUpload = async () => {
    if(!uploadData.title.trim()) return showToast("शीर्षक दर्ज करें","error");
    if(!file) return showToast("फ़ाइल चुनें","error");
    setUploading(true);
    try {
      const form = new FormData();
      Object.entries(uploadData).forEach(([k,v])=>form.append(k,v));
      form.append("file", file);
      const res = await fetch(`${API}/content/upload/${uploadData.type}`,{
        method:"POST", headers:{Authorization:`Bearer ${token}`}, body:form
      });
      const data = await res.json();
      if(!data.success) throw new Error(data.message);
      setContents(cs=>[data.content,...cs]);
      setShowUpload(false); setFile(null);
      setUploadData({title:"",subject:subjects[0].name,type:"pdf",isPremium:false,description:""});
      showToast(data.message,"success");
      setTab("content");
    } catch(e) { showToast(e.message,"error"); }
    finally   { setUploading(false); }
  };

  return (
    <div style={{ minHeight:"100vh",display:"flex",flexDirection:"column" }}>
      {/* Admin Navbar */}
      <nav style={{ background:"#0d0d1a",borderBottom:"1px solid #2d2d4e",padding:"0 20px",position:"sticky",top:0,zIndex:100 }}>
        <div style={{ maxWidth:1100,margin:"0 auto",display:"flex",alignItems:"center",justifyContent:"space-between",height:60 }}>
          <div style={{ display:"flex",alignItems:"center",gap:10 }}>
            <span style={{ fontSize:22 }}>🛡️</span>
            <div><div style={{ color:"#ff6b00",fontWeight:700,fontSize:14 }}>Admin Panel</div><div style={{ color:"#444",fontSize:10 }}>हम हैं हिंदुस्तानी</div></div>
          </div>
          <div style={{ display:"flex",gap:10,alignItems:"center" }}>
            <button className="btn btn-primary" style={{ padding:"8px 18px",fontSize:13 }} onClick={()=>setShowUpload(true)}>+ अपलोड</button>
            <button className="btn btn-ghost" style={{ padding:"6px 14px",fontSize:12 }} onClick={logout}>लॉग आउट</button>
          </div>
        </div>
      </nav>

      <div style={{ background:"#0d0d1a",borderBottom:"1px solid #1a1a2e",padding:"0 20px" }}>
        <div style={{ maxWidth:1100,margin:"0 auto",display:"flex",gap:4,padding:"8px 0" }}>
          {[["overview","📊 Dashboard"],["content","📁 Content"],["users","👥 Users"]].map(([t,l])=>(
            <button key={t} className={`tab ${tab===t?"active":""}`} onClick={()=>setTab(t)}>{l}</button>
          ))}
        </div>
      </div>

      <div style={{ flex:1,padding:"24px 20px",maxWidth:1100,margin:"0 auto",width:"100%" }}>

        {/* Upload Modal */}
        {showUpload && (
          <div style={{ position:"fixed",inset:0,background:"rgba(0,0,0,0.85)",zIndex:1000,display:"flex",alignItems:"center",justifyContent:"center",padding:20 }}>
            <div className="card" style={{ width:"100%",maxWidth:540,padding:32,animation:"fadeUp 0.3s ease" }}>
              <div style={{ display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:24 }}>
                <h3 style={{ color:"#fff",fontSize:18 }}>📤 सामग्री अपलोड करें</h3>
                <button onClick={()=>setShowUpload(false)} style={{ background:"none",border:"none",color:"#555",fontSize:22,cursor:"pointer" }}>×</button>
              </div>
              <div style={{ display:"flex",flexDirection:"column",gap:14 }}>
                <div style={{ display:"flex",gap:8 }}>
                  {[["pdf","📄 PDF"],["video","🎥 Video"]].map(([t,l])=>(
                    <button key={t} onClick={()=>setUploadData(d=>({...d,type:t}))} style={{ flex:1,padding:10,border:`1.5px solid ${uploadData.type===t?"#ff6b00":"#2d2d4e"}`,background:uploadData.type===t?"#ff6b0015":"transparent",color:uploadData.type===t?"#ff6b00":"#555",borderRadius:8,cursor:"pointer",fontWeight:600,fontFamily:"inherit" }}>{l}</button>
                  ))}
                </div>
                <input className="input" placeholder="शीर्षक *" value={uploadData.title} onChange={e=>setUploadData(d=>({...d,title:e.target.value}))} />
                <textarea className="input" placeholder="विवरण (वैकल्पिक)" value={uploadData.description} onChange={e=>setUploadData(d=>({...d,description:e.target.value}))} style={{ resize:"vertical",minHeight:70 }} />
                <select className="input" value={uploadData.subject} onChange={e=>setUploadData(d=>({...d,subject:e.target.value}))}>
                  {subjects.map(s=><option key={s.id} value={s.name}>{s.name}</option>)}
                </select>
                <label style={{ display:"flex",alignItems:"center",gap:8,cursor:"pointer" }}>
                  <input type="checkbox" checked={uploadData.isPremium} onChange={e=>setUploadData(d=>({...d,isPremium:e.target.checked}))} style={{ accentColor:"#ff6b00",width:16,height:16 }} />
                  <span style={{ color:"#ccc",fontSize:14 }}>⭐ Premium सामग्री (Subscription आवश्यक)</span>
                </label>

                {/* File Drop Zone */}
                <div onClick={()=>fileRef.current?.click()} style={{ border:`2px dashed ${file?"#22c55e":"#2d2d4e"}`,borderRadius:12,padding:24,textAlign:"center",cursor:"pointer",transition:"all 0.2s",background:file?"#22c55e08":"transparent" }}
                  onDragOver={e=>{e.preventDefault();e.currentTarget.style.borderColor="#ff6b00";}}
                  onDragLeave={e=>{e.currentTarget.style.borderColor=file?"#22c55e":"#2d2d4e";}}
                  onDrop={e=>{e.preventDefault();const f=e.dataTransfer.files[0];if(f){setFile(f);}}}>
                  <input ref={fileRef} type="file" accept={uploadData.type==="pdf"?".pdf":"video/*"} style={{ display:"none" }} onChange={e=>setFile(e.target.files[0])} />
                  {file ? <><div style={{ fontSize:32 }}>✅</div><p style={{ color:"#22c55e",marginTop:8,fontSize:14 }}>{file.name}</p><p style={{ color:"#555",fontSize:12 }}>{(file.size/(1024*1024)).toFixed(1)} MB</p></>
                  : <><div style={{ fontSize:32 }}>{uploadData.type==="pdf"?"📄":"🎥"}</div><p style={{ color:"#555",fontSize:14,marginTop:8 }}>क्लिक करें या यहाँ फ़ाइल छोड़ें</p><p style={{ color:"#333",fontSize:12 }}>{uploadData.type==="pdf"?"PDF • Max 50 MB":"MP4, MOV • Max 2 GB"}</p></>}
                </div>

                <div style={{ background:"#ff6b0010",border:"1px solid #ff6b0030",borderRadius:8,padding:"10px 14px" }}>
                  <p style={{ color:"#ff8c00",fontSize:12 }}>🔒 अपलोड के बाद Private रहेगी। Content Management से Public करें।</p>
                </div>

                <div style={{ display:"flex",gap:10 }}>
                  <button className="btn btn-ghost" style={{ flex:1 }} onClick={()=>{setShowUpload(false);setFile(null);}}>रद्द करें</button>
                  <button className="btn btn-primary" style={{ flex:1 }} onClick={handleUpload} disabled={uploading}>{uploading?<span style={{animation:"pulse 1s infinite"}}>अपलोड हो रहा है...</span>:"📤 Cloudinary पर Upload करें"}</button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Overview */}
        {tab==="overview" && stats && (
          <div style={{ animation:"fadeUp 0.4s ease" }}>
            <div style={{ display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(170px,1fr))",gap:14,marginBottom:28 }}>
              {[["📁",stats.content.total,"कुल Content","#ff6b00"],["🌐",stats.content.public,"Public","#22c55e"],["🔒",stats.content.private,"Private","#f87171"],["📄",stats.content.pdfs,"PDFs","#60a5fa"],["🎥",stats.content.videos,"Videos","#a78bfa"],["👥",stats.users.total,"Users","#fbbf24"],["⭐",stats.users.premium,"Premium","#fb923c"],["💰",stats.revenue.totalFormatted,"Revenue","#34d399"]].map(([icon,val,label,color])=>(
                <div key={label} style={{ background:"#141428",border:`1px solid ${color}25`,borderRadius:14,padding:"18px 14px",textAlign:"center" }}>
                  <div style={{ fontSize:26 }}>{icon}</div>
                  <div style={{ fontSize:26,fontWeight:800,color,marginTop:6 }}>{val}</div>
                  <div style={{ color:"#555",fontSize:12,marginTop:3 }}>{label}</div>
                </div>
              ))}
            </div>
            <h3 style={{ color:"#ccc",marginBottom:14 }}>⚡ Quick Actions</h3>
            <div style={{ display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(200px,1fr))",gap:10 }}>
              {[["📄 PDF Upload","नई PDF जोड़ें",()=>setShowUpload(true)],["🎥 Video Upload","नई Video जोड़ें",()=>setShowUpload(true)],["📁 Content","Permission बदलें",()=>setTab("content")],["👥 Users","सभी उपयोगकर्ता",()=>setTab("users")]].map(([t,d,a])=>(
                <button key={t} onClick={a} style={{ background:"#141428",border:"1px solid #2d2d4e",borderRadius:12,padding:"16px",textAlign:"left",cursor:"pointer",fontFamily:"inherit",transition:"all 0.2s" }} onMouseEnter={e=>{e.currentTarget.style.borderColor="#ff6b00";}} onMouseLeave={e=>{e.currentTarget.style.borderColor="#2d2d4e";}}>
                  <div style={{ color:"#f0f0f0",fontWeight:600,fontSize:14 }}>{t}</div>
                  <div style={{ color:"#555",fontSize:12,marginTop:4 }}>{d}</div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Content */}
        {tab==="content" && (
          <div style={{ animation:"fadeUp 0.4s ease" }}>
            <div style={{ display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:18,flexWrap:"wrap",gap:10 }}>
              <h3 style={{ color:"#ccc",fontSize:15 }}>📁 Content Management ({contents.length})</h3>
              <button className="btn btn-primary" style={{ padding:"8px 16px",fontSize:13 }} onClick={()=>setShowUpload(true)}>+ नया Upload</button>
            </div>
            <div style={{ display:"flex",flexDirection:"column",gap:10 }}>
              {contents.map(item=>(
                <div key={item._id} style={{ background:"#141428",border:"1px solid #2d2d4e",borderRadius:12,padding:"14px 18px",display:"flex",alignItems:"center",gap:12,flexWrap:"wrap" }}>
                  <div style={{ width:42,height:42,borderRadius:10,background:item.type==="pdf"?"#ff6b0020":"#3b82f620",display:"flex",alignItems:"center",justifyContent:"center",fontSize:20,flexShrink:0 }}>{item.type==="pdf"?"📄":"🎥"}</div>
                  <div style={{ flex:1,minWidth:0 }}>
                    <div style={{ color:"#f0f0f0",fontWeight:600,fontSize:14,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap" }}>{item.title}{item.isPremium&&<span className="badge badge-orange" style={{ marginLeft:8,fontSize:10 }}>⭐</span>}</div>
                    <div style={{ color:"#555",fontSize:11,marginTop:3 }}><span className="badge badge-orange" style={{ fontSize:9,marginRight:6 }}>{item.subject}</span>{item.createdAt&&new Date(item.createdAt).toLocaleDateString("hi-IN")}</div>
                  </div>
                  <span className={`badge ${item.isPublic?"badge-green":"badge-red"}`}>{item.isPublic?"🌐 Public":"🔒 Private"}</span>
                  <div style={{ display:"flex",gap:6,flexShrink:0 }}>
                    <button onClick={()=>togglePublic(item._id,item.isPublic)} style={{ background:item.isPublic?"#dc262618":"#16a34a18",border:`1px solid ${item.isPublic?"#dc2626":"#16a34a"}`,color:item.isPublic?"#f87171":"#22c55e",padding:"6px 12px",borderRadius:7,cursor:"pointer",fontSize:12,fontWeight:600,fontFamily:"inherit" }}>{item.isPublic?"🔒 Private करें":"🌐 Public करें"}</button>
                    <button onClick={()=>deleteContent(item._id)} style={{ background:"#dc262618",border:"1px solid #dc2626",color:"#f87171",padding:"6px 10px",borderRadius:7,cursor:"pointer",fontSize:12,fontFamily:"inherit" }}>🗑️</button>
                  </div>
                </div>
              ))}
              {contents.length===0&&<div style={{ textAlign:"center",padding:60,color:"#444" }}><div style={{ fontSize:40 }}>📭</div><p style={{ marginTop:12 }}>कोई Content नहीं मिला</p></div>}
            </div>
          </div>
        )}

        {/* Users */}
        {tab==="users" && (
          <div style={{ animation:"fadeUp 0.4s ease" }}>
            <h3 style={{ color:"#ccc",fontSize:15,marginBottom:18 }}>👥 Registered Users ({users.length})</h3>
            <div style={{ display:"flex",flexDirection:"column",gap:10 }}>
              {users.map(u=>(
                <div key={u._id} style={{ background:"#141428",border:"1px solid #2d2d4e",borderRadius:12,padding:"14px 18px",display:"flex",alignItems:"center",gap:12 }}>
                  <div style={{ width:44,height:44,borderRadius:"50%",background:"linear-gradient(135deg,#ff6b00,#ff8c00)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:18,fontWeight:700,color:"white",flexShrink:0 }}>{u.name?.charAt(0)||"?"}</div>
                  <div style={{ flex:1 }}>
                    <div style={{ color:"#f0f0f0",fontWeight:600,fontSize:14 }}>{u.name}</div>
                    <div style={{ color:"#555",fontSize:12,marginTop:3 }}>📧 {u.email||"—"} • 📱 {u.mobile||"—"}</div>
                  </div>
                  <div style={{ textAlign:"right" }}>
                    <span className={`badge ${u.subscription?.plan!=="free"&&u.subscription?.status==="active"?"badge-orange":"badge-blue"}`}>{u.subscription?.plan==="free"?"Free":u.subscription?.plan||"Free"}</span>
                    <div style={{ color:"#444",fontSize:11,marginTop:4 }}>📅 {u.createdAt&&new Date(u.createdAt).toLocaleDateString("hi-IN")}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
