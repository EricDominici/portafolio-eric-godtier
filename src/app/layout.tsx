import type { Metadata } from 'next';
import { Instrument_Serif, Inter, Space_Grotesk } from 'next/font/google';
import './globals.css';
import SmoothScroll from '@/components/dom/SmoothScroll';
import NoiseOverlay from '@/components/dom/NoiseOverlay';
import CustomCursor from '@/components/dom/CustomCursor';

const inter = Inter({
  variable: '--font-inter',
  subsets: ['latin'],
});

const spaceGrotesk = Space_Grotesk({
  variable: '--font-space',
  subsets: ['latin'],
});

const instrumentSerif = Instrument_Serif({
  variable: '--font-instrument-serif',
  subsets: ['latin'],
  weight: '400',
  style: ['normal', 'italic'],
});

export const metadata: Metadata = {
  metadataBase: new URL('https://ericdominici.com'),
  title: 'Eric Dominici | Product Engineer & Agile Architect',
  description:
    'Software Engineer, Product Manager & Agile Coach. Transformando caos técnico y operativo en sistemas predecibles y productos de alto rendimiento.',
  keywords: [
    'Product Manager',
    'Software Engineer',
    'Product Engineer',
    'Scrum Master',
    'Agile Coach',
    'Next.js',
    'TypeScript',
    'React',
    'WebGL',
    'Portfolio',
  ],
  authors: [{ name: 'Eric Dominici' }],
  creator: 'Eric Dominici',
  openGraph: {
    type: 'website',
    locale: 'es_ES',
    title: 'Eric Dominici | Product Engineer & Agile Architect',
    description:
      'Transformando caos técnico y operativo en sistemas predecibles y productos de alto rendimiento.',
    siteName: 'Eric Dominici Portfolio',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Eric Dominici | Product Engineer & Agile Architect',
    description:
      'Transformando caos técnico y operativo en sistemas predecibles y productos de alto rendimiento.',
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      className={`${inter.variable} ${spaceGrotesk.variable} ${instrumentSerif.variable} h-full antialiased bg-black text-white`}
    >
      <body className="min-h-full flex flex-col font-sans selection:bg-brand-orange/30">
        <NoiseOverlay />
        <CustomCursor />
        <SmoothScroll>{children}</SmoothScroll>
      </body>
    </html>
  );
}
