'use client';

import React, { useEffect, useRef, useState } from 'react';
import { ImagePlus, Loader2 } from 'lucide-react';
import { loadPhoto } from '@/lib/studio/image';

export interface PickedPhoto {
  name: string;
  canvas: HTMLCanvasElement;
  /** True for the example photo shown before the visitor adds their own. */
  sample?: boolean;
}

/** The photo in use. It starts with an example, so the tool shows a real result straight away. */
export function usePhoto(sampleUrl: string, maxSide?: number) {
  const [photo, setPhoto] = useState<PickedPhoto | null>(null);
  useEffect(() => {
    let live = true;
    fetch(sampleUrl)
      .then((r) => (r.ok ? r.blob() : Promise.reject(new Error('No example photo'))))
      .then((b) => loadPhoto(b, maxSide))
      .then((canvas) => {
        if (live) setPhoto((p) => p ?? { name: 'example', canvas, sample: true });
      })
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [sampleUrl, maxSide]);
  return [photo, setPhoto] as const;
}

interface Props {
  maxSide?: number;
  /** The visitor has already added a photo. */
  picked: boolean;
  onPick: (photo: PickedPhoto) => void;
}

/** Choose, drop or paste one image. It is decoded here and never sent anywhere. */
export default function PhotoInput({ maxSide, picked, onPick }: Props) {
  const [busy, setBusy] = useState(false);
  const [over, setOver] = useState(false);
  const [error, setError] = useState('');

  async function take(file?: File | null) {
    if (!file) return;
    setError('');
    setBusy(true);
    try {
      onPick({ name: file.name.replace(/\.[^.]+$/, '') || 'image', canvas: await loadPhoto(file, maxSide) });
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  const latest = useRef(take);
  latest.current = take;
  useEffect(() => {
    const paste = (e: ClipboardEvent) => {
      const file = Array.from(e.clipboardData?.files ?? []).find((f) => f.type.startsWith('image/'));
      if (file) void latest.current(file);
    };
    window.addEventListener('paste', paste);
    return () => window.removeEventListener('paste', paste);
  }, []);

  return (
    <div>
      <label
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setOver(false);
          void take(e.dataTransfer.files[0]);
        }}
        className={`flex cursor-pointer flex-col items-center gap-x-5 gap-y-3 rounded-2xl border-2 border-dashed p-4 text-center focus-within:border-ink sm:flex-row sm:text-left ${
          over ? 'border-ink bg-canvas-subtle' : 'border-border-strong bg-canvas hover:border-ink'
        }`}
      >
        <span className="btn-glossy inline-flex w-full items-center justify-center gap-2 rounded-xl px-6 py-3.5 text-sm font-bold sm:w-auto">
          {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <ImagePlus className="h-4 w-4" aria-hidden="true" />}
          {busy ? 'Opening…' : picked ? 'Choose another photo' : 'Choose your photo'}
        </span>
        <span className="text-sm text-ink-secondary">
          Or drop or paste it here. It stays on your device.
          {!picked && <span className="block font-semibold text-ink">You are looking at an example photo.</span>}
        </span>
        <input
          type="file"
          accept="image/*"
          className="sr-only"
          onChange={(e) => {
            void take(e.target.files?.[0]);
            e.target.value = '';
          }}
        />
      </label>
      {error && (
        <p role="alert" className="mt-3 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800">
          {error}
        </p>
      )}
    </div>
  );
}
