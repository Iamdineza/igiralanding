import DonatePage from '@/components/donate-page'
import { pageMetadata } from '@/lib/seo'

export const metadata = pageMetadata({ title: 'Support Igira Provisoire | Donate', description: 'Igira Provisoire stays free for learners across Rwanda. Contribute with MTN MoMoPay or Equity Bank.', path: '/donate' })

export default function Page() {
  return <DonatePage />
}
