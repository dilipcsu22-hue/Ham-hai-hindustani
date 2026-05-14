export default function Button({ children, variant="primary", size="md", disabled, onClick, style={}, ...rest }) {
  const sizes = { sm:"8px 16px", md:"11px 24px", lg:"14px 36px" };
  const fontSize = { sm:13, md:14, lg:16 };
  const base = {
    borderRadius:10, fontWeight:700, cursor:disabled?"not-allowed":"pointer",
    fontFamily:"'Noto Sans Devanagari',sans-serif", border:"none",
    padding:sizes[size], fontSize:fontSize[size],
    opacity:disabled?0.6:1, transition:"all 0.2s",
    display:"inline-flex", alignItems:"center", gap:8, ...style,
  };
  const variants = {
    primary: { background:"linear-gradient(135deg,#ff6b00,#ff8c00)", color:"#fff" },
    outline: { background:"transparent", border:"2px solid #ff6b00", color:"#ff6b00" },
    ghost:   { background:"transparent", color:"#888" },
    danger:  { background:"#dc262615", border:"1px solid #dc2626", color:"#f87171" },
    success: { background:"#16a34a15", border:"1px solid #16a34a", color:"#22c55e" },
  };
  return (
    <button style={{ ...base, ...variants[variant] }} disabled={disabled} onClick={onClick} {...rest}>
      {children}
    </button>
  );
}
