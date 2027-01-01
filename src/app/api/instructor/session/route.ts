import { NextRequest, NextResponse } from "next/server"
import { serverStore, toRestrictedAggregates } from "@/lib/serverStore"
import { ACK_SERVER_FULL, ACK_INVALID_COMPLETION_URL, ACK_INVALID_FEEDBACK_URL, ACK_PAYLOAD_TOO_LARGE, ACK_TOO_MANY_OPEN_SESSIONS, INSTRUCTOR_TOKEN_HEADER } from "@/lib/apiContract"
import { readBodyBounded } from "@/lib/server/requestBody"
import { clampConfigToFields, getTaskDefinition, isExperimentalConfig, taskVersionForConfig } from "@/lib/tasks/taskMetadata"
import { publishBlock } from "@/lib/publishEligibility"
import { generateUniqueSessionCode } from "@/lib/session/sessionLifecycle"
import { buildClonedSession } from "@/lib/session/sessionClone"
import { readOfferedMaterialLanguage } from "@/lib/tasks/material/sessionLanguage"
import { publishSession, unpublishSession } from "@/lib/server/publish"
import { publishableParticipantCount } from "@/lib/publishPolicy"
import { isSessionTaskVersionAccepted } from "@/lib/taskVersionCompat"
import { csvResponse, exportCsvFlavour } from "@/lib/server/csv"
import { buildTrialCsv, trialCsvFilename } from "@/lib/server/trialCsv"
import { buildSessionCsv, sessionCsvFilename } from "@/lib/server/sessionCsv"
import { LOCALE_COOKIE_NAME, resolveUsageLocale } from "@/lib/server/resolveLocale"
import { countryFromRequestHeaders } from "@/lib/server/geoip"
import { creationOriginKey } from "@/lib/server/originKey"

// students see these links after finishing, so only plain http(s) URLs of sane length
const MAX_LINK_URL_LENGTH = 300
// task configs and publish fields are tiny; anything bigger is not a real request
const MAX_BODY_BYTES = 32 * 1024
// custom codes are an API convenience; keep them in the shape of generated ones
const CUSTOM_SESSION_CODE_PATTERN = /^[A-Z0-9]{4,12}$/

// Anonymous usage context for the creating request: instructor UI locale + a
// transient GeoIP country (the IP is discarded inside geoip.ts, never stored
// or logged). Passed straight to createSession. v0.31.3: the locale is the
// one the creating page names (body.uiLocale), else the one in that page's
// address, else the next-intl cookie (resolveUsageLocale); the cookie alone
// left the field empty for nearly every session.
function resolveUsageContext(req: NextRequest, uiLocale?: unknown): { locale: string | null; instructorCountry: string | null } {
    // a locale this build routes, else null (so the usage stats stay honest)
    const locale = resolveUsageLocale({ explicit: uiLocale, referer: req.headers.get("referer"), cookie: req.cookies.get(LOCALE_COOKIE_NAME)?.value })
    return { locale, instructorCountry: countryFromRequestHeaders(req.headers) }
}

// The optional link fields of a session (feedbackUrl, completionUrl):
// undefined, null and "" count as absent; anything else must be an http(s)
// URL of at most 300 characters, or the create request is refused
function readOptionalLink(value: unknown): { ok: true; url: string | undefined } | { ok: false } {
    if (value === undefined || value === null || value === "") return { ok: true, url: undefined }
    if (typeof value !== "string" || value.length > MAX_LINK_URL_LENGTH || !/^https?:\/\//i.test(value)) return { ok: false }
    return { ok: true, url: value }
}

// The answer to a refused "create" or "clone" (serverStore.reserveCreation),
// or null when the session may be created
function refuseCreation(outcome: "ok" | "origin_limit" | "server_full"): NextResponse | null {
    if (outcome === "origin_limit") {
        return NextResponse.json({ ok: false, code: ACK_TOO_MANY_OPEN_SESSIONS, message: "Too many sessions from this network have not been started yet, try again later" }, { status: 429 })
    }
    if (outcome === "server_full") {
        return NextResponse.json({ ok: false, code: ACK_SERVER_FULL, message: "Too many concurrent sessions on this server, try again later" }, { status: 503 })
    }
    return null
}

export async function POST(req: NextRequest) {
    // the salted origin of the request (never the address itself), for the
    // per-origin brake on never-started sessions
    const originKey = creationOriginKey(req.headers)
    try {
        // bounded read + shape check before anything is destructured: the
        // create action is unauthenticated
        const bodyText = await readBodyBounded(req, MAX_BODY_BYTES)
        if (bodyText === null) {
            return NextResponse.json({ ok: false, code: ACK_PAYLOAD_TOO_LARGE, message: "Payload too large" }, { status: 413 })
        }
        let body: any
        try {
            body = JSON.parse(bodyText)
        } catch {
            body = null
        }
        if (typeof body !== "object" || body === null || Array.isArray(body)) {
            return NextResponse.json({ ok: false, code: "invalid_request", message: "Invalid request" }, { status: 400 })
        }
        const { action, sessionCode: providedCode, taskName, config } = body

        if (action === "create") {
            const activeTaskName = taskName || "stroop_short"
            const resolvedTask = getTaskDefinition(activeTaskName)

            if (!resolvedTask) {
                return NextResponse.json({ ok: false, code: "unknown_task_requested", message: "Unknown task requested" }, { status: 400 })
            }

            // optional; empty string / null count as absent
            const feedbackLink = readOptionalLink(body.feedbackUrl)
            if (!feedbackLink.ok) {
                return NextResponse.json({ ok: false, code: ACK_INVALID_FEEDBACK_URL, message: "feedbackUrl must be an http(s) URL of at most 300 characters" }, { status: 400 })
            }
            const completionLink = readOptionalLink(body.completionUrl)
            if (!completionLink.ok) {
                return NextResponse.json({ ok: false, code: ACK_INVALID_COMPLETION_URL, message: "completionUrl must be an http(s) URL of at most 300 characters" }, { status: 400 })
            }

            // Standardize config using server-local validator, then clamp to
            // the declared field bounds (the API accepts arbitrary JSON)
            const finalConfig = clampConfigToFields(resolvedTask, resolvedTask.validateConfig(config))

            const preferredCode = typeof providedCode === "string" ? providedCode.toUpperCase() : undefined
            if (preferredCode !== undefined && !CUSTOM_SESSION_CODE_PATTERN.test(preferredCode)) {
                return NextResponse.json({ ok: false, code: "invalid_session_code", message: "sessionCode must be 4 to 12 letters or digits" }, { status: 400 })
            }
            if (preferredCode && serverStore.getSession(preferredCode)) {
                return NextResponse.json({ ok: false, code: "session_code_exists", message: "Session code already exists" }, { status: 409 })
            }

            // per-origin brake, global cap with eviction, snapshot budget;
            // after the request checks, so an invalid request evicts nothing
            const refused = refuseCreation(serverStore.reserveCreation(originKey))
            if (refused) return refused

            const code = preferredCode || generateUniqueSessionCode((candidate) => Boolean(serverStore.getSession(candidate)))
            const instructorToken = serverStore.createSession(code, {
                taskName: activeTaskName,
                // the version of these settings (digit span: by protocol)
                taskVersion: taskVersionForConfig(resolvedTask, finalConfig) ?? resolvedTask.taskVersion,
                config: finalConfig,
                collectDemographics: body.collectDemographics === true,
                experimental: isExperimentalConfig(resolvedTask, finalConfig),
                feedbackUrl: feedbackLink.url,
                completionUrl: completionLink.url,
                // v0.25 (decision 5): one of the task's material languages, else
                // none ("device", absent, a client before v0.25, a language this
                // build does not route): each device's own
                materialLanguage: readOfferedMaterialLanguage(activeTaskName, body.materialLanguage),
                // v0.34.0: the Create page's option "Publish the class result
                // anonymously" (pre-selected there); a request without the
                // field, as from a page loaded before the update, leaves it off
                autoPublish: body.autoPublish === true,
                usage: resolveUsageContext(req, body.uiLocale),
                originKey
            })
            // the manage token of the automatic entry goes to the creating
            // browser once, like the instructor token
            return NextResponse.json({ ok: true, sessionCode: code, instructorToken, autoPublication: serverStore.getAutoPublication(code) }, { status: 201 })
        }

        // --- Lifecycle Actions (instructor token required) ---

        const validActions = ["start", "end", "lock", "unlock", "reset", "clone", "reveal", "purge", "publish", "unpublish", "autoPublishOff", "exportCsv", "exportTrialCsv", "linkSuccessor", "simulate"]
        if (!validActions.includes(action)) {
            return NextResponse.json({ ok: false, code: "invalid_action", message: "Invalid action" }, { status: 400 })
        }

        const sessionCode = providedCode
        if (typeof sessionCode !== "string" || !sessionCode) {
            return NextResponse.json({ ok: false, code: "missing_session_code", message: "Missing sessionCode" }, { status: 400 })
        }

        const session = serverStore.getSession(sessionCode)
        if (!session) {
            return NextResponse.json({ ok: false, code: "session_not_found", message: "Session not found" }, { status: 404 })
        }

        // Mutating a session (or publishing under its name) is only allowed from
        // the browser that created it: the token is returned once at creation.
        if (!serverStore.verifyInstructorToken(sessionCode, body.instructorToken)) {
            return NextResponse.json({ ok: false, code: "invalid_instructor_token", message: "This action requires the device that created the session" }, { status: 403 })
        }
        // the lecturer is at the dashboard: no eviction at the cap for now
        serverStore.noteInstructorActivity(sessionCode)

        // Handle specific actions
        if (action === "start") {
            // v0.24.0 (REL-M1): a session created before an update that gave
            // its task a new version refuses every summary of the updated
            // app, so the class would run the task for nothing; Clone
            // creates the same session in the current version
            if (!isSessionTaskVersionAccepted(session.taskName, session.taskVersion)) {
                return NextResponse.json({ ok: false, code: "task_version_outdated", message: "This session was created for an earlier version of its task, which this app no longer accepts. Clone it to run the current version." }, { status: 409 })
            }
            serverStore.updateSessionState(sessionCode, { status: "running", startedAtIso: new Date().toISOString() })
        } else if (action === "end") {
            serverStore.updateSessionState(sessionCode, { status: "ended", endedAtIso: new Date().toISOString() })
            // v0.34.0: the automatic, anonymous entry is written with the
            // lecturer's End (privacy policy section 8); the answer carries
            // what became of it. A failure there never fails the End.
            try {
                await serverStore.autoPublishAtEnd(sessionCode)
            } catch (err) {
                console.error("[AUTO_PUBLISH_ERROR]", err instanceof Error ? err.message.slice(0, 200) : String(err))
            }
            return NextResponse.json({ ok: true, code: "ok", autoPublication: serverStore.getAutoPublication(sessionCode) })
        } else if (action === "autoPublishOff") {
            // "Do not publish" in the dashboard: no automatic entry for this session
            serverStore.closeAutoPublication(sessionCode)
            return NextResponse.json({ ok: true, code: "auto_publish_off", autoPublication: serverStore.getAutoPublication(sessionCode) })
        } else if (action === "lock") {
            serverStore.updateSessionState(sessionCode, { allowJoin: false })
        } else if (action === "unlock") {
            serverStore.updateSessionState(sessionCode, { allowJoin: true })
        } else if (action === "reset") {
            serverStore.resetSession(sessionCode)
        } else if (action === "reveal") {
            const stage = body.revealStage
            if (["hidden", "aggregate"].includes(stage)) {
                serverStore.updateSessionState(sessionCode, { revealStage: stage })
            }
        } else if (action === "clone") {
            // the clone takes the task's CURRENT version and re-validates the
            // settings like "create" (sessionClone.ts), so a clone of a session
            // from before a task rebuild runs and publishes as the new version
            const cloned = buildClonedSession(session)
            if (!cloned) {
                return NextResponse.json({ ok: false, code: "unknown_task_requested", message: "The task of this session no longer exists" }, { status: 400 })
            }
            // clone creates a session too: the same guard as "create"
            const refused = refuseCreation(serverStore.reserveCreation(originKey))
            if (refused) return refused
            const newCode = generateUniqueSessionCode((candidate) => Boolean(serverStore.getSession(candidate)))
            const instructorToken = serverStore.createSession(newCode, {
                ...cloned,
                // the status of the task as it is now, like the version
                experimental: isExperimentalConfig(getTaskDefinition(cloned.taskName), cloned.config),
                // v0.34.0: copied like the settings; a session without the
                // option (created before, or switched off) clones without it
                autoPublish: serverStore.getAutoPublication(sessionCode)?.enabled === true,
                usage: resolveUsageContext(req, body.uiLocale),
                originKey
            })
            return NextResponse.json({
                ok: true,
                sessionCode: newCode,
                instructorToken,
                autoPublication: serverStore.getAutoPublication(newCode)
            })
        } else if (action === "linkSuccessor") {
            // token above was verified against the OLD session (sessionCode)
            const successorCode = typeof body.successorCode === "string" ? body.successorCode.toUpperCase() : ""
            if (!successorCode || successorCode === sessionCode) {
                return NextResponse.json({ ok: false, code: "invalid_successor_code", message: "Missing or self-referencing successorCode" }, { status: 400 })
            }
            if (!serverStore.getSession(successorCode)) {
                return NextResponse.json({ ok: false, code: "successor_not_found", message: "Successor session not found" }, { status: 404 })
            }
            // plain "go here next" pointer: deliberately NOT cleared when the
            // successor session is later reset or purged
            serverStore.updateSessionState(sessionCode, { successorCode })
            return NextResponse.json({ ok: true, code: "successor_linked", successorCode })
        } else if (action === "purge") {
            // Session cleanup
            serverStore.purgeSession(sessionCode)
            return NextResponse.json({ ok: true, code: "session_purged", message: "Session completely removed from memory" })
        } else if (action === "simulate") {
            // Rehearsal: inject a simulated class seeded from the instructor's
            // own run. Irreversibly marks the session as TEST DATA.
            if (session.status === "ended") {
                return NextResponse.json({ ok: false, code: "session_ended", message: "Cannot simulate into an ended session" }, { status: 400 })
            }
            const requested = Number(body.count)
            const count = Math.min(100, Math.max(5, Number.isFinite(requested) ? Math.round(requested) : 25))
            const result = serverStore.simulateClass(sessionCode, count)
            if (!result.ok) {
                const message = result.code === "no_seed_run"
                    ? "Run the task once yourself first (student preview) — the simulated class is cloned from your run"
                    : "Session not found"
                return NextResponse.json({ ok: false, code: result.code, message }, { status: result.code === "no_seed_run" ? 400 : 404 })
            }
            return NextResponse.json({ ok: true, code: "class_simulated", added: result.added })
        } else if (action === "publish") {
            // which sessions the rankings list at all (rehearsals, variants,
            // earlier task versions, another headline, tasks and designs
            // outside the rankings): publishEligibility.ts, shared with the
            // automatic entry
            const block = publishBlock(session)
            if (block) {
                return NextResponse.json({ ok: false, code: block.code, message: block.message }, { status: 400 })
            }
            const aggregates = serverStore.getAggregates(sessionCode)
            if (!aggregates || aggregates.participantCount === 0 || !aggregates.aggregate || !aggregates.distribution) {
                return NextResponse.json({ ok: false, code: "nothing_to_publish", message: "No submitted summaries to publish yet" }, { status: 400 })
            }

            // The published stats are computed from the quality-filtered rows
            // with a headline value only, so the k-anonymity floor
            // (MIN_PUBLISH_PARTICIPANTS, privacy policy §8) and the public
            // participant count must use that EVALUABLE count — publishing
            // total-received would let a row claim n>=10 while its aggregate
            // came from fewer students (a task's own rule can leave a run
            // without a value, and a closing reveal leaves later runs out).
            const scoredCount = publishableParticipantCount(aggregates)

            // v0.34.0: a session with an automatic entry has one manage token
            // from the start. The lecturer's own Publish goes under it, with
            // or without an entry there ("Add institution"), so the session
            // never has two entries
            const autoPublication = serverStore.getAutoPublication(sessionCode)
            const manageToken = typeof body.manageToken === "string" ? body.manageToken : autoPublication?.manageToken

            const result = await publishSession({
                taskName: session.taskName,
                taskVersion: session.taskVersion,
                country: body.country,
                institution: body.institution,
                sessionLabel: body.sessionLabel,
                participantCount: scoredCount,
                headlineLabel: aggregates.distribution.label ?? null,
                distribution: aggregates.distribution,
                distributionValues: aggregates.distribution.values ?? [],
                presenter: aggregates.presenter,
                demographics: aggregates.demographics,
                // v0.25.0: stored validated, shown and filtered in the rankings
                config: session.config,
                manageToken,
                createUnderToken: autoPublication !== null && manageToken === autoPublication.manageToken
            })

            if (!result.ok) {
                const status = result.code === "publishing_unavailable" || result.code === "db_error" ? 503 : 400
                return NextResponse.json({ ok: false, code: result.code, message: "Publish failed" }, { status })
            }

            console.log(`[SESSION_PUBLISHED] Session: ${sessionCode} -> ${result.id} (${result.updated ? "updated" : "created"})`)
            serverStore.markPublished(sessionCode)
            // the lecturer published the class themself: no automatic entry beside it
            serverStore.closeAutoPublication(sessionCode)
            return NextResponse.json({ ok: true, code: "published", publicationId: result.id, manageToken: result.manageToken, updated: result.updated })
        } else if (action === "unpublish") {
            if (typeof body.manageToken !== "string" || !(await unpublishSession(body.manageToken))) {
                return NextResponse.json({ ok: false, code: "unknown_publication", message: "No matching publication" }, { status: 404 })
            }
            console.log(`[SESSION_UNPUBLISHED] Session: ${sessionCode}`)
            // v0.34.0: taking the automatic entry back also ends the option,
            // so the session's expiry does not write it again
            if (serverStore.getAutoPublication(sessionCode)?.manageToken === body.manageToken) serverStore.closeAutoPublication(sessionCode)
            return NextResponse.json({ ok: true, code: "unpublished" })
        } else if (action === "exportCsv") {
            // Per-student summary rows for the instructor's own session, gated by
            // the instructor token (verified above). POST keeps the token out of
            // URLs and server logs. Demographics are deliberately NOT exported:
            // they only ever leave the session as aggregate bucket counts.
            const summaries = serverStore.getSummaries(sessionCode)
            if (summaries.length === 0) {
                return NextResponse.json({ ok: false, code: "nothing_to_export", message: "No submitted summaries yet" }, { status: 400 })
            }

            // the file itself: src/lib/server/sessionCsv.ts (one row per
            // participant, a repeat row after its device's row, the assigned
            // versions, the device class, the summary keys, the quality keys).
            // German Excel needs semicolon/comma-decimal CSV (QA round-2
            // finding): the flavour of the explicit body.locale (the dashboard
            // sends its page locale); missing or unknown gives the comma flavour
            const csv = buildSessionCsv(session, summaries, serverStore.getRepeatSummaries(sessionCode), exportCsvFlavour(body.locale))
            const date = new Date().toISOString().slice(0, 10)
            return csvResponse(csv, sessionCsvFilename(session, sessionCode, date))
        } else if (action === "exportTrialCsv") {
            // v0.32.0: the trial file of a task that has one (tasks/trialFiles.ts:
            // the colour report), one row per person and main trial, read back
            // from the summaries. The same gate, the same order of the persons
            // and the same CSV flavour as the class CSV above
            const summaries = serverStore.getSummaries(sessionCode)
            const file = buildTrialCsv(session, summaries, serverStore.getRepeatSummaries(sessionCode), exportCsvFlavour(body.locale))
            if (!file) {
                return NextResponse.json({ ok: false, code: "no_trial_file", message: "This task has no trial file" }, { status: 400 })
            }
            if (summaries.length === 0 || file.rows === 0) {
                return NextResponse.json({ ok: false, code: "nothing_to_export", message: "No submitted trials yet" }, { status: 400 })
            }
            return csvResponse(file.csv, trialCsvFilename(session, sessionCode, new Date().toISOString().slice(0, 10)))
        }

        return NextResponse.json({ ok: true, code: "ok" })

    } catch (err: any) {
        // the error itself stays in the server log, never in the response
        console.error("Session action error:", err)
        return NextResponse.json({ ok: false, code: "internal_error", message: "Internal error" }, { status: 500 })
    }
}

// Dashboard read. The session code alone (every student has it) yields only
// session state and counters; class results — including the per-participant
// values behind the histogram and the paired plot — require the instructor
// token, sent as a header so it never lands in URLs or access logs.
export async function GET(req: NextRequest) {
    const url = new URL(req.url)
    const code = url.searchParams.get("code")

    if (!code) return NextResponse.json({ ok: false, code: "missing_code", message: "Missing code" }, { status: 400 })

    const sessionCode = code.toUpperCase()
    const data = serverStore.getAggregates(sessionCode)
    if (!data) return NextResponse.json({ ok: false, code: "session_not_found", message: "Session not found" }, { status: 404 })

    const authorized = serverStore.verifyInstructorToken(sessionCode, req.headers.get(INSTRUCTOR_TOKEN_HEADER))
    // the dashboard's 7 s poll: an open dashboard is protected from eviction
    // at the cap also when its WebSocket does not get through
    if (authorized) serverStore.noteInstructorActivity(sessionCode)
    return NextResponse.json({ ok: true, code: "ok", data: authorized ? data : toRestrictedAggregates(data) })
}
