import Badge from "./Badge";
import Button from "./Button";
export default function ContentCard({ item, onAction, actionLabel, user }) {
  const isPdf    = item.type === "pdf";
  const isLocked = item.isPremium && !user?.isPremium;
  return (
    <div style={{ background:"#141428", border:"1px solid #2d2d4e", borderRadius:12, padding:"14px 18px", display:"flex", alignItems:"center", gap:14, transition:"all 0.2s", fontFamily:"'Noto Sans Devanagari',sans-serif" }}
      onMouseEnter={e=>{ e.currentTarget.style.borderColor="#ff6b0060"; e.currentTarget.style.transform="translateX(4px)"; }}
      onMouseLeave={e=>{ e.currentTarget.style.borderColor="#2d2d4e";   e.currentTarget.style.transform="none"; }}>
      <div style={{ width:46, height:46, borderRadius:10, background: isPdf?"#ff6b0020":"#3b82f620", display:"flex", alignItems:"center", justifyContent:"center", fontSize:22, flexShrink:0 }}>
        {isPdf ? "📄" : "🎥"}
      </div>
      <div style={{ flex:1, minWidth:0 }}>
        <div style={{ color:"#f0f0f0", fontWeight:600, fontSize:14, display:"flex", gap:8, alignItems:"center", flexWrap:"wrap" }}>
          <span style={{ overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{item.title}</span>
          {item.isPremium && <Badge variant="orange">💎 Premium</Badge>}
        </div>
        <div style={{ color:"#555", fontSize:12, marginTop:4, display:"flex", gap:8, flexWrap:"wrap" }}>
          <Badge variant="orange">{item.subject}</Badge>
          <span>{isPdf ? `📁 ${((item.fileSize||0)/1048576).toFixed(1)} MB • ⬇️ ${item.downloadCount}` : `⏱️ ${item.duration||"—"} • 👁️ ${item.viewCount}`}</span>
        </div>
      </div>
      {onAction && (
        <Button variant={isLocked?"primary":"success"} size="sm" onClick={() => onAction(item)} style={{ flexShrink:0 }}>
          {isLocked ? "💎 Unlock" : isPdf ? "⬇️ Download" : "▶️ Play"}
        </Button>
      )}
    </div>
  );
}
