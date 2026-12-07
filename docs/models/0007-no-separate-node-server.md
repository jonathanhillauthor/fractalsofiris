# 0007. No separate Node server

- **Status:** Accepted
- **Date:** 2026-12-05

## Context

Server-side logic is needed for things like access checks, signed URLs, form handling, and later payment webhooks. That logic could live in a separate backend server or inside the Next.js app.

## Decision

**Don't run a separate Node/Express (or other) server.** Put server logic in Next.js server features on Vercel: Server Components, Server Functions (Server Actions), Route Handlers, and `proxy.ts`. Revisit only if a concrete need arises that these can't meet (e.g. long-running jobs or persistent connections). Record that change as a new decision.

## Alternatives considered

- **Separate Express/Fastify API server:** Clear separation, but a second service to host, secure, deploy and pay for.
- **Supabase Edge Functions for all server logic:** Useful for some database-adjacent tasks, and still allowed case by case, but splitting core app logic across two platforms adds complexity.

## Consequences

- One codebase and one deployment. Server code sits next to the pages that use it.
- Subject to Vercel's function limits (execution time, memory, no always-on processes). Heavy or long tasks, such as generating the AI-voice audiobook, may later need a background-job service or Supabase Edge Functions.
