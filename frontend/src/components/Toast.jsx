import { useEffect } from "react";
const ICONS = { success:"✅", error:"❌", info:"ℹ️", warning:"⚠️" };
const COLORS = { success:"#22c55e", error:"#ef4444", info:"#3b82f6", warning:"#f59e0b" };

export default function Toast({ msg, type = "info", onClose }) {
  useEffect(() => { const t = setTimeout(onClose, 4000); return () => clearTimeout(t); }, [onClose]);
  return (
    <div style={{
      position:"fixed", top:20, right:20, zIndex:9999,
      background:"#141428", border:`2px solid ${COLORS[type]}`,
      borderRadius:12, padding:"12px 18px", minWidth:280, maxWidth:380,
      boxShadow:`0 8px 32px rgba(0,0,0,0.5), 0 0 20px ${COLORS[type]}30`,
      display:"flex", alignItems:"center", gap:12,
      animation:"slideIn 0.3s ease", cursor:"pointer",
      fontFamily:"'Noto Sans Devanagari',sans-serif",
    }} onClick={onClose}>
      <span style={{ fontSize:20 }}>{ICONS[type]}</span>
      <span style={{ color:"#f0f0f0", fontSize:14, flex:1 }}>{msg}</span>
      <span style={{ color:"#555", fontSize:18 }}>×</span>
      <style>{`@keyframes slideIn{from{transform:translateX(120%);opacity:0}to{transform:translateX(0);opacity:1}}`}</style>
    </div>
  );
}
