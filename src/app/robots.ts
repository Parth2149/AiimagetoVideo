import type { MetadataRoute } from 'next';
import { absolute } from '@/lib/site';

// Named so it is clear that search and AI answer engines are welcome. A bot that finds its own
// name ignores the "*" group, which is why they all share one rule.
const BOTS = [
  '*',
  'Googlebot',
  'Bingbot',
  'Google-Extended',
  'Applebot',
  'Applebot-Extended',
  'GPTBot',
  'OAI-SearchBot',
  'ChatGPT-User',
  'ClaudeBot',
  'Claude-SearchBot',
  'Claude-User',
  'PerplexityBot',
  'Perplexity-User',
  'DuckAssistBot',
  'CCBot',
];

// Admin and order pages are kept out of search with a noindex header, which bots must be able to fetch to see.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: BOTS, allow: '/', disallow: ['/api/', '/verification_videos/', '/verification_snapshots/'] },
    sitemap: absolute('/sitemap.xml'),
  };
}
