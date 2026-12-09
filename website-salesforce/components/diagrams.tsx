const FONT = "Outfit, sans-serif";

function Svg({
  label,
  ratio,
  children,
  viewBox,
}: {
  label: string;
  ratio: string;
  viewBox: string;
  children: React.ReactNode;
}) {
  return (
    <div className="frame" style={{ aspectRatio: ratio }}>
      <svg viewBox={viewBox} preserveAspectRatio="xMidYMid meet" role="img" aria-label={label}>
        {children}
      </svg>
    </div>
  );
}

export function StageDiagram() {
  const rows = [
    ["Likely path", "A known pattern, not a fresh search"],
    ["Next action", "Verify the last successful fix"],
    ["Who", "The engineer or agent with the skill"],
  ];
  return (
    <Svg label="A response plan built from the systems support teams already run." ratio="1000 / 320" viewBox="0 0 1000 320">
      <rect width="1000" height="320" rx="18" fill="#f7f9fc" />
      <rect x="24" y="24" width="300" height="272" rx="16" fill="#e7eef8" />
      <text x="44" y="64" fontFamily={FONT} fontSize="18" fontWeight="700" fill="#071a4a">This case</text>
      {["Signals from ticketing", "Knowledge already written", "Who has done this work", "What the last outcome was"].map((line, i) => (
        <text key={line} x="44" y={108 + i * 40} fontFamily={FONT} fontSize="16" fontWeight="650" fill="#1a4bff">{line}</text>
      ))}
      <rect x="344" y="24" width="632" height="272" rx="16" fill="#ffffff" />
      <text x="368" y="64" fontFamily={FONT} fontSize="20" fontWeight="700" fill="#071a4a">Response plan</text>
      {rows.map(([k, v], i) => (
        <g key={k}>
          <text x="368" y={108 + i * 58} fontFamily={FONT} fontSize="13" fontWeight="700" fill="#1a4bff">{k.toUpperCase()}</text>
          <text x="368" y={132 + i * 58} fontFamily={FONT} fontSize="18" fontWeight="700" fill="#102047">{v}</text>
        </g>
      ))}
    </Svg>
  );
}

export function LayerDiagram() {
  const layers = [
    { y: 16, fill: "#8eb6ff", label: "Signals" },
    { y: 104, fill: "#3d78f0", label: "Response plans" },
    { y: 192, fill: "#1d4ed8", label: "Insights" },
    { y: 280, fill: "#0b2f8a", label: "Skills" },
  ];
  return (
    <Svg label="Four layers: signals, response plans, insights, and skills." ratio="460 / 380" viewBox="0 0 460 380">
      <rect width="460" height="380" fill="transparent" />
      {layers.map((layer) => (
        <g key={layer.label}>
          <rect x="16" y={layer.y} width="428" height="78" rx="16" fill={layer.fill} />
          <text x="36" y={layer.y + 48} fontFamily={FONT} fontSize="22" fontWeight="700" fill="#ffffff">{layer.label}</text>
        </g>
      ))}
    </Svg>
  );
}

export function CardArt({ word, tiles, label }: { word: string; tiles: string[]; label: string }) {
  return (
    <Svg label={label} ratio="440 / 300" viewBox="0 0 440 300">
      <text x="8" y="78" fontFamily={FONT} fontSize="64" fontWeight="700" fill="rgba(255,255,255,0.95)">{word}</text>
      {tiles.map((tile, i) => {
        const x = 8 + (i % 2) * 212;
        const y = 112 + Math.floor(i / 2) * 86;
        return (
          <g key={tile}>
            <rect x={x} y={y} width="200" height="72" rx="16" fill="rgba(255,255,255,0.16)" />
            <text x={x + 100} y={y + 44} textAnchor="middle" fontFamily={FONT} fontSize="16" fontWeight="700" fill="#ffffff">{tile}</text>
          </g>
        );
      })}
    </Svg>
  );
}

export function MediaDiagram() {
  return (
    <Svg label="Cases, knowledge, skills, and outcomes connected before work begins." ratio="16 / 9" viewBox="0 0 640 360">
      <rect width="640" height="360" fill="#08248f" />
      {["Cases", "Knowledge", "Skills", "Outcomes"].map((item, i) => (
        <g key={item}>
          <rect x={36 + (i % 2) * 300} y={36 + Math.floor(i / 2) * 150} width="268" height="126" rx="18" fill="rgba(255,255,255,0.12)" />
          <text x={56 + (i % 2) * 300} y={108 + Math.floor(i / 2) * 150} fontFamily={FONT} fontSize="28" fontWeight="700" fill="#ffffff">{item}</text>
        </g>
      ))}
    </Svg>
  );
}

export function StoryArt() {
  return (
    <Svg label="Scattered signals meeting in one execution decision." ratio="1440 / 420" viewBox="0 0 1440 420">
      <rect width="1440" height="420" fill="#f4f7ff" />
      <path d="M0 210 C 180 120, 340 250, 520 150 C 720 40, 860 190, 1060 120 C 1220 70, 1320 150, 1440 90 L 1440 420 L 0 420 Z" fill="#d7e3fb" />
      <path d="M0 280 C 220 210, 420 330, 680 250 C 960 160, 1160 300, 1440 220 L 1440 420 L 0 420 Z" fill="#c3d4f6" />
      <path d="M0 340 C 260 290, 520 380, 800 320 C 1040 270, 1240 350, 1440 310 L 1440 420 L 0 420 Z" fill="#ffffff" />
      <circle cx="430" cy="188" r="12" fill="#6ef0d4" />
      <circle cx="980" cy="150" r="12" fill="#6ef0d4" />
      <circle cx="720" cy="230" r="26" fill="#0c2fbe" />
      <path d="M442 190 C 530 210, 620 226, 694 230" fill="none" stroke="#0c2fbe" strokeWidth="4" />
      <path d="M968 156 C 900 180, 820 214, 746 228" fill="none" stroke="#0c2fbe" strokeWidth="4" />
    </Svg>
  );
}

export function Mark({ kind }: { kind: "diamond" | "rings" | "nodes" | "path" }) {
  if (kind === "diamond") {
    return (
      <svg width="36" height="36" viewBox="0 0 36 36" aria-hidden="true">
        <rect x="8" y="8" width="20" height="20" rx="3" transform="rotate(45 18 18)" fill="currentColor" />
      </svg>
    );
  }
  if (kind === "rings") {
    return (
      <svg width="36" height="36" viewBox="0 0 36 36" aria-hidden="true">
        <circle cx="18" cy="18" r="12" fill="none" stroke="currentColor" strokeWidth="3" />
        <circle cx="18" cy="18" r="5" fill="currentColor" />
      </svg>
    );
  }
  if (kind === "nodes") {
    return (
      <svg width="36" height="36" viewBox="0 0 36 36" aria-hidden="true">
        <circle cx="10" cy="18" r="4" fill="currentColor" />
        <circle cx="26" cy="10" r="4" fill="currentColor" />
        <circle cx="26" cy="26" r="4" fill="currentColor" />
        <path d="M14 18 H22 M14 17 L23 12 M14 19 L23 24" stroke="currentColor" strokeWidth="2" />
      </svg>
    );
  }
  return (
    <svg width="36" height="36" viewBox="0 0 36 36" aria-hidden="true">
      <path d="M8 24 C 14 10, 22 10, 28 24" fill="none" stroke="currentColor" strokeWidth="3" />
      <circle cx="28" cy="24" r="3" fill="currentColor" />
    </svg>
  );
}
