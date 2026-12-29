import type { Metadata, Viewport } from 'next';
import { Poppins, Unbounded } from 'next/font/google';
import Script from 'next/script';
import { SmoothScroll } from '@/components/motion/SmoothScroll';
import { Cursor } from '@/components/system/Cursor';
import { Loader } from '@/components/system/Loader';
import { TransitionProvider } from '@/components/system/RouteTransition';
import { ThemeSlashEffect } from '@/components/system/ThemeSlashEffect';
import { profile } from '@/content';
import { buildSiteJsonLd, serializeJsonLd } from '@/lib/jsonLd';
import './globals.css';

const unbounded = Unbounded({
  subsets: ['latin'],
  weight: ['500', '600', '700', '800'],
  variable: '--font-unbounded',
  display: 'swap',
});

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600'],
  variable: '--font-poppins',
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: `${profile.name} | ${profile.role}`,
    template: `%s | ${profile.name}`,
  },
  description: profile.metaDescription,
  keywords: [
    'Federico Justian Wijono',
    'Federico JW',
    'Fico JW',
    'federicojw',
    'ficojw',
    'federicojw portfolio',
    'federicojw binus',
    'fico binus',
    'Federico Justian Wijono portfolio',
    'Software & Fullstack Engineer',
    'Fullstack Web Developer',
    'Mobile App Developer',
    'BINUS University Computer Science',
  ],
  creator: profile.name,
  publisher: profile.name,
  metadataBase: new URL('https://www.federicojw.my.id'),
  alternates: {
    canonical: '/',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
  },
  authors: [{ name: profile.name, url: 'https://www.federicojw.my.id' }],
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://www.federicojw.my.id',
    siteName: profile.brand,
    title: `${profile.name} | ${profile.role}`,
    description: profile.metaDescription,
    images: [
      {
        url: '/assets/og/og-default.png',
        width: 1200,
        height: 630,
        alt: `${profile.name} | ${profile.role}`,
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: `${profile.name} | ${profile.role}`,
    description: profile.metaDescription,
    images: ['/assets/og/og-default.png'],
  },
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/favicon.svg', type: 'image/svg+xml' },
      { url: '/icon-48.png', sizes: '48x48', type: 'image/png' },
      { url: '/icon-192.png', sizes: '192x192', type: 'image/png' },
    ],
    apple: [{ url: '/apple-icon.png', sizes: '180x180', type: 'image/png' }],
    shortcut: ['/favicon.ico'],
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: dark)', color: '#0A0A0A' },
    { media: '(prefers-color-scheme: light)', color: '#FAFAFA' },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const siteJsonLd = serializeJsonLd(buildSiteJsonLd());
  const enableVercelAnalytics = process.env.VERCEL === '1';

  return (
    <html
      lang="en"
      data-theme="dark"
      data-palette="default"
      data-bg="silk"
      data-accent="red"
      className={`${unbounded.variable} ${poppins.variable}`}
      suppressHydrationWarning
    >
      <head>
        <Script src="/theme-init.js" strategy="beforeInteractive" />
        <script type="application/ld+json">{siteJsonLd}</script>
        {enableVercelAnalytics ? (
          <Script src="/_vercel/insights/script.js" strategy="afterInteractive" />
        ) : null}
      </head>
      <body className="min-h-screen bg-bg font-sans text-text antialiased">
        <a
          href="#home"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[120] focus:rounded-pill focus:bg-accent focus:px-5 focus:py-2.5 focus:text-sm focus:font-medium focus:text-accent-foreground"
        >
          Skip to content
        </a>
        <Loader />
        <ThemeSlashEffect />
        <Cursor />
        <SmoothScroll>
          <TransitionProvider>
            <div className="relative z-10">{children}</div>
          </TransitionProvider>
        </SmoothScroll>
      </body>
    </html>
  );
}
