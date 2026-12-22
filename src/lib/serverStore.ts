import { SummaryEvent } from "./apiContract"
import { allocateAssignment, countAssignmentBlocks, createAssignmentState, drawAssignment, getAssignmentDesign, isValidAssignment, type Assignment, type AssignmentCounts, type SessionAssignmentState } from "./assignment"
import { isQualityExcluded } from "./qualityExclusion"
import { countsInClassResult, isAfterRevealRow as isAfterRevealRowOf } from "./classResultRows"
import { isDeviceClass, type DeviceClass } from "./deviceClass"
import { applyAssignmentToSummary, buildSimulatedSummaryEvent, simulatedDeviceClass, simulatedStreamCounts } from "./simulateSummary"
import { aggregateTaskSummaries } from "./tasks/serverSummary"
import { buildGroupComparison, buildInstructorPresenterData, buildPairedContrast, withoutCombinedOnlyParts, type GroupComparisonData, type InstructorPresenterData, type PairedContrastData } from "./tasks/instructorPresenter"
import { classOutcome, conditionValues, DIRECTION_MIN_PERSONS, LEGACY_STORED_RESULT_MIN_PERSONS, storedClassResult, type StoredClassResult } from "./tasks/expectedDirection"
import { getTaskDefinition } from "./tasks/taskMetadata"
import { AUTO_PUBLISH_HOLD_KEEP_MS, autoPublishCountry, autoPublishHold, type AutoPublicationState, type AutoPublishHold, type AutoPublishHoldRule, type AutoPublishOutcome, type SerialRunRow } from "./autoPublishRules"
import { publishBlock } from "./publishEligibility"
import { publicationSettingsFor } from "./publicationSettings"
import { storedSessionConfig } from "./tasks/storedSessionConfig"
import { publishAutoSession, retractAutoPublication, type AutoPublishInput, type AutoPublishResult } from "./server/publish"
import { countRunMaterialLanguages, readSessionMaterialLanguage, type MaterialLanguageCount } from "./tasks/material/sessionLanguage"
import { isSummaryShapeAccepted } from "./tasks/summaryShapeGuards"
import { sanitizeDemographics, toDashboardDemographics, type DemographicsSummary } from "./demographics"
import { MIN_DEMOGRAPHICS_CELL, MIN_DEMOGRAPHICS_RESPONDENTS, MIN_PUBLISH_PARTICIPANTS, publishableParticipantCount } from "./publishPolicy"
import { encodeWebSocketFrame } from "./server/wsFrame"
import { initStatePersistence, isSnapshotOverLimit, scheduleStateSnapshot } from "./server/statePersistence"
import { generateRunId } from "./session/sessionLifecycle"
import { isSessionPastLifetime } from "./sessionLifetimes"
import { toPublicSessionMeta } from "./server/sessionView"
import { isSessionTaskVersionAccepted, missingRequiredSummaryKeys } from "./taskVersionCompat"
import {
    clearUsageClassResult,
    createUsageRecord,
    finalizeUsage,
    initUsageStats,
    markUsagePublished,
    markUsageRowPublished,
    markUsageTest,
    recordUsageFinished,
    recordUsageWithdrawn,
    recordUsageJoin,
    recordUsageSessionEnded,
    recordUsageSessionStarted,
    recordUsageStart,
    setUsageResultSource,
    usageMap
} from "./server/usageStats"
import type { DirectionOutcome } from "./experimentalStatus"

export type SessionStatus = "created" | "running" | "ended" | "locked"
export type RevealStage = "hidden" | "aggregate"

// In-memory strictly typed store
export interface SessionMeta {
    sessionCode: string
    taskName: string
    taskVersion: string
    config: any
    createdAtIso: string
    // current run of the session: random, set at creation, replaced by
    // resetSession. Travels to student devices in the join/sync state and
    // comes back with each summary. Optional because sessions rehydrated
    // from an older snapshot lack it until getSession assigns one.
    runId?: string
    status: SessionStatus
    revealStage: RevealStage
    allowJoin: boolean
    // instructor opted in to the voluntary demographic questions at creation
    collectDemographics?: boolean
    // the task carried the status "experimental" when the session was created
    // (taskMetadata status); dashboards and results keep showing it for this
    // session even after the status is lifted
    experimental?: boolean
    startedAtIso?: string
    endedAtIso?: string
    // the first reveal of the current run (v0.16.0): in a task whose reveal
    // closes the data collection (TaskDefinition closesAtReveal), summaries
    // that arrive later are stamped afterReveal. Hiding again keeps it; a
    // reset clears it
    revealedAtIso?: string
    // optional instructor-provided link shown to students after finishing;
    // non-sensitive, so it may live on the meta that dashboards/WS embed
    feedbackUrl?: string
    // v0.25 (decision 5): the material language of every run, checked
    // against the task at creation (material/sessionLanguage.ts); absent:
    // each device's own language. Snapshots keep it; a session rehydrated
    // from a snapshot written before v0.25 has none and behaves as before
    materialLanguage?: string
    // optional completion link for paid online samples (e.g. Prolific).
    // Unlike feedbackUrl it must not reach devices without the instructor
    // token: the public session config and the restricted dashboard meta
    // carry only hasCompletionLink, and the summary route returns the link
    // with an accepted summary (server/sessionView.ts). Snapshots keep it
    completionUrl?: string
    // "go here next" pointer set via the instructor linkSuccessor action;
    // deliberately NOT cleared when the successor session is reset or purged
    successorCode?: string
    // rehearsal: set permanently once the instructor simulates a class.
    // Watermarks every dashboard/projector view and hard-blocks publishing
    // and usage-statistics persistence. Never cleared (reset keeps it).
    isTest?: boolean
}

// What the store needs of a dashboard connection: the raw socket of the
// upgrade handler (net.Socket: end, destroy, writableLength). close is what
// the test doubles bring.
type SocketConnection = {
    write: (frame: Buffer | string | Uint8Array) => void
    end?: () => void
    destroy?: () => void
    close?: () => void
    writableLength?: number
}

// authorized = the subscription carried this session's instructor token.
// Kept per entry (not per clientId) so a later subscription that reuses a
// clientId without the token cannot inherit the earlier one's access.
type SocketEntry = {
    socket: SocketConnection
    authorized: boolean
}

type AggregateSnapshot = {
    participantCount: number
    // rows excluded from aggregate/distribution/presenter for data quality;
    // they stay stored, in participantCount and in the CSV export
    excludedCount: number
    // rows of a task whose reveal closes the data collection that arrived
    // after the reveal: left out like the excluded ones, counted apart
    // (v0.16.0). v0.16.7: every such run, also one the quality rule leaves
    // out and a repeated run kept apart, so the excluded count, the reasons
    // and a task's methods block speak only for the runs received before
    // the reveal
    afterRevealCount: number
    // the repeated runs among them (not in participantCount; the
    // publication count subtracts only the rest)
    afterRevealRepeatCount: number
    aggregate: ReturnType<typeof aggregateTaskSummaries>["aggregate"] | null
    distribution: ReturnType<typeof aggregateTaskSummaries>["distribution"]
    presenter: InstructorPresenterData
    // paired within-subject stats + per-participant pairs (dashboard-only;
    // deliberately NOT copied into publications by the publish route)
    paired: PairedContrastData | null
    // already filtered for the dashboard (toDashboardDemographics), never raw counts
    demographics: DemographicsSummary | null
    diagnostics: {
        highSuspectCount: number
        highTimeoutCount: number
        lowPrecisionCount: number
        highFocusLostCount: number
        medianViewportWidth: number
    } | null
    // the same results per device class (v0.15.0), for the dashboard's
    // "by device" view; null without summaries
    devices: DeviceSplitSnapshot | null
    // repeated runs kept apart from a device's earlier run (v0.16.1):
    // counted as runs in the main-result line, never in the class results
    repeatRunCount: number
    // v0.25 (decision 5): the received runs per recorded material language,
    // for the dashboard's method line; null for a task without
    // language-dependent material (material/sessionLanguage.ts)
    materialLanguages: MaterialLanguageCount[] | null
}

// aggregate, distribution, presenter and paired contrast of a set of
// quality-filtered summaries: the whole class, or one device class
type ScoredResults = Pick<AggregateSnapshot, "aggregate" | "distribution" | "presenter" | "paired">

type DeviceGroupSnapshot = ScoredResults & {
    // quality-filtered summaries of this device class
    count: number
}

type DeviceSplitSnapshot = {
    // quality-filtered summaries per device class (the view by device)
    counts: Record<DeviceClass, number>
    // every received summary per device class (the diagnostics panel, which
    // exists to surface the excluded rows)
    allCounts: Record<DeviceClass, number>
    laptop: DeviceGroupSnapshot
    phone: DeviceGroupSnapshot
}

// what a read returns: the cached part plus the group comparison per device,
// which is fresh on every read like the combined one
export type DeviceGroupResults = DeviceGroupSnapshot & { groups: GroupComparisonData | null }
export type DeviceSplitResults = {
    counts: Record<DeviceClass, number>
    allCounts: Record<DeviceClass, number>
    laptop: DeviceGroupResults
    phone: DeviceGroupResults
}

type GlobalServerStore = typeof globalThis & {
    aggregateCacheMap?: Map<string, { hash: string, payload: AggregateSnapshot }>
    sessionsMap?: Map<string, SessionMeta>
    socketsMap?: Map<string, Map<string, SocketEntry>>
    summariesMap?: Map<string, Map<string, SummaryEvent>>
    // rehearsal test lane: instructor dry runs, kept OUT of summariesMap so
    // aggregates/counters/k-floors/CSV never see them. Memory-only by design:
    // a restart drops the "pipeline OK" confirmation, never real data.
    testSummariesMap?: Map<string, Map<string, SummaryEvent>>
    // the devices of the test lane (v0.17.11): every clientId that sent a
    // test summary in the current run, only the ids. Unlike the test
    // summaries it is kept in the snapshot and never trimmed by the lane's
    // ring, so a device that sent plain joined/started pings before its dry
    // run stays out of the counts after a restart; cleared by reset and purge
    testLaneClientsMap?: Map<string, Set<string>>
    // repeated runs kept apart (v0.16.1): a summary flagged as a repeat
    // (summary.repeat === true, repeatMarker.ts) from a device whose stored
    // summary is not one never replaces that run; it waits here, one per
    // device (the latest repeat wins). Counted (the task's "repeated"
    // reason, the main-result line) and exported as an extra CSV row, never
    // in any class result; kept in the snapshot, cleared by reset and purge
    repeatSummariesMap?: Map<string, Map<string, SummaryEvent>>
    // clientIds that began the task with sharing enabled ("started" pings),
    // so the dashboard can show started vs finished
    startedMap?: Map<string, Set<string>>
    // clientIds that confirmed consent ("joined" pings); mirrors
    // startedMap so the dashboard can show joined vs started vs finished
    joinedMap?: Map<string, Set<string>>
    // the versions assigned per session (v0.14.0): every assigned device
    // and the open blocks of the factors. Kept OUTSIDE SessionMeta, which
    // dashboards and WS payloads embed whole
    assignmentsMap?: Map<string, SessionAssignmentState>
    // the device class per participating device (v0.15.0): laptop/desktop,
    // phone, tablet or unknown, the first the device reported for the run
    devicesMap?: Map<string, Record<string, DeviceClass>>
    // kept OUTSIDE SessionMeta so tokens can never leak through
    // dashboard/WS payloads, which embed the full meta object
    instructorTokensMap?: Map<string, string>
    // the origin key (salted hash, originKey.ts) of the request that created
    // a session, for the per-origin brake on never-started sessions (SEC-1).
    // Memory only, never in the snapshot; absent for sessions created without
    // the proxy's address headers and for sessions rehydrated after a restart
    sessionOriginsMap?: Map<string, string>
    // when a request with the session's instructor token last arrived (ms):
    // the dashboard's 7 s poll, its actions. Protects a session whose
    // dashboard is open from eviction at the cap also when no WebSocket gets
    // through (v0.25). Memory only, never in the snapshot
    instructorActivityMap?: Map<string, number>
    // the dashboard push throttle per session (v0.25): when the last push
    // went out, and the pending trailing push. Memory only
    dashboardPushMap?: Map<string, DashboardPushState>
    // v0.34.0: the automatic, anonymous entry of a session (privacy policy
    // section 8): its manage token, whether the option is still on and what
    // became of it. Kept OUTSIDE SessionMeta like the instructor tokens: the
    // meta reaches every device of the class. In the snapshot.
    autoPublicationsMap?: Map<string, AutoPublicationState>
    // v0.34.0: the entries a rule held back, time and rule only, for the
    // operator's evening report. In the snapshot.
    autoPublishHolds?: AutoPublishHold[]
    // v0.34.0: when the server saw a device start its run and when its
    // result arrived (ms), for the rule on serial submissions
    // (autoPublishRules.ts). Memory only, never in the snapshot: after a
    // restart the runs before it belong to no series.
    runTimesMap?: Map<string, Map<string, RunTimes>>
    // v0.34.0, tests only: stands in for the database write of an automatic entry
    autoPublisher?: (input: AutoPublishInput) => Promise<AutoPublishResult>
    // v0.36.0, tests only: stands in for taking an automatic entry back
    autoRetractor?: (manageToken: string) => Promise<boolean>
    // v0.36.0: the decision at the end of a session that is on its way to the
    // database, one per session at a time. Memory only
    autoPublishInFlight?: Map<string, Promise<AutoPublishOutcome | null>>
    // v0.36.0: the summaries a device took back in the session's current run,
    // per session and device as summary ids, so that the same summary does
    // not come back when it arrives again (a request that was on its way, a
    // second tab, a retry). In the snapshot; dropped with a reset.
    withdrawnSummariesMap?: Map<string, Map<string, string[]>>
    // per process boot, never persisted: health monitors alert on bootId change
    serverBootId?: string
    serverBootAtIso?: string
}

type RunTimes = { startedAtMs?: number; arrivedAtMs?: number }

// Global cache (persists during dev server unless restarted)
// In Next.js dev mode, HMR will wipe out standard let/const variables on every edit or route recompile.
// We attach them to globalThis to survive HMR.
const globalStore = globalThis as GlobalServerStore

if (!globalStore.sessionsMap) {
    globalStore.sessionsMap = new Map<string, SessionMeta>()
    globalStore.summariesMap = new Map<string, Map<string, SummaryEvent>>()
    // React 19 / Next HMR persistence for raw sockets
    globalStore.socketsMap = new Map<string, Map<string, any>>()
}

const sessionsMap: Map<string, SessionMeta> = globalStore.sessionsMap!
const summariesMap: Map<string, Map<string, SummaryEvent>> = globalStore.summariesMap!
const socketsMap: Map<string, Map<string, SocketEntry>> = globalStore.socketsMap!

if (!globalStore.testSummariesMap) {
    globalStore.testSummariesMap = new Map<string, Map<string, SummaryEvent>>()
}
const testSummariesMap: Map<string, Map<string, SummaryEvent>> = globalStore.testSummariesMap!

if (!globalStore.testLaneClientsMap) {
    globalStore.testLaneClientsMap = new Map<string, Set<string>>()
}
const testLaneClientsMap: Map<string, Set<string>> = globalStore.testLaneClientsMap!

if (!globalStore.repeatSummariesMap) {
    globalStore.repeatSummariesMap = new Map<string, Map<string, SummaryEvent>>()
}
const repeatSummariesMap: Map<string, Map<string, SummaryEvent>> = globalStore.repeatSummariesMap!

// a run its task flagged as a repeat of an earlier start on the same device
function isRepeatRun(event: SummaryEvent): boolean {
    return (event.summary as Record<string, unknown> | undefined)?.repeat === true
}

// a rehearsal needs one confirmation, not a fleet: cap test-lane clients low
const MAX_TEST_CLIENTS_PER_SESSION = 5

// Aggregate caching
if (!globalStore.aggregateCacheMap) {
    globalStore.aggregateCacheMap = new Map<string, { hash: string, payload: AggregateSnapshot }>()
}
const aggregateCacheMap: Map<string, { hash: string, payload: AggregateSnapshot }> = globalStore.aggregateCacheMap!

if (!globalStore.instructorTokensMap) {
    globalStore.instructorTokensMap = new Map<string, string>()
}
const instructorTokensMap: Map<string, string> = globalStore.instructorTokensMap!

if (!globalStore.startedMap) {
    globalStore.startedMap = new Map<string, Set<string>>()
}
const startedMap: Map<string, Set<string>> = globalStore.startedMap!

if (!globalStore.joinedMap) {
    globalStore.joinedMap = new Map<string, Set<string>>()
}
const joinedMap: Map<string, Set<string>> = globalStore.joinedMap!

if (!globalStore.assignmentsMap) {
    globalStore.assignmentsMap = new Map<string, SessionAssignmentState>()
}
const assignmentsMap: Map<string, SessionAssignmentState> = globalStore.assignmentsMap!

if (!globalStore.devicesMap) {
    globalStore.devicesMap = new Map<string, Record<string, DeviceClass>>()
}
const devicesMap: Map<string, Record<string, DeviceClass>> = globalStore.devicesMap!

if (!globalStore.sessionOriginsMap) {
    globalStore.sessionOriginsMap = new Map<string, string>()
}
const sessionOriginsMap: Map<string, string> = globalStore.sessionOriginsMap!

if (!globalStore.instructorActivityMap) {
    globalStore.instructorActivityMap = new Map<string, number>()
}
const instructorActivityMap: Map<string, number> = globalStore.instructorActivityMap!

if (!globalStore.autoPublicationsMap) {
    globalStore.autoPublicationsMap = new Map<string, AutoPublicationState>()
}
const autoPublicationsMap: Map<string, AutoPublicationState> = globalStore.autoPublicationsMap!

if (!globalStore.autoPublishHolds) {
    globalStore.autoPublishHolds = []
}
const autoPublishHolds: AutoPublishHold[] = globalStore.autoPublishHolds!

if (!globalStore.autoPublishInFlight) {
    globalStore.autoPublishInFlight = new Map<string, Promise<AutoPublishOutcome | null>>()
}
const autoPublishInFlight: Map<string, Promise<AutoPublishOutcome | null>> = globalStore.autoPublishInFlight!

if (!globalStore.withdrawnSummariesMap) {
    globalStore.withdrawnSummariesMap = new Map<string, Map<string, string[]>>()
}
const withdrawnSummariesMap: Map<string, Map<string, string[]>> = globalStore.withdrawnSummariesMap!
// a device rarely has more than one summary to take back (its run, a repeat,
// a test run); the ids are bounded like every client-keyed list
const MAX_WITHDRAWN_IDS_PER_CLIENT = 8
// a push that a dashboard does not read piles up in the process; past this
// the connection is closed and the page falls back to its poll
const MAX_SOCKET_BACKLOG_BYTES = 4 * 1024 * 1024

// A dashboard connection is a raw socket of the upgrade handler (net.Socket:
// end() and destroy(), no close()). Until v0.35.1 close() was called here; it
// threw inside a try, and the connection of a purged session stayed open
// (review of 2026-12, finding 12). gently: what was written is still sent.
function closeDashboardSocket(socket: unknown, gently: boolean) {
    const handle = socket as { end?: () => void; destroy?: () => void; close?: () => void }
    try {
        if (gently && typeof handle.end === "function") handle.end()
        else if (typeof handle.destroy === "function") handle.destroy()
        else if (typeof handle.end === "function") handle.end()
        else if (typeof handle.close === "function") handle.close()
    } catch {
        // already gone
    }
}

function isSummaryIdentifier(value: unknown): value is string {
    return typeof value === "string" && value.length > 0 && value.length <= 100
}

if (!globalStore.runTimesMap) {
    globalStore.runTimesMap = new Map<string, Map<string, RunTimes>>()
}
const runTimesMap: Map<string, Map<string, RunTimes>> = globalStore.runTimesMap!

function noteRunTime(sessionCode: string, clientId: string, field: keyof RunTimes) {
    let times = runTimesMap.get(sessionCode)
    if (!times) {
        times = new Map()
        runTimesMap.set(sessionCode, times)
    }
    const entry = times.get(clientId)
    if (entry) entry[field] = Date.now()
    else times.set(clientId, { [field]: Date.now() })
}

// At most one aggregateUpdate per second and session goes to the dashboard
// sockets (v0.25, decision 22): at 1000 participants one update carries about
// 68 KB to every open dashboard, and a wave of summaries at the end of a task
// would send one per summary. The first change after a quiet second goes out
// at once; changes inside the second are folded into one push at its end,
// computed then, so the last state always arrives. Only dashboards listen on
// the socket: students poll over HTTP and wait for nothing here.
type DashboardPushState = { lastPushAtMs: number; timer: ReturnType<typeof setTimeout> | null }
const DASHBOARD_PUSH_INTERVAL_MS = 1000
if (!globalStore.dashboardPushMap) {
    globalStore.dashboardPushMap = new Map<string, DashboardPushState>()
}
const dashboardPushMap: Map<string, DashboardPushState> = globalStore.dashboardPushMap!

// Process-boot identity for /api/health; derived from process.uptime() so it
// reflects the real boot instant, not the first request
if (!globalStore.serverBootId) {
    globalStore.serverBootId = crypto.randomUUID()
    globalStore.serverBootAtIso = new Date(Date.now() - process.uptime() * 1000).toISOString()
}

// Rehydrate a pre-restart snapshot into the maps above exactly once per
// process (guarded on globalThis), then every mutation below schedules a
// debounced snapshot write via scheduleStateSnapshot(). usageMap (anonymous
// per-session usage counters, usageStats.ts) rides in the same snapshot;
// initUsageStats() then re-marks the rehydrated records for a DB upsert.
initStatePersistence({ sessionsMap, summariesMap, repeatSummariesMap, instructorTokensMap, startedMap, joinedMap, assignmentsMap, devicesMap, testLaneClientsMap, usageMap, autoPublicationsMap, autoPublishHolds, withdrawnSummariesMap })
// before the first usage write: the usage row carries the class result of
// the session (sessionClassResult below)
setUsageResultSource(sessionClassResult)
initUsageStats()

// Max limit per session to prevent infinite memory leak on runaway bots
const MAX_CLIENTS_PER_SESSION = 1000

// Late summaries are accepted for a short window after "end": slow phones and
// the client retry queue often deliver seconds after the instructor clicks End
const POST_END_GRACE_MS = 10 * 60 * 1000

// Outcome of serverStore.ingestSummary. "outdatedApp" gets its own ack code
// (the phone can fix it with a reload); every other refusal keeps the one
// "rejected by session state" ack the clients already stop on.
export type SummaryIngestResult =
    | { ok: true }
    // "withdrawn" (v0.36.0): the device took this summary back; the ack
    // keeps the one refusal code and names the reason beside it
    | { ok: false; reason: "rejected" | "outdatedApp" | "withdrawn" }
const SUMMARY_ACCEPTED: SummaryIngestResult = { ok: true }
const SUMMARY_REJECTED: SummaryIngestResult = { ok: false, reason: "rejected" }
const SUMMARY_REJECTED_WITHDRAWN: SummaryIngestResult = { ok: false, reason: "withdrawn" }
const SUMMARY_REJECTED_OUTDATED_APP: SummaryIngestResult = { ok: false, reason: "outdatedApp" }

// Session lifetimes (ended 12 h, never-started 36 h, abandoned running 24 h)
// live in sessionLifetimes.ts, which the dashboard shares to show the
// deadline (LEC-2)
// Global cap on resident sessions. It bounds the number of sessions, not
// their size: the stored data is bounded by the measured snapshot size
// (SNAPSHOT_SOFT/HARD_LIMIT_CHARS in statePersistence.ts, which also gives
// the arithmetic). At the cap a new session evicts the oldest never-started
// session nobody joined (reserveCreation; since v0.25 the creating origin's
// own first) instead of being refused.
const MAX_CONCURRENT_SESSIONS = 500
// Per-origin brake (SEC-1): never-started sessions one origin (an IPv4
// address or an IPv6 /56, salted hash) may hold at once. Generous because a
// whole campus can share one NAT address: 50 lecturers preparing a session
// at the same time from one university is far beyond what the usage
// statistics show. A started, ended or expired session no longer counts.
// One origin alone can therefore hold at most a tenth of the cap.
const MAX_OPEN_SESSIONS_PER_ORIGIN = 50
// A session whose lecturer sent a request with its instructor token this
// recently counts as in use and is not evicted at the cap. The dashboard
// polls every 7 s; a browser throttles a background tab's timers to about
// one a minute, so 10 minutes keep an open dashboard protected.
const INSTRUCTOR_ACTIVITY_WINDOW_MS = 10 * 60 * 1000
// Coarse stale-session sweep cadence on hot read paths
const SWEEP_INTERVAL_MS = 60 * 1000

let lastSweepAtMs = 0

function isSessionExpired(session: SessionMeta, nowMs: number): boolean {
    return isSessionPastLifetime(session, nowMs)
}

type RestrictableAggregates = {
    meta: SessionMeta
    startedCount: number
    joinedCount: number
    testSummaryCount: number
    participantCount: number
    excludedCount: number
    afterRevealCount?: number
    taskVersionAccepted?: boolean
}

// What a dashboard WITHOUT the instructor token may see: session state and
// counters only. Class results — above all the per-participant values inside
// distribution and paired — travel only to token holders, and so does the
// completion link (the meta says only whether one exists). Students get their
// own binned, reveal-gated view via /api/session?intent=classResults.
export function toRestrictedAggregates(aggregates: RestrictableAggregates) {
    return {
        meta: toPublicSessionMeta(aggregates.meta),
        startedCount: aggregates.startedCount,
        joinedCount: aggregates.joinedCount,
        testSummaryCount: aggregates.testSummaryCount,
        participantCount: aggregates.participantCount,
        excludedCount: aggregates.excludedCount,
        afterRevealCount: aggregates.afterRevealCount ?? 0,
        // v0.24.0 (REL-M1): the read-only dashboard shows the warning too
        taskVersionAccepted: aggregates.taskVersionAccepted ?? true,
        aggregate: null,
        distribution: null,
        presenter: null,
        paired: null,
        // the groups of a between-subjects session would tell a student
        // that versions exist
        groups: null,
        assignmentCounts: null,
        devices: null,
        demographics: null,
        diagnostics: null,
        materialLanguages: null,
        restricted: true as const
    }
}

// The comparison of the versions of a between-subjects session (v0.14.0):
// every assigned device with whether it started, and the received summaries
// with their assignment and quality. Fresh on every read, like the
// counters: assignments and starts change without a new summary. Null for
// a task without a condition factor.
// With a device class (v0.15.0) the comparison covers only the devices the
// server recorded with that class and the summaries stamped with it.
function buildSessionGroups(meta: SessionMeta, summaries: SummaryEvent[], deviceClass?: DeviceClass): GroupComparisonData | null {
    // the design frozen at the first assignment, else the task's current one
    const design = assignmentsMap.get(meta.sessionCode)?.design ?? getAssignmentDesign(getTaskDefinition(meta.taskName), meta.config)
    if (!design?.condition) return null
    const started = startedMap.get(meta.sessionCode)
    const devices = deviceClass ? devicesMap.get(meta.sessionCode) : undefined
    const assigned = Object.entries(assignmentsMap.get(meta.sessionCode)?.byClient ?? {})
        .filter(([clientId]) => !deviceClass || devices?.[clientId] === deviceClass)
        // the test lane's devices are no group members (v0.17.11, as in the counts)
        .filter(([clientId]) => !isTestLaneOnly(meta.sessionCode, clientId))
        .map(([clientId, assignment]) => ({ assignment, started: started?.has(clientId) ?? false }))
    const rows = summaries
        .filter((event) => !deviceClass || deviceClassOf(event) === deviceClass)
        .map((event) => ({ summary: event.summary as Record<string, unknown>, assignment: event.assignment ?? null, excluded: isQualityExcluded(event) || isAfterRevealRow(meta, event) }))
    return buildGroupComparison(meta.taskName, rows, assigned)
}

// The central result of a session's class for its usage row
// (tasks/expectedDirection.ts), read from the numbers the dashboard shows:
// the runs that count, the presenter built from them and the comparison of
// the versions. classResult: the numbers, kept only from ten persons;
// direction: for an experimental session whether the result lies in the
// direction its task expects (null without a rule or a value to judge).
// Called by usageStats right before it writes the session's row, never on a
// request path. undefined: nothing to say (a rehearsal, or no run that
// counts, as right after a reset).
function sessionClassResult(sessionCode: string): { direction: DirectionOutcome | null; classResult: StoredClassResult | null } | undefined {
    const meta = sessionsMap.get(sessionCode)
    if (!meta || meta.isTest) return undefined
    const events = Array.from(summariesMap.get(sessionCode)?.values() ?? [])
    const onTime = events.filter((event) => !isAfterRevealRow(meta, event))
    const scored = onTime.filter((event) => countsInClassResult(meta.taskName, event))
    if (scored.length === 0) return undefined
    const summaries = scored.map((event) => event.summary as Record<string, unknown>)
    // built at most once: the rules and the values per condition read the same
    let presenterData: InstructorPresenterData | undefined
    const presenter = () => (presenterData === undefined ? (presenterData = buildInstructorPresenterData(meta.taskName, summaries, meta.config, onTime.filter((event) => isQualityExcluded(event)).map((event) => event.summary))) : presenterData)
    let groupData: GroupComparisonData | null | undefined
    const groups = () => (groupData === undefined ? (groupData = buildSessionGroups(meta, events)) : groupData)
    const outcome = classOutcome(meta.taskName, { config: meta.config, summaries, presenter, groups })
    // a session created before v0.34.0 keeps what it was created under: the
    // central result from ten persons, the outcome word of every run
    if (usageMap.get(sessionCode)?.classValues !== true) {
        return { direction: meta.experimental === true ? outcome.direction : null, classResult: storedClassResult(outcome.parts, { minPersons: LEGACY_STORED_RESULT_MIN_PERSONS }) }
    }
    // v0.34.0 (privacy policy section 3): from five persons the class values
    // with the settings and the values per condition; the outcome word of an
    // experimental session from ten received runs
    const definition = getTaskDefinition(meta.taskName)
    const settings = definition ? publicationSettingsFor(definition, storedSessionConfig(meta.taskName, meta.config)) : null
    return {
        direction: meta.experimental === true && events.length >= DIRECTION_MIN_PERSONS ? outcome.direction : null,
        classResult: storedClassResult(outcome.parts, { conditions: conditionValues(presenter(), groups()), settings })
    }
}

// aggregate, distribution, presenter and paired contrast of the given
// quality-filtered summaries, as the dashboard shows them. excluded: the
// rows the quality rule left out, for the presenter's counts of a task
// that names its reasons (v0.16.1); with no scored row such a task still
// gets its own text instead of the waiting screen
function buildScoredResults(meta: SessionMeta, scored: SummaryEvent[], excluded: SummaryEvent[] = []): ScoredResults {
    const excludedSummaries = excluded.map((event) => event.summary)
    if (scored.length === 0) {
        return { aggregate: null, distribution: null, presenter: buildInstructorPresenterData(meta.taskName, [], meta.config, excludedSummaries), paired: null }
    }
    const summaries = scored.map((event) => event.summary)
    const { aggregate, distribution } = aggregateTaskSummaries(meta.taskName, summaries, meta.config)
    return {
        aggregate,
        distribution,
        presenter: buildInstructorPresenterData(meta.taskName, summaries, meta.config, excludedSummaries),
        paired: buildPairedContrast(meta.taskName, summaries, meta.config)
    }
}

// a row of a task whose reveal closes the data collection that arrived
// after the reveal (the stamp of ingestSummary): outside every class result.
// v0.25.0: the rule itself lives in classResultRows.ts, which the class CSV's
// in_class_result column reads too
function isAfterRevealRow(meta: SessionMeta, event: SummaryEvent): boolean {
    return isAfterRevealRowOf(meta.taskName, event)
}

// v0.17.11: an incoming summary stamped afterReveal against a stored one of
// the same device and run that arrived before the reveal. Both stamps come
// from the same rule of ingestSummary (a reset empties the maps, so a stored
// row always belongs to the current run)
function arrivedLateOverOnTime(stored: SummaryEvent, incoming: SummaryEvent): boolean {
    return incoming.afterReveal === true && stored.afterReveal !== true
}

// v0.17.11: a device whose only summary of the run is a test summary (the
// rehearsal lane: the instructor's dry run, an isTest seed through the API).
// It may have sent joined/started pings without the test flag (an API seed,
// or the join link opened before the test link), but it is neither a
// student who has not finished nor a group member; a device that also has a
// real or a repeated summary counts as before. Read from the lane's device
// ids, which survive a restart and the lane's ring (testLaneClientsMap)
function isTestLaneOnly(sessionCode: string, clientId: string): boolean {
    return (testLaneClientsMap.get(sessionCode)?.has(clientId) ?? false)
        && !(summariesMap.get(sessionCode)?.has(clientId) ?? false)
        && !(repeatSummariesMap.get(sessionCode)?.has(clientId) ?? false)
}

// the joined or started devices of a session without the test lane's
function countOutsideTestLane(sessionCode: string, clientIds: Set<string> | undefined): number {
    if (!clientIds) return 0
    const testLane = testLaneClientsMap.get(sessionCode)
    if (!testLane || testLane.size === 0) return clientIds.size
    let count = 0
    for (const clientId of clientIds) if (!isTestLaneOnly(sessionCode, clientId)) count++
    return count
}

function deviceClassOf(event: SummaryEvent): DeviceClass {
    return isDeviceClass(event.deviceClass) ? event.deviceClass : "unknown"
}

function countDeviceClasses(events: SummaryEvent[]): Record<DeviceClass, number> {
    const counts: Record<DeviceClass, number> = { laptop: 0, phone: 0, tablet: 0, unknown: 0 }
    for (const event of events) counts[deviceClassOf(event)]++
    return counts
}

function buildDeviceGroup(meta: SessionMeta, scored: SummaryEvent[], deviceClass: DeviceClass, excluded: SummaryEvent[] = []): DeviceGroupSnapshot {
    const rows = scored.filter((event) => deviceClassOf(event) === deviceClass)
    const results = buildScoredResults(meta, rows, excluded.filter((event) => deviceClassOf(event) === deviceClass))
    // v0.18.0 (Lane Q1, Q2): the task panel's data and the scatters belong
    // to the combined view only
    return { count: rows.length, ...results, presenter: withoutCombinedOnlyParts(results.presenter) }
}

// The balanced factors of a design without a condition (v0.16.1): how often
// the server handed out each level, and how many blocks are complete, for
// the dashboard's design area. Fresh on every read like the groups;
// instructor-only (the restricted view carries none). Null for a design
// with a condition (its groups show their own counts) or none at all.
function buildAssignmentCounts(meta: SessionMeta): AssignmentCounts | null {
    const state = assignmentsMap.get(meta.sessionCode)
    const design = state?.design ?? getAssignmentDesign(getTaskDefinition(meta.taskName), meta.config)
    if (!design || design.condition || !design.counterbalance?.length) return null
    return countAssignmentBlocks(design, state ?? createAssignmentState(design))
}

function withDeviceGroups(meta: SessionMeta, summaries: SummaryEvent[], devices: DeviceSplitSnapshot | null): DeviceSplitResults | null {
    if (!devices) return null
    return {
        counts: devices.counts,
        allCounts: devices.allCounts,
        laptop: { ...devices.laptop, groups: buildSessionGroups(meta, summaries, "laptop") },
        phone: { ...devices.phone, groups: buildSessionGroups(meta, summaries, "phone") }
    }
}

// The device class of a participation (v0.15.0): the first class a device
// reports for the run is kept (the joined ping, the started ping, or the
// summary itself); a later word of the same device never moves it. Null-
// prototype record: a client id of "__proto__" is an ordinary key.
function recordDeviceClass(sessionCode: string, clientId: string, deviceClass: DeviceClass | undefined) {
    if (!isDeviceClass(deviceClass) || typeof clientId !== "string" || clientId.length === 0) return
    let devices = devicesMap.get(sessionCode)
    if (!devices) {
        devices = Object.create(null) as Record<string, DeviceClass>
        devicesMap.set(sessionCode, devices)
    }
    if (devices[clientId] !== undefined || Object.keys(devices).length >= MAX_CLIENTS_PER_SESSION || isSnapshotOverLimit("hard")) return
    devices[clientId] = deviceClass
}

export const serverStore = {
    // usage: anonymous statistics context resolved in the API route (locale
    // cookie, transient GeoIP country of the creating request) — see usageStats.ts
    // originKey: the creating request's origin (originKey.ts), for the brake
    // in reserveCreation; null or absent = not counted
    // autoPublish (v0.34.0): the option "Publish the class result
    // anonymously" of the Create page was on
    createSession(sessionCode: string, payload: { taskName: string; taskVersion: string; config: any; collectDemographics?: boolean; experimental?: boolean; feedbackUrl?: string; completionUrl?: string; materialLanguage?: string; autoPublish?: boolean; usage?: { locale: string | null; instructorCountry: string | null }; originKey?: string | null }): string {
        if (payload.originKey) sessionOriginsMap.set(sessionCode, payload.originKey)
        else sessionOriginsMap.delete(sessionCode)
        sessionsMap.set(sessionCode, {
            sessionCode,
            taskName: payload.taskName,
            taskVersion: payload.taskVersion,
            config: payload.config,
            createdAtIso: new Date().toISOString(),
            runId: generateRunId(),
            status: "created",
            revealStage: "hidden",
            allowJoin: true,
            collectDemographics: payload.collectDemographics === true,
            experimental: payload.experimental === true,
            feedbackUrl: payload.feedbackUrl,
            completionUrl: payload.completionUrl,
            // v0.25: only a language of the task is stored (absent: each device's own)
            ...(readSessionMaterialLanguage(payload.taskName, payload.materialLanguage) !== undefined ? { materialLanguage: payload.materialLanguage } : {})
        })
        summariesMap.set(sessionCode, new Map())
        runTimesMap.delete(sessionCode)
        // the manage token exists from the start: the lecturer's browser
        // keeps it, so the entry can be taken back after the session is gone
        if (payload.autoPublish === true) autoPublicationsMap.set(sessionCode, { manageToken: crypto.randomUUID(), enabled: true })
        else autoPublicationsMap.delete(sessionCode)

        createUsageRecord(sessionCode, {
            taskName: payload.taskName,
            locale: payload.usage?.locale ?? null,
            instructorCountry: payload.usage?.instructorCountry ?? null,
            practiceTrials: typeof payload.config?.practiceTrials === "number" ? payload.config.practiceTrials : null,
            taskVersion: typeof payload.taskVersion === "string" ? payload.taskVersion : null,
            experimental: payload.experimental === true,
            // every session created from v0.34.0 on (privacy policy section 3)
            classValues: true
        })

        const instructorToken = crypto.randomUUID()
        instructorTokensMap.set(sessionCode, instructorToken)
        scheduleStateSnapshot()
        return instructorToken
    },

    verifyInstructorToken(sessionCode: string, token: unknown): boolean {
        const expected = instructorTokensMap.get(sessionCode)
        return typeof token === "string" && token.length > 0 && token === expected
    },

    // a request carrying the session's instructor token arrived (the
    // instructor route's GET and actions): its dashboard is open
    noteInstructorActivity(sessionCode: string) {
        if (sessionsMap.has(sessionCode)) instructorActivityMap.set(sessionCode, Date.now())
    },

    getSession(sessionCode: string) {
        const s = sessionsMap.get(sessionCode)
        if (!s) return undefined

        // Lazy auto-expiry: ended 12h, never-started 36h, abandoned running 24h
        if (isSessionExpired(s, Date.now())) {
            console.log(`[EXPIRED] Session: ${sessionCode} cleaned up automatically`)
            this.autoPublishAtExpiry(sessionCode)
            this.purgeSession(sessionCode)
            return undefined
        }

        // rehydrated from a snapshot written before run ids existed: assign
        // one on first access so the session behaves like a new one
        if (!s.runId) {
            s.runId = generateRunId()
            scheduleStateSnapshot()
        }

        return s
    },

    updateSessionState(sessionCode: string, updates: Partial<SessionMeta>) {
        const s = sessionsMap.get(sessionCode)
        if (s) {
            const wasCreated = s.status === "created"
            Object.assign(s, updates)
            // v0.24.0 (LEC-1): Start opens the collection afresh, also over
            // a reveal time an earlier version stamped in the waiting room
            if (wasCreated && updates.status === "running") {
                s.revealedAtIso = undefined
            }
            // the first reveal of the run closes the data collection of a
            // task that asks for it (closesAtReveal); hiding again keeps it.
            // A reveal in the waiting room (before Start) closes nothing.
            if (updates.revealStage === "aggregate" && !s.revealedAtIso && s.status !== "created") {
                s.revealedAtIso = new Date().toISOString()
            }
            // usage stats lifecycle mirror: instructor "start"/"end" actions
            // are the only callers that set these status+timestamp pairs
            if (updates.status === "running" && typeof updates.startedAtIso === "string") {
                recordUsageSessionStarted(sessionCode, updates.startedAtIso)
            }
            if (updates.status === "ended" && typeof updates.endedAtIso === "string") {
                recordUsageSessionEnded(sessionCode, updates.endedAtIso)
            }
            scheduleStateSnapshot()
            this.broadcastMetaUpdate(sessionCode)
        }
    },

    // A student began the task with sharing enabled; idempotent per client.
    // Lets the dashboard show "started vs finished" so the instructor can see
    // when most of the class is done.
    markStarted(sessionCode: string, clientId: string, deviceClass?: DeviceClass): boolean {
        const session = sessionsMap.get(sessionCode)
        if (!session || typeof clientId !== "string" || clientId.length === 0) return false
        recordDeviceClass(sessionCode, clientId, deviceClass)

        let started = startedMap.get(sessionCode)
        if (!started) {
            started = new Set()
            startedMap.set(sessionCode, started)
        }
        // full session, or a store past the snapshot's hard limit (REL-5):
        // the ping is answered, the new device is not counted
        if (started.has(clientId) || started.size >= MAX_CLIENTS_PER_SESSION || isSnapshotOverLimit("hard")) return true

        started.add(clientId)
        noteRunTime(sessionCode, clientId, "startedAtMs")
        recordUsageStart(sessionCode)
        scheduleStateSnapshot()
        this.broadcastMetaUpdate(sessionCode)
        return true
    },

    // A student confirmed consent ("joined" ping); idempotent per client. Mirrors
    // markStarted so the dashboard can show joined vs started vs finished.
    // studentCountry (resolved transiently from the request in the API route,
    // never an IP) feeds the anonymous usage statistics; counted only when
    // the clientId is NEW, so ping retries cannot inflate country counts.
    markJoined(sessionCode: string, clientId: string, studentCountry?: string | null, deviceClass?: DeviceClass): boolean {
        const session = sessionsMap.get(sessionCode)
        if (!session || typeof clientId !== "string" || clientId.length === 0) return false
        recordDeviceClass(sessionCode, clientId, deviceClass)

        let joined = joinedMap.get(sessionCode)
        if (!joined) {
            joined = new Set()
            joinedMap.set(sessionCode, joined)
        }
        if (joined.has(clientId) || joined.size >= MAX_CLIENTS_PER_SESSION || isSnapshotOverLimit("hard")) return true

        joined.add(clientId)
        recordUsageJoin(sessionCode, studentCountry ?? null)
        scheduleStateSnapshot()
        this.broadcastMetaUpdate(sessionCode)
        return true
    },

    // flags the anonymous usage row as published; called from the publish route
    // after a successful publish (no-op if the session is already gone)
    markPublished(sessionCode: string) {
        markUsagePublished(sessionCode)
    },

    // --- Automatic anonymous publication (v0.34.0) ---

    // What the lecturer's dashboard may know of the session's automatic
    // entry; null for a session created without the option. Never part of
    // the meta, never sent without the instructor token.
    getAutoPublication(sessionCode: string): AutoPublicationState | null {
        const state = autoPublicationsMap.get(sessionCode)
        return state ? { ...state } : null
    },

    // The lecturer's word against the automatic entry: "Do not publish" in
    // the dashboard, taking the entry back, or publishing the class under
    // the institution's name with the entry's manage token. One way: the
    // option does not come back on for this session.
    closeAutoPublication(sessionCode: string) {
        const state = autoPublicationsMap.get(sessionCode)
        if (!state || (!state.enabled && state.outcome === undefined)) return
        state.enabled = false
        delete state.outcome
        delete state.publicationId
        scheduleStateSnapshot()
        this.broadcastMetaUpdate(sessionCode)
    },

    // The decision for a session's automatic entry, from the numbers the
    // dashboard shows: nothing to do (null), an outcome without an entry, or
    // the entry to write. A held-back entry is noted for the evening report
    // here. Reads only; called at the end of a session and before an expired
    // one is purged.
    prepareAutoPublish(sessionCode: string): { input: AutoPublishInput } | { outcome: Exclude<AutoPublishOutcome, "published" | "unavailable">; rule?: AutoPublishHoldRule } | null {
        const state = autoPublicationsMap.get(sessionCode)
        const meta = sessionsMap.get(sessionCode)
        if (!state || !state.enabled || !meta) return null
        // only what a lecturer could publish by hand (publishEligibility.ts)
        if (publishBlock(meta)) return { outcome: "not_listed" }
        // the read below must not start a sweep: this runs inside one
        lastSweepAtMs = Date.now()
        const aggregates = this.getAggregates(sessionCode)
        if (!aggregates || !aggregates.aggregate || !aggregates.distribution) return { outcome: "too_few" }
        const evaluable = publishableParticipantCount(aggregates)
        if (evaluable < MIN_PUBLISH_PARTICIPANTS) return { outcome: "too_few" }

        // the evaluable results with the times the server saw
        const times = runTimesMap.get(sessionCode)
        const rows: SerialRunRow[] = Array.from(summariesMap.get(sessionCode)?.values() ?? [])
            .filter((event) => !isAfterRevealRow(meta, event) && countsInClassResult(meta.taskName, event))
            .map((event) => ({
                userAgent: typeof event.meta?.userAgent === "string" ? event.meta.userAgent : "",
                viewportWidth: Number(event.meta?.viewportWidth) || 0,
                viewportHeight: Number(event.meta?.viewportHeight) || 0,
                startedAtMs: times?.get(event.clientId)?.startedAtMs ?? null,
                arrivedAtMs: times?.get(event.clientId)?.arrivedAtMs ?? null
            }))
        const rule = autoPublishHold({ submissions: aggregates.participantCount, excluded: aggregates.excludedCount, evaluable, rows })
        if (rule) return { outcome: "held", rule }

        const usage = usageMap.get(sessionCode)
        return {
            input: {
                manageToken: state.manageToken,
                taskName: meta.taskName,
                taskVersion: meta.taskVersion,
                country: autoPublishCountry(usage?.instructorCountry, usage?.studentCountries),
                participantCount: evaluable,
                headlineLabel: aggregates.distribution.label ?? null,
                distributionValues: aggregates.distribution.values ?? [],
                presenter: aggregates.presenter,
                config: meta.config
            }
        }
    },

    // one held-back entry for the evening report: when and which rule
    noteAutoPublishHold(sessionCode: string, rule: AutoPublishHoldRule) {
        const nowMs = Date.now()
        while (autoPublishHolds.length > 0 && nowMs - new Date(autoPublishHolds[0].atIso).getTime() > AUTO_PUBLISH_HOLD_KEEP_MS) autoPublishHolds.shift()
        autoPublishHolds.push({ atIso: new Date(nowMs).toISOString(), rule })
        console.log(`[AUTO_PUBLISH_HELD] Session: ${sessionCode} | rule: ${rule}`)
    },

    // the held-back entries, for the evening report (a copy)
    getAutoPublishHolds(): AutoPublishHold[] {
        return autoPublishHolds.map((hold) => ({ ...hold }))
    },

    // The lecturer ended the session: the automatic entry is written now, and
    // the answer tells the dashboard what became of it. null: the session
    // has no automatic entry to decide (created without the option, switched
    // off, or the entry already stands).
    async autoPublishAtEnd(sessionCode: string): Promise<AutoPublishOutcome | null> {
        // one decision at a time per session (review of 2026-12, finding
        // 05): a second End that arrives while the entry is on its way to
        // the database waits for it and reports what became of it, instead
        // of writing the entry a second time
        const running = autoPublishInFlight.get(sessionCode)
        if (running) {
            await running.catch(() => undefined)
            return autoPublicationsMap.get(sessionCode)?.outcome ?? null
        }
        const decision = this.decideAutoPublishAtEnd(sessionCode)
        autoPublishInFlight.set(sessionCode, decision)
        try {
            return await decision
        } finally {
            if (autoPublishInFlight.get(sessionCode) === decision) autoPublishInFlight.delete(sessionCode)
        }
    },

    async decideAutoPublishAtEnd(sessionCode: string): Promise<AutoPublishOutcome | null> {
        const before = autoPublicationsMap.get(sessionCode)
        if (!before || !before.enabled) return null
        // the entry of an earlier end stands until the lecturer changes it;
        // a new run after a reset replaces it at its own end
        const decision = this.prepareAutoPublish(sessionCode)
        if (!decision) return null
        if ("outcome" in decision) {
            // a held-back entry counts once per session and run
            if (decision.outcome === "held" && decision.rule && before.outcome !== "held") this.noteAutoPublishHold(sessionCode, decision.rule)
            if (before.outcome !== "published") before.outcome = decision.outcome
            scheduleStateSnapshot()
            this.broadcastMetaUpdate(sessionCode)
            return before.outcome ?? null
        }
        const result = await (globalStore.autoPublisher ?? publishAutoSession)(decision.input)
        // the session may have been purged while the database answered
        const state = autoPublicationsMap.get(sessionCode)
        if (!state || state.manageToken !== decision.input.manageToken) return result.ok ? "published" : null
        // The lecturer's word arrived while the database answered: "Do not
        // publish", an entry taken back, or their own Publish under the
        // entry's token (review of 2026-12, finding 06; until v0.35.1 the
        // answer of the database overwrote it, and the dashboard read
        // "published" beside a switched-off option). Their word stands: the
        // entry written a moment ago is taken back, unless the lecturer has
        // named it since (retractAutoPublication touches automatic rows only)
        if (!state.enabled) {
            if (result.ok) {
                const takenBack = await (globalStore.autoRetractor ?? retractAutoPublication)(decision.input.manageToken)
                console.log(`[AUTO_PUBLISH_CLOSED_MEANWHILE] Session: ${sessionCode} | ${takenBack ? "entry taken back" : "no automatic entry left to take back"}`)
            }
            return null
        }
        if (result.ok) {
            state.outcome = "published"
            state.publicationId = result.id
            markUsagePublished(sessionCode)
            console.log(`[AUTO_PUBLISHED] Session: ${sessionCode} -> ${result.id} (${result.updated ? "updated" : "created"})`)
        } else if (result.code === "retracted") {
            // the lecturer took the entry back or named the institution on it
            state.enabled = false
            delete state.outcome
            delete state.publicationId
        } else if (result.code === "too_few_participants") {
            state.outcome = "too_few"
        } else {
            state.outcome = "unavailable"
            console.log(`[AUTO_PUBLISH_FAILED] Session: ${sessionCode} | ${result.code}`)
        }
        scheduleStateSnapshot()
        this.broadcastMetaUpdate(sessionCode)
        return state.outcome ?? null
    },

    // The session is about to be purged because its lifetime is over: write
    // the automatic entry unless one stands. Nobody waits for the answer;
    // the purge that follows drops the session, so everything the entry
    // needs is read before this returns.
    autoPublishAtExpiry(sessionCode: string) {
        const state = autoPublicationsMap.get(sessionCode)
        if (!state || !state.enabled || state.outcome === "published") return
        // What the dashboard said at the end stands (owner decision of
        // 2026-12-12 on the review's finding 04; the guide: "when you end the
        // session, or when the session expires without being ended"). Until
        // v0.35.1 an ended run was decided again here, so a class reported as
        // too small could appear after all when a tenth result arrived in
        // the ten minutes after the end, without the lecturer seeing it. A
        // run that was ended and got its answer is left alone; a database
        // failure at the end is such an answer too (the dashboard says "not
        // published automatically"), the lecturer can publish by hand.
        if (state.outcome !== undefined && sessionsMap.get(sessionCode)?.status === "ended") return
        let decision: ReturnType<typeof this.prepareAutoPublish>
        try {
            decision = this.prepareAutoPublish(sessionCode)
        } catch (err) {
            // an expired session must still be purged
            console.error("[AUTO_PUBLISH_ERROR]", err instanceof Error ? err.message.slice(0, 200) : String(err))
            return
        }
        if (!decision) return
        if ("outcome" in decision) {
            if (decision.outcome === "held" && decision.rule && state.outcome !== "held") this.noteAutoPublishHold(sessionCode, decision.rule)
            return
        }
        const usageId = usageMap.get(sessionCode)?.usageId
        void (globalStore.autoPublisher ?? publishAutoSession)(decision.input)
            .then((result) => {
                if (result.ok) {
                    console.log(`[AUTO_PUBLISHED] Session: ${sessionCode} at expiry -> ${result.id} (${result.updated ? "updated" : "created"})`)
                    if (usageId) return markUsageRowPublished(usageId)
                } else if (result.code !== "retracted") {
                    console.log(`[AUTO_PUBLISH_FAILED] Session: ${sessionCode} at expiry | ${result.code}`)
                }
            })
            .catch((err) => console.error("[AUTO_PUBLISH_ERROR]", err instanceof Error ? err.message.slice(0, 200) : String(err)))
    },

    resetSession(sessionCode: string) {
        const s = sessionsMap.get(sessionCode)
        if (s) {
            summariesMap.set(sessionCode, new Map())
            repeatSummariesMap.delete(sessionCode)
            testSummariesMap.delete(sessionCode)
            testLaneClientsMap.delete(sessionCode)
            startedMap.delete(sessionCode)
            joinedMap.delete(sessionCode)
            // a new run assigns afresh and records the devices afresh
            assignmentsMap.delete(sessionCode)
            devicesMap.delete(sessionCode)
            runTimesMap.delete(sessionCode)
            // the summaries taken back belong to the run that ends here; a
            // summary of that run is refused by its run id from now on
            withdrawnSummariesMap.delete(sessionCode)
            // v0.34.0: a new run decides its automatic entry afresh; an
            // entry that stands stays until this run ends
            const autoPublication = autoPublicationsMap.get(sessionCode)
            if (autoPublication && autoPublication.outcome !== "published") delete autoPublication.outcome
            aggregateCacheMap.delete(sessionCode) // Clear cache
            // new run: phones notice the changed id on their next sync, drop
            // their old result and return to the waiting room; summaries that
            // still carry the old id are rejected (summary route)
            s.runId = generateRunId()
            s.status = "created"
            s.revealStage = "hidden"
            s.revealedAtIso = undefined
            s.startedAtIso = undefined
            s.endedAtIso = undefined
            console.log(`[SESSION_STATE_CHANGE] Session: ${sessionCode} reset`)
            scheduleStateSnapshot()
            this.broadcastMetaUpdate(sessionCode)
        }
    },

    purgeSession(sessionCode: string) {
        // finalize the anonymous usage row first (aggregate is kept in Postgres,
        // only the in-memory record is dropped after a final upsert attempt)
        finalizeUsage(sessionCode)
        sessionsMap.delete(sessionCode)
        summariesMap.delete(sessionCode)
        repeatSummariesMap.delete(sessionCode)
        testSummariesMap.delete(sessionCode)
        testLaneClientsMap.delete(sessionCode)
        startedMap.delete(sessionCode)
        joinedMap.delete(sessionCode)
        assignmentsMap.delete(sessionCode)
        devicesMap.delete(sessionCode)
        runTimesMap.delete(sessionCode)
        autoPublicationsMap.delete(sessionCode)
        autoPublishInFlight.delete(sessionCode)
        withdrawnSummariesMap.delete(sessionCode)
        aggregateCacheMap.delete(sessionCode)
        instructorTokensMap.delete(sessionCode)
        sessionOriginsMap.delete(sessionCode)
        instructorActivityMap.delete(sessionCode)
        // a pending throttled push must not outlive the session
        const pendingPush = dashboardPushMap.get(sessionCode)
        if (pendingPush?.timer) clearTimeout(pendingPush.timer)
        dashboardPushMap.delete(sessionCode)
        console.log(`[SESSION_PURGED] Session: ${sessionCode} removed from memory`)
        scheduleStateSnapshot()

        // Push a final terminal state to any lingering dashboards, then cut sockets
        this.pushAggregateUpdate(sessionCode, null)

        const sessionSockets = socketsMap.get(sessionCode)
        if (sessionSockets) {
            sessionSockets.forEach(entry => closeDashboardSocket(entry.socket, true))
            socketsMap.delete(sessionCode)
        }
    },

    // Throttled to one push per DASHBOARD_PUSH_INTERVAL_MS and session
    // (see dashboardPushMap): at once after a quiet interval, otherwise one
    // trailing push at the end of the interval with the state of then.
    // Without a dashboard socket nothing is computed or scheduled; a new
    // subscription calls this itself. The terminal null push of purgeSession
    // is never throttled.
    broadcastMetaUpdate(sessionCode: string) {
        if ((socketsMap.get(sessionCode)?.size ?? 0) === 0) return
        let state = dashboardPushMap.get(sessionCode)
        if (!state) {
            state = { lastPushAtMs: -Infinity, timer: null }
            dashboardPushMap.set(sessionCode, state)
        }
        // a trailing push is already due: it will carry this change too
        if (state.timer) return
        const waitMs = state.lastPushAtMs + DASHBOARD_PUSH_INTERVAL_MS - Date.now()
        if (waitMs <= 0) {
            this.flushDashboardPush(sessionCode)
            return
        }
        const timer = setTimeout(() => this.flushDashboardPush(sessionCode), waitMs)
        // never keeps the process alive (tests, shutdown)
        if (typeof timer === "object" && typeof timer.unref === "function") timer.unref()
        state.timer = timer
    },

    flushDashboardPush(sessionCode: string) {
        const state = dashboardPushMap.get(sessionCode)
        if (!state) return
        if (state.timer) clearTimeout(state.timer)
        state.timer = null
        state.lastPushAtMs = Date.now()
        if ((socketsMap.get(sessionCode)?.size ?? 0) === 0) return
        const agg = this.getAggregates(sessionCode)
        if (agg) this.pushAggregateUpdate(sessionCode, agg)
    },

    // --- Random assignment (v0.14.0) ---

    // The versions of a device for the session's current run
    // (TaskAssignmentDesign): the stored assignment, or a new one from the
    // session's blocks while the task runs. A null assignment means the task
    // runs the same conditions for everyone. Idempotent per client, so a
    // reload or reconnect keeps the versions; no counter moves (markStarted
    // counts the starts, with sharing on).
    assignParticipant(sessionCode: string, clientId: string, runId?: string): { ok: true; assignment: Assignment | null; runId?: string } | { ok: false; code: "session_not_found" | "session_not_running" | "session_full" | "run_mismatch" } {
        const session = this.getSession(sessionCode)
        // identifiers as the summary ingest bounds them
        if (!session || typeof clientId !== "string" || clientId.length === 0 || clientId.length > 100) {
            return { ok: false, code: "session_not_found" }
        }
        // a phone of the run before a reset: its next sync brings the new run
        if (typeof runId === "string" && session.runId && runId !== session.runId) return { ok: false, code: "run_mismatch" }
        let state = assignmentsMap.get(sessionCode)
        // the design is frozen with the first assignment of the run
        const design = state?.design ?? getAssignmentDesign(getTaskDefinition(session.taskName), session.config)
        if (!design) return { ok: true, assignment: null, runId: session.runId }

        const existing = state?.byClient[clientId]
        if (existing && isValidAssignment(design, existing)) {
            return { ok: true, assignment: existing, runId: session.runId }
        }
        // a new assignment only while the task runs: before the start nothing
        // runs, and the grace window after the end is for results of runs
        // that started
        if (session.status !== "running") return { ok: false, code: "session_not_running" }
        if (!state) {
            state = createAssignmentState(design)
            assignmentsMap.set(sessionCode, state)
        }
        if (Object.keys(state.byClient).length >= MAX_CLIENTS_PER_SESSION) return { ok: false, code: "session_full" }

        const assignment = allocateAssignment(design, state, clientId)
        console.log(`[ASSIGNED] Client: ${clientId.substring(0, 8)} | Session: ${sessionCode}`)
        scheduleStateSnapshot()
        this.broadcastMetaUpdate(sessionCode)
        return { ok: true, assignment, runId: session.runId }
    },

    // the rehearsal test lane: a random draw, neither stored nor taken from
    // the blocks (null for a task without a design)
    drawTestAssignment(sessionCode: string): Assignment | null {
        const session = this.getSession(sessionCode)
        if (!session) return null
        const design = getAssignmentDesign(getTaskDefinition(session.taskName), session.config)
        return design ? drawAssignment(design) : null
    },

    getAssignment(sessionCode: string, clientId: string): Assignment | null {
        return assignmentsMap.get(sessionCode)?.byClient[clientId] ?? null
    },

    // The ingest with the reason of a rejection; the summary route maps an
    // outdated app to its own ack code so that the phone asks for a reload
    ingestSummary(event: SummaryEvent): SummaryIngestResult {
        const { sessionCode, clientId, summaryId, sentAtIso } = event

        // Defence in depth behind the route validation (summaryEvent.ts): a
        // non-string identifier stored here would make every later aggregate
        // read of the session throw, so it must never reach the maps below.
        if (typeof clientId !== "string" || clientId.length === 0 || typeof summaryId !== "string" || typeof sentAtIso !== "string") {
            return SUMMARY_REJECTED
        }

        const sess = sessionsMap.get(sessionCode)
        if (!sess) {
            console.log(`[SUMMARY_REJECTED_UNKNOWN_SESSION] Session: ${sessionCode}`)
            return SUMMARY_REJECTED
        }

        // The device took this very summary back (review of 2026-12, finding
        // 02): a copy that was still on its way, a second tab or a retry
        // must not bring the result into the class again. Refused with the
        // code of a result of an earlier run, so every page stops sending
        // it; sharing again sends the result under a new id.
        if (withdrawnSummariesMap.get(sessionCode)?.get(clientId)?.includes(summaryId)) {
            console.log(`[SUMMARY_REJECTED_WITHDRAWN] Session: ${sessionCode}`)
            return SUMMARY_REJECTED_WITHDRAWN
        }

        if (sess.status === "ended") {
            // Grace window: accept stragglers for 10 min after "end" (slow
            // phones, queued client retries). Beyond it, the plain false keeps
            // the pre-v0.5 rejection ack so old clients stop cleanly.
            const endedAtMs = sess.endedAtIso ? new Date(sess.endedAtIso).getTime() : NaN
            if (!Number.isFinite(endedAtMs) || Date.now() - endedAtMs > POST_END_GRACE_MS) {
                return SUMMARY_REJECTED
            }
        }

        if (sess.taskName !== event.taskName) {
            console.log(`[SUMMARY_REJECTED_TASK_MISMATCH] Session: ${sessionCode}`)
            return SUMMARY_REJECTED
        }

        if (sess.taskVersion !== event.taskVersion) {
            // The page labels the summary with the version it computed in. In
            // a session of the task's current version another label means the
            // page was loaded before an update, and a reload computes the
            // summary again in the session's version. A session of an earlier
            // version (open during the update) refuses the updated app for good.
            if (isSessionTaskVersionAccepted(sess.taskName, sess.taskVersion)) {
                console.log(`[SUMMARY_REJECTED_OUTDATED_APP] Session: ${sessionCode} | Other task version`)
                return SUMMARY_REJECTED_OUTDATED_APP
            }
            console.log(`[SUMMARY_REJECTED_TASK_MISMATCH] Session: ${sessionCode}`)
            return SUMMARY_REJECTED
        }

        // Same version label, old computation: a page of v0.12.3 or earlier
        // labels its summary with the session's version, not its own, so in
        // a session of a newer version it lacks the keys that version added
        // (visual search 2.0: the median RT per number of items on the
        // screen; such a page still computes its slopes per box). It must not
        // enter the session, test lane included; a reload computes the
        // summary again from the trials stored on the phone.
        const missingKeys = missingRequiredSummaryKeys(event.taskName, event.taskVersion, event.summary)
        if (missingKeys.length > 0) {
            console.log(`[SUMMARY_REJECTED_OUTDATED_APP] Session: ${sessionCode} | Missing: ${missingKeys.length} keys`)
            return SUMMARY_REJECTED_OUTDATED_APP
        }

        // Same version label, old paradigm: the shape guards of rebuilt tasks
        // (summaryShapeGuards.ts). A page of v0.12.3 or earlier runs the old
        // runner on the new config and labels its summary with the session's
        // version: in a card sorting 2.0 session it sends a v1 summary with 0
        // errors, which would top the histogram and the ranking, in a letter
        // match 2.0 session a name cost from the cued v1 task. Unlike the
        // missing keys above, a reload cannot help: the trials stored on the
        // phone come from the old task, and the current app computes the old
        // summary from them again. So this is a plain rejection (terminal for
        // the client, like a run-id mismatch), not an outdated app; the test
        // lane included.
        if (!isSummaryShapeAccepted(sess.taskName, sess.taskVersion, event.summary)) {
            console.log(`[SUMMARY_REJECTED_SHAPE] Session: ${sessionCode}`)
            return SUMMARY_REJECTED
        }

        // voluntary demographics: store only sanitized values, and only when the
        // session was created with collection enabled — anything else is dropped
        event.demographics = sess.collectDemographics ? sanitizeDemographics(event.demographics) : undefined

        // the versions the server assigned this device (v0.14.0): the
        // server's record, never the client's word. A device without one (a
        // task without a design, the test lane, a page the server never
        // assigned) carries none
        const assigned = assignmentsMap.get(sessionCode)?.byClient[clientId]
        if (assigned) event.assignment = { ...assigned }
        else delete event.assignment

        // the device class of this participation (v0.15.0): the class the
        // device reported with its first ping of the run; else the one the
        // summary carries (the same detection, only later); else unknown
        const recordedDevice = devicesMap.get(sessionCode)?.[clientId]
        event.deviceClass = recordedDevice ?? (isDeviceClass(event.meta?.deviceClass) ? event.meta.deviceClass : "unknown")

        // after the reveal (v0.16.0): in a task whose reveal closes the data
        // collection, a summary arriving after the session's first reveal is
        // stored and exported but kept out of the class results. The
        // server's arrival, never the client's word
        if (sess.revealedAtIso && getTaskDefinition(sess.taskName)?.closesAtReveal === true) event.afterReveal = true
        else delete event.afterReveal

        // Rehearsal test lane: instructor dry runs flow through the whole real
        // pipeline but land in a separate map — aggregates, counters, k-floors,
        // usage stats, and the CSV never see them. The dashboard only learns
        // "a test run arrived" via testSummaryCount.
        if (event.isTest === true) {
            let testSummaries = testSummariesMap.get(sessionCode)
            if (!testSummaries) {
                testSummaries = new Map()
                testSummariesMap.set(sessionCode, testSummaries)
            }
            // ring semantics, newest wins: at the cap the OLDEST entry is
            // evicted (Map preserves insertion order). The lane is
            // unauthenticated by design, so spam CAN displace an older
            // instructor run — but the instructor's own submission is always
            // accepted, and simulateClass seeds from the newest ARRIVAL, so
            // redoing the dry run right before Simulate always wins.
            testSummaries.delete(clientId)
            if (testSummaries.size >= MAX_TEST_CLIENTS_PER_SESSION) {
                const oldestClientId = testSummaries.keys().next().value
                if (oldestClientId !== undefined) testSummaries.delete(oldestClientId)
            }
            testSummaries.set(clientId, event)
            // the device's id goes to the lane's persisted ids (v0.17.11),
            // capped like every client-keyed map; the test summary itself
            // stays memory-only
            let testLane = testLaneClientsMap.get(sessionCode)
            if (!testLane) {
                testLane = new Set()
                testLaneClientsMap.set(sessionCode, testLane)
            }
            if (!testLane.has(clientId) && testLane.size < MAX_CLIENTS_PER_SESSION) {
                testLane.add(clientId)
                scheduleStateSnapshot()
            }
            console.log(`[TEST_SUMMARY_RECEIVED] Client: ${clientId.substring(0, 8)} | Session: ${sessionCode}`)
            this.broadcastMetaUpdate(sessionCode)
            return SUMMARY_ACCEPTED
        }

        const sessionSummaries = summariesMap.get(sessionCode)!

        if (sessionSummaries.size >= MAX_CLIENTS_PER_SESSION && !sessionSummaries.has(clientId)) {
            console.log(`[SESSION_FULL] Session: ${sessionCode}`)
            return SUMMARY_REJECTED // Session full
        }
        // a store past the snapshot's hard limit (REL-5) takes no new device:
        // the next snapshot must still fit into one string
        if (!sessionSummaries.has(clientId) && isSnapshotOverLimit("hard")) {
            console.log(`[STORE_FULL] Session: ${sessionCode} | snapshot at its hard limit`)
            return SUMMARY_REJECTED
        }

        // Duplicate / stale data handling
        const existingEvent = sessionSummaries.get(clientId)
        if (existingEvent) {
            if (existingEvent.summaryId === summaryId) {
                console.log(`[DUPLICATE_IGNORED] Client: ${clientId.substring(0, 8)} | Session: ${sessionCode}`)
                return SUMMARY_ACCEPTED // accepted, so the client stops retrying
            }
            // a repeated run of a device whose stored run is not a repeat
            // (v0.16.1): the earlier run stays, the repeat is kept apart
            if (isRepeatRun(event) && !isRepeatRun(existingEvent)) {
                return this.keepRepeatApart(event)
            }
            // v0.17.11: after a closing reveal, a summary of this device
            // under a new id (a reload of the result page on an app from
            // before v0.17.11, or another run of a task without the repeat
            // marker) never replaces its run received before the reveal.
            // That run stays in the class result; the late arrival is
            // ignored like a duplicate, not counted as a late row
            if (arrivedLateOverOnTime(existingEvent, event)) {
                console.log(`[LATE_DUPLICATE_IGNORED] Client: ${clientId.substring(0, 8)} | Session: ${sessionCode}`)
                return SUMMARY_ACCEPTED // accepted, so the client stops retrying
            }
            if (new Date(existingEvent.sentAtIso) >= new Date(sentAtIso)) {
                console.log(`[STALE_IGNORED] Client: ${clientId.substring(0, 8)} | Session: ${sessionCode}`)
                return SUMMARY_REJECTED // We have a newer payload already
            }
        }

        // Latest wins for this clientId
        sessionSummaries.set(clientId, event)
        noteRunTime(sessionCode, clientId, "arrivedAtMs")
        // a device whose pings never arrived: the class its summary reports
        // becomes the record (never the "unknown" fallback, which a later
        // ping or summary of the device may still fill in)
        recordDeviceClass(sessionCode, clientId, isDeviceClass(event.meta?.deviceClass) ? event.meta.deviceClass : undefined)
        console.log(`[SUMMARY_RECEIVED] Client: ${clientId.substring(0, 8)} | Session: ${sessionCode}`)
        // anonymous usage: a new clientId is a fresh finisher; excludedDelta
        // tracks the change in quality-excluded status when a payload replaces
        // an earlier one, so excludedCount matches getAggregates without a recount
        const wasExcluded = existingEvent ? (isQualityExcluded(existingEvent) ? 1 : 0) : 0
        recordUsageFinished(sessionCode, !existingEvent, (isQualityExcluded(event) ? 1 : 0) - wasExcluded)
        scheduleStateSnapshot()

        // Invalidate cache so it physically recomputes next time getAggregates is called
        aggregateCacheMap.delete(sessionCode)

        // Push realtime update to any connected instructor WebSockets
        this.broadcastMetaUpdate(sessionCode)

        return SUMMARY_ACCEPTED
    },

    // A repeated run beside the device's stored run (v0.16.1): one per
    // device, the latest wins; the same id again is a duplicate, an older one
    // is stale. Accepted, so the client stops retrying; it never enters the
    // class results, only the counts and the CSV.
    keepRepeatApart(event: SummaryEvent): SummaryIngestResult {
        const { sessionCode, clientId, summaryId, sentAtIso } = event
        let repeats = repeatSummariesMap.get(sessionCode)
        if (!repeats) {
            repeats = new Map()
            repeatSummariesMap.set(sessionCode, repeats)
        }
        const storedRepeat = repeats.get(clientId)
        if (storedRepeat) {
            if (storedRepeat.summaryId === summaryId) {
                console.log(`[DUPLICATE_IGNORED] Client: ${clientId.substring(0, 8)} | Session: ${sessionCode} | repeat`)
                return SUMMARY_ACCEPTED
            }
            // the same rule as for the stored run (v0.17.11): a repeat
            // received before a closing reveal is not replaced by one after it
            if (arrivedLateOverOnTime(storedRepeat, event)) {
                console.log(`[LATE_DUPLICATE_IGNORED] Client: ${clientId.substring(0, 8)} | Session: ${sessionCode} | repeat`)
                return SUMMARY_ACCEPTED
            }
            if (new Date(storedRepeat.sentAtIso) >= new Date(sentAtIso)) {
                console.log(`[STALE_IGNORED] Client: ${clientId.substring(0, 8)} | Session: ${sessionCode} | repeat`)
                return SUMMARY_REJECTED
            }
        }
        repeats.set(clientId, event)
        console.log(`[REPEAT_KEPT_APART] Client: ${clientId.substring(0, 8)} | Session: ${sessionCode}`)
        scheduleStateSnapshot()
        aggregateCacheMap.delete(sessionCode)
        this.broadcastMetaUpdate(sessionCode)
        return SUMMARY_ACCEPTED
    },

    // the repeated runs kept apart (server-side use only: the CSV export)
    getRepeatSummaries(sessionCode: string): SummaryEvent[] {
        const repeats = repeatSummariesMap.get(sessionCode)
        return repeats ? Array.from(repeats.values()) : []
    },

    // The device takes its result back (privacy audit 2026-11): its summary
    // leaves the session and with it every class result, the CSV and the
    // snapshot; a repeat kept apart and a test run of the same device go
    // too. The proof is the device's own clientId: it is drawn on the device
    // and no other device, no dashboard and no export ever shows it. The
    // device stays counted as joined and started (counts without a result),
    // and its assigned version stays taken, so the balance of the versions
    // holds. A publication made before is a stored class result and does not
    // change. True when something was deleted.
    //
    // v0.36.0 (review of 2026-12, finding 02). request.runId: the run the
    // page made the request in; a request of the run before a reset deletes
    // nothing of the new run (a page from before v0.36.0 names no run and is
    // taken at its word, as before). The ids of what is deleted, and the id
    // the page names (request.summaryId, for a summary that has not arrived
    // yet), are remembered for this run: ingestSummary refuses them.
    withdrawSummary(sessionCode: string, clientId: string, request: { runId?: unknown; summaryId?: unknown } = {}): boolean {
        const session = sessionsMap.get(sessionCode)
        if (typeof clientId !== "string" || clientId.length === 0 || clientId.length > 100 || !session) return false
        if (typeof request.runId === "string" && request.runId.length > 0 && session.runId && request.runId !== session.runId) return false
        const sessionSummaries = summariesMap.get(sessionCode)
        const stored = sessionSummaries?.get(clientId)
        const takenBack = [stored?.summaryId, repeatSummariesMap.get(sessionCode)?.get(clientId)?.summaryId, testSummariesMap.get(sessionCode)?.get(clientId)?.summaryId, request.summaryId].filter(isSummaryIdentifier)
        if (takenBack.length > 0) {
            let withdrawn = withdrawnSummariesMap.get(sessionCode)
            if (!withdrawn) {
                withdrawn = new Map<string, string[]>()
                withdrawnSummariesMap.set(sessionCode, withdrawn)
            }
            // bounded like every client-keyed map: at the cap the oldest
            // device's ids go (a Map keeps the order of insertion)
            if (!withdrawn.has(clientId) && withdrawn.size >= MAX_CLIENTS_PER_SESSION) {
                const oldest = withdrawn.keys().next().value
                if (oldest !== undefined) withdrawn.delete(oldest)
            }
            const ids = (withdrawn.get(clientId) ?? []).filter((id) => !takenBack.includes(id)).concat(takenBack)
            withdrawn.set(clientId, ids.slice(-MAX_WITHDRAWN_IDS_PER_CLIENT))
            scheduleStateSnapshot()
        }
        const removedRun = sessionSummaries?.delete(clientId) === true
        const removedRepeat = repeatSummariesMap.get(sessionCode)?.delete(clientId) === true
        const removedTest = testSummariesMap.get(sessionCode)?.delete(clientId) === true
        if (!removedRun && !removedRepeat && !removedTest) return false
        if (stored) {
            recordUsageWithdrawn(sessionCode, isQualityExcluded(stored))
            // v0.36.0 (finding 03): with the last run that counts gone, the
            // class values in the usage record rest on nothing the session
            // still holds. The result source answers "nothing to say" for a
            // session without such a run (that keeps the values of the run
            // before a reset), so the withdrawal says it here.
            if (sessionClassResult(sessionCode) === undefined) clearUsageClassResult(sessionCode)
        }
        // without the device's id: the line says that it happened, not who
        console.log(`[SUMMARY_WITHDRAWN] Session: ${sessionCode}`)
        scheduleStateSnapshot()
        aggregateCacheMap.delete(sessionCode)
        this.broadcastMetaUpdate(sessionCode)
        return true
    },

    // true when the summary was stored (or was a duplicate of a stored one)
    addSummary(event: SummaryEvent): boolean {
        return this.ingestSummary(event).ok
    },

    // Rehearsal: inject a simulated class, seeded from the instructor's own
    // run (test-lane preferred, else the latest real summary) with jittered
    // numeric fields. Permanently marks the session as TEST DATA — publish is
    // refused and the usage-statistics row is withdrawn.
    simulateClass(sessionCode: string, count: number): { ok: true; added: number } | { ok: false; code: "session_not_found" | "no_seed_run" } {
        const session = this.getSession(sessionCode)
        if (!session) return { ok: false, code: "session_not_found" }

        // last ARRIVAL wins, by server-side Map insertion order — sentAtIso is
        // client-supplied, so sorting on it would let a crafted timestamp
        // ("9999-01-01") permanently outrank the instructor's own dry run
        const lastArrived = (map?: Map<string, SummaryEvent>) => {
            if (!map || map.size === 0) return null
            let newest: SummaryEvent | null = null
            for (const event of map.values()) newest = event
            return newest
        }
        const seed = lastArrived(testSummariesMap.get(sessionCode)) ?? lastArrived(summariesMap.get(sessionCode))
        if (!seed) return { ok: false, code: "no_seed_run" }

        // Build the whole cohort BEFORE mutating anything: if a hostile seed
        // ever makes the builder throw, the session must not end up half-marked
        // (isTest is permanent and blocks publishing). Every synthetic student
        // gets versions from the session's blocks, so the groups come out
        // balanced as in a lecture and the summary follows them (frame,
        // version, side); the blocks are advanced on a copy of the state
        // that is kept only once the cohort is built.
        const storedState = assignmentsMap.get(sessionCode)
        const design = storedState?.design ?? getAssignmentDesign(getTaskDefinition(session.taskName), session.config)
        const assignmentState = design
            ? Object.assign(createAssignmentState(design), storedState ? (JSON.parse(JSON.stringify({ byClient: storedState.byClient, blocks: storedState.blocks })) as Pick<SessionAssignmentState, "byClient" | "blocks">) : {})
            : null
        const events: SummaryEvent[] = []
        // the device classes of a lecture hall within every version
        // (v0.21.0, simulatedDeviceClass: about 70 % phones, 25 % laptops,
        // 5 % tablets; before, laptops and phones in turn). Each version's
        // stream continues where the session's last click ended, so two
        // clicks of 25 give a task with two versions 25 students in a row
        // per version (6 or 7 laptops each) and the view by device opens
        const streamKeyOf = (clientId: string) => {
            const level = design?.condition && assignmentState ? assignmentState.byClient[clientId]?.[design.condition.key] ?? "" : ""
            return level ? `${sessionCode}:${level}` : sessionCode
        }
        const deviceTurns = simulatedStreamCounts(summariesMap.get(sessionCode)?.values() ?? [], (event) => streamKeyOf(event.clientId))
        for (let index = 0; index < count; index++) {
            const clientId = crypto.randomUUID()
            const assignment = design && assignmentState ? allocateAssignment(design, assignmentState, clientId) : undefined
            const streamKey = streamKeyOf(clientId)
            const turn = deviceTurns[streamKey] ?? 0
            deviceTurns[streamKey] = turn + 1
            // the builder never copies isTest or demographics from the seed:
            // synthetic students land in the REAL maps so reveal, histogram,
            // presenter, and counters behave exactly as in a lecture
            events.push(buildSimulatedSummaryEvent(seed, { clientId, assignment, deviceClass: simulatedDeviceClass(streamKey, turn) }))
        }

        this.updateSessionState(sessionCode, { isTest: true })
        markUsageTest(sessionCode)
        if (assignmentState) {
            // null-prototype objects again, as the store keeps them
            const kept = createAssignmentState(assignmentState.design)
            Object.assign(kept.byClient, assignmentState.byClient)
            Object.assign(kept.blocks, assignmentState.blocks)
            assignmentsMap.set(sessionCode, kept)
        }

        let joined = joinedMap.get(sessionCode)
        if (!joined) {
            joined = new Set()
            joinedMap.set(sessionCode, joined)
        }
        let started = startedMap.get(sessionCode)
        if (!started) {
            started = new Set()
            startedMap.set(sessionCode, started)
        }

        let added = 0
        for (const event of events) {
            joined.add(event.clientId)
            started.add(event.clientId)
            if (this.addSummary(event)) added++
        }
        scheduleStateSnapshot()
        console.log(`[SESSION_SIMULATED] Session: ${sessionCode} +${added} synthetic students (TEST DATA)`)
        return { ok: true, added }
    },

    // --- WebSocket Realtime Management ---

    // Returns false when the subscription is rejected. Gated like every other
    // client-keyed map (markJoined/markStarted/addSummary): the WS subscribe
    // path is unauthenticated, so without an existence check and a per-session
    // cap a single connection could grow socketsMap without bound (keys are
    // attacker-controlled) and OOM the VM. `authorized` decides whether this
    // socket receives full or restricted aggregates (see pushAggregateUpdate).
    addSocket(sessionCode: string, clientId: string, socket: SocketConnection, authorized = false): boolean {
        if (!sessionsMap.has(sessionCode)) return false
        if (typeof clientId !== "string" || clientId.length === 0 || clientId.length > 200) return false

        let sessionSockets = socketsMap.get(sessionCode)
        if (!sessionSockets) {
            sessionSockets = new Map()
            socketsMap.set(sessionCode, sessionSockets)
        }
        if (sessionSockets.size >= MAX_CLIENTS_PER_SESSION && !sessionSockets.has(clientId)) return false

        sessionSockets.set(clientId, { socket, authorized })
        console.log(`[WS Connected] Session: ${sessionCode} | Client: ${clientId.substring(0, 8)}...`)
        return true
    },

    removeSocket(sessionCode: string, clientId: string) {
        const sessionSockets = socketsMap.get(sessionCode)
        if (sessionSockets) {
            sessionSockets.delete(clientId)
            // drop the empty per-session map so it cannot accumulate
            if (sessionSockets.size === 0) socketsMap.delete(sessionCode)
            console.log(`[WS Disconnected] Session: ${sessionCode} | Client: ${clientId.substring(0, 8)}...`)
        }
    },

    // One aggregateUpdate per dashboard socket: the full payload for sockets
    // that subscribed with the instructor token, the restricted one for all
    // others. null is the terminal "session gone" state for everyone.
    pushAggregateUpdate(sessionCode: string, aggregates: (RestrictableAggregates & Record<string, unknown>) | null) {
        const sessionSockets = socketsMap.get(sessionCode)
        if (!sessionSockets || sessionSockets.size === 0) return

        const serverTimeIso = new Date().toISOString()
        const encode = (payload: unknown) => encodeWebSocketFrame(JSON.stringify({
            type: "aggregateUpdate",
            sessionCode,
            version: "1.0",
            payload,
            serverTimeIso
        }))
        let fullFrame: ReturnType<typeof encodeWebSocketFrame> | null = null
        let restrictedFrame: ReturnType<typeof encodeWebSocketFrame> | null = null

        sessionSockets.forEach((entry, clientId) => {
            try {
                // a dashboard that no longer reads (review of 2026-12,
                // finding 12): its pushes would pile up in this process
                if (typeof entry.socket.writableLength === "number" && entry.socket.writableLength > MAX_SOCKET_BACKLOG_BYTES) {
                    closeDashboardSocket(entry.socket, false)
                    this.removeSocket(sessionCode, clientId)
                    return
                }
                if (aggregates && entry.authorized) {
                    if (!fullFrame) fullFrame = encode(aggregates)
                    entry.socket.write(fullFrame)
                } else {
                    if (!restrictedFrame) restrictedFrame = encode(aggregates ? toRestrictedAggregates(aggregates) : null)
                    entry.socket.write(restrictedFrame)
                }
            } catch (e) {
                // Dead socket, remove it
                this.removeSocket(sessionCode, clientId)
            }
        })
    },

    // --- Session Hygiene / Capacity ---

    // Coarse sweep so stuck sessions free memory even when nobody ever calls
    // getSession for them again; cheap (≤ MAX_CONCURRENT_SESSIONS entries).
    sweepExpiredSessions(): number {
        const nowMs = Date.now()
        let purgedCount = 0
        for (const [code, session] of Array.from(sessionsMap.entries())) {
            if (isSessionExpired(session, nowMs)) {
                console.log(`[EXPIRED] Session: ${code} cleaned up automatically`)
                this.autoPublishAtExpiry(code)
                this.purgeSession(code)
                purgedCount++
            }
        }
        return purgedCount
    },

    // Throttled variant for hot read paths (getAggregates/getSummaries)
    maybeSweepStaleSessions() {
        if (Date.now() - lastSweepAtMs < SWEEP_INTERVAL_MS) return
        lastSweepAtMs = Date.now()
        this.sweepExpiredSessions()
    },

    // Plain yes/no on the global cap, sweeping first. The creation routes use
    // reserveCreation below, which also brakes per origin and evicts.
    hasCapacity(): boolean {
        this.sweepExpiredSessions()
        return sessionsMap.size < MAX_CONCURRENT_SESSIONS
    },

    // The creation-path guard of "create" and "clone" (SEC-1, REL-9, REL-5).
    // Sweeps first so expired sessions never block a slot, then:
    // - a store past the snapshot's soft limit creates nothing ("server_full");
    // - an origin (originKey.ts) that already holds MAX_OPEN_SESSIONS_PER_ORIGIN
    //   never-started sessions is refused ("origin_limit"); a request without
    //   an origin (local development only: in production every request
    //   without the proxy's headers shares one origin) is not braked;
    // - at the global cap a never-started session nobody uses is evicted to
    //   make room: the creating origin's own oldest first, else the oldest of
    //   all; only when there is none: "server_full".
    // The origin is checked before anything is evicted, so a braked origin
    // cannot push other lecturers' sessions out, and a flood evicts its own
    // sessions before anyone else's.
    reserveCreation(originKey: string | null | undefined): "ok" | "origin_limit" | "server_full" {
        this.sweepExpiredSessions()
        if (isSnapshotOverLimit("soft")) {
            console.log("[SESSION_CREATE_REFUSED] snapshot at its soft limit")
            return "server_full"
        }
        if (originKey && this.countOpenSessionsOfOrigin(originKey) >= MAX_OPEN_SESSIONS_PER_ORIGIN) {
            console.log("[SESSION_CREATE_REFUSED] per-origin limit of never-started sessions reached")
            return "origin_limit"
        }
        if (sessionsMap.size >= MAX_CONCURRENT_SESSIONS && !this.evictOldestUnusedSession(originKey)) {
            return "server_full"
        }
        return "ok"
    },

    // the sessions this origin created that are "created" right now (never
    // started, or reset back to "created" by their lecturer)
    countOpenSessionsOfOrigin(originKey: string): number {
        let count = 0
        for (const [code, key] of sessionOriginsMap) {
            if (key === originKey && sessionsMap.get(code)?.status === "created") count++
        }
        return count
    },

    // A session nobody uses yet: never started, nobody joined or started,
    // no summary (test lane included), no dashboard connected and no request
    // with its instructor token in the last 10 minutes (a dashboard that
    // polls without a WebSocket). Of these the oldest of the creating origin
    // goes first, else the oldest of all (insertion order breaks ties);
    // false when there is none.
    evictOldestUnusedSession(originKey?: string | null): boolean {
        const nowMs = Date.now()
        let oldestCode: string | null = null
        let oldestMs = Infinity
        let oldestOwnCode: string | null = null
        let oldestOwnMs = Infinity
        for (const [code, session] of sessionsMap) {
            if (session.status !== "created") continue
            if ((joinedMap.get(code)?.size ?? 0) > 0 || (startedMap.get(code)?.size ?? 0) > 0) continue
            if ((summariesMap.get(code)?.size ?? 0) > 0 || (testSummariesMap.get(code)?.size ?? 0) > 0 || (testLaneClientsMap.get(code)?.size ?? 0) > 0) continue
            if ((socketsMap.get(code)?.size ?? 0) > 0) continue
            const lastActivityMs = instructorActivityMap.get(code)
            if (lastActivityMs !== undefined && nowMs - lastActivityMs < INSTRUCTOR_ACTIVITY_WINDOW_MS) continue
            const createdMs = new Date(session.createdAtIso).getTime()
            const comparable = Number.isFinite(createdMs) ? createdMs : -Infinity
            if (comparable < oldestMs) {
                oldestMs = comparable
                oldestCode = code
            }
            if (originKey && sessionOriginsMap.get(code) === originKey && comparable < oldestOwnMs) {
                oldestOwnMs = comparable
                oldestOwnCode = code
            }
        }
        if (oldestOwnCode !== null) {
            console.log(`[SESSION_EVICTED] Session: ${oldestOwnCode} | never started, nobody joined; evicted at the session cap for a new session of the same origin`)
            this.purgeSession(oldestOwnCode)
            return true
        }
        if (oldestCode === null) {
            console.log("[SESSION_CREATE_REFUSED] session cap reached and no unused session to evict")
            return false
        }
        console.log(`[SESSION_EVICTED] Session: ${oldestCode} | never started, nobody joined; evicted at the session cap`)
        this.purgeSession(oldestCode)
        return true
    },

    getBootInfo() {
        return { bootId: globalStore.serverBootId!, startedAtIso: globalStore.serverBootAtIso! }
    },

    // /api/health. activeSessions and totalSessions are read by deploy.sh's
    // guard and the nightly digest: keep their names and meaning.
    // createdSessions (REL-M1): sessions created and not started yet, e.g. a
    // lecture prepared for later today. outdatedSessions: created or running
    // sessions whose task version the app no longer accepts (every summary
    // of such a session is refused).
    getHealthStats() {
        this.sweepExpiredSessions()
        let activeSessions = 0
        let createdSessions = 0
        let outdatedSessions = 0
        for (const [code, session] of Array.from(sessionsMap.entries())) {
            const hasParticipants = (startedMap.get(code)?.size ?? 0) > 0 || (joinedMap.get(code)?.size ?? 0) > 0
            if (session.status === "running" && hasParticipants) activeSessions++
            if (session.status === "created") createdSessions++
            if ((session.status === "created" || session.status === "running") && !isSessionTaskVersionAccepted(session.taskName, session.taskVersion)) outdatedSessions++
        }
        return { activeSessions, totalSessions: sessionsMap.size, createdSessions, outdatedSessions }
    },

    // --- Data Aggregation ---

    getAggregates(sessionCode: string) {
        this.maybeSweepStaleSessions()

        const meta = sessionsMap.get(sessionCode)
        if (!meta) return null
        // v0.24.0 (REL-M1): fresh on every read, outside the cache: whether
        // the running app still accepts the session's task version
        const taskVersionAccepted = isSessionTaskVersionAccepted(meta.taskName, meta.taskVersion)

        // v0.17.11: a device whose only summary is a test summary (the
        // instructor's dry run, an isTest seed) is the test lane's, not a
        // student who joined or started and has not finished
        const startedCount = countOutsideTestLane(sessionCode, startedMap.get(sessionCode))
        const joinedCount = countOutsideTestLane(sessionCode, joinedMap.get(sessionCode))
        // fresh like the counters above: test summaries live outside the
        // cached aggregate payload and must never invalidate it
        const testSummaryCount = testSummariesMap.get(sessionCode)?.size ?? 0

        const rawSummariesMap = summariesMap.get(sessionCode)
        if (!rawSummariesMap || rawSummariesMap.size === 0) {
            return { meta, taskVersionAccepted, startedCount, joinedCount, testSummaryCount, participantCount: 0, excludedCount: 0, afterRevealCount: 0, afterRevealRepeatCount: 0, repeatRunCount: 0, aggregate: null, distribution: null, presenter: null, paired: null, groups: buildSessionGroups(meta, []), assignmentCounts: buildAssignmentCounts(meta), devices: null, demographics: null, diagnostics: null, materialLanguages: countRunMaterialLanguages(meta.taskName, []), autoPublication: this.getAutoPublication(sessionCode) }
        }
        // repeated runs kept apart (v0.16.1): only counted
        const repeatEvents = Array.from(repeatSummariesMap.get(sessionCode)?.values() ?? [])

        // Caching mechanism to prevent O(N^2) storm on many concurrent reconnects
        // We use the count of items in the map + a checksum of clientIds to detect new combinations efficiently.
        // The quality exclusion below is a pure function of these same summaries,
        // so excludedCount lives inside the cached payload without a key change.
        const cacheKey = [
            ...Array.from(rawSummariesMap.values()).map((summaryEvent) => `${summaryEvent.clientId}:${summaryEvent.summaryId}:${summaryEvent.sentAtIso}`),
            ...repeatEvents.map((summaryEvent) => `R:${summaryEvent.clientId}:${summaryEvent.summaryId}:${summaryEvent.sentAtIso}`)
        ]
            .sort()
            .join("|")
        const summaries = Array.from(rawSummariesMap.values())
        const existingCache = aggregateCacheMap.get(sessionCode)
        if (existingCache && existingCache.hash === cacheKey) {
            return {
                ...existingCache.payload,
                meta,
                taskVersionAccepted,
                // computed fresh: joined/started pings do not invalidate the summary cache
                startedCount,
                joinedCount,
                testSummaryCount,
                // fresh too: assignments and starts change without a summary
                groups: buildSessionGroups(meta, summaries),
                assignmentCounts: buildAssignmentCounts(meta),
                devices: withDeviceGroups(meta, summaries, existingCache.payload.devices),
                // v0.34.0: token holders only (toRestrictedAggregates leaves it out)
                autoPublication: this.getAutoPublication(sessionCode)
            }
        }
        const count = summaries.length

        // Data-quality exclusion: rows that are mostly suspect/timeout trials,
        // or that their task flagged (summary.qualityExclude), would pollute
        // the class plots (qualityExclusion.ts). participantCount stays the TOTAL
        // received; only aggregate/distribution/presenter use the filtered set.
        // Demographics (self-report) and diagnostics (exist to surface exactly
        // these rows) keep the full set. CSV export bypasses this entirely.
        // a task whose reveal closes the data collection (closesAtReveal):
        // rows that arrived after the reveal stay out like the excluded
        // ones and are counted apart; the stamp sits in the stored event, so
        // the cache key above still covers it. v0.16.7: every late row and
        // every late repeat counts there only, so the excluded count, the
        // reasons and the methods block are over the runs before the reveal
        const onTime = summaries.filter((summaryEvent) => !isAfterRevealRow(meta, summaryEvent))
        const onTimeRepeats = repeatEvents.filter((summaryEvent) => !isAfterRevealRow(meta, summaryEvent))
        // the rows that count (classResultRows.ts, also the CSV's in_class_result)
        const scoredSummaries = onTime.filter((summaryEvent) => countsInClassResult(meta.taskName, summaryEvent))
        const excludedCount = onTime.length - scoredSummaries.length
        const afterRevealRepeatCount = repeatEvents.length - onTimeRepeats.length
        const afterRevealCount = count - onTime.length + afterRevealRepeatCount

        const median = (arr: number[]) => {
            if (arr.length === 0) return 0
            const s = [...arr].sort((a, b) => a - b)
            const mid = Math.floor(s.length / 2)
            return s.length % 2 !== 0 ? s[mid] : (s[mid - 1] + s[mid]) / 2
        }

        // the rows the quality rule left out and the repeated runs kept
        // apart: only counted (a task's reasons), those before the reveal
        const qualityExcluded = [...onTime.filter((summaryEvent) => isQualityExcluded(summaryEvent)), ...onTimeRepeats]
        const { aggregate, distribution, presenter, paired } = buildScoredResults(meta, scoredSummaries, qualityExcluded)
        // the same results per device class (v0.15.0): the dashboard's
        // "by device" view compares laptop/desktop and smartphone; tablets
        // and unknown devices stay in the combined view and are counted
        const devices: DeviceSplitSnapshot = {
            counts: countDeviceClasses(scoredSummaries),
            allCounts: countDeviceClasses(summaries),
            laptop: buildDeviceGroup(meta, scoredSummaries, "laptop", qualityExcluded),
            phone: buildDeviceGroup(meta, scoredSummaries, "phone", qualityExcluded)
        }
        // The dashboard gets the voluntary answers under the publication rule
        // (at least 10 real answers per question, no cell below 3), moving
        // only in steps of 10 answers and without a question everyone
        // answered alike: with one or a few students the raw counts are
        // their answers, the instructor knows who is in the room, and every
        // accepted summary pushes the counts live. Nothing finer reaches any
        // client; the publish route filters this again with the publication
        // rule, which leaves it unchanged.
        const demographics = meta.collectDemographics
            ? toDashboardDemographics(summaries, MIN_DEMOGRAPHICS_RESPONDENTS, MIN_DEMOGRAPHICS_CELL)
            : null

        // Instructor quick diagnostics
        const diagnostics = {
            highSuspectCount: summaries.filter(s => s.quality.suspectRate > 0.10).length,
            highTimeoutCount: summaries.filter(s => s.quality.timeoutRate > 0.10).length,
            lowPrecisionCount: summaries.filter(s => s.quality.isLowPrecision).length,
            highFocusLostCount: summaries.filter(s => (s.quality.focusLostRate || 0) > 0.10).length,
            medianViewportWidth: Math.round(median(summaries.map(s => s.meta?.viewportWidth || 1024))),
        }

        // v0.25: every received run once (the count of participantCount) by its material language
        const materialLanguages = countRunMaterialLanguages(meta.taskName, summaries.map((summaryEvent) => summaryEvent.summary))

        const payload = { meta, participantCount: count, excludedCount, afterRevealCount, afterRevealRepeatCount, repeatRunCount: repeatEvents.length, aggregate, distribution, presenter, paired, demographics, diagnostics, devices, materialLanguages }

        // Save to cache
        aggregateCacheMap.set(sessionCode, { hash: cacheKey, payload })

        return { ...payload, taskVersionAccepted, startedCount, joinedCount, testSummaryCount, groups: buildSessionGroups(meta, summaries), assignmentCounts: buildAssignmentCounts(meta), devices: withDeviceGroups(meta, summaries, devices), autoPublication: this.getAutoPublication(sessionCode) }
    },

    // Raw per-student summary events (server-side use only, e.g. the
    // token-gated instructor CSV export). Never expose this via public routes.
    // Deliberately unfiltered: quality-excluded rows still appear in the CSV.
    getSummaries(sessionCode: string): SummaryEvent[] {
        this.maybeSweepStaleSessions()
        const rawSummariesMap = summariesMap.get(sessionCode)
        return rawSummariesMap ? Array.from(rawSummariesMap.values()) : []
    }
}
