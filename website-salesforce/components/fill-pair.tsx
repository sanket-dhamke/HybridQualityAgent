"use client";

import { useEffect, useRef, type ReactNode } from "react";

export function FillPair({
  copy,
  visual,
}: {
  copy: ReactNode;
  visual: ReactNode;
}) {
  const copyRef = useRef<HTMLDivElement>(null);
  const visualRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const copyEl = copyRef.current;
    const visualEl = visualRef.current;
    if (!copyEl || !visualEl) return;

    const apply = () => {
      const desktop = window.matchMedia("(min-width: 981px)").matches;
      if (!desktop) {
        visualEl.style.height = "";
        return;
      }
      const height = copyEl.getBoundingClientRect().height;
      visualEl.style.height = `${Math.round(height)}px`;
    };

    apply();
    const observer = new ResizeObserver(apply);
    observer.observe(copyEl);
    window.addEventListener("resize", apply);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", apply);
    };
  }, []);

  return (
    <div className="fill-pair">
      <div className="fill-copy" ref={copyRef}>
        {copy}
      </div>
      <div className="media-fill" ref={visualRef}>
        {visual}
      </div>
    </div>
  );
}
