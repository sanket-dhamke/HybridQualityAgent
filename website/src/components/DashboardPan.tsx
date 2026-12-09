"use client";

import { useEffect, useRef } from "react";

export function DashboardPan({
  src,
  alt,
  width,
  height,
}: {
  src: string;
  alt: string;
  width: number;
  height: number;
}) {
  const scroller = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    const copy = el.closest(".hero-grid")?.querySelector<HTMLElement>(".hero-copy");

    const fit = () => {
      const mobile = window.matchMedia("(max-width: 900px)").matches;
      if (mobile || !copy) {
        el.style.height = "";
        return;
      }
      el.style.height = `${Math.round(copy.getBoundingClientRect().height)}px`;
    };
    fit();
    const observer = new ResizeObserver(fit);
    if (copy) observer.observe(copy);
    window.addEventListener("resize", fit);

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    let dir = 1;
    let last = performance.now();
    let holdUntil = 0;
    let userUntil = 0;

    const pause = () => {
      userUntil = performance.now() + 6000;
    };
    el.addEventListener("pointerdown", pause);
    el.addEventListener("wheel", pause, { passive: true });
    el.addEventListener("touchstart", pause, { passive: true });

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      if (reduce || el.matches(":hover") || now < userUntil || now < holdUntil) {
        last = now;
        return;
      }
      const max = el.scrollWidth - el.clientWidth;
      if (max < 8) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      let next = el.scrollLeft + dir * 32 * dt;
      if (next >= max) {
        next = max;
        dir = -1;
        holdUntil = now + 1100;
      } else if (next <= 0) {
        next = 0;
        dir = 1;
        holdUntil = now + 1100;
      }
      el.scrollLeft = next;
    };
    frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("resize", fit);
      el.removeEventListener("pointerdown", pause);
      el.removeEventListener("wheel", pause);
      el.removeEventListener("touchstart", pause);
    };
  }, []);

  return (
    <div className="hero-pan" ref={scroller} tabIndex={0}>
      <img src={src} width={width} height={height} alt={alt} />
    </div>
  );
}
