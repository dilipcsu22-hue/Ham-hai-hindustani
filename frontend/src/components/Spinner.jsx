export default function Spinner({ fullScreen = false, size = 36 }) {
  const spinner = (
    <div style={{ display:"flex", alignItems:"center", justifyContent:"center" }}>
      <div style={{
        width:size, height:size, borderRadius:"50%",
        border:`3px solid #2d2d4e`, borderTopColor:"#ff6b00",
        animation:"spin 0.7s linear infinite",
      }} />
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );
  if (!fullScreen) return spinner;
  return (
    <div style={{ minHeight:"100vh", background:"#0d0d1a", display:"flex", alignItems:"center", justifyContent:"center", flexDirection:"column", gap:16 }}>
      {spinner}
      <p style={{ color:"#555", fontSize:14, fontFamily:"'Noto Sans Devanagari',sans-serif" }}>लोड हो रहा है...</p>
    </div>
  );
}
