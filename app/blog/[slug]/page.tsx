import { outboundHref } from '@/lib/outbound-links'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, ArrowRight, ArrowUpRight, Clock3 } from 'lucide-react'
import SiteShell from '@/components/site-shell'
import Markdown from 'react-markdown'
import { getPublishedPost, getUploadedImage } from '@/lib/published-blog'
import { APP_ORIGIN } from '@/lib/site-config'
import { CANONICAL_ORIGIN, SHARE_IMAGE } from '@/lib/seo'
import { blogArticles, getArticle } from '@/lib/blog-data'
import { landingPageAssets } from '@/lib/landing-assets'

async function findArticle(slug: string) {
  const legacy = getArticle(slug)
  const published = await getPublishedPost(slug).catch(error => {
    if (!legacy) throw error
    return undefined
  })
  const article = published ?? legacy
  const imageKey = published?.featured_image_key ?? legacy?.imageKey
  const asset = getUploadedImage(published) ?? (imageKey ? landingPageAssets[imageKey] : undefined)
  return { article, legacy, published, asset }
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const { article, published, asset } = await findArticle(slug)
  if (!article) return { title: 'Article | Igira Provisoire' }
  const title = published?.seo_title || article.title
  const description = published?.seo_description || article.excerpt
  const canonical = new URL(`/blog/${slug}`, CANONICAL_ORIGIN).toString()
  return {
    title: `${title} | Igira Provisoire`,
    description,
    alternates: { canonical },
    openGraph: {
      type: 'article',
      title,
      description,
      url: canonical,
      siteName: 'Igira Provisoire',
      images: asset ? [{ url: new URL(asset.src, CANONICAL_ORIGIN), alt: asset.alt }] : [SHARE_IMAGE],
    },
    twitter: { card: 'summary_large_image', title, description, images: [asset ? new URL(asset.src, CANONICAL_ORIGIN).toString() : SHARE_IMAGE.url] },
  }
}

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { article, legacy, published, asset } = await findArticle((await params).slug)
  if (!article) notFound()
  const category = legacy?.category ?? 'Learning guide'
  const related = blogArticles.filter(item => item.slug !== article.slug).slice(0, 2)
  return <SiteShell className="guide-page">
    <header className="guide-heading site-container"><Link href="/blog" className="guide-back-link"><ArrowLeft size={17} aria-hidden="true" />Back to blog</Link><span className="site-eyebrow">{category}</span><h1>{article.title}</h1><p>{article.excerpt}</p><div className="guide-meta"><span>{published?.author_name ?? 'Igira learning guide'}</span>{legacy && <span><Clock3 size={15} />{legacy.readTime}</span>}</div></header>
    <div className="site-container">{asset && <div className="guide-cover"><img src={asset.src} alt={asset.alt} width={1200} height={700} /></div>}<div className="guide-layout"><article className="guide-body">{published ? <Markdown skipHtml disallowedElements={['img']} components={{
      a: ({ href, children, title }) => href
        ? <a href={outboundHref(href, 'article_body')} title={title}>{children}</a>
        : <span>{children}</span>,
    }}>{published.body_markdown}</Markdown> : <><section id="understanding"><h2>Start with understanding</h2><p>Preparing for the road starts with understanding the choices we make as road users. This guide brings the most important ideas into a simple, practical format so you can study with clarity.</p></section><section id="context"><h2>Build understanding, not just memory</h2><p>Read each rule in context, then test yourself with practice questions. When you understand why a rule exists, it becomes easier to recognize and apply it on exam day and on the road.</p></section><section id="preparation"><h2>Keep your preparation consistent</h2><p>Short, focused study sessions can make a real difference. Review traffic rules, learn road signs and use timed mock tests to build confidence at your own pace.</p></section><div className="guide-note">Igira is a preparation resource. Always follow current official rules and examination guidance.</div></>}</article><aside className="guide-sidebar">{!published && <><span className="site-eyebrow">In this guide</span><nav aria-label="In this guide"><a href="#understanding">Start with understanding</a><a href="#context">Learn the context</a><a href="#preparation">Keep practising</a></nav></>}<div className="guide-practice"><span>Make it practical</span><h3>Put your knowledge to the test.</h3><p>Continue your preparation in the Igira application.</p><a className="brand-button brand-button-navy" href={outboundHref(`${APP_ORIGIN}/practice`, 'article_app')}>Open practice <ArrowUpRight size={17} /></a></div></aside></div></div>
    <section className="guide-related"><div className="site-container"><div className="site-section-heading"><div><span className="site-eyebrow">Continue learning</span><h2>Another step forward.</h2></div><Link href="/blog" className="brand-text-link">All articles <ArrowRight size={18} /></Link></div><div className="related-grid">{related.map(item => <Link key={item.slug} className="related-card" href={`/blog/${item.slug}`}><img src={landingPageAssets[item.imageKey].src} alt={landingPageAssets[item.imageKey].alt} width={300} height={220} loading="lazy" /><div><span>{item.category}</span><h3>{item.title}</h3><small>{item.readTime}</small></div><ArrowUpRight size={20} /></Link>)}</div></div></section>
  </SiteShell>
}
