function NodeIcon({ name }: { name: string }) {
  const stroke = {
    fill: "none",
    stroke: "#e8f4ff",
    strokeWidth: 1.7,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };
  if (name === "Cases") {
    return (
      <g {...stroke}>
        <path d="M7 4h8l4 4v13H7z" />
        <path d="M15 4v4h4M9 13h7M9 16.5h5" />
      </g>
    );
  }
  if (name === "Decisions") {
    return (
      <g {...stroke}>
        <path d="M12 3v6" />
        <path d="M12 9 5 20M12 9l7 11" />
        <circle cx="5" cy="20" r="1.4" fill="#e8f4ff" stroke="none" />
        <circle cx="19" cy="20" r="1.4" fill="#e8f4ff" stroke="none" />
      </g>
    );
  }
  if (name === "Knowledge") {
    return (
      <g {...stroke}>
        <path d="M4 6.5c2.2-1.4 4.6-1.6 8-1.6s5.8.2 8 1.6v12c-2.2-1.2-4.6-1.4-8-1.4s-5.8.2-8 1.4z" />
        <path d="M12 4.9v12.2" />
      </g>
    );
  }
  if (name === "Plans") {
    return (
      <g {...stroke}>
        <rect x="6" y="4" width="12" height="16" rx="2" />
        <path d="M9 4.5h6v3H9z" />
        <path d="M8.5 12h7M8.5 15.5h5" />
      </g>
    );
  }
  if (name === "Skills") {
    return (
      <g {...stroke}>
        <circle cx="12" cy="8" r="3" />
        <path d="M6 19.5c.6-3.4 2.8-5.2 6-5.2s5.4 1.8 6 5.2" />
      </g>
    );
  }
  return (
    <g {...stroke}>
      <path d="M4 18 9 12l3.2 3.2L19 6" />
      <path d="M14 6h5v5" />
    </g>
  );
}

const NODES = [
  [118, 150, "Cases"],
  [118, 410, "Knowledge"],
  [118, 670, "Skills"],
  [522, 150, "Decisions"],
  [522, 410, "Plans"],
  [522, 670, "Outcomes"],
] as const;

export function InvestorDiagram() {
  return (
    <svg className="investor-diagram" viewBox="0 0 640 820" role="img" aria-label="Cases, knowledge, and skills flow through GaussIQ into decisions, plans, and outcomes">
      <defs>
        <radialGradient id="inv-bg" cx="50%" cy="46%" r="72%">
          <stop offset="0%" stopColor="#0b4a98" />
          <stop offset="58%" stopColor="#06182f" />
          <stop offset="100%" stopColor="#030b16" />
        </radialGradient>
        <linearGradient id="inv-flow" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#7ec8ff" />
          <stop offset="100%" stopColor="#2f7dff" />
        </linearGradient>
      </defs>
      <rect width="640" height="820" fill="url(#inv-bg)" />
      <g fill="none" stroke="url(#inv-flow)" strokeWidth="2.4">
        <path d="M154 150 C220 150 240 360 300 410" />
        <path d="M154 410 C220 410 250 410 300 410" />
        <path d="M154 670 C220 670 240 460 300 410" />
        <path d="M340 410 C410 360 430 150 486 150" />
        <path d="M340 410 C400 410 440 410 486 410" />
        <path d="M340 410 C410 460 430 670 486 670" />
      </g>
      <g>
        <circle cx="320" cy="410" r="86" fill="#071a36" stroke="#8ec9ff" strokeWidth="3" />
        <circle cx="320" cy="410" r="60" fill="none" stroke="#3d92ff" strokeWidth="10" opacity="0.45" />
        <text x="320" y="404" fill="#f4f8ff" fontFamily="DM Sans, sans-serif" fontSize="20" fontWeight="700" textAnchor="middle">
          GaussIQ
        </text>
        <text x="320" y="428" fill="#b9d7ff" fontFamily="DM Sans, sans-serif" fontSize="13" textAnchor="middle">
          Execution
        </text>
      </g>
      {NODES.map(([x, y, label]) => (
        <g key={label}>
          <circle cx={x} cy={y} r="36" fill="#08284f" stroke="#7ec4ff" strokeWidth="2.5" />
          <g transform={`translate(${x - 12} ${y - 12})`}>
            <NodeIcon name={label} />
          </g>
          <text x={x} y={y + 58} fill="#d7ebff" fontFamily="DM Sans, sans-serif" fontSize="15" fontWeight="700" textAnchor="middle">
            {label}
          </text>
        </g>
      ))}
    </svg>
  );
}
