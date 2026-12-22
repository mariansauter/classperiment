import { randomBytes } from "crypto"
import { dbErrorForLog } from "./dbErrorLog"
import { and, eq, gte, inArray, isNull, or } from "drizzle-orm"
import { alias } from "drizzle-orm/pg-core"

import { MIN_PUBLISH_PARTICIPANTS } from "../publishPolicy"
import { matchPublicationTasks } from "../taskVersionCompat"
import { getDb } from "./db"
import { coilLinks, publishedSessions } from "./schema"

// COIL partnership links: instructor A creates a link code for their
// publication, instructor B redeems it with theirs. Both actions are
// authorised by the publication's existing manageToken (same mechanism
// as republish/unpublish in publish.ts).

// no 0/O/1/I/L to keep hand-typed codes unambiguous
const LINK_CODE_ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ"
export const LINK_CODE_LENGTH = 8
export const LINK_CODE_PATTERN = /^[23456789ABCDEFGHJKMNPQRSTUVWXYZ]{8}$/

export type CoilErrorCode =
    | "publishing_unavailable"
    | "unknown_publication"
    | "invalid_manage_token"
    | "already_linked"
    | "self_link"
    | "task_mismatch"
    | "task_version_mismatch"
    | "unknown_link_code"
    | "already_redeemed"
    | "db_error"

export type CoilCreateResult =
    | { ok: true; linkCode: string }
    | { ok: false; code: CoilErrorCode }

export type CoilRedeemResult =
    | { ok: true; compareA: string; compareB: string }
    | { ok: false; code: CoilErrorCode }

// coil field carried on each rankings listing row: null when the row is not
// in a link (or the partner was retracted); partnerId null while the link
// is still waiting for a partner to redeem it
export type CoilListingInfo = { partnerId: string | null } | null

export function generateLinkCode(): string {
    // rejection sampling: 256 % 31 !== 0, so plain modulo would bias the
    // first 8 alphabet characters; accept only bytes below the largest
    // multiple of the alphabet size
    const limit = 256 - (256 % LINK_CODE_ALPHABET.length)
    let code = ""
    while (code.length < LINK_CODE_LENGTH) {
        const bytes = randomBytes(LINK_CODE_LENGTH * 2)
        for (const byte of bytes) {
            if (byte < limit) {
                code += LINK_CODE_ALPHABET[byte % LINK_CODE_ALPHABET.length]
                if (code.length === LINK_CODE_LENGTH) break
            }
        }
    }
    return code
}

type Db = NonNullable<ReturnType<typeof getDb>>

// Auth + existence check shared by create and redeem: the publication must
// exist, be non-retracted, and the caller must hold its manage token.
async function verifyPublication(db: Db, publicationId: string, manageToken: string): Promise<
    | { ok: true; taskName: string; taskVersion: string }
    | { ok: false; code: "unknown_publication" | "invalid_manage_token" }
> {
    const rows = await db.select({
        taskName: publishedSessions.taskName,
        taskVersion: publishedSessions.taskVersion,
        manageToken: publishedSessions.manageToken
    })
        .from(publishedSessions)
        .where(and(eq(publishedSessions.id, publicationId), isNull(publishedSessions.retractedAt)))
        .limit(1)

    if (rows.length === 0) return { ok: false, code: "unknown_publication" }
    if (rows[0].manageToken !== manageToken) return { ok: false, code: "invalid_manage_token" }
    return { ok: true, taskName: rows[0].taskName, taskVersion: rows[0].taskVersion }
}

// The refusal code for a COIL partner (null when the two are comparable):
// another task answers task_mismatch, the same task in another version
// task_version_mismatch, so the dashboard can say "another version" instead
// of "another task" (matchPublicationTasks decides).
export function coilPartnerMismatchCode(
    partner: { taskName: string; taskVersion: string },
    own: { taskName: string; taskVersion: string }
): "task_mismatch" | "task_version_mismatch" | null {
    const taskMatch = matchPublicationTasks(partner, own)
    if (taskMatch === "differentTasks") return "task_mismatch"
    if (taskMatch === "differentVersions") return "task_version_mismatch"
    return null
}

// A publication may appear in at most one coil_links row, in either column.
async function isAlreadyLinked(db: Db, publicationId: string): Promise<boolean> {
    const rows = await db.select({ id: coilLinks.id })
        .from(coilLinks)
        .where(or(eq(coilLinks.publicationA, publicationId), eq(coilLinks.publicationB, publicationId)))
        .limit(1)
    return rows.length > 0
}

export async function createCoilLink(publicationId: string, manageToken: string): Promise<CoilCreateResult> {
    const db = getDb()
    if (!db) return { ok: false, code: "publishing_unavailable" }

    try {
        const publication = await verifyPublication(db, publicationId, manageToken)
        if (!publication.ok) return { ok: false, code: publication.code }

        if (await isAlreadyLinked(db, publicationId)) return { ok: false, code: "already_linked" }

        // retry on the (astronomically rare) unique link_code collision
        for (let attempt = 0; attempt < 5; attempt++) {
            const linkCode = generateLinkCode()
            try {
                await db.insert(coilLinks).values({ linkCode, publicationA: publicationId })
                return { ok: true, linkCode }
            } catch (err) {
                // 23505 = unique_violation; drizzle wraps pg errors in
                // DrizzleQueryError, so the code usually sits on err.cause
                const e = err as { code?: string; cause?: { code?: string } }
                if (e?.code === "23505" || e?.cause?.code === "23505") continue
                throw err
            }
        }
        return { ok: false, code: "db_error" }
    } catch (err) {
        console.error("[COIL_CREATE_DB_ERROR]", dbErrorForLog(err))
        return { ok: false, code: "db_error" }
    }
}

export async function redeemCoilLink(linkCode: string, publicationId: string, manageToken: string): Promise<CoilRedeemResult> {
    const db = getDb()
    if (!db) return { ok: false, code: "publishing_unavailable" }

    try {
        const publication = await verifyPublication(db, publicationId, manageToken)
        if (!publication.ok) return { ok: false, code: publication.code }

        const links = await db.select({
            id: coilLinks.id,
            publicationA: coilLinks.publicationA,
            publicationB: coilLinks.publicationB
        })
            .from(coilLinks)
            .where(eq(coilLinks.linkCode, linkCode))
            .limit(1)

        if (links.length === 0) return { ok: false, code: "unknown_link_code" }
        const link = links[0]
        if (link.publicationB !== null) return { ok: false, code: "already_redeemed" }
        if (link.publicationA === publicationId) return { ok: false, code: "self_link" }

        // partner must still be LISTED (live + at/above the publish floor —
        // rows below a raised MIN_PUBLISH_PARTICIPANTS stay stored but
        // unlisted) and offer the same task in the same task version;
        // otherwise the code is unusable (unknown_link_code, matching the
        // listing's treat-as-unlinked rule) or refused with the mismatch
        const partners = await db.select({ taskName: publishedSessions.taskName, taskVersion: publishedSessions.taskVersion })
            .from(publishedSessions)
            .where(and(
                eq(publishedSessions.id, link.publicationA),
                isNull(publishedSessions.retractedAt),
                gte(publishedSessions.participantCount, MIN_PUBLISH_PARTICIPANTS)
            ))
            .limit(1)
        if (partners.length === 0) return { ok: false, code: "unknown_link_code" }
        // two versions of a task measure different things under the same
        // metric, so a class-to-class comparison across them is refused
        const mismatch = coilPartnerMismatchCode(partners[0], publication)
        if (mismatch) return { ok: false, code: mismatch }

        if (await isAlreadyLinked(db, publicationId)) return { ok: false, code: "already_linked" }

        // conditional update so a concurrent redeem of the same code loses
        // cleanly instead of overwriting
        const updated = await db.update(coilLinks)
            .set({ publicationB: publicationId, redeemedAt: new Date() })
            .where(and(eq(coilLinks.id, link.id), isNull(coilLinks.publicationB)))
            .returning({ id: coilLinks.id })
        if (updated.length === 0) return { ok: false, code: "already_redeemed" }

        return { ok: true, compareA: link.publicationA, compareB: publicationId }
    } catch (err) {
        console.error("[COIL_REDEEM_DB_ERROR]", dbErrorForLog(err))
        return { ok: false, code: "db_error" }
    }
}

// Coil state for a set of rankings listing rows, keyed by publication id.
// Redeemed link with a live partner -> { partnerId }; unredeemed link
// -> { partnerId: null }; retracted partner or no link -> absent (coil: null).
// Returns null when the lookup fails so callers degrade to coil: null.
export async function getCoilInfoByPublicationIds(publicationIds: string[]): Promise<Map<string, CoilListingInfo> | null> {
    const db = getDb()
    if (!db || publicationIds.length === 0) return null

    try {
        const partnerA = alias(publishedSessions, "coil_partner_a")
        const partnerB = alias(publishedSessions, "coil_partner_b")

        const links = await db.select({
            publicationA: coilLinks.publicationA,
            publicationB: coilLinks.publicationB,
            partnerALive: partnerA.id,
            partnerBLive: partnerB.id
        })
            .from(coilLinks)
            .leftJoin(partnerA, and(eq(partnerA.id, coilLinks.publicationA), isNull(partnerA.retractedAt), gte(partnerA.participantCount, MIN_PUBLISH_PARTICIPANTS)))
            .leftJoin(partnerB, and(eq(partnerB.id, coilLinks.publicationB), isNull(partnerB.retractedAt), gte(partnerB.participantCount, MIN_PUBLISH_PARTICIPANTS)))
            .where(or(inArray(coilLinks.publicationA, publicationIds), inArray(coilLinks.publicationB, publicationIds)))

        const map = new Map<string, CoilListingInfo>()
        for (const link of links) {
            if (link.publicationB === null) {
                // created, waiting for a partner to redeem
                map.set(link.publicationA, { partnerId: null })
                continue
            }
            // redeemed: each side shows the other, but only while the
            // partner is non-retracted (otherwise treat as unlinked)
            if (link.partnerBLive !== null) map.set(link.publicationA, { partnerId: link.publicationB })
            if (link.partnerALive !== null) map.set(link.publicationB, { partnerId: link.publicationA })
        }
        return map
    } catch (err) {
        console.error("[COIL_LISTING_DB_ERROR]", dbErrorForLog(err))
        return null
    }
}
