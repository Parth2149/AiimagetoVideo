'use client';

import React, { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { Playfair_Display, Plus_Jakarta_Sans } from 'next/font/google';
import { Dices, Link2, Loader2, Lock, RotateCcw, Sparkles, Star, Upload, X } from 'lucide-react';
import {
  CATEGORIES,
  EMPTY_BRIEF,
  TONES,
  defaultDuration,
  missingProduct,
  parseFeatures,
  toneToMusic,
  writeCopy,
  type BriefInput,
} from '@/lib/studio/copywriter';
import type { Headline } from '@/lib/studio/ownWords';
import { applyPins, autoPalette, loadPhoto, paletteFromAccent, removeBackdrop, suggestPins } from '@/lib/studio/image';
import { TRACKS, buildSoundtrack, decodeAudio } from '@/lib/studio/music';
import { OCCASIONS, TEMPLATES, getTemplate, type AdTemplate, type TemplateId } from '@/lib/studio/templates';
import {
  FORMATS,
  type AdCopy,
  type AdProject,
  type CategoryId,
  type FormatId,
  type LoadedPhoto,
  type MusicId,
  type StudioAssets,
  type StyleId,
  type ThemeId,
  type ToneId,
} from '@/lib/studio/types';
import AutoVideo from '@/components/site/AutoVideo';
import ExportPanel from './ExportPanel';
import PinEditor from './PinEditor';
import PreviewPlayer from './PreviewPlayer';
import VoiceRecorder from './VoiceRecorder';

const display = Playfair_Display({ subsets: ['latin', 'latin-ext'], weight: ['700'], style: ['normal', 'italic'] });
const sans = Plus_Jakarta_Sans({ subsets: ['latin', 'latin-ext'], weight: ['500', '600', '700', '800'] });
const fonts = { display: display.style.fontFamily, sans: sans.style.fontFamily };

const MAX_PHOTOS = 5;
const MAX_BYTES = 25 * 1024 * 1024;
/** Brand and preferences: kept for the next ad. */
const STORE = 'videlto.studio.v2';
/** This ad's own words: survive a refresh, gone when the tab closes, so they never leak into another product's ad. */
const DRAFT = 'videlto.draft.v2';

const STYLES: { id: StyleId; name: string; what: string }[] = [
  { id: 'explainer', name: 'Explainer', what: 'Pointers label the features on your photo' },
  { id: 'spotlight', name: 'Spotlight', what: 'Big headline, slow zoom and an offer badge' },
  { id: 'story', name: 'Story', what: 'Full-screen photos with film-style captions' },
];

/** Old links used longer names, so keep them working. */
const STYLE_ALIASES: Record<string, StyleId> = {
  style1_explainer: 'explainer',
  style2_spotlight: 'spotlight',
  style3_lifestyle: 'story',
  explainer: 'explainer',
  spotlight: 'spotlight',
  story: 'story',
};

interface Photo {
  id: string;
  name: string;
  thumb: string;
  original: HTMLCanvasElement;
  cut: HTMLCanvasElement | null;
  useCut: boolean;
}

type Overrides = Partial<Pick<AdCopy, 'eyebrow' | 'hook' | 'hookAccent' | 'sub'>>;

type BrandBrief = Pick<BriefInput, 'brand' | 'category' | 'tone' | 'cta' | 'link'>;
type DraftBrief = Pick<BriefInput, 'product' | 'features' | 'offer' | 'price'>;

const EMPTY_DRAFT: DraftBrief = { product: '', features: '', offer: '', price: '' };

interface Draft {
  brief: DraftBrief;
  overrides: Overrides;
  seed: number;
  template: TemplateId | null;
  occasion: string;
}

const SAMPLE: BriefInput = {
  ...EMPTY_BRIEF,
  product: 'Double Burger & Fries',
  brand: 'Corner Grill',
  category: 'food',
  features: 'Double patty: Stacked high\nMelted cheese\nCrispy fries: Straight from the fryer\nFresh salad',
  offer: 'Combo deal',
  price: '$9.99',
  cta: 'Order now',
  link: '@cornergrill',
};

interface Saved {
  brief: BrandBrief;
  style: StyleId;
  format: FormatId;
  music: MusicId;
  volume: number;
  theme: ThemeId;
  accent: string | null;
  logo: string | null;
  paid: boolean;
}

const field =
  'w-full px-3.5 py-2.5 rounded-xl bg-canvas-subtle/40 border border-border focus:border-ink focus:outline-none focus:ring-1 focus:ring-ink text-sm text-ink placeholder:text-ink-muted/70';

function Card({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <section className="bg-white p-5 sm:p-6 rounded-3xl border border-border shadow-card space-y-4">
      <div>
        <h2 className="text-base font-bold text-ink">{title}</h2>
        {hint && <p className="text-xs text-ink-secondary mt-0.5">{hint}</p>}
      </div>
      {children}
    </section>
  );
}

function Label({ text, note, children }: { text: string; note?: string; children: React.ReactNode }) {
  return (
    <label className="block space-y-1.5">
      <span className="text-xs font-semibold text-ink">
        {text} {note && <span className="font-normal text-ink-muted">{note}</span>}
      </span>
      {children}
    </label>
  );
}

function Choice<T extends string>({ label, options, value, onChange }: { label: string; options: { id: T; label: string; hint?: string }[]; value: T; onChange: (v: T) => void }) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          aria-pressed={value === o.id}
          onClick={() => onChange(o.id)}
          title={o.hint}
          className={`px-3 py-2 rounded-xl border text-xs font-semibold transition-colors ${
            value === o.id ? 'bg-ink text-white border-ink' : 'bg-white text-ink-secondary border-border hover:border-border-strong'
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export default function Studio() {
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [loadingPhotos, setLoadingPhotos] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [url, setUrl] = useState('');
  const [message, setMessage] = useState<string | null>(null);

  const [style, setStyle] = useState<StyleId>('explainer');
  const [format, setFormat] = useState<FormatId>('9:16');
  const [duration, setDuration] = useState(10);
  const [paid, setPaid] = useState(false);
  const [brief, setBrief] = useState<BriefInput>(EMPTY_BRIEF);
  const [seed, setSeed] = useState(0);
  const [overrides, setOverrides] = useState<Overrides>({});
  const [pins, setPins] = useState<{ x: number; y: number }[]>([]);
  const [templateId, setTemplateId] = useState<TemplateId | null>(null);
  const [occasion, setOccasion] = useState('');
  const template = getTemplate(templateId);

  const [theme, setTheme] = useState<ThemeId>('dark');
  const [accent, setAccent] = useState<string | null>(null);
  const [logo, setLogo] = useState<{ canvas: HTMLCanvasElement; data: string } | null>(null);

  const [music, setMusic] = useState<MusicId>('upbeat');
  const [volume, setVolume] = useState(0.7);
  const [customTrack, setCustomTrack] = useState<{ name: string; buffer: AudioBuffer } | null>(null);
  const [voice, setVoice] = useState<AudioBuffer | null>(null);
  const [soundtrack, setSoundtrack] = useState<AudioBuffer | null>(null);

  const [fontsReady, setFontsReady] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [aiReady, setAiReady] = useState(false);
  const [aiBusy, setAiBusy] = useState(false);
  const [aiNote, setAiNote] = useState<string | null>(null);
  const spare = useRef<{ about: string; headlines: Headline[] }>({ about: '', headlines: [] });
  const [restored, setRestored] = useState(false);
  /** Holds the visitor's own text while the sample ad is on screen. */
  const [beforeSample, setBeforeSample] = useState<BriefInput | null>(null);
  const [lengthTouched, setLengthTouched] = useState(false);
  /** Goes up with each new ad, which clears the finished videos of the last one. */
  const [adNumber, setAdNumber] = useState(0);
  const fileRef = useRef<HTMLInputElement>(null);

  /** Sets style, music and headline shape. Brand, colours and typed facts are left alone. */
  const applyTemplate = useCallback((t: AdTemplate) => {
    setTemplateId(t.id);
    setStyle(t.style);
    setMusic((m) => (m === 'none' || m === 'custom' ? m : t.music));
    setOverrides({});
    setSeed(0);
  }, []);

  /* ----------------------------------------------------- saved settings */

  useEffect(() => {
    try {
      localStorage.removeItem('videlto.studio.v1'); // Kept product wording too, which leaked into the next ad.
      const saved = JSON.parse(localStorage.getItem(STORE) || 'null') as Partial<Saved> | null;
      if (saved) {
        if (saved.brief) setBrief((b) => ({ ...b, ...saved.brief }));
        if (saved.style) setStyle(saved.style);
        if (saved.format) setFormat(saved.format);
        if (saved.paid) setPaid(true);
        if (saved.music && saved.music !== 'custom') setMusic(saved.music);
        if (typeof saved.volume === 'number') setVolume(saved.volume);
        if (saved.theme) setTheme(saved.theme);
        if (saved.accent) setAccent(saved.accent);
        if (saved.logo) {
          const data = saved.logo;
          fetch(data)
            .then((r) => r.blob())
            .then((b) => loadPhoto(b, 600))
            .then((canvas) => setLogo({ canvas, data }))
            .catch(() => {});
        }
      }
      const draft = JSON.parse(sessionStorage.getItem(DRAFT) || 'null') as Partial<Draft> | null;
      if (draft) {
        if (draft.brief) setBrief((b) => ({ ...b, ...draft.brief }));
        if (draft.overrides) setOverrides(draft.overrides);
        if (draft.seed) setSeed(draft.seed);
        if (draft.template) setTemplateId(getTemplate(draft.template)?.id ?? null);
        if (draft.occasion) setOccasion(draft.occasion);
      }
    } catch {
      // Storage can be blocked or corrupt; the studio works without it.
    }
    const params = new URLSearchParams(window.location.search);
    const linked = getTemplate(params.get('template'));
    if (linked) {
      applyTemplate(linked);
      // Applied once. Left in the address, a refresh would undo a headline edited since.
      params.delete('template');
      const rest = params.toString();
      window.history.replaceState(null, '', window.location.pathname + (rest ? `?${rest}` : ''));
    }
    const wanted = STYLE_ALIASES[params.get('style') ?? ''];
    if (wanted) setStyle(wanted);
    const size = FORMATS.find((f) => f.id === params.get('format'));
    if (size) setFormat(size.id);
    setRestored(true);
    fetch('/api/ai-copy')
      .then((r) => r.json())
      .then((d) => setAiReady(Boolean(d.enabled)))
      .catch(() => {});
  }, [applyTemplate]);

  useEffect(() => {
    if (!restored || beforeSample) return;
    const { product, features, offer, price, ...brand } = brief;
    const draft: Draft = { brief: { product, features, offer, price }, overrides, seed, template: templateId, occasion };
    const data: Saved = { brief: brand, style, format, music, volume, theme, accent, logo: logo?.data ?? null, paid };
    try {
      localStorage.setItem(STORE, JSON.stringify(data));
      sessionStorage.setItem(DRAFT, JSON.stringify(draft));
    } catch {
      // Full or blocked storage only means settings are not remembered.
    }
  }, [restored, beforeSample, brief, overrides, seed, templateId, occasion, style, format, music, volume, theme, accent, logo, paid]);

  /* ------------------------------------------------------------- photos */

  const leaveSample = useCallback(() => {
    if (!beforeSample) return;
    setBrief(beforeSample);
    setOverrides({});
    setBeforeSample(null);
  }, [beforeSample]);

  const addFiles = useCallback(
    async (files: File[], sample = false) => {
      setMessage(null);
      const images = files.filter((f) => f.type.startsWith('image/') || /\.(jpe?g|png|webp|jfif|avif)$/i.test(f.name));
      if (!images.length) {
        if (files.length) setMessage('Please choose image files (JPG, PNG or WebP).');
        return;
      }
      // Your own photo replaces the sample and its wording, rather than mixing with it.
      const current = beforeSample && !sample ? [] : photos;
      const room = MAX_PHOTOS - current.length;
      if (images.length > room) setMessage(`You can use up to ${MAX_PHOTOS} photos, so only the first ones were added.`);
      setLoadingPhotos(true);
      const added: Photo[] = [];
      for (const file of images.slice(0, room)) {
        if (file.size > MAX_BYTES) {
          setMessage(`${file.name} is larger than 25 MB.`);
          continue;
        }
        try {
          const original = await loadPhoto(file);
          added.push({
            id: crypto.randomUUID(),
            name: file.name,
            thumb: URL.createObjectURL(file),
            original,
            cut: removeBackdrop(original),
            useCut: false,
          });
        } catch (err) {
          setMessage(`${file.name}: ${(err as Error).message}`);
        }
      }
      setLoadingPhotos(false);
      if (!added.length) return;
      if (!sample) leaveSample();
      if (!current.length) setPins(suggestPins({ canvas: added[0].original, cutout: false }));
      if (current !== photos) photos.forEach((p) => URL.revokeObjectURL(p.thumb));
      setPhotos([...current, ...added]);
    },
    [photos, beforeSample, leaveSample]
  );

  useEffect(() => {
    if (!lengthTouched) setDuration(defaultDuration(style, photos.length));
  }, [lengthTouched, style, photos.length]);

  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const files = Array.from(e.clipboardData?.files ?? []);
      if (files.length) {
        e.preventDefault();
        void addFiles(files);
      }
    };
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, [addFiles]);

  const updatePhotos = (next: Photo[]) => {
    const before = photos[0];
    const now = next[0];
    if (now && (before?.id !== now.id || before.useCut !== now.useCut)) {
      setPins(suggestPins({ canvas: now.useCut && now.cut ? now.cut : now.original, cutout: now.useCut }));
    }
    photos.filter((p) => !next.some((n) => n.id === p.id)).forEach((p) => URL.revokeObjectURL(p.thumb));
    setPhotos(next);
    if (!next.length) leaveSample();
  };

  const addFromUrl = async () => {
    const target = url.trim();
    if (!target) return;
    setMessage(null);
    setLoadingPhotos(true);
    try {
      const res = await fetch(`/api/fetch-image?url=${encodeURIComponent(target)}`);
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || 'That image link did not work.');
      }
      const blob = await res.blob();
      await addFiles([new File([blob], 'linked-photo.jpg', { type: blob.type })]);
      setUrl('');
    } catch (err) {
      setMessage((err as Error).message);
    } finally {
      setLoadingPhotos(false);
    }
  };

  const useSample = async () => {
    setLoadingPhotos(true);
    try {
      const blob = await (await fetch('/burger-and-fries.jpg')).blob();
      await addFiles([new File([blob], 'sample-burger.jpg', { type: 'image/jpeg' })], true);
      setBeforeSample(brief);
      setBrief(SAMPLE);
      setOverrides({});
    } catch {
      setMessage('The sample photo could not be loaded.');
    } finally {
      setLoadingPhotos(false);
    }
  };

  /* --------------------------------------------------------- derived ad */

  const loaded: LoadedPhoto[] = useMemo(
    () => photos.map((p) => (p.useCut && p.cut ? { canvas: p.cut, cutout: true } : { canvas: p.original, cutout: false })),
    [photos]
  );

  /** The visitor's facts, with the template's type of product standing in until they choose one. */
  const facts: BriefInput = useMemo(() => {
    const category = getTemplate(templateId)?.category;
    return category && brief.category === 'general' ? { ...brief, category } : brief;
  }, [brief, templateId]);

  const copy: AdCopy = useMemo(() => {
    const base = writeCopy(facts, seed, { template: getTemplate(templateId), occasion });
    const merged = { ...base, ...overrides };
    return { ...merged, sub: missingProduct(facts.product, [merged.hook, merged.hookAccent]), callouts: applyPins(base.callouts, pins) };
  }, [facts, seed, overrides, pins, templateId, occasion]);

  const palette = useMemo(() => {
    if (accent) return paletteFromAccent(accent, theme);
    return loaded[0] ? autoPalette(loaded[0].canvas, theme) : paletteFromAccent('#e0a23b', theme);
  }, [loaded, accent, theme]);

  const project: AdProject = useMemo(
    () => ({ style, format, duration, copy, palette, theme, paid, bigOffer: templateId === 'sale' }),
    [style, format, duration, copy, palette, theme, paid, templateId]
  );
  const shown = useDeferredValue(project);

  const assets: StudioAssets | null = useMemo(
    () => (loaded.length && fontsReady ? { photos: loaded, logo: logo?.canvas ?? null, fonts } : null),
    [loaded, logo, fontsReady]
  );

  // Canvas text silently falls back if a web font is not loaded yet, so load the exact glyphs first.
  const allText = [copy.hook, copy.hookAccent, copy.sub, copy.brand, copy.cta, copy.link, copy.offer, copy.price, brief.features].join(' ');
  useEffect(() => {
    let live = true;
    const glyphs = `${allText} 0123456789→`;
    Promise.all([
      document.fonts.load(`700 40px ${fonts.display}`, glyphs),
      document.fonts.load(`italic 700 40px ${fonts.display}`, glyphs),
      ...[500, 600, 700, 800].map((w) => document.fonts.load(`${w} 40px ${fonts.sans}`, glyphs)),
    ])
      .catch(() => {})
      .then(() => live && setFontsReady(true));
    return () => {
      live = false;
    };
  }, [allText]);

  useEffect(() => {
    let live = true;
    buildSoundtrack({ music, volume, custom: customTrack?.buffer, voice }, duration)
      .then((b) => live && setSoundtrack(b))
      .catch(() => live && setSoundtrack(null));
    return () => {
      live = false;
    };
  }, [music, volume, customTrack, voice, duration]);

  const set = <K extends keyof BriefInput>(key: K, value: BriefInput[K]) => setBrief((b) => ({ ...b, [key]: value }));
  const featureCount = parseFeatures(brief.features).length;

  const improveWithAi = async () => {
    if (!photos[0] || aiBusy) return;
    if (!brief.product.trim() && !brief.features.trim()) {
      setAiNote('Type the product name or a feature first. AI only uses facts you give it.');
      return;
    }
    setAiNote(null);
    // Spare suggestions from the last answer are used up before asking again.
    const about = JSON.stringify([photos[0].id, brief.product, brief.features, brief.brand, brief.category, brief.tone]);
    if (spare.current.about === about && spare.current.headlines.length) {
      const [next, ...rest] = spare.current.headlines;
      spare.current = { about, headlines: rest };
      setOverrides({ hook: next.hook, hookAccent: next.hookAccent });
      return;
    }
    setAiBusy(true);
    try {
      const source = loaded[0].canvas;
      const scale = Math.min(1, 640 / Math.max(source.width, source.height));
      const small = document.createElement('canvas');
      small.width = Math.round(source.width * scale);
      small.height = Math.round(source.height * scale);
      const ctx = small.getContext('2d')!;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, small.width, small.height);
      ctx.drawImage(source, 0, 0, small.width, small.height);
      const res = await fetch('/api/ai-copy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image: small.toDataURL('image/jpeg', 0.8).split(',')[1], brief }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      // Only the headline and the pointer positions change. The product name and features stay as typed.
      const ideas: Headline[] = data.headlines;
      const fresh = ideas.filter((h) => h.hook !== copy.hook || h.hookAccent !== copy.hookAccent);
      const [next, ...rest] = fresh.length ? fresh : ideas;
      spare.current = { about, headlines: rest };
      setOverrides({ hook: next.hook, hookAccent: next.hookAccent });
      setPins((old) => old.map((p, i) => data.pins[i] ?? p));
    } catch (err) {
      setAiNote((err as Error).message || 'AI writing is busy. The built-in writer still works.');
    } finally {
      setAiBusy(false);
    }
  };

  const newAd = () => {
    if (!window.confirm('Start a new ad? This removes the photos and wording. Your brand stays.')) return;
    photos.forEach((p) => URL.revokeObjectURL(p.thumb));
    setPhotos([]);
    setPins([]);
    setBrief({ ...(beforeSample ?? brief), ...EMPTY_DRAFT });
    setBeforeSample(null);
    setOverrides({});
    setSeed(0);
    setAdNumber((n) => n + 1);
    setTemplateId(null);
    setOccasion('');
    setVoice(null);
    setLengthTouched(false);
    setMessage(null);
    window.scrollTo({ top: 0 });
  };

  const reset = () => {
    if (!window.confirm('Clear everything, including your saved brand, logo and settings?')) return;
    photos.forEach((p) => URL.revokeObjectURL(p.thumb));
    setPhotos([]);
    setPins([]);
    setBeforeSample(null);
    setSeed(0);
    setAdNumber((n) => n + 1);
    setLengthTouched(false);
    setTemplateId(null);
    setOccasion('');
    setBrief(EMPTY_BRIEF);
    setOverrides({});
    setAccent(null);
    setLogo(null);
    setTheme('dark');
    setVoice(null);
    setCustomTrack(null);
    setPaid(false);
    setMusic('upbeat');
  };

  const calloutLabels = copy.callouts.map((c) => c.title);
  const examples = template?.examples;

  /** The most useful missing fact, or nothing. */
  const missing = (() => {
    if (!photos.length) return null;
    if (template?.needs === 'offer' && !brief.offer.trim() && !brief.price.trim()) return 'Type your real offer or price below, such as 20% off. It goes on the badge, and Videlto never makes one up.';
    if (template?.needs === 'brand') return brief.brand.trim() || logo ? null : 'Type your shop name under Brand, so people know who is open.';
    if (!brief.product.trim()) return 'Type the product name and two or three features. Without them the ad is only a photo and a general headline.';
    return null;
  })();

  /** Shown until there is a photo, and matched to the chosen template or style. */
  const example = templateId ? `template-${templateId}` : style;

  return (
    <div className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 pt-6 pb-8 sm:pt-10 sm:pb-10">
      <div className="mb-6 sm:mb-10 grid gap-3 lg:grid-cols-[1.35fr_1fr] lg:items-end lg:gap-12">
        <h1 className="text-balance text-3xl font-extrabold leading-[1.02] tracking-[-0.025em] text-ink sm:text-6xl">Make a video ad from your photos</h1>
        <div className="space-y-2 lg:pb-1">
          <p className="text-sm leading-relaxed text-ink/85 sm:text-base">Add a photo, type a few words, download an MP4. Free, no account, no watermark.</p>
          <p className="flex items-center gap-1.5 text-xs text-ink/85">
            <Lock className="h-3.5 w-3.5 shrink-0" />
            Videos are made on your device. Your photos are not uploaded.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        <div className="lg:col-span-5 lg:order-2 lg:sticky lg:top-20 space-y-3">
          <div role="group" aria-label="Video size" className="grid grid-cols-4 gap-2">
            {FORMATS.map((f) => (
              <button
                key={f.id}
                type="button"
                aria-pressed={format === f.id}
                onClick={() => setFormat(f.id)}
                title={f.use}
                className={`py-2 rounded-xl border text-center ${
                  format === f.id ? 'bg-ink text-white border-ink' : 'bg-white text-ink border-border hover:border-border-strong'
                }`}
              >
                <span className="block text-xs font-bold">{f.id}</span>
                <span className="block text-[11px] opacity-80">{f.label}</span>
              </button>
            ))}
          </div>
          {assets ? (
            <PreviewPlayer project={shown} assets={assets} soundtrack={soundtrack} paused={exporting} />
          ) : (
            <figure className="rounded-3xl bg-white p-3 text-center shadow-card">
              <AutoVideo
                key={example}
                src={`/showcase/${example}.mp4`}
                poster={`/showcase/${example}.jpg`}
                label={`Example ad in the ${template?.name ?? 'chosen'} ${template ? 'template' : 'style'}`}
                className="mx-auto block aspect-[9/16] h-[42vh] max-w-full rounded-2xl bg-ink object-cover lg:h-[max(260px,calc(100vh-385px))]"
              />
              <figcaption className="pt-3 text-sm text-ink-secondary">
                <span className="font-semibold text-ink">This is an example.</span> Add a photo and your ad plays here.
              </figcaption>
            </figure>
          )}
          <ExportPanel key={adNumber} project={project} assets={assets} soundtrack={soundtrack} brief={facts} onBusyChange={setExporting} onAddPhoto={() => fileRef.current?.click()} />
        </div>

        <div className="lg:col-span-7 lg:order-1 space-y-5">
          <Card title="Start from a template" hint="Optional. Sets the style, music and headline. Your brand stays the same.">
            <div role="group" aria-label="Ad template" className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {TEMPLATES.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  aria-pressed={templateId === t.id}
                  onClick={() => applyTemplate(t)}
                  className={`p-3 rounded-2xl border text-left ${templateId === t.id ? 'border-ink ring-1 ring-ink bg-canvas-subtle/50' : 'border-border bg-white hover:border-border-strong'}`}
                >
                  <span className="block text-sm font-bold text-ink">{t.name}</span>
                  <span className="block text-xs text-ink-secondary mt-0.5">{t.what}</span>
                </button>
              ))}
            </div>
            {templateId === 'festival' && (
              <Label text="Festival or occasion">
                <input className={field} list="occasions" maxLength={24} value={occasion} onChange={(e) => setOccasion(e.target.value)} placeholder="Diwali" />
                <datalist id="occasions">
                  {OCCASIONS.map((o) => (
                    <option key={o} value={o} />
                  ))}
                </datalist>
              </Label>
            )}
            {template && (
              <button
                type="button"
                onClick={() => {
                  setTemplateId(null);
                  setOverrides({});
                  setSeed(0);
                }}
                className="py-1 text-xs font-semibold text-ink-secondary underline underline-offset-4 hover:text-ink"
              >
                Stop using this template
              </button>
            )}
          </Card>

          <Card title="1. Photos" hint={`Up to ${MAX_PHOTOS}. The first one is the main shot.`}>
            <input
              ref={fileRef}
              type="file"
              multiple
              accept="image/*"
              aria-label="Choose product photos"
              className="sr-only"
              onChange={(e) => {
                void addFiles(Array.from(e.target.files ?? []));
                e.target.value = '';
              }}
            />
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragging(false);
                void addFiles(Array.from(e.dataTransfer.files));
              }}
              className={`rounded-2xl border-2 border-dashed p-5 text-center space-y-3 ${dragging ? 'border-ink bg-canvas-subtle' : 'border-border-strong bg-canvas-subtle/30'}`}
            >
              <div className="flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  disabled={loadingPhotos || photos.length >= MAX_PHOTOS}
                  onClick={() => fileRef.current?.click()}
                  className="btn-glossy px-5 py-3 rounded-xl text-sm font-semibold inline-flex items-center gap-2"
                >
                  {loadingPhotos ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                  {photos.length ? 'Add another photo' : 'Choose photos'}
                </button>
                {!photos.length && (
                  <button type="button" disabled={loadingPhotos} onClick={useSample} className="px-5 py-3 rounded-xl border border-border bg-white text-sm font-semibold text-ink">
                    Try a sample
                  </button>
                )}
              </div>
              <p className="text-xs text-ink-secondary">You can also drag photos here or paste them.</p>
            </div>

            {photos.length > 0 && (
              <ul className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {photos.map((p, i) => (
                  <li key={p.id} className="rounded-2xl border border-border overflow-hidden bg-white">
                    <div className="relative aspect-[4/3] bg-canvas-subtle">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={p.thumb} alt={p.name} className="w-full h-full object-contain" />
                      <button
                        type="button"
                        aria-label={`Remove ${p.name}`}
                        onClick={() => updatePhotos(photos.filter((x) => x.id !== p.id))}
                        className="absolute top-1.5 right-1.5 w-8 h-8 rounded-full bg-white border border-border flex items-center justify-center shadow-sm"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="p-2 space-y-1.5 text-xs">
                      {i === 0 ? (
                        <span className="inline-flex items-center gap-1 font-semibold text-ink">
                          <Star className="w-3.5 h-3.5 fill-current" /> Main photo
                        </span>
                      ) : (
                        <button type="button" onClick={() => updatePhotos([p, ...photos.filter((x) => x.id !== p.id)])} className="font-semibold text-ink underline">
                          Make main
                        </button>
                      )}
                      {p.cut && (
                        <label className="flex items-center gap-1.5 text-ink-secondary">
                          <input type="checkbox" checked={p.useCut} onChange={(e) => updatePhotos(photos.map((x) => (x.id === p.id ? { ...x, useCut: e.target.checked } : x)))} />
                          Remove background
                        </label>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}

            <form
              onSubmit={(e) => {
                e.preventDefault();
                void addFromUrl();
              }}
              className="flex items-center gap-2"
            >
              <Link2 className="w-4 h-4 text-ink-muted shrink-0" />
              <input type="url" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="Or paste an image link" aria-label="Image link" className={field} />
              <button type="submit" disabled={!url.trim() || loadingPhotos || photos.length >= MAX_PHOTOS} className="px-4 py-2.5 rounded-xl border border-border bg-white text-sm font-semibold disabled:opacity-50">
                Add
              </button>
            </form>
            {beforeSample && (
              <p className="text-sm text-ink bg-canvas-subtle rounded-xl p-3">This is a sample ad. Add your own photo and it replaces the sample, including the wording.</p>
            )}
            {message && (
              <p role="alert" className="text-sm text-rose-800 bg-rose-50 border border-rose-200 rounded-xl p-3">
                {message}
              </p>
            )}
          </Card>

          <Card title="2. Style">
            <div role="group" aria-label="Ad style" className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {STYLES.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  aria-pressed={style === s.id}
                  onClick={() => {
                    setStyle(s.id);
                  }}
                  className={`p-4 rounded-2xl border text-left ${style === s.id ? 'border-ink ring-1 ring-ink bg-canvas-subtle/50' : 'border-border bg-white hover:border-border-strong'}`}
                >
                  <span className="block text-sm font-bold text-ink">{s.name}</span>
                  <span className="block text-xs text-ink-secondary mt-1">{s.what}</span>
                </button>
              ))}
            </div>
            <Label text="Length" note={`${duration} seconds`}>
              <input type="range" min={6} max={20} step={1} value={duration} onChange={(e) => {
                  setLengthTouched(true);
                  setDuration(Number(e.target.value));
                }} className="w-full accent-ink" />
            </Label>
            {format === '9:16' && (
              <label className="flex items-start gap-2 text-xs text-ink-secondary">
                <input type="checkbox" checked={paid} onChange={(e) => setPaid(e.target.checked)} className="mt-0.5 h-4 w-4 accent-ink" />
                <span>
                  <strong className="text-ink">This is a paid ad.</strong> Keeps text above the button that apps add to paid ads.
                </span>
              </label>
            )}
          </Card>

          <Card title="3. Words" hint="The preview updates as you type. Nothing is made up about your product.">
            {missing && <p className="text-sm text-ink bg-amber-50 border border-amber-200 rounded-xl p-3">{missing}</p>}
            <div className="grid sm:grid-cols-2 gap-4">
              <Label text={templateId === 'now-open' ? 'What you are' : 'Product name'}>
                <input className={field} maxLength={48} value={brief.product} onChange={(e) => set('product', e.target.value)} placeholder={examples?.product ?? 'Handmade leather wallet'} />
              </Label>
              <Label text="Type of product">
                <select className={field} value={brief.category} onChange={(e) => set('category', e.target.value as CategoryId)}>
                  {CATEGORIES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </Label>
            </div>
            <Label text="Features" note="one per line, up to 4. Add a short note after a colon.">
              <textarea
                className={`${field} resize-y`}
                rows={4}
                maxLength={400}
                value={brief.features}
                onChange={(e) => set('features', e.target.value)}
                placeholder={examples?.features ?? 'Full-grain leather: Ages beautifully\nHolds 8 cards\nHand stitched'}
              />
            </Label>
            {/* A template brings its own headlines, so tone would do nothing. */}
            {!template && (
              <div className="space-y-1.5">
                <span className="text-xs font-semibold text-ink">Tone</span>
                <Choice<ToneId>
                  label="Tone"
                  options={TONES}
                  value={brief.tone}
                  onChange={(t) => {
                    set('tone', t);
                    setOverrides({});
                    if (music !== 'none' && music !== 'custom') setMusic(toneToMusic(t));
                  }}
                />
              </div>
            )}
            <div className="rounded-2xl border border-border bg-canvas-subtle/40 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-ink">Headline</span>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setOverrides({});
                      setSeed((s) => s + 1);
                    }}
                    className="px-3 py-2 rounded-xl border border-border bg-white text-xs font-semibold inline-flex items-center gap-1.5"
                  >
                    <Dices className="w-3.5 h-3.5" /> New idea
                  </button>
                  {aiReady && (
                    <button
                      type="button"
                      onClick={improveWithAi}
                      disabled={!photos.length || aiBusy}
                      title="Sends your words and a small copy of your main photo to Google Gemini to suggest a headline"
                      className="px-3 py-2 rounded-xl border border-border bg-white text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-50"
                    >
                      {aiBusy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />} Write with AI
                    </button>
                  )}
                </div>
              </div>
              <div className="grid sm:grid-cols-2 gap-3">
                <input aria-label="Headline, first part" className={`${field} bg-white`} maxLength={60} value={copy.hook} onChange={(e) => setOverrides((o) => ({ ...o, hook: e.target.value }))} />
                <input aria-label="Headline, highlighted part" className={`${field} bg-white italic`} maxLength={60} value={copy.hookAccent} onChange={(e) => setOverrides((o) => ({ ...o, hookAccent: e.target.value }))} />
              </div>
              {aiNote && <p role="status" className="text-sm text-ink bg-amber-50 border border-amber-200 rounded-xl p-3">{aiNote}</p>}
              {aiReady && (
                <p className="text-xs text-ink-secondary">
                  Optional: “Write with AI” sends the words you typed and a small copy of your main photo to Google Gemini. It suggests a headline from your own facts and never changes your features.
                </p>
              )}
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <Label text="Offer" note="optional">
                <input className={field} maxLength={24} value={brief.offer} onChange={(e) => set('offer', e.target.value)} placeholder={examples?.offer || '20% off'} />
              </Label>
              <Label text="Price" note="optional">
                <input className={field} maxLength={16} value={brief.price} onChange={(e) => set('price', e.target.value)} placeholder="₹499 or $29" />
              </Label>
              <Label text="Button text">
                <input className={field} maxLength={28} value={brief.cta} onChange={(e) => set('cta', e.target.value)} placeholder={copy.cta} />
              </Label>
              <Label text="Website or @handle" note="optional">
                <input className={field} maxLength={40} value={brief.link} onChange={(e) => set('link', e.target.value)} placeholder="yourshop.com" />
              </Label>
            </div>
          </Card>

          {loaded[0] && featureCount > 0 && pins.length >= calloutLabels.length && (style === 'explainer' || loaded.length === 1) && (
            <Card
              title={style === 'explainer' ? '4. Pointers' : '4. Camera stops'}
              hint={style === 'explainer' ? 'Drag each number onto the feature it describes.' : 'The camera moves to each number as its feature appears. Drag them into place.'}
            >
              <PinEditor photo={loaded[0]} pins={pins} labels={calloutLabels} onMove={(i, pin) => setPins((all) => all.map((p, j) => (j === i ? pin : p)))} />
              <ol className="grid sm:grid-cols-2 gap-x-4 gap-y-1 text-xs text-ink-secondary list-decimal list-inside">
                {calloutLabels.map((l, i) => (
                  <li key={i}>{l}</li>
                ))}
              </ol>
            </Card>
          )}

          <Card title="Brand" hint="Remembered on this device for your next ad.">
            <div className="grid sm:grid-cols-2 gap-4">
              <Label text="Brand name">
                <input className={field} maxLength={32} value={brief.brand} onChange={(e) => set('brand', e.target.value)} placeholder="Your shop" />
              </Label>
              <div className="space-y-1.5">
                <span className="text-xs font-semibold text-ink">Logo</span>
                <div className="flex items-center gap-2">
                  <label className="px-4 py-2.5 rounded-xl border border-border bg-white text-sm font-semibold cursor-pointer focus-within:ring-1 focus-within:ring-ink">
                    {logo ? 'Change' : 'Upload'}
                    <input
                      type="file"
                      accept="image/png,image/webp,image/jpeg,image/svg+xml"
                      className="sr-only"
                      onChange={async (e) => {
                        const f = e.target.files?.[0];
                        e.target.value = '';
                        if (!f) return;
                        try {
                          const canvas = await loadPhoto(f, 600);
                          setLogo({ canvas, data: canvas.toDataURL('image/png') });
                        } catch (err) {
                          setMessage((err as Error).message);
                        }
                      }}
                    />
                  </label>
                  {logo && (
                    <>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={logo.data} alt="Your logo" className="h-9 max-w-[90px] object-contain rounded bg-stone-300 p-1" />
                      <button type="button" onClick={() => setLogo(null)} className="text-xs font-semibold underline">
                        Remove
                      </button>
                    </>
                  )}
                </div>
              </div>
              <div className="space-y-1.5">
                <span className="text-xs font-semibold text-ink">Colour</span>
                <div className="flex items-center gap-2">
                  <input type="color" aria-label="Accent colour" value={palette.accent} onChange={(e) => setAccent(e.target.value)} className="w-12 h-10 rounded-lg border border-border bg-white p-1" />
                  <button type="button" onClick={() => setAccent(null)} aria-pressed={!accent} className={`px-3 py-2.5 rounded-xl border text-xs font-semibold ${accent ? 'bg-white border-border' : 'bg-ink text-white border-ink'}`}>
                    Match photo
                  </button>
                </div>
              </div>
              <div className="space-y-1.5">
                <span className="text-xs font-semibold text-ink">Background</span>
                <Choice<ThemeId> label="Background" options={[{ id: 'dark', label: 'Dark' }, { id: 'light', label: 'Light' }]} value={theme} onChange={setTheme} />
              </div>
            </div>
          </Card>

          <Card title="Sound" hint="Built-in tracks are generated on your device and free to use anywhere.">
            <Choice<MusicId>
              label="Music"
              options={customTrack ? [...TRACKS, { id: 'custom', label: customTrack.name.slice(0, 18) }] : TRACKS}
              value={music}
              onChange={setMusic}
            />
            {music !== 'none' && (
              <Label text="Music volume">
                <input type="range" min={0.1} max={1} step={0.05} value={volume} onChange={(e) => setVolume(Number(e.target.value))} className="w-full accent-ink" />
              </Label>
            )}
            <div className="flex flex-wrap items-center gap-2">
              <label className="px-3 py-2 rounded-xl border border-border bg-white text-xs font-semibold cursor-pointer hover:bg-canvas-subtle focus-within:ring-1 focus-within:ring-ink">
                Use my own music
                <input
                  type="file"
                  accept="audio/*"
                  className="sr-only"
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    e.target.value = '';
                    if (!f) return;
                    try {
                      setCustomTrack({ name: f.name, buffer: await decodeAudio(f) });
                      setMusic('custom');
                    } catch (err) {
                      setMessage((err as Error).message);
                    }
                  }}
                />
              </label>
              <VoiceRecorder voice={voice} maxSeconds={duration} onChange={setVoice} onError={setMessage} />
            </div>
          </Card>

          <div className="flex flex-wrap gap-3">
            <button type="button" onClick={newAd} className="px-4 py-2.5 rounded-xl border border-border bg-white text-sm font-semibold text-ink inline-flex items-center gap-2 hover:border-ink">
              <RotateCcw className="w-4 h-4" /> New ad, same brand
            </button>
            <button type="button" onClick={reset} className="px-2 py-2.5 text-sm font-semibold text-ink-secondary underline underline-offset-4 hover:text-ink">
              Clear everything
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
