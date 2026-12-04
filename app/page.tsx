import LandingPage from '@/components/brand-landing-page'
import { homeFaq } from '@/lib/home-faq'
import { faqJsonLd, jsonLdScript, pageMetadata } from '@/lib/seo'
import { getBlogCards } from '@/lib/published-blog'

// Most visitors search in Kinyarwanda ("ikizamini cya provisoire online"), so the title leads with it.
export const metadata = pageMetadata({
  title: 'Ikizamini cya Provisoire Online | Igira Provisoire Rwanda',
  description: "Kora ikizamini cya provisoire online: ibibazo, isuzuma n'ibyapa byo mu muhanda mu Kinyarwanda, English na Français. Prepare for Rwanda's driving theory test.",
  path: '/',
})

export default async function Page() {
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(faqJsonLd(homeFaq))} />
    <LandingPage source={await getBlogCards()} />
  </>
}
