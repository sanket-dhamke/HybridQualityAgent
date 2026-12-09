"use client";

import { useEffect, useRef } from "react";

export function HeroVideo() {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    video.muted = true;
    const play = () => {
      video.play().catch(() => {});
    };
    if (video.readyState >= 2) play();
    else video.addEventListener("canplay", play, { once: true });
    return () => video.removeEventListener("canplay", play);
  }, []);

  return (
    <video
      ref={ref}
      autoPlay
      muted
      loop
      playsInline
      poster="/media/video-poster.jpg"
      width={1280}
      height={720}
      aria-label="GaussIQ in motion: execution intelligence for enterprise support"
    >
      <source src="/video/GaussIQ-in-Motion.mp4" type="video/mp4" />
    </video>
  );
}
