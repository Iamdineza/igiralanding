import LegalPage from '@/components/legal-page'
import { privacySections } from '@/lib/legal-content'
import { pageMetadata } from '@/lib/seo'

export const metadata = pageMetadata({ title: 'Privacy Policy | Igira Provisoire', description: 'How Igira Provisoire collects, uses and protects your information.', path: '/privacy' })

export default function PrivacyPage() {
  return <LegalPage eyebrow="Legal" title="Privacy Policy" sections={privacySections} other={{ href: '/terms', label: 'Terms of Service' }} />
}
