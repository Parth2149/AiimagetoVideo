'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Download } from 'lucide-react';
import { canvasBlob, saveBlob } from '@/lib/download';
import { ctx2d, makeCanvas } from '@/lib/studio/image';
import { FORMATS, type FormatSpec } from '@/lib/studio/types';
import PhotoInput, { type PickedPhoto } from './PhotoInput';

type Fit = 'blur' | 'color' | 'crop';
const FITS: { id: Fit; label: string; hint: string }[] = [
  { id: 'blur', label: 'Blurred edges', hint: 'Keeps the whole photo and fills the gaps with a soft blur of it.' },
  { id: 'color', label: 'Plain colour', hint: 'Keeps the whole photo on a colour you choose.' },
  { id: 'crop', label: 'Crop to fill', hint: 'Fills the frame. The sides or top and bottom are cut off.' },
];

function compose(photo: HTMLCanvasElement, w: number, h: number, fit: Fit, color: string): HTMLCanvasElement {
  const out = makeCanvas(w, h);
  const ctx = ctx2d(out);
  const cover = Math.max(w / photo.width, h / photo.height);
  const contain = Math.min(w / photo.width, h / photo.height);
  const place = (img: HTMLCanvasElement, scale: number) =>
    ctx.drawImage(img, (w - photo.width * scale) / 2, (h - photo.height * scale) / 2, photo.width * scale, photo.height * scale);

  // JPG has no transparency, so see-through areas get a real colour.
  ctx.fillStyle = fit === 'color' ? color : '#ffffff';
  ctx.fillRect(0, 0, w, h);
  if (fit === 'crop') {
    place(photo, cover);
    return out;
  }
  if (fit === 'blur') {
    // Shrinking and enlarging in steps blurs in every browser, including ones without canvas filters.
    let small = makeCanvas(photo.width / 2, photo.height / 2);
    ctx2d(small).drawImage(photo, 0, 0, small.width, small.height);
    while (small.width > 40 && small.height > 40) {
      const next = makeCanvas(small.width / 2, small.height / 2);
      ctx2d(next).drawImage(small, 0, 0, next.width, next.height);
      small = next;
    }
    for (let i = 0; i < 3; i++) {
      const next = makeCanvas(small.width * 2, small.height * 2);
      ctx2d(next).drawImage(small, 0, 0, next.width, next.height);
      small = next;
    }
    place(small, cover * 1.08);
    ctx.fillStyle = 'rgba(0,0,0,0.12)';
    ctx.fillRect(0, 0, w, h);
  }
  place(photo, contain);
  return out;
}

function Preview({ photo, format, fit, color }: { photo: HTMLCanvasElement; format: FormatSpec; fit: Fit; color: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const w = Math.round((format.width / format.height) * 360);
  useEffect(() => {
    const el = ref.current;
    if (el) ctx2d(el).drawImage(compose(photo, w, 360, fit, color), 0, 0);
  }, [photo, w, fit, color]);
  return <canvas ref={ref} width={w} height={360} role="img" aria-label={`Preview at ${format.id}`} className="max-h-[220px] max-w-full rounded-xl" />;
}

export default function ImageResizer() {
  const [photo, setPhoto] = useState<PickedPhoto | null>(null);
  const [fit, setFit] = useState<Fit>('blur');
  const [color, setColor] = useState('#ffffff');
  const [type, setType] = useState<'image/jpeg' | 'image/png'>('image/jpeg');
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');

  async function save(formats: FormatSpec[]) {
    if (!photo) return;
    setBusy(true);
    setNote('');
    try {
      for (const f of formats) {
        const blob = await canvasBlob(compose(photo.canvas, f.width, f.height, fit, color), type);
        saveBlob(blob, `${photo.name}-${f.width}x${f.height}.${type === 'image/png' ? 'png' : 'jpg'}`);
        // Browsers drop downloads that start at the same moment.
        await new Promise((r) => setTimeout(r, 350));
      }
      setNote(formats.length > 1 ? `Saved ${formats.length} images. If only one arrived, allow multiple downloads for this site.` : 'Saved.');
    } catch (err) {
      setNote((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <PhotoInput compact={Boolean(photo)} maxSide={4096} onPick={setPhoto} />
      {photo && (
        <>
          <fieldset className="space-y-2">
            <legend className="text-sm font-bold text-ink">How should it fit?</legend>
            <div className="flex flex-wrap items-center gap-2">
              {FITS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  aria-pressed={fit === f.id}
                  onClick={() => setFit(f.id)}
                  className={`rounded-xl border px-4 py-2.5 text-sm font-semibold ${fit === f.id ? 'border-ink bg-ink text-white' : 'border-border bg-white text-ink'}`}
                >
                  {f.label}
                </button>
              ))}
              {fit === 'color' && (
                <input type="color" aria-label="Background colour" value={color} onChange={(e) => setColor(e.target.value)} className="h-11 w-14 rounded-lg border border-border bg-white p-1" />
              )}
              <select aria-label="File type" value={type} onChange={(e) => setType(e.target.value as typeof type)} className="rounded-xl border border-border bg-white px-3 py-2.5 text-sm font-semibold sm:ml-auto">
                <option value="image/jpeg">JPG</option>
                <option value="image/png">PNG</option>
              </select>
            </div>
            <p className="text-sm text-ink-secondary">{FITS.find((f) => f.id === fit)?.hint}</p>
          </fieldset>
          <ul className="grid grid-cols-2 gap-6 lg:grid-cols-4">
            {FORMATS.map((f) => (
              <li key={f.id} className="flex flex-col justify-end gap-3">
                <Preview photo={photo.canvas} format={f} fit={fit} color={color} />
                <div className="text-sm">
                  <span className="block font-bold text-ink">
                    {f.id} · {f.width}×{f.height}
                  </span>
                  <span className="block min-h-[2.5rem] text-xs text-ink-secondary">{f.use}</span>
                </div>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => save([f])}
                  aria-label={`Download ${f.id}`}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-border bg-white px-3 py-2.5 text-sm font-semibold text-ink hover:border-ink disabled:opacity-50"
                >
                  <Download className="h-4 w-4" aria-hidden="true" /> Download
                </button>
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap items-center gap-4">
            <button type="button" disabled={busy} onClick={() => save(FORMATS)} className="btn-glossy rounded-2xl px-6 py-3.5 text-sm font-bold">
              {busy ? 'Saving…' : 'Download all four'}
            </button>
            <p role="status" className="text-sm text-ink-secondary">
              {note}
            </p>
          </div>
        </>
      )}
    </div>
  );
}
