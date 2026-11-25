# igiralanding

Self-hosting preparation and the local review are documented in [docs/HOSTING-REVIEW.md](docs/HOSTING-REVIEW.md). No VPS deployment or DNS change has been performed by that batch. Use the pinned pnpm version and `pnpm typecheck` before building.

This is a [Next.js](https://nextjs.org) project bootstrapped with [v0](https://v0.app).

## Built with v0

This repository is linked to a [v0](https://v0.app) project. You can continue developing by visiting the link below -- start new chats to make changes, and v0 will push commits directly to this repo. Every merge to `main` will automatically deploy.

[Continue working on v0 →](https://v0.app/chat/projects/prj_dd5FlyuiIkXmMd45zDk5TmQ8NR7Y)

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

## Learn More

To learn more, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.
- [v0 Documentation](https://v0.app/docs) - learn about v0 and how to use it.

## VPS CMS integration

For staging, point `CMS_INTERNAL_API_URL` at the staging Supabase API gateway reachable on the landing container's private network. Set `CMS_PUBLIC_API_KEY` only when the gateway requires its public anon JWT. Keep both values server-side and use published-content access for the landing site.

The first integration reads English articles at the existing `/blog/[slug]` URLs. A published CMS article replaces the legacy entry with the same slug. Other legacy articles keep their existing pages and images.

The Next.js runtime caches published reads for 60 seconds. Configure `CMS_REVALIDATION_SECRET` for the private `POST /api/internal/cms/revalidate` endpoint. The publisher sends the secret as a Bearer credential. Keep the route off public ingress and call it over the private Docker network. In staging, confirm that a publish refreshes the article, listing, homepage and sitemap without a Next.js rebuild or restart.

## Outbound links

Use `outboundHref(url, placement)` from `lib/outbound-links.ts` when adding a link to the learner app or an external website. Choose a stable placement such as `sponsor_profile`. The helper adds missing UTM fields and preserves any attribution already supplied by the destination URL.
