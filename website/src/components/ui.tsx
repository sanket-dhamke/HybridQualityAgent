export function DarkIcon({
  src,
  alt = "",
  size = "md",
}: {
  src: string;
  alt?: string;
  size?: "sm" | "md";
}) {
  return (
    <span className={size === "sm" ? "icon-tile sm" : "icon-tile"}>
      <img src={src} alt={alt} />
    </span>
  );
}

export function Checks({ items }: { items: string[] }) {
  return (
    <ul className="checks">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}

export function Arrow() {
  return <span aria-hidden="true">→</span>;
}
