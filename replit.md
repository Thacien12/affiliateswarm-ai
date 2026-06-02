# AffiliateSwarm AI

A full-stack affiliate marketing command center — web dashboard + mobile app — powered by AI agents that scout products, generate content, and manage publishing workflows.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080 at /api)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string, `SESSION_SECRET` — used for AES-256 credential encryption

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5 on port 8080 at `/api`
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)
- Web: React + Vite + Tailwind + shadcn/ui + wouter
- Mobile: Expo (React Native)
- AI: OpenAI via Replit AI Integrations (`@workspace/integrations-openai-ai-server`)

## Where things live

- `lib/db/src/schema/` — all DB tables (credentials, agent-training, agent-action-log, social-accounts, product-scout, publishing-approval)
- `artifacts/api-server/src/routes/` — API routes (product-scout, credentials, agent-training, social, approvals)
- `artifacts/web/src/pages/` — all 15 web pages
- `artifacts/web/src/components/Layout.tsx` — sidebar nav (3 sections: Core, AI Agents, Platform)
- `lib/integrations-openai-ai-server/` — OpenAI client wrapper

## Architecture decisions

- Credentials are AES-256-CBC encrypted using SESSION_SECRET before DB storage; never returned decrypted; status endpoint returns metadata only
- All agent actions logged to `agentActionLogTable` for audit trail
- Publisher agent defaults to "manual" export mode (MVP) — OAuth publishing requires platform developer accounts; users copy-paste content
- `userId` defaults to `"default"` for all DB rows (no auth system yet)
- Product Scout uses OpenAI to generate affiliate-ready product suggestions with trend/competition/audience scores

## Product

- **Dashboard** — revenue, clicks, conversions overview + recent agent activity
- **Campaigns** — manage eBay affiliate campaigns with seed data
- **Content** — AI-generated content queue
- **AI Agents** — overview of all agents
- **Analytics** — revenue/traffic charts
- **Links** — affiliate link tracker
- **Programs** — affiliate program management (eBay Partner Network)
- **Publishing** — publishing queue management
- **Settings** — platform configuration
- **Product Scout** — AI agent that discovers affiliate-ready products (calls `/api/agents/product-scout/run`)
- **Approval Center** — review and approve products + posts before publishing (calls `/api/approvals/*`)
- **Agent Training** — configure automation level, allowed/blocked actions, tone for each AI agent
- **Credential Vault** — AES-256 encrypted storage for API keys, campaign IDs, tokens
- **Social Connections** — register social platform accounts for publishing (manual export or API mode)

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- Web pages that call the backend use `import.meta.env.BASE_URL` for the API base path — always use `BASE_URL.replace(/\/$/, "") + "/api/..."` pattern
- Never run `pnpm dev` at workspace root — use workflows
- After any DB schema change, run `pnpm --filter @workspace/db run push`
- After adding a lib dependency to api-server, run `pnpm install` from root
- The `@workspace/integrations-openai-ai-server` lib is referenced in both `artifacts/api-server/tsconfig.json` and root `tsconfig.json`

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
