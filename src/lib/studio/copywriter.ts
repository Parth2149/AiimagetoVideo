import type { AdTemplate } from './templates';
import type { AdCopy, Callout, CategoryId, StyleId, ToneId } from './types';

/**
 * Offline copywriter. It only rearranges what the user typed around proven hook
 * shapes, and never invents facts about a product (no made-up ratings, specs or claims).
 */

export interface BriefInput {
  product: string;
  brand: string;
  category: CategoryId;
  tone: ToneId;
  /** One feature per line or comma separated. "Title: note" is supported. */
  features: string;
  offer: string;
  price: string;
  cta: string;
  link: string;
}

export const EMPTY_BRIEF: BriefInput = {
  product: '',
  brand: '',
  category: 'general',
  tone: 'punchy',
  features: '',
  offer: '',
  price: '',
  cta: '',
  link: '',
};

export const CATEGORIES: { id: CategoryId; label: string }[] = [
  { id: 'general', label: 'Any product' },
  { id: 'food', label: 'Food & drink' },
  { id: 'fashion', label: 'Fashion & jewellery' },
  { id: 'beauty', label: 'Beauty & wellness' },
  { id: 'tech', label: 'Electronics' },
  { id: 'home', label: 'Home & decor' },
  { id: 'auto', label: 'Vehicles' },
  { id: 'service', label: 'Local service' },
];

export const TONES: { id: ToneId; label: string }[] = [
  { id: 'punchy', label: 'Punchy' },
  { id: 'luxury', label: 'Luxury' },
  { id: 'warm', label: 'Warm' },
  { id: 'direct', label: 'Direct offer' },
];

type Hook = [plain: string, accent: string];

const TONE_HOOKS: Record<ToneId, Hook[]> = {
  punchy: [
    ['Stop scrolling.', 'Meet {p}'],
    ['Say hello to', '{p}'],
    ['This is', '{p}'],
    ['Your next favourite:', '{p}'],
    ['One look.', 'You’ll want it'],
  ],
  luxury: [
    ['Introducing', '{p}'],
    ['The art of', '{p}'],
    ['Quietly', 'extraordinary'],
    ['Designed to be', 'noticed'],
    ['Simply,', '{p}'],
  ],
  warm: [
    ['Made for', 'moments like this'],
    ['A little joy:', '{p}'],
    ['Bring home', '{p}'],
    ['Good days start with', '{p}'],
    ['For the people', 'you love'],
  ],
  direct: [
    ['Looking for', '{p}?'],
    ['Get yours:', '{p}'],
    ['Ready when you are:', '{p}'],
    ['{p}', 'is here'],
    ['Don’t miss', '{p}'],
  ],
};

const CATEGORY_HOOKS: Record<CategoryId, Hook[]> = {
  general: [
    ['Look closer at', '{p}'],
    ['Everything you want in', '{p}'],
  ],
  food: [
    ['Hungry yet?', 'Try {p}'],
    ['Today’s craving:', '{p}'],
    ['Save room for', '{p}'],
  ],
  fashion: [
    ['Wear it', 'your way'],
    ['Your new signature:', '{p}'],
    ['Finish the look with', '{p}'],
  ],
  beauty: [
    ['Your daily ritual,', 'upgraded'],
    ['Make time for', '{p}'],
    ['Glow on', 'your terms'],
  ],
  tech: [
    ['Upgrade your', 'everyday'],
    ['Meet the new', '{p}'],
    ['Built around', 'your day'],
  ],
  home: [
    ['Make your space', 'feel like you'],
    ['Come home to', '{p}'],
    ['The finishing touch:', '{p}'],
  ],
  auto: [
    ['Take the wheel of', '{p}'],
    ['Your next drive:', '{p}'],
    ['Ready for', 'the road'],
  ],
  service: [
    ['Leave it to', '{b}'],
    ['Need a hand?', 'Call {b}'],
    ['Book', '{p} today'],
  ],
};

const EYEBROWS: Record<CategoryId, string[]> = {
  general: ['Now available', 'Take a closer look', 'New in'],
  food: ['On the menu', 'Freshly featured', 'Today’s pick'],
  fashion: ['New in', 'The edit', 'Style notes'],
  beauty: ['The ritual', 'New in', 'Everyday care'],
  tech: ['Now available', 'A closer look', 'New gear'],
  home: ['For your home', 'New in', 'The details'],
  auto: ['Now available', 'Take a closer look', 'On the road'],
  service: ['Book now', 'At your service', 'Local & ready'],
};

const CTAS: Record<CategoryId, string[]> = {
  general: ['Shop now', 'Get yours today', 'Learn more'],
  food: ['Order now', 'Order today', 'Visit us today'],
  fashion: ['Shop the look', 'Shop now', 'Find your size'],
  beauty: ['Shop now', 'Start your ritual', 'Try it today'],
  tech: ['Shop now', 'See it in action', 'Get yours today'],
  home: ['Shop now', 'Bring it home', 'See the range'],
  auto: ['Book a test drive', 'Enquire now', 'See the details'],
  service: ['Book now', 'Get a quote', 'Call today'],
};

/** Neutral prompts used only until the user types real features. */
const HASHTAGS: Record<CategoryId, string[]> = {
  general: ['newarrival', 'shopsmall', 'productspotlight', 'musthave', 'shoponline', 'smallbusiness'],
  food: ['foodie', 'instafood', 'foodlover', 'foodreels', 'eatlocal', 'nowserving'],
  fashion: ['ootd', 'fashionreels', 'styleinspo', 'newcollection', 'shopthelook', 'fashionfinds'],
  beauty: ['beautyreels', 'skincareroutine', 'selfcare', 'beautyfinds', 'glowup', 'beautytok'],
  tech: ['techtok', 'gadgets', 'techreels', 'newtech', 'gadgetlover', 'techfinds'],
  home: ['homedecor', 'interiorinspo', 'homefinds', 'cozyhome', 'homestyle', 'decorideas'],
  auto: ['carsofinstagram', 'carreels', 'autolovers', 'testdrive', 'carlovers', 'drivetime'],
  service: ['localbusiness', 'supportlocal', 'smallbusiness', 'booknow', 'nearme', 'localservices'],
};

function pick<T>(list: T[], seed: number): T {
  return list[((seed % list.length) + list.length) % list.length];
}

function clean(s: string): string {
  return s.replace(/\s+/g, ' ').trim();
}

function capitalise(s: string): string {
  return s ? s[0].toUpperCase() + s.slice(1) : s;
}

export function parseFeatures(raw: string): { title: string; note: string }[] {
  const parts = raw.includes('\n') ? raw.split('\n') : raw.split(/[,;•]/);
  return parts
    .map((p) => clean(p.replace(/^\s*(?:[-*•]|\d+[.)])\s*/, '')))
    .filter(Boolean)
    .slice(0, 6)
    .map((p) => {
      const m = p.match(/^(.{2,40}?)\s*(?::|–|—| - )\s*(.+)$/);
      return m ? { title: capitalise(clean(m[1])), note: clean(m[2]) } : { title: capitalise(p), note: '' };
    });
}

/** Replaces {p}/{b}/{o} and drops hooks that need a value the user has not given. */
function fill(hook: Hook, product: string, brand: string, occasion = ''): Hook | null {
  const joined = hook.join(' ');
  if ((joined.includes('{b}') && !brand) || (joined.includes('{p}') && !product) || (joined.includes('{o}') && !occasion)) return null;
  const [plain, accent] = hook.map((h) => h.replace('{p}', () => product).replace('{b}', () => brand).replace('{o}', () => occasion));
  return [capitalise(plain), accent];
}

/** Used until a product is named. They say nothing specific, so they are true of anything. */
const OPEN_HOOKS: Hook[] = [
  ['Take a', 'closer look'],
  ['See it', 'up close'],
  ['Made to be', 'noticed'],
];

/** The kind of ad the visitor picked, and the festival or day it is for. */
export interface TemplateChoice {
  template: AdTemplate | null;
  occasion?: string;
}

export function hookIdeas(b: BriefInput, choice?: TemplateChoice): Hook[] {
  const product = clean(b.product);
  if (choice?.template) {
    return choice.template.hooks.map((h) => fill(h, product, clean(b.brand), clean(choice.occasion ?? ''))).filter((h): h is Hook => h !== null);
  }
  const all = [...CATEGORY_HOOKS[b.category], ...TONE_HOOKS[b.tone]];
  const ideas = all.map((h) => fill(h, product, clean(b.brand))).filter((h): h is Hook => h !== null);
  return product ? ideas : [...OPEN_HOOKS, ...ideas];
}

/** The product name when the headline does not already say it, so every ad names the product. */
export function missingProduct(product: string, hook: [string, string]): string {
  const name = clean(product);
  return name && !hook.join(' ').toLowerCase().includes(name.toLowerCase()) ? capitalise(name) : '';
}

export function writeCopy(b: BriefInput, seed: number, choice?: TemplateChoice): AdCopy {
  const template = choice?.template;
  const product = clean(b.product);
  const features = parseFeatures(b.features);
  const hook = pick(hookIdeas(b, choice), seed);
  const callouts: Callout[] = features.slice(0, 4).map((f, i) => ({
    ...f,
    x: [0.33, 0.67, 0.33, 0.67][i],
    y: [0.35, 0.35, 0.65, 0.65][i],
  }));
  return {
    brand: clean(b.brand),
    eyebrow: template?.eyebrow ?? pick(EYEBROWS[b.category], seed),
    hook: hook[0],
    hookAccent: hook[1],
    sub: missingProduct(product, hook),
    points: features.slice(0, 3).map((f) => (f.note ? `${f.title}: ${f.note}` : f.title)),
    callouts,
    offer: clean(b.offer),
    price: clean(b.price),
    cta: clean(b.cta) || (template?.cta ?? pick(CTAS[b.category], seed)),
    link: clean(b.link),
  };
}

export function toneToMusic(tone: ToneId): 'upbeat' | 'chill' | 'luxe' | 'energy' {
  return ({ punchy: 'upbeat', luxury: 'luxe', warm: 'chill', direct: 'energy' } as const)[tone];
}

/** Long enough to read everything: a base length plus time for each extra photo. */
export function defaultDuration(style: StyleId, photos = 1): number {
  const base = style === 'spotlight' ? 8 : 10;
  return Math.min(20, base + Math.max(0, photos - 1) * 2);
}

function slugTag(s: string): string {
  return s.toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, '');
}

export function hashtags(b: BriefInput, limit = 8): string[] {
  const own = [b.brand, b.product].map(slugTag).filter((t) => t.length > 2 && t.length < 28);
  return Array.from(new Set([...own, ...HASHTAGS[b.category]])).slice(0, limit).map((t) => `#${t}`);
}

export function captions(b: BriefInput, copy?: Pick<AdCopy, 'cta' | 'hook' | 'hookAccent'>): string[] {
  const product = clean(b.product) || clean(b.brand) || 'our latest';
  const brand = clean(b.brand);
  const feats = parseFeatures(b.features);
  const cta = clean(b.cta) || copy?.cta || CTAS[b.category][0];
  const link = clean(b.link);
  const offer = clean(b.offer);
  const price = clean(b.price);
  const end = [cta, link].filter(Boolean).join(' → ');
  const deal = [offer, price && `Now ${price}`].filter(Boolean).join(' · ');
  const list = feats.map((f) => `✓ ${f.title}${f.note ? ` – ${f.note}` : ''}`).join('\n');
  const [h1, h2] = copy ? [copy.hook, copy.hookAccent] : hookIdeas(b)[0];
  const tags = hashtags(b).join(' ');
  const join = (...rows: (string | false)[]) => rows.filter(Boolean).join('\n\n');
  return [
    join(`${h1} ${h2}`, list, deal, end, tags),
    join(
      `${capitalise(product)}${brand && brand.toLowerCase() !== product.toLowerCase() ? ` by ${brand}` : ''}.${
        feats[0] ? ` ${feats.slice(0, 2).map((f) => f.title).join('. ')}.` : ''
      }`,
      [deal, end].filter(Boolean).join('\n'),
      tags
    ),
    join(`${capitalise(product)}: yes or no? Tell us in the comments 👇`, deal, end, tags),
  ];
}
