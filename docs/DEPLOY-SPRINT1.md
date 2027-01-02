# Sprint 1 deployment runbook — Postgres, publish pipeline, git deploys

This is the operator's runbook for classperiment.com, kept as a worked example: it records how
that one server was set up and changed over time, not a clean-machine installer. If you host your
own instance, replace host names, paths and the domain with yours.

Target (since 2026-09-08): a single vServer (Ubuntu 24.04, `classroom.service`, app at
`/home/ubuntu/apps/classroom`, Nginx → 127.0.0.1:3000, domain classperiment.com since the v0.9.0
rebrand). The legacy host class.cognimize.eu must keep pointing at this server permanently: nginx
answers it with a 301 to classperiment.com so printed QR codes and old links keep working, and its
Let's Encrypt certificate can only renew while that server block and DNS record exist.
The platform was migrated from its original VM to this vServer in September 2026 (full backup → fresh
Ubuntu 24.04 → restore incl. Postgres, secrets, nginx rate limits, TLS certificates, crontab).
Everything below still applies to the current server. Run parts 1–8 over SSH, in order;
parts 9–11 are operational hardening added afterwards (rate limiting, state snapshot,
monitoring). Everything is reversible until Part 4 (which replaces SFTP with git as
the deploy path).

## Part 0 — local machine (one-time)

1. Create a GitHub repository (e.g. `classperiment`) at github.com/new — no README/license/gitignore (the repo already has them).
2. In the local project directory:
   ```
   git remote add origin git@github.com:<YOUR_USER>/classperiment.git
   git push -u origin main
   ```
   (If you don't use SSH keys with GitHub, use the HTTPS URL instead and authenticate when prompted.)

## Part 1 — PostgreSQL on the VM

```bash
sudo apt update && sudo apt install -y postgresql
sudo systemctl status postgresql --no-pager     # expect: active (exited/running)
# generate a strong password and keep it for Part 3:
openssl rand -hex 24
sudo -u postgres psql -c "CREATE ROLE cogclass LOGIN PASSWORD '<PASTE_PASSWORD>';"
sudo -u postgres psql -c "CREATE DATABASE cogclass OWNER cogclass;"
sudo -u postgres psql -c "SHOW listen_addresses;"   # must say: localhost
```
Postgres binds to localhost by default on Ubuntu, so port 5432 is not reachable from outside. (On the original VM a
security group closed every other port as well; the current server has no such outer filter, see the firewall
in Part 6.)

## Part 2 — swapfile (build headroom on 4 GB)

```bash
free -h                      # before
sudo fallocate -l 2G /swapfile
sudo chmod 600 /swapfile
sudo mkswap /swapfile
sudo swapon /swapfile
echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
free -h                      # after: Swap 2.0Gi
```

## Part 3 — secrets file

```bash
cd ~/apps/classroom
cat > .env.production <<'EOF'
DATABASE_URL=postgres://cogclass:<PASTE_PASSWORD>@127.0.0.1:5432/cogclass
ADMIN_TOKEN=<output of: openssl rand -hex 24>
EOF
chmod 600 .env.production
```
`next start` loads `.env.production` automatically; `deploy.sh` sources it for migrations.
This file is gitignored — it lives only on the VM.

## Part 4 — switch the server to git deploys

Give the VM read access to the repository via a deploy key (needed while the repository is private):
```bash
ssh-keygen -t ed25519 -f ~/.ssh/cogclass_deploy -N "" -C "classroom-deploy"
cat ~/.ssh/cogclass_deploy.pub
```
→ GitHub repo → Settings → Deploy keys → "Add deploy key" → paste (read-only is enough).
```bash
cat >> ~/.ssh/config <<'EOF'
Host github.com
  IdentityFile ~/.ssh/cogclass_deploy
EOF
```
Convert the app directory in place (untracked files like `.env.production`, `node_modules` are preserved;
tracked files are replaced by the repo state — which is exactly the same source, post-sprint-1):
```bash
cd ~/apps/classroom
git init -b main
git remote add origin git@github.com:<YOUR_USER>/classperiment.git
git fetch origin
git reset --hard origin/main
git status   # expect: clean (untracked .env.production is fine)
```

## Part 5 — deploy script + first deploy

```bash
cat > ~/apps/classroom/deploy.sh <<'EOF'
#!/usr/bin/env bash
set -euo pipefail
cd ~/apps/classroom

# Deploy guard (added 2026-07-04): never restart over a live lecture.
# /api/health.activeSessions counts "running" sessions that have at least one
# joined/started participant. If the app is down, curl fails and the guard is
# skipped — deploying is exactly how you fix a down app.
if [ "${1:-}" != "--force" ]; then
    active=$(curl -fsS --max-time 5 http://127.0.0.1:3000/api/health \
        | grep -o '"activeSessions":[0-9]*' | grep -o '[0-9]*$' || true)
    if [ -n "${active:-}" ] && [ "$active" -gt 0 ]; then
        printf '\033[1;31mABORT: %s active session(s) — a lecture may be running right now.\033[0m\n' "$active"
        printf '\033[1;31mRe-run as ./deploy.sh --force to deploy anyway (restarts the app mid-lecture).\033[0m\n'
        exit 1
    fi
fi

export NVM_DIR="$HOME/.nvm"; . "$NVM_DIR/nvm.sh"; nvm use 24 >/dev/null
git pull --ff-only
set -a; . ./.env.production; set +a
npm ci
npm run db:migrate
npm run build
sudo systemctl restart classroom
sleep 3
curl -fsS http://127.0.0.1:3000/api/health
echo " — deploy OK"
EOF
chmod +x ~/apps/classroom/deploy.sh
~/apps/classroom/deploy.sh
```
Expected final line: a health JSON (`{"ok":true,"version":...,"db":"ok",...}`) followed by ` — deploy OK`.
From now on, every release is: push from the local machine → run `./deploy.sh` on the VM.
A restart is survivable mid-lecture thanks to the state snapshot (Part 10) — students'
tasks run locally and sessions rehydrate — but the guard exists because a restart still
drops dashboards' WebSockets and delays summary ingestion; deploy between lectures.

## Part 6 — systemd hardening

```bash
sudo systemctl edit classroom
```
Add in the editor:
```
[Service]
LimitNOFILE=65536
```
Then: `sudo systemctl daemon-reload && sudo systemctl restart classroom`.

### Bind address and firewall (added 2026-11-14, v0.24.0)

The app must be reachable only through nginx. A client that talks to port 3000 directly bypasses
every nginx limit (the request rates of Part 9, the 64 KB body cap) and can forge `X-Real-IP`, which
the app trusts for the per-network brake on new sessions, the feedback rate limit and the country
of the usage statistics. Until v0.23.1 nothing in this runbook kept the port private: `next start`
listens on all interfaces, and unlike the original VM the current server has no security group in front of
it. Two independent locks close it:

1. **Bind address (in the repository since v0.24.0).** `npm start` runs `next start -H 127.0.0.1`,
   so Node listens on the loopback interface only. This takes effect only if the unit starts the app
   through that script. Check:

   ```bash
   systemctl cat classroom | grep -E 'ExecStart|WorkingDirectory'
   ```

   `ExecStart` must run `npm start` (or `npm run start`). If it calls `next start` directly
   (for example `node_modules/.bin/next start`), add `-H 127.0.0.1` there with
   `sudo systemctl edit --full classroom`. `next start` ignores a `HOSTNAME` variable; only `-H`
   sets the address. The nginx `proxy_pass` lines must point at `http://127.0.0.1:3000`, not at
   `localhost` (which can resolve to `::1`, where nothing listens any more):

   ```bash
   sudo grep -rn proxy_pass /etc/nginx/sites-available/
   ```

   After the next deploy (which restarts the app with the new script):

   ```bash
   sudo ss -ltnp | grep ':3000'
   # expect 127.0.0.1:3000 only; *:3000, 0.0.0.0:3000 or [::]:3000 means it still listens on all interfaces
   curl -fsS http://127.0.0.1:3000/api/health   # deploy.sh's guard and health check use this address
   ```

2. **Firewall (the operator's step on the server; the repository cannot do it).** Default deny for
   incoming traffic, open only SSH, HTTP and HTTPS. Allow SSH *before* enabling, or the session that
   runs the command locks itself out:

   ```bash
   sudo ufw default deny incoming
   sudo ufw default allow outgoing
   sudo ufw allow 22/tcp        # SSH (use your port if sshd listens elsewhere)
   sudo ufw allow 80/tcp        # HTTP (Let's Encrypt renewals, redirect to HTTPS)
   sudo ufw allow 443/tcp       # HTTPS
   sudo ufw enable
   sudo ufw status verbose      # expect: deny (incoming), and 22, 80, 443 ALLOW (v4 and v6)
   ```

   The provider's control panel may offer a firewall in front of the server as well; either works,
   both are fine. Umami (if it runs on the same server) is reached through nginx too and needs no
   extra port.

**Verify from outside** (from a machine that is not the server, for example a laptop on another network):

```bash
curl -sS -m 5 http://<server-ip>:3000/api/health     # must fail: connection refused or timeout
nc -vz -w 5 <server-ip> 3000                         # must fail
nc -vz -w 5 <server-ip> 5432                         # must fail (Postgres)
curl -fsS https://classperiment.com/api/health        # must answer {"ok":true,...}
```

If the first command returns a health JSON, the app is still exposed: check `ss` and the unit as above.

## Part 7 — nightly database backups

```bash
mkdir -p ~/backups
crontab -e
```
Add (one line):
```
17 2 * * * . $HOME/apps/classroom/.env.production && pg_dump "$DATABASE_URL" | gzip > $HOME/backups/cogclass-$(date +\%F).sql.gz && find $HOME/backups -name 'cogclass-*.sql.gz' -mtime +14 -delete
```
Restore drill (verify once): `gunzip -c ~/backups/cogclass-<date>.sql.gz | head -20`.

### Off-site copy (prepared in v0.25, not active until you set a target)

The line above keeps the dumps on the server's own disk. `scripts/ops/backup.sh`
does the same job and can also copy each night's files to a second machine (for
example a Hetzner Storage Box sub-account). It replaces the line above; do not run
both.

What it does, in this order, and nothing else:

1. `pg_dump "$DATABASE_URL" | gzip` to `~/backups/cogclass-<date>.sql.gz`
   (the same name as before, so old and new dumps sit side by side).
2. Only with `BACKUP_SESSION_SNAPSHOT=1`: copies the session snapshot
   `.data/session-state.json` next to it as
   `~/backups/cogclass-<date>.session-state.json` (mode 600), if the file exists.
   Off by default since v0.25.1, see "The session snapshot stays out" below.
3. Deletes local files of this kind older than 14 days (`BACKUP_KEEP_DAYS`), as
   the old line did. The local files stay unencrypted, as before, so a restore on
   the server itself needs no key.
4. Only with `BACKUP_REMOTE` set: encrypts tonight's files with `gpg --encrypt` to the
   public key `BACKUP_GPG_RECIPIENT` into `~/backups/offsite/` (the files end in
   `.gpg`), deletes encrypted files there older than `BACKUP_KEEP_DAYS` days, and
   mirrors that folder to the remote directory with `rsync` over SSH, key-based
   login only (`BatchMode=yes`, so it never waits for a password). The recipient
   is required for the off-site copy: with `BACKUP_REMOTE` set and no
   `BACKUP_GPG_RECIPIENT`, the script writes the local backup and then stops
   (exit 1) without copying anything, so nothing ever leaves the server
   unencrypted and a wrong off-site setting never costs the local backup. The private
   key must NOT be on the server; keep it where you restore. Without
   `BACKUP_REMOTE` nothing leaves the server. The mirror gives the remote side the
   same retention as the local one: rsync deletes there the `cogclass-*.gpg` files
   that are no longer in `~/backups/offsite/`, and touches nothing else in that
   directory. Only rsync runs on the remote side (a storage box offers it over
   SSH); no other command is needed there. Copies an earlier version of the script
   left there unencrypted (`cogclass-*.sql.gz`, `cogclass-*.session-state.json`)
   are not touched: delete them by hand once.

**The session snapshot stays out (v0.25.1).** Live and not yet published sessions
exist only in memory and in the snapshot file (Part 10), never in the database.
The snapshot holds instructor keys and per-student summaries, and the privacy page
gives session data a lifetime of 12 to 36 hours. A nightly copy kept for 14 days,
on the server or off-site, would exceed that, so the script backs up the database
only. `BACKUP_SESSION_SNAPSHOT=1` turns the copy on (it is then encrypted like the
dump before it leaves the server); set it only after the privacy page says so. A
snapshot older than 36 h is ignored at boot, so only last night's copy would be
useful anyway. What a lost disk costs without it: the sessions of that day.

**Copies made before a deploy.** A deploy may save the snapshot as
`~/backups/session-state-pre-<version>-<stamp>.json` so that a failed restart can
be undone. These copies fall under the same lifetime; one more cron line (as
`ubuntu`) removes them after 36 hours:

```
37 * * * * find $HOME/backups -maxdepth 1 -name 'session-state-pre-*.json' -mmin +2160 -delete  # classperiment-snapshot-copies-36h
```

Settings in `~/apps/classroom/.env.production` (the script sources it; no
password belongs here or anywhere else). All are optional, but the off-site
target needs the recipient:

```
# off-site target: user@host:directory (the directory must exist; use one that
# holds only these backups)
BACKUP_REMOTE=u123456-sub1@u123456.your-storagebox.de:cogclass
BACKUP_REMOTE_PORT=23
BACKUP_SSH_KEY=/home/ubuntu/.ssh/backup_ed25519
# public-key encryption, required with BACKUP_REMOTE (import the public key
# once: gpg --import backup.pub.asc)
BACKUP_GPG_RECIPIENT=<key id or e-mail of your backup key>
# defaults: ~/backups, 14, 0 (database only)
BACKUP_DIR=/home/ubuntu/backups
BACKUP_KEEP_DAYS=14
BACKUP_SESSION_SNAPSHOT=0
```

Once, as `ubuntu`: create a key without a passphrase that is used for nothing
else (`ssh-keygen -t ed25519 -f ~/.ssh/backup_ed25519 -N ""`), put its public half
on the storage box (Hetzner: `cat ~/.ssh/backup_ed25519.pub | ssh -p23
<user>@<host> install-ssh-key` adds it for both of the box's SSH ports and keeps
the keys already there), and accept the host
key with one manual `ssh -p 23 -i ~/.ssh/backup_ed25519 <user>@<host> ls` so the
nightly run finds it in `~/.ssh/known_hosts`. Then try the script by hand:

```bash
cd ~/apps/classroom
bash scripts/ops/backup.sh --dry-run   # checks the settings, prints each step, changes nothing
bash scripts/ops/backup.sh             # one real run
```

The cron line that replaces the one above (as `ubuntu`, `crontab -e`):

```
17 2 * * * bash $HOME/apps/classroom/scripts/ops/backup.sh >> $HOME/cron-backup.log 2>&1
```

Exit codes: 0 done; 1 configuration (env file or `DATABASE_URL` missing, a tool
missing, a setting malformed, `BACKUP_REMOTE` without `BACKUP_GPG_RECIPIENT`, the
recipient's public key not in the keyring);
2 the database dump failed; 3 copying the snapshot or encrypting failed; 4 the
off-site copy failed (the local files are kept, the next night tries again with
a new dump). The log names the step and never prints the database URL, a key or a
password. Like the old line, `pg_dump` gets the database URL as an argument, so
while the dump runs it is visible in the process list to other users of the server.

**Restore drill (once after setting it up, then every few months).** On your own
computer, not on the server:

```bash
# fetch last night's files from the storage box
rsync -e "ssh -p 23" '<user>@<host>:cogclass/cogclass-<date>.*' .
# decrypt (needs the private key)
gpg --decrypt cogclass-<date>.sql.gz.gpg > cogclass-<date>.sql.gz
# the dump must be readable and complete
gunzip -c cogclass-<date>.sql.gz | head -20
gunzip -c cogclass-<date>.sql.gz | tail -3     # ends with "PostgreSQL database dump complete"
# only with BACKUP_SESSION_SNAPSHOT=1: the snapshot must be JSON with sessions in it
gpg --decrypt cogclass-<date>.session-state.json.gpg > session-state.json
node -e 'const s=require("./session-state.json"); console.log(s.savedAtIso, Object.keys(s.sessions||{}).length, "sessions")'
```

A real restore on a fresh server: the database as in "Rollback" below
(`gunzip -c file.sql.gz | psql "$DATABASE_URL"`); a snapshot, if one was backed up, only while the
service is stopped (`install -m 600 session-state.json
/home/ubuntu/apps/classroom/.data/session-state.json`, then start it) and only if
it is less than 36 h old.

## Part 8 — verification (milestone M1+M2 evidence)

```bash
# health (M1):
curl -s https://classperiment.com/api/health
# end-to-end publish pipeline (M2): create → summaries → publish → rankings → unpublish
cd ~/apps/classroom && node scripts/e2ePublish.cjs
```
Expected: `PASS: end-to-end publish pipeline verified`.

The automatic, anonymous entry (v0.34.0) has a check of its own,
`scripts/e2eAutoPublish.cjs`. It is meant for a local server with a throwaway
Postgres, because each entry it writes is retracted again but stays in the
table as a retracted row:

```bash
docker run -d --name cp-check -e POSTGRES_PASSWORD=<password> -e POSTGRES_DB=cpcheck -p 127.0.0.1:55440:5432 postgres:16-alpine
DATABASE_URL=postgres://postgres:<password>@127.0.0.1:55440/cpcheck npm run db:migrate
DATABASE_URL=postgres://postgres:<password>@127.0.0.1:55440/cpcheck npx next start -p 3502
BASE_URL=http://127.0.0.1:3502 node scripts/e2eAutoPublish.cjs
docker rm -f cp-check
```
Expected: `PASS: the automatic entry works against a real database`.

Manual UI check: create a session at https://classperiment.com/en/instructor, note the new
publish card on the dashboard Overview panel (country, institution, publish button — disabled
until at least one student summary arrives). The same browser holds the instructor token;
opening the dashboard on another device now shows the read-only banner.

## Part 9 — Nginx rate limiting (added 2026-06-11, resized for 300 seats 2026-07-04)

Two-tier per-IP limits. Design constraint: a whole lecture hall can sit behind ONE
university NAT IP. Sizing arithmetic for the v0.5 pilot target of 300 students:
each student device polls session state every 5 s (± 1 s jitter,
`src/lib/client/sessionSync.ts`), so the steady state from a single NAT IP is
300 ÷ 5 s = **60 r/s before** join pings, end-of-task summary POSTs, and
result-page traffic land on top. The original 60 r/s zone (sized for ~100
students) would leave a full 300-seat hall no headroom, so the general `/api/`
zone is now **200 r/s** — more than three times the polling steady state, which
absorbs the correlated summary wave when a task ends. Only instructor POSTs (the
session-creating, memory-allocating path) get a tight limit; that same POST-only
zone is deliberately the guard against junk-session floods on
`POST /api/instructor/session` — without it a script could allocate sessions until
the app's 500-concurrent-session cap and lock out real lecturers. Static assets are
unlimited so a simultaneous first page-load by a whole class is never throttled.

Since v0.24.0 the app adds a second layer behind this zone, because a script that
stays under 30 r/m (or uses several addresses) could still fill the cap and every
never-started session lives 36 h (12 h before v0.25):

- **Per-network brake.** One network (an IPv4 address, or an IPv6 /56 since v0.25;
  a /64 before) may hold at most 50 sessions that were created and not started; the
  51st "create" or "clone" gets HTTP 429 `too_many_open_sessions` (the instructor
  page explains it). Starting, ending or deleting a session frees its place. 50 is
  generous on purpose: a whole university can sit behind one NAT address. The
  address comes from `X-Real-IP` (see Part 12), is reduced at once to a salted hash
  that exists only in memory, never in the snapshot and never in a log; the hash is
  kept as long as the session it created is resident (at most 36 h for a session
  that is never started) and is lost on every restart. A request without
  `X-Real-IP` and `X-Forwarded-For` did not come through nginx: in production all
  such requests share one origin (`no-proxy`) and are braked together; only local
  development is not braked. nginx must set `X-Real-IP` on the `/api/instructor/`
  location as on `/api/`.
- **Eviction at the cap.** When 500 sessions are resident, a new session evicts a
  session that was never started, has no joined or started student, no summary,
  no open dashboard socket and no request with its instructor key in the last
  10 minutes (the dashboard polls every 7 s, so an open dashboard counts also when
  its WebSocket is blocked), instead of answering 503. Since v0.25 the creating
  network's own oldest such session goes first, so a flood evicts its own sessions
  before a lecturer's prepared one; only when that network has none, the oldest of
  all goes. Only when every resident session is in use does "create" still answer
  503 `server_full`.
- **Dashboard pushes (v0.25).** The server sends at most one dashboard update per
  second and session over the WebSocket: the first change after a quiet second at
  once, the changes within a second as one update at its end (the last state always
  arrives). Students poll over HTTP and are not affected.

Zones in `/etc/nginx/conf.d/cogclass-ratelimit.conf`:

```nginx
limit_req_zone $binary_remote_addr zone=cog_api:10m rate=200r/s;
map $request_method $cog_post_ip {
    POST    $binary_remote_addr;
    default "";
}
limit_req_zone $cog_post_ip zone=cog_instructor:1m rate=30r/m;
limit_req_status 429;
```

Site config (`/etc/nginx/sites-available/classroom`, 443 server block) has three
locations, all with identical proxy/Upgrade headers:

- `location /api/instructor/` — `limit_req zone=cog_instructor burst=10 nodelay;`
  plus the general zone (POST-only via the map; dashboard GET polling unaffected)
- `location /api/` — `limit_req zone=cog_api burst=200 nodelay;`
  (also carries the `/api/ws` WebSocket upgrade), plus:

  ```nginx
  client_max_body_size 64k;
  ```

  `POST /api/summary` reads request bodies incrementally and terminally rejects
  anything past 16 KB (`payload_too_large`), but it relies on a proxy-level bound
  so oversized uploads are cut off by nginx before they ever occupy a Node
  connection. 64k leaves headroom for every legitimate API body (real summaries
  are ~1–2 KB) while keeping junk uploads off the app.
- `location /` — no limit

Apply with `sudo nginx -t && sudo systemctl reload nginx`.

Verified live at the original 60 r/s sizing: 11 rapid instructor POSTs pass
(burst + 1), then 429; `/api/health` unaffected; WebSocket upgrade through `/api/`
still connects. The instructor zone is untouched by the resize; after raising the
general zone, re-verify only that `/api/health` still answers and a dashboard
WebSocket still connects.

NOTE for load tests: the November run (`docs/LOAD-TEST-2026-11.md`) drove 450 virtual
students from one machine, about 150 r/s from one address, through these limits
without a single 429; by the same arithmetic one address carries about 600 students
before the 200 r/s zone throttles. A larger single-machine profile can trip the limit:
temporarily comment out the `limit_req` line in `location /api/` (then
`nginx -t && systemctl reload nginx`) or generate load from several machines.

## Part 10 — session state snapshot (`.data/`) (added 2026-07-04)

The live session store is in-memory, but every mutation schedules a debounced
(~2 s) snapshot write to `.data/session-state.json` next to the app
(`/home/ubuntu/apps/classroom/.data/`), plus a synchronous flush on
SIGTERM/SIGINT. On boot, the first store access rehydrates from that file, so
`systemctl restart classroom` (and `./deploy.sh`) no longer wipes live lectures:
sessions, submitted summaries, instructor keys, and joined/started counts all
survive. Snapshots older than 36 h, the longest a session can live (a session
that is never started), are ignored at boot; a younger one is restored and every
session in it expires on its own clock (`src/lib/sessionLifetimes.ts`: never
started 36 h after creation, running 24 h after the start, ended 12 h after the
end). The dashboard shows the lecturer the deletion time of a created and of a
running session. Implementation: `src/lib/server/statePersistence.ts`; `.data/` is
gitignored, so `git pull` never touches it.

The snapshot contains instructor keys and per-student summaries. Since v0.12.0
the app creates the directory with mode 700 and writes the file with mode 600.
A directory created by an older version keeps its mode; tighten it once:

```bash
chmod 700 /home/ubuntu/apps/classroom/.data
```

Operational rules:

1. **The systemd unit MUST pin the working directory.** The snapshot path is
   resolved relative to `process.cwd()`; a unit started from `/` would read and
   write `/.data` and every restart would silently lose all sessions.

   ```bash
   sudo systemctl edit classroom
   ```
   ```
   [Service]
   WorkingDirectory=/home/ubuntu/apps/classroom
   ```
   Then `sudo systemctl daemon-reload && sudo systemctl restart classroom`.

2. **Clean-slate lever.** Deleting the snapshot while the service is stopped is
   the sanctioned "wipe all live sessions" tool (after a test run, a demo, or a
   junk-session flood):

   ```bash
   sudo systemctl stop classroom
   rm /home/ubuntu/apps/classroom/.data/session-state.json
   sudo systemctl start classroom
   ```
   Published aggregates live in Postgres and are unaffected.

3. **Verify once after setup:** create a session in the UI, run
   `sudo systemctl restart classroom`, reload the dashboard — the session (with
   working controls, i.e. the instructor key survived) must still be there, and
   `journalctl -u classroom` shows
   `[STATE_REHYDRATED] N session(s) restored from snapshot`. If it instead shows
   `[STATE_SNAPSHOT_IGNORED]`, check the WorkingDirectory pin and the `.data/`
   directory permissions.

4. **A failing snapshot is visible (since v0.24.0).** A full disk, a permission
   problem or a store too large for one string makes the write fail; the live
   sessions keep working, but the next restart would lose them. `/api/health`
   then reports `"snapshotOk":false` with `snapshotError` (an error code such as
   `ENOSPC` or `EACCES`), `snapshotLastErrorAtIso` and `snapshotLastOkAtIso`
   (the last good write; `null` until the first write after a boot), until the
   next write succeeds. The journal shows
   `[STATE_SNAPSHOT_WRITE_FAILED] <code> (failure N in a row, last good write: <time>)`
   on the first failure and at most once a minute after it, and
   `[STATE_SNAPSHOT_WRITE_RECOVERED]` when a write succeeds again.

5. **Size brakes.** The store measures each snapshot (`snapshotChars` in
   `/api/health`). At 64 Mi characters no new session is created (HTTP 503
   `server_full`); at 128 Mi characters a session takes no new device (new
   summaries are refused, new joined/started pings are not counted), so the
   snapshot always fits into one string (V8's limit is about 512 Mi characters).
   A real lecture of 300 students writes well under 1 MB; reaching the brakes
   takes a deliberate flood. The arithmetic is in `statePersistence.ts`.

## Part 11 — monitoring (added 2026-07-04)

`GET /api/health` is the single probe endpoint — unauthenticated, cheap, and
safe to poll every 30–60 s. Response shape:

```json
{"ok":true,"version":"0.24.0","uptimeSeconds":123,"db":"ok",
 "bootId":"<uuid>","startedAtIso":"...","activeSessions":0,"totalSessions":2,
 "createdSessions":1,"outdatedSessions":0,
 "snapshotOk":true,"snapshotLastOkAtIso":"...","snapshotLastErrorAtIso":null,
 "snapshotError":null,"snapshotFailures":0,"snapshotChars":5120,"snapshotPending":0}
```

The fields up to `totalSessions` are unchanged since v0.4 (the deploy guard and the
nightly digest read them); the later ones were added in v0.24.0.

- `ok:false` + HTTP 503 — Postgres unreachable. Publishing/rankings degrade;
  live sessions keep working. `ok` says nothing about the snapshot: watch
  `snapshotOk` for that (Part 10, item 4).
- `bootId` — a new UUID exactly once per process boot, deliberately **not**
  restored from the state snapshot: a changed `bootId` means the app restarted,
  even if every session survived.
- `activeSessions` — sessions currently `running` with at least one joined or
  started participant, i.e. "a lecture is happening right now".
- `createdSessions` — sessions created and not started yet: a lecture prepared for
  later (or setup leftovers, which expire after 36 h). Not part of the deploy guard,
  which would otherwise block every deploy of the day; see the optional warning below.
- `outdatedSessions` — created or running sessions whose task version this app no
  longer accepts. Every summary of such a session is refused; the lecturer has to
  clone it. A deploy that bumps a task's version turns the open sessions of that
  task into outdated ones, so check this number right after a deploy.
- `snapshotOk`, `snapshotLastOkAtIso`, `snapshotLastErrorAtIso`, `snapshotError`,
  `snapshotFailures`, `snapshotChars`, `snapshotPending` — the restart safety net
  (Part 10, items 4 and 5).

Set up:

1. **External uptime check** on `https://classperiment.com/api/health` from
   outside the server's hosting network (any HTTP monitor: Uptime-Kuma, Healthchecks.io, …), 60 s
   interval, alert on non-200 or missing `"ok":true` keyword. This catches
   nginx/TLS/network failures that a VM-local check cannot see. A second
   keyword check on `"snapshotOk":true` (v0.24.0) alerts when the restart
   safety net stops working.

2. **Restart detection: alert on `bootId` change.** systemd's `Restart=always`
   brings a crashed process back within seconds, so plain uptime checks miss
   crash loops entirely. Store the last seen `bootId` and alert when it changes;
   escalate when it changes while `activeSessions > 0` during teaching hours —
   a lecture was just interrupted (snapshot rehydration should have carried the
   sessions over; verify on the dashboard). Minimal VM-local poller for cron
   (`* * * * *`), hook your notifier where marked:

   ```bash
   #!/usr/bin/env bash
   # /home/ubuntu/bin/bootid-watch.sh
   set -u
   health=$(curl -fsS --max-time 5 http://127.0.0.1:3000/api/health) || exit 0
   boot=$(printf '%s' "$health" | grep -o '"bootId":"[^"]*"')
   active=$(printf '%s' "$health" | grep -o '"activeSessions":[0-9]*' | grep -o '[0-9]*$')
   last=$(cat /tmp/cogclass-bootid 2>/dev/null || true)
   printf '%s' "$boot" > /tmp/cogclass-bootid
   if [ -n "$last" ] && [ "$boot" != "$last" ]; then
       logger -t cogclass "RESTART detected (activeSessions=${active:-0})"
       # notifier hook (mail/ntfy/...) goes here
   fi
   ```

3. **Cap journald** — the app logs per-request lines (`[API_SUMMARY_SUCCESS]`,
   `[SUMMARY_RECEIVED]`, …), which at 300-student scale adds up:

   ```bash
   sudo mkdir -p /etc/systemd/journald.conf.d
   printf '[Journal]\nSystemMaxUse=200M\n' | sudo tee /etc/systemd/journald.conf.d/size.conf
   sudo systemctl restart systemd-journald
   ```

4. **Disk headroom**: run `df -h /` as part of any check-in on the VM —
   Postgres, journald, the nightly backups in `~/backups`, and `.data/` all
   share the root volume. The Part 7 backup cron already prunes to 14 days.

5. **Deploy guard** (see Part 5): `./deploy.sh` refuses to restart while
   `activeSessions > 0` unless invoked as `./deploy.sh --force`.

   Optional since v0.24.0: let the guard also *warn* about prepared lectures.
   A session created for this afternoon is not counted by `activeSessions`; if the
   deploy changes the version of its task, every student's summary in it will be
   refused. Add after the `active=` block of `deploy.sh`:

   ```bash
   created=$(curl -fsS --max-time 5 http://127.0.0.1:3000/api/health \
       | grep -o '"createdSessions":[0-9]*' | grep -o '[0-9]*$' || true)
   if [ -n "${created:-}" ] && [ "$created" -gt 0 ]; then
       printf '\033[1;33mNOTE: %s session(s) created and not started yet. If this release changes a task version, they will refuse summaries.\033[0m\n' "$created"
   fi
   ```

   and after the final health check, `grep -o '"outdatedSessions":[0-9]*'` shows
   how many open sessions the new version no longer accepts (their lecturers
   need to clone them).

### Database watch by Telegram (added 2026-12-10, in the repository since v0.34.0)

`scripts/ops/db-watch.sh` asks `/api/health` once a minute and writes to the
operator's Telegram chat when the database (`"db"` is not `"ok"`) or the whole
app does not answer: one message after three bad checks in a row, a reminder
every three hours while the fault lasts, and one message when everything
answers again. It reads `TELEGRAM_BOT_TOKEN` and `TELEGRAM_CHAT_ID` from the
app's env file at run time (the settings of Part 14), prints neither, and
hands them to curl on stdin, not on the command line. Its state is a small
file in `~/.cache/classperiment-watch`.

Install as `ubuntu` (a copy outside the checkout, so a deploy never changes
what cron runs):

```bash
install -m 700 ~/apps/classroom/scripts/ops/db-watch.sh ~/bin/db-watch.sh
CP_WATCH_DRY=1 ~/bin/db-watch.sh   # one check, prints instead of sending
~/bin/db-watch.sh --test           # sends one test message
```

and in `crontab -e`:

```
* * * * * $HOME/bin/db-watch.sh
```

`CP_WATCH_ENV_FILE`, `CP_WATCH_STATE_DIR` and `CP_WATCH_HEALTH_URL` override
the defaults. The script runs on the server it watches: it does not notice a
server that is down as a whole (that stays with an outside monitor).

## Rollback

- App: `git reset --hard <previous commit>` + `npm run build` + restart (or redeploy the previous push).
- DB: restore from `~/backups` (`gunzip -c file.sql.gz | psql "$DATABASE_URL"`).
- The publish feature degrades gracefully: if Postgres is down, publishing returns 503 and
  everything else (live sessions, dashboards) is unaffected.
- Nginx rate limiting: a timestamped backup of the pre-limit site config sits next to it
  (`/etc/nginx/sites-available/classroom.bak-YYYYMMDD`); restore + reload to revert.

## Part 12 — anonymous usage statistics + GeoIP (added 2026-07-05, v0.7.0)

Operator-only, aggregate usage statistics for the funder report: one row per
session in Postgres (`session_usage` table, migration `0002`), no session
codes / client IDs / IP addresses / per-student data. The `deploy.sh` step
`npm run db:migrate` creates the table automatically.

Migration `0009` adds four nullable columns. Three for the count behind the
status "in testing": `task_version`, `experimental` and `direction` (for an
experimental session one word on whether the result of the whole class lay in
the direction the task expects: `expected`, `unclear` or `opposite`). The
fourth, `class_result`, holds for every task the central result of the whole
class as numbers with their 95 % interval and the persons behind them
(`{ parts: [{ id, value, low, high, n }] }`), only from ten persons. The
nightly digest names an experimental task once it has successful sessions (at
least 10 finished students, at least 70 % of the starters) on 5 different
days, and every successful session whose class result went the opposite way.
The status itself is lifted by hand: remove `status: "experimental"` from the
task in `src/lib/tasks/taskMetadata.ts` and its line from
`src/lib/tasks/expectedDirection.ts`.

Since v0.34.0 (the research clause, privacy policy section 3) `class_result`
is written from five persons for every session created from that version on,
and it holds more: next to `parts` the validated task settings (`settings`)
and the values per condition (`conditions: [{ id, mean, sd, low, high, n }]`,
the series of the class figure and the groups of a between-subjects session),
each only with five persons behind it. The word in `direction` is written from
ten received runs. A session created before v0.34.0 keeps the earlier rule
(ten persons, `parts` only); the server tells the two apart by a mark on the
session's usage record, not by a date. No new column: the migration of this
version (`0010`) concerns the publications, see below.

Migration `0010` adds two columns to `published_sessions`: `auto` (boolean,
default false) marks an entry the server wrote itself for a session with the
option "Publish the class result anonymously", and `recorded_at` holds when
such an entry was written. Its `published_at` is the first of the month, so
the public pages and the rankings CSV show the month only; the evening report
reads `recorded_at`. An automatic entry has an empty institution, no label,
no demographic counts, and `ZZ` as its country when the class is listed as
"International".

Migration `0011` (v0.36.0) does two things to `published_sessions`. It adds a
unique index on `manage_token`, so the database itself keeps one entry per
token; if a table holds two rows under one token the migration fails and
changes nothing, and the duplicate is looked at by hand. And it empties the
column `aggregate` of every existing row (`{}`): the column held the class
median of every summary field, also of a field only one student had a value
for, and nothing ever read it. From v0.36.0 on it is written empty; the
column stays. Headline value, presenter and settings are other columns and
are not touched. The nightly backups made before the migration still hold
the old values until they rotate out (14 days).

**GeoIP country lookup (optional but needed for the country tables).** Country
codes are resolved app-side from a local MaxMind-format database; the client IP
is used transiently and never stored or logged. Without the database the
feature still works, just with no countries.

```bash
# one-time: download the free DB-IP Country Lite database (CC BY 4.0, no account)
mkdir -p ~/apps/classroom/.geoip
cd ~/apps/classroom/.geoip
curl -fsSLO https://download.db-ip.com/free/dbip-country-lite-$(date +%Y-%m).mmdb.gz
gunzip -f dbip-country-lite-*.mmdb.gz
```

Add to `~/apps/classroom/.env.production` (then `sudo systemctl restart classroom`):

```
GEOIP_DB_PATH=/home/ubuntu/apps/classroom/.geoip/dbip-country-lite-2026-07.mmdb
```

Optional monthly refresh (the DB-IP file name carries the month — point the env
var at a stable symlink if you automate this, or update the path each month):

```
7 3 1 * *  cd ~/apps/classroom/.geoip && curl -fsSLO https://download.db-ip.com/free/dbip-country-lite-$(date +\%Y-\%m).mmdb.gz && gunzip -f dbip-country-lite-*.mmdb.gz
```

**Nginx must forward the client IP.** The documented `location /api/` block sets
`X-Real-IP $remote_addr` and appends to `X-Forwarded-For` via `$proxy_add_x_forwarded_for`.
The app trusts `X-Real-IP` (nginx sets it from the socket address, a client cannot forge it)
and falls back to the last `X-Forwarded-For` entry only. The first `X-Forwarded-For` entry is
whatever the client sent and is never used. These headers can only be trusted while nothing but
nginx can reach the app: the start script binds it to 127.0.0.1 and the firewall closes port 3000
(Part 6, "Bind address and firewall"). The per-network brake on new sessions (Part 9) relies on
the same header.

**Viewing the statistics.** Open `https://classperiment.com/admin/stats`, paste the
server's `ADMIN_TOKEN` (the same secret in `.env.production` used for ranking
moderation) once — it is kept in the browser and sent only as an `Authorization`
header. The page shows totals, a per-week timeline, task popularity, a
students-per-session distribution, instructor/student country tables, and a CSV
export for the report. The endpoint (`GET /api/admin/usage`) 401s without the token.

**Attribution.** The DB-IP Country Lite database is CC BY 4.0; the attribution is
carried on the public Impressum page.

## Part 13 — Media files (videos) (added 2026-09-28, v0.11.0)

The videos on the page for instructors (`/de/teach`, `/en/teach`) are **not in git**
and not part of the build. They live on the server in `/srv/classperiment-media`
and are served by nginx; the app never serves them, and `./deploy.sh` never
touches the folder. (Not under `/home/ubuntu`: that directory is `0750`, so nginx
— user `www-data` — could not read it, and opening the home directory for others
would expose the nightly database dumps.) Seven files per language (`de`, `en`),
fourteen in total:

```
classperiment-promo-<lang>.mp4        classperiment-tutorial-<lang>.mp4
classperiment-promo-<lang>.jpg        classperiment-tutorial-<lang>.jpg
classperiment-promo-<lang>.vtt        classperiment-tutorial-<lang>.vtt
                                      classperiment-tutorial-<lang>.chapters.vtt
```

The page requests them as `/media/<file name>`. The names are fixed — a renamed
file shows the "video unavailable" notice instead of the player.

**Nginx.** One more location in the `classperiment.com` 443 server block of
`/etc/nginx/sites-available/classroom` (not in the `www` or `class.cognimize.eu`
redirect blocks), no rate limit and no proxy headers — these are plain static files:

```nginx
location /media/ {
    alias /srv/classperiment-media/;
    # a types block in a location replaces the inherited map: list all three
    types {
        video/mp4  mp4;
        image/jpeg jpg;
        text/vtt   vtt;
    }
    default_type application/octet-stream;
    # add_header here replaces the server-level headers, so HSTS is repeated
    add_header Strict-Transport-Security "max-age=31536000" always;
    add_header Cache-Control "public, max-age=3600";
    add_header X-Content-Type-Options "nosniff";
}
```

Apply with `sudo nginx -t && sudo systemctl reload nginx`.

**Producing and uploading.** The web versions are produced on the owner's machine
by the local video pipeline (`internal/video/export_web.py`; `internal/` is not
part of the repository). The script copies each finished video with the index at
the front (`ffmpeg -c copy -movflags +faststart`), takes a 1280x720 poster frame,
converts the subtitles from SRT to WebVTT and writes the tutorial chapters from
the script headings:

```bash
python internal/video/export_web.py            # writes the 14 files to public/media/ (gitignored, used by local dev)
python internal/video/export_web.py --upload   # additionally copies them to <server>:/srv/classperiment-media
```

Replacing a file under the same name is the whole update; no deploy and no
restart is needed. Which variant of a video goes online is set at the top of the
script (`VARIANTEN`).

**Fresh server.** The folder and the location block are both needed before the
page can show videos:

```bash
sudo mkdir -p /srv/classperiment-media
sudo chown ubuntu:ubuntu /srv/classperiment-media
sudo chmod 755 /srv/classperiment-media
```

then add the location block, reload nginx and upload the files. Until then the
rest of the page works and the players show the notice.

**Verify:**

```bash
for f in promo-de.mp4 promo-en.mp4 tutorial-de.mp4 tutorial-en.mp4 tutorial-de.vtt tutorial-de.chapters.vtt promo-de.jpg; do
  curl -s -o /dev/null -w "%{http_code} %{content_type}  $f\n" "https://classperiment.com/media/classperiment-$f"
done
# expect 200 with video/mp4, text/vtt and image/jpeg
```

A 403 means the files or the folder are not readable for `www-data`:
`chmod 755 /srv/classperiment-media` and `chmod 644 /srv/classperiment-media/*`
(the upload switch of the script sets both).

**Backups.** The nightly database backup (Part 7) does not include the media
folder, on purpose: the files can be regenerated from the video pipeline at any
time.

## Part 14 — nightly Telegram digest (added 2026-11-08, v0.21.4)

Once a day the app sends the operator one plain-text Telegram message with the
day's counts (sessions, students, most used tasks, publications, feedback,
Umami visitors, health). The app composes and sends; the server's cron only
kicks the authenticated route `POST /api/cron/daily-digest`. Counts only, never
a session code, a feedback text or an address. The message is sent on a quiet
day too — it is the daily proof that timer and channel work.

**New publications (v0.25).** Below the counts the digest lists the ranking
entries published since the previous digest that was sent (at most 15, then "and
N more"): task, number of participants and the entry's id. Since the audit of
the legal texts (2026-11) the list no longer carries the label, the institution,
the country or the headline value: what an instructor typed does not go to
Telegram, so read a new entry on the rankings page. Since v0.34.0 an entry the
server wrote itself reads "(automatic)" after the task, and on a day on which
the automatic check held entries back the digest has one more line, for
example "Auto-publication held back: 2 sessions (1 many excluded runs, 1
serial submissions)": the count per rule, nothing of the sessions. The list
of held entries lives in the running process and its snapshot. To take an
entry down, retract it with the operator moderation route
and that id, from a shell with the env file sourced:

```bash
. ~/apps/classroom/.env.production
curl -s -X DELETE https://classperiment.com/api/rankings -H "Authorization: Bearer $ADMIN_TOKEN" -H "content-type: application/json" -d '{"id":"<entry id>"}'
```

The entry disappears from the rankings at once and stays in the database
(`retracted_at` set). The message itself never carries a token or a secret.

**Restarts (v0.26).** After the health line a server line reports the app
process: how long it has been up and since when (Berlin time), whether it was
restarted since the previous digest that was sent, and whether the restart
snapshot is being written (`snapshotOk` in `/api/health`), for example
`Server: up 2 d 5 h (since 6 Nov 14:43), no restart since the last digest,
snapshot ok`. A sent run keeps the process's boot id (the `bootId` of
`/api/health`) in its `cron_runs.detail` as `boot <id>`; the next digest compares
it with its own. A deploy is a restart, so the digest after a deploy says
"restarted"; a restart you did not cause is the one to look into
(`journalctl -u classroom`). The first digest after this version says "no
earlier boot on record to compare". The boot id never goes to Telegram.

**Environment.** Add to `~/apps/classroom/.env.production` (the file is `0600`;
enter the values by hand, never paste them into a chat or a ticket):

```
CRON_SECRET=<long random string, e.g. openssl rand -hex 32>
TELEGRAM_BOT_TOKEN=<the bot's token from @BotFather>
TELEGRAM_CHAT_ID=<the chat id, as a string, e.g. -1001234567890123>
UMAMI_DATABASE_URL=postgresql://<umami user>:<password>@127.0.0.1:5432/<umami db>
```

`UMAMI_DATABASE_URL` is optional: without it the visitors line is left out. The
Umami website id is taken from `NEXT_PUBLIC_UMAMI_WEBSITE_ID` (already set for
the tracker); `UMAMI_WEBSITE_ID` overrides it. A read-only Postgres role on the
Umami database is enough (`SELECT` on `website_event` and `session`). The same
bot and chat as other projects' digests are fine — the message starts with
"Classperiment — <weekday> <day> <month>".

**Migration.** `drizzle/0007_cron_runs.sql` creates the ledger table
`cron_runs` (one row per run: outcome sent / skipped / failed, duration,
reason; a partial unique index allows one "sent" row per job and day).
`./deploy.sh` runs `npm run db:migrate` as always; nothing else to do.

**Cron.** As `ubuntu` (`crontab -e`), one line — the pattern of Part 7 (the
env file is sourced so the secret never appears in the crontab):

```
0 20 * * * . $HOME/apps/classroom/.env.production && curl -fsS -m 60 -X POST -H "Authorization: Bearer $CRON_SECRET" https://classperiment.com/api/cron/daily-digest >> $HOME/cron-digest.log 2>&1
```

Cron runs in the server's time zone (`timedatectl`): on a UTC server write
`0 19 * * *` for 20:00 CET (21:00 CEST in summer). The digest's day is the
Europe/Berlin calendar day whatever the server clock says, and a day is sent
once: a second kick on the same day answers `{"outcome":"skipped"}` and sends
nothing, so an extra retry line (for example `30 20 * * *`) is harmless.
`curl -f` makes a refused or failed run (HTTP 500/503) a non-zero exit, visible
in the log file; `logrotate` is not needed at one line per day.

**Dry run and checks.**

```bash
. ~/apps/classroom/.env.production
# the composed text, nothing sent, nothing recorded
curl -s -H "Authorization: Bearer $CRON_SECRET" "https://classperiment.com/api/cron/daily-digest?dry=1"
# send now (counts as today's message)
curl -s -X POST -H "Authorization: Bearer $CRON_SECRET" https://classperiment.com/api/cron/daily-digest
# expect 401 without the header, 404 for an unknown job, 405 for GET without ?dry=1
curl -s -o /dev/null -w "%{http_code}\n" -X POST https://classperiment.com/api/cron/daily-digest
```

Outcomes: `sent`, `skipped` (already sent today), `dry`, `failed` (HTTP 500;
the reason is Telegram's status such as `http_400` for a wrong chat id, a
timeout, or a database error), `not_configured` (HTTP 503; token or chat id
missing). The ledger: `select run_date, outcome, duration_ms, detail from
cron_runs order by started_at desc limit 14;`.

**Telegram.** The message is sent without `parse_mode` (no Markdown escaping
needed), with `disable_web_page_preview`, cut at Telegram's 4096 characters,
8 s timeout; the token never reaches a log line (only the HTTP status and the
first 200 characters of the answer are logged).

## Part 15 — preview locales never reach production (added 2026-11-08, v0.22.0)

From v0.22.0 the app knows more languages than it routes: production routes exactly the live languages (`en`
and `de` until v0.23; since v0.23 also `fr`, `es`, `pt-BR` and `it`, since v1.1 `pl` and `ja`, since v1.2 `tr`, since v1.3 `hu`, which show a notice that the translation
has not been verified yet), and a preview language (the pseudo locale `fr-XA` and the languages that are translated but not switched on) exists only in a build
made with the variable `NEXT_PUBLIC_PREVIEW_LOCALES`. Next inlines the variable at build time, so it must never be set on the VM: not in
`~/apps/classroom/.env.production` (which `deploy.sh` sources and Next also reads during `npm run build`), not in
`.env`, not in the shell profile of `ubuntu`, not in the systemd unit. The guard is
`node scripts/i18n/assertProductionLocales.cjs`. With `--env-only` it runs before a build as the `prebuild` step of
`npm run build`, so `deploy.sh` stays unchanged: the build stops (exit 1) when the variable is set in the
environment, unless `CI` is set or the build opts in with `ALLOW_PREVIEW_LOCALES=1`, and when `.env`, `.env.local`,
`.env.production` or `.env.production.local` in the app folder sets it, unless the build opts in. A reviewer's
local preview build therefore reads `ALLOW_PREVIEW_LOCALES=1 NEXT_PUBLIC_PREVIEW_LOCALES=fr-XA npm run build`; the
opt-in never goes onto the VM. Without a flag, after `npm run build`, the script also checks the build output: it
fails when a live language is missing or anything else is routed (`/fr-XA/news/feed.xml`). CI runs it after its
production build and builds the preview once more with `fr-XA` (`--preview=fr-XA`; until v0.23 with `fr,es`).
`/robots.txt` and `/sitemap.xml` are new static routes of the app (nothing to configure in nginx; the sitemap
lists the public pages in the live languages, since v0.23 `en`, `de`, `fr`, `es`, `pt-BR` and `it`, since v1.1 also `pl` and `ja`, since v1.2 `tr`, since v1.3 `hu`).
