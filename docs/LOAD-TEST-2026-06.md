# Load Test Report — June 10, 2026 (UGo! milestone M6)

> **Historical.** This run tested v0.3.x on the former bwCloud server, before the state snapshot,
> the nginx rate limits and the move to the current server. The current evidence is
> [`LOAD-TEST-2026-11.md`](LOAD-TEST-2026-11.md) (450 virtual students behind one address with the
> nginx limits on, plus crash and backup-restore drills).

**Verdict: PASS at 2× the target.** The production deployment handled **400 concurrent
virtual students with a 0.00% error rate** across 18,767 requests; the application's
"200+ concurrent participants" claim is verified with full headroom.

## Setup

- **Target**: https://class.cognimize.eu (production: bwCloud m1.medium, Nginx → Next.js 16
  under systemd, PostgreSQL on localhost)
- **Harness**: `scripts/load/loadTest.cjs` (dependency-free Node; committed). Each virtual
  student mirrors the real client: one join request, a ~3 s jittered sync poll loop, and one
  summary POST at a randomized point of the run. Two WebSocket dashboard clients subscribe
  via `/api/ws` and count live aggregate pushes.
- **Profile**: 25 VUs/30 s → 100 VUs/60 s → 200 VUs/120 s → 400 VUs/60 s (273 s total),
  single stroop_short session, purged after the run.
- **Generator**: local workstation over the public internet (latencies therefore include
  real WAN round-trip, ~30 ms — the same path students use).

## Results

| Endpoint | Requests | Errors | p50 | p90 | p95 | p99 | max |
|---|---|---|---|---|---|---|---|
| join (`GET /api/session`) | 400 | 0 | 36 ms | 50 ms | 59 ms | 119 ms | 290 ms |
| sync poll (`GET /api/session?intent=sync`) | 17,967 | 0 | 36 ms | 49 ms | 55 ms | 76 ms | 382 ms |
| summary (`POST /api/summary`) | 400 | 0 | 38 ms | 54 ms | 62 ms | 78 ms | 126 ms |
| **total** | **18,767** | **0 (0.00%)** | | | | | |

WebSocket: 803 aggregate pushes delivered to the 2 dashboard clients, 0 socket errors —
every accepted summary produced a push to every subscriber, in order, throughout the ramp.

Stage progression (sync p95 stayed flat as load grew 16×):

| Stage | Cumulative syncs | Errors | sync p95 |
|---|---|---|---|
| 25 VUs / 30 s | 244 | 0 | 58 ms |
| 100 VUs / 60 s | 2,218 | 0 | 58 ms |
| 200 VUs / 120 s | 10,096 | 0 | 56 ms |
| 400 VUs / 60 s | 17,967 | 0 | 55 ms |

## Interpretation

- Latencies are dominated by network round-trip; server processing time is in the
  single-digit milliseconds even at 400 concurrent pollers (~130 req/s sustained).
- The summary path — which invalidates and recomputes the class aggregate and pushes to
  WebSocket subscribers on every accepted submission — showed no degradation through 400
  accumulated summaries in one session (p95 62 ms). The aggregate-cache hash mechanism
  works as designed.
- No file-descriptor, memory, or Nginx limits were approached
  (`LimitNOFILE=65536` was set during the Sprint-1 hardening).

## Conclusions for teaching use

- A ~100-student lecture (the Allgemeine Psychologie I pilot) operates at 25% of the
  verified load — comfortable margin.
- A simultaneous Ulm + Oxford COIL session (2 × ~100 students, two sessions) is also
  within the verified envelope.
- No remediation required. Re-run after any architecture change:
  `BASE_URL=https://class.cognimize.eu STAGES=25:30,100:60,200:120,400:60 node scripts/load/loadTest.cjs`
- Since 2026-06-11 Nginx rate-limits `/api/` at 60 r/s per IP (this run predates that).
  A single-machine re-run of the full profile (~130 r/s from one IP) will be throttled —
  temporarily disable the `limit_req` line in `location /api/` for the test, or generate
  load from several machines (see docs/DEPLOY-SPRINT1.md, Part 9).

## Reproduction

The harness creates its own session via the instructor API, requires no test accounts,
cleans up after itself (purge), and aborts on a failing health check. Raw run log:
`outputs/loadtest-prod.log` (not committed).
