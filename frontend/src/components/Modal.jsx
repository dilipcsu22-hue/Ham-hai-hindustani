import { useEffect } from "react";
export default function Modal({ show, onClose, title, children, maxWidth=520 }) {
  useEffect(() => {
    if (show) document.body.style.overflow = "hidden";
    else      document.body.style.overflow = "";
    return () => { document.body.style.overflow = ""; };
  }, [show]);
  if (!show) return null;
  return (
    <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,0.85)", zIndex:1000, display:"flex", alignItems:"center", justifyContent:"center", padding:16 }} onClick={e => e.target === e.currentTarget && onClose()}>
      <div style={{ background:"#141428", border:"1px solid #2d2d4e", borderRadius:20, padding:28, width:"100%", maxWidth, animation:"fadeUp 0.25s ease", maxHeight:"90vh", overflowY:"auto" }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:22 }}>
          <h3 style={{ color:"#f0f0f0", fontSize:18, fontWeight:700, fontFamily:"'Noto Sans Devanagari',sans-serif" }}>{title}</h3>
          <button onClick={onClose} style={{ background:"none", border:"none", color:"#666", fontSize:22, cursor:"pointer", lineHeight:1 }}>×</button>
        </div>
        {children}
      </div>
      <style>{`@keyframes fadeUp{from{transform:translateY(30px);opacity:0}to{transform:translateY(0);opacity:1}}`}</style>
    </div>
  );
}
