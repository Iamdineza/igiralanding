import { CANONICAL_ORIGIN, SHARE_IMAGE, jsonLdScript, siteJsonLd } from '@/lib/seo'
import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { DM_Sans } from 'next/font/google'
import './globals.css'
import './brand.css'
import './site-pages.css'

const dmSans = DM_Sans({ subsets: ['latin'], weight: ['400', '500', '600', '700', '800'], variable: '--font-dm-sans' })

export const metadata: Metadata = {
  title: 'Igira Provisoire | Driving Test Preparation in Rwanda',
  description: "Prepare for Rwanda's driving theory test with practice questions, mock tests, traffic rules and road sign education in English, French and Kinyarwanda.",
  generator: 'Igira Provisoire',
  // app/favicon.ico (16/32/48) is added automatically. Google needs a square icon in multiples of 48 px.
  icons: {
    icon: [
      { url: '/icon-48.png', sizes: '48x48', type: 'image/png' },
      { url: '/icon-96.png', sizes: '96x96', type: 'image/png' },
      { url: '/favicon.png', sizes: '192x192', type: 'image/png' },
    ],
    apple: [{ url: '/apple-icon.png', sizes: '180x180', type: 'image/png' }],
  },
  metadataBase: new URL(CANONICAL_ORIGIN),
  openGraph: { type: 'website', siteName: 'Igira Provisoire', images: [SHARE_IMAGE] },
  twitter: { card: 'summary_large_image', images: [SHARE_IMAGE.url] },
}

export const viewport: Viewport = { colorScheme: 'light', themeColor: '#0B2B51', width: 'device-width', initialScale: 1 }

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" className="bg-background"><body className={`${dmSans.variable} antialiased`}><script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(siteJsonLd)} />{children}{process.env.NEXT_PUBLIC_ENABLE_VERCEL_ANALYTICS === 'true' && <Analytics />}</body></html>
}
