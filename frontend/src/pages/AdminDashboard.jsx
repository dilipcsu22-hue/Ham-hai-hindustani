import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { api } from "../api";

const SUBJECTS = ["सामान्य अध्ययन I","सामान्य अध्ययन II","सामान्य अध्ययन III","सामान्य अध्ययन IV","करंट अफेयर्स","निबंध","प्रारंभिक परीक्षा","अन्य"];

export default function AdminDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState("overview");
  const [stats, setStats] = useState(null);
  const [content, setContent] = useState([]);
  const [users, setUsers] = useState([]);
  const [payments, setPayments] = useState([]);
  const [showUpload, setShowUpload] = useState(false);
  const [uploadType, setUploadType] = useState("pdf");
  const [form, setForm] = useState({ title: "", subject: SUBJECTS[0], description: "", isPremium: false });
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(0); // 0-100 progress
  const [toast, setToast] = useState(null);
  const fileRef = useRef();

  const showToast = (msg, type = "info") => { setToast({ msg, type }); setTimeout(() => setToast(null), 3500); };

  useEffect(() => {
    api.getAdminStats().then(r => setStats(r.stats)).catch(console.error);
    loadContent();
  }, []);

  const loadContent = () => api.getContent({ limit: 100 }).then(r => setContent(r.data)).catch(console.error);
  const loadUsers = () => api.getAdminUsers().then(r => setUsers(r.data)).catch(console.error);
  const loadPayments = () => api.getAdminPayments().then(r => setPayments(r.data)).catch(console.error);

  useEffect(() => {
    if (tab === "users") loadUsers();
    if (tab === "payments") loadPayments();
  }, [tab]);

  const handleUpload = async () => {
    if (!form.title.trim() || !file) return showToast("शीर्षक और फ़ाइल आवश्यक है", "error");
    const fd = new FormData();
    fd.append("file", file);
    fd.append("title", form.title);
    fd.append("subject", form.subject);
    fd.append("description", form.description);
    fd.append("isPremium", form.isPremium);
    setUploading(30);
    try {
      const fn = uploadType === "pdf" ? api.uploadPDF : api.uploadVideo;
      await fn(fd);
      setUploading(100);
      setTimeout(() => { setUploading(0); setShowUpload(false); setFile(null); setForm({ title: "", subject: SUBJECTS[0], description: "", isPremium: false }); loadContent(); showToast("अपलोड सफल! Admin approve करने के बाद Public होगी।", "success"); }, 500);
    } catch (e) { setUploading(0); showToast(e.message, "error"); }
  };

  const togglePublic = async (id) => {
    try { const r = await api.togglePublic(id); showToast(r.message, "success"); loadContent(); }
    catch (e) { showToast(e.message, "error"); }
  };

  const deleteItem = async (id) => {
    if (!confirm("क्या आप वाकई इसे हटाना चाहते हैं?")) return;
    try { await api.deleteContent(id); showToast("हटाई गई", "info"); loadContent(); }
    catch (e) { showToast(e.message, "error"); }
  };

  const toggleUser = async (id) => {
    try { const r = await api.toggleUserActive(id); showToast(r.message, "success"); loadUsers(); }
    catch (e) { showToast(e.message, "error"); }
  };

  return (
    <div style={{ minHeight: "100vh", background: "#0d0d1a", fontFamily: "'Noto Sans Devanagari', sans-serif" }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Noto+Sans+Devanagari:wght@400;600;700;800&display=swap'); *{box-sizing:border-box;} @keyframes fadeUp{from{transform:translateY(20px);opacity:0}to{transform:translateY(0);opacity:1}}`}</style>

      {toast && <div style={{ position: "fixed", top: 20, right: 20, zIndex: 9999, background: "#141428", border: `2px solid ${toast.type === "success" ? "#22c55e" : toast.type === "error" ? "#ef4444" : "#f59e0b"}`, borderRadius: 12, padding: "12px 20px", color: "#f0f0f0", fontSize: 14, animation: "fadeUp 0.3s ease" }}>{toast.type === "success" ? "✅" : toast.type === "error" ? "❌" : "ℹ️"} {toast.msg}</div>}

      {/* Admin Nav */}
      <nav style={{ background: "#0d0d1a", borderBottom: "1px solid #2d2d4e", padding: "0 20px", position: "sticky", top: 0, zIndex: 100 }}>
        <div style={{ maxWidth: 1200, margin: "0 auto", display: "flex", alignItems: "center", justifyContent: "space-between", height: 60 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ fontSize: 24 }}>🛡️</span>
            <div><div style={{ color: "#ff6b00", fontWeight: 800, fontSize: 14 }}>Admin Panel</div><div style={{ color: "#444", fontSize: 10 }}>हम हैं हिंदुस्तानी</div></div>
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            <button onClick={() => setShowUpload(true)} style={{ background: "linear-gradient(135deg,#ff6b00,#ff8c00)", border: "none", color: "white", padding: "8px 18px", borderRadius: 8, cursor: "pointer", fontSize: 13, fontWeight: 700, fontFamily: "inherit" }}>+ अपलोड करें</button>
            <button onClick={() => { logout(); navigate("/"); }} style={{ background: "transparent", border: "1.5px solid #ff6b00", color: "#ff6b00", padding: "6px 14px", borderRadius: 8, cursor: "pointer", fontSize: 12, fontFamily: "inherit" }}>लॉग आउट</button>
          </div>
        </div>
      </nav>

      {/* Tabs */}
      <div style={{ background: "#0d0d1a", borderBottom: "1px solid #1a1a2e", padding: "0 20px" }}>
        <div style={{ maxWidth: 1200, margin: "0 auto", display: "flex", gap: 4, padding: "8px 0" }}>
          {[["overview","📊 Overview"],["content","📁 Content"],["users","👥 Users"],["payments","💳 Payments"]].map(([t, l]) => (
            <button key={t} onClick={() => setTab(t)} style={{ padding: "8px 16px", borderRadius: 8, border: tab === t ? "1px solid #ff6b0040" : "none", background: tab === t ? "#ff6b0020" : "none", color: tab === t ? "#ff6b00" : "#888", fontWeight: 600, cursor: "pointer", fontSize: 14, fontFamily: "inherit" }}>{l}</button>
          ))}
        </div>
      </div>

      {/* Upload Modal */}
      {showUpload && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.85)", zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
          <div style={{ background: "#141428", border: "1px solid #2d2d4e", borderRadius: 20, padding: 32, width: "100%", maxWidth: 520, animation: "fadeUp 0.3s ease" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
              <h3 style={{ color: "#fff", fontSize: 18, fontWeight: 700 }}>📤 नई सामग्री अपलोड</h3>
              <button onClick={() => setShowUpload(false)} style={{ background: "none", border: "none", color: "#888", fontSize: 22, cursor: "pointer" }}>✕</button>
            </div>

            <div style={{ display: "flex", gap: 8, marginBottom: 18 }}>
              {[["pdf","📄 PDF"],["video","🎥 Video"]].map(([t, l]) => (
                <button key={t} onClick={() => setUploadType(t)} style={{ flex: 1, padding: 10, border: `1.5px solid ${uploadType === t ? "#ff6b00" : "#2d2d4e"}`, background: uploadType === t ? "#ff6b0015" : "transparent", color: uploadType === t ? "#ff6b00" : "#666", borderRadius: 8, cursor: "pointer", fontWeight: 600, fontFamily: "inherit" }}>{l}</button>
              ))}
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              {[["शीर्षक *","title","text","सामग्री का शीर्षक दर्ज करें"],["विवरण","description","text","संक्षिप्त विवरण (वैकल्पिक)"]].map(([lb, key, type, ph]) => (
                <div key={key}>
                  <label style={{ color: "#888", fontSize: 12, display: "block", marginBottom: 5 }}>{lb}</label>
                  <input style={{ background: "#0d0d1a", border: "1.5px solid #2d2d4e", color: "#f0f0f0", padding: "11px 14px", borderRadius: 9, fontSize: 14, width: "100%", outline: "none", fontFamily: "inherit" }} placeholder={ph} value={form[key]} onChange={e => setForm({ ...form, [key]: e.target.value })} />
                </div>
              ))}

              <div>
                <label style={{ color: "#888", fontSize: 12, display: "block", marginBottom: 5 }}>विषय *</label>
                <select style={{ background: "#0d0d1a", border: "1.5px solid #2d2d4e", color: "#f0f0f0", padding: "11px 14px", borderRadius: 9, fontSize: 14, width: "100%", outline: "none", fontFamily: "inherit" }} value={form.subject} onChange={e => setForm({ ...form, subject: e.target.value })}>
                  {SUBJECTS.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>

              <label style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer" }}>
                <input type="checkbox" checked={form.isPremium} onChange={e => setForm({ ...form, isPremium: e.target.checked })} style={{ width: 16, height: 16 }} />
                <span style={{ color: "#ccc", fontSize: 14 }}>💎 Premium Content (सब्सक्रिप्शन आवश्यक)</span>
              </label>

              {/* File Drop Zone */}
              <div onClick={() => fileRef.current?.click()} style={{ border: `2px dashed ${file ? "#22c55e" : "#2d2d4e"}`, borderRadius: 10, padding: "24px", textAlign: "center", cursor: "pointer", background: file ? "#16a34a10" : "transparent", transition: "all 0.2s" }}>
                <input ref={fileRef} type="file" accept={uploadType === "pdf" ? ".pdf" : "video/*"} style={{ display: "none" }} onChange={e => setFile(e.target.files[0])} />
                <div style={{ fontSize: 32 }}>{file ? "✅" : uploadType === "pdf" ? "📄" : "🎥"}</div>
                <p style={{ color: file ? "#22c55e" : "#666", fontSize: 14, marginTop: 8 }}>{file ? file.name : `${uploadType === "pdf" ? "PDF" : "Video"} फ़ाइल चुनें`}</p>
                <p style={{ color: "#444", fontSize: 12 }}>{uploadType === "pdf" ? "Max 50MB • PDF" : "Max 2GB • MP4, MOV"}</p>
              </div>

              {uploading > 0 && (
                <div style={{ background: "#0d0d1a", borderRadius: 8, height: 8, overflow: "hidden" }}>
                  <div style={{ width: `${uploading}%`, height: "100%", background: "linear-gradient(135deg,#ff6b00,#ff8c00)", transition: "width 0.3s", borderRadius: 8 }} />
                </div>
              )}

              <div style={{ background: "#ff6b0010", border: "1px solid #ff6b0030", borderRadius: 8, padding: "10px 14px" }}>
                <p style={{ color: "#ff8c00", fontSize: 12 }}>🔒 अपलोड के बाद Private रहेगी। Content tab से Public करें।</p>
              </div>

              <div style={{ display: "flex", gap: 10 }}>
                <button onClick={() => setShowUpload(false)} style={{ flex: 1, background: "transparent", border: "1.5px solid #2d2d4e", color: "#888", padding: 12, borderRadius: 9, cursor: "pointer", fontFamily: "inherit" }}>रद्द</button>
                <button onClick={handleUpload} disabled={uploading > 0} style={{ flex: 1, background: "linear-gradient(135deg,#ff6b00,#ff8c00)", border: "none", color: "white", padding: 12, borderRadius: 9, cursor: "pointer", fontWeight: 700, fontFamily: "inherit" }}>{uploading > 0 ? `अपलोड... ${uploading}%` : "📤 अपलोड करें"}</button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div style={{ padding: "24px 20px", maxWidth: 1200, margin: "0 auto", animation: "fadeUp 0.4s ease" }}>

        {/* Overview */}
        {tab === "overview" && stats && (
          <>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(170px,1fr))", gap: 16, marginBottom: 28 }}>
              {[
                ["👥", stats.users.total, "कुल Users", "#3b82f6"],
                ["💎", stats.users.premium, "Premium", "#ff6b00"],
                ["🆓", stats.users.free, "Free", "#888"],
                ["📁", stats.content.total, "Total Content", "#a855f7"],
                ["🌐", stats.content.public, "Public", "#22c55e"],
                ["🔒", stats.content.private, "Private", "#f87171"],
                ["📄", stats.content.pdfs, "PDFs", "#06b6d4"],
                ["🎥", stats.content.videos, "Videos", "#f59e0b"],
                ["💰", `₹${stats.revenue.totalInRupees}`, "Revenue", "#22c55e"],
              ].map(([icon, val, label, color]) => (
                <div key={label} style={{ background: "#141428", border: `1px solid ${color}30`, borderRadius: 14, padding: "18px 14px", textAlign: "center" }}>
                  <div style={{ fontSize: 24 }}>{icon}</div>
                  <div style={{ fontSize: 24, fontWeight: 800, color, marginTop: 6 }}>{val}</div>
                  <div style={{ color: "#555", fontSize: 11, marginTop: 3 }}>{label}</div>
                </div>
              ))}
            </div>
          </>
        )}

        {/* Content Management */}
        {tab === "content" && (
          <>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 18, flexWrap: "wrap", gap: 10 }}>
              <h3 style={{ color: "#ccc", fontSize: 16 }}>📁 Content ({content.length})</h3>
              <button onClick={() => setShowUpload(true)} style={{ background: "linear-gradient(135deg,#ff6b00,#ff8c00)", border: "none", color: "white", padding: "8px 18px", borderRadius: 8, cursor: "pointer", fontSize: 13, fontWeight: 700, fontFamily: "inherit" }}>+ Upload</button>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {content.map(item => (
                <div key={item._id} style={{ background: "#141428", border: "1px solid #2d2d4e", borderRadius: 12, padding: "14px 18px", display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap" }}>
                  <div style={{ width: 42, height: 42, borderRadius: 9, background: item.type === "pdf" ? "#ff6b0020" : "#3b82f620", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, flexShrink: 0 }}>
                    {item.type === "pdf" ? "📄" : "🎥"}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ color: "#f0f0f0", fontWeight: 600, fontSize: 14 }}>{item.title} {item.isPremium && <span style={{ color: "#ff6b00", fontSize: 10, background: "#ff6b0020", padding: "1px 7px", borderRadius: 8 }}>💎</span>}</div>
                    <div style={{ color: "#555", fontSize: 12, marginTop: 3 }}>
                      <span style={{ background: "#ff6b0015", color: "#ff8c00", padding: "1px 8px", borderRadius: 8, fontSize: 10, marginRight: 6 }}>{item.subject}</span>
                      ⬇️ {item.downloadCount} • 👁️ {item.viewCount}
                    </div>
                  </div>
                  <span style={{ padding: "3px 10px", borderRadius: 14, fontSize: 11, fontWeight: 600, background: item.isPublic ? "#16a34a20" : "#dc262620", color: item.isPublic ? "#22c55e" : "#f87171", border: `1px solid ${item.isPublic ? "#22c55e40" : "#f8717140"}` }}>
                    {item.isPublic ? "🌐 Public" : "🔒 Private"}
                  </span>
                  <div style={{ display: "flex", gap: 6, flexShrink: 0 }}>
                    <button onClick={() => togglePublic(item._id)} style={{ background: item.isPublic ? "#dc262615" : "#16a34a15", border: `1px solid ${item.isPublic ? "#dc2626" : "#16a34a"}`, color: item.isPublic ? "#f87171" : "#22c55e", padding: "6px 12px", borderRadius: 7, cursor: "pointer", fontSize: 12, fontWeight: 600, fontFamily: "inherit" }}>
                      {item.isPublic ? "🔒 Private" : "🌐 Public"}
                    </button>
                    <button onClick={() => deleteItem(item._id)} style={{ background: "#dc262615", border: "1px solid #dc2626", color: "#f87171", padding: "6px 10px", borderRadius: 7, cursor: "pointer", fontFamily: "inherit" }}>🗑️</button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {/* Users */}
        {tab === "users" && (
          <>
            <h3 style={{ color: "#ccc", fontSize: 16, marginBottom: 18 }}>👥 Users ({users.length})</h3>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {users.map(u => (
                <div key={u._id} style={{ background: "#141428", border: "1px solid #2d2d4e", borderRadius: 12, padding: "14px 18px", display: "flex", alignItems: "center", gap: 14 }}>
                  <div style={{ width: 42, height: 42, borderRadius: "50%", background: "linear-gradient(135deg,#ff6b00,#ff8c00)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, color: "white", fontWeight: 700, flexShrink: 0 }}>{u.name.charAt(0)}</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ color: "#f0f0f0", fontWeight: 600, fontSize: 14 }}>{u.name} {u.isPremium && <span style={{ color: "#ff6b00", fontSize: 10 }}>💎</span>}</div>
                    <div style={{ color: "#555", fontSize: 12, marginTop: 2 }}>📧 {u.email} • 📱 {u.mobile}</div>
                  </div>
                  <span style={{ background: u.isActive ? "#16a34a20" : "#dc262620", color: u.isActive ? "#22c55e" : "#f87171", padding: "3px 10px", borderRadius: 12, fontSize: 11, fontWeight: 600 }}>{u.isActive ? "✅ Active" : "❌ Blocked"}</span>
                  <button onClick={() => toggleUser(u._id)} style={{ background: u.isActive ? "#dc262615" : "#16a34a15", border: `1px solid ${u.isActive ? "#dc2626" : "#16a34a"}`, color: u.isActive ? "#f87171" : "#22c55e", padding: "6px 12px", borderRadius: 7, cursor: "pointer", fontSize: 12, fontFamily: "inherit" }}>
                    {u.isActive ? "Block" : "Unblock"}
                  </button>
                </div>
              ))}
            </div>
          </>
        )}

        {/* Payments */}
        {tab === "payments" && (
          <>
            <h3 style={{ color: "#ccc", fontSize: 16, marginBottom: 18 }}>💳 Payments ({payments.length})</h3>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {payments.map(p => (
                <div key={p._id} style={{ background: "#141428", border: "1px solid #2d2d4e", borderRadius: 12, padding: "14px 18px", display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap" }}>
                  <div style={{ width: 42, height: 42, borderRadius: "50%", background: "#16a34a20", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, flexShrink: 0 }}>💰</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ color: "#f0f0f0", fontWeight: 600, fontSize: 14 }}>{p.user?.name}</div>
                    <div style={{ color: "#555", fontSize: 12, marginTop: 2 }}>{p.user?.email} • {p.plan} plan</div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div style={{ color: "#22c55e", fontWeight: 700, fontSize: 16 }}>₹{p.amount / 100}</div>
                    <div style={{ color: "#444", fontSize: 11 }}>{new Date(p.createdAt).toLocaleDateString("hi-IN")}</div>
                  </div>
                  <span style={{ background: "#16a34a20", color: "#22c55e", padding: "3px 10px", borderRadius: 12, fontSize: 11, fontWeight: 600 }}>✅ Paid</span>
                </div>
              ))}
              {!payments.length && <div style={{ textAlign: "center", color: "#444", padding: 40 }}>अभी कोई payment नहीं</div>}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
