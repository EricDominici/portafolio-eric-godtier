import type { Metadata } from 'next';
import {
  IBM_Plex_Mono,
  Instrument_Serif,
  Inter,
  Newsreader,
} from 'next/font/google';
import './globals.css';
import { EngineHost } from '@/components/engine/EngineHost';
import { FrontierChrome } from '@/components/frontier/FrontierChrome';

const inter = Inter({
  variable: '--font-inter',
  subsets: ['latin'],
  display: 'swap',
});

const instrumentSerif = Instrument_Serif({
  variable: '--font-instrument-serif',
  subsets: ['latin'],
  weight: '400',
  style: ['normal', 'italic'],
  display: 'swap',
});

const newsreader = Newsreader({
  variable: '--font-newsreader',
  subsets: ['latin'],
  style: ['normal', 'italic'],
  display: 'swap',
});

const ibmPlexMono = IBM_Plex_Mono({
  variable: '--font-ibm-plex-mono',
  subsets: ['latin'],
  weight: ['400', '500'],
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL('https://ericdominici.com'),
  title: {
    default: 'Eric Dominici — El Continuo',
    template: '%s | Eric Dominici',
  },
  description:
    'Sistemas que no pueden fallar. Product Engineer, Data Architect y Agile Coach construyendo software crítico, IA aplicada y productos duraderos.',
  keywords: [
    'Eric Dominici',
    'Product Engineer',
    'Software Architect',
    'Data Engineer',
    'Product Manager',
    'Agile Coach',
    'Next.js',
    'TypeScript',
    'WebGL2',
  ],
  authors: [{ name: 'Eric Dominici' }],
  creator: 'Eric Dominici',
  openGraph: {
    type: 'website',
    locale: 'es_ES',
    title: 'Eric Dominici — El Continuo',
    description:
      'Sistemas que no pueden fallar. Una mente que se niega a vivir en una sola disciplina.',
    siteName: 'Eric Dominici',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Eric Dominici — El Continuo',
    description:
      'Sistemas que no pueden fallar. Una mente que se niega a vivir en una sola disciplina.',
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
  sanctuary,
}: Readonly<{
  children: React.ReactNode;
  sanctuary: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      className={`${inter.variable} ${instrumentSerif.variable} ${newsreader.variable} ${ibmPlexMono.variable}`}
    >
      <body className="surface-dark-editorial relative min-h-[100svh] bg-territory text-ink selection:bg-monet/30 selection:text-ink">
        <a
          href="#contenido-principal"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:bg-sanctuary focus:px-4 focus:py-2 focus:text-sm focus:text-ink focus:border focus:border-monet"
        >
          Saltar al contenido principal
        </a>
        <EngineHost />
        <div id="app-shell">{children}</div>
        {sanctuary}
        <FrontierChrome />
      </body>
    </html>
  );
}
