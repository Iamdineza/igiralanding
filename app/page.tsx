import LandingPage from '@/components/landing-page'
import { getPublishedPosts } from '@/lib/published-blog'

export default async function Page() {
  const published = await getPublishedPosts(4).catch(() => [])
  return <LandingPage published={published.map(({ slug, title, featured_image_key }) => ({ slug, title, imageKey: featured_image_key ?? undefined }))} />
}
