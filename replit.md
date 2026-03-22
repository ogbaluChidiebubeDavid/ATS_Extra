# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)
- **AI**: Replit AI Integrations (OpenAI gpt-5.2)
- **PDF Extraction**: ApyHub API (APYHUB_API_KEY env var)

## Structure

```text
artifacts-monorepo/
├── artifacts/              # Deployable applications
│   ├── api-server/         # Express API server
│   └── ats-pro/            # ATS Pro frontend (React + Vite)
├── lib/                    # Shared libraries
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas from OpenAPI
│   ├── db/                 # Drizzle ORM schema + DB connection
│   └── integrations-openai-ai-server/  # Replit OpenAI AI integration
├── scripts/                # Utility scripts
├── pnpm-workspace.yaml
├── tsconfig.base.json
├── tsconfig.json
└── package.json
```

## ATS Pro — AI-Driven CV Optimizer

### Features
- **CV Upload**: Upload PDF (via ApyHub PDF-to-text) or paste text directly
- **ATS Analysis**: Scans CV against job description, returns score (0-100), matched/missing keywords, suggestions
- **CV Rewrite**: AI rewrites CV to naturally incorporate missing keywords and optimize for ATS
- **Cover Letter**: Generates tailored, personalized cover letter based on CV + job description

### API Endpoints (all under `/api/ats/`)
- `POST /api/ats/extract-pdf` — Extracts text from base64 PDF via ApyHub
- `POST /api/ats/analyze` — Analyzes CV vs job description (GPT-5.2)
- `POST /api/ats/rewrite` — Rewrites CV for ATS optimization (GPT-5.2)
- `POST /api/ats/cover-letter` — Generates tailored cover letter (GPT-5.2)

### Environment Variables
- `APYHUB_API_KEY` — ApyHub API key for PDF text extraction
- `AI_INTEGRATIONS_OPENAI_BASE_URL` — Auto-configured by Replit AI Integrations
- `AI_INTEGRATIONS_OPENAI_API_KEY` — Auto-configured by Replit AI Integrations
- `DATABASE_URL` — PostgreSQL connection (auto-provisioned by Replit)

## TypeScript & Composite Projects

Every package extends `tsconfig.base.json` which sets `composite: true`. The root `tsconfig.json` lists all packages as project references.

## Root Scripts

- `pnpm run build` — runs `typecheck` first, then recursively runs `build` in all packages that define it
- `pnpm run typecheck` — runs `tsc --build --emitDeclarationOnly` using project references

## Packages

### `artifacts/api-server` (`@workspace/api-server`)
Express 5 API server. Routes in `src/routes/`. Uses `@workspace/integrations-openai-ai-server` for AI calls.

### `artifacts/ats-pro` (`@workspace/ats-pro`)
React + Vite frontend for ATS Pro. Single-page app with multiple states: landing, analyzing, results, rewriting, cover letter.

### `lib/integrations-openai-ai-server` (`@workspace/integrations-openai-ai-server`)
Replit AI Integrations OpenAI server package. Pre-configured OpenAI SDK client using `AI_INTEGRATIONS_OPENAI_BASE_URL` and `AI_INTEGRATIONS_OPENAI_API_KEY`.
