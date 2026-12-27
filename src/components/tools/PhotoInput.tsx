'use client';

import React, { useEffect, useRef, useState } from 'react';
import { ImagePlus, Loader2 } from 'lucide-react';
import { loadPhoto } from '@/lib/studio/image';

export interface PickedPhoto {
  name: string;
  canvas: HTMLCanvasElement;
}

interface Props {
  maxSide?: number;
  compact?: boolean;
  onPick: (photo: PickedPhoto) => void;
}

/** Choose, drop or paste one image. It is decoded here and never sent anywhere. */
export default function PhotoInput({ maxSide, compact, onPick }: Props) {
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
        className={`flex cursor-pointer items-center justify-center gap-3 rounded-2xl border-2 border-dashed px-6 text-center focus-within:border-ink ${
          compact ? 'py-5' : 'min-h-[180px] flex-col py-10'
        } ${over ? 'border-ink bg-canvas-subtle' : 'border-border-strong bg-white hover:border-ink'}`}
      >
        {busy ? <Loader2 className="h-6 w-6 animate-spin" aria-hidden="true" /> : <ImagePlus className="h-6 w-6" aria-hidden="true" />}
        <span className="text-sm">
          <span className="font-bold text-ink">{busy ? 'Opening…' : compact ? 'Choose another photo' : 'Choose a photo'}</span>
          {!compact && <span className="block text-ink-secondary">or drop or paste it here. It stays on your device.</span>}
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
