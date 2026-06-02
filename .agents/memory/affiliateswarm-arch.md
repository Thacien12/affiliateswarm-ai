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
const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");
const API = (p: string) => `${BASE}/api${p}`;
```
Never use root-relative `/api/...` — the web artifact is mounted at `/web/` not `/`.

## DB Schema Location
All 6 new tables are in `lib/db/src/schema/` and exported from `lib/db/src/schema/index.ts`. After any schema change: `pnpm --filter @workspace/db run push`.

## OpenAI Integration
`@workspace/integrations-openai-ai-server` must be in `artifacts/api-server/package.json` dependencies AND referenced in both `artifacts/api-server/tsconfig.json` and root `tsconfig.json`. Uses `AI_INTEGRATIONS_OPENAI_BASE_URL` + `AI_INTEGRATIONS_OPENAI_API_KEY` from Replit AI Integrations (not user secrets).
