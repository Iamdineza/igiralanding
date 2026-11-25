import LandingPage from '@/components/brand-landing-page'

import { getBlogCards } from '@/lib/published-blog'

export default async function Page() {
  return <LandingPage source={await getBlogCards()} />
}
