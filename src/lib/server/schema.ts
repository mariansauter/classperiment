import { sql } from "drizzle-orm"
import { boolean, char, doublePrecision, index, integer, jsonb, pgTable, text, timestamp, uniqueIndex, uuid, varchar } from "drizzle-orm/pg-core"

// Persistent storage for the Global Highscore System (UGo! M1/M2).
// Live sessions stay in the in-memory serverStore; only explicitly
// published class aggregates are written here. No per-student data.
export const publishedSessions = pgTable("published_sessions", {
    id: uuid("id").primaryKey().defaultRandom(),
    // returned once to the publishing instructor; required for republish/unpublish
    manageToken: uuid("manage_token").notNull().defaultRandom(),
    taskName: text("task_name").notNull(),
    taskVersion: text("task_version").notNull(),
    country: varchar("country", { length: 2 }).notNull(),
    institution: text("institution").notNull(),
    sessionLabel: text("session_label"),
    participantCount: integer("participant_count").notNull(),
    // the task's headline class metric (median of the per-student distribution values)
    headlineMetric: doublePrecision("headline_metric"),
    headlineLabel: text("headline_label"),
    aggregate: jsonb("aggregate").notNull(),
    distribution: jsonb("distribution").notNull(),
    // presenter payload snapshot (per-condition class means + CIs) so published
    // sessions can be compared side-by-side without the live session
    presenter: jsonb("presenter"),
    demographics: jsonb("demographics"),
    // the session's validated settings (the task's validateConfig, then
    // clampConfigToFields), so the rankings can say whether a class ran the
    // task's default settings. Null for rows published before the column
    // existed: their settings were never stored and cannot be recovered.
    settings: jsonb("settings"),
    appVersion: text("app_version").notNull(),
    publishedAt: timestamp("published_at", { withTimezone: true }).notNull().defaultNow(),
    retractedAt: timestamp("retracted_at", { withTimezone: true }),
    // v0.34.0: an entry the server created itself when the session ended or
    // expired with the pre-selected option "Publish the class result
    // anonymously" (privacy policy section 8). Such a row names no
    // institution ("") and no session label, holds no demographic counts,
    // carries the lecturer's country code or "ZZ" (International,
    // autoPublishRules.ts) and stores the first instant of its month as its
    // time. A lecturer who adds the institution turns it into a normal entry
    // (false). False for every row from before the column existed.
    auto: boolean("auto").notNull().default(false),
    // v0.34.0: when the server wrote an automatic entry. For the operator's
    // evening report only (the new entries since the last report); no
    // public path selects it: the rankings, their CSV and the JSON API read
    // publishedAt, which holds the month. Null for every other row.
    recordedAt: timestamp("recorded_at", { withTimezone: true })
}, (table) => [
    index("published_sessions_task_country_idx").on(table.taskName, table.country),
    // one entry per manage token (migration 0011; review of 2026-12, finding
    // 05): the token stands for one publication from its creation through
    // every republish, so the database refuses a second row under it and the
    // writers in publish.ts can decide in one statement
    uniqueIndex("published_sessions_manage_token_idx").on(table.manageToken)
])

export type PublishedSessionRow = typeof publishedSessions.$inferSelect

// COIL partnership links between two published sessions (same task).
// Created by publication A's instructor (yields a link code), redeemed by
// publication B's instructor; a publication may appear in at most one row
// across BOTH columns (enforced in src/lib/server/coil.ts before writes).
export const coilLinks = pgTable("coil_links", {
    id: uuid("id").primaryKey().defaultRandom(),
    // 8 chars from the unambiguous alphabet 23456789ABCDEFGHJKMNPQRSTUVWXYZ,
    // generated server-side (see coil.ts)
    linkCode: varchar("link_code", { length: 8 }).notNull().unique(),
    publicationA: uuid("publication_a").notNull().references(() => publishedSessions.id),
    // null until a partner redeems the link code
    publicationB: uuid("publication_b").references(() => publishedSessions.id),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    redeemedAt: timestamp("redeemed_at", { withTimezone: true })
}, (table) => [
    // the UNIQUE on link_code already provides its lookup index; UNIQUE on
    // both publication columns enforces at-most-one-link-per-publication at
    // the DB level (guards the check-then-insert race) and serves the
    // rankings-listing joins; multiple NULLs in publication_b are allowed
    uniqueIndex("coil_links_publication_a_idx").on(table.publicationA),
    uniqueIndex("coil_links_publication_b_idx").on(table.publicationB)
])

export type CoilLinkRow = typeof coilLinks.$inferSelect

// Anonymous per-session usage statistics for the operator's funder report
// (usageStats.ts). One row per session, counters + coarse dimensions only.
// PRIVACY CONTRACT: no session code, no client IDs, no IP addresses, no
// per-student rows; all timestamps are truncated to minute precision before
// they reach this table. What a row holds is listed in the privacy policy
// (section on connection data, paragraph on the usage statistic): a new
// column needs the policy's wording first. The id is generated app-side
// at session creation so the debounced upserts always target the same row.
export const sessionUsage = pgTable("session_usage", {
    id: uuid("id").primaryKey().defaultRandom(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull(),
    startedAt: timestamp("started_at", { withTimezone: true }),
    endedAt: timestamp("ended_at", { withTimezone: true }),
    taskName: text("task_name").notNull(),
    appVersion: text("app_version").notNull(),
    // instructor UI locale ("en"/"de") from the locale cookie on the creating
    // request; teaching-relevant and already coarse, so it is kept
    locale: text("locale"),
    // ISO-3166-1-alpha-2 from a transient GeoIP lookup; null when unresolvable
    instructorCountry: char("instructor_country", { length: 2 }),
    // ISO code -> unique-join count; unresolvable joins only bump joinedCount
    studentCountries: jsonb("student_countries").notNull().default({}),
    joinedCount: integer("joined_count").notNull().default(0),
    startedCount: integer("started_count").notNull().default(0),
    finishedCount: integer("finished_count").notNull().default(0),
    excludedCount: integer("excluded_count").notNull().default(0),
    published: boolean("published").notNull().default(false),
    practiceTrials: integer("practice_trials"),
    // The count behind the status "in Erprobung" (experimentalStatus.ts) and the
    // class result. All four are null for rows written before the columns existed.
    // the task version of the session's settings (settings variants count apart)
    taskVersion: text("task_version"),
    // whether the session ran as experimental ("in Erprobung")
    experimental: boolean("experimental"),
    // experimental sessions only: whether the result of the WHOLE CLASS
    // lay in the direction the task expects: "expected" | "unclear" |
    // "opposite" (tasks/expectedDirection.ts); null without a rule for the
    // task or without a value to judge. One word per session, never a value
    // of a person.
    direction: varchar("direction", { length: 16 }),
    // every task: the central result of the WHOLE CLASS as numbers, each
    // with its 95 % interval and the persons behind it, kept only from ten
    // persons (StoredClassResult in tasks/expectedDirection.ts): for a task
    // with a direction rule the numbers the rule reads, else the headline's
    // class mean. Null below ten persons and for a class without a value.
    classResult: jsonb("class_result")
})

export type SessionUsageRow = typeof sessionUsage.$inferSelect

// In-app feedback (bug / idea / other) from students, instructors and public
// visitors, read by the operator via the ADMIN_TOKEN-gated /api/admin/feedback.
// PRIVACY CONTRACT: no IP address (the rate limiter hashes it in memory only),
// no session code (page paths are scrubbed client- AND server-side to
// /instructor/session/_code_), no query strings. The email is optional and
// entered voluntarily by the sender for a reply.
export const feedback = pgTable("feedback", {
    id: uuid("id").primaryKey().defaultRandom(),
    type: varchar("type", { length: 16 }).notNull(),
    message: text("message").notNull(),
    email: varchar("email", { length: 200 }),
    // URL path only, session codes already replaced by _code_
    page: varchar("page", { length: 200 }).notNull(),
    locale: varchar("locale", { length: 5 }).notNull(),
    appVersion: varchar("app_version", { length: 20 }).notNull(),
    userAgent: varchar("user_agent", { length: 300 }).notNull(),
    // "390x844" — helps reproduce layout bugs without any fingerprinting
    viewport: varchar("viewport", { length: 20 }).notNull(),
    touch: boolean("touch").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    // set by the operator when the item is handled; null = open
    doneAt: timestamp("done_at", { withTimezone: true })
}, (table) => [
    index("feedback_created_at_idx").on(table.createdAt)
])

export type FeedbackRow = typeof feedback.$inferSelect

// Ledger of scheduled jobs (today only the nightly Telegram digest): one row
// per run with its outcome. The partial unique index keeps exactly one SENT
// digest per job and civil day (Europe/Berlin), so a repeated cron call or a
// hand-run curl never produces a duplicate message. No personal data: a job
// name, dates, an outcome word and a short technical detail.
export const cronRuns = pgTable("cron_runs", {
    id: uuid("id").primaryKey().defaultRandom(),
    job: varchar("job", { length: 40 }).notNull(),
    // civil date "YYYY-MM-DD" in the digest time zone the run belongs to
    runDate: varchar("run_date", { length: 10 }).notNull(),
    startedAt: timestamp("started_at", { withTimezone: true }).notNull().defaultNow(),
    durationMs: integer("duration_ms"),
    // sent | skipped | failed
    outcome: varchar("outcome", { length: 16 }).notNull(),
    detail: varchar("detail", { length: 300 })
}, (table) => [
    index("cron_runs_job_started_idx").on(table.job, table.startedAt),
    uniqueIndex("cron_runs_sent_once_idx").on(table.job, table.runDate).where(sql`"outcome" = 'sent'`)
])

export type CronRunRow = typeof cronRuns.$inferSelect
