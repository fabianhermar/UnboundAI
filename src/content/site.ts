/**
 * Centralized site configuration, navigation, footer, and SaaS placeholders.
 * Structured for future i18n (es / en) without adding runtime overhead yet.
 */

export type Locale = 'es' | 'en';

export const DEFAULT_LOCALE: Locale = 'es';

export const SITE_CONFIG = {
  name: 'UnboundAI',
  url: (
    process.env.NEXT_PUBLIC_SITE_URL || 'https://fabianhermar.github.io/UnboundAI'
  ).replace(/\/+$/, ''),
  defaultTitle: 'UnboundAI — Espacio de IA privado con tus propias claves',
  defaultDescription:
    'Trabaja con múltiples modelos de texto, imagen, video y audio desde un solo espacio. Tu historial se guarda en tu navegador y tú eliges el proveedor con tu propia API key.',
  privacyTagline:
    'Tu historial se guarda en tu navegador. Las peticiones pasan por un proxy sin estado hacia el proveedor que elijas.',
  copyright: '© 2026 UnboundAI. Todos los derechos reservados.',
  contactEmails: {
    general: 'hola@[COMPLETAR: dominio de correo]',
    support: 'soporte@[COMPLETAR: dominio de correo]',
    security: 'security@[COMPLETAR: dominio de correo]',
    legal: 'legal@[COMPLETAR: dominio de correo]',
  },
  socialLinks: [
    { label: 'GitHub [COMPLETAR]', href: '#social-github', pending: true },
    { label: 'X / Twitter [COMPLETAR]', href: '#social-x', pending: true },
    { label: 'LinkedIn [COMPLETAR]', href: '#social-linkedin', pending: true },
  ],
} as const;

export const MAIN_NAV = [
  { label: 'Producto', href: '/#producto' },
  { label: 'Seguridad', href: '/seguridad' },
  { label: 'Modelos', href: '/modelos' },
  { label: 'Precios', href: '/precios' },
  { label: 'Docs', href: '/docs' },
] as const;

export const FOOTER_COLUMNS = [
  {
    title: 'Producto',
    links: [
      { label: 'Chat', href: '/chat' },
      { label: 'Studio de imágenes', href: '/chat?tab=images' },
      { label: 'Video', href: '/chat?tab=video' },
      { label: 'Audio', href: '/chat?tab=audio' },
      { label: 'Minds', href: '/chat?tab=characters' },
    ],
  },
  {
    title: 'Recursos',
    links: [
      { label: 'Documentación', href: '/docs' },
      { label: 'Novedades', href: '/changelog' },
      { label: 'Estado', href: '/estado' },
      { label: 'Modelos', href: '/modelos' },
    ],
  },
  {
    title: 'Empresa',
    links: [
      { label: 'Acerca', href: '/acerca' },
      { label: 'Contacto', href: '/contacto' },
      { label: 'Marca', href: '/brand' },
      { label: 'Seguridad', href: '/seguridad' },
    ],
  },
  {
    title: 'Legal',
    links: [
      { label: 'Términos', href: '/terminos' },
      { label: 'Privacidad', href: '/privacidad' },
      { label: 'Uso aceptable', href: '/uso-aceptable' },
      { label: 'Cookies', href: '/cookies' },
    ],
  },
] as const;

export interface PricingTier {
  id: 'byok-free' | 'pro' | 'teams';
  name: string;
  badge?: string;
  priceLabel: string;
  billingNote: string;
  description: string;
  ctaLabel: string;
  ctaHref: string;
  highlighted?: boolean;
  features: readonly string[];
}

export const PRICING_TIERS: readonly PricingTier[] = [
  {
    id: 'byok-free',
    name: 'Gratis con tu API key',
    badge: 'Disponible hoy',
    priceLabel: '$0 / mes',
    billingNote: 'Pagas únicamente el consumo directo a tu proveedor de IA.',
    description:
      'Acceso al espacio de trabajo completo usando tus propias claves de API y modelos gratuitos disponibles.',
    ctaLabel: 'Abrir el chat',
    ctaHref: '/chat',
    features: [
      'Chat con modo agente, búsqueda web y razonamiento visible',
      'Studio de imágenes, Video Studio, Audio y Minds personalizables',
      'Historial guardado localmente en el navegador y Modo Incógnito en memoria RAM',
      'Exportación e importación completa en JSON y borrado local en un clic',
      'Conexión con OpenRouter, Venice, Ollama y servidores compatibles con OpenAI',
    ],
  },
  {
    id: 'pro',
    name: 'Pro',
    badge: 'Próximamente',
    priceLabel: '[COMPLETAR precios: ej. $XX / mes]',
    billingNote: 'Suscripción individual prevista con opción de mantener tus claves propias.',
    description:
      'Pensado para profesionales que quieren créditos incluidos, sincronización opcional y mayor capacidad.',
    ctaLabel: 'Unirse a la lista de espera',
    ctaHref: '/#lista-espera',
    highlighted: true,
    features: [
      'Todo lo incluido en el plan gratuito con tu API key',
      'Créditos gestionados para modelos de texto, imagen y video [COMPLETAR límites]',
      'Sincronización cifrada opcional entre dispositivos [COMPLETAR alcance]',
      'Límites ampliados en el proxy y prioridad de soporte [COMPLETAR SLA]',
      'Facturación mensual o anual con comprobante fiscal [COMPLETAR proveedor]',
    ],
  },
  {
    id: 'teams',
    name: 'Equipos',
    badge: 'Próximamente',
    priceLabel: '[COMPLETAR precios: ej. $XX / asiento]',
    billingNote: 'Facturación centralizada para estudios, agencias y áreas técnicas.',
    description:
      'Control de acceso, bibliotecas compartidas de asistentes y gestión centralizada para organizaciones.',
    ctaLabel: 'Solicitar información',
    ctaHref: '/contacto',
    features: [
      'Todo lo incluido en el plan Pro',
      'Gestión de asientos, roles y políticas de proveedores permitidos',
      'Biblioteca compartida de Minds y plantillas de trabajo exportables',
      'Facturación unificada y controles de gasto por equipo [COMPLETAR]',
      'Soporte prioritario y acompañamiento de despliegue [COMPLETAR]',
    ],
  },
];
