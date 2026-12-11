/**
 * Helper utility to resolve URLs with the configured base path.
 * When hosted at uat.loopsintegrated.co/sampath, base path is '/sampath'.
 */
export const getBasePath = (): string => {
  const envPath = process.env.NEXT_PUBLIC_BASE_PATH;
  if (typeof envPath === 'string') {
    return envPath === '/' || envPath === ''
      ? ''
      : (envPath.startsWith('/') ? envPath : `/${envPath}`).replace(/\/$/, '');
  }
  // Default to '/sampath' as requested for uat.loopsintegrated.co/sampath
  return '/sampath';
};

export const withBasePath = (path: string): string => {
  const base = getBasePath();
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  return `${base}${cleanPath}`;
};
