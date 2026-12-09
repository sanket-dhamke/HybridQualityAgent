/** Wide original illustrations. No metrics; labels are words already used on gaussiq.com. */

export function ApproachArt() {
  return (
    <svg viewBox="0 0 640 460" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Design partners and early customers co-creating through GaussIQ">
      <defs>
        <radialGradient id="ap-bg" cx="50%" cy="45%" r="70%">
          <stop offset="0%" stopColor="#0c3f86" />
          <stop offset="55%" stopColor="#06203f" />
          <stop offset="100%" stopColor="#04101c" />
        </radialGradient>
        <radialGradient id="ap-core" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#7ec8ff" />
          <stop offset="45%" stopColor="#1a7bff" />
          <stop offset="100%" stopColor="#06306a" />
        </radialGradient>
        <filter id="ap-glow" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="3.5" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <rect width="640" height="460" fill="url(#ap-bg)" />
      <g opacity="0.35" stroke="#7eb6ff" strokeWidth="1">
        {Array.from({ length: 8 }).map((_, i) => (
          <line key={`v${i}`} x1={80 + i * 70} y1="36" x2={80 + i * 70} y2="424" />
        ))}
        {Array.from({ length: 6 }).map((_, i) => (
          <line key={`h${i}`} x1="36" y1={50 + i * 70} x2="604" y2={50 + i * 70} />
        ))}
      </g>
      <path d="M150 230 C230 150 250 150 320 230 C390 310 410 310 490 230" fill="none" stroke="#49a2ff" strokeWidth="2" opacity="0.7" />
      <path d="M150 230 C230 310 250 310 320 230" fill="none" stroke="#9fd0ff" strokeWidth="1.5" opacity="0.8" />
      <g filter="url(#ap-glow)">
        <circle cx="320" cy="230" r="78" fill="none" stroke="#3d9dff" strokeWidth="10" opacity="0.35" />
        <circle cx="320" cy="230" r="62" fill="url(#ap-core)" />
        <circle cx="150" cy="150" r="46" fill="#08284f" stroke="#6ec2ff" strokeWidth="3" />
        <circle cx="490" cy="150" r="46" fill="#08284f" stroke="#6ec2ff" strokeWidth="3" />
        <circle cx="320" cy="360" r="40" fill="#08284f" stroke="#6ec2ff" strokeWidth="3" />
      </g>
      <g fill="none" stroke="#d7ecff" strokeWidth="2" strokeLinecap="round">
        <circle cx="150" cy="138" r="8" />
        <path d="M132 168c2-12 8-18 18-18s16 6 18 18" />
        <circle cx="490" cy="138" r="8" />
        <path d="M472 168c2-12 8-18 18-18s16 6 18 18" />
        <path d="M304 348h32M312 360h16M308 372h24" />
      </g>
      <g fill="#eaf4ff" fontFamily="DM Sans, sans-serif" fontSize="15" fontWeight="700" textAnchor="middle">
        <text x="320" y="226">GaussIQ</text>
        <text x="320" y="246" fontSize="11" fontWeight="600" fill="#c5e2ff">
          Co-create
        </text>
      </g>
      <g fill="#d6ebff" fontFamily="DM Sans, sans-serif" fontSize="13" fontWeight="650" textAnchor="middle">
        <text x="150" y="214">Design Partners</text>
        <text x="490" y="214">Early customers</text>
        <text x="320" y="418">Outcomes</text>
      </g>
    </svg>
  );
}

export function InvestorHeroArt() {
  return (
    <svg viewBox="0 0 640 820" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Signals, decisions, and outcomes connected by execution intelligence">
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
      <g opacity="0.28" stroke="#7eb6ff" strokeWidth="1">
        {Array.from({ length: 7 }).map((_, i) => (
          <line key={`v${i}`} x1={80 + i * 80} y1="28" x2={80 + i * 80} y2="792" />
        ))}
        {Array.from({ length: 9 }).map((_, i) => (
          <line key={`h${i}`} x1="28" y1={70 + i * 80} x2="612" y2={70 + i * 80} />
        ))}
      </g>
      <g fill="none" stroke="url(#inv-flow)" strokeWidth="2.4">
        <path d="M118 150 C210 150 230 360 300 410" />
        <path d="M118 410 C210 410 240 410 300 410" />
        <path d="M118 670 C210 670 230 460 300 410" />
        <path d="M340 410 C420 360 440 150 522 150" />
        <path d="M340 410 C410 410 450 410 522 410" />
        <path d="M340 410 C420 460 440 670 522 670" />
      </g>
      <g>
        <circle cx="320" cy="410" r="86" fill="#071a36" stroke="#8ec9ff" strokeWidth="3" />
        <circle cx="320" cy="410" r="60" fill="none" stroke="#3d92ff" strokeWidth="10" opacity="0.45" />
        <text x="320" y="406" fill="#f4f8ff" fontFamily="DM Sans, sans-serif" fontSize="20" fontWeight="700" textAnchor="middle">
          GaussIQ
        </text>
        <text x="320" y="430" fill="#b9d7ff" fontFamily="DM Sans, sans-serif" fontSize="13" textAnchor="middle">
          Execution
        </text>
      </g>
      {[
        [118, 150, "Cases"],
        [118, 410, "Knowledge"],
        [118, 670, "Skills"],
        [522, 150, "Decisions"],
        [522, 410, "Plans"],
        [522, 670, "Outcomes"],
      ].map(([x, y, label]) => (
        <g key={String(label)}>
          <circle cx={Number(x)} cy={Number(y)} r="36" fill="#08284f" stroke="#7ec4ff" strokeWidth="2.5" />
          <text x={Number(x)} y={Number(y) + 58} fill="#d7ebff" fontFamily="DM Sans, sans-serif" fontSize="15" fontWeight="700" textAnchor="middle">
            {label}
          </text>
        </g>
      ))}
    </svg>
  );
}
