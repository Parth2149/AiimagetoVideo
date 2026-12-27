import type { Metadata } from 'next';

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://videlto.online').replace(/\/+$/, '');
export const SITE_NAME = 'Videlto';
export const SITE_SUMMARY =
  'Videlto is a free web app that turns product photos into short video ads. The video is made in your browser, so there is no account, no watermark and no photo upload.';

export const absolute = (path: string) => (path === '/' ? SITE_URL : `${SITE_URL}${path}`);

interface PageMeta {
  path: string;
  title: string;
  description: string;
  type?: 'website' | 'article';
}

/** One place for title, description, canonical and share cards, so no page can forget one. */
export function pageMeta({ path, title, description, type = 'website' }: PageMeta): Metadata {
  const image = { url: '/og.jpg', width: 1200, height: 630, alt: 'Videlto: turn a product photo into a video ad' };
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: absolute(path) },
    openGraph: { type, locale: 'en_US', siteName: SITE_NAME, url: absolute(path), title, description, images: [image] },
    twitter: { card: 'summary_large_image', title, description, images: [image.url] },
  };
}

export interface Crumb {
  name: string;
  path: string;
}

export function breadcrumbLd(crumbs: Crumb[]) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: absolute(c.path) })),
  };
}

export interface Faq {
  q: string;
  a: string;
}

export function faqLd(faqs: Faq[]) {
  return {
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  };
}

export const PUBLISHER = { '@id': `${SITE_URL}/#organization` };
export const APP = { '@id': `${SITE_URL}/#app` };

export function freeToolLd(name: string, path: string, description: string) {
  return {
    '@type': 'WebApplication',
    name,
    url: absolute(path),
    description,
    applicationCategory: 'MultimediaApplication',
    operatingSystem: 'Any (runs in a web browser)',
    isAccessibleForFree: true,
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    publisher: PUBLISHER,
  };
}

export function articleLd(a: { title: string; description: string; path: string; published: string; modified: string }) {
  return {
    '@type': 'Article',
    headline: a.title,
    description: a.description,
    mainEntityOfPage: absolute(a.path),
    image: absolute('/og.jpg'),
    datePublished: a.published,
    dateModified: a.modified,
    author: PUBLISHER,
    publisher: PUBLISHER,
  };
}
