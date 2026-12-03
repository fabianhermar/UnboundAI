import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'UnboundAI — Tus ideas, sin restricciones',
  description:
    'Plataforma de IA privada local-first con Modo Agente, chat sin censura, búsqueda web privada, personajes, video, audio y estudio de imágenes.',
  manifest: '/manifest.webmanifest',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'UnboundAI',
  },
};

export const viewport: Viewport = {
  themeColor: '#070709',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className="dark">
      <body className="bg-[#070709] font-sans text-zinc-100 antialiased selection:bg-[#d6b47c]/30 selection:text-amber-100">
        {children}
      </body>
    </html>
  );
}
