import type { MetadataRoute } from 'next';
import { SITE_NAME, SITE_SUMMARY } from '@/lib/site';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Videlto video ad maker',
    short_name: SITE_NAME,
    description: SITE_SUMMARY,
    start_url: '/create',
    scope: '/',
    display: 'standalone',
    background_color: '#FBF9F5',
    theme_color: '#FBF9F5',
    icons: [
      { src: '/icon.png', sizes: '512x512', type: 'image/png' },
      { src: '/apple-icon.png', sizes: '192x192', type: 'image/png' },
    ],
  };
}
