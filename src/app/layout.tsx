import type { Metadata, Viewport } from 'next';
import { JetBrains_Mono } from 'next/font/google';
import { SITE_CONFIG } from '@/content/site';
import { withBasePath } from '@/lib/base-path';
import './globals.css';

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  display: 'swap',
  variable: '--font-jetbrains-mono',
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_CONFIG.url),
  title: {
    default: SITE_CONFIG.defaultTitle,
    template: '%s',
  },
  description: SITE_CONFIG.defaultDescription,
  manifest: withBasePath('/manifest.webmanifest'),
  icons: {
    icon: [{ url: withBasePath('/logo.svg'), type: 'image/svg+xml' }],
    apple: [{ url: withBasePath('/apple-icon'), sizes: '180x180', type: 'image/png' }],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: SITE_CONFIG.name,
  },
};

export const viewport: Viewport = {
  themeColor: '#050507',
  colorScheme: 'dark',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className={`dark ${jetbrainsMono.variable}`}>
      <body className="bg-[#050507] font-sans text-[#F5F2EB] antialiased selection:bg-[#D6B47C]/30 selection:text-[#FAF0DA]">
        {children}
      </body>
    </html>
  );
}
