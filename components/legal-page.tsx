import type { ReactNode } from 'react'
import SiteShell from '@/components/site-shell'
import { LEGAL_UPDATED, type LegalSection } from '@/lib/legal-content'

// Renders **bold** and [label](url) from the stored legal text. Nothing else is interpreted.
function inline(text: string): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/g).filter(Boolean).map((part, i) => {
    const bold = part.match(/^\*\*(.+)\*\*$/)
    if (bold) return <strong key={i}>{bold[1]}</strong>
    const link = part.match(/^\[(.+)\]\((.+)\)$/)
    if (link) {
      const external = link[2].startsWith('http')
      return <a key={i} href={link[2]} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>{link[1]}</a>
    }
    return part
  })
}

export default function LegalPage({ eyebrow, title, sections, other }: { eyebrow: string; title: string; sections: LegalSection[]; other: { href: string; label: string } }) {
  return <SiteShell className="legal-page">
    <header className="site-page-heading site-container legal-heading">
      <span className="site-eyebrow">{eyebrow}</span>
      <h1>{title}</h1>
      <p>Last updated: {LEGAL_UPDATED}</p>
    </header>
    <article className="site-container legal-body">
      {sections.map(section => <section key={section.title}>
        <h2>{section.title}</h2>
        {section.paragraphs.map(p => <p key={p}>{inline(p)}</p>)}
        {section.items.length > 0 && <ul>{section.items.map(item => <li key={item}>{inline(item)}</li>)}</ul>}
      </section>)}
      <p className="legal-other">See also: <a href={other.href}>{other.label}</a></p>
    </article>
  </SiteShell>
}
