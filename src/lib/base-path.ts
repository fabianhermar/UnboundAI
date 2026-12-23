/**
 * Normalizes public asset paths when deployed under a GitHub Pages subpath
 * (e.g. https://<user>.github.io/<repo>/).
 *
 * `NEXT_PUBLIC_BASE_PATH` is injected automatically by the GitHub Pages workflow
 * (empty string for root/custom domains, or "/UnboundAI" for project pages).
 */
export const BASE_PATH = (process.env.NEXT_PUBLIC_BASE_PATH || '').replace(/\/$/, '');

export function withBasePath(path: string): string {
  if (!path) return path;
  if (/^(https?:|data:|blob:|mailto:|#)/i.test(path)) return path;
  const normalized = path.startsWith('/') ? path : `/${path}`;
  if (!BASE_PATH) return normalized;
  if (normalized === BASE_PATH || normalized.startsWith(`${BASE_PATH}/`)) {
    return normalized;
  }
  return `${BASE_PATH}${normalized}`;
}
