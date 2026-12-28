import type { Callout, LoadedPhoto, Palette, ThemeId } from './types';

const MAX_SIDE = 1920;

export function makeCanvas(w: number, h: number): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w));
  c.height = Math.max(1, Math.round(h));
  return c;
}

export function ctx2d(c: HTMLCanvasElement, readback = false): CanvasRenderingContext2D {
  const ctx = c.getContext('2d', readback ? { willReadFrequently: true } : undefined);
  if (!ctx) throw new Error('Your browser could not create a drawing surface. Close some tabs and try again.');
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  return ctx;
}

/** Decodes a photo (EXIF rotation applied) and caps its size so phones do not run out of memory. */
export async function loadPhoto(file: Blob, maxSide = MAX_SIDE): Promise<HTMLCanvasElement> {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.decoding = 'async';
    img.src = url;
    try {
      await img.decode();
    } catch {
      throw new Error('This image could not be opened. Try saving it as JPG or PNG first.');
    }
    const scale = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight));
    const c = makeCanvas(img.naturalWidth * scale, img.naturalHeight * scale);
    ctx2d(c).drawImage(img, 0, 0, c.width, c.height);
    return c;
  } finally {
    URL.revokeObjectURL(url);
  }
}

function sample(source: HTMLCanvasElement, side: number) {
  const scale = Math.min(1, side / Math.max(source.width, source.height));
  const c = makeCanvas(source.width * scale, source.height * scale);
  const ctx = ctx2d(c, true);
  ctx.drawImage(source, 0, 0, c.width, c.height);
  return { data: ctx.getImageData(0, 0, c.width, c.height).data, w: c.width, h: c.height };
}

/* ------------------------------------------------------------------ colour */

export function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  const d = max - min;
  if (d === 0) return [0, 0, l];
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h: number;
  if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
  else if (max === g) h = (b - r) / d + 2;
  else h = (r - g) / d + 4;
  return [h * 60, s, l];
}

export function hslToHex(h: number, s: number, l: number): string {
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    const v = l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
    return Math.round(v * 255)
      .toString(16)
      .padStart(2, '0');
  };
  return `#${f(0)}${f(8)}${f(4)}`;
}

export function hexToRgb(hex: string): [number, number, number] {
  const v = parseInt(hex.slice(1), 16);
  return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
}

export function rgba(hex: string, alpha: number): string {
  const [r, g, b] = hexToRgb(hex);
  return `rgba(${r},${g},${b},${alpha})`;
}

export function luminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** Main colours of a photo, most used first. */
export function dominantColors(source: HTMLCanvasElement, count = 6): { hex: string; share: number }[] {
  const { data } = sample(source, 96);
  const buckets = new Map<number, { n: number; r: number; g: number; b: number }>();
  let total = 0;
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 128) continue;
    const key = ((data[i] >> 5) << 6) | ((data[i + 1] >> 5) << 3) | (data[i + 2] >> 5);
    const e = buckets.get(key) ?? { n: 0, r: 0, g: 0, b: 0 };
    e.n++;
    e.r += data[i];
    e.g += data[i + 1];
    e.b += data[i + 2];
    buckets.set(key, e);
    total++;
  }
  const groups: { r: number; g: number; b: number; n: number }[] = [];
  const chroma = (p: { r: number; g: number; b: number }) => (Math.max(p.r, p.g, p.b) - Math.min(p.r, p.g, p.b)) / 255;
  for (const e of Array.from(buckets.values()).sort((a, b) => b.n - a.n)) {
    const c = { r: e.r / e.n, g: e.g / e.n, b: e.b / e.n, n: e.n };
    // Greys only differ in brightness, so they need to be further apart to count as two colours.
    const near = groups.find((p) => Math.hypot(p.r - c.r, p.g - c.g, p.b - c.b) < (Math.max(chroma(p), chroma(c)) < 0.12 ? 95 : 52));
    if (near) near.n += c.n;
    else groups.push(c);
  }
  // A small area of strong colour matters more to the eye than another shade of grey.
  const weight = (p: (typeof groups)[number]) => Math.sqrt(p.n) * (0.3 + chroma(p));
  const left = groups.filter((p) => p.n >= total * 0.006);
  const picked: typeof groups = [];
  while (left.length && picked.length < count) {
    // Prefer colours unlike the ones already chosen, so the palette is not six shades of one thing.
    const score = left.map((c) => weight(c) * Math.min(1, ...picked.map((p) => (Math.hypot(p.r - c.r, p.g - c.g, p.b - c.b) / 150) ** 1.5)));
    picked.push(...left.splice(score.indexOf(Math.max(...score)), 1));
  }
  const hex = (v: number) => Math.round(v).toString(16).padStart(2, '0');
  return picked
    .sort((a, b) => b.n - a.n)
    .map((p) => ({ hex: `#${hex(p.r)}${hex(p.g)}${hex(p.b)}`, share: p.n / Math.max(1, total) }));
}

/** The most characteristic saturated colour in the photo, or null for greyscale shots. */
export function signatureHue(source: HTMLCanvasElement): { h: number; s: number } | null {
  const { data } = sample(source, 96);
  const bins = Array.from({ length: 24 }, () => ({ w: 0, s: 0, x: 0, y: 0 }));
  let total = 0;
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 128) continue;
    total++;
    const [h, s, l] = rgbToHsl(data[i], data[i + 1], data[i + 2]);
    if (s < 0.25 || l < 0.15 || l > 0.9) continue;
    const w = s * s * (1 - Math.abs(l - 0.5));
    const bin = bins[Math.floor(h / 15) % 24];
    bin.w += w;
    bin.s += s * w;
    bin.x += Math.cos((h * Math.PI) / 180) * w;
    bin.y += Math.sin((h * Math.PI) / 180) * w;
  }
  const best = bins.reduce((a, b) => (b.w > a.w ? b : a));
  if (best.w < total * 0.006) return null;
  return { h: ((Math.atan2(best.y, best.x) * 180) / Math.PI + 360) % 360, s: best.s / best.w };
}

export function paletteFromAccent(accent: string, theme: ThemeId): Palette {
  const [h, s] = rgbToHsl(...hexToRgb(accent));
  const tint = Math.min(s, 0.45);
  const onAccent = contrast(accent, '#ffffff') >= contrast(accent, '#14110f') ? '#ffffff' : '#14110f';
  if (theme === 'light') {
    return {
      bg: hslToHex(h, tint * 0.5, 0.955),
      glow: hslToHex(h, tint, 0.86),
      accent,
      onAccent,
      text: hslToHex(h, tint * 0.6, 0.1),
      muted: hslToHex(h, tint * 0.3, 0.34),
      card: '#ffffff',
      cardText: hslToHex(h, tint * 0.6, 0.1),
    };
  }
  return {
    bg: hslToHex(h, tint, 0.07),
    glow: hslToHex(h, tint, 0.2),
    accent,
    onAccent,
    text: '#ffffff',
    muted: hslToHex(h, tint * 0.35, 0.8),
    card: '#fffdf9',
    cardText: '#17130f',
  };
}

export function autoPalette(source: HTMLCanvasElement, theme: ThemeId): Palette {
  const sig = signatureHue(source) ?? { h: 38, s: 0.6 };
  const s = Math.max(0.55, Math.min(0.9, sig.s));
  // Move lightness until the accent is readable on the background of the chosen theme.
  const target = theme === 'light' ? '#f5f2ee' : '#14110f';
  let l = theme === 'light' ? 0.5 : 0.56;
  let accent = hslToHex(sig.h, s, l);
  for (let i = 0; i < 12 && contrast(accent, target) < 4.6; i++) {
    l += theme === 'light' ? -0.03 : 0.03;
    accent = hslToHex(sig.h, s, l);
  }
  return paletteFromAccent(accent, theme);
}

/* ------------------------------------------------------- plain backdrops */

/** Checks whether the photo has an even studio backdrop we can remove cleanly. */
export function backdropColor(source: HTMLCanvasElement): [number, number, number] | null {
  const { data, w, h } = sample(source, 200);
  const px: number[][] = [];
  const push = (x: number, y: number) => {
    const i = (y * w + x) * 4;
    if (data[i + 3] > 200) px.push([data[i], data[i + 1], data[i + 2]]);
  };
  for (let x = 0; x < w; x++) {
    push(x, 0);
    push(x, h - 1);
  }
  for (let y = 0; y < h; y++) {
    push(0, y);
    push(w - 1, y);
  }
  if (px.length < (w + h) * 1.2) return null;
  const mid = (k: number) => px.map((p) => p[k]).sort((a, b) => a - b)[px.length >> 1];
  const bg: [number, number, number] = [mid(0), mid(1), mid(2)];
  const close = px.filter((p) => Math.hypot(p[0] - bg[0], p[1] - bg[1], p[2] - bg[2]) < 34).length;
  return close / px.length > 0.9 ? bg : null;
}

/**
 * Removes an even backdrop by flooding in from the edges, so areas of the same
 * colour inside the product are kept. Returns null when it would eat the product.
 */
export function removeBackdrop(source: HTMLCanvasElement): HTMLCanvasElement | null {
  const bg = backdropColor(source);
  if (!bg) return null;
  const scale = Math.min(1, 1400 / Math.max(source.width, source.height));
  const c = makeCanvas(source.width * scale, source.height * scale);
  const ctx = ctx2d(c, true);
  ctx.drawImage(source, 0, 0, c.width, c.height);
  const { width: w, height: h } = c;
  const image = ctx.getImageData(0, 0, w, h);
  const d = image.data;
  const hard = 30;
  const soft = 62;
  const dist = (p: number) => {
    const i = p * 4;
    return Math.hypot(d[i] - bg[0], d[i + 1] - bg[1], d[i + 2] - bg[2]);
  };
  const seen = new Uint8Array(w * h);
  const stack = new Int32Array(w * h);
  let top = 0;
  const visit = (p: number) => {
    if (seen[p]) return;
    const v = dist(p);
    if (v < hard) {
      seen[p] = 1;
      stack[top++] = p;
    } else if (v < soft) {
      // Edge pixel: keep it, partly transparent, and do not spread any further.
      seen[p] = 2;
      d[p * 4 + 3] = Math.round((255 * (v - hard)) / (soft - hard));
    }
  };
  for (let x = 0; x < w; x++) {
    visit(x);
    visit((h - 1) * w + x);
  }
  for (let y = 0; y < h; y++) {
    visit(y * w);
    visit(y * w + w - 1);
  }
  let removed = 0;
  while (top > 0) {
    const p = stack[--top];
    d[p * 4 + 3] = 0;
    removed++;
    const x = p % w;
    if (x > 0) visit(p - 1);
    if (x < w - 1) visit(p + 1);
    if (p >= w) visit(p - w);
    if (p < w * (h - 1)) visit(p + w);
  }
  const share = removed / (w * h);
  if (share < 0.08 || share > 0.96) return null;
  ctx.putImageData(image, 0, 0);

  let x0 = w;
  let y0 = h;
  let x1 = 0;
  let y1 = 0;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (d[(y * w + x) * 4 + 3] > 40) {
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
    }
  }
  if (x1 - x0 < 20 || y1 - y0 < 20) return null;
  const out = makeCanvas(x1 - x0 + 1, y1 - y0 + 1);
  ctx2d(out).drawImage(c, -x0, -y0);
  return out;
}

/* ------------------------------------------------------------ focus points */

/**
 * Picks four well spread, detailed spots on the product for callout pins.
 * It is a starting guess based on local contrast; people can drag the pins.
 */
export function suggestPins(photo: LoadedPhoto): { x: number; y: number }[] {
  const { data, w, h } = sample(photo.canvas, 120);
  const grey = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) {
    const a = data[i * 4 + 3] / 255;
    grey[i] = (0.3 * data[i * 4] + 0.59 * data[i * 4 + 1] + 0.11 * data[i * 4 + 2]) * a;
  }
  const n = 14;
  const cells: { x: number; y: number; v: number }[] = [];
  for (let gy = 1; gy < n - 1; gy++) {
    for (let gx = 1; gx < n - 1; gx++) {
      let v = 0;
      let count = 0;
      let opaque = 0;
      for (let y = Math.floor((gy * h) / n); y < Math.floor(((gy + 1) * h) / n) - 1; y++) {
        for (let x = Math.floor((gx * w) / n); x < Math.floor(((gx + 1) * w) / n) - 1; x++) {
          const p = y * w + x;
          v += Math.abs(grey[p] - grey[p + 1]) + Math.abs(grey[p] - grey[p + w]);
          opaque += data[p * 4 + 3] > 200 ? 1 : 0;
          count++;
        }
      }
      if (!count || opaque / count < 0.8) continue;
      const cx = (gx + 0.5) / n;
      const cy = (gy + 0.5) / n;
      const centre = 1 - 0.9 * Math.min(1, Math.hypot(cx - 0.5, cy - 0.5) / 0.6);
      cells.push({ x: cx, y: cy, v: (v / count) * centre });
    }
  }
  const quads: [number, number][] = [
    [0.33, 0.35],
    [0.67, 0.35],
    [0.33, 0.65],
    [0.67, 0.65],
  ];
  const chosen: { x: number; y: number }[] = [];
  for (const [qx, qy] of quads) {
    const best = cells
      .filter(
        (c) =>
          c.x < 0.5 === qx < 0.5 &&
          c.y < 0.5 === qy < 0.5 &&
          chosen.every((p) => Math.hypot(p.x - c.x, p.y - c.y) > 0.2)
      )
      .sort((a, b) => b.v - a.v)[0];
    chosen.push(best ? { x: best.x, y: best.y } : { x: qx, y: qy });
  }
  return chosen;
}

export function applyPins(callouts: Callout[], pins: { x: number; y: number }[]): Callout[] {
  return callouts.map((c, i) => ({ ...c, ...(pins[i] ?? {}) }));
}
