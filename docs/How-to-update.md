# How to update the server (git-based deploy)

> Rewritten 2026-07-04. The old FileZilla/SFTP upload path described in earlier
> versions of this file was retired in DEPLOY-SPRINT1.md Part 4 — do **not**
> upload files by hand anymore; a manual upload desyncs the server checkout and
> the next `git pull --ff-only` will refuse to run.

The server (`/home/ubuntu/apps/classroom` on the production vServer, systemd
service `classroom`, nginx in front) is a git checkout of the GitHub repository.
Every update is the same two moves:

## 1. Push from the local machine

```bash
# in the local project directory
git push origin main
```

## 2. Run the deploy script on the VM

```bash
ssh <vm>
cd ~/apps/classroom
./deploy.sh
```

`deploy.sh` (created in DEPLOY-SPRINT1.md Part 5) does everything the old
manual routine did, in order:

1. **Deploy guard** — checks `/api/health`; if `activeSessions > 0` (a lecture
   is running right now) it aborts with a red warning. Override consciously
   with `./deploy.sh --force`.
2. `git pull --ff-only` — fetches exactly what you pushed.
3. `npm ci` — reproducible dependency install (no-op cost when the lockfile is
   unchanged, so it always runs; there is no "can I skip npm ci?" decision
   anymore).
4. `npm run db:migrate` — applies pending database migrations.
5. `npm run build` — production build.
6. `sudo systemctl restart classroom` — live sessions survive the restart via
   the state snapshot (DEPLOY-SPRINT1.md Part 10).
7. Health check — prints the `/api/health` JSON followed by ` — deploy OK`.

If the final line is missing or the health JSON says `"ok":false`, check
`sudo systemctl status classroom` and `journalctl -u classroom -e`.

## Special cases

### Nginx config changed

Nginx config is not part of the repo deploy. After editing
`/etc/nginx/sites-available/classroom` or
`/etc/nginx/conf.d/cogclass-ratelimit.conf` (see DEPLOY-SPRINT1.md Part 9):

```bash
sudo nginx -t
sudo systemctl reload nginx
```

### Videos on /teach changed

The videos are not part of git or of `deploy.sh` (DEPLOY-SPRINT1.md Part 13).
After re-rendering a video, export and upload from the local machine:

```bash
python internal/video/export_web.py --upload
```

No deploy and no restart is needed; browsers pick up the new file within an hour
(cache lifetime of `/media/`).

### Secrets / environment changed

`.env.production` lives only on the VM (gitignored). Edit it in place, then
restart the service (or just run `./deploy.sh`, which restarts anyway).

### Rolling back

See the Rollback section of DEPLOY-SPRINT1.md: reset the server checkout to the
previous commit and rebuild, or restore the database from `~/backups`.

## Verify after any update

```bash
sudo systemctl status classroom
curl -s https://classperiment.com/api/health
```

Expect `active (running)` and a health JSON with `"ok":true` and `"db":"ok"`.
Since v0.24.0 also look at `"snapshotOk":true` (the restart safety net works) and
`"outdatedSessions"` (open sessions whose task version this release no longer
accepts; their lecturers need to clone them), see DEPLOY-SPRINT1.md Part 11.

The first deploy of v0.24.0 or later moves the app to `127.0.0.1:3000` (the start
script binds the loopback address). Check once afterwards that `sudo ss -ltnp | grep ':3000'`
shows `127.0.0.1:3000` and that the site still answers; the firewall is a separate
one-time step (DEPLOY-SPRINT1.md Part 6, "Bind address and firewall").
