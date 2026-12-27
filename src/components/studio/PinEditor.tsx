'use client';

import React, { useEffect, useRef } from 'react';
import { ctx2d } from '@/lib/studio/image';
import type { LoadedPhoto } from '@/lib/studio/types';

interface Pin {
  x: number;
  y: number;
}

interface Props {
  photo: LoadedPhoto;
  pins: Pin[];
  labels: string[];
  onMove: (index: number, pin: Pin) => void;
}

const clamp = (v: number) => Math.min(0.97, Math.max(0.03, v));

export default function PinEditor({ photo, pins, labels, onMove }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const scale = Math.min(1, 640 / Math.max(photo.canvas.width, photo.canvas.height));
  const w = Math.round(photo.canvas.width * scale);
  const h = Math.round(photo.canvas.height * scale);

  useEffect(() => {
    const c = canvasRef.current;
    if (!c) return;
    const ctx = ctx2d(c);
    ctx.clearRect(0, 0, w, h);
    ctx.drawImage(photo.canvas, 0, 0, w, h);
  }, [photo, w, h]);

  const place = (index: number, e: React.PointerEvent) => {
    const r = boxRef.current?.getBoundingClientRect();
    if (!r) return;
    onMove(index, { x: clamp((e.clientX - r.left) / r.width), y: clamp((e.clientY - r.top) / r.height) });
  };

  return (
    <div className="flex justify-center rounded-2xl bg-canvas-subtle/60 border border-border p-3">
      <div ref={boxRef} className="relative touch-none">
        <canvas ref={canvasRef} width={w} height={h} className="block max-w-full max-h-[320px] w-auto h-auto rounded-xl" />
        {labels.map((label, i) => (
          <button
            key={i}
            type="button"
            aria-label={`Pin ${i + 1}, ${label}. Drag it, or use the arrow keys.`}
            title={label}
            onPointerDown={(e) => e.currentTarget.setPointerCapture(e.pointerId)}
            onPointerMove={(e) => e.currentTarget.hasPointerCapture(e.pointerId) && place(i, e)}
            onKeyDown={(e) => {
              const step = { ArrowLeft: [-0.02, 0], ArrowRight: [0.02, 0], ArrowUp: [0, -0.02], ArrowDown: [0, 0.02] }[e.key];
              if (!step) return;
              e.preventDefault();
              onMove(i, { x: clamp(pins[i].x + step[0]), y: clamp(pins[i].y + step[1]) });
            }}
            style={{ left: `${pins[i].x * 100}%`, top: `${pins[i].y * 100}%` }}
            className="absolute -translate-x-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-ink text-white text-sm font-bold border-[3px] border-white shadow-lg cursor-grab active:cursor-grabbing"
          >
            {i + 1}
          </button>
        ))}
      </div>
    </div>
  );
}
