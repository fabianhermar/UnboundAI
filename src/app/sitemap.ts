import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/seo';

export const dynamic = 'force-static';

const PUBLIC_ROUTES = [
  { path: '/', priority: 1.0, changeFrequency: 'weekly' as const },
  { path: '/chat', priority: 0.9, changeFrequency: 'weekly' as const },
  { path: '/modelos', priority: 0.9, changeFrequency: 'weekly' as const },
  { path: '/seguridad', priority: 0.85, changeFrequency: 'monthly' as const },
  { path: '/precios', priority: 0.85, changeFrequency: 'monthly' as const },
  { path: '/docs', priority: 0.8, changeFrequency: 'monthly' as const },
  { path: '/changelog', priority: 0.7, changeFrequency: 'monthly' as const },
  { path: '/estado', priority: 0.6, changeFrequency: 'daily' as const },
  { path: '/acerca', priority: 0.7, changeFrequency: 'monthly' as const },
  { path: '/contacto', priority: 0.7, changeFrequency: 'monthly' as const },
  { path: '/brand', priority: 0.6, changeFrequency: 'monthly' as const },
  { path: '/terminos', priority: 0.4, changeFrequency: 'yearly' as const },
  { path: '/privacidad', priority: 0.4, changeFrequency: 'yearly' as const },
  { path: '/uso-aceptable', priority: 0.4, changeFrequency: 'yearly' as const },
  { path: '/cookies', priority: 0.4, changeFrequency: 'yearly' as const },
];

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  return PUBLIC_ROUTES.map((route) => ({
    url: `${SITE_URL}${route.path === '/' ? '' : route.path}`,
    lastModified,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));
}
