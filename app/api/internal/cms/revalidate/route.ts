import { timingSafeEqual } from 'node:crypto'
import { revalidateTag } from 'next/cache'
import { BLOG_CACHE_TAG } from '@/lib/published-blog'

export async function POST(request: Request) {
  const secret = process.env.CMS_REVALIDATION_SECRET
  if (!secret) return new Response(null, { status: 404 })
  const provided = Buffer.from(request.headers.get('authorization') ?? '')
  const expected = Buffer.from(`Bearer ${secret}`)
  if (provided.length !== expected.length || !timingSafeEqual(provided, expected)) {
    return new Response(null, { status: 401 })
  }
  revalidateTag(BLOG_CACHE_TAG, { expire: 0 })
  return new Response(null, { status: 204 })
}
