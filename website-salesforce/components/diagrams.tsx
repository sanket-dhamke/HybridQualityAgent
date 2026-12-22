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
  const signals = ["Ticketing", "Knowledge", "CRM", "Telemetry", "Work history"];
  return (
    <Svg label="Signals from the systems you already run become one response plan." ratio="1080 / 440" viewBox="0 0 1080 440">
      <defs>
        <linearGradient id="stageBg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f7f9ff" />
          <stop offset="1" stopColor="#e4edf8" />
        </linearGradient>
        <filter id="stageShadow" x="-20%" y="-20%" width="140%" height="160%">
          <feDropShadow dx="0" dy="10" stdDeviation="12" floodColor="#0b1d4a" floodOpacity="0.16" />
        </filter>
        <linearGradient id="pathGrad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#6ef0d4" />
          <stop offset="1" stopColor="#1a4bff" />
        </linearGradient>
      </defs>
      <rect width="1080" height="440" rx="20" fill="url(#stageBg)" />
      <rect x="28" y="28" width="300" height="384" rx="22" fill="#ffffff" filter="url(#stageShadow)" />
      <text x="52" y="68" fontFamily={FONT} fontSize="18" fontWeight="800" fill="#071a4a">This case</text>
      <line x1="68" y1="96" x2="68" y2="360" stroke="#d5e2f5" strokeWidth="3" />
      {signals.map((name, i) => (
        <g key={name}>
          <circle cx="68" cy={112 + i * 58} r="12" fill={i === 0 ? "#ff4d8d" : "#1a4bff"} />
          <text x="92" y={118 + i * 58} fontFamily={FONT} fontSize="16" fontWeight="700" fill="#102047">{name}</text>
        </g>
      ))}
      <path d="M300 200 C 380 200, 400 150, 470 150" fill="none" stroke="url(#pathGrad)" strokeWidth="4" />
      <rect x="520" y="48" width="500" height="300" rx="24" fill="#d7e4fb" />
      <rect x="492" y="68" width="500" height="300" rx="24" fill="#eef3ff" />
      <rect x="464" y="88" width="500" height="300" rx="26" fill="#ffffff" filter="url(#stageShadow)" />
      <text x="492" y="132" fontFamily={FONT} fontSize="22" fontWeight="800" fill="#071a4a">Response plan</text>
      <text x="492" y="158" fontFamily={FONT} fontSize="14" fill="#5b6b88">Before work begins</text>
      {[
        ["LIKELY PATH", "A known pattern"],
        ["NEXT ACTION", "Verify the last fix"],
        ["WHO", "The person with the skill"],
      ].map(([k, v], i) => (
        <g key={k}>
          <rect x="492" y={180 + i * 62} width="440" height="52" rx="14" fill={i === 0 ? "#e7fff8" : "#f4f7fb"} />
          <rect x="492" y={180 + i * 62} width="8" height="52" rx="4" fill={i === 0 ? "#12b886" : "#1a4bff"} />
          <text x="516" y={201 + i * 62} fontFamily={FONT} fontSize="11" fontWeight="700" fill="#1a4bff">{k}</text>
          <text x="516" y={220 + i * 62} fontFamily={FONT} fontSize="16" fontWeight="700" fill="#102047">{v}</text>
        </g>
      ))}
    </Svg>
  );
}

export function LayerDiagram() {
  const layers = [
    { y: 18, fill: "#b9d4ff", label: "Signals", icon: "M28 36 h24 M40 24 v24" },
    { y: 108, fill: "#5b93f5", label: "Plans", icon: "M28 28 h28 v28 h-28 z" },
    { y: 198, fill: "#2457e6", label: "Insights", icon: "M40 24 l10 28 h-20 z" },
    { y: 288, fill: "#0b2f8a", label: "Skills", icon: "M28 40 h12 M48 40 h12 M40 28 v24" },
  ];
  return (
    <Svg label="Four layers: signals, plans, insights, and skills." ratio="480 / 400" viewBox="0 0 480 400">
      <defs>
        <filter id="slab" x="-15%" y="-20%" width="140%" height="160%">
          <feDropShadow dx="0" dy="8" stdDeviation="8" floodColor="#041433" floodOpacity="0.28" />
        </filter>
      </defs>
      <ellipse cx="240" cy="372" rx="170" ry="16" fill="rgba(4,20,50,0.25)" />
      {layers.map((layer) => (
        <g key={layer.label} filter="url(#slab)">
          <rect x="36" y={layer.y} width="408" height="82" rx="18" fill={layer.fill} />
          <circle cx="78" cy={layer.y + 41} r="16" fill="rgba(255,255,255,0.22)" />
          <text x="108" y={layer.y + 48} fontFamily={FONT} fontSize="24" fontWeight="800" fill="#ffffff">{layer.label}</text>
        </g>
      ))}
    </Svg>
  );
}

function PlansArt() {
  return (
    <Svg label="One highlighted path among several possible routes." ratio="460 / 320" viewBox="0 0 460 320">
      <path d="M40 250 C 120 250, 140 180, 210 180 S 300 90, 400 70" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="8" strokeLinecap="round" />
      <path d="M40 250 C 110 240, 150 210, 210 190 S 320 150, 410 120" fill="none" stroke="#6ef0d4" strokeWidth="8" strokeLinecap="round" />
      {[[40, 250], [150, 220], [250, 175], [410, 120]].map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r={i === 3 ? 18 : 12} fill={i === 3 ? "#6ef0d4" : "#ffffff"} />
          <text x={i === 3 ? x - 24 : x + 20} y={y - 18} textAnchor={i === 3 ? "end" : "start"} fontFamily={FONT} fontSize="14" fontWeight="700" fill="#ffffff">{["Signal", "Cause", "Action", "Path"][i]}</text>
        </g>
      ))}
    </Svg>
  );
}

function InsightsArt() {
  const rows = ["Highest risk", "Next change", "Why this first"];
  return (
    <Svg label="Three priorities, with the first one in focus." ratio="460 / 320" viewBox="0 0 460 320">
      {rows.map((row, i) => (
        <g key={row}>
          <rect x={40 + i * 14} y={36 + i * 86} width={380 - i * 20} height="72" rx="18" fill={i === 0 ? "#ffffff" : "rgba(255,255,255,0.16)"} />
          <text x={64 + i * 14} y={80 + i * 86} fontFamily={FONT} fontSize="20" fontWeight="800" fill={i === 0 ? "#1a237e" : "#ffffff"}>{row}</text>
        </g>
      ))}
    </Svg>
  );
}

function SkillsArt() {
  const nodes = [
    [80, 70], [220, 48], [360, 90], [120, 180], [250, 160], [380, 200], [180, 260], [320, 250],
  ];
  return (
    <Svg label="A map of demonstrated skills connected by the work people do." ratio="460 / 320" viewBox="0 0 460 320">
      <path d="M80 70 L220 48 L360 90 L380 200 L320 250 L180 260 L120 180 L80 70 M220 48 L250 160 L320 250 M120 180 L250 160 L360 90" fill="none" stroke="rgba(255,255,255,0.55)" strokeWidth="2" />
      {nodes.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={i === 4 ? 16 : 9} fill={i === 4 ? "#6ef0d4" : "#ffffff"} />
      ))}
      <text x="230" y="308" textAnchor="middle" fontFamily={FONT} fontSize="14" fontWeight="700" fill="#ffffff">Shown by the work</text>
    </Svg>
  );
}

function AdoptArt() {
  const steps = ["Align", "Deploy", "Prove", "Expand"];
  return (
    <Svg label="Four steps from one priority to a broader rollout." ratio="460 / 320" viewBox="0 0 460 320">
      <path d="M40 240 C 120 240, 140 160, 220 160 S 340 80, 420 80" fill="none" stroke="rgba(255,255,255,0.7)" strokeWidth="6" />
      {steps.map((step, i) => (
        <g key={step}>
          <circle cx={50 + i * 120} cy={240 - i * 52} r="26" fill="#ffffff" />
          <text x={50 + i * 120} y={246 - i * 52} textAnchor="middle" fontFamily={FONT} fontSize="16" fontWeight="800" fill="#3a246e">{i + 1}</text>
          <text x={50 + i * 120} y={284 - i * 52} textAnchor="middle" fontFamily={FONT} fontSize="14" fontWeight="700" fill="#ffffff">{step}</text>
        </g>
      ))}
    </Svg>
  );
}

export function CardArt({ word, label }: { word: string; tiles?: string[]; label: string }) {
  if (word === "Insights") return <InsightsArt />;
  if (word === "Skills") return <SkillsArt />;
  if (word === "Adopt") return <AdoptArt />;
  return <PlansArt />;
  void label;
}

export function MediaDiagram() {
  const cells = [
    ["Cases", "The history"],
    ["Knowledge", "Already written"],
    ["Skills", "Shown in the work"],
    ["Outcomes", "What happened next"],
  ];
  return (
    <Svg label="Cases, knowledge, skills, and outcomes connected before work begins." ratio="16 / 10" viewBox="0 0 640 400">
      <defs>
        <linearGradient id="mediaBg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#1236c8" />
          <stop offset="1" stopColor="#071a6e" />
        </linearGradient>
        <filter id="mediaShadow" x="-10%" y="-10%" width="130%" height="140%">
          <feDropShadow dx="0" dy="8" stdDeviation="8" floodColor="#020818" floodOpacity="0.35" />
        </filter>
      </defs>
      <rect width="640" height="400" fill="url(#mediaBg)" />
      <circle cx="520" cy="60" r="70" fill="rgba(110,240,212,0.15)" />
      {cells.map(([title, line], i) => {
        const x = 36 + (i % 2) * 300;
        const y = 36 + Math.floor(i / 2) * 170;
        return (
          <g key={title} filter="url(#mediaShadow)">
            <rect x={x} y={y} width="268" height="146" rx="22" fill="rgba(255,255,255,0.12)" />
            <circle cx={x + 36} cy={y + 44} r="14" fill="#6ef0d4" />
            <text x={x + 62} y={y + 50} fontFamily={FONT} fontSize="26" fontWeight="800" fill="#ffffff">{title}</text>
            <text x={x + 24} y={y + 100} fontFamily={FONT} fontSize="16" fill="rgba(255,255,255,0.85)">{line}</text>
          </g>
        );
      })}
    </Svg>
  );
}

export function StoryArt() {
  return (
    <Svg label="Scattered signals meeting in one execution decision." ratio="1440 / 460" viewBox="0 0 1440 460">
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f7f8ff" />
          <stop offset="1" stopColor="#d9e6fb" />
        </linearGradient>
      </defs>
      <rect width="1440" height="460" fill="url(#sky)" />
      <path d="M0 180 L180 120 L320 190 L520 80 L740 170 L960 70 L1180 160 L1440 90 L1440 460 L0 460 Z" fill="#c9d8f6" />
      <path d="M0 250 L220 180 L420 260 L680 150 L900 240 L1140 160 L1440 230 L1440 460 L0 460 Z" fill="#b7caf2" />
      <path d="M0 330 C 240 280, 480 380, 760 300 C 1020 230, 1220 340, 1440 280 L1440 460 L0 460 Z" fill="#ffffff" />
      <circle cx="280" cy="210" r="8" fill="#6ef0d4" />
      <circle cx="620" cy="150" r="8" fill="#6ef0d4" />
      <circle cx="1040" cy="140" r="8" fill="#6ef0d4" />
      <path d="M280 210 C 420 230, 520 200, 690 230" fill="none" stroke="#0c2fbe" strokeWidth="4" />
      <path d="M620 150 C 700 190, 760 210, 690 230" fill="none" stroke="#0c2fbe" strokeWidth="4" />
      <path d="M1040 140 C 940 180, 820 210, 750 228" fill="none" stroke="#0c2fbe" strokeWidth="4" />
      <circle cx="720" cy="236" r="28" fill="#0c2fbe" />
      <circle cx="720" cy="236" r="12" fill="#6ef0d4" />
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
