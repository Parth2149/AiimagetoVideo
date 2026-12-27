import type { MetadataRoute } from 'next';
import { PAGES } from '@/content/pages';
import { absolute } from '@/lib/site';

export default function sitemap(): MetadataRoute.Sitemap {
  return PAGES.map((p) => ({ url: absolute(p.path), lastModified: p.updated, priority: p.priority }));
}
