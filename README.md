# Classperiment

Classperiment (formerly Cognimize Classroom) is a web-based live experimentation platform for cognitive psychology teaching. An instructor creates a short session, students join from their own devices (laptop or phone), each student runs the task locally in the browser, and the instructor dashboard aggregates the submitted summaries live for discussion in class. A summary carries no name or account, only a random device ID. Sessions can optionally be published as class-level aggregates to a cross-institutional comparison page (the Global Highscore System).

Classperiment is classroom demonstration software: it lets students experience classic paradigms on their own devices. Browser timing depends on the device, and a class result is not a laboratory measurement.

Live deployment: https://classperiment.com (the previous address class.cognimize.eu redirects there)

## Stack

- Next.js 16 (App Router, Turbopack builds) + React 19 + TypeScript
- Tailwind CSS + shadcn-style components
- next-intl (English and German as base languages; since v0.23 also French, Spanish, Brazilian Portuguese and Italian, since v1.1 Polish and Japanese, since v1.2 Turkish, since v1.3 Hungarian, live with a notice that the translation is not verified yet); every page lives under `/en`, `/de`, `/fr`, `/es`, `/pt-BR`, `/it`, `/pl`, `/tr`, `/ja` or `/hu`, and unprefixed paths redirect there from small server pages (`src/app/<route>/page.tsx`, language from cookie or `Accept-Language`)
- Zustand with local persistence for the student client
- In-memory server state for live sessions; PostgreSQL (via drizzle-orm) for published class results, one anonymous usage record per session, and feedback entries
- Hand-rolled WebSocket push for the live instructor dashboard (upgrades at `/api/ws`), with HTTP polling as fallback for both flows

## Current Shape

### Student flow

- Landing page to enter or resume a session code (QR/link join supported)
- Consent screen with explicit voluntariness consent; sharing the summary is pre-selected but visibly untickable
- Instructions screen that respects the instructor session state
- Browser-based task runner; on landscape phones a focus mode hides all non-task chrome and locks the stimulus area to a constant height
- Result screen with the personal summary, honest submission status, and optional manual sharing

### Instructor flow

- Create a live session from a catalog of 89 tasks; generic config form driven by task metadata
- An instructor token is issued at creation (stored in the creating browser); all session actions and the class results require it. A device that only knows the session code sees session state and counters, until the backup code is pasted there
- Start, end, reset, clone, lock, unlock, and purge controls; staged reveal of class results
- Live dashboard with participant count, presenter plots (class means ± 95% CI), distribution histogram, and quick diagnostics
- Publish the class result to the persistent rankings dataset, in one of two ways. The option "Publish the class result anonymously" is pre-selected when a session is created and can be switched off there or in the dashboard: if it stays on, the server writes the entry when the session is ended, or when it expires without having been ended, without institution and session label. Or the instructor publishes with country, institution and a session label. Republish updates; retraction is supported via a manage token

### Task architecture

Each task is registered once as a task module plus a lightweight task definition:

- `src/lib/tasks/registry.ts`: runtime task modules
- `src/lib/tasks/taskMetadata.ts`: server-safe metadata, config fields, and distribution selectors
- `src/lib/tasks/catalog.ts`: client catalog used by the UI
- `src/lib/tasks/serverSummary.ts` / `instructorPresenter.ts`: aggregate and presenter logic

All 89 tasks were run on desktop and mobile and reviewed internally against the published paradigms; the newest ones carry the status "In testing" until they have been tried in class (timings, condition balancing, canonical metrics); this review is not an independent validation, and timing accuracy across devices has not been measured. Trial finalization is re-entrancy-guarded against batched input events.

## Session Lifecycle & Data Model

- Live sessions live in server memory (session metadata, latest summary per `clientId`, cached aggregates, dashboard sockets) with a continuous disk snapshot (`.data/session-state.json`): a restart or redeploy mid-lecture rehydrates the running sessions. Ended sessions stay exportable for 12 hours, then purge.
- With sharing enabled, the browser submits a task-specific summary: the person's scores (for example mean reaction times and hit rates), quality flags, a random client ID, user agent, window size, a timestamp and, where the instructor enabled them, the optional demographic answers. How detailed the summary is depends on the task. For many tasks it also holds the course of the task in condensed form (for each trial a short stimulus code, the response, whether it was correct, and the reaction time), and for tasks with individual judgements it holds those answers. Such a summary is enough to reconstruct a run trial by trial; the complete local data set of the task stays on the device, and words typed freely are not transmitted verbatim. Instructors holding the session's token can export the submissions as CSV and, for the tasks that have one, a trial file.
- A student can end the sharing on the result page; the server then deletes that device's summary from the session. A CSV exported before and a class result published before do not change (privacy notice, section 7).
- Independently of sharing, a join ping with the client ID, sent once consent is confirmed, feeds the joined counter (each device counted once per session); with sharing enabled, a start ping when the task begins feeds the started counter.
- Publishing writes one row per class into PostgreSQL (`published_sessions`): task and task version, the task settings of the session, country, participant count, the headline value, and per-condition means with confidence intervals; with an explicit publication also the institution and a session label. No per-student values are persisted: means, shares and differences that rest on fewer than 5 persons are left out, and optional demographic counts pass a minimum-respondent and minimum-cell filter (`src/lib/publishPolicy.ts`). An automatic entry is written only from 10 students with an evaluable result and after an automatic check of the data (`src/lib/autoPublishRules.ts`).
- With a database configured, the server also stores one anonymous usage record per session (`session_usage`: times truncated to the minute, counters, task and version, coarse country codes, and from 5 persons with an evaluable result the class values of the session; no session code, no client IDs) and the entries sent through the feedback form (`feedback`). Without `DATABASE_URL` none of this exists: publishing, rankings, feedback and usage records are off, and live sessions work as before.
- How long each of these is kept (live sessions and their snapshot, usage records, published entries, feedback, backups, logs) is set out in the privacy notice at `/privacy`, sections 7, 8 and 14. Those texts, the legal notice and every identifier of the operator describe the deployment at classperiment.com; whoever runs a fork has to replace them with their own.
- Published entries are contributions by instructors and are not verified: institution names are free text and results are computed in the students' browsers. The operator can remove entries; the dataset is meant for classroom comparison, not as a reference dataset. Entries keep the task version and the task settings of their session; the rankings can be limited to entries with the standard settings.
- `/api/health` reports version, uptime, boot identity, and database status. `/api/rankings` serves the published dataset behind the public leaderboard at `/rankings` (with class-vs-class comparison and COIL partner links).

## Commands

```bash
npm install
npm run dev          # development server
npm run lint         # ESLint 9 (flat config) — CI requires 0 errors
npm run test:smoke   # invariant checks + German copy coverage + type-checks core modules
npm test             # unit tests (node:test via scripts/runTests.cjs)
npm run build        # production build (Turbopack)
npm run db:generate  # generate a drizzle migration from src/lib/server/schema.ts
npm run db:migrate   # apply migrations (requires DATABASE_URL)
node scripts/e2ePublish.cjs       # end-to-end test of the instructor's publication (requires a running server with DATABASE_URL)
node scripts/e2eAutoPublish.cjs   # end-to-end test of the automatic publication (same requirement; use a throwaway database)
```

CI (`.github/workflows/ci.yml`) runs lint, smoke, tests, and the build on pushes to `main` and `develop` and on pull requests.

## Configuration

All environment variables are optional for local development — see
[`.env.example`](.env.example) for the full contract (`DATABASE_URL`,
`ADMIN_TOKEN`, `GEOIP_DB_PATH`, the Umami analytics pair, the ntfy push
for new feedback, the nightly Telegram digest, and the build-time switches
for local review builds). Without `DATABASE_URL`, publishing, rankings, COIL links,
feedback, and usage statistics degrade gracefully and everything else works;
analytics and push notifications stay off unless their variables are set.

## Project Layout

- `src/app`: student and instructor routes plus API routes (`_screens` holds the client screens)
- `src/lib/store.ts`: persisted client session state
- `src/lib/serverStore.ts`: in-memory live-session store (+ instructor tokens)
- `src/lib/server/`: PostgreSQL layer (`db.ts`, `schema.ts`, `publish.ts`) and the WebSocket frame codec
- `src/lib/tasks`: task runners, metadata, aggregation, presenter, and German runtime-copy tables
- `drizzle/`: committed SQL migrations
- `tests` + `scripts/runSmoke.cjs`: smoke harness
- `docs/`: server runbook (`DEPLOY-SPRINT1.md`), update guide, instructor guide, accessibility notes, load-test reports (current: `LOAD-TEST-2026-11.md`)

## Deployment

Production runs on a single Ubuntu vServer: Nginx (TLS, Let's Encrypt) → Next.js on `127.0.0.1:3000` under systemd, PostgreSQL on localhost, nightly `pg_dump` backups. Deploys are git-based:

```bash
# on the server
~/apps/classroom/deploy.sh   # pull → npm ci → migrate → build → restart → health check
```

See `docs/DEPLOY-SPRINT1.md` for the full server setup runbook.

## Running Your Own Instance

- The legal pages describe the operator of classperiment.com and must be replaced with your own details before you go live. Their texts live in `src/content/impressum/` (legal notice), `src/content/privacy/` (privacy policy) and `src/content/accessibility/` (accessibility statement), one file per language (`en.ts`, `de.ts`; the other languages show the English text with a notice). The operator's contact address is also written in `src/lib/news.ts` (`NEWS_CONTACT_EMAIL`, the news page and the semester update), `src/app/[locale]/requests/page.tsx` (`CONTACT_EMAIL`, the wishlist), the support page texts in `src/content/support/` and the support link in `src/lib/supportLink.ts`; replace those too. Since v1.0.1 the support page, the dashboard's support card and the note above the Create page name the running costs of classperiment.com in its operator's first person, with his name under them: the amounts and sentences are in `src/content/support/` and in the message files under `pages.instructorSession.supportCard` and `pages.instructor.whatsNew`, the name is `SUPPORT_SIGNATURE` in `src/lib/supportLink.ts`. Replace them with your own, or retire the note (`WHATS_NEW_ID` in `src/lib/whatsNew.ts`) and leave the card out.
- Usage analytics (Umami) and feedback push notifications (ntfy) are off unless you set their variables; if you enable them, describe them in your privacy policy.
- The app expects to run behind a reverse proxy that terminates TLS, sets `X-Real-IP` from the socket address, and limits request rates and body sizes (`docs/DEPLOY-SPRINT1.md` documents the nginx setup in use). Run one process only: live sessions are held in memory.
- `npm start` listens on `127.0.0.1:3000` only, so nothing but the proxy on the same machine can reach the app; keep a firewall that allows only SSH, HTTP and HTTPS (`docs/DEPLOY-SPRINT1.md`, Part 6). To try a production build from a phone on your local network, override the address: `npm start -- -H 0.0.0.0`.
- The license does not grant trademark rights (Apache-2.0, section 6): run your instance under your own name and logo, describe your own affiliation, and remove the university and funder logos in `public/logos/` unless you have their permission.
- The videos on `/teach` are not part of the repository (`public/media/` is ignored); without them the players show a short "video unavailable" notice.

## Adding A New Task

1. Create a task module in `src/lib/tasks` exporting `Instructions`, `Runner`, `SummaryView`, `computeSummary`, and `validateConfig`.
2. Register it in `src/lib/tasks/registry.ts`.
3. Add its server-safe metadata in `src/lib/tasks/taskMetadata.ts` (including the distribution selector). Set `holdResultUntilReveal: true` if a student's own result would tell classmates who are still working what the task is about; the session result page then shows it only after the class result is revealed.
4. Add catalog copy in `src/lib/tasks/taskLibrary.ts`, an icon in `src/lib/tasks/taskIcons.ts`, and a presenter definition in `instructorPresenter.ts`; new presenter label keys go into `pages.instructorSession.results.presenter.labels` in both message files.
5. Add a duration model in `src/lib/tasks/taskDuration.ts` and the task's default durations to `REFERENCE_SECONDS` in `tests/taskDuration.test.ts`.
6. Add German runtime-copy entries (`src/lib/tasks/runtimeCopy/de/<task>.ts`, see `scripts/i18n/README.md`), run `npx tsx scripts/i18n/runtimeCopyTemplate.ts` and `node scripts/i18n/generateRuntimeCopyIndex.cjs`, and regenerate messages: `node scripts/updateTaskMessages.cjs`.
7. `npm test` and `npm run test:smoke` enforce that all registries stay in sync.

## Known Constraints

- Live-session state is in memory with a disk snapshot: restarts/redeploys rehydrate running sessions, but a deploy still drops dashboard WebSockets and delays ingestion — `deploy.sh` refuses to restart over an active lecture unless forced.
- Single-server, single-process architecture; suitable for classroom scale. On 14 November 2026 production carried 450 simultaneous virtual students behind one IP address, with the nginx rate limits on, without an error or a throttled request (27,786 requests); a session survived a hard crash of the server process and the nightly backup restored cleanly. See `docs/LOAD-TEST-2026-11.md`, including what the test cannot show (real phones on lecture-hall Wi-Fi).
- No accounts: instructor authority is the per-session token in the creating browser; published rows are managed via manage tokens.

## Verification

CI runs `npm run lint`, `npm run test:smoke`, `npm test` and `npm run build` on every push to `main` and `develop` and on pull requests; the state of a commit is the state of its CI run. The two publication routes have end-to-end scripts that need a server with a PostgreSQL database (`scripts/e2ePublish.cjs`, `scripts/e2eAutoPublish.cjs`); they are not part of CI and are run by hand against a local server before a release. Mobile, locale and WebSocket behaviour is checked by hand against the production build before a release, not by an automated test.

## Security

Please report vulnerabilities privately, not as public issues — see [`SECURITY.md`](SECURITY.md).

## License

Apache License 2.0 — see [`LICENSE`](LICENSE) and [`NOTICE`](NOTICE).
The bundled webfonts are licensed under the SIL Open Font License 1.1
([`src/fonts/LICENSES.md`](src/fonts/LICENSES.md)). Developed in the UGo!
project at Ulm University, funded by Stiftung Innovation in der Hochschullehre.
