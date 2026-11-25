'use client'

import * as React from 'react'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { blogArticles, blogCategories } from '@/lib/blog-data'
import { landingPageAssets, type AssetKey } from '@/lib/landing-assets'

type BlogCard = {
  slug: string
  title: string
  excerpt: string
  category?: string
  imageKey?: AssetKey
  image?: { src: string; alt: string }
  readTime?: string
}

export function BlogIndexGrid({ published = [] }: { published?: BlogCard[] }) {
  const [activeCategory, setActiveCategory] = React.useState('All')
  const publishedSlugs = new Set(published.map(article => article.slug))
  const articles: BlogCard[] = [
    ...published.map(article => ({ ...blogArticles.find(legacy => legacy.slug === article.slug), ...article })),
    ...blogArticles.filter(article => !publishedSlugs.has(article.slug)),
  ]
  const visibleArticles = activeCategory === 'All' ? articles : articles.filter(article => article.category === activeCategory)
  return <><div className="category-tabs" role="tablist" aria-label="Filter articles"><span className="category-label">Browse by topic</span><div className="category-options">{blogCategories.map((category) => <button key={category} className={activeCategory === category ? 'active' : ''} onClick={() => setActiveCategory(category)} role="tab" aria-selected={activeCategory === category}>{category}</button>)}</div></div><div className="blog-index-grid">{visibleArticles.map((article) => { const asset = article.image ?? (article.imageKey ? landingPageAssets[article.imageKey] : undefined); return <article className="blog-index-card" key={article.slug}>{asset && <div className="blog-card-image"><img src={asset.src} alt={asset.alt} loading="lazy" /></div>}{article.category && <div className="article-meta"><span>{article.category}</span><span>{article.readTime}</span></div>}<h2>{article.title}</h2><p>{article.excerpt}</p><Link href={`/blog/${article.slug}`} className="text-link">Read article <ArrowRight size={16} /></Link></article> })}</div></>
}
