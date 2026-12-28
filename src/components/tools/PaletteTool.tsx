'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CopyButton } from '@/components/studio/CopyButton';
import { contrast, ctx2d, dominantColors, hexToRgb, rgbToHsl } from '@/lib/studio/image';
import PhotoInput, { usePhoto } from './PhotoInput';

const readable = (hex: string) => (contrast(hex, '#ffffff') >= contrast(hex, '#000000') ? '#ffffff' : '#000000');

/** Average of a small square, so one noisy pixel does not decide the colour. */
function colorAt(canvas: HTMLCanvasElement, x: number, y: number): string {
  const size = 5;
  const left = Math.max(0, Math.min(canvas.width - size, Math.round(x * canvas.width - size / 2)));
  const top = Math.max(0, Math.min(canvas.height - size, Math.round(y * canvas.height - size / 2)));
  const { data } = ctx2d(canvas).getImageData(left, top, size, size);
  const sum = [0, 0, 0];
  let n = 0;
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 128) continue;
    n++;
    for (let k = 0; k < 3; k++) sum[k] += data[i + k];
  }
  return `#${sum.map((v) => Math.round(n ? v / n : 255).toString(16).padStart(2, '0')).join('')}`;
}

export default function PaletteTool() {
  const [photo, setPhoto] = usePhoto('/masala-dosa.webp', 1000);
  const [spot, setSpot] = useState<{ x: number; y: number } | null>(null);
  const [chosen, setChosen] = useState<string | null>(null);
  const view = useRef<HTMLCanvasElement>(null);

  const colors = useMemo(() => (photo ? dominantColors(photo.canvas, 6) : []), [photo]);

  useEffect(() => {
    const el = view.current;
    if (!el || !photo) return;
    el.width = photo.canvas.width;
    el.height = photo.canvas.height;
    ctx2d(el).drawImage(photo.canvas, 0, 0);
    setSpot(null);
    setChosen(null);
  }, [photo]);

  // Start on the strongest colour, because the most common one is often a plain background.
  const strongest = useMemo(() => {
    const strength = (hex: string) => {
      const [, s, l] = rgbToHsl(...hexToRgb(hex));
      return s * (1 - Math.abs(2 * l - 1));
    };
    return colors.reduce((best, c) => (strength(c.hex) > strength(best) ? c.hex : best), colors[0]?.hex ?? '#d98a3d');
  }, [colors]);
  const color = chosen ?? strongest;
  const [r, g, b] = hexToRgb(color);
  const [h, s, l] = rgbToHsl(r, g, b);
  const text = readable(color);
  const codes = [
    { label: 'HEX', value: color.toUpperCase() },
    { label: 'RGB', value: `rgb(${r}, ${g}, ${b})` },
    { label: 'HSL', value: `hsl(${Math.round(h)}, ${Math.round(s * 100)}%, ${Math.round(l * 100)}%)` },
  ];

  const pick = (x: number, y: number) => {
    if (!photo) return;
    const at = { x: Math.max(0, Math.min(1, x)), y: Math.max(0, Math.min(1, y)) };
    setSpot(at);
    setChosen(colorAt(photo.canvas, at.x, at.y));
  };

  return (
    <div className="space-y-6">
      <PhotoInput picked={Boolean(photo && !photo.sample)} maxSide={1000} onPick={setPhoto} />

      <div className="grid gap-6 lg:grid-cols-[1.25fr_1fr]">
        <div>
          <div className="flex min-h-[220px] items-center justify-center overflow-hidden rounded-2xl bg-canvas-subtle sm:min-h-[340px]">
            <div className="relative">
              <canvas
                ref={view}
                width={900}
                height={600}
                role="img"
                tabIndex={0}
                aria-label="Your photo. Click to pick a colour, or use the arrow keys to move the picker."
                onPointerDown={(e) => {
                  const box = e.currentTarget.getBoundingClientRect();
                  pick((e.clientX - box.left) / box.width, (e.clientY - box.top) / box.height);
                }}
                onKeyDown={(e) => {
                  const step = ({ ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] } as Record<string, number[]>)[e.key];
                  if (!step) return;
                  e.preventDefault();
                  const from = spot ?? { x: 0.5, y: 0.5 };
                  pick(from.x + step[0] * 0.02, from.y + step[1] * 0.02);
                }}
                className="block max-h-[460px] max-w-full cursor-crosshair"
              />
              {spot && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute h-9 w-9 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-white shadow-[0_0_0_1.5px_rgba(0,0,0,0.6)]"
                  style={{ left: `${spot.x * 100}%`, top: `${spot.y * 100}%`, background: color }}
                />
              )}
            </div>
          </div>
          <p className="mt-2 text-sm text-ink-secondary">Click anywhere on the photo to pick that colour.</p>
        </div>

        <div className="flex flex-col overflow-hidden rounded-2xl border border-border">
          <div className="flex min-h-[170px] flex-1 flex-col justify-between gap-6 p-6" style={{ background: color, color: text }}>
            <p aria-live="polite" className="text-4xl font-extrabold tracking-tight sm:text-5xl">
              {color.toUpperCase()}
            </p>
            <p className="text-sm">
              {text === '#ffffff' ? 'White' : 'Black'} text is easiest to read here. Contrast {contrast(color, text).toFixed(1)} to 1.
            </p>
          </div>
          <dl className="divide-y divide-border bg-white px-5">
            {codes.map((c) => (
              <div key={c.label} className="flex items-center gap-4 py-2.5">
                <dt className="w-9 text-xs font-bold text-ink-secondary">{c.label}</dt>
                <dd className="flex-1 text-sm font-semibold tabular-nums text-ink">{c.value}</dd>
                <CopyButton text={c.value} />
              </div>
            ))}
          </dl>
        </div>
      </div>

      <div>
        <h2 className="text-lg font-bold text-ink">Main colours in the photo</h2>
        <ul className="mt-3 flex h-[288px] flex-col overflow-hidden rounded-2xl bg-canvas-subtle sm:h-44 sm:flex-row">
          {colors.map(({ hex, share }) => (
            <li key={hex} className="min-h-[44px] sm:min-h-0 sm:min-w-[96px]" style={{ flexGrow: Math.max(share * 100, 2), flexBasis: 0 }}>
              <button
                type="button"
                aria-pressed={color === hex}
                aria-label={`Use ${hex.toUpperCase()}, about ${Math.max(1, Math.round(share * 100))}% of the photo`}
                onClick={() => {
                  setSpot(null);
                  setChosen(hex);
                }}
                className="flex h-full w-full items-center justify-between gap-2 px-4 text-left focus-visible:outline focus-visible:outline-4 focus-visible:-outline-offset-4 sm:flex-col sm:items-start sm:justify-end sm:py-4"
                style={{ background: hex, color: readable(hex), outlineColor: readable(hex) }}
              >
                <span className={`text-sm font-bold ${color === hex ? 'underline decoration-2 underline-offset-4' : ''}`}>{hex.toUpperCase()}</span>
                <span className="text-xs tabular-nums">{Math.max(1, Math.round(share * 100))}%</span>
              </button>
            </li>
          ))}
        </ul>
        <div className="mt-4 flex flex-wrap gap-2">
          <CopyButton label="Copy all colours" text={colors.map((c) => c.hex.toUpperCase()).join(', ')} />
          <CopyButton label="Copy as CSS" text={`:root {\n${colors.map((c, i) => `  --color-${i + 1}: ${c.hex};`).join('\n')}\n}`} />
        </div>
      </div>
    </div>
  );
}
