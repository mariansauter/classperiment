import assert from "node:assert/strict"
import { spawnSync } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import test from "node:test"

// v0.25.1: scripts/ops/backup.sh backs up the database only. The session
// snapshot holds instructor keys and per-student summaries, and the privacy
// page gives session data a lifetime of 12 to 36 hours; a copy kept for the
// backup's 14 days would exceed it. The copy is made only with
// BACKUP_SESSION_SNAPSHOT=1. The script runs here in its dry-run mode, which
// checks the settings and prints each step without writing anything.

const SCRIPT = path.resolve(process.cwd(), "scripts", "ops", "backup.sh")
const posix = (file: string) => file.replace(/\\/g, "/")

// bash is always there on the CI's Linux; on Windows only inside Git Bash
// (a plain PowerShell may resolve "bash" to WSL, which sees other paths)
const BASH_USABLE = process.platform !== "win32" || Boolean(process.env.MSYSTEM)

type Run = { status: number | null; output: string }

function dryRun(settings: Record<string, string>): Run {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), "backup-script-"))
    try {
        const app = path.join(root, "app")
        const stubs = path.join(root, "bin")
        fs.mkdirSync(path.join(app, ".data"), { recursive: true })
        fs.mkdirSync(stubs)
        fs.writeFileSync(path.join(app, ".data", "session-state.json"), "{}\n")
        fs.writeFileSync(path.join(app, ".env.production"), "DATABASE_URL=postgres://user:s3cret-value@localhost/db\n")
        // the settings check wants pg_dump on the PATH; a dry run never calls it
        fs.writeFileSync(path.join(stubs, "pg_dump"), "#!/bin/sh\nexit 0\n", { mode: 0o755 })
        const env: NodeJS.ProcessEnv = { ...process.env }
        const pathKey = Object.keys(env).find((key) => key.toLowerCase() === "path") ?? "PATH"
        env[pathKey] = `${stubs}${path.delimiter}${env[pathKey] ?? ""}`
        for (const key of Object.keys(env)) if (key.startsWith("BACKUP_")) delete env[key]
        Object.assign(env, {
            APP_DIR: posix(app),
            ENV_FILE: posix(path.join(app, ".env.production")),
            BACKUP_DIR: posix(path.join(root, "backups")),
            HOME: posix(root),
            ...settings
        })
        const child = spawnSync("bash", [posix(SCRIPT), "--dry-run"], { env, encoding: "utf8" })
        if (child.error) throw child.error
        return { status: child.status, output: `${child.stdout}${child.stderr}` }
    } finally {
        fs.rmSync(root, { recursive: true, force: true })
    }
}

test("backup script: by default only the database is backed up", { skip: !BASH_USABLE }, () => {
    const run = dryRun({})
    assert.equal(run.status, 0, run.output)
    assert.match(run.output, /would dump the database to .*cogclass-\d{4}-\d\d-\d\d\.sql\.gz/)
    assert.match(run.output, /session snapshot not copied \(BACKUP_SESSION_SNAPSHOT is not 1\): database only/)
    assert.doesNotMatch(run.output, /would copy the session snapshot/)
    assert.match(run.output, /BACKUP_REMOTE not set: nothing copied off the server/)
})

test("backup script: BACKUP_SESSION_SNAPSHOT=1 adds the session snapshot", { skip: !BASH_USABLE }, () => {
    const run = dryRun({ BACKUP_SESSION_SNAPSHOT: "1" })
    assert.equal(run.status, 0, run.output)
    assert.match(run.output, /would copy the session snapshot to .*cogclass-\d{4}-\d\d-\d\d\.session-state\.json/)
    assert.doesNotMatch(run.output, /session snapshot not copied/)
})

test("backup script: BACKUP_SESSION_SNAPSHOT takes 0 or 1 only", { skip: !BASH_USABLE }, () => {
    const run = dryRun({ BACKUP_SESSION_SNAPSHOT: "yes" })
    assert.equal(run.status, 1, run.output)
    assert.match(run.output, /BACKUP_SESSION_SNAPSHOT must be 0 or 1/)
    assert.doesNotMatch(run.output, /would dump the database/)
})

test("backup script: no off-site copy without a recipient key, and the database URL is never printed", { skip: !BASH_USABLE }, () => {
    const run = dryRun({ BACKUP_REMOTE: "user@backup.example:folder", BACKUP_REMOTE_PORT: "23" })
    assert.equal(run.status, 1, run.output)
    // the local backup comes first, then the refusal
    assert.match(run.output, /would dump the database/)
    assert.match(run.output, /no off-site copy \(the local backup ran first\): BACKUP_REMOTE is set without BACKUP_GPG_RECIPIENT/)
    assert.doesNotMatch(run.output, /would encrypt|would mirror/)
    assert.doesNotMatch(run.output, /s3cret-value/)
})

test("backup script: the header names the switch and its default", () => {
    const text = fs.readFileSync(SCRIPT, "utf8")
    assert.match(text, /only with BACKUP_SESSION_SNAPSHOT=1: copy the session snapshot/)
    assert.match(text, /WITH_SNAPSHOT="\$\{BACKUP_SESSION_SNAPSHOT:-0\}"/)
})
