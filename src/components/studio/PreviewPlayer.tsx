'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Pause, Play, ShieldCheck, Volume2, VolumeX } from 'lucide-react';
import { ctx2d } from '@/lib/studio/image';
import { createRenderer, drawSafeZones } from '@/lib/studio/renderer';
import { getFormat, type AdProject, type StudioAssets } from '@/lib/studio/types';

interface Props {
  project: AdProject;
  assets: StudioAssets;
  soundtrack: AudioBuffer | null;
  /** Stops playback while an export is using the processor. */
  paused?: boolean;
}

export default function PreviewPlayer({ project, assets, soundtrack, paused = false }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const barRef = useRef<HTMLInputElement>(null);
  const clockRef = useRef<HTMLSpanElement>(null);
  const time = useRef(0);
  const audioCtx = useRef<AudioContext | null>(null);
  const [playing, setPlaying] = useState(true);
  const [sound, setSound] = useState(false);
  const [safe, setSafe] = useState(false);
  const [seekCount, setSeekCount] = useState(0);
  const format = getFormat(project.format);
  const render = useMemo(() => createRenderer(project, assets), [project, assets]);
  const running = playing && !paused;

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) setPlaying(false);
    return () => void audioCtx.current?.close();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = ctx2d(canvas);
    let raf = 0;
    let last = performance.now();
    let source: AudioBufferSourceNode | null = null;
    const startSound = () => {
      source?.stop();
      source = null;
      const ac = audioCtx.current;
      if (!running || !sound || !soundtrack || !ac || time.current >= soundtrack.duration) return;
      source = ac.createBufferSource();
      source.buffer = soundtrack;
      source.connect(ac.destination);
      source.start(0, time.current);
    };
    const paint = () => {
      render(ctx, time.current);
      if (safe) drawSafeZones(ctx, project);
      if (barRef.current) barRef.current.value = String(time.current);
      if (clockRef.current) clockRef.current.textContent = `${time.current.toFixed(1)}s / ${project.duration}s`;
    };
    const tick = (now: number) => {
      time.current += Math.min(0.1, (now - last) / 1000);
      last = now;
      if (time.current >= project.duration) {
        time.current = 0;
        startSound();
      }
      paint();
      raf = requestAnimationFrame(tick);
    };
    if (time.current > project.duration) time.current = 0;
    paint();
    startSound();
    if (running) raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      source?.stop();
    };
  }, [render, running, sound, soundtrack, safe, project, seekCount]);

  const toggleSound = () => {
    if (!audioCtx.current) audioCtx.current = new AudioContext();
    void audioCtx.current.resume();
    setSound((s) => !s);
  };

  return (
    <div className="space-y-3">
      <div className="flex justify-center rounded-3xl bg-canvas-subtle/60 border border-border/80 p-3 sm:p-4">
        <canvas
          ref={canvasRef}
          width={format.width}
          height={format.height}
          role="img"
          aria-label={`Preview of your ${format.label.toLowerCase()} video ad: ${project.copy.hook} ${project.copy.hookAccent}`}
          className="block rounded-2xl shadow-floating bg-stone-900 max-w-full max-h-[56vh] lg:max-h-[calc(100vh-520px)] lg:min-h-[240px] w-auto h-auto"
          style={{ aspectRatio: `${format.width} / ${format.height}` }}
        />
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setPlaying((p) => !p)}
          aria-label={playing ? 'Pause preview' : 'Play preview'}
          className="w-10 h-10 shrink-0 rounded-xl bg-ink text-white flex items-center justify-center"
        >
          {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-current" />}
        </button>
        <input
          ref={barRef}
          type="range"
          min={0}
          max={project.duration}
          step={0.05}
          defaultValue={0}
          aria-label="Preview position"
          onChange={(e) => {
            time.current = Number(e.target.value);
            setSeekCount((n) => n + 1);
          }}
          className="flex-1 min-w-0 accent-ink"
        />
        <span ref={clockRef} className="text-[11px] font-mono text-ink-muted w-[74px] text-right shrink-0" />
        <button
          type="button"
          onClick={toggleSound}
          disabled={!soundtrack}
          aria-pressed={sound}
          aria-label={sound ? 'Mute preview' : 'Turn preview sound on'}
          title={soundtrack ? (sound ? 'Mute' : 'Sound on') : 'No soundtrack selected'}
          className="w-10 h-10 shrink-0 rounded-xl border border-border bg-white text-ink flex items-center justify-center disabled:opacity-40"
        >
          {sound && soundtrack ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
        </button>
        <button
          type="button"
          onClick={() => setSafe((s) => !s)}
          aria-pressed={safe}
          aria-label="Show app safe zones"
          title="Show the areas app buttons cover"
          className={`w-10 h-10 shrink-0 rounded-xl border flex items-center justify-center ${
            safe ? 'border-rose-400 bg-rose-50 text-rose-700' : 'border-border bg-white text-ink'
          }`}
        >
          <ShieldCheck className="w-4 h-4" />
        </button>
      </div>
      {safe && (
        <p className="text-xs text-ink-secondary">
          Pink areas can get covered by app buttons and captions. Your text stays inside the dashed line. This guide is not in the exported video.
        </p>
      )}
    </div>
  );
}
