import { randomUUID } from "crypto"
import { dbErrorForLog } from "./dbErrorLog"
import { and, desc, eq, gte, inArray, isNull, sql } from "drizzle-orm"

// relative imports: the unit tests (tests/publicationSettings.test.ts) import this module
import { INTERNATIONAL_COUNTRY_CODE, startOfMonthUtc } from "../autoPublishRules"
import { COUNTRY_CODES } from "../countries"
import { MIN_DEMOGRAPHICS_CELL, MIN_DEMOGRAPHICS_RESPONDENTS, MIN_PUBLISH_PARTICIPANTS } from "../publishPolicy"
import { getTaskDefinition } from "../tasks/taskMetadata"
import { publishablePresenter } from "../tasks/instructorPresenter"
import { classCentreValue } from "../classResults"
import { toPublishableDemographics, type DemographicsSummary } from "../demographics"
import { isStandardSettings, publicationSettingsFor, publicationSettingsStatus } from "../publicationSettings"
import { storedSessionConfig } from "../tasks/storedSessionConfig"
import { getDb } from "./db"
import { publicationListingColumns, publicationListingConditions, type PublicationListingFilters } from "./publicationListing"
import { publishedSessions } from "./schema"

import packageJson from "../../../package.json"

// The column published_sessions.aggregate stays empty (review of 2026-12,
// finding 01). Until v0.35.1 it took the session's live aggregate: the class
// median of EVERY field of the students' summaries, also of a field only one
// student had a value for, which the privacy policy (section 8) rules out
// for values that rest on fewer than five persons. Nothing ever read the
// column: the rankings, the comparison and the CSV take the headline value
// and the presenter, whose small cells are removed (publishablePresenter).
// The column itself stays (NOT NULL), so that a reader outside this
// repository does not break; migration 0011 empties the rows written before.
const STORED_AGGREGATE = {}

export interface PublishInput {
    taskName: string
    taskVersion: string
    country: string
    institution: string
    sessionLabel?: string
    participantCount: number
    headlineLabel: string | null
    // live distribution snapshot; only its label is persisted
    distribution: unknown
    // per-student headline values: used for the class value below (the
    // median, or the mean where the task's class value is the mean) and
    // never written to the database
    distributionValues: number[]
    // presenter payload snapshot (per-condition class means + CIs), kept so
    // published sessions can be compared side-by-side without the live session
    presenter?: unknown
    // voluntary demographic bucket counts; only stored above the respondent floor
    demographics?: DemographicsSummary | null
    // v0.25.0: the session's config; stored validated (publicationSettingsFor)
    // so the rankings can tell standard settings from different ones
    config?: unknown
    // present when the instructor republishes an already-published session
    manageToken?: string
    // v0.34.0: manageToken is the one the server made for the session's
    // automatic entry (never a value the request alone vouches for): without
    // a row under it the publish creates one
    createUnderToken?: boolean
}

export type PublishResult =
    | { ok: true; id: string; manageToken: string; updated: boolean }
    | { ok: false; code: "publishing_unavailable" | "too_few_participants" | "invalid_country" | "invalid_institution" | "unknown_publication" | "db_error" }

function publishableDemographics(demographics: unknown): DemographicsSummary | null {
    return toPublishableDemographics(demographics as DemographicsSummary | null, MIN_DEMOGRAPHICS_RESPONDENTS, MIN_DEMOGRAPHICS_CELL)
}

export function validatePublishFields(country: unknown, institution: unknown): { country: string; institution: string } | null {
    if (typeof country !== "string" || !COUNTRY_CODES.has(country.toUpperCase())) return null
    if (typeof institution !== "string") return null

    const trimmed = institution.trim().replace(/\s+/g, " ")
    if (trimmed.length < 2 || trimmed.length > 120) return null
    // letters (incl. Latin-1 accents), digits, spaces and common punctuation only
    // (no \p{L} unicode classes: tsconfig targets es5)
    if (!/^[A-Za-zÀ-ɏ0-9 .,'()&\/-]+$/.test(trimmed)) return null

    return { country: country.toUpperCase(), institution: trimmed }
}

export async function publishSession(input: PublishInput): Promise<PublishResult> {
    const db = getDb()
    if (!db) return { ok: false, code: "publishing_unavailable" }

    // privacy safeguard, mirrored in the privacy policy (section 8)
    if (input.participantCount < MIN_PUBLISH_PARTICIPANTS) {
        return { ok: false, code: "too_few_participants" }
    }

    const fields = validatePublishFields(input.country, input.institution)
    if (!fields) {
        return { ok: false, code: typeof input.country === "string" && COUNTRY_CODES.has(input.country.toUpperCase()) ? "invalid_institution" : "invalid_country" }
    }

    const sessionLabel = typeof input.sessionLabel === "string" && input.sessionLabel.trim().length > 0
        ? input.sessionLabel.trim().slice(0, 120)
        : null

    const definition = getTaskDefinition(input.taskName)
    const row = {
        taskName: input.taskName,
        taskVersion: input.taskVersion,
        country: fields.country,
        institution: fields.institution,
        sessionLabel,
        participantCount: input.participantCount,
        // the class value the dashboard shows: the mean for a task whose
        // class value is the mean (v0.16.3, the IAT's D), else the median
        headlineMetric: classCentreValue(input.distributionValues, definition?.distribution.classCentre),
        headlineLabel: input.headlineLabel,
        aggregate: STORED_AGGREGATE,
        // A publication holds class-level statistics only (privacy policy
        // section 8): the live distribution carries one value per student, so
        // nothing but its label is stored.
        distribution: { label: input.headlineLabel },
        // class-level statistics only: the individual pairs of a figure
        // (v0.16.2, the colour report's lines per person) never leave the
        // dashboard and the projector
        // and no mean of fewer than five persons (publishablePresenter)
        presenter: publishablePresenter(input.presenter ?? null),
        // privacy floor: counts below the respondent minimum or with small
        // cells are never persisted (see publishPolicy.ts, policy section 8)
        demographics: publishableDemographics(input.demographics),
        // the settings the class ran, after the task's validator and the
        // field clamp (the steps of the create route); a stored session
        // without practiceTrials ran no practice (storedSessionConfig)
        settings: definition ? publicationSettingsFor(definition, storedSessionConfig(input.taskName, input.config)) : null,
        appVersion: packageJson.version,
        publishedAt: new Date(),
        // v0.34.0: the lecturer published it; over an automatic entry (its
        // manage token) this turns the entry into a normal one
        auto: false,
        recordedAt: null
    }

    try {
        if (input.manageToken) {
            // republish: update the existing row identified by the instructor's manage token
            const updated = await db.update(publishedSessions)
                .set({ ...row, retractedAt: null })
                .where(eq(publishedSessions.manageToken, input.manageToken))
                .returning({ id: publishedSessions.id })

            if (updated.length > 0) return { ok: true, id: updated[0].id, manageToken: input.manageToken, updated: true }
            // v0.34.0: the token the server made for the session's automatic
            // entry, before that entry exists: the lecturer's own Publish
            // creates the row under it, so the session never has two entries
            if (input.createUnderToken !== true) return { ok: false, code: "unknown_publication" }
            // the automatic entry may be written in this very moment (the
            // end of the session): the token is unique (migration 0011), so
            // the insert then becomes an update of that row and the session
            // keeps one entry, the lecturer's (review of 2026-12, finding 05)
            const created = await db.insert(publishedSessions)
                .values({ ...row, manageToken: input.manageToken })
                .onConflictDoUpdate({ target: publishedSessions.manageToken, set: { ...row, retractedAt: null } })
                .returning({ id: publishedSessions.id })
            return { ok: true, id: created[0].id, manageToken: input.manageToken, updated: false }
        }

        const manageToken = randomUUID()
        const inserted = await db.insert(publishedSessions)
            .values({ ...row, manageToken })
            .returning({ id: publishedSessions.id })

        return { ok: true, id: inserted[0].id, manageToken, updated: false }
    } catch (err) {
        console.error("[PUBLISH_DB_ERROR]", dbErrorForLog(err))
        return { ok: false, code: "db_error" }
    }
}

// v0.34.0: the automatic, anonymous entry of a session whose lecturer left
// the option "Publish the class result anonymously" on (privacy policy
// section 8). The caller (serverStore.prepareAutoPublish) has checked what a
// lecturer's own Publish checks, and the rules of autoPublishRules.ts.
export interface AutoPublishInput {
    // created with the session, so the lecturer's browser holds it from the
    // start and can retract the entry after the session is gone
    manageToken: string
    taskName: string
    taskVersion: string
    // a country code or INTERNATIONAL_COUNTRY_CODE (autoPublishCountry)
    country: string
    participantCount: number
    headlineLabel: string | null
    distributionValues: number[]
    presenter?: unknown
    config?: unknown
    // the moment of the entry; only its month is stored
    now?: Date
}

export type AutoPublishResult =
    | { ok: true; id: string; updated: boolean }
    | { ok: false; code: "publishing_unavailable" | "too_few_participants" | "invalid_country" | "retracted" | "db_error" }

export async function publishAutoSession(input: AutoPublishInput): Promise<AutoPublishResult> {
    const db = getDb()
    if (!db) return { ok: false, code: "publishing_unavailable" }
    if (input.participantCount < MIN_PUBLISH_PARTICIPANTS) return { ok: false, code: "too_few_participants" }
    if (input.country !== INTERNATIONAL_COUNTRY_CODE && !COUNTRY_CODES.has(input.country)) return { ok: false, code: "invalid_country" }

    const definition = getTaskDefinition(input.taskName)
    const row = {
        taskName: input.taskName,
        taskVersion: input.taskVersion,
        country: input.country,
        // no institution, no session label, no demographic counts
        institution: "",
        sessionLabel: null,
        participantCount: input.participantCount,
        headlineMetric: classCentreValue(input.distributionValues, definition?.distribution.classCentre),
        headlineLabel: input.headlineLabel,
        aggregate: STORED_AGGREGATE,
        distribution: { label: input.headlineLabel },
        presenter: publishablePresenter(input.presenter ?? null),
        demographics: null,
        settings: definition ? publicationSettingsFor(definition, storedSessionConfig(input.taskName, input.config)) : null,
        appVersion: packageJson.version,
        // only the month: the public time of the entry
        publishedAt: startOfMonthUtc(input.now ?? new Date()),
        auto: true,
        // the moment itself, for the operator's evening report only (schema.ts)
        recordedAt: input.now ?? new Date()
    }

    try {
        // Each step is one statement that decides for itself (review of
        // 2026-12, finding 05; until v0.35.1 a read came first, and two ends
        // of one session at the same moment both found nothing and both
        // inserted). The token is unique (migration 0011): the first write
        // creates the row, a second one finds it.
        const inserted = await db.insert(publishedSessions)
            .values({ ...row, manageToken: input.manageToken })
            .onConflictDoNothing({ target: publishedSessions.manageToken })
            .returning({ id: publishedSessions.id })
        if (inserted.length > 0) return { ok: true, id: inserted[0].id, updated: false }
        // A row stands under the token. It is replaced only while it is
        // still the automatic entry: the lecturer took it back, or put their
        // institution on it, and both are their word, which a later end of
        // the session (after a reset) never overrules. The condition is part
        // of the update, so a word that arrives between two statements wins.
        const updated = await db.update(publishedSessions)
            .set(row)
            .where(and(eq(publishedSessions.manageToken, input.manageToken), eq(publishedSessions.auto, true), isNull(publishedSessions.retractedAt)))
            .returning({ id: publishedSessions.id })
        if (updated.length > 0) return { ok: true, id: updated[0].id, updated: true }
        return { ok: false, code: "retracted" }
    } catch (err) {
        console.error("[AUTO_PUBLISH_DB_ERROR]", dbErrorForLog(err))
        return { ok: false, code: "db_error" }
    }
}

// The lecturer's word arrived while the entry of the session's end was on its
// way to the database ("Do not publish"; review of 2026-12, finding 06): the
// entry written a moment ago is taken back. Only while it is still the
// automatic one: a row the lecturer has named in the meantime is theirs and
// stays. True when a row was taken back.
export async function retractAutoPublication(manageToken: string): Promise<boolean> {
    const db = getDb()
    if (!db) return false
    try {
        const updated = await db.update(publishedSessions)
            .set({ retractedAt: new Date() })
            .where(and(eq(publishedSessions.manageToken, manageToken), eq(publishedSessions.auto, true), isNull(publishedSessions.retractedAt)))
            .returning({ id: publishedSessions.id })
        return updated.length > 0
    } catch (err) {
        console.error("[AUTO_RETRACT_DB_ERROR]", dbErrorForLog(err))
        return false
    }
}

// v0.34.0: the live entries behind manage tokens, for the lecturer who
// holds them (the rankings page: "Your publications", the link the
// dashboard shows for an automatic entry). Class-level fields only, as the
// public listing shows them; a token without a live entry is left out.
export interface ManagedPublication {
    manageToken: string
    id: string
    taskName: string
    country: string
    institution: string
    sessionLabel: string | null
    participantCount: number
    publishedAt: Date
    auto: boolean
}

export async function managedPublications(manageTokens: readonly string[]): Promise<ManagedPublication[] | null> {
    const db = getDb()
    if (!db) return null
    if (manageTokens.length === 0) return []
    try {
        const rows = await db.select({
            manageToken: publishedSessions.manageToken,
            id: publishedSessions.id,
            taskName: publishedSessions.taskName,
            country: publishedSessions.country,
            institution: publishedSessions.institution,
            sessionLabel: publishedSessions.sessionLabel,
            participantCount: publishedSessions.participantCount,
            publishedAt: publishedSessions.publishedAt,
            auto: publishedSessions.auto
        })
            .from(publishedSessions)
            .where(and(inArray(publishedSessions.manageToken, [...manageTokens]), isNull(publishedSessions.retractedAt)))
        return rows
    } catch (err) {
        console.error("[MANAGE_DB_ERROR]", dbErrorForLog(err))
        return null
    }
}

// v0.34.0 ("Add institution" after the session is gone): the lecturer names
// country, institution and an optional session label on the automatic entry
// behind their manage token. The class statistics stay as they are (the
// session no longer exists); the entry becomes a normal one. v0.34.1: with
// that its public time becomes the moment of this step, as for an entry a
// lecturer publishes by hand; the first of the month it carried as an
// automatic entry would otherwise show as a day that never was.
export async function completeAutoPublication(manageToken: string, input: { country: unknown; institution: unknown; sessionLabel?: unknown }): Promise<"completed" | "invalid_country" | "invalid_institution" | "unknown" | "unavailable" | "error"> {
    const db = getDb()
    if (!db) return "unavailable"
    const fields = validatePublishFields(input.country, input.institution)
    if (!fields) return typeof input.country === "string" && COUNTRY_CODES.has(input.country.toUpperCase()) ? "invalid_institution" : "invalid_country"
    const sessionLabel = typeof input.sessionLabel === "string" && input.sessionLabel.trim().length > 0 ? input.sessionLabel.trim().slice(0, 120) : null
    try {
        const updated = await db.update(publishedSessions)
            .set({ country: fields.country, institution: fields.institution, sessionLabel, auto: false, publishedAt: new Date() })
            .where(and(eq(publishedSessions.manageToken, manageToken), isNull(publishedSessions.retractedAt), eq(publishedSessions.auto, true)))
            .returning({ id: publishedSessions.id })
        return updated.length > 0 ? "completed" : "unknown"
    } catch (err) {
        console.error("[MANAGE_DB_ERROR]", dbErrorForLog(err))
        return "error"
    }
}

export async function unpublishSession(manageToken: string): Promise<boolean> {
    return (await retractPublication(manageToken)) === "retracted"
}

// v0.24.0 (LEC-3): the retraction by manage token with its outcome, so the
// rankings page can tell "gone" (no live row for the token: never published
// here, already retracted, or removed by the operator) from a passing
// database failure, after which the browser must keep its token
export async function retractPublication(manageToken: string): Promise<"retracted" | "unknown" | "unavailable" | "error"> {
    const db = getDb()
    if (!db) return "unavailable"

    try {
        const updated = await db.update(publishedSessions)
            .set({ retractedAt: new Date() })
            .where(and(eq(publishedSessions.manageToken, manageToken), isNull(publishedSessions.retractedAt)))
            .returning({ id: publishedSessions.id })
        return updated.length > 0 ? "retracted" : "unknown"
    } catch (err) {
        console.error("[UNPUBLISH_DB_ERROR]", dbErrorForLog(err))
        return "error"
    }
}

// Operator moderation: retract by row id (the publisher-facing path uses the
// manage token instead; see unpublishSession).
export async function adminRetractPublication(id: string): Promise<boolean> {
    const db = getDb()
    if (!db) return false

    try {
        const updated = await db.update(publishedSessions)
            .set({ retractedAt: new Date() })
            .where(and(eq(publishedSessions.id, id), isNull(publishedSessions.retractedAt)))
            .returning({ id: publishedSessions.id })
        return updated.length > 0
    } catch (err) {
        console.error("[ADMIN_RETRACT_DB_ERROR]", dbErrorForLog(err))
        return false
    }
}

// the rows a listing gives when no limit is asked for (at most 200); the
// rankings page tells a listing cut at this limit from a whole one
export const DEFAULT_LISTING_LIMIT = 100

// null when the database is not configured or does not answer (review of
// 2026-12, finding 10: until v0.35.1 a failed query threw, and the rankings
// page and both rankings APIs answered with a 500 instead of their own
// "not available" answer)
export async function listPublishedSessions(filters: PublicationListingFilters & { limit?: number }) {
    try {
        return await queryPublishedSessions(filters)
    } catch (err) {
        console.error("[RANKINGS_LIST_DB_ERROR]", dbErrorForLog(err))
        return null
    }
}

async function queryPublishedSessions(filters: PublicationListingFilters & { limit?: number }) {
    const db = getDb()
    if (!db) return null

    // retracted and below-minimum rows are left out, and so are rows of an
    // earlier version of their task, with or without a task filter
    // (publicationListing.ts)
    const conditions = publicationListingConditions(filters)

    // the columns include taskVersion, so every row says which version it is
    const rows = await db.select(publicationListingColumns)
        .from(publishedSessions)
        .where(and(...conditions))
        // Metric-direction-aware ranking: for cost/RT metrics ("lower") the
        // FASTEST class tops the board — the previous unconditional desc()
        // ranked the slowest class first on every RT-based task. NULLS LAST is
        // explicit because Postgres defaults DESC to NULLS FIRST: a rare
        // null-metric row must never wear the gold medal. Without a task
        // filter the metric column mixes tasks and units, so recency orders
        // instead.
        .orderBy(...(filters.taskName
            ? [
                getTaskDefinition(filters.taskName)?.distribution.betterDirection === "lower"
                    ? sql`${publishedSessions.headlineMetric} asc nulls last`
                    : sql`${publishedSessions.headlineMetric} desc nulls last`,
                desc(publishedSessions.publishedAt)
            ]
            : [desc(publishedSessions.publishedAt)]))
        .limit(Math.min(filters.limit ?? DEFAULT_LISTING_LIMIT, 200))

    // the listing only needs to know whether publishable counts exist; the
    // same filter as the compare page decides, so badge and page agree
    return rows.map(({ demographics, ...row }) => ({
        ...row,
        hasDemographics: publishableDemographics(demographics) !== null,
        // v0.25.0: true, false, or null when not recorded (rows from before
        // the settings were stored) or not comparable (publicationSettings.ts)
        standardSettings: isStandardSettings(publicationSettingsStatus(row.taskName, row.taskVersion, row.settings))
    }))
}

// v0.29 (the rankings page's task tabs, owner decisions of 2026-11-17): the
// listed classes per task and country, under the listing's own conditions
// (not retracted, at the minimum, each task in its current version), so a
// tab never promises entries its list does not show. Not limited to the
// listing's 100 rows: the page's summary counts every class. null when the
// database is not configured or the query fails (the page then shows no tabs).
export async function countPublishedSessionsByTaskAndCountry(): Promise<Array<{ taskName: string; country: string; count: number }> | null> {
    const db = getDb()
    if (!db) return null

    try {
        const rows = await db.select({
            taskName: publishedSessions.taskName,
            country: publishedSessions.country,
            count: sql<number>`count(*)`
        })
            .from(publishedSessions)
            .where(and(...publicationListingConditions({})))
            .groupBy(publishedSessions.taskName, publishedSessions.country)

        // count(*) is a bigint, which the driver returns as a string
        return rows.map((row) => ({ taskName: row.taskName, country: row.country, count: Number(row.count) }))
    } catch (err) {
        console.error("[RANKINGS_COUNT_DB_ERROR]", dbErrorForLog(err))
        return null
    }
}

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

// Full public payloads (aggregate/distribution/presenter/demographics) for the
// side-by-side comparison page. Retracted and below-minimum rows are excluded
// exactly like the listing; manageToken is never selected here. Rows of other
// task versions are returned too: the page itself checks taskName and
// taskVersion (matchPublicationTasks) before it lets two plots share an axis.
export async function getPublishedSessionsByIds(ids: string[]) {
    const db = getDb()
    if (!db) return null

    const validIds = ids.filter((id) => UUID_PATTERN.test(id)).slice(0, 4)
    if (validIds.length === 0) return []

    try {
        const rows = await db.select({
            id: publishedSessions.id,
            taskName: publishedSessions.taskName,
            taskVersion: publishedSessions.taskVersion,
            country: publishedSessions.country,
            institution: publishedSessions.institution,
            sessionLabel: publishedSessions.sessionLabel,
            participantCount: publishedSessions.participantCount,
            headlineMetric: publishedSessions.headlineMetric,
            headlineLabel: publishedSessions.headlineLabel,
            presenter: publishedSessions.presenter,
            demographics: publishedSessions.demographics,
            // v0.25.0: shown on both sides of the comparison
            settings: publishedSessions.settings,
            publishedAt: publishedSessions.publishedAt,
            // v0.34.0: an automatic entry shows "Anonymous class" and its month
            auto: publishedSessions.auto
        })
            .from(publishedSessions)
            .where(and(
                isNull(publishedSessions.retractedAt),
                gte(publishedSessions.participantCount, MIN_PUBLISH_PARTICIPANTS),
                inArray(publishedSessions.id, validIds)
            ))

        // preserve the caller's A/B order, not the database's; demographics
        // pass the publication filter again so rows stored before the
        // small-cell rule are covered as well
        return validIds
            .map((id) => rows.find((row) => row.id === id))
            .filter((row): row is NonNullable<typeof row> => Boolean(row))
            // the presenter likewise: entries stored before the floor for
            // small means existed are served without such means
            .map((row) => ({ ...row, presenter: publishablePresenter(row.presenter), demographics: publishableDemographics(row.demographics) }))
    } catch (err) {
        console.error("[COMPARE_DB_ERROR]", dbErrorForLog(err))
        return null
    }
}
