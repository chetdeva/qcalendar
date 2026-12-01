# Quanttoria

Online math tutoring platform for kids (quanttoria.com). Monorepo of independent Node services and Next.js apps, run together with Docker Compose and deployed to one AWS EC2 box behind Caddy. Built with Claude Code from 2026-10-03 (~200 commits, most co-authored). `build-history.md` has the full commit timeline.

## Layout

| Dir | Role | Dev port |
|---|---|---|
| `home-ui` | Public marketing site: SEO grade/goal pages, FAQs, free-class form, privacy/terms. Content in `home-ui/content/{site,pages}.ts` | 3004 |
| `users-ui` / `users-service` | Accounts, roles (student/teacher/admin), invites, admin portal, plan & billing pages | 3003 / 3010 |
| `calendar-ui` / `calendar-service` | Class scheduling, lesson booking, Google Meet (Jitsi fallback), free-class leads | 3002 / 3000 |
| `chat-ui` / `chat-service` | Student-mentor chat; calendar-service decides who may talk | 3005 / 3001 |
| `dashboard-ui` / `dashboard-service` | Student/teacher dashboards, assignments, grades | 3006 / 3007 |
| `billing-service` | Plans, subscriptions, lesson credits; payment gateway is swappable (fake, Cashfree, Razorpay). Opt-in via `COMPOSE_PROFILES=billing` and `BILLING_SERVICE_KEY` | 3012 |
| `components-ui` | Shared React pieces (header, footer, billing/student nudges, site meta). Not a package; imported by the UIs | n/a |
| `deploy/`, `docker/`, `.github/workflows/deploy.yml` | Caddy config, Dockerfiles, deploy workflow | n/a |

Auth and Postgres are Supabase. Login is shared across subdomains by a cookie on `.<domain>`. The calendar and billing services fall back to an embedded PGlite database when `DATABASE_URL` is empty.

## Commands

- Run everything: `docker compose up --build` (needs root `.env` with `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY`, plus `users-service/.env` with the Supabase secret key; see `.env.example`). Stop any `npm run dev` servers on the ports above first.
- A service: `cd <x>-service && npm run dev` (Node `--watch`, runs TypeScript directly, `.env` loaded) and `npm test` (Node's built-in test runner).
- A UI: `cd <x>-ui && npm run dev`, `npm run build`, `npm run test:e2e` (Playwright). `users-ui` also has `npm test` for `lib/*.test.ts`.
- CI runs `npm test` for the five `*-service` dirs, then builds arm64 images and deploys (manual "Run workflow", see `deploy/README.md`).

## Conventions and gotchas

- **Next.js is a newer version than your training data.** Each UI has an `AGENTS.md` (imported by its `CLAUDE.md`): read `node_modules/next/dist/docs/` before writing Next code. Note `proxy.ts` in the UIs.
- Dev scripts set `NODE_OPTIONS=--max-http-header-size=65536` (large Supabase auth cookies); keep it.
- Services call each other with shared keys (`USERS_SERVICE_API_KEY`, `BILLING_SERVICE_KEY`, `LEADS_API_KEY`). Empty key means that feature is off, and the services are written to degrade that way: no billing means every lesson is free, no SMTP means emails are only logged.
- Billing rules: only a Trial lesson can be the free class; tutoring needs a subscription; cancel, remove or decline gives the class credit back; price depends on the student's grade.
- Copy rules on the public site: say "coach" or "mentor" (not "tutor") in body copy, no per-class prices on grade pages or `llms.txt`, no reviews naming other companies, no emoji in dashboard headings.
- Grade pages (3-5, 6-8, 9-10) follow one shape: grade topics, why it's hard, worked example, 8 FAQs.
- Deploy: a failed image pull must fail the run. Don't chain it with `&&` inside the loop; that once hid "no space left on device".
- Production server: us-west-1 EC2 next to the Supabase DB. Details and ssh in `deploy/README.md`. Never commit `.env` files or keys.
- Commit style: `<area>: <what changed and why it matters>`, small PRs from topic branches (`chetdeva/<topic>`).
