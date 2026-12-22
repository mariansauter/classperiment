#!/usr/bin/env bash
# Nightly backup of Classperiment, run by the server's cron as the app user
# (docs/DEPLOY-SPRINT1.md, Part 7, "Off-site copy"). In this order:
#   1. dump the database (pg_dump | gzip) to $BACKUP_DIR/cogclass-<date>.sql.gz
#   2. only with BACKUP_SESSION_SNAPSHOT=1: copy the session snapshot
#      (.data/session-state.json) next to it. Off by default: the snapshot
#      holds instructor keys and per-student summaries, and the privacy page
#      gives session data a lifetime of 12 to 36 hours, which a copy kept for
#      $BACKUP_KEEP_DAYS days would exceed
#   3. delete local files of this kind older than $BACKUP_KEEP_DAYS days
#   4. only when BACKUP_REMOTE is set: encrypt tonight's files to the public key
#      BACKUP_GPG_RECIPIENT (required then: nothing leaves the server
#      unencrypted) into $BACKUP_DIR/offsite, delete encrypted files there
#      older than $BACKUP_KEEP_DAYS days, and mirror that folder to the SSH
#      target with rsync (key-based login only). The remote side then keeps
#      the same days as the local side: rsync deletes there the cogclass-*.gpg
#      files that are no longer in the folder, and nothing else.
#
# Settings come from the app's env file (.env.production, sourced like the
# old cron line did): DATABASE_URL (required), BACKUP_DIR (~/backups),
# BACKUP_KEEP_DAYS (14), BACKUP_SESSION_SNAPSHOT (0), BACKUP_REMOTE
# (user@host:directory), BACKUP_REMOTE_PORT (22), BACKUP_SSH_KEY,
# BACKUP_GPG_RECIPIENT (required with BACKUP_REMOTE).
# No password belongs in any of them, and this script prints none: it never
# echoes the database URL and never runs with tracing.
#
# Usage: backup.sh [--dry-run]   (--dry-run checks the settings and prints
# each step without writing, copying or deleting anything)
#
# Exit codes: 0 done; 1 configuration (env file, setting, tool missing);
# 2 database dump failed; 3 snapshot copy or encryption failed;
# 4 off-site copy failed (the local files stay; the next run tries again).

set -euo pipefail
umask 077

DRY_RUN=0
for arg in "$@"; do
    case "$arg" in
        --dry-run|-n) DRY_RUN=1 ;;
        -h|--help) sed -n '2,32p' "$0"; exit 0 ;;
        *) echo "backup: unknown argument: $arg (only --dry-run)" >&2; exit 1 ;;
    esac
done

log() { printf '%s backup: %s\n' "$(date '+%F %T')" "$*"; }
fail() {
    local code="$1"
    shift
    log "FAILED: $*"
    exit "$code"
}

# half-written files never stay behind under a final name
PARTIALS=()
cleanup() {
    if [ "${#PARTIALS[@]}" -gt 0 ]; then rm -f "${PARTIALS[@]}"; fi
}
trap cleanup EXIT

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
APP_DIR="${APP_DIR:-$(cd "$SCRIPT_DIR/../.." && pwd)}"
ENV_FILE="${ENV_FILE:-$APP_DIR/.env.production}"

[ -r "$ENV_FILE" ] || fail 1 "env file not readable: $ENV_FILE"
set +u
set -a
# shellcheck disable=SC1090
. "$ENV_FILE"
set +a
set -u

BACKUP_DIR="${BACKUP_DIR:-$HOME/backups}"
KEEP_DAYS="${BACKUP_KEEP_DAYS:-14}"
REMOTE="${BACKUP_REMOTE:-}"
REMOTE_PORT="${BACKUP_REMOTE_PORT:-22}"
SSH_KEY="${BACKUP_SSH_KEY:-}"
RECIPIENT="${BACKUP_GPG_RECIPIENT:-}"
WITH_SNAPSHOT="${BACKUP_SESSION_SNAPSHOT:-0}"
SNAPSHOT="$APP_DIR/.data/session-state.json"
# only the encrypted files of the retention period: the folder the remote
# side mirrors
OFFSITE_DIR="$BACKUP_DIR/offsite"

# --- check the settings before anything is written ---------------------------
[ -n "${DATABASE_URL:-}" ] || fail 1 "DATABASE_URL is not set in $ENV_FILE"
case "$KEEP_DAYS" in ''|*[!0-9]*) fail 1 "BACKUP_KEEP_DAYS must be a whole number of days" ;; esac
case "$WITH_SNAPSHOT" in 0|1) ;; *) fail 1 "BACKUP_SESSION_SNAPSHOT must be 0 or 1" ;; esac
command -v pg_dump >/dev/null || fail 1 "pg_dump not found"
command -v gzip >/dev/null || fail 1 "gzip not found"
# A wrong off-site setting must not cost the local backup: the first problem
# is noted here and reported after the local files are written (step 4).
REMOTE_PROBLEM=""
remote_problem() { [ -n "$REMOTE_PROBLEM" ] || REMOTE_PROBLEM="$1"; }
if [ -n "$REMOTE" ]; then
    # nothing leaves the server unencrypted: no recipient, no off-site copy
    [ -n "$RECIPIENT" ] || remote_problem "BACKUP_REMOTE is set without BACKUP_GPG_RECIPIENT: the off-site copy is only made encrypted (set the recipient of your backup key, or unset BACKUP_REMOTE)"
    case "$REMOTE" in *?:*) ;; *) remote_problem "BACKUP_REMOTE must look like user@host:directory" ;; esac
    case "$REMOTE_PORT" in ''|*[!0-9]*) remote_problem "BACKUP_REMOTE_PORT must be a port number" ;; esac
    if [ -n "$SSH_KEY" ] && [ ! -r "$SSH_KEY" ]; then remote_problem "BACKUP_SSH_KEY not readable: $SSH_KEY"; fi
    command -v ssh >/dev/null || remote_problem "ssh not found"
    command -v rsync >/dev/null || remote_problem "rsync not found (the off-site copy mirrors a folder with it)"
    command -v gpg >/dev/null || remote_problem "gpg not found"
    if [ -n "$RECIPIENT" ] && command -v gpg >/dev/null; then
        gpg --batch --list-keys "$RECIPIENT" >/dev/null 2>&1 || remote_problem "no public key for BACKUP_GPG_RECIPIENT in the keyring (gpg --import it once)"
    fi
fi

STAMP="$(date +%F)"
DUMP="$BACKUP_DIR/cogclass-$STAMP.sql.gz"
SNAPSHOT_COPY="$BACKUP_DIR/cogclass-$STAMP.session-state.json"
[ "$DRY_RUN" = 1 ] && log "dry run: nothing is written, copied or deleted"

# --- 1. the database ----------------------------------------------------------
if [ "$DRY_RUN" = 1 ]; then
    log "would dump the database to $DUMP"
else
    mkdir -p "$BACKUP_DIR"
    PARTIALS+=("$DUMP.partial")
    if pg_dump "$DATABASE_URL" | gzip > "$DUMP.partial"; then
        mv -f "$DUMP.partial" "$DUMP"
    else
        fail 2 "database dump (pg_dump or gzip returned an error)"
    fi
    log "database dump written: $DUMP ($(du -h "$DUMP" | cut -f1))"
fi
FILES=("$DUMP")

# --- 2. the session snapshot (only when asked for) ----------------------------
if [ "$WITH_SNAPSHOT" != 1 ]; then
    log "session snapshot not copied (BACKUP_SESSION_SNAPSHOT is not 1): database only"
elif [ -f "$SNAPSHOT" ]; then
    if [ "$DRY_RUN" = 1 ]; then
        log "would copy the session snapshot to $SNAPSHOT_COPY"
    else
        PARTIALS+=("$SNAPSHOT_COPY.partial")
        cp "$SNAPSHOT" "$SNAPSHOT_COPY.partial" || fail 3 "copying the session snapshot"
        chmod 600 "$SNAPSHOT_COPY.partial"
        mv -f "$SNAPSHOT_COPY.partial" "$SNAPSHOT_COPY"
        log "session snapshot copied: $SNAPSHOT_COPY"
    fi
    FILES+=("$SNAPSHOT_COPY")
else
    log "no session snapshot at $SNAPSHOT (no live sessions since the last restart?), skipped"
fi

# --- 3. local retention ---------------------------------------------------------
if [ "$DRY_RUN" = 1 ]; then
    log "would delete files in $BACKUP_DIR older than $KEEP_DAYS days:"
    if [ -d "$BACKUP_DIR" ]; then
        find "$BACKUP_DIR" -maxdepth 1 -type f \( -name 'cogclass-*.sql.gz' -o -name 'cogclass-*.session-state.json' -o -name 'cogclass-*.gpg' \) -mtime +"$KEEP_DAYS" -print
    fi
else
    find "$BACKUP_DIR" -maxdepth 1 -type f \( -name 'cogclass-*.sql.gz' -o -name 'cogclass-*.session-state.json' -o -name 'cogclass-*.gpg' \) -mtime +"$KEEP_DAYS" -delete
fi

# --- 4. the off-site copy -------------------------------------------------------
if [ -z "$REMOTE" ]; then
    log "BACKUP_REMOTE not set: nothing copied off the server"
    log "done"
    exit 0
fi
# the local backup above is written; a wrong off-site setting stops here
[ -z "$REMOTE_PROBLEM" ] || fail 1 "no off-site copy (the local backup ran first): $REMOTE_PROBLEM"

# 4a. encrypt tonight's files into the off-site folder (the settings check
# made sure there is a recipient)
if [ "$DRY_RUN" = 1 ]; then
    for file in "${FILES[@]}"; do
        log "would encrypt $file to $OFFSITE_DIR/$(basename "$file").gpg for $RECIPIENT"
    done
else
    mkdir -p "$OFFSITE_DIR"
    for file in "${FILES[@]}"; do
        encrypted="$OFFSITE_DIR/$(basename "$file").gpg"
        PARTIALS+=("$encrypted.partial")
        gpg --batch --yes --quiet --trust-model always --recipient "$RECIPIENT" --output "$encrypted.partial" --encrypt "$file" \
            || fail 3 "encrypting $file"
        mv -f "$encrypted.partial" "$encrypted"
    done
fi

# 4b. the off-site folder keeps the same days as the local files
if [ "$DRY_RUN" = 1 ]; then
    log "would delete encrypted files in $OFFSITE_DIR older than $KEEP_DAYS days:"
    if [ -d "$OFFSITE_DIR" ]; then
        find "$OFFSITE_DIR" -maxdepth 1 -type f -name 'cogclass-*.gpg' -mtime +"$KEEP_DAYS" -print
    fi
else
    find "$OFFSITE_DIR" -maxdepth 1 -type f -name 'cogclass-*.gpg' -mtime +"$KEEP_DAYS" -delete
fi

# 4c. mirror the folder: the remote directory gets the new files and loses
# the cogclass-*.gpg files that are no longer in the folder; anything else
# there is excluded, so rsync neither copies nor deletes it
SSH_OPTIONS=(-o BatchMode=yes -o ConnectTimeout=30)
if [ -n "$SSH_KEY" ]; then SSH_OPTIONS+=(-i "$SSH_KEY" -o IdentitiesOnly=yes); fi
TARGET="${REMOTE%/}/"

if [ "$DRY_RUN" = 1 ]; then
    log "would mirror $OFFSITE_DIR/ to $TARGET (port $REMOTE_PORT), deleting there the cogclass-*.gpg files no longer in $OFFSITE_DIR"
    log "dry run done"
    exit 0
fi

rsync --recursive --times --partial --delete --include='cogclass-*.gpg' --exclude='*' \
    -e "ssh -p $REMOTE_PORT ${SSH_OPTIONS[*]}" "$OFFSITE_DIR/" "$TARGET" \
    || fail 4 "off-site mirror with rsync to $TARGET"
log "mirrored off the server: $OFFSITE_DIR/ -> $TARGET"
# the local plain files and their encrypted copies stay for $KEEP_DAYS days
log "done"
