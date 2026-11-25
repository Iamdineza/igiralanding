import { SITE_ORIGIN } from '@/lib/site-config'

/** Tag outbound web links while keeping navigation and existing attribution intact. */
export function outboundHref(href: string, placement: string): string {
  if (!/^https?:\/\//i.test(href)) return href
  let url: URL
  try {
    url = new URL(href)
  } catch {
    return href
  }
  if (url.origin === SITE_ORIGIN || url.username || url.password) return href

  const tags = {
    utm_source: 'igiraprovisoire.rw',
    utm_medium: 'referral',
    utm_campaign: 'igira_landing',
    utm_content: placement,
  }
  for (const [name, value] of Object.entries(tags)) {
    if (!url.searchParams.has(name)) url.searchParams.set(name, value)
  }
  return url.href
}
