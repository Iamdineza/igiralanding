import type { Metadata } from 'next'
import { APP_ORIGIN } from '@/lib/site-config'

// The one public address of the landing site. home.igiraprovisoire.rw serves the same build,
// so canonicals always point here, whatever NEXT_PUBLIC_SITE_URL the image was built with.
export const CANONICAL_ORIGIN = 'https://igiraprovisoire.rw'

export const SHARE_IMAGE = { url: '/og-image.png', width: 1200, height: 630, alt: 'Igira Provisoire: ikizamini cya provisoire online' }

/** Title, description, canonical, Open Graph and Twitter card for one landing page. */
export function pageMetadata({ title, description, path }: { title: string; description: string; path: string }): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { type: 'website', siteName: 'Igira Provisoire', title, description, url: path, images: [SHARE_IMAGE] },
    twitter: { card: 'summary_large_image', title, description, images: [SHARE_IMAGE.url] },
  }
}

/** Organization + WebSite structured data, shared by every page. */
export const siteJsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': `${CANONICAL_ORIGIN}/#organization`,
      name: 'Igira Provisoire',
      url: `${CANONICAL_ORIGIN}/`,
      logo: `${CANONICAL_ORIGIN}/favicon.png`,
      email: 'info@igiraprovisoire.rw',
      founder: { '@type': 'Person', name: 'Didier Ineza', url: `${CANONICAL_ORIGIN}/creator` },
    },
    {
      '@type': 'WebSite',
      '@id': `${CANONICAL_ORIGIN}/#website`,
      name: 'Igira Provisoire',
      alternateName: ['Kwigira Provisoire', 'Ikizamini cya Provisoire Online'],
      url: `${CANONICAL_ORIGIN}/`,
      inLanguage: ['rw', 'en', 'fr'],
      publisher: { '@id': `${CANONICAL_ORIGIN}/#organization` },
    },
    {
      '@type': 'WebApplication',
      name: 'Igira Provisoire',
      url: `${APP_ORIGIN}/`,
      applicationCategory: 'EducationalApplication',
      operatingSystem: 'Web browser',
      inLanguage: ['rw', 'en', 'fr'],
      publisher: { '@id': `${CANONICAL_ORIGIN}/#organization` },
    },
  ],
}

/** FAQPage data built from the questions that are visible on the page. */
export function faqJsonLd(items: readonly (readonly [string, string])[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map(([name, text]) => ({ '@type': 'Question', name, acceptedAnswer: { '@type': 'Answer', text } })),
  }
}

/** Safe JSON for a <script type="application/ld+json"> tag. */
export function jsonLdScript(data: unknown) {
  return { __html: JSON.stringify(data).replace(/</g, '\\u003c') }
}
