'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Download } from 'lucide-react';
import { canvasBlob, saveBlob } from '@/lib/download';
import { ctx2d, makeCanvas } from '@/lib/studio/image';
import { FORMATS, type FormatSpec } from '@/lib/studio/types';
import PhotoInput, { usePhoto } from './PhotoInput';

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

/** All four previews use the same scale, so their sizes compare truthfully. */
const SCALE = 0.375;

function Preview({ photo, format, fit, color }: { photo: HTMLCanvasElement | null; format: FormatSpec; fit: Fit; color: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const w = Math.round(format.width * SCALE);
  const h = Math.round(format.height * SCALE);
  useEffect(() => {
    const el = ref.current;
    if (el && photo) ctx2d(el).drawImage(compose(photo, w, h, fit, color), 0, 0);
  }, [photo, w, h, fit, color]);
  return <canvas ref={ref} width={w} height={h} role="img" aria-label={`Preview at ${format.id}`} className="block w-full rounded-lg bg-[#d5e3c6] shadow-[0_14px_30px_-12px_rgba(17,20,24,0.45)] sm:rounded-xl" />;
}

export default function ImageResizer() {
  const [photo, setPhoto] = usePhoto('/salad-bowl.jpg', 4096);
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

  const own = Boolean(photo && !photo.sample);

  return (
    <div className="space-y-6">
      <PhotoInput picked={own} maxSide={4096} onPick={setPhoto} />

      <fieldset>
        <legend className="sr-only">How should the photo fit?</legend>
        <div className="flex flex-wrap items-center gap-2">
          {FITS.map((f) => (
            <button
              key={f.id}
              type="button"
              aria-pressed={fit === f.id}
              onClick={() => setFit(f.id)}
              className={`rounded-xl border px-4 py-2.5 text-sm font-semibold ${fit === f.id ? 'border-ink bg-ink text-white' : 'border-border bg-white text-ink hover:border-ink'}`}
            >
              {f.label}
            </button>
          ))}
          {fit === 'color' && (
            <input type="color" aria-label="Background colour" value={color} onChange={(e) => setColor(e.target.value)} className="h-11 w-14 rounded-lg border border-border bg-white p-1" />
          )}
          <p className="text-sm text-ink-secondary sm:ml-2">{FITS.find((f) => f.id === fit)?.hint}</p>
        </div>
      </fieldset>

      <ul className="grid grid-cols-3 items-end gap-x-3 gap-y-7 rounded-2xl bg-canvas-subtle p-3 pt-6 sm:p-8 lg:grid-cols-[108fr_108fr_108fr_192fr] lg:gap-x-7">
        {FORMATS.map((f) => (
          <li key={f.id} className={f.width > f.height ? 'col-span-3 lg:col-span-1' : ''}>
            <Preview photo={photo?.canvas ?? null} format={f} fit={fit} color={color} />
            <div className="mt-3 flex min-h-[3rem] items-start justify-between gap-2">
              <span>
                <span className="block text-base font-extrabold leading-tight text-ink sm:text-xl">{f.id}</span>
                <span className="block text-xs tabular-nums text-ink-secondary">
                  {f.width}×{f.height}
                </span>
              </span>
              {own && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => save([f])}
                  aria-label={`Download ${f.id}`}
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border bg-white text-ink hover:border-ink disabled:opacity-50"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>
          </li>
        ))}
      </ul>

      {own && (
        <div className="flex flex-wrap items-center gap-3">
          <button type="button" disabled={busy} onClick={() => save(FORMATS)} className="btn-glossy rounded-xl px-6 py-3.5 text-sm font-bold">
            {busy ? 'Saving…' : 'Download all four'}
          </button>
          <select aria-label="File type" value={type} onChange={(e) => setType(e.target.value as typeof type)} className="rounded-xl border border-border bg-white px-3 py-3 text-sm font-semibold">
            <option value="image/jpeg">JPG</option>
            <option value="image/png">PNG</option>
          </select>
          <p role="status" className="text-sm text-ink-secondary">
            {note}
          </p>
        </div>
      )}
    </div>
  );
}
