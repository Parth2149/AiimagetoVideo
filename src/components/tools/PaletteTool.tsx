'use client';

import React, { useMemo, useState } from 'react';
import { CopyButton } from '@/components/studio/CopyButton';
import { contrast, dominantColors, hexToRgb } from '@/lib/studio/image';
import PhotoInput, { type PickedPhoto } from './PhotoInput';

export default function PaletteTool() {
  const [photo, setPhoto] = useState<PickedPhoto | null>(null);
  const colors = useMemo(() => (photo ? dominantColors(photo.canvas, 6) : []), [photo]);
  const preview = useMemo(() => photo?.canvas.toDataURL('image/jpeg', 0.8), [photo]);

  return (
    <div className="space-y-6">
      <PhotoInput compact={Boolean(photo)} maxSide={1000} onPick={setPhoto} />
      {photo && (
        <div className="grid items-start gap-6 md:grid-cols-[1fr_1.4fr]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={preview} alt="Your photo" className="max-h-[420px] w-full rounded-2xl bg-white object-contain" />
          <div className="space-y-4">
            <ul className="space-y-2">
              {colors.map(({ hex, share }) => {
                const white = contrast(hex, '#ffffff');
                const black = contrast(hex, '#000000');
                const text = white >= black ? '#ffffff' : '#000000';
                return (
                  <li key={hex} className="flex items-center gap-3">
                    <span className="flex h-14 flex-1 items-center justify-between rounded-xl border border-black/10 px-4 text-sm font-bold" style={{ background: hex, color: text }}>
                      <span>{hex.toUpperCase()}</span>
                      <span className="text-xs font-medium">rgb({hexToRgb(hex).join(', ')})</span>
                    </span>
                    <span className="w-10 text-right text-xs tabular-nums text-ink-secondary">{Math.max(1, Math.round(share * 100))}%</span>
                    <CopyButton text={hex.toUpperCase()} />
                  </li>
                );
              })}
            </ul>
            <p className="text-sm leading-relaxed text-ink-secondary">
              The label on each colour is black or white, whichever is easier to read on it. The percentage is roughly how much of the photo is near that colour.
            </p>
            <div className="flex flex-wrap gap-2">
              <CopyButton label="Copy all" text={colors.map((c) => c.hex.toUpperCase()).join(', ')} />
              <CopyButton label="Copy as CSS" text={`:root {\n${colors.map((c, i) => `  --color-${i + 1}: ${c.hex};`).join('\n')}\n}`} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
