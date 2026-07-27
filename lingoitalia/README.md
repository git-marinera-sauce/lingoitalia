# LingoItalia

Italian learning MVP on **Cloudflare Workers** + **D1**.

## Features

- Starter curriculum: greetings, café, numbers, getting around
- Practice flashcards (IT↔EN) with local pronunciation hints
- Anonymous learner progress stored in D1 (cookie-based)
- Static UI served from Worker assets
- Animal coach mascots (Leo, Pip, Coco, Bella, Kiki) cut from the character sheet with transparent backgrounds

## Quick start

```bash
cd lingoitalia
npm install
npx wrangler d1 migrations apply lingoitalia --local
npm run dev
```

Open `http://localhost:8787`.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Local Worker + D1 |
| `npm test` | Vitest (Workers pool) |
| `npm run deploy` | Deploy Worker (requires Cloudflare auth + real D1 id) |
| `npm run db:migrate:local` | Apply D1 migrations locally |
| `npm run cf-typegen` | Regenerate `Env` types |

## API

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Health check |
| `GET` | `/api/lessons` | List lessons |
| `GET` | `/api/lessons/:slug` | Lesson + words |
| `GET` | `/api/practice?lesson=&limit=` | Random practice cards |
| `GET` | `/api/progress` | Learner progress summary |
| `POST` | `/api/progress` | Record `{ wordId, correct }` |

## Deploy notes

1. Create a D1 database: `npx wrangler d1 create lingoitalia`
2. Put the returned `database_id` into `wrangler.jsonc`
3. Apply migrations remotely: `npx wrangler d1 migrations apply lingoitalia --remote`
4. `npm run deploy`

## Project layout

```
lingoitalia/
  migrations/     D1 schema + seed
  public/         Frontend assets
  src/index.ts    Hono Worker API
  wrangler.jsonc
```
