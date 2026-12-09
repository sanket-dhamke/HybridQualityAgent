"use client";

import { useEffect, useRef, useState } from "react";

export function HeroVideo() {
  const ref = useRef<HTMLVideoElement>(null);
  const [muted, setMuted] = useState(true);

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

  function toggleSound() {
    const video = ref.current;
    if (!video) return;
    const nextMuted = !video.muted;
    video.muted = nextMuted;
    if (!nextMuted) {
      video.volume = 1;
      video.play().catch(() => {});
    }
    setMuted(nextMuted);
  }

  return (
    <div className="hero-video">
      <video
        ref={ref}
        autoPlay
        muted={muted}
        loop
        playsInline
        poster="/media/video-poster.jpg"
        width={1280}
        height={720}
        aria-label="GaussIQ in motion: execution intelligence for enterprise support"
      >
        <source src="/video/GaussIQ-in-Motion.mp4" type="video/mp4" />
      </video>
      <button type="button" className="hero-sound" onClick={toggleSound} aria-pressed={!muted}>
        {muted ? "Unmute" : "Mute"}
      </button>
    </div>
  );
}
