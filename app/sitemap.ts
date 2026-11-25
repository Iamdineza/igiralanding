import type { MetadataRoute } from 'next'
import { blogArticles } from '@/lib/blog-data'
import { getPublishedPosts } from '@/lib/published-blog'

const origin = 'https://igiraprovisoire.rw'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const entries = new Map<string, MetadataRoute.Sitemap[number]>()
  for (const path of ['/', '/sponsors', '/creator', '/blog', ...blogArticles.map(({ slug }) => `/blog/${slug}`)]) {
    const url = `${origin}${path}`
    entries.set(url, { url })
  }
  try {
    for (let offset = 0; offset <= 10000; offset += 100) {
      const posts = await getPublishedPosts(100, offset)
      for (const post of posts) {
        const url = `${origin}/blog/${post.slug}`
        entries.set(url, { url, lastModified: post.updated_at })
      }
      if (posts.length < 100) break
    }
  } catch {
    // Keep already indexed legacy URLs available while the CMS is unreachable.
  }
  return [...entries.values()]
}
