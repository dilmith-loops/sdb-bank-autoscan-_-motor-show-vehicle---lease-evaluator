import type { MetadataRoute } from 'next';

const rawBasePath = process.env.NEXT_PUBLIC_BASE_PATH ?? '/sampath';
const basePath =
  rawBasePath === '' || rawBasePath === '/'
    ? ''
    : (rawBasePath.startsWith('/') ? rawBasePath : `/${rawBasePath}`).replace(/\/$/, '');

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Sampath Bank AutoScan',
    short_name: 'Sampath AutoScan',
    description:
      'Scan any vehicle at the Motor Show to verify specs, condition, Sri Lankan market price, and calculate personalized Sampath Bank leasing installments.',
    start_url: `${basePath}/`,
    scope: `${basePath}/`,
    display: 'standalone',
    orientation: 'portrait',
    background_color: '#f6f4f1',
    theme_color: '#f6f4f1',
    icons: [
      { src: `${basePath}/icons/icon-192.png`, sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: `${basePath}/icons/icon-512.png`, sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: `${basePath}/icons/icon-512-maskable.png`, sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
}
