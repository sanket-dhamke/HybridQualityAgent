const RANGES = [
  { label: "Lower support costs", detail: "from better execution decisions", low: 10, high: 20 },
  { label: "Recovered engineer capacity", detail: "more time for critical work", low: 10, high: 15 },
  { label: "Faster resolution", detail: "through optimal execution", low: 5, high: 10 },
  { label: "Fewer unnecessary escalations", detail: "less friction, lower operational cost, better customer experience", low: 10, high: 20 },
];

const MAX = 25;

export function RangeChart({ note }: { note: string }) {
  return (
    <figure className="range">
      {RANGES.map((item) => (
        <div className="range-row" key={item.label}>
          <div className="range-label">
            <strong>{item.low}–{item.high}%</strong>
            <span>{item.label}. {item.detail}</span>
          </div>
          <div>
            <div className="track" aria-hidden="true">
              <div
                className="span"
                style={{ left: `${(item.low / MAX) * 100}%`, width: `${((item.high - item.low) / MAX) * 100}%` }}
              />
            </div>
            <div className="axis" aria-hidden="true">
              <span>0%</span>
              <span>25%</span>
            </div>
          </div>
        </div>
      ))}
      <figcaption className="footnote">{note}</figcaption>
    </figure>
  );
}
