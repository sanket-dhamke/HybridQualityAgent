export function Mark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <rect width="32" height="32" rx="8" fill="#e8eef8" />
      <path
        d="M16 5.5v21"
        stroke="#0f172a"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M8.5 20.5c2.4-4.2 4.2-4.2 7.5 0s5.1 4.2 7.5 0"
        fill="none"
        stroke="#2563eb"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </svg>
  )
}
