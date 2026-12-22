import { NextRequest, NextResponse } from "next/server"

import { bearerMatches } from "@/lib/server/bearerAuth"
import { toCsv, csvResponse } from "@/lib/server/csv"
import {
    deleteFeedback,
    isValidFeedbackId,
    listFeedback,
    setFeedbackDone,
    type FeedbackStatusFilter
} from "@/lib/server/feedback"
import type { FeedbackRow } from "@/lib/server/schema"

export const dynamic = "force-dynamic"

// Operator-only feedback inbox (list / mark done / delete). Gated on the
// server's ADMIN_TOKEN exactly like /api/admin/usage; consumed by the admin
// feedback page. Rows carry no session codes or IP addresses (schema.ts).

// the shared constant-time check; an unset ADMIN_TOKEN authorises nobody
function isAuthorized(req: NextRequest): boolean {
    return bearerMatches(req.headers.get("authorization"), process.env.ADMIN_TOKEN)
}

const NO_STORE = { "cache-control": "no-store" }

const STATUS_FILTERS: readonly FeedbackStatusFilter[] = ["open", "done", "all"]

const CSV_COLUMNS = ["id", "type", "message", "email", "page", "locale", "app_version",
    "user_agent", "viewport", "touch", "created_at", "done_at"]

function toCsvRecords(rows: FeedbackRow[]): Array<Record<string, unknown>> {
    return rows.map((row) => ({
        id: row.id,
        type: row.type,
        message: row.message,
        email: row.email ?? "",
        page: row.page,
        locale: row.locale,
        app_version: row.appVersion,
        user_agent: row.userAgent,
        viewport: row.viewport,
        touch: row.touch ? "true" : "false",
        created_at: new Date(row.createdAt).toISOString(),
        done_at: row.doneAt ? new Date(row.doneAt).toISOString() : ""
    }))
}

function unauthorized() {
    return NextResponse.json({ ok: false, code: "unauthorized" }, { status: 401, headers: NO_STORE })
}

function unavailable() {
    return NextResponse.json(
        { ok: false, code: "database_unavailable", message: "Persistent storage is not configured on this server." },
        { status: 503, headers: NO_STORE }
    )
}

export async function GET(req: NextRequest) {
    if (!isAuthorized(req)) return unauthorized()

    const url = new URL(req.url)
    // no filter = everything; the UI passes one explicitly
    const status = url.searchParams.get("status") ?? "all"
    if (!(STATUS_FILTERS as readonly string[]).includes(status)) {
        return NextResponse.json({ ok: false, code: "invalid" }, { status: 400, headers: NO_STORE })
    }

    const rows = await listFeedback(status as FeedbackStatusFilter)
    if (rows === null) return unavailable()

    if (url.searchParams.get("format") === "csv") {
        const csv = toCsv(CSV_COLUMNS, toCsvRecords(rows))
        const res = csvResponse(csv, "classperiment-feedback.csv")
        res.headers.set("cache-control", "no-store")
        return res
    }

    return NextResponse.json({ ok: true, items: rows }, { headers: NO_STORE })
}

export async function PATCH(req: NextRequest) {
    if (!isAuthorized(req)) return unauthorized()

    const body = await req.json().catch(() => null)
    const id = body && typeof body === "object" ? (body as Record<string, unknown>).id : undefined
    const done = body && typeof body === "object" ? (body as Record<string, unknown>).done : undefined
    if (!isValidFeedbackId(id) || typeof done !== "boolean") {
        return NextResponse.json({ ok: false, code: "invalid" }, { status: 400, headers: NO_STORE })
    }

    const result = await setFeedbackDone(id, done)
    if (result === "unavailable") return unavailable()
    if (result === "not_found") {
        return NextResponse.json({ ok: false, code: "not_found" }, { status: 404, headers: NO_STORE })
    }
    return NextResponse.json({ ok: true }, { headers: NO_STORE })
}

export async function DELETE(req: NextRequest) {
    if (!isAuthorized(req)) return unauthorized()

    const id = new URL(req.url).searchParams.get("id")
    if (!isValidFeedbackId(id)) {
        return NextResponse.json({ ok: false, code: "invalid" }, { status: 400, headers: NO_STORE })
    }

    const result = await deleteFeedback(id)
    if (result === "unavailable") return unavailable()
    if (result === "not_found") {
        return NextResponse.json({ ok: false, code: "not_found" }, { status: 404, headers: NO_STORE })
    }
    return NextResponse.json({ ok: true }, { headers: NO_STORE })
}
