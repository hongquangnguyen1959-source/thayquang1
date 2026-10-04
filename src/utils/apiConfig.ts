/**
 * Utility to resolve API URLs for Capacitor (Mobile) and Web builds.
 * When running inside a mobile webview (Capacitor), relative paths like `/api/ai/generate`
 * do not work because the origin is `http://localhost` or `capacitor://localhost`.
 * This utility automatically appends the live production backend URL when built for mobile.
 */

export const getApiUrl = (path: string): string => {
  const cleanPath = path.startsWith('/') ? path : `/${path}`;

  // 1. Check if an environment variable is explicitly set
  const envBaseUrl = import.meta.env.VITE_API_BASE_URL;
  if (envBaseUrl) {
    // Ensure no trailing slash
    const base = envBaseUrl.endsWith('/') ? envBaseUrl.slice(0, -1) : envBaseUrl;
    return `${base}${cleanPath}`;
  }

  // 2. Check if running inside Capacitor or local file system
  const isCapacitor = 
    'Capacitor' in window || 
    (window as any).Capacitor ||
    navigator.userAgent.includes('Capacitor') ||
    window.location.protocol === 'file:' ||
    window.location.protocol === 'capacitor:';

  // 3. If running inside Capacitor or file:, we use the live Cloud Run Backend Server URL
  if (isCapacitor) {
    const prodServerUrl = 'https://ais-pre-pcljm7nqxovynt6sgrpffi-108402362173.asia-east1.run.app';
    return `${prodServerUrl}${cleanPath}`;
  }

  // Standard web relative path
  return cleanPath;
};
