'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Mic, Square, Trash2 } from 'lucide-react';
import { decodeAudio } from '@/lib/studio/music';

interface Props {
  voice: AudioBuffer | null;
  maxSeconds: number;
  onChange: (voice: AudioBuffer | null) => void;
  onError: (message: string) => void;
}

export default function VoiceRecorder({ voice, maxSeconds, onChange, onError }: Props) {
  const [left, setLeft] = useState<number | null>(null);
  const recorder = useRef<MediaRecorder | null>(null);

  useEffect(() => {
    if (left === null) return;
    if (left <= 0) {
      if (recorder.current?.state === 'recording') recorder.current.stop();
      return;
    }
    const t = setTimeout(() => setLeft((s) => (s === null ? null : s - 1)), 1000);
    return () => clearTimeout(t);
  }, [left]);

  useEffect(() => () => {
    if (recorder.current?.state === 'recording') recorder.current.stop();
  }, []);

  const start = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const rec = new MediaRecorder(stream);
      const chunks: Blob[] = [];
      rec.ondataavailable = (e) => chunks.push(e.data);
      rec.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        setLeft(null);
        try {
          onChange(await decodeAudio(new Blob(chunks, { type: rec.mimeType })));
        } catch {
          onError('That recording could not be used. Please try again.');
        }
      };
      recorder.current = rec;
      rec.start();
      setLeft(Math.ceil(maxSeconds));
    } catch {
      onError('The microphone is blocked. Allow it in your browser settings, then try again.');
    }
  };

  if (left !== null) {
    return (
      <button type="button" onClick={() => recorder.current?.stop()} className="px-3 py-2 rounded-xl bg-rose-600 text-white text-xs font-semibold inline-flex items-center gap-1.5">
        <Square className="w-3 h-3 fill-current" /> Stop recording ({left}s left)
      </button>
    );
  }
  return (
    <div className="flex flex-wrap items-center gap-2">
      <button type="button" onClick={start} className="px-3 py-2 rounded-xl border border-border bg-white text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-canvas-subtle">
        <Mic className="w-3.5 h-3.5" /> {voice ? 'Record again' : 'Record a voiceover'}
      </button>
      {voice && (
        <button type="button" onClick={() => onChange(null)} className="px-3 py-2 rounded-xl border border-border bg-white text-xs font-semibold inline-flex items-center gap-1.5">
          <Trash2 className="w-3.5 h-3.5" /> Remove voice ({voice.duration.toFixed(1)}s)
        </button>
      )}
    </div>
  );
}
