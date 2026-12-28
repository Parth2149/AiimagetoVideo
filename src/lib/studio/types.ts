/** Shared types for the in-browser ad studio. Nothing in this folder talks to a server. */

export type StyleId = 'explainer' | 'spotlight' | 'story';
export type FormatId = '9:16' | '4:5' | '1:1' | '16:9';
export type ToneId = 'punchy' | 'luxury' | 'warm' | 'direct';
export type CategoryId =
  | 'food'
  | 'fashion'
  | 'beauty'
  | 'tech'
  | 'home'
  | 'auto'
  | 'service'
  | 'general';
export type MusicId = 'none' | 'upbeat' | 'chill' | 'luxe' | 'energy' | 'custom';
export type ThemeId = 'dark' | 'light';

export interface SafeArea {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

export interface FormatSpec {
  id: FormatId;
  label: string;
  use: string;
  width: number;
  height: number;
  /** Space kept clear of text, in output pixels, because app UI covers it. */
  safe: SafeArea;
}

export const FORMATS: FormatSpec[] = [
  {
    id: '9:16',
    label: 'Vertical',
    use: 'Reels, TikTok, Shorts, Status',
    width: 1080,
    height: 1920,
    safe: { top: 200, right: 90, bottom: 370, left: 90 },
  },
  {
    id: '4:5',
    label: 'Portrait',
    use: 'Instagram & Facebook feed',
    width: 1080,
    height: 1350,
    safe: { top: 70, right: 70, bottom: 70, left: 70 },
  },
  {
    id: '1:1',
    label: 'Square',
    use: 'Marketplace, LinkedIn, X',
    width: 1080,
    height: 1080,
    safe: { top: 56, right: 60, bottom: 56, left: 60 },
  },
  {
    id: '16:9',
    label: 'Landscape',
    use: 'YouTube, websites, TV',
    width: 1920,
    height: 1080,
    safe: { top: 80, right: 100, bottom: 80, left: 100 },
  },
];

export function getFormat(id: FormatId): FormatSpec {
  return FORMATS.find((f) => f.id === id) ?? FORMATS[0];
}

export interface Callout {
  title: string;
  note: string;
  /** Pin position on the hero photo, 0..1. */
  x: number;
  y: number;
}

export interface AdCopy {
  brand: string;
  eyebrow: string;
  hook: string;
  hookAccent: string;
  sub: string;
  points: string[];
  callouts: Callout[];
  offer: string;
  price: string;
  cta: string;
  link: string;
}

export interface Palette {
  bg: string;
  glow: string;
  accent: string;
  onAccent: string;
  text: string;
  muted: string;
  card: string;
  cardText: string;
}

export interface AdProject {
  style: StyleId;
  format: FormatId;
  /** Seconds. */
  duration: number;
  copy: AdCopy;
  palette: Palette;
  theme: ThemeId;
  /** Leaves extra room for the button and caption that apps add to paid vertical ads. */
  paid?: boolean;
  /** Spotlight only: a larger offer badge that is there from the first frame. */
  bigOffer?: boolean;
}

/** Widely used margins for paid 9:16 ads: about 14% at the top and 35% at the bottom. */
const PAID_VERTICAL: SafeArea = { top: 270, right: 120, bottom: 672, left: 120 };

export function safeArea(project: Pick<AdProject, 'format' | 'paid'>): SafeArea {
  return project.paid && project.format === '9:16' ? PAID_VERTICAL : getFormat(project.format).safe;
}

export interface LoadedPhoto {
  canvas: HTMLCanvasElement;
  /** True once a plain backdrop has been removed, so it is drawn without a card. */
  cutout: boolean;
}

export interface StudioFonts {
  display: string;
  sans: string;
}

export interface StudioAssets {
  photos: LoadedPhoto[];
  logo: HTMLCanvasElement | null;
  fonts: StudioFonts;
}
