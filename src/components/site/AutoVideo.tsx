'use client';

import React, { useEffect, useRef } from 'react';

interface Props {
  src: string;
  poster: string;
  label: string;
  className?: string;
}

/** Plays muted while on screen, downloads nothing before that, and stays still for reduced-motion users. */
export default function AutoVideo({ src, poster, label, className = '' }: Props) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    video.muted = true;
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) video.play().catch(() => {});
        else video.pause();
      },
      { threshold: 0.4 }
    );
    seen.observe(video);
    return () => seen.disconnect();
  }, [src]);

  return <video ref={ref} src={src} poster={poster} aria-label={label} className={className} preload="none" controls playsInline loop muted />;
}
