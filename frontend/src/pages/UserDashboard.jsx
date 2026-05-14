import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { api } from "../api";

const SUBJECTS = ["सामान्य अध्ययन I","सामान्य अध्ययन II","सामान्य अध्ययन III","सामान्य अध्ययन IV","करंट अफेयर्स","निबंध"];
const SUBJECT_ICONS = {"सामान्य अध्ययन I":"📜","सामान्य अध्ययन II":"⚖️","सामान्य अध्ययन III":"📊","सामान्य अध्ययन IV":"🧭","करंट अफेयर्स":"📰","निबंध":"✍️"};

export default function UserDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState("home");
  const [content, setContent] = useState([]);
  const [loading, setLoading] = useState(false);
  const [subject, setSubject] = useState("");
  const [search, setSearch] = useState("");
  const [toast, setToast] = useState(null);

  const showToast = (msg, type = "info") => { setToast({ msg, type }); setTimeout(() => setToast(null), 3500); };

  const fetchContent = async (params = {}) => {
    setLoading(true);
    try {
      const res = await api.getContent(params);
      setContent(res.data);
    } catch (e) { showToast(e.message, "error"); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchContent(); }, []);

  useEffect(() => {
    const params = {};
    if (tab === "pdf") params.type = "pdf";
    if (tab === "video") params.type = "video";
    if (tab === "current") params.subject = "करंट अफेयर्स";
    if (subject) params.subject = subject;
    if (search) params.search = search;
    fetchContent(params);
  }, [tab, subject, search]);

  const handleDownload = async (item) => {
    if (item.isPremium && !user?.isPremium) { navigate("/pricing"); return; }
    try {
      const res = await api.downloadContent(item._id);
      window.open(res.url, "_blank");
      showToast("Download शुरू हो गया!", "success");
    } catch (e) { showToast(e.message, "error"); }
  };

  return (
    <div style={{ minHeight: "100vh", background: "#0d0d1a", fontFamily: "'Noto Sans Devanagari', sans-serif" }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Noto+Sans+Devanagari:wght@400;600;700;800&display=swap'); *{box-sizing:border-box;} @keyframes fadeUp{from{transform:translateY(20px);opacity:0}to{transform:translateY(0);opacity:1}}`}</style>

      {toast && (
        <div style={{ position: "fixed", top: 20, right: 20, zIndex: 9999, background: "#141428", border: `2px solid ${toast.type === "success" ? "#22c55e" : toast.type === "error" ? "#ef4444" : "#f59e0b"}`, borderRadius: 12, padding: "12px 20px", color: "#f0f0f0", fontSize: 14, animation: "fadeUp 0.3s ease" }}>
          {toast.type === "success" ? "✅" : toast.type === "error" ? "❌" : "ℹ️"} {toast.msg}
        </div>
      )}

      {/* Navbar */}
      <nav style={{ background: "#141428", borderBottom: "1px solid #2d2d4e", padding: "0 20px", position: "sticky", top: 0, zIndex: 100 }}>
        <div style={{ maxWidth: 1000, margin: "0 auto", display: "flex", alignItems: "center", justifyContent: "space-between", height: 60 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ fontSize: 26 }}>🇮🇳</span>
            <div><div style={{ color: "#fff", fontWeight: 800, fontSize: 15 }}>हम हैं हिंदुस्तानी</div><div style={{ color: "#555", fontSize: 10 }}>State PCS Platform</div></div>
          </div>
          <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
            {!user?.isPremium && <button onClick={() => navigate("/pricing")} style={{ background: "linear-gradient(135deg,#ff6b00,#ff8c00)", border: "none", color: "white", padding: "6px 16px", borderRadius: 8, cursor: "pointer", fontSize: 12, fontWeight: 700, fontFamily: "inherit" }}>💎 Premium</button>}
            {user?.isPremium && <span style={{ background: "#ff6b0020", border: "1px solid #ff6b00", color: "#ff6b00", padding: "4px 12px", borderRadius: 20, fontSize: 11, fontWeight: 600 }}>💎 Premium</span>}
            <span style={{ color: "#ccc", fontSize: 13 }}>👤 {user?.name}</span>
            <button onClick={() => { logout(); navigate("/"); }} style={{ background: "transparent", border: "1.5px solid #ff6b00", color: "#ff6b00", padding: "6px 14px", borderRadius: 8, cursor: "pointer", fontSize: 12, fontWeight: 600, fontFamily: "inherit" }}>लॉग आउट</button>
          </div>
        </div>
      </nav>

      {/* Tabs */}
      <div style={{ background: "#141428", borderBottom: "1px solid #1a1a2e", padding: "0 20px" }}>
        <div style={{ maxWidth: 1000, margin: "0 auto", display: "flex", gap: 4, padding: "8px 0", overflowX: "auto" }}>
          {[["home","🏠 होम"],["pdf","📄 PDF"],["video","🎥 Video"],["current","📰 करंट अफेयर्स"]].map(([t, l]) => (
            <button key={t} onClick={() => setTab(t)} style={{ padding: "8px 16px", borderRadius: 8, border: tab === t ? "1px solid #ff6b0040" : "none", background: tab === t ? "#ff6b0020" : "none", color: tab === t ? "#ff6b00" : "#888", fontWeight: 600, cursor: "pointer", fontSize: 14, fontFamily: "inherit", whiteSpace: "nowrap" }}>{l}</button>
          ))}
        </div>
      </div>

      <div style={{ flex: 1, padding: "24px 20px", maxWidth: 1000, margin: "0 auto", animation: "fadeUp 0.4s ease" }}>
        {/* Home */}
        {tab === "home" && (
          <>
            <div style={{ background: "linear-gradient(135deg,#1a0800,#0d1a00)", border: "1px solid #ff6b0030", borderRadius: 16, padding: "28px", marginBottom: 28, position: "relative", overflow: "hidden" }}>
              <div style={{ position: "absolute", right: 20, top: "50%", transform: "translateY(-50%)", fontSize: 80, opacity: 0.1 }}>🎯</div>
              <h2 style={{ color: "#fff", fontSize: 20, marginBottom: 6 }}>स्वागत है, {user?.name}! 🙏</h2>
              <p style={{ color: "#888", fontSize: 14 }}>आज का अध्ययन शुरू करें</p>
              <div style={{ display: "flex", gap: 16, marginTop: 20, flexWrap: "wrap" }}>
                {[["📄", content.filter(c => c.type === "pdf").length, "PDF"], ["🎥", content.filter(c => c.type === "video").length, "Videos"]].map(([ic, ct, lb]) => (
                  <div key={lb} style={{ background: "#ffffff08", borderRadius: 10, padding: "10px 18px", display: "flex", gap: 8, alignItems: "center" }}>
                    <span style={{ fontSize: 20 }}>{ic}</span>
                    <div><div style={{ color: "#ff6b00", fontWeight: 700, fontSize: 18 }}>{ct}</div><div style={{ color: "#777", fontSize: 11 }}>{lb} उपलब्ध</div></div>
                  </div>
                ))}
              </div>
            </div>
            <h3 style={{ color: "#ccc", marginBottom: 16, fontSize: 15 }}>📚 विषय</h3>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(240px,1fr))", gap: 14, marginBottom: 28 }}>
              {SUBJECTS.map(s => (
                <div key={s} onClick={() => { setSubject(s); setTab("pdf"); }} style={{ background: "#141428", border: "1px solid #2d2d4e", borderRadius: 12, padding: 18, cursor: "pointer", display: "flex", gap: 12, alignItems: "flex-start", transition: "all 0.2s" }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = "#ff6b00"; e.currentTarget.style.transform = "translateY(-3px)"; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = "#2d2d4e"; e.currentTarget.style.transform = "none"; }}>
                  <span style={{ fontSize: 26, background: "#ff6b0015", padding: 8, borderRadius: 8 }}>{SUBJECT_ICONS[s]}</span>
                  <div><div style={{ color: "#f0f0f0", fontWeight: 600, fontSize: 13 }}>{s}</div><div style={{ color: "#ff6b00", fontSize: 11, marginTop: 4 }}>{content.filter(c => c.subject === s).length} सामग्री →</div></div>
                </div>
              ))}
            </div>
            <h3 style={{ color: "#ccc", marginBottom: 14, fontSize: 15 }}>🆕 हाल की सामग्री</h3>
            <ContentList items={content.slice(0, 5)} onDownload={handleDownload} user={user} />
          </>
        )}

        {/* PDF / Video / Current */}
        {tab !== "home" && (
          <>
            <div style={{ display: "flex", gap: 10, marginBottom: 20, flexWrap: "wrap" }}>
              <input value={search} onChange={e => setSearch(e.target.value)} placeholder="🔍 खोजें..." style={{ background: "#141428", border: "1.5px solid #2d2d4e", color: "#f0f0f0", padding: "10px 14px", borderRadius: 10, fontSize: 14, outline: "none", flex: 1, minWidth: 200, fontFamily: "inherit" }} />
              <select value={subject} onChange={e => setSubject(e.target.value)} style={{ background: "#141428", border: "1.5px solid #2d2d4e", color: "#f0f0f0", padding: "10px 14px", borderRadius: 10, fontSize: 14, outline: "none", fontFamily: "inherit" }}>
                <option value="">सभी विषय</option>
                {SUBJECTS.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            {loading ? <div style={{ textAlign: "center", color: "#555", padding: 40 }}>लोड हो रहा है...</div>
              : <ContentList items={content} onDownload={handleDownload} user={user} />}
          </>
        )}
      </div>
    </div>
  );
}

function ContentList({ items, onDownload, user }) {
  if (!items.length) return <div style={{ textAlign: "center", padding: 60, color: "#444" }}><div style={{ fontSize: 40 }}>📭</div><p style={{ marginTop: 12 }}>कोई सामग्री उपलब्ध नहीं</p></div>;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      {items.map(item => (
        <div key={item._id} style={{ background: "#141428", border: "1px solid #2d2d4e", borderRadius: 12, padding: "14px 18px", display: "flex", alignItems: "center", gap: 14, transition: "all 0.2s" }}
          onMouseEnter={e => { e.currentTarget.style.borderColor = "#ff6b0050"; e.currentTarget.style.transform = "translateX(4px)"; }}
          onMouseLeave={e => { e.currentTarget.style.borderColor = "#2d2d4e"; e.currentTarget.style.transform = "none"; }}>
          <div style={{ width: 44, height: 44, borderRadius: 10, background: item.type === "pdf" ? "#ff6b0020" : "#3b82f620", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, flexShrink: 0 }}>
            {item.type === "pdf" ? "📄" : "🎥"}
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ color: "#f0f0f0", fontWeight: 600, fontSize: 14, display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
              {item.title}
              {item.isPremium && <span style={{ background: "#ff6b0020", border: "1px solid #ff6b00", color: "#ff8c00", padding: "1px 8px", borderRadius: 10, fontSize: 10 }}>💎 Premium</span>}
            </div>
            <div style={{ color: "#555", fontSize: 12, marginTop: 3 }}>
              <span style={{ background: "#ff6b0015", color: "#ff8c00", padding: "2px 8px", borderRadius: 10, fontSize: 10, marginRight: 8 }}>{item.subject}</span>
              {item.type === "pdf" ? `📁 ${Math.round((item.fileSize||0)/1024/1024*10)/10} MB • ⬇️ ${item.downloadCount}` : `⏱️ ${item.duration||"—"} • 👁️ ${item.viewCount}`}
            </div>
          </div>
          <button onClick={() => onDownload(item)} style={{ background: item.isPremium && !user?.isPremium ? "linear-gradient(135deg,#ff6b00,#ff8c00)" : "linear-gradient(135deg,#16a34a,#22c55e)", border: "none", color: "white", padding: "8px 16px", borderRadius: 8, cursor: "pointer", fontSize: 12, fontWeight: 700, fontFamily: "inherit", flexShrink: 0 }}>
            {item.isPremium && !user?.isPremium ? "💎 Premium" : item.type === "pdf" ? "⬇️ Download" : "▶️ Play"}
          </button>
        </div>
      ))}
    </div>
  );
}
