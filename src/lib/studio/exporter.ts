import { ctx2d, makeCanvas } from './image';
import { createRenderer, thumbnailTime } from './renderer';
import { getFormat, type AdProject, type StudioAssets } from './types';

export interface ExportResult {
  blob: Blob;
  extension: 'mp4' | 'webm';
  width: number;
  height: number;
  /** Seconds it took to make. */
  took: number;
}

export interface ExportOptions {
  fps?: number;
  soundtrack: AudioBuffer | null;
  onProgress?: (share: number) => void;
  signal?: AbortSignal;
}

const BITRATE = 10_000_000;

function throwIfAborted(signal?: AbortSignal) {
  if (signal?.aborted) throw new DOMException('Export cancelled', 'AbortError');
}

export async function exportVideo(project: AdProject, assets: StudioAssets, o: ExportOptions): Promise<ExportResult> {
  const started = performance.now();
  const { width, height } = getFormat(project.format);
  const canvas = makeCanvas(width, height);
  const render = createRenderer(project, assets);
  const mb = await import('mediabunny');
  const canMp4 =
    typeof VideoEncoder !== 'undefined' && (await mb.canEncodeVideo('avc', { width, height, bitrate: BITRATE }));
  const out = canMp4
    ? await exportMp4(mb, canvas, render, project, o)
    : await recordRealtime(canvas, render, project, o);
  return { ...out, width, height, took: (performance.now() - started) / 1000 };
}

async function exportMp4(
  mb: typeof import('mediabunny'),
  canvas: HTMLCanvasElement,
  render: ReturnType<typeof createRenderer>,
  project: AdProject,
  o: ExportOptions
): Promise<Pick<ExportResult, 'blob' | 'extension'>> {
  const fps = o.fps ?? 30;
  const ctx = ctx2d(canvas);
  const target = new mb.BufferTarget();
  const output = new mb.Output({ format: new mb.Mp4OutputFormat({ fastStart: 'in-memory' }), target });
  const video = new mb.CanvasSource(canvas, { codec: 'avc', bitrate: BITRATE, keyFrameInterval: 2 });
  output.addVideoTrack(video, { frameRate: fps });

  let audio: InstanceType<typeof mb.AudioBufferSource> | null = null;
  if (o.soundtrack) {
    if (!(await mb.canEncodeAudio('aac'))) {
      // Firefox and Linux Chrome cannot make AAC themselves; Instagram and TikTok expect it.
      const { registerAacEncoder } = await import('@mediabunny/aac-encoder');
      registerAacEncoder();
    }
    audio = new mb.AudioBufferSource({ codec: 'aac', bitrate: 192_000 });
    output.addAudioTrack(audio);
  }

  await output.start();
  try {
    if (audio && o.soundtrack) {
      await audio.add(o.soundtrack);
      audio.close();
    }
    const frames = Math.round(project.duration * fps);
    for (let i = 0; i < frames; i++) {
      throwIfAborted(o.signal);
      render(ctx, i / fps);
      await video.add(i / fps, 1 / fps);
      if (i % 6 === 0) {
        o.onProgress?.(i / frames);
        // Let the page repaint and react to Cancel.
        await new Promise((r) => setTimeout(r, 0));
      }
    }
    video.close();
    await output.finalize();
  } catch (err) {
    await output.cancel().catch(() => {});
    throw err;
  }
  if (!target.buffer) throw new Error('The video file came out empty. Please try again.');
  o.onProgress?.(1);
  return { blob: new Blob([target.buffer], { type: 'video/mp4' }), extension: 'mp4' };
}

/** For browsers without WebCodecs H.264: plays the ad once and records it. */
async function recordRealtime(
  canvas: HTMLCanvasElement,
  render: ReturnType<typeof createRenderer>,
  project: AdProject,
  o: ExportOptions
): Promise<Pick<ExportResult, 'blob' | 'extension'>> {
  if (typeof MediaRecorder === 'undefined' || !canvas.captureStream) {
    throw new Error('This browser cannot create video files. Please use a recent Chrome, Edge, Safari or Firefox.');
  }
  const type = ['video/mp4;codecs=avc1.640028,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm'].find((t) =>
    MediaRecorder.isTypeSupported(t)
  );
  if (!type) throw new Error('This browser cannot create video files. Please use a recent Chrome, Edge, Safari or Firefox.');
  const ctx = ctx2d(canvas);
  render(ctx, 0);
  const stream = canvas.captureStream(30);
  const audioCtx = new AudioContext();
  void audioCtx.resume();
  let source: AudioBufferSourceNode | null = null;
  if (o.soundtrack) {
    const dest = audioCtx.createMediaStreamDestination();
    source = audioCtx.createBufferSource();
    source.buffer = o.soundtrack;
    source.connect(dest);
    dest.stream.getAudioTracks().forEach((t) => stream.addTrack(t));
  }
  const recorder = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: BITRATE });
  const chunks: Blob[] = [];
  recorder.ondataavailable = (e) => e.data.size && chunks.push(e.data);
  const stopped = new Promise<void>((resolve) => (recorder.onstop = () => resolve()));
  recorder.start(500);
  source?.start();
  const t0 = performance.now();
  try {
    await new Promise<void>((resolve, reject) => {
      const tick = () => {
        if (o.signal?.aborted) return reject(new DOMException('Export cancelled', 'AbortError'));
        const t = (performance.now() - t0) / 1000;
        render(ctx, t);
        o.onProgress?.(Math.min(0.99, t / project.duration));
        if (t >= project.duration) resolve();
        // Not requestAnimationFrame: that stops when the tab is hidden, and the export would never end.
        else setTimeout(tick, 1000 / 30);
      };
      tick();
    });
  } finally {
    if (recorder.state !== 'inactive') recorder.stop();
    await stopped;
    stream.getTracks().forEach((t) => t.stop());
    void audioCtx.close();
  }
  const mp4 = type.startsWith('video/mp4');
  o.onProgress?.(1);
  return { blob: new Blob(chunks, { type: type.split(';')[0] }), extension: mp4 ? 'mp4' : 'webm' };
}

export async function exportCover(project: AdProject, assets: StudioAssets): Promise<Blob> {
  const { width, height } = getFormat(project.format);
  const canvas = makeCanvas(width, height);
  createRenderer(project, assets)(ctx2d(canvas), thumbnailTime(project));
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('The cover image could not be saved.'))), 'image/jpeg', 0.93)
  );
}
