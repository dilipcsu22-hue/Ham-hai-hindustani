const VARIANTS = {
  green:  { bg:"#16a34a20", color:"#22c55e", border:"#22c55e40" },
  red:    { bg:"#dc262620", color:"#f87171", border:"#f8717140" },
  orange: { bg:"#ff6b0020", color:"#ff8c00", border:"#ff8c0040" },
  blue:   { bg:"#3b82f620", color:"#60a5fa", border:"#60a5fa40" },
  purple: { bg:"#a855f720", color:"#c084fc", border:"#c084fc40" },
};
export default function Badge({ children, variant="orange" }) {
  const s = VARIANTS[variant] || VARIANTS.orange;
  return (
    <span style={{ display:"inline-flex", alignItems:"center", gap:4, padding:"2px 10px", borderRadius:20, fontSize:11, fontWeight:600, background:s.bg, color:s.color, border:`1px solid ${s.border}` }}>
      {children}
    </span>
  );
}
