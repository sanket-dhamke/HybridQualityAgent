"use client";

import { useEffect, useRef, type ReactNode } from "react";

export function HeroSplit({ copy, scene }: { copy: ReactNode; scene: ReactNode }) {
  const copyRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const copyEl = copyRef.current;
    const sceneEl = sceneRef.current;
    if (!copyEl || !sceneEl) return;
    const apply = () => {
      if (!window.matchMedia("(min-width: 981px)").matches) {
        sceneEl.style.height = "";
        return;
      }
      sceneEl.style.height = `${Math.round(copyEl.getBoundingClientRect().height)}px`;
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
    <div className="hero-split">
      <div className="hero-copy" ref={copyRef}>{copy}</div>
      <div className="hero-scene" ref={sceneRef}>{scene}</div>
    </div>
  );
}
