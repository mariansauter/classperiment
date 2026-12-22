# Load, crash and restore drills — November 14, 2026

This is the current evidence for how the platform behaves under a full lecture hall. It replaces
the June run (`docs/LOAD-TEST-2026-06.md`) as the reference: that one predates the state snapshot,
the nginx rate limits and the move to the current server.

**In one sentence:** the production server carried 450 simultaneous virtual students behind a
single IP address without one error or one throttled request, a session survived a hard crash of
the server process, and the nightly database backup restored without an error.

All three drills ran from scripts on 14 November 2026, against v0.23.1, the version in production
that day.

## 1. Load test against production

- **Target**: https://classperiment.com, production (one vServer with 4 cores and 8 GB RAM, nginx
  with the rate limits of `docs/DEPLOY-SPRINT1.md` Part 9 switched **on** → Next.js under systemd,
  PostgreSQL on localhost).
- **Generator**: one machine over the public internet, so every request came from one address,
  like a lecture hall behind one campus NAT address. Latencies include the real network round trip.
- **Harness**: `scripts/load/loadTest.cjs`, as in June. Each virtual student joins once, polls the
  session state every ~3 s (jittered) and sends one summary at a random point of the run. Two
  WebSocket dashboard clients count the live updates.
- **Profile**: 25, 100, 200, 300 and 450 virtual students in steps over 5.5 minutes, one session
  of the short Stroop task.

| Request | Requests | Errors | Throttled (429) | Median | 95 % below | Max |
|---|---|---|---|---|---|---|
| join | 450 | 0 | 0 | 33 ms | 49 ms | 137 ms |
| sync poll (every ~3 s) | 26,886 | 0 | 0 | 33 ms | 48 ms | 1,116 ms |
| summary | 450 | 0 | 0 | 37 ms | 50 ms | 291 ms |
| **total** | **27,786** | **0** | **0** | | | |

- The two dashboard connections received 903 live updates; neither connection dropped.
- The server stayed calm: load average 0.26 on 4 cores, peak memory 630 MB of 7.9 GB.
- Headroom against nginx: the general API zone allows 200 requests per second per address (burst
  200). 450 students produced about 150 requests per second, so one address carries roughly 600
  students before the limit throttles. The harness polls more often than the real client (every
  5 s ± 1 s), so 450 real phones cause fewer requests than this run. In July the zone allowed
  60 requests per second per address, which a full hall behind one address would have exceeded.
- The test session was marked as test data and deleted afterwards; it left no row in the usage
  statistics.

## 2. Crash in the middle of a session

Run locally against a production build, never against production. 40 virtual students join,
30 of them send their summaries one after another, then the server process is killed hard
(no warning, as in a crash), restarted, and the rest of the class continues.

| | Kill 6 s after the last summary | Kill 0.4 s after the last summary |
|---|---|---|
| Session present after the restart, same run | yes | yes |
| Lecturer's key still valid | yes | yes |
| Phones keep working | 40 of 40 | 40 of 40 |
| Summaries kept | 30 of 30 | 29 of 30 |
| A summary sent twice counts once | yes | yes |
| The remaining 10 submit afterwards | 10 of 10 | 10 of 10 |

The server writes its state to disk at most about 2 s after a change (`docs/DEPLOY-SPRINT1.md`
Part 10). A hard crash can therefore lose what arrived in the last 2 s; in the drill that was one
summary. The phone does not notice, because it had already received its confirmation, so it does
not send again. An orderly restart (a deploy, `systemctl restart`, an automatic system update)
writes first and loses nothing: production restarted three times in the 14 hours before the
drill (two deploys and one automatic system update), and the sessions were back each time.

## 3. Backup restore drill

Last night's database backup (`docs/DEPLOY-SPRINT1.md` Part 7) was restored on the server into a
throwaway database and compared with production, which was only read. The throwaway database was
deleted afterwards.

| Table | Restored | Production |
|---|---|---|
| published sessions | 20 | 20 |
| usage statistics | 473 | 473 |
| COIL links | 3 | 3 |
| feedback | 3 | 3 |
| cron runs | 1 | 1 |

Errors while restoring: 0. Duration: 0.1 s. Indexes 12 of 12, migrations 8 of 8.

Live and unpublished sessions are not in the database backup by design: they live in memory and
in the state snapshot (`.data/session-state.json`), which the restart drill above covers.

## What these drills cannot show

- 300 real phones on a lecture hall's Wi-Fi, with weak reception and screens that lock.
- The behaviour of a real campus network (proxies, captive portals, NAT tables under load).
- Timing accuracy on real devices.
- Heavier server work than one session of a light task: tasks with a between-subjects design or
  a heavy class presenter, and many sessions resident at the same time, were not part of the run.

## Reproduction

The harness creates its own session through the instructor API, needs no accounts, aborts on a
failing health check and purges its session at the end:

```bash
BASE_URL=https://<your host> STAGES=25:30,100:60,200:60,300:60,450:120 node scripts/load/loadTest.cjs
```

The stage durations above are an example of a 5.5-minute profile; run it against production only
in a quiet slot and with the operator's agreement. From one machine the run stays below the nginx
limits up to about 600 virtual students.
