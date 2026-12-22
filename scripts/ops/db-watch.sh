#!/usr/bin/env bash
# Warns by Telegram when the app's health route reports a database error or does not answer.
#
# Installed on the server as /home/ubuntu/bin/db-watch.sh and run every minute from the app
# user's crontab (2026-12-10, after the database stayed down for 14 hours unnoticed).
# It sends one message after three bad checks in a row, a reminder every three hours while the
# fault lasts, and one message when everything answers again.
# Token and chat id are read from the app's env file at run time. Nothing here prints or stores
# them, and they are handed to curl through its config on stdin, not on the command line.
#
#   db-watch.sh          one check (the cron call)
#   db-watch.sh --test   send one test message and leave the state alone
#   CP_WATCH_DRY=1       print the message instead of sending it
set -u
umask 077

ENV_FILE="${CP_WATCH_ENV_FILE:-$HOME/apps/classroom/.env.production}"
STATE_DIR="${CP_WATCH_STATE_DIR:-$HOME/.cache/classperiment-watch}"
HEALTH_URL="${CP_WATCH_HEALTH_URL:-http://127.0.0.1:3000/api/health}"
BAD_BEFORE_ALERT=3
REMIND_EVERY_MIN=180
STATE="$STATE_DIR/state"
mkdir -p "$STATE_DIR"

note() {
    if command -v logger >/dev/null 2>&1; then logger -t classperiment-watch "$1"; fi
}

read_env() {
    sed -n "s/^$1=//p" "$ENV_FILE" 2>/dev/null | tail -n 1 | tr -d '\r' \
        | sed -e 's/^"//' -e 's/"$//' -e "s/^'//" -e "s/'\$//"
}

send() {
    if [ "${CP_WATCH_DRY:-0}" = "1" ]; then
        printf 'WOULD SEND: %s\n' "$1"
        return 0
    fi
    local token chat code
    token=$(read_env TELEGRAM_BOT_TOKEN)
    chat=$(read_env TELEGRAM_CHAT_ID)
    if [ -z "$token" ] || [ -z "$chat" ]; then
        note "no Telegram settings, message not sent"
        return 1
    fi
    code=$(printf 'url = "https://api.telegram.org/bot%s/sendMessage"\ndata-urlencode = "chat_id=%s"\n' "$token" "$chat" \
        | curl -sS --max-time 15 -K - -o /dev/null -w '%{http_code}' \
            --data-urlencode "text=$1" --data-urlencode "disable_web_page_preview=true" 2>/dev/null)
    if [ "$code" != "200" ]; then
        note "Telegram answered ${code:-nothing}, message not sent"
        return 1
    fi
    return 0
}

if [ "${1:-}" = "--test" ]; then
    send "Classperiment: Test der Warnung. Wenn du das liest, kommt die Meldung bei einem Ausfall der Datenbank bei dir an."
    exit $?
fi

body=$(curl -sS --max-time 8 "$HEALTH_URL" 2>/dev/null) || body=""
if [ -z "$body" ]; then
    now="app"
elif printf '%s' "$body" | grep -q '"db":"ok"'; then
    now="ok"
else
    now="db"
fi

bad=0
since=0
alerted=0
last=0
kind=""
if [ -f "$STATE" ]; then
    # the file holds four numbers and one fixed word, written by this script only
    . "$STATE"
fi
ts=$(date +%s)

save() {
    printf 'bad=%s\nsince=%s\nalerted=%s\nlast=%s\nkind=%s\n' "$bad" "$since" "$alerted" "$last" "$kind" > "$STATE"
}

when() {
    # the time alone for today, date and time for an earlier day
    if [ "$(date -d "@$1" '+%F')" = "$(date '+%F')" ]; then
        date -d "@$1" '+%H:%M Uhr'
    else
        date -d "@$1" '+%d.%m. %H:%M Uhr'
    fi
}

if [ "$now" = "ok" ]; then
    if [ "$alerted" = "1" ]; then
        # the state is cleared only when the message went out, so a failed send is tried again
        send "Classperiment: wieder in Ordnung. Die Störung dauerte von $(when "$since") bis $(date '+%H:%M Uhr')." || exit 0
    fi
    bad=0
    since=0
    alerted=0
    last=0
    kind=""
    save
    exit 0
fi

if [ "$bad" -eq 0 ]; then
    since=$ts
fi
bad=$((bad + 1))
kind=$now

if [ "$kind" = "db" ]; then
    what="Die Datenbank antwortet"
    hint="Rangliste, Klassenvergleich und Veröffentlichen fallen aus, laufende Sitzungen sind nicht betroffen. Auf dem Server: systemctl status postgresql@16-main"
else
    what="Die App antwortet"
    hint="Auf dem Server: systemctl status classroom"
fi

if [ "$bad" -ge "$BAD_BEFORE_ALERT" ]; then
    if [ "$alerted" != "1" ]; then
        if send "Classperiment: $what nicht, seit $(when "$since"). $hint"; then
            alerted=1
            last=$ts
        fi
    elif [ $(( (ts - last) / 60 )) -ge "$REMIND_EVERY_MIN" ]; then
        if send "Classperiment: $what immer noch nicht, seit $(when "$since"). $hint"; then
            last=$ts
        fi
    fi
fi
save
