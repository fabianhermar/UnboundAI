/**
 * Official UnboundAI Brand Kit tokens, vector assets, contrast pairs, and DESIGN.md specification.
 */

export type PreviewSurface = 'obsidian' | 'slate' | 'bronze' | 'ivory';

export interface ColorToken {
  name: string;
  token: string;
  hex: string;
  rgb: string;
  role: string;
  darkText?: boolean;
}

export const FOUNDATION_COLORS: ColorToken[] = [
  {
    name: 'Obsidian Void',
    token: '--unbound-bg-void',
    hex: '#050507',
    rgb: '5, 5, 7',
    role: 'Fondo principal editorial y lienzo base',
  },
  {
    name: 'Canvas Dark',
    token: '--unbound-bg-canvas',
    hex: '#0B0D11',
    rgb: '11, 13, 17',
    role: 'Superficie del workspace de chat y estudios',
  },
  {
    name: 'Surface Slate',
    token: '--unbound-bg-surface',
    hex: '#14151A',
    rgb: '20, 21, 26',
    role: 'Tarjetas elevadas, composer y modales',
  },
  {
    name: 'Alabaster Light',
    token: '--unbound-fg-primary',
    hex: '#F5F2EB',
    rgb: '245, 242, 235',
    role: 'Titulares y texto de máximo contraste',
    darkText: true,
  },
];

export const GOLD_SIGNATURE_COLORS: ColorToken[] = [
  {
    name: 'Champagne Highlight',
    token: '--unbound-gold-100',
    hex: '#FAF0DA',
    rgb: '250, 240, 218',
    role: 'Brillo superior metálico y texto destacado',
    darkText: true,
  },
  {
    name: 'Champagne Gold',
    token: '--unbound-gold-300',
    hex: '#DEC08A',
    rgb: '222, 192, 138',
    role: 'Acento principal, íconos y bordes activos',
    darkText: true,
  },
  {
    name: 'Warm Gold',
    token: '--unbound-gold-500',
    hex: '#D6B47C',
    rgb: '214, 180, 124',
    role: 'Botones primarios, controles y énfasis',
    darkText: true,
  },
  {
    name: 'Antique Bronze',
    token: '--unbound-gold-700',
    hex: '#B89154',
    rgb: '184, 145, 84',
    role: 'Transición media de gradientes metálicos',
  },
  {
    name: 'Deep Umber',
    token: '--unbound-gold-900',
    hex: '#7C5C2C',
    rgb: '124, 92, 44',
    role: 'Sombra cálida y halos ambientales',
  },
];

export const SEMANTIC_COLORS: ColorToken[] = [
  {
    name: 'Privacy Emerald',
    token: '--unbound-emerald',
    hex: '#34D399',
    rgb: '52, 211, 153',
    role: 'Estado local en navegador, validaciones activas y modelos gratuitos',
    darkText: true,
  },
  {
    name: 'Incognito Violet',
    token: '--unbound-violet',
    hex: '#A78BFA',
    rgb: '167, 139, 250',
    role: 'Indicadores de Modo Incógnito efímero en RAM',
    darkText: true,
  },
  {
    name: 'Alert Rose',
    token: '--unbound-rose',
    hex: '#FB7185',
    rgb: '251, 113, 133',
    role: 'Errores, límites superados y borrado de emergencia',
    darkText: true,
  },
  {
    name: 'Muted Zinc',
    token: '--unbound-muted',
    hex: '#A1A1AA',
    rgb: '161, 161, 170',
    role: 'Subtítulos, metadatos y texto secundario',
    darkText: true,
  },
];

export const SURFACE_CLASSES: Record<PreviewSurface, { bg: string; label: string; isLight?: boolean }> = {
  obsidian: { bg: 'bg-[#050507]', label: 'Obsidiana' },
  slate: { bg: 'bg-[#14151A]', label: 'Carbón' },
  bronze: {
    bg: 'bg-gradient-to-br from-[#2b2011] via-[#14100a] to-[#08070a]',
    label: 'Bronce',
  },
  ivory: { bg: 'bg-[#FAF0DA]', label: 'Marfil', isLight: true },
};

export const WCAG_CONTRAST_PAIRS = [
  {
    fg: '#F5F2EB',
    bg: '#050507',
    label: 'Alabaster / Obsidiana',
    ratio: '18.3:1 · AAA',
    sample: 'Titular Principal',
  },
  {
    fg: '#DEC08A',
    bg: '#050507',
    label: 'Champagne / Obsidiana',
    ratio: '11.6:1 · AAA',
    sample: 'Acento & Eyebrow',
  },
  {
    fg: '#050507',
    bg: '#DEC08A',
    label: 'Obsidiana / Champagne',
    ratio: '11.6:1 · AAA',
    sample: 'Botón Primario',
  },
  {
    fg: '#A1A1AA',
    bg: '#0B0D11',
    label: 'Zinc / Canvas Dark',
    ratio: '7.4:1 · AAA',
    sample: 'Texto Secundario',
  },
] as const;

export const VOICE_COMPARISONS: ReadonlyArray<[string, string]> = [
  [
    '«Revolucionaria plataforma de IA disruptiva de nueva generación.»',
    '«Espacio de trabajo multimodelo donde tu historial se guarda en tu navegador.»',
  ],
  [
    '«Nos tomamos tu privacidad muy en serio.»',
    '«No guardamos tus conversaciones en nuestros servidores. Tus datos viven en tu dispositivo.»',
  ],
  [
    '«Conecta tus claves fácilmente en nuestro servidor seguro.»',
    '«Trae tu propia API key: se guarda en tu navegador y se reenvía por HTTPS a través de un proxy sin estado.»',
  ],
  [
    '«IA divertida para todos tus chats creativos.»',
    '«Asistentes Minds reutilizables y exportables en JSON para flujos profesionales.»',
  ],
];

export const EMBLEM_SVG = `<svg width="256" height="256" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="gold" x1="12" y1="10" x2="52" y2="56" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#FAF0DA"/>
      <stop offset="38%" stop-color="#DEC08A"/>
      <stop offset="72%" stop-color="#B89154"/>
      <stop offset="100%" stop-color="#7C5C2C"/>
    </linearGradient>
    <linearGradient id="silver" x1="8" y1="8" x2="56" y2="58" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.92"/>
      <stop offset="50%" stop-color="#A1A1AA" stop-opacity="0.45"/>
      <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0.18"/>
    </linearGradient>
    <linearGradient id="spark" x1="32" y1="7" x2="32" y2="33" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#FFFFFF"/>
      <stop offset="65%" stop-color="#F8EBD0"/>
      <stop offset="100%" stop-color="#D6B47C"/>
    </linearGradient>
  </defs>
  <path d="M 15.2 14.8 A 24.5 24.5 0 1 0 48.8 14.8" stroke="url(#silver)" stroke-width="1.6" stroke-linecap="round"/>
  <path d="M 17 20 C 17 36.5 22.5 47.5 32 51.5 C 25.8 45.2 23.2 35.8 23.2 23.5 L 17 20 Z" fill="url(#gold)"/>
  <path d="M 47 20 C 47 36.5 41.5 47.5 32 51.5 C 38.2 45.2 40.8 35.8 40.8 23.5 L 47 20 Z" fill="url(#gold)"/>
  <path d="M 21.5 28.5 C 22.8 39.2 26.8 46 32 49 C 37.2 46 41.2 39.2 42.5 28.5" stroke="#FAF0DA" stroke-opacity="0.55" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M 32 8 C 33.1 16.2 35.8 18.9 44 20 C 35.8 21.1 33.1 23.8 32 32 C 30.9 23.8 28.2 21.1 20 20 C 28.2 18.9 30.9 16.2 32 8 Z" fill="url(#spark)"/>
  <circle cx="32" cy="20" r="1.8" fill="#FFFFFF"/>
</svg>`;

export const APP_ICON_SVG = `<svg width="256" height="256" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <radialGradient id="bg-obsidian" cx="50%" cy="30%" r="70%">
      <stop offset="0%" stop-color="#171A22"/>
      <stop offset="100%" stop-color="#070709"/>
    </radialGradient>
    <linearGradient id="gold" x1="12" y1="10" x2="52" y2="56" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#FAF0DA"/>
      <stop offset="38%" stop-color="#DEC08A"/>
      <stop offset="72%" stop-color="#B89154"/>
      <stop offset="100%" stop-color="#7C5C2C"/>
    </linearGradient>
    <linearGradient id="silver" x1="8" y1="8" x2="56" y2="58" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.92"/>
      <stop offset="50%" stop-color="#A1A1AA" stop-opacity="0.45"/>
      <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0.18"/>
    </linearGradient>
    <linearGradient id="spark" x1="32" y1="7" x2="32" y2="33" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#FFFFFF"/>
      <stop offset="65%" stop-color="#F8EBD0"/>
      <stop offset="100%" stop-color="#D6B47C"/>
    </linearGradient>
    <radialGradient id="aura" cx="50%" cy="38%" r="48%">
      <stop offset="0%" stop-color="#E6C994" stop-opacity="0.34"/>
      <stop offset="55%" stop-color="#D6B47C" stop-opacity="0.08"/>
      <stop offset="100%" stop-color="#D6B47C" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="64" height="64" rx="16" fill="url(#bg-obsidian)"/>
  <circle cx="32" cy="30" r="28" fill="url(#aura)"/>
  <path d="M 15.2 14.8 A 24.5 24.5 0 1 0 48.8 14.8" stroke="url(#silver)" stroke-width="1.6" stroke-linecap="round"/>
  <path d="M 17 20 C 17 36.5 22.5 47.5 32 51.5 C 25.8 45.2 23.2 35.8 23.2 23.5 L 17 20 Z" fill="url(#gold)"/>
  <path d="M 47 20 C 47 36.5 41.5 47.5 32 51.5 C 38.2 45.2 40.8 35.8 40.8 23.5 L 47 20 Z" fill="url(#gold)"/>
  <path d="M 21.5 28.5 C 22.8 39.2 26.8 46 32 49 C 37.2 46 41.2 39.2 42.5 28.5" stroke="#FAF0DA" stroke-opacity="0.55" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M 32 8 C 33.1 16.2 35.8 18.9 44 20 C 35.8 21.1 33.1 23.8 32 32 C 30.9 23.8 28.2 21.1 20 20 C 28.2 18.9 30.9 16.2 32 8 Z" fill="url(#spark)"/>
  <circle cx="32" cy="20" r="1.8" fill="#FFFFFF"/>
</svg>`;

export const LOCKUP_SVG = `<svg width="420" height="96" viewBox="0 0 420 96" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="gold" x1="12" y1="10" x2="52" y2="56" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#FAF0DA"/>
      <stop offset="38%" stop-color="#DEC08A"/>
      <stop offset="72%" stop-color="#B89154"/>
      <stop offset="100%" stop-color="#7C5C2C"/>
    </linearGradient>
    <linearGradient id="silver" x1="8" y1="8" x2="56" y2="58" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.92"/>
      <stop offset="50%" stop-color="#A1A1AA" stop-opacity="0.45"/>
      <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0.18"/>
    </linearGradient>
    <linearGradient id="spark" x1="32" y1="7" x2="32" y2="33" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#FFFFFF"/>
      <stop offset="65%" stop-color="#F8EBD0"/>
      <stop offset="100%" stop-color="#D6B47C"/>
    </linearGradient>
  </defs>
  <g transform="translate(16 16)">
    <path d="M 15.2 14.8 A 24.5 24.5 0 1 0 48.8 14.8" stroke="url(#silver)" stroke-width="1.6" stroke-linecap="round"/>
    <path d="M 17 20 C 17 36.5 22.5 47.5 32 51.5 C 25.8 45.2 23.2 35.8 23.2 23.5 L 17 20 Z" fill="url(#gold)"/>
    <path d="M 47 20 C 47 36.5 41.5 47.5 32 51.5 C 38.2 45.2 40.8 35.8 40.8 23.5 L 47 20 Z" fill="url(#gold)"/>
    <path d="M 32 8 C 33.1 16.2 35.8 18.9 44 20 C 35.8 21.1 33.1 23.8 32 32 C 30.9 23.8 28.2 21.1 20 20 C 28.2 18.9 30.9 16.2 32 8 Z" fill="url(#spark)"/>
    <circle cx="32" cy="20" r="1.8" fill="#FFFFFF"/>
  </g>
  <text x="96" y="61" fill="#F5F2EB" font-family="Urbanist, system-ui, sans-serif" font-size="42" font-weight="600" letter-spacing="-0.03em">Unbound<tspan fill="url(#gold)">AI</tspan></text>
</svg>`;

export const WORDMARK_SVG = `<svg width="320" height="72" viewBox="0 0 320 72" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="gold-word" x1="200" y1="14" x2="280" y2="58" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#FAF0DA"/>
      <stop offset="45%" stop-color="#DEC08A"/>
      <stop offset="100%" stop-color="#7C5C2C"/>
    </linearGradient>
  </defs>
  <text x="16" y="50" fill="#F5F2EB" font-family="Urbanist, system-ui, sans-serif" font-size="44" font-weight="600" letter-spacing="-0.03em">Unbound<tspan fill="url(#gold-word)">AI</tspan></text>
</svg>`;

export function buildBadgeSvg(label: string): string {
  return `<svg width="240" height="44" viewBox="0 0 240 44" fill="none" xmlns="http://www.w3.org/2000/svg">
  <rect x="0.5" y="0.5" width="239" height="43" rx="21.5" fill="#0B0A0E" stroke="#DEC08A" stroke-opacity="0.4"/>
  <circle cx="22" cy="22" r="4" fill="#DEC08A"/>
  <text x="36" y="26" fill="#FAF0DA" font-family="ui-monospace, monospace" font-size="12" letter-spacing="0.08em">${label}</text>
</svg>`;
}

export const DESIGN_MD_CONTENT = `# UnboundAI — DESIGN.md (Brand & Design Tokens)

## 1. Filosofía Visual
- **Estética**: Editorial oscura, sobria y precisa. Base obsidiana (#070709) con un único acento dorado champán (#D4B47C).
- **Principios**: Privacidad verificable, alto contraste (WCAG 2.2 AA), claridad tipográfica y cero ruido visual.

## 2. Paleta de Color Oficial
### Fundaciones
- \`--unbound-bg-void\`: \`#050507\` (Fondo base)
- \`--unbound-bg-canvas\`: \`#0B0D11\` (Lienzo del Workspace)
- \`--unbound-bg-surface\`: \`#14151A\` (Tarjetas, composer y modales)
- \`--unbound-fg-primary\`: \`#F5F2EB\` (Titulares y texto principal)

### Champagne Gold (Firma de Marca)
- \`--unbound-gold-100\`: \`#FAF0DA\` (Highlight)
- \`--unbound-gold-300\`: \`#DEC08A\` (Acento principal)
- \`--unbound-gold-500\`: \`#D6B47C\` (Botones y énfasis)
- \`--unbound-gold-700\`: \`#B89154\` (Bronce medio)
- \`--unbound-gold-900\`: \`#7C5C2C\` (Sombra cálida)

### Semánticos
- \`--unbound-emerald\`: \`#34D399\` (Zero-Retention / Sandbox / Gratis)
- \`--unbound-violet\`: \`#A78BFA\` (Modo Incógnito RAM)
- \`--unbound-rose\`: \`#FB7185\` (Alertas / Borrado)

## 3. Tipografía
- **Display**: \`Urbanist Variable\` (600, tracking \`-0.03em\`)
- **UI & Cuerpo**: \`Albert Sans Variable\` (400/500, leading \`1.7\`)
- **Técnica & Badges**: \`ui-monospace\` (uppercase, tracking \`0.14em\`)

## 4. Reglas del Logotipo
- Mantener un área de respeto mínima equivalente a la altura de la chispa central en todos los lados.
- Usar preferentemente sobre Obsidiana (\`#050507\`) o superficies oscuras de alto contraste.
- No estirar, rotar, añadir sombras paralelas ni sustituir los gradientes Champagne Gold por colores neón.
`;
