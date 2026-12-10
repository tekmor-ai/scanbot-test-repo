# acme-platform

Monorepo for the Acme platform: web dashboard, public API, billing, ML scoring, reporting, an edge gateway and a search indexer.

| Path | Stack |
| --- | --- |
| apps/api | Express + TypeScript |
| apps/web | Next.js |
| packages/shared | TypeScript utilities |
| tools/cli | Node CLI (pnpm) |
| tools/legacy-admin | Node admin scripts (yarn) |
| services/billing-py | Flask (pip) |
| services/ml-py | FastAPI (poetry) |
| services/reports-py | Python workers (uv) |
| services/gateway-go | Go + gin |
| services/indexer-rs | Rust + axum |
