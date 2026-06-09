---
name: AffiliateSwarm Architecture
description: Key non-obvious decisions for the AffiliateSwarm AI project — crypto, agent defaults, API URL pattern
---

## Credential Encryption
AES-256-CBC using SHA-256 hash of SESSION_SECRET as the key. Values are encrypted before insert and never returned decrypted. The `/api/credentials/status` endpoint returns metadata only (no values). Deleting re-inserts on upsert — no update-in-place.

**Why:** Users store real affiliate API keys and campaign IDs. Never expose them.

**How to apply:** Any route that reads credentials must use the `decrypt()` helper only for internal agent use, never in API responses.

## Agent Defaults
Both Product Scout and Publisher agents default to `approvalRequired: true` and `automationLevel: "semi-autopilot"`. Publisher uses manual export mode (not API publishing) unless the user has obtained OAuth developer access.

**Why:** MVP safety. Platform OAuth requires app review and developer accounts that users may not have.

**How to apply:** When adding new agent actions, always check `approvalRequired` from the training profile before proceeding automatically.

## userId
All DB rows use `userId = "default"` (no auth system). When auth is added, replace this default in all queries.

## Web → API URL Pattern
Web pages that call the backend must use:
```ts
const API = (p: string) => `/api${p}`;
```
**Never** use `${import.meta.env.BASE_URL}/api${p}` — BASE_URL is `/web/` so that gives `/web/api/...` which routes to Vite (port 22333), NOT the API server. The proxy routes `/api` to the API server (port 8080) and `/web/` to Vite, so API calls must start with `/api` not `/web/api`.

**Why:** The shared reverse proxy matches most-specific prefix first. `/web/api/products` matches `/web/` and goes to Vite, silently returning HTML 404 with `r.ok = false`. This causes silent empty states — deceptive because no JS error is thrown if you guard with `if (r.ok)`.

**How to apply:** All fetch calls in `artifacts/web/src/` use `const API = (p: string) => \`/api\${p}\`` with no BASE_URL prefix.

## DB Schema Location
All 6 new tables are in `lib/db/src/schema/` and exported from `lib/db/src/schema/index.ts`. After any schema change: `pnpm --filter @workspace/db run push`.

## Admin Auth — Token over Cookies
Admin auth uses a stateless HMAC token (signed with SESSION_SECRET) returned from signin/signup, stored in browser localStorage, and sent as `Authorization: Bearer <token>`. The server reads userId via `userIdFromRequest()` (Bearer header first, express-session cookie as fallback) in both `/api/auth/me` and the `requireAdmin` middleware.

**Why:** The Replit preview runs the web app inside a cross-origin iframe under replit.com. Browsers block/partition third-party cookies there, so `express-session` cookies (even `SameSite=None; Secure` + `trust proxy`) never get stored — login appeared to succeed (signin 200) but the next `/me` was always 401. curl worked because curl has no third-party-cookie policy. Token-in-localStorage sidesteps the cookie policy entirely.

**How to apply:** Any new protected fetch from the web MUST go through the `apiFetch()` helper (in `artifacts/web/src/lib/authToken.ts`), which attaches the Bearer header from localStorage. Never call a protected `/api/...` route with raw `fetch` — it will 401 in the iframe. Do NOT rely on the session cookie for browser auth in the iframe.

## Web @types/react duplication
Two `@types/react` versions resolve in the tree (e.g. 19.1.17 and 19.2.14). Importing a workspace lib (e.g. `@workspace/api-client-react`) into the web app can drag the conflicting copy into web's type graph, producing cryptic `VoidOrUndefinedOnly ... two different types with this name exist` errors in unrelated UI files (e.g. ui/spinner.tsx).

**Why:** Transitive peer deps pull a second @types/react; tsc then sees two unrelated React type identities.

**How to apply:** Don't import generated API-client libs into web unless web actually uses the generated hooks. The dashboard pages use mock/AppContext data, not generated hooks, so web should avoid importing `@workspace/api-client-react`.

## OpenAI Integration
`@workspace/integrations-openai-ai-server` must be in `artifacts/api-server/package.json` dependencies AND referenced in both `artifacts/api-server/tsconfig.json` and root `tsconfig.json`. Uses `AI_INTEGRATIONS_OPENAI_BASE_URL` + `AI_INTEGRATIONS_OPENAI_API_KEY` from Replit AI Integrations (not user secrets).

## gpt-5-mini is a reasoning model — budget completion tokens generously
`gpt-5-mini` spends `max_completion_tokens` on internal reasoning BEFORE emitting any output. A budget that looks fine for the visible answer can be fully consumed by reasoning, returning an EMPTY content string with `finish_reason="length"`. Long outputs (e.g. a Markdown blog article) need ~6000 tokens; even short JSON (a social caption) needs ~2000+. Short budgets (700–2000) silently yield empty/truncated JSON.

**Why:** The AffiliateSwarm orchestrator's Blog Writer + Publisher returned 0 results with no errors — the writers got empty strings and returned null. Bumping budgets (blog 6000, social 2500) fixed it. Always pair JSON output with `response_format: { type: "json_object" }` so truncation surfaces as invalid JSON rather than garbage.

**How to apply:** When an OpenAI call returns empty/invalid output, FIRST suspect token starvation — log `finish_reason` and raw length, then raise `max_completion_tokens`. Never silently `return null` on empty AI output; throw with `finish_reason` + length so the failure is visible.

## Singleton "default" rows need a unique constraint, not get-or-create
A get-or-create helper that does `SELECT … LIMIT 1; if none INSERT` races itself: the boot-time in-process scheduler tick and a concurrent HTTP request both saw no row and both inserted, producing TWO rows for the same logical singleton (`userId = "default"`).

**Why:** There's an await gap between the existence check and the insert. Two callers interleave.

**How to apply:** For any per-user/singleton row, put a UNIQUE constraint on the natural key (e.g. `userId`) in the Drizzle schema AND at the DB level, then make the helper idempotent: `insert(...).onConflictDoNothing({ target: table.userId })` followed by a `SELECT … ORDER BY id LIMIT 1`. Never rely on the LIMIT-1-then-insert pattern alone.

## In-process scheduler caveats + run-lock
Daily automation uses an in-process `setInterval` (15min) + initial `setTimeout` calling `runDueSchedule()`, guarded by a module-level `pipelineRunning` boolean set SYNCHRONOUSLY at the first line of `runPipeline` (before any await). That synchronous set is what makes the lock correct: a second concurrent caller throws "already in progress" before it can start.

**Why:** Only one heavy agent pipeline should run at a time, and the once-per-UTC-day guard reads `lastRunAt`. The synchronous lock closes the TOCTOU window between checks and the run.

**How to apply:** The in-process scheduler ONLY fires while the server process is alive. Autoscale deploys that scale to zero will NOT fire it reliably — for production daily runs use a Reserved VM / always-on deployment or Replit Scheduled Deployments hitting `/api/agents/schedule/run`. The lock is single-instance only; multi-instance needs an atomic DB claim (conditional UPDATE … RETURNING).

## drizzle-kit push is interactive — it can block in CI/agent shells
`pnpm --filter @workspace/db run push` (drizzle-kit) can hang on an interactive TTY prompt (e.g. `promptNamedWithSchemasConflict`) even with a force flag, with no way to answer from a non-interactive shell.

**How to apply:** When push blocks, apply the DDL directly via SQL (`CREATE TABLE IF NOT EXISTS …`, `ALTER TABLE … ADD CONSTRAINT …`) through the code-execution `executeSql` helper, keeping the Drizzle schema file as the source of truth so types stay correct.
