type StageProps = {
  id: string;
  label: string;
  children: React.ReactNode;
};

function Stage({ id, label, children }: StageProps) {
  return (
    <svg viewBox="0 0 640 560" preserveAspectRatio="xMidYMid slice" role="img" aria-label={label}>
      <defs>
        <linearGradient id={`${id}-bg`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#16386a" />
          <stop offset="48%" stopColor="#0c2344" />
          <stop offset="100%" stopColor="#071426" />
        </linearGradient>
        <pattern id={`${id}-grid`} width="28" height="28" patternUnits="userSpaceOnUse">
          <path d="M28 0H0V28" fill="none" stroke="rgba(170,205,245,0.16)" strokeWidth="1" />
        </pattern>
      </defs>
      <rect width="640" height="560" fill={`url(#${id}-bg)`} />
      <rect width="640" height="560" fill={`url(#${id}-grid)`} />
      {children}
    </svg>
  );
}

function Panel({
  x, y, w, h, title, lines, accent = "#8ebfff",
}: {
  x: number; y: number; w: number; h: number; title: string; lines: string[]; accent?: string;
}) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx="16" fill="rgba(6,18,36,0.78)" stroke={accent} strokeOpacity="0.55" />
      <rect x={x} y={y} width="8" height={h} rx="4" fill={accent} />
      <text x={x + 22} y={y + 32} fill="#ffffff" fontSize="18" fontWeight="700">{title}</text>
      {lines.map((line, index) => (
        <text key={line} x={x + 22} y={y + 58 + index * 22} fill="#d5e4f5" fontSize="14">{line}</text>
      ))}
    </g>
  );
}

export function HomeVisual() {
  return (
    <Stage id="home" label="Signals from ticketing, knowledge, CRM, telemetry, and work history meet in one execution decision before work begins.">
      <Panel x={16} y={16} w={196} h={168} title="Connect" lines={["Ticketing", "Knowledge", "CRM", "Telemetry", "Work history"]} />
      <Panel x={428} y={16} w={196} h={168} title="Understand" lines={["Issue patterns", "Required skills", "Successful paths", "Past outcomes"]} />
      <Panel x={16} y={376} w={196} h={168} title="Recommend" lines={["Response plan", "Engineer or agent", "Knowledge to use", "Expected impact"]} />
      <Panel x={428} y={376} w={196} h={168} title="Improve" lines={["Completed work", "becomes evidence", "The next decision", "gets sharper"]} />
      <circle cx="320" cy="280" r="108" fill="none" stroke="rgba(142,191,255,0.35)" strokeWidth="2" />
      <circle cx="320" cy="280" r="86" fill="#0b63ff" />
      <text x="320" y="272" textAnchor="middle" fill="#fff" fontSize="20" fontWeight="700">Before work</text>
      <text x="320" y="298" textAnchor="middle" fill="#fff" fontSize="20" fontWeight="700">begins</text>
      <path d="M212 100 C250 140 250 220 250 240" fill="none" stroke="#9ec4ff" strokeWidth="2" />
      <path d="M428 100 C390 140 390 220 390 240" fill="none" stroke="#9ec4ff" strokeWidth="2" />
      <path d="M212 460 C250 420 250 340 250 320" fill="none" stroke="#9ec4ff" strokeWidth="2" />
      <path d="M428 460 C390 420 390 340 390 320" fill="none" stroke="#9ec4ff" strokeWidth="2" />
    </Stage>
  );
}

export function ProductVisual() {
  return (
    <Stage id="product" label="Execution intelligence workspace with a response plan, skills map, and leadership insights. No invented scores.">
      <rect x="0" y="0" width="640" height="52" fill="rgba(4,12,24,0.55)" />
      <circle cx="22" cy="26" r="6" fill="#ff6b6b" />
      <circle cx="42" cy="26" r="6" fill="#ffd166" />
      <circle cx="62" cy="26" r="6" fill="#7dffa1" />
      <text x="86" y="32" fill="#fff" fontSize="16" fontWeight="700">Execution intelligence</text>
      <text x="430" y="32" fill="#d5e4f5" fontSize="14">Engineers · Leaders</text>
      <rect x="12" y="64" width="150" height="484" rx="14" fill="rgba(6,18,36,0.72)" />
      {["Overview", "Response plans", "Insights", "Skills", "Governance"].map((item, index) => (
        <text key={item} x="28" y={104 + index * 48} fill={index === 1 ? "#fff" : "#c5d8ee"} fontSize="15" fontWeight={index === 1 ? 700 : 500}>{item}</text>
      ))}
      <rect x="176" y="64" width="280" height="484" rx="14" fill="rgba(6,18,36,0.55)" stroke="rgba(142,191,255,0.4)" />
      <text x="196" y="98" fill="#fff" fontSize="18" fontWeight="700">Response plan</text>
      {["Likely root cause", "Action plan", "Verification", "Evidence"].map((item, index) => (
        <g key={item}>
          <rect x="196" y={116 + index * 100} width="240" height="88" rx="12" fill="rgba(14,42,82,0.9)" />
          <circle cx="220" cy={160 + index * 100} r="14" fill="#0b63ff" />
          <text x="220" y={165 + index * 100} textAnchor="middle" fill="#fff" fontSize="13" fontWeight="700">{index + 1}</text>
          <text x="246" y={166 + index * 100} fill="#fff" fontSize="16" fontWeight="700">{item}</text>
        </g>
      ))}
      <rect x="468" y="64" width="160" height="230" rx="14" fill="rgba(6,18,36,0.72)" stroke="rgba(125,230,190,0.5)" />
      <text x="484" y="96" fill="#fff" fontSize="15" fontWeight="700">Skills map</text>
      {["Demonstrated", "Proficiency", "Recency", "Gaps"].map((item, index) => (
        <text key={item} x="484" y={132 + index * 36} fill="#d5e4f5" fontSize="14">{item}</text>
      ))}
      <rect x="468" y="308" width="160" height="240" rx="14" fill="rgba(6,18,36,0.72)" stroke="rgba(255,196,120,0.55)" />
      <text x="484" y="340" fill="#fff" fontSize="15" fontWeight="700">Leaders act on</text>
      {["Allocation", "Capacity", "Paths", "Friction"].map((item, index) => (
        <text key={item} x="484" y={376 + index * 36} fill="#d5e4f5" fontSize="14">{item}</text>
      ))}
    </Stage>
  );
}

export function AboutVisual() {
  return (
    <Stage id="about" label="Organizations already own tools, dashboards, knowledge, and AI. Execution still breaks. GaussIQ closes that gap.">
      <text x="24" y="40" fill="#fff" fontSize="22" fontWeight="700">The execution gap</text>
      <rect x="36" y="100" width="276" height="248" rx="16" fill="rgba(6,18,36,0.75)" stroke="rgba(142,191,255,0.45)" />
      <text x="52" y="132" fill="#fff" fontSize="16" fontWeight="700">Already in place</text>
      {["Tools", "Dashboards", "Knowledge bases", "AI"].map((item, index) => (
        <g key={item}>
          <rect x="52" y={146 + index * 46} width="244" height="38" rx="10" fill="#12325c" />
          <text x="66" y={171 + index * 46} fill="#fff" fontSize="15">{item}</text>
        </g>
      ))}
      <rect x="328" y="100" width="276" height="248" rx="16" fill="rgba(6,18,36,0.75)" stroke="rgba(255,180,140,0.5)" />
      <text x="344" y="132" fill="#fff" fontSize="16" fontWeight="700">What still breaks</text>
      {["Fragmented information", "Inconsistent decisions", "Uncertain outcomes", "Misrouted work"].map((item, index) => (
        <g key={item}>
          <rect x="344" y={146 + index * 46} width="244" height="38" rx="10" fill="#2a2418" />
          <text x="358" y={171 + index * 46} fill="#fff" fontSize="15">{item}</text>
        </g>
      ))}
      <rect x="36" y="364" width="568" height="100" rx="16" fill="#0b63ff" />
      <text x="56" y="404" fill="#fff" fontSize="18" fontWeight="700">GaussIQ closes the gap</text>
      <text x="56" y="432" fill="#e7f0ff" fontSize="14">Identify what matters · Align skills · Coordinate systems · Learn</text>
    </Stage>
  );
}

export function CareersVisual() {
  const cells = [
    { title: "Understand", lines: ["Ticketing, knowledge,", "conversations, people,", "skills, and outcomes"], x: 48, y: 36 },
    { title: "Reason", lines: ["The best execution path", "for this situation,", "not a generic script"], x: 336, y: 36 },
    { title: "Recommend", lines: ["An explained plan", "with the right knowledge", "and resources"], x: 48, y: 292 },
    { title: "Learn", lines: ["Outcomes, feedback,", "and enterprise identity", "improve the next call"], x: 336, y: 292 },
  ];
  return (
    <Stage id="careers" label="GaussIQ understands context, reasons about the path, recommends a plan, and learns from outcomes.">
      {cells.map((cell) => (
        <g key={cell.title}>
          <rect x={cell.x} y={cell.y} width="256" height="220" rx="18" fill="rgba(6,18,36,0.78)" stroke="rgba(142,191,255,0.5)" />
          <text x={cell.x + 18} y={cell.y + 36} fill="#8ebfff" fontSize="13" fontWeight="700">BUILD</text>
          <text x={cell.x + 18} y={cell.y + 70} fill="#fff" fontSize="24" fontWeight="700">{cell.title}</text>
          {cell.lines.map((line, index) => (
            <text key={line} x={cell.x + 18} y={cell.y + 108 + index * 24} fill="#d5e4f5" fontSize="14">{line}</text>
          ))}
        </g>
      ))}
    </Stage>
  );
}

export function ContactVisual() {
  const rows = [
    { title: "Product and general", line: "hello@gaussiq.com", y: 118 },
    { title: "Investor relations", line: "investors@gaussiq.com", y: 210 },
    { title: "Careers", line: "careers@gaussiq.com", y: 302 },
  ];
  return (
    <Stage id="contact" label="Contact GaussIQ leadership for product, investor, and careers conversations. Headquarters in Scottsdale, Arizona.">
      <text x="48" y="96" fill="#fff" fontSize="22" fontWeight="700">Talk with leadership</text>
      {rows.map((row) => (
        <g key={row.title}>
          <rect x="48" y={row.y} width="544" height="82" rx="16" fill="rgba(6,18,36,0.78)" stroke="rgba(142,191,255,0.5)" />
          <text x="68" y={row.y + 32} fill="#9ec4ff" fontSize="13" fontWeight="700">{row.title}</text>
          <text x="68" y={row.y + 58} fill="#fff" fontSize="22" fontWeight="700">{row.line}</text>
        </g>
      ))}
      <rect x="48" y="396" width="544" height="72" rx="16" fill="#0b63ff" />
      <text x="68" y="428" fill="#fff" fontSize="18" fontWeight="700">Scottsdale, Arizona</text>
      <text x="68" y="452" fill="#e7f0ff" fontSize="14">Serving enterprise organizations globally</text>
    </Stage>
  );
}

export function EarlyVisual() {
  const steps = [
    { n: "1", title: "Align", line: "Priority, measures, baseline, data scope, constraints" },
    { n: "2", title: "Deploy", line: "Connect data, configure, onboard, set governance" },
    { n: "3", title: "Prove", line: "Measure against the baseline with stakeholders" },
    { n: "4", title: "Expand", line: "Extend value across workflows, teams, and units" },
  ];
  return (
    <Stage id="early" label="Early adoption moves from align, to deploy, to prove, to expand.">
      <text x="24" y="42" fill="#fff" fontSize="22" fontWeight="700">Priority to proof</text>
      {steps.map((step, index) => (
        <g key={step.n}>
          <rect x={16 + index * 156} y="70" width="146" height="470" rx="16" fill="rgba(6,18,36,0.8)" stroke="rgba(142,191,255,0.5)" />
          <circle cx={48 + index * 156} cy="118" r="22" fill="#0b63ff" />
          <text x={48 + index * 156} y="125" textAnchor="middle" fill="#fff" fontSize="16" fontWeight="700">{step.n}</text>
          <text x={32 + index * 156} y="176" fill="#fff" fontSize="22" fontWeight="700">{step.title}</text>
          {step.line.split(", ").length ? null : null}
          <foreignObject x={32 + index * 156} y="196" width="110" height="220">
            <div style={{ color: "#d5e4f5", fontSize: 15, lineHeight: 1.35 }}>{step.line}</div>
          </foreignObject>
        </g>
      ))}
    </Stage>
  );
}

export function InvestorsVisual() {
  const rows = [
    ["1", "Active design partner", "Validation in a real operating environment"],
    ["5+", "Enterprise prospects", "Engaged in advanced evaluations"],
    ["Weekly", "Customer collaboration", "Product shaped with customer feedback"],
    ["MVP", "In development", "Built on real enterprise data"],
    ["Expanding", "Commercial pipeline", "Multiple industries and use cases"],
  ];
  return (
    <Stage id="investors" label="Early traction: one active design partner, five or more enterprise prospects, weekly collaboration, an MVP in development, and an expanding pipeline. The cited customer service market exceeds 50 billion dollars.">
      <rect x="28" y="36" width="200" height="488" rx="16" fill="#0b63ff" />
      <text x="36" y="64" fill="#e7f0ff" fontSize="14" fontWeight="700">CITED MARKET</text>
      <text x="36" y="120" fill="#fff" fontSize="28" fontWeight="700">Exceeds</text>
      <text x="36" y="162" fill="#fff" fontSize="28" fontWeight="700">$50 billion</text>
      <text x="36" y="230" fill="#e7f0ff" fontSize="15">Global customer</text>
      <text x="36" y="252" fill="#e7f0ff" fontSize="15">service market</text>
      <text x="36" y="400" fill="#d6e6ff" fontSize="12">Source: Mordor</text>
      <text x="36" y="418" fill="#d6e6ff" fontSize="12">Intelligence,</text>
      <text x="36" y="436" fill="#d6e6ff" fontSize="12">outlook to 2031</text>
      {rows.map((row, index) => (
        <g key={row[0]}>
          <rect x="244" y={36 + index * 100} width="368" height="90" rx="14" fill="rgba(6,18,36,0.8)" stroke="rgba(142,191,255,0.45)" />
          <text x="260" y={70 + index * 100} fill="#8ebfff" fontSize="14" fontWeight="700">{row[0]}</text>
          <text x="372" y={66 + index * 100} fill="#fff" fontSize="15" fontWeight="700">{row[1]}</text>
          <text x="372" y={90 + index * 100} fill="#d5e4f5" fontSize="13">{row[2]}</text>
        </g>
      ))}
    </Stage>
  );
}

export function LaunchVisual() {
  const blocks = [
    { n: "01", title: "Case intelligence", lines: ["Similar cases and root causes", "Next best actions", "Fewer unnecessary escalations", "Reasoning explained"] },
    { n: "02", title: "Skills intelligence", lines: ["Demonstrated skills", "Coverage gaps and risks", "Team assignments", "Development and hiring"] },
    { n: "03", title: "Management insights", lines: ["Highest-value opportunities", "Expected impact", "Workforce planning", "Outcomes over time"] },
  ];
  return (
    <Stage id="launch" label="Release 1.0 brings together case intelligence, skills intelligence, and management insights.">
      <text x="40" y="78" fill="#fff" fontSize="22" fontWeight="700">Release 1.0</text>
      {blocks.map((block, index) => (
        <g key={block.n}>
          <rect x="40" y={100 + index * 146} width="560" height="134" rx="16" fill="rgba(6,18,36,0.8)" stroke="rgba(142,191,255,0.5)" />
          <text x="58" y={132 + index * 146} fill="#8ebfff" fontSize="13" fontWeight="700">{block.n}</text>
          <text x="58" y={162 + index * 146} fill="#fff" fontSize="20" fontWeight="700">{block.title}</text>
          {block.lines.map((line, lineIndex) => (
            <text key={line} x="300" y={128 + index * 146 + lineIndex * 22} fill="#d5e4f5" fontSize="13">{line}</text>
          ))}
        </g>
      ))}
    </Stage>
  );
}

export function RolesVisual() {
  const roles = [
    ["AI/ML", "Intelligence and reasoning behind execution decisions"],
    ["Platform", "Systems for enterprise-scale data"],
    ["Product and data", "Customer insight turned into outcomes"],
  ];
  return (
    <Stage id="roles" label="GaussIQ is not listing open roles right now. Future roles will name the team, location, responsibilities, and how to apply.">
      <text x="24" y="70" fill="#9ec4ff" fontSize="14" fontWeight="700">OPEN ROLES</text>
      <text x="24" y="120" fill="#fff" fontSize="32" fontWeight="700">No openings</text>
      <text x="24" y="162" fill="#fff" fontSize="32" fontWeight="700">listed yet</text>
      <text x="24" y="210" fill="#d5e4f5" fontSize="16">Exceptional people can still write to careers@gaussiq.com</text>
      {roles.map((role, index) => (
        <g key={role[0]}>
          <rect x={16 + index * 206} y="260" width="194" height="276" rx="16" fill="rgba(6,18,36,0.82)" stroke="rgba(142,191,255,0.5)" />
          <text x={32 + index * 206} y="310" fill="#fff" fontSize="20" fontWeight="700">{role[0]}</text>
          <foreignObject x={32 + index * 206} y="330" width="162" height="160">
            <div style={{ color: "#d5e4f5", fontSize: 15, lineHeight: 1.4 }}>{role[1]}</div>
          </foreignObject>
        </g>
      ))}
    </Stage>
  );
}
