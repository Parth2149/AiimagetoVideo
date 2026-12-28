import type { CategoryId, MusicId, StyleId } from './types';

export type TemplateId = 'sale' | 'new-arrival' | 'festival' | 'menu-special' | 'now-open' | 'product-tour';

/**
 * A starting point for a common kind of ad. It sets the style, music and headline shape.
 * It never fills in an offer, price or feature: those are examples in the empty fields.
 */
export interface AdTemplate {
  id: TemplateId;
  name: string;
  what: string;
  style: StyleId;
  music: Exclude<MusicId, 'custom'>;
  /** Stands in, for hashtags, until the visitor chooses a type of product. */
  category?: CategoryId;
  eyebrow: string;
  cta: string;
  /** {p} product, {b} brand, {o} occasion. At least one must need none of them. */
  hooks: [string, string][];
  examples: { product: string; features: string; offer: string };
  /** The one fact this kind of ad is pointless without. */
  needs: 'product' | 'offer' | 'brand';
}

export const TEMPLATES: AdTemplate[] = [
  {
    id: 'sale',
    name: 'Sale',
    what: 'Your discount on a big badge',
    style: 'spotlight',
    music: 'energy',
    eyebrow: 'Special offer',
    cta: 'Shop the sale',
    hooks: [
      ['Now on sale:', '{p}'],
      ['The sale', 'is on'],
      ['Save on', '{p}'],
      ['Your reason to buy', '{p}'],
    ],
    examples: { product: 'Canvas backpack', features: 'Padded laptop sleeve\nTwo side pockets\nSale ends Sunday', offer: '20% off' },
    needs: 'offer',
  },
  {
    id: 'new-arrival',
    name: 'New arrival',
    what: 'A full-screen first look',
    style: 'story',
    music: 'luxe',
    eyebrow: 'New arrival',
    cta: 'See what’s new',
    hooks: [
      ['Just in:', '{p}'],
      ['Meet the new', '{p}'],
      ['Something new', 'is here'],
      ['First look at', '{p}'],
    ],
    examples: { product: 'Linen summer shirt', features: 'Four colours\nLoose fit\nSizes S to XXL', offer: '' },
    needs: 'product',
  },
  {
    id: 'festival',
    name: 'Festival offer',
    what: 'Diwali, Eid, Christmas or any day',
    style: 'spotlight',
    music: 'upbeat',
    eyebrow: 'Festive pick',
    cta: 'Order yours',
    hooks: [
      ['{o} special:', '{p}'],
      ['This {o},', 'share {p}'],
      ['Happy {o}', 'from {b}'],
      ['Time to', 'celebrate'],
    ],
    examples: { product: 'Mixed sweets box', features: 'Box of 24\nGift wrapped\nOrder two days ahead', offer: 'Festive offer' },
    needs: 'product',
  },
  {
    id: 'menu-special',
    name: 'Menu special',
    what: 'Points at what is on the plate',
    style: 'explainer',
    music: 'chill',
    category: 'food',
    eyebrow: 'On the menu',
    cta: 'Order now',
    hooks: [
      ['Today’s special:', '{p}'],
      ['On the menu today:', '{p}'],
      ['Save room for', '{p}'],
      ['Today’s special', 'is ready'],
    ],
    examples: { product: 'Paneer tikka bowl', features: 'Grilled paneer\nMint chutney\nBrown rice: Cooked today', offer: 'Lunch only' },
    needs: 'product',
  },
  {
    id: 'now-open',
    name: 'Now open',
    what: 'Tell people where and when',
    style: 'story',
    music: 'upbeat',
    category: 'service',
    eyebrow: 'Come and visit',
    cta: 'Visit us',
    hooks: [
      ['We are', 'now open'],
      ['Come and visit', '{b}'],
      ['Our doors', 'are open'],
    ],
    examples: { product: 'Bakery and coffee bar', features: 'Open daily: 8 am to 9 pm\n12 Market Road\nParking at the back', offer: 'Opening week' },
    needs: 'brand',
  },
  {
    id: 'product-tour',
    name: 'Product tour',
    what: 'Labels each feature on the photo',
    style: 'explainer',
    music: 'upbeat',
    eyebrow: 'Take the tour',
    cta: 'See the details',
    hooks: [
      ['A closer look at', '{p}'],
      ['What you get with', '{p}'],
      ['Take a', 'closer look'],
      ['Inside', '{p}'],
    ],
    examples: { product: 'Two-person tent', features: 'Waterproof floor\nTwo doors\nPacks into one bag', offer: '' },
    needs: 'product',
  },
];

export const OCCASIONS = ['Diwali', 'Eid', 'Christmas', 'New Year', 'Holi', 'Raksha Bandhan', 'Valentine’s Day', 'Mother’s Day', 'Father’s Day', 'Black Friday'];

export function getTemplate(id: string | null | undefined): AdTemplate | null {
  return TEMPLATES.find((t) => t.id === id) ?? null;
}
