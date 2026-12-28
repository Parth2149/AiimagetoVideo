'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Download, Film, ImageDown, Loader2, Share2, X, Upload } from 'lucide-react';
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
  /** Opens the photo picker. Used by the main button until there is a photo. */
  onAddPhoto: () => void;
}

function saveFile(url: string, name: string) {
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

export default function ExportPanel({ project, assets, soundtrack, brief, onBusyChange, onAddPhoto }: Props) {
  const [progress, setProgress] = useState<{ format: FormatId; share: number; step: number; steps: number } | null>(null);
  const [made, setMade] = useState<Made[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [captionIndex, setCaptionIndex] = useState(0);
  const abort = useRef<AbortController | null>(null);
  const urls = useRef<string[]>([]);
  const dialogRef = useRef<HTMLDialogElement>(null);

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
      dialogRef.current?.showModal();
    } catch (err) {
      if ((err as Error).name !== 'AbortError') {
        setError((err as Error).message || 'The video could not be made. Please try again.');
      }
    } finally {
      setProgress(null);
      onBusyChange(false);
    }
  };

  const saveAll = async () => {
    for (const m of made) {
      saveFile(m.url, m.file.name);
      // Browsers drop downloads that start at the same moment.
      await new Promise((r) => setTimeout(r, 400));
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
            onClick={() => (assets ? run([project.format]) : onAddPhoto())}
            className="btn-glossy w-full py-3.5 rounded-2xl font-bold text-base flex items-center justify-center gap-2"
          >
            {assets ? <Film className="w-4 h-4" /> : <Upload className="w-4 h-4" />}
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
        <button type="button" onClick={() => dialogRef.current?.showModal()} className="w-full rounded-xl border border-emerald-300 bg-emerald-50 py-2.5 text-xs font-semibold text-emerald-900">
          {made.length > 1 ? `See your ${made.length} videos` : 'See your video'}
        </button>
      )}

      <dialog
        ref={dialogRef}
        aria-labelledby="result-title"
        onClick={(e) => {
          if (e.target === e.currentTarget) e.currentTarget.close();
        }}
        onClose={(e) => e.currentTarget.querySelectorAll('video').forEach((v) => v.pause())}
        className="m-auto max-h-[92dvh] w-[calc(100vw-1.5rem)] max-w-3xl overflow-y-auto rounded-3xl bg-white p-0 text-ink shadow-floating backdrop:bg-black/60"
      >
        {made.length > 0 && (
          <div className="space-y-6 p-5 sm:p-7">
            <div className="flex items-center justify-between gap-4">
              <h2 id="result-title" className="text-xl font-extrabold tracking-tight">
                {made.length > 1 ? `Your ${made.length} videos are ready` : 'Your video is ready'}
              </h2>
              <button type="button" aria-label="Close" onClick={() => dialogRef.current?.close()} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border hover:border-ink">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className={made.length === 1 ? 'grid gap-6 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]' : 'space-y-6'}>
              <ul className={made.length === 1 ? '' : 'grid grid-cols-2 gap-4 sm:grid-cols-4'}>
                {made.map((m) => {
                  const f = getFormat(m.format);
                  return (
                    <li key={m.format} className="flex flex-col justify-end gap-3">
                      <video
                        src={`${m.url}#t=1.5`}
                        aria-label={`Your ${f.id} video`}
                        controls
                        playsInline
                        preload="metadata"
                        className={`mx-auto w-auto max-w-full rounded-xl bg-black ${made.length === 1 ? 'max-h-[46dvh] sm:max-h-[60dvh]' : 'max-h-[220px]'}`}
                      />
                      <p className="text-center text-xs text-ink-secondary">
                        <strong className="text-ink">{f.id}</strong> · {f.width}×{f.height} · {(m.file.size / 1048576).toFixed(1)} MB
                      </p>
                      <div className="flex flex-wrap justify-center gap-2">
                        <button type="button" onClick={() => saveFile(m.url, m.file.name)} className="btn-glossy inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl px-4 py-3 text-sm font-semibold">
                          <Download className="h-4 w-4" /> Download
                        </button>
                        {canShare(m.file) && (
                          <button
                            type="button"
                            onClick={() => navigator.share({ files: [m.file], text: caption }).catch(() => {})}
                            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-border bg-white px-4 py-3 text-sm font-semibold"
                          >
                            <Share2 className="h-4 w-4" /> Share
                          </button>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
              <div className="space-y-3">
                {made.length > 1 && (
                  <button type="button" onClick={saveAll} className="btn-glossy inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold">
                    <Download className="h-4 w-4" /> Download all {made.length}
                  </button>
                )}
                {made.some((m) => m.file.name.endsWith('.webm')) && (
                  <p className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
                    This browser can only save WebM, which some apps reject. Open Videlto in Chrome, Edge or Safari to get an MP4.
                  </p>
                )}
                <h3 className="text-sm font-bold">Caption to post with it</h3>
                <p className="whitespace-pre-wrap break-words rounded-2xl border border-border bg-canvas-subtle/60 p-4 text-sm leading-relaxed">{caption}</p>
                <div className="flex flex-wrap gap-2">
                  <CopyButton text={caption} label="Copy caption" />
                  <button type="button" onClick={() => setCaptionIndex((i) => i + 1)} className="rounded-xl border border-border bg-white px-3 py-2 text-xs font-semibold">
                    Another caption
                  </button>
                  <button type="button" onClick={cover} className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-white px-3 py-2 text-xs font-semibold">
                    <ImageDown className="h-3.5 w-3.5" /> Cover image
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </dialog>
    </div>
  );
}
