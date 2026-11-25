import 'server-only'
import { connection } from 'next/server'
import { cache } from 'react'
import type { AssetKey } from '@/lib/landing-assets'

export const BLOG_CACHE_TAG = 'published-blog'

interface PublishedSummary {
  locale: string
  slug: string
  title: string
  excerpt: string
  author_name: string
  published_at: string
  updated_at: string
  featured_image_key: AssetKey | null
  featured_object_path?: string | null
  featured_image_alt?: string | null
}

interface PublishedArticle extends PublishedSummary {
  body_markdown: string
  seo_title: string | null
  seo_description: string | null
}

async function readPublished<T>(name: string, fallback: string, parameters: Record<string, string>): Promise<T[]> {
  await connection()
  const backend = process.env.CMS_INTERNAL_API_URL
  if (!backend) return []
  const key = process.env.CMS_PUBLIC_API_KEY
  const read = (rpc: string) => {
    const url = new URL(`${backend.replace(/\/$/, '')}/rest/v1/rpc/${rpc}`)
    url.search = new URLSearchParams(parameters).toString()
    return fetch(url, {
      headers: key ? { apikey: key, Authorization: `Bearer ${key}` } : undefined,
      next: { revalidate: 60, tags: [BLOG_CACHE_TAG] },
      signal: AbortSignal.timeout(5000),
    })
  }
  let response = await read(name)
  if (response.status === 404) response = await read(fallback)
  if (!response.ok) throw new Error(`Published CMS endpoint returned HTTP ${response.status}`)
  const rows: unknown = await response.json()
  if (!Array.isArray(rows)) throw new Error('Published CMS endpoint returned an invalid feed')
  return rows as T[]
}

export async function getPublishedPosts(limit = 100, offset = 0) {
  return readPublished<PublishedSummary>('cms_public_posts_v3', 'cms_public_posts_v2', {
    p_locale: 'en', p_limit: String(limit), p_offset: String(offset),
  })
}

export const getPublishedPost = cache(async (slug: string) => {
  const rows = await readPublished<PublishedArticle>('cms_public_post_v3', 'cms_public_post_v2', {
    p_locale: 'en', p_slug: slug,
  })
  return rows[0]
})

export function getUploadedImage(article?: PublishedSummary) {
  return article?.featured_object_path && article.featured_image_alt
    ? { src: `/blog/media/${encodeURIComponent(article.featured_object_path)}`, alt: article.featured_image_alt }
    : undefined
}
