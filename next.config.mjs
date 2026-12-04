// Old practice-app addresses on the main domain (from before the app moved to app.igiraprovisoire.rw).
// Google still sends visitors to some of them, e.g. /student/login, so they move permanently to the app.
// /privacy, /terms and /donate are pages of this site now (the app redirects them here).
const APP_URL = (process.env.NEXT_PUBLIC_APP_URL || 'https://app.igiraprovisoire.rw').replace(/\/$/, '')
const LEGACY_APP_PATHS = [
  '/home', '/practice', '/practice-complete', '/test', '/grading', '/result-pass', '/result-fail',
  '/account-settings', '/maintenance',
  '/partner-register', '/partner-login', '/partner-dashboard',
  '/student/:path*', '/school/:path*',
]

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  ...(process.env.IGIRA_REHEARSAL_BUILD === '1' ? { experimental: { cpus: 2 } } : {}),
  poweredByHeader: false,
  async redirects() {
    // Skip if the app is configured on this same host (local builds), which would loop.
    if (new URL(APP_URL).hostname === 'igiraprovisoire.rw') return []
    return LEGACY_APP_PATHS.map(source => ({ source, destination: `${APP_URL}${source}`, permanent: true }))
  },
  async headers() {
    return [{ source: '/:path*', headers: [
      { key: 'X-Content-Type-Options', value: 'nosniff' },
      { key: 'X-Frame-Options', value: 'DENY' },
      { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
      { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
    ] }]
  },
  images: {
    unoptimized: true,
  },
}

export default nextConfig
