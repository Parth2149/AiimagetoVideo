import { ctx2d, luminance, makeCanvas, rgba } from './image';
import {
  getFormat,
  safeArea,
  type AdProject,
  type Callout,
  type LoadedPhoto,
  type StudioAssets,
} from './types';

/**
 * Draws any moment of an ad onto a canvas. The preview and the exporter both use
 * this, so what people see while editing is exactly what ends up in the file.
 */
export type FrameRenderer = (ctx: CanvasRenderingContext2D, seconds: number) => void;

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface TextLine {
  text: string;
  accent: boolean;
  width: number;
}

const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const ramp = (t: number, from: number, len: number) => clamp((t - from) / len);
const easeOut = (t: number) => 1 - (1 - t) ** 3;
const easeInOut = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
const pop = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2);

export function createRenderer(project: AdProject, assets: StudioAssets): FrameRenderer {
  const format = getFormat(project.format);
  const { width: W, height: H } = format;
  const safe = safeArea(project);
  const U = Math.min(W, H) / 1080;
  const landscape = W / H > 1.2;
  const { palette: C, copy } = project;
  const T = project.duration;
  const photos = assets.photos;
  const hero = photos[0];
  const { display, sans } = assets.fonts;
  const area: Box = {
    x: safe.left,
    y: safe.top,
    w: W - safe.left - safe.right,
    h: H - safe.top - safe.bottom,
  };

  // The pins mark what matters in the main photo, so keep their middle in view when trimming.
  const pinned = copy.callouts;
  const centre = {
    x: pinned.length ? pinned.reduce((a, c) => a + c.x, 0) / pinned.length : 0.5,
    y: pinned.length ? pinned.reduce((a, c) => a + c.y, 0) / pinned.length : 0.5,
  };

  /* --------------------------------------------------------------- text */

  const cache = new Map<string, { size: number; lines: TextLine[] }>();
  const fontOf = (size: number, weight: number, family: string, italic = false) =>
    `${italic ? 'italic ' : ''}${weight} ${size}px ${family}`;

  function wrap(ctx: CanvasRenderingContext2D, text: string, maxW: number, accent: boolean): TextLine[] {
    const lines: TextLine[] = [];
    let line = '';
    const push = () => {
      if (line) lines.push({ text: line, accent, width: ctx.measureText(line).width });
      line = '';
    };
    for (const word of text.split(/\s+/).filter(Boolean)) {
      const next = line ? `${line} ${word}` : word;
      if (ctx.measureText(next).width <= maxW) {
        line = next;
        continue;
      }
      push();
      // Break words that cannot fit on a line of their own (long names, scripts without spaces).
      for (const ch of Array.from(word)) {
        if (line && ctx.measureText(line + ch).width > maxW) push();
        line += ch;
      }
    }
    push();
    return lines;
  }

  /** Largest size at which the text (plain part, then accent part) fits the box without splitting words. */
  function fit(
    ctx: CanvasRenderingContext2D,
    plain: string,
    accent: string,
    box: { w: number; h: number },
    o: { max: number; min: number; weight: number; family: string; lead: number }
  ) {
    const key = [plain, accent, box.w | 0, box.h | 0, o.max | 0, o.weight, o.family].join('|');
    const hit = cache.get(key);
    if (hit) return hit;
    let result: { size: number; lines: TextLine[] } = { size: o.min, lines: [] };
    for (let size = o.max; ; size = Math.max(o.min, size * 0.94)) {
      ctx.font = fontOf(size, o.weight, o.family);
      const widest = Math.max(0, ...plain.split(/\s+/).map((w) => ctx.measureText(w).width));
      const a = plain ? wrap(ctx, plain, box.w, false) : [];
      ctx.font = fontOf(size, o.weight, o.family, true);
      const widestAccent = Math.max(0, ...accent.split(/\s+/).map((w) => ctx.measureText(w).width));
      const b = accent ? wrap(ctx, accent, box.w, true) : [];
      result = { size, lines: [...a, ...b] };
      const fits =
        result.lines.length * size * o.lead <= box.h && Math.max(widest, widestAccent) <= box.w;
      if (fits || size <= o.min) break;
    }
    // Even out line lengths so a headline never ends on one lonely word.
    const balanced = (value: string, accented: boolean) => {
      if (!value) return [];
      ctx.font = fontOf(result.size, o.weight, o.family, accented);
      let best = wrap(ctx, value, box.w, accented);
      if (best.length < 2) return best;
      const longest = Math.max(...value.split(/\s+/).map((word) => ctx.measureText(word).width));
      for (let w = box.w * 0.96; w > Math.max(longest, box.w * 0.3); w *= 0.96) {
        const next = wrap(ctx, value, w, accented);
        if (next.length > best.length) break;
        best = next;
      }
      return best;
    };
    result.lines = [...balanced(plain, false), ...balanced(accent, true)];
    if (cache.size > 400) cache.clear();
    cache.set(key, result);
    return result;
  }

  interface TitleOptions {
    align?: 'center' | 'left';
    valign?: 'top' | 'middle' | 'bottom';
    max?: number;
    color?: string;
    accentColor?: string;
    shadow?: boolean;
    /** Seconds since the title should start appearing. */
    age: number;
  }

  /** Headline: plain words then italic accent words, revealed line by line. Returns the used box. */
  function title(ctx: CanvasRenderingContext2D, plain: string, accent: string, box: Box, o: TitleOptions): Box {
    const lead = 1.1;
    const f = fit(ctx, plain, accent, box, {
      max: (o.max ?? 104) * U,
      min: 30 * U,
      weight: 700,
      family: display,
      lead,
    });
    const lh = f.size * lead;
    const used = f.lines.length * lh;
    const y0 =
      o.valign === 'middle' ? box.y + (box.h - used) / 2 : o.valign === 'bottom' ? box.y + box.h - used : box.y;
    ctx.save();
    ctx.textBaseline = 'alphabetic';
    ctx.textAlign = 'left';
    if (o.shadow) {
      ctx.shadowColor = 'rgba(0,0,0,0.5)';
      ctx.shadowBlur = 26 * U;
      ctx.shadowOffsetY = 4 * U;
    }
    f.lines.forEach((line, i) => {
      const p = easeOut(ramp(o.age, i * 0.12, 0.5));
      if (p <= 0) return;
      ctx.globalAlpha = p;
      ctx.font = fontOf(f.size, 700, display, line.accent);
      ctx.fillStyle = line.accent ? o.accentColor ?? C.accent : o.color ?? C.text;
      const x = o.align === 'left' ? box.x : box.x + (box.w - line.width) / 2;
      ctx.fillText(line.text, x, y0 + lh * (i + 0.78) + (1 - p) * 34 * U);
    });
    ctx.restore();
    return { x: box.x, y: y0, w: box.w, h: used };
  }

  function text(
    ctx: CanvasRenderingContext2D,
    value: string,
    box: Box,
    o: {
      size: number;
      min?: number;
      weight?: number;
      color?: string;
      align?: 'center' | 'left';
      valign?: 'top' | 'middle';
      alpha?: number;
      lead?: number;
    }
  ): number {
    if (!value) return 0;
    const lead = o.lead ?? 1.3;
    const weight = o.weight ?? 600;
    const f = fit(ctx, value, '', box, { max: o.size, min: o.min ?? o.size * 0.55, weight, family: sans, lead });
    const lh = f.size * lead;
    const used = f.lines.length * lh;
    const y0 = o.valign === 'middle' ? box.y + (box.h - used) / 2 : box.y;
    ctx.save();
    ctx.globalAlpha *= o.alpha ?? 1;
    ctx.font = fontOf(f.size, weight, sans);
    ctx.fillStyle = o.color ?? C.text;
    ctx.textBaseline = 'alphabetic';
    f.lines.forEach((line, i) => {
      const x = o.align === 'left' ? box.x : box.x + (box.w - line.width) / 2;
      ctx.fillText(line.text, x, y0 + lh * i + (lh + f.size * 0.7) / 2);
    });
    ctx.restore();
    return used;
  }

  function spaced(ctx: CanvasRenderingContext2D, value: string, cx: number, cy: number, size: number, color: string, alpha: number, align: 'center' | 'left' = 'center') {
    if (!value || alpha <= 0) return;
    ctx.save();
    ctx.globalAlpha *= alpha;
    ctx.fillStyle = color;
    ctx.font = fontOf(size, 700, sans);
    ctx.textBaseline = 'middle';
    // Letter-spacing by hand breaks joined scripts such as Hindi or Arabic, so only space Latin text.
    const latin = /^[\u0000-\u024f\s’‘“”•–—₹€]+$/.test(value);
    const chars = latin ? Array.from(value.toUpperCase()) : [value];
    const gap = latin ? size * 0.16 : 0;
    const widths = chars.map((ch) => ctx.measureText(ch).width + gap);
    const total = widths.reduce((a, b) => a + b, 0) - gap;
    const scale = Math.min(1, area.w / total);
    ctx.translate(align === 'left' ? cx : cx - (total * scale) / 2, cy);
    ctx.scale(scale, scale);
    let x = 0;
    chars.forEach((ch, i) => {
      ctx.fillText(ch, x, 0);
      x += widths[i];
    });
    ctx.restore();
  }

  /* ------------------------------------------------------------- shapes */

  function round(ctx: CanvasRenderingContext2D, b: Box, r: number) {
    const q = Math.min(r, b.w / 2, b.h / 2);
    ctx.beginPath();
    ctx.moveTo(b.x + q, b.y);
    ctx.arcTo(b.x + b.w, b.y, b.x + b.w, b.y + b.h, q);
    ctx.arcTo(b.x + b.w, b.y + b.h, b.x, b.y + b.h, q);
    ctx.arcTo(b.x, b.y + b.h, b.x, b.y, q);
    ctx.arcTo(b.x, b.y, b.x + b.w, b.y, q);
    ctx.closePath();
  }

  function pill(ctx: CanvasRenderingContext2D, label: string, cx: number, cy: number, o: { size: number; bg: string; fg: string; scale?: number; alpha?: number; align?: 'center' | 'left'; maxW: number }) {
    if (!label || o.alpha === 0) return;
    ctx.save();
    ctx.globalAlpha *= o.alpha ?? 1;
    let size = o.size;
    ctx.font = fontOf(size, 800, sans);
    let tw = ctx.measureText(label).width;
    const padRatio = 1.25;
    if (tw + size * padRatio * 2 > o.maxW) {
      size *= o.maxW / (tw + size * padRatio * 2);
      ctx.font = fontOf(size, 800, sans);
      tw = ctx.measureText(label).width;
    }
    const w = tw + size * padRatio * 2;
    const h = size * 2.3;
    ctx.translate(o.align === 'left' ? cx + w / 2 : cx, cy);
    ctx.scale(o.scale ?? 1, o.scale ?? 1);
    ctx.shadowColor = 'rgba(0,0,0,0.28)';
    ctx.shadowBlur = 30 * U;
    ctx.shadowOffsetY = 10 * U;
    ctx.fillStyle = o.bg;
    round(ctx, { x: -w / 2, y: -h / 2, w, h }, h);
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.fillStyle = o.fg;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, 0, size * 0.05);
    ctx.restore();
  }

  /* ------------------------------------------------------------- photos */

  /**
   * Fits a photo into a region without stretching. With `trim`, a photo much wider or taller
   * than its space loses up to 28% of its backdrop edges so the product is not tiny.
   */
  function photoBox(photo: LoadedPhoto, region: Box, trim = false): Box {
    let ratio = photo.canvas.width / photo.canvas.height;
    if (trim && !photo.cutout) {
      const space = region.w / region.h;
      ratio = ratio > space ? Math.max(space, ratio * 0.72) : Math.min(space, ratio / 0.72);
    }
    const w = Math.min(region.w, region.h * ratio);
    const h = w / ratio;
    return { x: region.x + (region.w - w) / 2, y: region.y + (region.h - h) / 2, w, h };
  }

  const restFocus = (photo: LoadedPhoto) => (photo === hero ? centre : { x: 0.5, y: 0.5 });

  function drawPhoto(ctx: CanvasRenderingContext2D, photo: LoadedPhoto, box: Box, o: { alpha?: number; scale?: number; zoom?: number; dy?: number; focus?: { x: number; y: number } } = {}) {
    const { alpha = 1, scale = 1, zoom = 1, dy = 0 } = o;
    if (alpha <= 0) return;
    ctx.save();
    ctx.globalAlpha *= alpha;
    ctx.translate(box.x + box.w / 2, box.y + box.h / 2 + dy);
    ctx.scale(scale, scale);
    const local: Box = { x: -box.w / 2, y: -box.h / 2, w: box.w, h: box.h };
    if (photo.cutout) {
      // Contact shadow instead of a card for products without a backdrop.
      ctx.save();
      ctx.translate(0, box.h / 2);
      ctx.scale(1, 0.09);
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, box.w * 0.48);
      g.addColorStop(0, 'rgba(0,0,0,0.5)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.fillRect(-box.w, -box.w, box.w * 2, box.w * 2);
      ctx.restore();
      ctx.drawImage(photo.canvas, local.x * zoom, local.y * zoom, box.w * zoom, box.h * zoom);
    } else {
      const r = 34 * U;
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.42)';
      ctx.shadowBlur = 60 * U;
      ctx.shadowOffsetY = 26 * U;
      ctx.fillStyle = C.bg;
      round(ctx, local, r);
      ctx.fill();
      ctx.restore();
      round(ctx, local, r);
      ctx.clip();
      const s = Math.max(box.w / photo.canvas.width, box.h / photo.canvas.height) * zoom;
      const iw = photo.canvas.width * s;
      const ih = photo.canvas.height * s;
      const c = o.focus ?? restFocus(photo);
      const x = clamp(-c.x * iw, box.w / 2 - iw, -box.w / 2);
      const y = clamp(-c.y * ih, box.h / 2 - ih, -box.h / 2);
      ctx.drawImage(photo.canvas, x, y, iw, ih);
    }
    ctx.restore();
  }

  /** Full-bleed photo. Falls back to whole photo over its own blur if filling would crop too much. */
  function bleed(ctx: CanvasRenderingContext2D, photo: LoadedPhoto, index: number, zoom: number, fx: number, fy: number, alpha: number) {
    if (alpha <= 0) return;
    const { width: iw, height: ih } = photo.canvas;
    const cover = Math.max(W / iw, H / ih);
    const visible = (W * H) / (iw * cover * ih * cover);
    ctx.save();
    ctx.globalAlpha = alpha;
    if (photo.cutout || visible < 0.2 || (visible < 0.42 && cover > 2.8)) {
      ctx.drawImage(backdrop(index), 0, 0);
      const region = landscape
        ? { x: W * 0.5, y: H * 0.06, w: W * 0.46, h: H * 0.88 }
        : { x: W * 0.04, y: safe.top * 0.9, w: W * 0.92, h: H * 0.48 };
      // The frame stays put and the camera moves inside it, so the photo never runs off the edges.
      if (photo.cutout) drawPhoto(ctx, photo, photoBox(photo, region, true), { scale: 0.9 + (zoom - 1) * 0.3 });
      else drawPhoto(ctx, photo, photoBox(photo, region, true), { zoom: 1 + (zoom - 1) * 1.15, focus: { x: fx, y: fy } });
    } else {
      const s = cover * zoom;
      const x = clamp(W / 2 - fx * iw * s, W - iw * s, 0);
      const y = clamp(H * 0.42 - fy * ih * s, H - ih * s, 0);
      ctx.drawImage(photo.canvas, x, y, iw * s, ih * s);
    }
    ctx.restore();
  }

  const backdrops = new Map<number, HTMLCanvasElement>();

  /** Soft blurred version of the photo tinted with the palette. Built once, reused every frame. */
  function backdrop(index: number): HTMLCanvasElement {
    const known = backdrops.get(index);
    if (known) return known;
    const c = makeCanvas(W, H);
    const ctx = ctx2d(c);
    ctx.fillStyle = C.bg;
    ctx.fillRect(0, 0, W, H);
    const photo = photos[index];
    if (!photo.cutout) {
      // Repeated down/up-scaling is a blur that works in every browser, unlike ctx.filter.
      let small = makeCanvas(24, Math.max(4, Math.round((24 * H) / W)));
      const cover = Math.max(small.width / photo.canvas.width, small.height / photo.canvas.height);
      ctx2d(small).drawImage(
        photo.canvas,
        (small.width - photo.canvas.width * cover) / 2,
        (small.height - photo.canvas.height * cover) / 2,
        photo.canvas.width * cover,
        photo.canvas.height * cover
      );
      for (const k of [3, 3, 3]) {
        const next = makeCanvas(small.width * k, small.height * k);
        ctx2d(next).drawImage(small, 0, 0, next.width, next.height);
        small = next;
      }
      ctx.globalAlpha = 0.6;
      ctx.drawImage(small, 0, 0, W, H);
      ctx.globalAlpha = 1;
      ctx.fillStyle = rgba(C.bg, project.theme === 'light' ? 0.74 : 0.62);
      ctx.fillRect(0, 0, W, H);
    }
    const g = ctx.createRadialGradient(W / 2, H * 0.46, 0, W / 2, H * 0.46, Math.max(W, H) * 0.62);
    g.addColorStop(0, rgba(C.glow, 0.85));
    g.addColorStop(1, rgba(C.bg, 0));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    const v = ctx.createLinearGradient(0, 0, 0, H);
    v.addColorStop(0, rgba(C.bg, 0.55));
    v.addColorStop(0.3, rgba(C.bg, 0));
    v.addColorStop(0.7, rgba(C.bg, 0));
    v.addColorStop(1, rgba(C.bg, 0.7));
    ctx.fillStyle = v;
    ctx.fillRect(0, 0, W, H);
    backdrops.set(index, c);
    return c;
  }

  /* ------------------------------------------------------ shared pieces */

  function brandMark(ctx: CanvasRenderingContext2D, x: number, y: number, h: number, align: 'center' | 'left', color: string, alpha = 1): boolean {
    if (assets.logo) {
      const ratio = assets.logo.width / assets.logo.height;
      const w = Math.min(h * ratio, area.w * 0.5);
      ctx.save();
      ctx.globalAlpha *= alpha;
      ctx.drawImage(assets.logo, align === 'left' ? x : x - w / 2, y - w / ratio / 2, w, w / ratio);
      ctx.restore();
      return true;
    }
    if (copy.brand) {
      spaced(ctx, copy.brand, x, y, h * 0.5, color, alpha, align);
      return true;
    }
    return false;
  }

  const hasBrand = Boolean(assets.logo || copy.brand);
  const deal = [copy.offer, copy.price].filter(Boolean);

  function dealSticker(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, age: number) {
    if (!deal.length || age <= 0) return;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-0.16 + Math.sin(age * 2.4) * 0.03);
    const s = pop(ramp(age, 0, 0.45));
    ctx.scale(s, s);
    ctx.shadowColor = 'rgba(0,0,0,0.35)';
    ctx.shadowBlur = 28 * U;
    ctx.shadowOffsetY = 10 * U;
    ctx.fillStyle = C.accent;
    ctx.beginPath();
    const teeth = 18;
    for (let i = 0; i <= teeth * 2; i++) {
      const a = (i / (teeth * 2)) * Math.PI * 2;
      const q = i % 2 ? r * 0.93 : r;
      ctx.lineTo(Math.cos(a) * q, Math.sin(a) * q);
    }
    ctx.closePath();
    ctx.fill();
    ctx.shadowColor = 'transparent';
    const inner = r * 1.42;
    if (deal.length === 2) {
      text(ctx, deal[0], { x: -inner / 2, y: -r * 0.6, w: inner, h: r * 0.62 }, { size: r * 0.36, min: r * 0.12, weight: 800, color: C.onAccent, valign: 'middle', lead: 1.08 });
      text(ctx, deal[1], { x: -inner / 2, y: r * 0.04, w: inner, h: r * 0.56 }, { size: r * 0.46, min: r * 0.14, weight: 800, color: C.onAccent, valign: 'middle', lead: 1.08 });
    } else {
      text(ctx, deal[0], { x: -inner / 2, y: -r * 0.6, w: inner, h: r * 1.2 }, { size: r * 0.5, min: r * 0.14, weight: 800, color: C.onAccent, valign: 'middle', lead: 1.08 });
    }
    ctx.restore();
  }

  /** Badge on the top right corner of a photo, scaled down on small photos so it hides little of the product. */
  function stickerOn(ctx: CanvasRenderingContext2D, box: Box, radius: number, age: number, low = Boolean(project.paid), share = 0.17) {
    // Long offers need room to be readable, so the badge never gets tiny on narrow photos.
    const r = Math.min(radius * U, Math.max(Math.min(box.w * share, box.h * 0.36), 104 * U));
    dealSticker(ctx, Math.min(box.x + box.w - r * 0.35, W - r - 20 * U), Math.max(r + 24 * U, box.y + r * (low ? 0.85 : 0.35)), r, age);
  }

  function ctaBlock(ctx: CanvasRenderingContext2D, box: Box, age: number, align: 'center' | 'left', linkColor: string) {
    const p = pop(ramp(age, 0, 0.45));
    if (p <= 0) return;
    const size = Math.min(44 * U, box.h * (copy.link ? 0.27 : 0.4));
    const x = align === 'left' ? box.x : box.x + box.w / 2;
    pill(ctx, `${copy.cta}  →`, x, box.y + size * 1.2, {
      size,
      bg: C.accent,
      fg: C.onAccent,
      scale: p * (1 + Math.max(0, Math.sin((age - 0.5) * 4.2)) * 0.025),
      alpha: clamp(p * 1.4),
      align,
      maxW: box.w,
    });
    if (copy.link) {
      text(ctx, copy.link, { x: box.x, y: box.y + size * 2.75, w: box.w, h: size * 1.2 }, {
        size: size * 0.76,
        weight: 600,
        color: linkColor,
        align,
        alpha: easeOut(ramp(age, 0.3, 0.4)),
      });
    }
  }

  /** Splits the working area into a text part and a photo part for the current shape. */
  function split(textShare: number, footer = 0, space = 40): { words: Box; photo: Box; foot: Box } {
    const gap = space * U;
    if (landscape) {
      const tw = area.w * 0.46;
      return {
        words: { x: area.x, y: area.y, w: tw, h: area.h - footer },
        foot: { x: area.x, y: area.y + area.h - footer, w: tw, h: footer },
        photo: { x: area.x + tw + gap * 1.6, y: area.y, w: area.w - tw - gap * 1.6, h: area.h },
      };
    }
    const th = area.h * textShare;
    return {
      words: { x: area.x, y: area.y, w: area.w, h: th },
      photo: { x: area.x, y: area.y + th + gap, w: area.w, h: area.h - th - footer - gap * (footer ? 2 : 1) },
      foot: { x: area.x, y: area.y + area.h - footer, w: area.w, h: footer },
    };
  }

  const align = landscape ? 'left' : 'center';
  const photoAt = (i: number) => photos[((i % photos.length) + photos.length) % photos.length];

  /* -------------------------------------------------- style 1: explainer */

  function hookScene(ctx: CanvasRenderingContext2D, t: number, len: number) {
    const L = split(0.34);
    const headH = 64 * U;
    const hx = landscape ? L.words.x : W / 2;
    let y = L.words.y;
    if (landscape) y += area.h * 0.2;
    if (brandMark(ctx, hx, y + headH / 2, headH, align, C.text, easeOut(ramp(t, 0, 0.4)))) y += headH + 26 * U;
    spaced(ctx, copy.sub || copy.eyebrow, hx, y + 14 * U, 25 * U, C.accent, easeOut(ramp(t, 0.05, 0.4)), align);
    y += 48 * U;
    const bottom = landscape ? L.words.y + L.words.h * 0.86 : L.words.y + L.words.h;
    // The first frame is what feeds show as a still, so the headline starts part way in.
    title(ctx, copy.hook, copy.hookAccent, { ...L.words, y, h: bottom - y }, { align, age: t + 0.35, max: 108 });
    drawPhoto(ctx, hero, photoBox(hero, L.photo, true), {
      scale: lerp(0.96, 1, easeOut(ramp(t, 0, 0.7))),
      zoom: lerp(1, 1.05, t / len),
    });
  }

  function arrange(list: Callout[]): { c: Callout; n: number; slot: number }[] {
    // Slots: 0,1 are the first row (or left column), 2,3 the second. Sorting by pin keeps lines from crossing.
    const items = list.map((c, i) => ({ c, n: i + 1, slot: 0 }));
    const half = Math.ceil(items.length / 2);
    const main = (i: { c: Callout }) => (landscape ? i.c.x : i.c.y);
    const cross = (i: { c: Callout }) => (landscape ? i.c.y : i.c.x);
    const sorted = [...items].sort((a, b) => main(a) - main(b));
    [sorted.slice(0, half), sorted.slice(half)].forEach((group, g) =>
      group.sort((a, b) => cross(a) - cross(b)).forEach((item, i) => (item.slot = g * 2 + i))
    );
    return items;
  }

  function calloutScene(ctx: CanvasRenderingContext2D, t: number, len: number) {
    const list = copy.callouts.filter((c) => c.title).slice(0, 4);
    const items = arrange(list);
    const counts = [Math.ceil(list.length / 2), Math.floor(list.length / 2)];
    const gap = 24 * U;
    const cardH = (project.format === '1:1' ? 124 : 150) * U;
    const lineGap = (project.format === '1:1' ? 34 : 60) * U;
    let region: Box;
    let cardBox: (slot: number) => Box;
    if (landscape) {
      const cw = area.w * 0.24;
      const reach = cw + 54 * U;
      region = { x: area.x + reach, y: area.y, w: area.w - 2 * reach, h: area.h };
      cardBox = (slot) => {
        const g = slot >> 1;
        const y = counts[g] === 1 ? area.y + area.h / 2 : area.y + area.h * (slot % 2 ? 0.74 : 0.26);
        return { x: g ? area.x + area.w - cw : area.x, y: y - cardH / 2, w: cw, h: cardH };
      };
    } else {
      const cw = (area.w - gap) / 2;
      const block = Math.min(area.h, area.w * 1.25 + 2 * (cardH + lineGap));
      const top = area.y + (area.h - block) / 2;
      region = { x: area.x, y: top + cardH + lineGap, w: area.w, h: block - 2 * (cardH + lineGap) };
      // Pull the cards in towards wide photos instead of leaving a gap above and below them.
      const real = photoBox(hero, region);
      cardBox = (slot) => {
        const g = slot >> 1;
        const x = counts[g] === 1 ? area.x + (area.w - cw) / 2 : area.x + (slot % 2) * (cw + gap);
        return { x, y: g ? real.y + real.h + lineGap : real.y - lineGap - cardH, w: cw, h: cardH };
      };
    }
    const box = photoBox(hero, region);
    drawPhoto(ctx, hero, box, { scale: lerp(0.98, 1, easeOut(ramp(t, 0, 0.5))) });

    const stagger = Math.min(0.5, (len * 0.5) / Math.max(1, items.length));
    items.forEach(({ c, n, slot }, i) => {
      const age = t - 0.15 - i * stagger;
      if (age <= 0) return;
      const card = cardBox(slot);
      const px = box.x + c.x * box.w;
      const py = box.y + c.y * box.h;
      const start = landscape
        ? { x: slot < 2 ? card.x + card.w : card.x, y: card.y + card.h / 2 }
        : { x: card.x + card.w / 2, y: slot < 2 ? card.y + card.h : card.y };
      const elbow = landscape
        ? { x: lerp(start.x, px, 0.3), y: start.y }
        : { x: start.x, y: lerp(start.y, slot < 2 ? box.y : box.y + box.h, 0.7) };
      const draw = easeInOut(ramp(age, 0.15, 0.5));
      const l1 = Math.hypot(elbow.x - start.x, elbow.y - start.y);
      const l2 = Math.hypot(px - elbow.x, py - elbow.y);
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.setLineDash([(l1 + l2) * draw, l1 + l2 + 10]);
      // Dark casing under a light line keeps pointers visible on any photo.
      for (const [w, color] of [[7, 'rgba(0,0,0,0.35)'], [3.5, '#ffffff']] as const) {
        ctx.lineWidth = w * U;
        ctx.strokeStyle = color;
        ctx.beginPath();
        ctx.moveTo(start.x, start.y);
        ctx.lineTo(elbow.x, elbow.y);
        ctx.lineTo(px, py);
        ctx.stroke();
      }
      ctx.restore();
      const dot = pop(ramp(age, 0.55, 0.3));
      if (dot > 0) {
        const pulse = (age % 1.4) / 1.4;
        ctx.save();
        ctx.lineWidth = 3 * U;
        ctx.strokeStyle = rgba(C.accent, 1 - pulse);
        ctx.beginPath();
        ctx.arc(px, py, (14 + pulse * 26) * U, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = C.accent;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 4 * U;
        ctx.beginPath();
        ctx.arc(px, py, 12 * U * dot, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      const p = easeOut(ramp(age, 0, 0.4));
      ctx.save();
      ctx.globalAlpha = p;
      ctx.translate(0, (1 - p) * 26 * U);
      ctx.shadowColor = 'rgba(0,0,0,0.25)';
      ctx.shadowBlur = 30 * U;
      ctx.shadowOffsetY = 10 * U;
      ctx.fillStyle = C.card;
      round(ctx, card, 22 * U);
      ctx.fill();
      ctx.shadowColor = 'transparent';
      const badge = 21 * U;
      const bx = card.x + 20 * U + badge;
      ctx.fillStyle = C.accent;
      ctx.beginPath();
      ctx.arc(bx, card.y + card.h / 2, badge, 0, Math.PI * 2);
      ctx.fill();
      text(ctx, String(n), { x: bx - badge, y: card.y + card.h / 2 - badge, w: badge * 2, h: badge * 2 }, { size: 24 * U, weight: 800, color: C.onAccent, valign: 'middle', lead: 1.1 });
      const tx = bx + badge + 16 * U;
      const tw = card.x + card.w - tx - 16 * U;
      const inner = card.h - 28 * U;
      const titleH = c.note ? inner * 0.6 : inner;
      text(ctx, c.title, { x: tx, y: card.y + 14 * U, w: tw, h: titleH }, { size: 34 * U, min: 17 * U, weight: 800, color: C.cardText, align: 'left', valign: 'middle', lead: 1.12 });
      if (c.note) {
        text(ctx, c.note, { x: tx, y: card.y + 14 * U + titleH, w: tw, h: inner - titleH }, { size: 24 * U, min: 14 * U, weight: 500, color: rgba(C.cardText, 0.72), align: 'left', valign: 'middle', lead: 1.15 });
      }
      ctx.restore();
    });
  }

  /** One photo, larger, with none to three features listed under it. */
  function photoScene(ctx: CanvasRenderingContext2D, t: number, len: number, photo: LoadedPhoto, points: string[], badge: boolean) {
    const rowH = (project.format === '1:1' ? 82 : 100) * U;
    const listH = points.length * rowH;
    const listGap = points.length ? 44 * U : 0;
    let list: Box;
    let region: Box;
    if (landscape) {
      const L = split(0);
      list = { ...L.words, y: area.y + (area.h - listH) / 2, h: listH };
      region = points.length ? L.photo : area;
    } else {
      region = { ...area, h: area.h - listH - listGap };
      const real = photoBox(photo, region, true);
      list = { x: area.x, y: real.y + real.h + listGap, w: area.w, h: listH };
    }
    const box = photoBox(photo, region, true);
    drawPhoto(ctx, photo, box, { zoom: points.length ? lerp(1.08, 1, t / len) : lerp(1, 1.22, easeInOut(clamp(t / len))), scale: lerp(0.97, 1, easeOut(ramp(t, 0, 0.5))) });
    if (badge) stickerOn(ctx, box, 120, t - 0.4);
    points.forEach((point, i) => {
      const p = easeOut(ramp(t, 0.15 + i * 0.22, 0.45));
      if (p <= 0) return;
      const y = list.y + i * rowH;
      ctx.save();
      ctx.globalAlpha = p;
      ctx.translate((1 - p) * -40 * U, 0);
      const r = 23 * U;
      const cy = y + rowH / 2;
      ctx.fillStyle = C.accent;
      ctx.beginPath();
      ctx.arc(list.x + r, cy, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = C.onAccent;
      ctx.lineWidth = 5 * U;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(list.x + r * 0.58, cy + r * 0.04);
      ctx.lineTo(list.x + r * 0.9, cy + r * 0.36);
      ctx.lineTo(list.x + r * 1.45, cy - r * 0.32);
      ctx.stroke();
      text(ctx, point, { x: list.x + r * 2 + 22 * U, y: y + 6 * U, w: list.w - r * 2 - 22 * U, h: rowH - 12 * U }, { size: 40 * U, min: 20 * U, weight: 700, align: 'left', valign: 'middle', lead: 1.15 });
      ctx.restore();
    });
  }

  function endScene(ctx: CanvasRenderingContext2D, t: number, photo: LoadedPhoto) {
    const L = split(0.24, 210 * U);
    const box = photoBox(photo, L.photo, true);
    drawPhoto(ctx, photo, box, { scale: lerp(0.95, 1, easeOut(ramp(t, 0, 0.6))) });
    stickerOn(ctx, box, 128, t - 0.3);
    const p = easeOut(ramp(t, 0, 0.4));
    let y = L.words.y;
    const headH = 84 * U;
    if (landscape) y += area.h * 0.16;
    if (brandMark(ctx, landscape ? L.words.x : W / 2, y + headH / 2, headH, align, C.text, p)) y += headH + 20 * U;
    title(ctx, copy.hook, copy.hookAccent, { ...L.words, y, h: L.words.y + L.words.h - y - (landscape ? 30 * U : 0) }, { align, age: t, max: hasBrand ? 76 : 92, valign: landscape ? 'top' : 'middle' });
    ctaBlock(ctx, landscape ? { ...L.foot, y: L.foot.y - 20 * U } : L.foot, t - 0.35, align, C.muted);
  }

  const layer = makeCanvas(W, H);

  function drawExplainer(ctx: CanvasRenderingContext2D, time: number) {
    const extra = photos.slice(1);
    const points = copy.points.filter(Boolean);
    ctx.drawImage(backdrop(0), 0, 0);
    playScenes(ctx, time, [
      { weight: 2.6, draw: hookScene },
      copy.callouts.some((c) => c.title)
        ? { weight: 3.9, draw: calloutScene }
        : { weight: 2.4, draw: (c, t, len) => photoScene(c, t, len, hero, [], false) },
      // Every extra photo gets its own scene. One extra photo carries all the features, several share them out.
      ...extra.map((photo, i) => ({
        weight: 1.9,
        draw: (c: CanvasRenderingContext2D, t: number, len: number) =>
          photoScene(c, t, len, photo, extra.length === 1 ? points : points.slice(i, i + 1), i === 0),
      })),
      { weight: 2.4, draw: (c, t) => endScene(c, t, hero) },
    ]);
  }

  type Scene = { weight: number; draw: (c: CanvasRenderingContext2D, t: number, len: number) => void };

  /** Plays scenes one after another over the shared backdrop, overlapping each cut so no frame is empty. */
  function playScenes(ctx: CanvasRenderingContext2D, time: number, scenes: Scene[]) {
    const total = scenes.reduce((a, s) => a + s.weight, 0);
    const X = 0.32;
    let start = 0;
    scenes.forEach((s, i) => {
      const len = (s.weight / total) * T;
      const first = i === 0;
      const last = i === scenes.length - 1;
      const from = first ? 0 : start - X / 2;
      const to = start + len + X / 2;
      start += len;
      if (time < from || (!last && time >= to)) return;
      const fadeIn = first ? 1 : ramp(time, from, X);
      const fadeOut = last ? 1 : 1 - ramp(time, to - X, X);
      const a = Math.min(fadeIn, fadeOut);
      if (a >= 1) {
        s.draw(ctx, time - from, len);
        return;
      }
      const lc = ctx2d(layer);
      lc.clearRect(0, 0, W, H);
      s.draw(lc, time - from, len);
      ctx.save();
      ctx.globalAlpha = easeInOut(a);
      ctx.drawImage(layer, 0, 0);
      ctx.restore();
    });
  }

  /* -------------------------------------------------- style 2: spotlight */

  function drawSpotlight(ctx: CanvasRenderingContext2D, time: number) {
    const square = project.format === '1:1';
    // A square has little height, so the button row shrinks to leave the photo as much as possible.
    const L = split(square ? (copy.sub || copy.callouts.length ? 0.37 : 0.29) : project.format === '4:5' ? 0.34 : 0.32, (square ? 150 : 210) * U, square ? 26 : 40);
    const beats = Math.max(photos.length, 1);
    const beatLen = T / beats;
    const beat = Math.min(beats - 1, Math.floor(time / beatLen));
    const inBeat = time - beat * beatLen;
    ctx.drawImage(backdrop(beat), 0, 0);
    if (beat > 0 && inBeat < 0.4) {
      ctx.save();
      ctx.globalAlpha = 1 - inBeat / 0.4;
      ctx.drawImage(backdrop(beat - 1), 0, 0);
      ctx.restore();
    }
    // Slow moving light sweep behind the product.
    const sx = lerp(-0.1, 1.1, time / T) * W;
    const g = ctx.createRadialGradient(sx, H * 0.45, 0, sx, H * 0.45, Math.max(W, H) * 0.42);
    g.addColorStop(0, rgba(C.accent, 0.26));
    g.addColorStop(1, rgba(C.accent, 0));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    // Features appear one at a time, large enough to read, instead of as one small line.
    const lines = [copy.sub, ...copy.callouts.map((c) => (c.note ? `${c.title}: ${c.note}` : c.title))].filter(Boolean);
    const lineLen = (T - 0.5) / Math.max(1, lines.length);
    const lineAt = Math.min(lines.length - 1, Math.max(0, Math.floor((time - 0.5) / lineLen)));
    const lineAge = time - 0.5 - lineAt * lineLen;

    const photo = photos[beat];
    const box = photoBox(photo, L.photo, true);
    const enter = beat === 0 ? easeOut(ramp(time, -0.3, 0.8)) : pop(ramp(inBeat, 0, 0.4));
    let zoom = lerp(1, 1.12, easeInOut(clamp(inBeat / beatLen)));
    let focus: { x: number; y: number } | undefined;
    // Cut-outs have no frame to hide growth, so they grow into the gap instead of over the button.
    if (photo.cutout) zoom = lerp(0.92, 1, easeInOut(clamp(inBeat / beatLen)));
    if (photos.length === 1 && !photo.cutout) {
      // A single photo would feel still, so the camera visits a different detail with each line, then pulls back.
      const stops = [restFocus(photo), ...copy.callouts.map((c) => ({ x: c.x, y: c.y }))];
      const views = lines.map((_, i) => {
        const k = copy.sub ? i : i + 1;
        const back = i === lines.length - 1 && lines.length > 1;
        return k === 0 || back || !stops[k] ? { ...restFocus(photo), z: 1.04 } : { ...stops[k], z: 1.3 };
      });
      if (views.length > 1) {
        const to = views[lineAt];
        const from = lineAt > 0 ? views[lineAt - 1] : { ...restFocus(photo), z: 1 };
        const p = easeInOut(ramp(lineAge, -0.05, Math.min(1.1, lineLen * 0.7)));
        zoom = lerp(from.z, to.z, p) * lerp(1, 1.03, clamp(lineAge / lineLen));
        focus = { x: lerp(from.x, to.x, p), y: lerp(from.y, to.y, p) };
      }
    }
    if (beat > 0 && inBeat < 0.35) {
      // The last photo stays until the new one has arrived.
      const before = photos[beat - 1];
      drawPhoto(ctx, before, photoBox(before, L.photo, true), { alpha: 1 - ramp(inBeat, 0.05, 0.3), zoom: 1.12 });
    }
    drawPhoto(ctx, photo, box, { alpha: clamp(enter * 1.5), scale: lerp(0.88, 1, enter), zoom, focus });
    // Kept below the feature line, which sits right above the photo.
    if (project.bigOffer) stickerOn(ctx, box, 184, time + 0.25, true, 0.205);
    else stickerOn(ctx, box, 132, time - T * 0.3, true);

    const headH = 60 * U;
    let y = L.words.y + (landscape ? area.h * 0.12 : 0);
    if (brandMark(ctx, landscape ? L.words.x : W / 2, y + headH / 2, headH, align, C.text)) y += headH + 24 * U;
    const subH = lines.length ? (square ? 72 : 112) * U : 0;
    const box2: Box = { ...L.words, y, h: L.words.y + L.words.h - y - subH - (landscape ? area.h * 0.04 : 0) };
    const used = title(ctx, copy.hook, copy.hookAccent, box2, { align, age: time + 0.35, max: 112, valign: landscape ? 'top' : 'middle' });
    if (lines.length) {
      const p = easeOut(ramp(lineAge, 0, 0.35));
      const leaving = lineAt < lines.length - 1 ? 1 - ramp(lineAge, lineLen - 0.2, 0.2) : 1;
      text(ctx, lines[lineAt], { x: L.words.x, y: used.y + used.h + 16 * U + (1 - p) * 18 * U, w: L.words.w, h: subH - 16 * U }, {
        size: 40 * U,
        min: 26 * U,
        weight: 600,
        align,
        alpha: p * leaving,
        lead: 1.2,
      });
    }
    ctaBlock(ctx, landscape ? { ...L.foot, y: L.foot.y - 20 * U } : L.foot, time - T * 0.45, align, C.muted);
  }

  /* ------------------------------------------------------ style 3: story */

  function drawStory(ctx: CanvasRenderingContext2D, time: number) {
    const white = '#ffffff';
    // Story text always sits on a dark gradient over the photo, so pale accents are fine but dark ones are not.
    const accent = luminance(C.accent) < 0.22 ? white : C.accent;
    const lines: [string, string][] = [[copy.hook, copy.hookAccent]];
    const beats = copy.callouts.filter((c) => c.title);
    if (beats.length) beats.forEach((c) => lines.push([c.title, c.note]));
    else if (copy.sub) lines.push([copy.sub, '']);
    const shots = Math.max(lines.length + 1, photos.length, 3);
    const len = T / shots;
    const X = Math.min(0.5, len * 0.35);
    const shotAt = Math.min(shots - 1, Math.floor(time / len));
    // With one photo, each shot frames a different detail; with several, each shot is a new angle.
    const focus = (i: number) => {
      const c = photos.length === 1 && i > 0 && i < shots - 1 ? copy.callouts[(i - 1) % Math.max(1, copy.callouts.length)] ?? { x: 0.42, y: 0.42 } : null;
      return c ? { x: c.x, y: c.y, z: 1.3 } : { x: 0.5, y: 0.5, z: 1.04 };
    };
    const shot = (i: number, alpha: number) => {
      const p = clamp((time - i * len) / (len + X));
      const f = focus(i);
      const idx = i % photos.length;
      // A slow sideways drift; on wide photos in tall frames it travels across the product.
      const drift = (i % 2 ? 0.5 - p : p - 0.5) * 0.22;
      bleed(ctx, photos[idx], idx, f.z * lerp(1, 1.09, i % 2 ? 1 - p : p), f.x + drift, f.y, alpha);
    };
    ctx.fillStyle = C.bg;
    ctx.fillRect(0, 0, W, H);
    if (shotAt > 0) shot(shotAt - 1, 1);
    shot(shotAt, shotAt === 0 ? 1 : easeInOut(ramp(time, shotAt * len, X)));

    const final = shotAt === shots - 1;
    const endAge = time - (shots - 1) * len;
    const g = ctx.createLinearGradient(0, H * (landscape ? 0.25 : 0.35), 0, H);
    g.addColorStop(0, 'rgba(8,8,10,0)');
    g.addColorStop(0.55, 'rgba(8,8,10,0.62)');
    g.addColorStop(1, 'rgba(8,8,10,0.86)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    const topShade = ctx.createLinearGradient(0, 0, 0, H * 0.22);
    topShade.addColorStop(0, 'rgba(8,8,10,0.5)');
    topShade.addColorStop(1, 'rgba(8,8,10,0)');
    ctx.fillStyle = topShade;
    ctx.fillRect(0, 0, W, H * 0.22);
    brandMark(ctx, landscape ? area.x : W / 2, area.y + 30 * U, 60 * U, align, white);

    if (final) {
      ctx.fillStyle = `rgba(8,8,10,${0.32 * easeOut(ramp(endAge, 0, 0.5))})`;
      ctx.fillRect(0, 0, W, H);
      const foot = 210 * U;
      const words: Box = { x: area.x, y: area.y + area.h * 0.42, w: landscape ? area.w * 0.62 : area.w, h: area.h * 0.58 - foot - 48 * U };
      title(ctx, copy.hook, copy.hookAccent, words, { align, valign: 'bottom', age: endAge - 0.1, max: 96, color: white, accentColor: accent, shadow: true });
      ctaBlock(ctx, { x: area.x, y: area.y + area.h - foot, w: words.w, h: foot }, endAge - 0.4, align, 'rgba(255,255,255,0.88)');
      dealSticker(ctx, area.x + area.w - 110 * U, area.y + 190 * U, 128 * U, endAge - 0.3);
      return;
    }
    const line = lines[Math.min(shotAt, lines.length - 1)];
    const local = time - shotAt * len;
    // More photos than lines: keep the last line up instead of replaying it.
    const age = shotAt >= lines.length ? 5 : local + (shotAt === 0 ? 0.35 : 0);
    const leaving = shotAt < lines.length ? 1 - ramp(local, len - 0.25, 0.25) : 1;
    ctx.save();
    if (leaving < 1) {
      const lc = ctx2d(layer);
      lc.clearRect(0, 0, W, H);
      drawLine(lc);
      ctx.globalAlpha = leaving;
      ctx.drawImage(layer, 0, 0);
    } else {
      drawLine(ctx);
    }
    ctx.restore();

    function drawLine(target: CanvasRenderingContext2D) {
      const words: Box = { x: area.x, y: area.y + area.h * 0.52, w: landscape ? area.w * 0.66 : area.w, h: area.h * 0.46 };
      const used = title(target, line[0], line[1], words, { align, valign: 'bottom', age, max: shotAt === 0 ? 112 : 84, color: white, accentColor: accent, shadow: true });
      if (shotAt === 0) spaced(target, copy.sub || copy.eyebrow, landscape ? area.x : W / 2, used.y - 26 * U, 25 * U, white, easeOut(ramp(age, 0, 0.4)), align);
    }
  }

  const draw = { explainer: drawExplainer, spotlight: drawSpotlight, story: drawStory }[project.style];

  return (ctx, seconds) => {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.imageSmoothingQuality = 'high';
    draw(ctx, clamp(seconds, 0, T));
  };
}

/** Outlines the parts of the frame that app buttons and captions cover. Preview only. */
export function drawSafeZones(ctx: CanvasRenderingContext2D, project: AdProject) {
  const f = getFormat(project.format);
  const safe = safeArea(project);
  ctx.save();
  ctx.fillStyle = 'rgba(244,63,94,0.22)';
  ctx.fillRect(0, 0, f.width, safe.top);
  ctx.fillRect(0, f.height - safe.bottom, f.width, safe.bottom);
  ctx.strokeStyle = 'rgba(244,63,94,0.9)';
  ctx.setLineDash([18, 12]);
  ctx.lineWidth = 4;
  ctx.strokeRect(safe.left, safe.top, f.width - safe.left - safe.right, f.height - safe.top - safe.bottom);
  ctx.restore();
}

/** A moment with headline and product both fully visible, used for the cover image. */
export function thumbnailTime(project: AdProject): number {
  return project.style === 'spotlight' ? project.duration * 0.62 : Math.min(1.2, project.duration * 0.15);
}
