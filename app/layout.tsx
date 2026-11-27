import type { Metadata } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import './globals.css'
import { SITE_URL, profile, personJsonLd } from '@/lib/site'

const _geist = Geist({ subsets: ["latin"] });
const _geistMono = Geist_Mono({ subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: 'Sumit Soni',
  description: profile.description,
  keywords: [...profile.skills],
  authors: [{ name: profile.name, url: SITE_URL }],
  alternates: {
    canonical: '/',
    types: { 'text/markdown': '/index.md' },
  },
  openGraph: {
    type: 'profile',
    url: '/',
    siteName: profile.name,
    title: profile.name,
    description: profile.description,
    firstName: profile.givenName,
    lastName: profile.familyName,
    locale: 'en_US',
  },
  twitter: {
    card: 'summary_large_image',
    title: profile.name,
    description: profile.description,
  },
  generator: 'v0.app',
  icons: {
    icon: [
      {
        url: '/icon-light-32x32.png',
        media: '(prefers-color-scheme: light)',
      },
      {
        url: '/icon-dark-32x32.png',
        media: '(prefers-color-scheme: dark)',
      },
      {
        url: '/icon.svg',
        type: 'image/svg+xml',
      },
    ],
    apple: '/apple-icon.png',
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body className="font-sans antialiased">
        <script
          type="application/ld+json"
          // JSON-LD must be inline; escape '<' so the payload can't close the tag.
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(personJsonLd()).replace(/</g, '\\u003c'),
          }}
        />
        {children}
        <Analytics />
      </body>
    </html>
  )
}
