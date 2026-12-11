/**
 * Resolves URLs against the folder the app is hosted in.
 * Laravel writes it into <meta name="base-path"> — "/sampath" on
 * uat.loopsintegrated.co/sampath, "" when served from a domain root.
 */
export const getBasePath = (): string => {
  if (typeof document === 'undefined') return '';
  const raw = document.querySelector<HTMLMetaElement>('meta[name="base-path"]')?.content ?? '';
  return raw === '/' ? '' : raw.replace(/\/$/, '');
};

export const withBasePath = (path: string): string => {
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  return `${getBasePath()}${cleanPath}`;
};
