import LandingPage from '@/components/landing-page'
import { getPublishedPosts, getUploadedImage } from '@/lib/published-blog'

export default async function Page() {
  const published = await getPublishedPosts(4).catch(() => [])
  return <LandingPage published={published.map(post => ({ slug: post.slug, title: post.title, imageKey: post.featured_image_key ?? undefined, image: getUploadedImage(post) }))} />
}
