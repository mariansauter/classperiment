import { and, eq, gte, ilike, inArray, isNull, notInArray, or, sql, type SQL } from "drizzle-orm"

import { MIN_PUBLISH_PARTICIPANTS } from "../publishPolicy"
import { currentTaskVersions } from "../taskVersionCompat"
import { publishedSessions } from "./schema"

export interface PublicationListingFilters {
    taskName?: string
    country?: string
    institution?: string
}

// Columns of a listing row. Each row says which version of its task it is
// (also a column of the rankings CSV): the listing holds only current
// versions, but a version changes with an update, and a task the app no
// longer has keeps listing its rows of whatever version they are.
export const publicationListingColumns = {
    id: publishedSessions.id,
    taskName: publishedSessions.taskName,
    taskVersion: publishedSessions.taskVersion,
    country: publishedSessions.country,
    institution: publishedSessions.institution,
    sessionLabel: publishedSessions.sessionLabel,
    participantCount: publishedSessions.participantCount,
    headlineMetric: publishedSessions.headlineMetric,
    headlineLabel: publishedSessions.headlineLabel,
    publishedAt: publishedSessions.publishedAt,
    // v0.34.0: an automatic entry (no institution, the month as its time)
    auto: publishedSessions.auto,
    // capability flag only — the payload itself is fetched per id
    hasPresenter: sql<boolean>`(${publishedSessions.presenter} is not null)`,
    demographics: publishedSessions.demographics,
    // v0.25.0: the validated settings (null before they were stored); the
    // page lists them, the CSV writes them, a checkbox filters on them
    settings: publishedSessions.settings
}

// Rows of each task in its current version only, for the listing without a
// task filter. Tasks that share a version share one condition, so the query
// stays short however many tasks there are.
function currentVersionCondition(taskVersions: Readonly<Record<string, string>>): SQL | undefined {
    const taskNames = Object.keys(taskVersions)
    if (taskNames.length === 0) return undefined

    const namesByVersion = new Map<string, string[]>()
    for (const taskName of taskNames) {
        const names = namesByVersion.get(taskVersions[taskName]) ?? []
        names.push(taskName)
        namesByVersion.set(taskVersions[taskName], names)
    }

    return or(
        ...Array.from(namesByVersion, ([taskVersion, names]) => and(
            inArray(publishedSessions.taskName, names),
            eq(publishedSessions.taskVersion, taskVersion)
        )),
        // a task the app no longer has keeps listing its rows
        notInArray(publishedSessions.taskName, taskNames)
    )
}

// WHERE conditions of the public rankings listing (page, JSON API and CSV
// share listPublishedSessions, so they list the same rows). taskVersions maps
// every task the app has to its current version.
export function publicationListingConditions(
    filters: PublicationListingFilters,
    taskVersions: Readonly<Record<string, string>> = currentTaskVersions()
): SQL[] {
    const conditions: SQL[] = [
        isNull(publishedSessions.retractedAt),
        // rows published before the minimum was raised stay stored but unlisted
        gte(publishedSessions.participantCount, MIN_PUBLISH_PARTICIPANTS)
    ]
    // Every task is listed in its current version only: rows of an earlier
    // version measured something else under the same metric, so they stay
    // stored but unlisted, like rows below the minimum. A task the app no
    // longer has keeps listing its rows.
    if (filters.taskName) {
        conditions.push(eq(publishedSessions.taskName, filters.taskName))
        const taskVersion = Object.prototype.hasOwnProperty.call(taskVersions, filters.taskName)
            ? taskVersions[filters.taskName]
            : undefined
        if (taskVersion) conditions.push(eq(publishedSessions.taskVersion, taskVersion))
    } else {
        const condition = currentVersionCondition(taskVersions)
        if (condition) conditions.push(condition)
    }
    if (filters.country) conditions.push(eq(publishedSessions.country, filters.country.toUpperCase()))
    if (filters.institution) {
        const needle = filters.institution.trim().slice(0, 120).replace(/[%_\\]/g, "")
        if (needle.length > 0) conditions.push(ilike(publishedSessions.institution, `%${needle}%`))
    }
    return conditions
}
