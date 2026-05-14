import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useEffect } from "react";

export default function Landing() {
  const navigate = useNavigate();
  const { user } = useAuth();

  useEffect(() => {
    if (user) navigate(user.role === "admin" ? "/admin" : "/dashboard");
  }, [user]);

  const features = [
    { icon: "📄", title: "PDF नोट्स", desc: "सम्पूर्ण GS नोट्स हिंदी में" },
    { icon: "🎥", title: "वीडियो लेक्चर", desc: "Expert द्वारा विषयवार वीडियो" },
    { icon: "📰", title: "करंट अफेयर्स", desc: "दैनिक व मासिक समसामयिकी" },
    { icon: "🔒", title: "Secure Platform", desc: "Admin-controlled content" },
  ];

  return (
    <div style={{ minHeight: "100vh", background: "#0d0d1a", fontFamily: "'Noto Sans Devanagari', sans-serif", overflowX: "hidden" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Noto+Sans+Devanagari:wght@300;400;600;700;800&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: #0d0d1a; }
        @keyframes fadeUp { from { transform: translateY(40px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
        @keyframes float { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-10px); } }
        .hero-btn { padding: 14px 36px; border-radius: 12px; font-size: 16px; font-weight: 700; cursor: pointer; transition: all 0.25s; font-family: inherit; border: none; }
        .hero-btn-primary { background: linear-gradient(135deg, #ff6b00, #ff8c00); color: white; }
        .hero-btn-primary:hover { transform: translateY(-3px); box-shadow: 0 12px 30px rgba(255,107,0,0.4); }
        .hero-btn-outline { background: transparent; color: #ff6b00; border: 2px solid #ff6b00 !important; }
        .hero-btn-outline:hover { background: #ff6b0015; transform: translateY(-3px); }
        .feat-card { background: #141428; border: 1px solid #2d2d4e; border-radius: 16px; padding: 28px; transition: all 0.3s; }
        .feat-card:hover { border-color: #ff6b00; transform: translateY(-6px); box-shadow: 0 20px 40px rgba(0,0,0,0.3); }
      `}</style>

      {/* Glow blobs */}
      <div style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, pointerEvents: "none", zIndex: 0 }}>
        <div style={{ position: "absolute", top: "10%", left: "5%", width: 500, height: 500, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,107,0,0.08) 0%, transparent 70%)" }} />
        <div style={{ position: "absolute", bottom: "10%", right: "5%", width: 400, height: 400, borderRadius: "50%", background: "radial-gradient(circle, rgba(19,136,8,0.07) 0%, transparent 70%)" }} />
      </div>

      {/* Navbar */}
      <nav style={{ position: "sticky", top: 0, zIndex: 100, background: "rgba(13,13,26,0.9)", backdropFilter: "blur(20px)", borderBottom: "1px solid #1a1a2e", padding: "0 5%", display: "flex", alignItems: "center", justifyContent: "space-between", height: 64 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ fontSize: 28 }}>🇮🇳</span>
          <span style={{ color: "#fff", fontWeight: 800, fontSize: 16 }}>हम हैं हिंदुस्तानी</span>
        </div>
        <div style={{ display: "flex", gap: 12 }}>
          <button className="hero-btn hero-btn-outline" style={{ padding: "8px 20px", fontSize: 14 }} onClick={() => navigate("/pricing")}>💎 Pricing</button>
          <button className="hero-btn hero-btn-outline" style={{ padding: "8px 20px", fontSize: 14 }} onClick={() => navigate("/login")}>लॉग इन</button>
          <button className="hero-btn hero-btn-primary" style={{ padding: "8px 20px", fontSize: 14 }} onClick={() => navigate("/register")}>रजिस्टर</button>
        </div>
      </nav>

      {/* Hero */}
      <section style={{ position: "relative", zIndex: 1, textAlign: "center", padding: "80px 20px 60px", animation: "fadeUp 0.8s ease" }}>
        <div style={{ fontSize: 80, animation: "float 4s ease-in-out infinite" }}>🇮🇳</div>
        <h1 style={{ fontSize: "clamp(32px, 6vw, 56px)", fontWeight: 800, color: "#fff", marginTop: 16, lineHeight: 1.2 }}>
          हम हैं हिंदुस्तानी
        </h1>
        <div style={{ display: "flex", justifyContent: "center", gap: 4, margin: "16px 0" }}>
          {["#ff6b00", "#fff", "#138808"].map((c, i) => <div key={i} style={{ height: 4, width: 70, background: c, borderRadius: 2 }} />)}
        </div>
        <p style={{ color: "#aaa", fontSize: "clamp(15px,2vw,18px)", maxWidth: 600, margin: "0 auto 12px" }}>
          राज्य PCS परीक्षा की सम्पूर्ण तैयारी — हिंदी माध्यम में
        </p>
        <p style={{ color: "#666", fontSize: 14 }}>PDF Notes • Video Lectures • Current Affairs • Premium Content</p>

        <div style={{ display: "flex", gap: 16, justifyContent: "center", marginTop: 36, flexWrap: "wrap" }}>
          <button className="hero-btn hero-btn-primary" onClick={() => navigate("/register")}>📝 अभी रजिस्टर करें — Free</button>
          <button className="hero-btn hero-btn-outline" onClick={() => navigate("/pricing")}>💎 Premium Plans देखें</button>
        </div>

        {/* Stats */}
        <div style={{ display: "flex", gap: 40, justifyContent: "center", marginTop: 56, flexWrap: "wrap" }}>
          {[["10,000+", "छात्र"], ["500+", "PDF नोट्स"], ["200+", "Videos"], ["6", "GS विषय"]].map(([n, l]) => (
            <div key={l} style={{ textAlign: "center" }}>
              <div style={{ fontSize: 28, fontWeight: 800, color: "#ff6b00" }}>{n}</div>
              <div style={{ color: "#555", fontSize: 13 }}>{l}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section style={{ position: "relative", zIndex: 1, padding: "40px 5% 80px" }}>
        <h2 style={{ textAlign: "center", color: "#fff", fontSize: 26, marginBottom: 36 }}>हमारी विशेषताएं</h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 20, maxWidth: 1100, margin: "0 auto" }}>
          {features.map((f) => (
            <div key={f.title} className="feat-card">
              <div style={{ fontSize: 40, marginBottom: 14 }}>{f.icon}</div>
              <h3 style={{ color: "#fff", fontSize: 17, marginBottom: 8 }}>{f.title}</h3>
              <p style={{ color: "#666", fontSize: 14 }}>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA Banner */}
      <section style={{ position: "relative", zIndex: 1, margin: "0 5% 60px", background: "linear-gradient(135deg, #1a0800, #001a00)", border: "1px solid #ff6b0030", borderRadius: 20, padding: "40px", textAlign: "center" }}>
        <h2 style={{ color: "#fff", fontSize: 24, marginBottom: 12 }}>आज ही शुरू करें — पूरी तरह Free!</h2>
        <p style={{ color: "#888", marginBottom: 28, fontSize: 15 }}>Free plan में PDF नोट्स और Video देखें। Premium में सब कुछ unlock करें।</p>
        <button className="hero-btn hero-btn-primary" style={{ fontSize: 17, padding: "16px 44px" }} onClick={() => navigate("/register")}>🚀 अभी Join करें</button>
      </section>

      {/* Footer */}
      <footer style={{ borderTop: "1px solid #1a1a2e", padding: "20px", textAlign: "center", color: "#444", fontSize: 12 }}>
        © 2026 हम हैं हिंदुस्तानी • सभी अधिकार सुरक्षित • State PCS Preparation Platform
      </footer>
    </div>
  );
}
