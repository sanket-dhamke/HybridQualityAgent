const FONT = "Plus Jakarta Sans, sans-serif";

function Chrome({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <svg viewBox="0 0 720 640" preserveAspectRatio="xMidYMid slice" role="img" aria-label={title}>
      <rect width="720" height="640" fill="#e7f0f8" />
      <rect x="28" y="36" width="664" height="568" rx="18" fill="#ffffff" />
      <rect x="28" y="36" width="664" height="52" rx="18" fill="#f6f8fb" />
      <rect x="28" y="70" width="664" height="18" fill="#f6f8fb" />
      <circle cx="56" cy="62" r="6" fill="#ff5f57" />
      <circle cx="76" cy="62" r="6" fill="#febc2e" />
      <circle cx="96" cy="62" r="6" fill="#28c840" />
      <text x="360" y="67" textAnchor="middle" fontFamily={FONT} fontSize="14" fontWeight="700" fill="#5b6570">
        {title}
      </text>
      <line x1="28" y1="88" x2="692" y2="88" stroke="#e6ebf2" />
      {children}
    </svg>
  );
}

function Row({ y, label, value }: { y: number; label: string; value: string }) {
  return (
    <g>
      <rect x="196" y={y} width="468" height="64" rx="12" fill="#f4f7fb" />
      <text x="214" y={y + 26} fontFamily={FONT} fontSize="13" fontWeight="700" fill="#0a4fa8">{label}</text>
      <text x="214" y={y + 48} fontFamily={FONT} fontSize="16" fontWeight="700" fill="#181818">{value}</text>
    </g>
  );
}

export function HomeScene() {
  return (
    <Chrome title="Response plan">
      <rect x="28" y="88" width="150" height="516" fill="#f7f9fc" />
      {["Queue", "This case", "Similar work", "Knowledge"].map((item, i) => (
        <text key={item} x="48" y={140 + i * 36} fontFamily={FONT} fontSize="14" fontWeight="700" fill={i === 1 ? "#0a4fa8" : "#5b6570"}>
          {item}
        </text>
      ))}
      <text x="196" y="140" fontFamily={FONT} fontSize="22" fontWeight="700" fill="#181818">Before work begins</text>
      <text x="196" y="168" fontFamily={FONT} fontSize="14" fill="#5b6570">The path, the person, and the evidence.</text>
      <Row y={196} label="LIKELY PATH" value="A known pattern, not a fresh search" />
      <Row y={286} label="NEXT ACTION" value="Verify the last successful fix" />
      <Row y={376} label="WHO" value="Engineer or agent with the skill" />
      <text x="196" y="478" fontFamily={FONT} fontSize="13" fontWeight="700" fill="#5b6570">EVIDENCE</text>
      {["Cases", "Knowledge", "Skills", "Outcomes"].map((item, i) => (
        <g key={item}>
          <rect x={196 + i * 116} y="496" width="106" height="40" rx="20" fill="#e7f1fb" />
          <text x={249 + i * 116} y="522" textAnchor="middle" fontFamily={FONT} fontSize="14" fontWeight="700" fill="#0a4fa8">{item}</text>
        </g>
      ))}
    </Chrome>
  );
}

export function ProductScene() {
  const panels = [
    ["Response plans", "Likely cause, next actions, and the evidence."],
    ["Execution insights", "What to change first, and why it is first."],
    ["Skills intelligence", "Demonstrated skill, proficiency, and recency."],
  ];
  return (
    <Chrome title="GaussIQ">
      {panels.map(([title, text], i) => (
        <g key={title}>
          <rect x="56" y={116 + i * 150} width="608" height="132" rx="14" fill="#f4f7fb" />
          <rect x="76" y={136 + i * 150} width="8" height="92" rx="4" fill="#0a4fa8" />
          <text x="104" y={168 + i * 150} fontFamily={FONT} fontSize="20" fontWeight="700" fill="#181818">{title}</text>
          <text x="104" y={198 + i * 150} fontFamily={FONT} fontSize="15" fill="#5b6570">{text}</text>
        </g>
      ))}
    </Chrome>
  );
}

export function AboutScene() {
  return (
    <Chrome title="The execution gap">
      <rect x="56" y="120" width="292" height="300" rx="14" fill="#f4f7fb" />
      <rect x="372" y="120" width="292" height="300" rx="14" fill="#e7f1fb" />
      <text x="76" y="156" fontFamily={FONT} fontSize="16" fontWeight="700" fill="#181818">What teams already own</text>
      {["Tools", "Dashboards", "Knowledge bases", "AI"].map((item, i) => (
        <text key={item} x="76" y={196 + i * 40} fontFamily={FONT} fontSize="18" fontWeight="700" fill="#5b6570">{item}</text>
      ))}
      <text x="392" y="156" fontFamily={FONT} fontSize="16" fontWeight="700" fill="#181818">What still breaks</text>
      {["Misrouted work", "Search instead of solve", "Escalations pile up", "Inconsistent decisions"].map((item, i) => (
        <text key={item} x="392" y={196 + i * 40} fontFamily={FONT} fontSize="18" fontWeight="700" fill="#0a4fa8">{item}</text>
      ))}
      <rect x="56" y="444" width="608" height="64" rx="14" fill="#0a4fa8" />
      <text x="360" y="482" textAnchor="middle" fontFamily={FONT} fontSize="18" fontWeight="700" fill="#ffffff">GaussIQ recommends the path before work begins</text>
    </Chrome>
  );
}

export function CareersScene() {
  const cells = [
    ["Understand", "Context from the systems you run"],
    ["Reason", "The execution path for this case"],
    ["Recommend", "An explained plan and the right skill"],
    ["Learn", "Outcomes become the next decision"],
  ];
  return (
    <Chrome title="What we build">
      {cells.map(([title, text], i) => {
        const x = 56 + (i % 2) * 312;
        const y = 120 + Math.floor(i / 2) * 200;
        return (
          <g key={title}>
            <rect x={x} y={y} width="292" height="180" rx="14" fill="#f4f7fb" />
            <text x={x + 22} y={y + 64} fontFamily={FONT} fontSize="22" fontWeight="700" fill="#0a4fa8">{title}</text>
            <text x={x + 22} y={y + 104} fontFamily={FONT} fontSize="15" fill="#181818">{text}</text>
          </g>
        );
      })}
    </Chrome>
  );
}

export function ContactScene() {
  const rows = [
    ["Product and general", "hello@gaussiq.com"],
    ["Investors", "investors@gaussiq.com"],
    ["Careers", "careers@gaussiq.com"],
    ["Headquarters", "Scottsdale, Arizona"],
  ];
  return (
    <Chrome title="Talk with GaussIQ">
      {rows.map(([label, value], i) => (
        <g key={label}>
          <rect x="56" y={120 + i * 108} width="608" height="92" rx="14" fill="#f4f7fb" />
          <text x="80" y={158 + i * 108} fontFamily={FONT} fontSize="14" fontWeight="700" fill="#0a4fa8">{label}</text>
          <text x="80" y={188 + i * 108} fontFamily={FONT} fontSize="22" fontWeight="700" fill="#181818">{value}</text>
        </g>
      ))}
    </Chrome>
  );
}

export function EarlyScene() {
  const steps = [
    ["1", "Align", "Priority, baseline, and scope"],
    ["2", "Deploy", "Data, users, and boundaries"],
    ["3", "Prove", "Measure against the baseline"],
    ["4", "Expand", "More workflows and teams"],
  ];
  return (
    <Chrome title="Early adoption">
      {steps.map(([n, title, text], i) => (
        <g key={n}>
          <rect x="56" y={120 + i * 112} width="608" height="96" rx="14" fill={i % 2 ? "#e7f1fb" : "#f4f7fb"} />
          <circle cx="104" cy={168 + i * 112} r="22" fill="#0a4fa8" />
          <text x="104" y={175 + i * 112} textAnchor="middle" fontFamily={FONT} fontSize="16" fontWeight="700" fill="#fff">{n}</text>
          <text x="146" y={162 + i * 112} fontFamily={FONT} fontSize="20" fontWeight="700" fill="#181818">{title}</text>
          <text x="146" y={190 + i * 112} fontFamily={FONT} fontSize="15" fill="#5b6570">{text}</text>
        </g>
      ))}
    </Chrome>
  );
}

export function InvestorsScene() {
  const rows = [
    ["1", "Active design partner"],
    ["5+", "Enterprise prospects in evaluation"],
    ["Weekly", "Customer collaboration"],
    ["MVP", "In development on real data"],
    ["Pipeline", "Expanding across industries"],
  ];
  return (
    <Chrome title="Early traction">
      {rows.map(([mark, label], i) => (
        <g key={label}>
          <text x="64" y={150 + i * 84} fontFamily={FONT} fontSize="26" fontWeight="700" fill="#0a4fa8">{mark}</text>
          <text x="220" y={150 + i * 84} fontFamily={FONT} fontSize="20" fontWeight="700" fill="#181818">{label}</text>
          <line x1="64" y1={172 + i * 84} x2="656" y2={172 + i * 84} stroke="#e6ebf2" />
        </g>
      ))}
    </Chrome>
  );
}

export function LaunchScene() {
  const cols = [
    ["Case intelligence", "Similar cases", "and next actions"],
    ["Skills intelligence", "Coverage and", "assignment"],
    ["Management insights", "Where to act,", "and why"],
  ];
  return (
    <Chrome title="Release 1.0">
      <text x="56" y="140" fontFamily={FONT} fontSize="22" fontWeight="700" fill="#181818">Generally available</text>
      <text x="56" y="170" fontFamily={FONT} fontSize="15" fill="#5b6570">Three capabilities. The systems you already run.</text>
      {cols.map(([title, line1, line2], i) => (
        <g key={title}>
          <rect x={56 + i * 208} y="210" width="192" height="300" rx="14" fill="#f4f7fb" />
          <text x={76 + i * 208} y="258" fontFamily={FONT} fontSize="16" fontWeight="700" fill="#0a4fa8">{`0${i + 1}`}</text>
          <text x={76 + i * 208} y="300" fontFamily={FONT} fontSize="18" fontWeight="700" fill="#181818">{title.split(" ")[0]}</text>
          <text x={76 + i * 208} y="326" fontFamily={FONT} fontSize="18" fontWeight="700" fill="#181818">{title.split(" ")[1]}</text>
          <text x={76 + i * 208} y="380" fontFamily={FONT} fontSize="14" fill="#5b6570">{line1}</text>
          <text x={76 + i * 208} y="402" fontFamily={FONT} fontSize="14" fill="#5b6570">{line2}</text>
        </g>
      ))}
    </Chrome>
  );
}

export function RolesScene() {
  return (
    <Chrome title="Open roles">
      <text x="360" y="200" textAnchor="middle" fontFamily={FONT} fontSize="28" fontWeight="700" fill="#181818">No roles are listed</text>
      <text x="360" y="236" textAnchor="middle" fontFamily={FONT} fontSize="16" fill="#5b6570">Future roles will name the team, location, and how to apply.</text>
      {["AI / ML", "Platform", "Product and data"].map((item, i) => (
        <g key={item}>
          <rect x={56 + i * 208} y="290" width="192" height="160" rx="14" fill="#f4f7fb" />
          <text x={152 + i * 208} y="378" textAnchor="middle" fontFamily={FONT} fontSize="16" fontWeight="700" fill="#0a4fa8">{item}</text>
        </g>
      ))}
    </Chrome>
  );
}

export function LeadersScene() {
  const items = [
    ["Risks", "The execution risks that change the outcome"],
    ["Recommendations", "Evidence-backed, with a reason"],
    ["Impact", "What the decision changes for the business"],
  ];
  return (
    <Chrome title="For leaders">
      {items.map(([title, text], i) => (
        <g key={title}>
          <rect x="56" y={124 + i * 150} width="608" height="130" rx="14" fill="#f4f7fb" />
          <text x="80" y={176 + i * 150} fontFamily={FONT} fontSize="22" fontWeight="700" fill="#181818">{title}</text>
          <text x="80" y={210 + i * 150} fontFamily={FONT} fontSize="16" fill="#5b6570">{text}</text>
        </g>
      ))}
    </Chrome>
  );
}

export function EngineersScene() {
  const items = ["Next-best-action guidance", "The knowledge that already worked", "The skill the case actually needs"];
  return (
    <Chrome title="For engineers">
      <text x="56" y="150" fontFamily={FONT} fontSize="22" fontWeight="700" fill="#181818">Inside the workflow</text>
      {items.map((item, i) => (
        <g key={item}>
          <rect x="56" y={180 + i * 110} width="608" height="92" rx="14" fill={i === 0 ? "#e7f1fb" : "#f4f7fb"} />
          <text x="80" y={234 + i * 110} fontFamily={FONT} fontSize="20" fontWeight="700" fill="#181818">{item}</text>
        </g>
      ))}
    </Chrome>
  );
}
