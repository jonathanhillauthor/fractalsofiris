# 0003. Vercel hosting with GitHub auto-deploys

- **Status:** Accepted
- **Date:** 2026-12-05

## Context

The site needs hosting that runs Next.js well, deploys without manual steps, and costs nothing while the site is in development.

## Decision

Host on **Vercel**, connected to the GitHub repo `jonathanhillauthor/fractalsofiris`. Every push to `main` deploys to production automatically, and other branches get preview deployments. Use free tiers (Vercel Hobby, Supabase Free) during development. **Upgrade to Vercel Pro before paid memberships launch**, because the Hobby plan is for non-commercial use only.

## Alternatives considered

- **Netlify / Cloudflare Pages:** Capable, but Vercel builds Next.js and supports its newest features first.
- **Self-managed server (VPS):** Cheaper at scale, but requires managing servers, TLS and deploys.

## Consequences

- Deploys need no manual steps, but anything pushed to `main` goes live, so check changes before pushing.
- Environment variables must be set in Vercel (Production + Preview) as well as `.env.local`.
- Moving to Vercel Pro (a recurring cost) is a hard requirement before charging fans.
