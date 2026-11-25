import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { getArticle } from '@/lib/blog-data'
import Markdown from 'react-markdown'
import { getPublishedPost, getUploadedImage } from '@/lib/published-blog'
import { landingPageAssets } from '@/lib/landing-assets'
import { Footer, LandingNavbar } from '@/components/landing-page'

async function resolveArticle(slug: string) {
  const legacy = getArticle(slug)
  const published = await getPublishedPost(slug).catch(error => {
    if (!legacy) throw error
    return undefined
  })
  return { legacy, published }
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const { legacy, published } = await resolveArticle(slug)
  const title = published?.seo_title || published?.title || legacy?.title
  const imageKey = published?.featured_image_key ?? legacy?.imageKey
  const asset = getUploadedImage(published) ?? (imageKey ? landingPageAssets[imageKey] : undefined)
  return {
    title: title ? `${title} | Igira Provisoire` : 'Article | Igira Provisoire',
    description: published?.seo_description || published?.excerpt || legacy?.excerpt,
    alternates: title ? { canonical: `https://igiraprovisoire.rw/blog/${slug}` } : undefined,
    openGraph: title ? {
      type: 'article',
      title,
      description: published?.seo_description || published?.excerpt || legacy?.excerpt,
      images: asset ? [{ url: new URL(asset.src, 'https://igiraprovisoire.rw'), alt: asset.alt }] : undefined,
    } : undefined,
  }
}

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { legacy, published } = await resolveArticle((await params).slug)
  const article = published ?? legacy
  if (!article) notFound()
  const imageKey = published?.featured_image_key ?? legacy?.imageKey
  const asset = getUploadedImage(published) ?? (imageKey ? landingPageAssets[imageKey] : undefined)
  return <main className="subpage article-page"><LandingNavbar /><header className="article-header"><Link href="/blog" className="article-back-link"><ArrowLeft size={16} /> <span>Back to blog</span></Link>{legacy && <span className="pill">{legacy.category}</span>}<h1>{article.title}</h1><p>{article.excerpt}</p><span className="article-read">{published ? published.author_name : `${legacy?.readTime} · Igira Provisoire`}</span></header><article className="article-body">{asset && <div className="article-hero-image"><img src={asset.src} alt={asset.alt} /></div>}{published ? <Markdown skipHtml disallowedElements={['img']}>{published.body_markdown}</Markdown> : <><p>Preparing for the road starts with understanding the choices we make as road users. This guide brings the most important ideas into a simple, practical format so you can study with clarity.</p><h2>Build understanding, not just memory</h2><p>Read each rule in context, then test yourself with practice questions. When you understand why a rule exists, it becomes easier to recognize and apply it on exam day and on the road.</p><h2>Keep your preparation consistent</h2><p>Short, focused study sessions can make a real difference. Review traffic rules, learn road signs and use timed mock tests to build confidence at your own pace.</p></>}<Link href="https://app.igiraprovisoire.rw" className="button button-yellow">Get Started <ArrowRight size={17} /></Link></article><Footer /></main>
}
