import type { Metadata, Viewport } from 'next';
import '../src/index.css';

const rawBasePath = process.env.NEXT_PUBLIC_BASE_PATH ?? '/sampath';
const basePath =
  rawBasePath === '' || rawBasePath === '/'
    ? ''
    : (rawBasePath.startsWith('/') ? rawBasePath : `/${rawBasePath}`).replace(
        /\/$/,
        ''
      );

const title = 'Sampath Bank AutoScan | Motor Show Vehicle & Lease Evaluator';
const description =
  'Scan any vehicle at the Motor Show to verify specs, condition, Sri Lankan market price, and calculate personalized Sampath Bank leasing installments.';

export const metadata: Metadata = {
  title,
  description,
  manifest: `${basePath}/manifest.webmanifest`,
  icons: {
    icon: [
      { url: `${basePath}/icons/icon-192.png`, sizes: '192x192', type: 'image/png' },
      { url: `${basePath}/icons/icon-512.png`, sizes: '512x512', type: 'image/png' },
      { url: `${basePath}/favicon.ico`, sizes: 'any' },
    ],
    apple: `${basePath}/icons/icon-180.png`,
    shortcut: `${basePath}/sampath-favicon.png`,
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'Sampath AutoScan',
  },
  formatDetection: { telephone: false },
  openGraph: { title, description, type: 'website' },
  twitter: { card: 'summary_large_image' },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: 'cover',
  themeColor: '#f6f4f1',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" type="image/png" href={`${basePath}/icons/icon-192.png`} />
        <link rel="apple-touch-icon" href={`${basePath}/icons/icon-180.png`} />
        <link rel="shortcut icon" href={`${basePath}/favicon.ico`} />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Space+Grotesk:wght@600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}

