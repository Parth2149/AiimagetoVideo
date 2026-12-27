'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Download, Film, ImageDown, Loader2, Share2, X } from 'lucide-react';
import { captions, type BriefInput } from '@/lib/studio/copywriter';
import { exportCover, exportVideo } from '@/lib/studio/exporter';
import { FORMATS, getFormat, type AdProject, type FormatId, type StudioAssets } from '@/lib/studio/types';
import { CopyButton } from './CopyButton';

interface Made {
  format: FormatId;
  url: string;
  file: File;
  took: number;
}

interface Props {
  project: AdProject;
  assets: StudioAssets | null;
  soundtrack: AudioBuffer | null;
  brief: BriefInput;
  onBusyChange: (busy: boolean) => void;
}

function saveFile(url: string, name: string) {
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

export default function ExportPanel({ project, assets, soundtrack, brief, onBusyChange }: Props) {
  const [progress, setProgress] = useState<{ format: FormatId; share: number; step: number; steps: number } | null>(null);
  const [made, setMade] = useState<Made[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [captionIndex, setCaptionIndex] = useState(0);
  const abort = useRef<AbortController | null>(null);
  const urls = useRef<string[]>([]);
  const resultRef = useRef<HTMLDivElement>(null);

  useEffect(
    () => () => {
      abort.current?.abort();
      urls.current.forEach((u) => URL.revokeObjectURL(u));
    },
    []
  );

  const base = useMemo(() => {
    const slug = (brief.product || brief.brand || 'video-ad').toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, '-').replace(/^-|-$/g, '');
    return slug.slice(0, 40) || 'video-ad';
  }, [brief.product, brief.brand]);

  const run = async (formats: FormatId[]) => {
    if (!assets) return;
    setError(null);
    urls.current.forEach((u) => URL.revokeObjectURL(u));
    urls.current = [];
    setMade([]);
    onBusyChange(true);
    const controller = new AbortController();
    abort.current = controller;
    try {
      for (let i = 0; i < formats.length; i++) {
        const format = formats[i];
        setProgress({ format, share: 0, step: i + 1, steps: formats.length });
        const r = await exportVideo({ ...project, format }, assets, {
          soundtrack,
          signal: controller.signal,
          onProgress: (share) => setProgress({ format, share, step: i + 1, steps: formats.length }),
        });
        const url = URL.createObjectURL(r.blob);
        urls.current.push(url);
        const file = new File([r.blob], `${base}-${format.replace(':', 'x')}.${r.extension}`, { type: r.blob.type });
        setMade((m) => [...m, { format, url, file, took: r.took }]);
      }
      setTimeout(() => resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 80);
    } catch (err) {
      if ((err as Error).name !== 'AbortError') {
        setError((err as Error).message || 'The video could not be made. Please try again.');
      }
    } finally {
      setProgress(null);
      onBusyChange(false);
    }
  };

  const cover = async () => {
    if (!assets) return;
    try {
      const url = URL.createObjectURL(await exportCover(project, assets));
      saveFile(url, `${base}-cover.jpg`);
      setTimeout(() => URL.revokeObjectURL(url), 10_000);
    } catch (err) {
      setError((err as Error).message);
    }
  };

  const captionList = useMemo(() => captions(brief, project.copy), [brief, project.copy]);
  const caption = captionList[captionIndex % captionList.length];
  const canShare = (f: File) => typeof navigator !== 'undefined' && Boolean(navigator.canShare?.({ files: [f] }));

  return (
    <div className="space-y-3">
      {progress ? (
        <div className="rounded-2xl border border-border bg-white p-4 space-y-3" role="status">
          <div className="flex items-center justify-between gap-3 text-sm font-semibold text-ink">
            <span className="flex items-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin" />
              Making {getFormat(progress.format).label.toLowerCase()} video
              {progress.steps > 1 && ` (${progress.step} of ${progress.steps})`}
            </span>
            <span className="font-mono text-xs">{Math.round(progress.share * 100)}%</span>
          </div>
          <div className="h-2 rounded-full bg-canvas-subtle overflow-hidden">
            <div className="h-full bg-ink transition-[width]" style={{ width: `${progress.share * 100}%` }} />
          </div>
          <div className="flex items-center justify-between gap-3">
            <p className="text-xs text-ink-secondary">Keep this tab open while it finishes.</p>
            <button type="button" onClick={() => abort.current?.abort()} className="text-xs font-semibold text-ink underline inline-flex items-center gap-1">
              <X className="w-3 h-3" /> Cancel
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-2">
          <button
            type="button"
            disabled={!assets}
            onClick={() => run([project.format])}
            className="btn-glossy w-full py-4 rounded-2xl font-bold text-base flex items-center justify-center gap-2"
          >
            <Film className="w-4 h-4" />
            {assets ? 'Make my video' : 'Add a photo to start'}
          </button>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled={!assets}
              onClick={() => run(FORMATS.map((f) => f.id))}
              className="py-2.5 rounded-xl border border-border bg-white text-xs font-semibold text-ink hover:bg-canvas-subtle disabled:opacity-50"
            >
              Make all 4 sizes
            </button>
            <button
              type="button"
              disabled={!assets}
              onClick={cover}
              className="py-2.5 rounded-xl border border-border bg-white text-xs font-semibold text-ink hover:bg-canvas-subtle disabled:opacity-50 inline-flex items-center justify-center gap-1.5"
            >
              <ImageDown className="w-3.5 h-3.5" /> Save cover image
            </button>
          </div>
        </div>
      )}

      {error && (
        <p role="alert" className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
          {error}
        </p>
      )}

      {made.length > 0 && (
        <div ref={resultRef} className="rounded-3xl border border-emerald-300 bg-white p-4 sm:p-5 space-y-4">
          <h2 className="text-base font-bold text-ink flex items-center gap-2">
            <Check className="w-4 h-4 text-emerald-600" />
            {made.length > 1 ? `${made.length} videos ready` : 'Your video is ready'}
          </h2>
          <ul className="space-y-3">
            {made.map((m) => {
              const f = getFormat(m.format);
              return (
                <li key={m.format} className="flex items-center gap-3">
                  <video src={`${m.url}#t=1.5`} aria-label={`Your ${f.id} video`} controls playsInline preload="metadata" className="w-24 max-h-32 rounded-xl bg-black object-contain shrink-0" />
                  <div className="flex-1 min-w-0 space-y-2">
                    <p className="text-xs text-ink-secondary">
                      <strong className="block text-sm text-ink">{f.label} {f.id}</strong>
                      {f.width}×{f.height}, {(m.file.size / 1048576).toFixed(1)} MB, made in {m.took.toFixed(0)}s
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <button type="button" onClick={() => saveFile(m.url, m.file.name)} className="btn-glossy px-3 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5">
                        <Download className="w-3.5 h-3.5" /> Download
                      </button>
                      {canShare(m.file) && (
                        <button
                          type="button"
                          onClick={() => navigator.share({ files: [m.file], text: caption }).catch(() => {})}
                          className="px-3 py-2 rounded-xl border border-border bg-white text-xs font-semibold inline-flex items-center gap-1.5"
                        >
                          <Share2 className="w-3.5 h-3.5" /> Share
                        </button>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
          {made.some((m) => m.file.name.endsWith('.webm')) && (
            <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-xl p-3">
              This browser can only save WebM, which some apps reject. Open Videlto in Chrome, Edge or Safari to get an MP4.
            </p>
          )}
          <div className="space-y-2 border-t border-border pt-4">
            <h3 className="text-sm font-bold text-ink">Caption to post with it</h3>
            <p className="whitespace-pre-wrap rounded-2xl bg-canvas-subtle/60 border border-border p-3 text-xs text-ink leading-relaxed">{caption}</p>
            <div className="flex gap-2">
              <CopyButton text={caption} label="Copy caption" />
              <button type="button" onClick={() => setCaptionIndex((i) => i + 1)} className="px-3 py-2 rounded-xl border border-border bg-white text-xs font-semibold">
                Another one
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
