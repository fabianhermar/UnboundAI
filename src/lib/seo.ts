import type { Metadata } from 'next';

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || 'https://fabianhermar.github.io/UnboundAI'
).replace(/\/+$/, '');
export const SITE_NAME = 'UnboundAI';

interface PageMetadataInput {
  title: string;
  description: string;
  path: string;
  noIndex?: boolean;
}

/**
 * Generates consistent, SEO-complete Metadata for every public page:
 * - Unique title (<= 60 chars) and description (<= 155 chars)
 * - Canonical URL and hreflang structure prepared for future i18n (es / en)
 * - Complete Open Graph & Twitter Card pointing to the dynamic 1200x630 OG image
 */
export function buildPageMetadata({
  title,
  description,
  path,
  noIndex = false,
}: PageMetadataInput): Metadata {
  const normalizedPath = path === '/' ? '' : path;
  const canonicalUrl = `${SITE_URL}${normalizedPath}`;
  const ogImageUrl = `${SITE_URL}/opengraph-image`;

  return {
    title,
    description,
    alternates: {
      canonical: canonicalUrl,
      languages: {
        es: canonicalUrl,
        'x-default': canonicalUrl,
      },
    },
    robots: noIndex
      ? { index: false, follow: false }
      : { index: true, follow: true },
    openGraph: {
      type: 'website',
      locale: 'es_ES',
      url: canonicalUrl,
      siteName: SITE_NAME,
      title,
      description,
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: `${SITE_NAME} — ${title}`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [ogImageUrl],
    },
  };
}

export function buildOrganizationJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: SITE_NAME,
    url: SITE_URL,
    logo: `${SITE_URL}/logo.svg`,
    description:
      'Plataforma de inteligencia artificial centrada en privacidad, almacenamiento local en el navegador y acceso multimodelo con tu propia API key.',
  };
}

export function buildWebSiteJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE_NAME,
    url: SITE_URL,
    inLanguage: 'es',
  };
}

export function buildSoftwareApplicationJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: SITE_NAME,
    applicationCategory: 'ProductivityApplication',
    operatingSystem: 'Web',
    url: `${SITE_URL}/chat`,
    inLanguage: 'es',
    description:
      'Espacio de trabajo web para chat con modo agente, generación de imágenes, video, audio y asistentes personalizados con almacenamiento local y soporte para claves propias (BYOK).',
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
      description: 'Acceso gratuito usando tu propia API key o modelos gratuitos disponibles.',
    },
  };
}

export function buildFaqPageJsonLd(
  faqs: ReadonlyArray<{ question: string; answer: string }>
) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  };
}
