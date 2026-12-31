import type { MetadataRoute } from 'next';
import { APP_DESCRIPTION, APP_NAME } from '@/config';

export const dynamic = 'force-static';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: APP_NAME,
    short_name: APP_NAME,
    description: APP_DESCRIPTION,
    lang: 'en-GB',
    start_url: '/',
    display: 'standalone',
    background_color: '#f5f0e7',
    theme_color: '#f5f0e7',
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/icon-maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
}
