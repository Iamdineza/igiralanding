import LegalPage from '@/components/legal-page'
import { termsSections } from '@/lib/legal-content'
import { pageMetadata } from '@/lib/seo'

export const metadata = pageMetadata({ title: 'Terms of Service | Igira Provisoire', description: 'The terms for using Igira Provisoire, the Rwanda driving theory practice platform.', path: '/terms' })

export default function TermsPage() {
  return <LegalPage eyebrow="Legal" title="Terms of Service" sections={termsSections} other={{ href: '/privacy', label: 'Privacy Policy' }} />
}
