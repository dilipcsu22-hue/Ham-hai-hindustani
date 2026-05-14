export default function Input({ label, error, style={}, ...rest }) {
  return (
    <div style={{ display:"flex", flexDirection:"column", gap:6 }}>
      {label && <label style={{ color:"#888", fontSize:12 }}>{label}</label>}
      <input
        style={{
          background:"#0d0d1a", border:`1.5px solid ${error?"#ef4444":"#2d2d4e"}`,
          color:"#f0f0f0", padding:"12px 16px", borderRadius:10, fontSize:14,
          width:"100%", outline:"none", fontFamily:"'Noto Sans Devanagari',sans-serif",
          transition:"border-color 0.2s", ...style,
        }}
        onFocus={e => e.target.style.borderColor = error?"#ef4444":"#ff6b00"}
        onBlur={e  => e.target.style.borderColor = error?"#ef4444":"#2d2d4e"}
        {...rest}
      />
      {error && <span style={{ color:"#f87171", fontSize:12 }}>{error}</span>}
    </div>
  );
}
