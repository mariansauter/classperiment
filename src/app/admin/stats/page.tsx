"use client"

// Operator-only usage dashboard (v0.7.0) plus the feedback inbox (v0.10.0).
// Deliberately OUTSIDE the [locale] tree: English-only, no i18n catalogs, not
// linked from any public navigation. It calls the ADMIN_TOKEN-gated
// /api/admin/usage and /api/admin/feedback; the token is entered once and kept
// in localStorage, sent only as an Authorization header (never a URL), so it
// never lands in server logs or browser history.

import { useCallback, useEffect, useRef, useState } from "react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

const TOKEN_KEY = "cogclass_admin_token"

type UsageStats = {
    generatedAtIso: string
    totals: { sessions: number; joined: number; started: number; finished: number; excluded: number; published: number }
    weekly: Array<{ week: string; sessions: number; finished: number }>
    tasks: Array<{ taskName: string; sessions: number; finished: number }>
    distribution: Array<{ bucket: string; sessions: number }>
    instructorCountries: Array<{ country: string; sessions: number }>
    studentCountries: Array<{ country: string; joins: number }>
    versions: Array<{ appVersion: string; sessions: number }>
    locales: Array<{ locale: string; sessions: number }>
}

type LoadState =
    | { kind: "idle" }
    | { kind: "loading" }
    | { kind: "ok"; stats: UsageStats }
    | { kind: "unauthorized" }
    | { kind: "db_unavailable" }
    | { kind: "error"; message: string }

function Metric({ label, value }: { label: string; value: number }) {
    return (
        <div className="rounded-2xl border border-border/80 bg-card p-4">
            <div className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</div>
            <div className="mt-1 font-mono text-3xl font-semibold tabular-nums text-foreground">{value.toLocaleString("en-US")}</div>
        </div>
    )
}

function BarList({ title, rows }: { title: string; rows: Array<{ label: string; value: number }> }) {
    const max = Math.max(1, ...rows.map((r) => r.value))
    return (
        <Card>
            <CardHeader><CardTitle className="text-base">{title}</CardTitle></CardHeader>
            <CardContent className="space-y-2">
                {rows.length === 0 && <p className="text-sm text-muted-foreground">No data yet.</p>}
                {rows.map((r) => (
                    <div key={r.label} className="grid grid-cols-[minmax(80px,150px)_1fr_44px] items-center gap-3 text-sm">
                        <span className="truncate font-medium text-foreground/80" title={r.label}>{r.label}</span>
                        <div className="h-2.5 overflow-hidden rounded-full bg-muted">
                            <div className="h-full rounded-full bg-primary" style={{ width: `${Math.max((r.value / max) * 100, 3)}%` }} />
                        </div>
                        <span className="text-right font-mono tabular-nums text-foreground">{r.value.toLocaleString("en-US")}</span>
                    </div>
                ))}
            </CardContent>
        </Card>
    )
}

// One row of the "feedback" table (src/lib/server/schema.ts) as it arrives
// over JSON: the timestamps are ISO strings here, not Date objects, which is
// why the drizzle $inferSelect type is deliberately not reused on the client.
type FeedbackItem = {
    id: string
    type: "bug" | "idea" | "other"
    message: string
    email: string | null
    page: string
    locale: string
    appVersion: string
    userAgent: string
    viewport: string
    touch: boolean
    createdAt: string
    doneAt: string | null
}

type FeedbackFilter = "open" | "done" | "all"

const FEEDBACK_FILTERS: FeedbackFilter[] = ["open", "done", "all"]

const FEEDBACK_BADGE: Record<FeedbackItem["type"], "destructive" | "default" | "secondary"> = {
    bug: "destructive",
    idea: "default",
    other: "secondary"
}

function describeFailure(status: number): string {
    if (status === 401) return "Token rejected. Check ADMIN_TOKEN in the server's .env.production."
    if (status === 503) return "No database configured on this server, so no feedback is stored."
    return `Request failed (${status})`
}

const MAILTO_SAFE = /^[^\s@?&%#=]+@[^\s@?&%#=]+\.[^\s@?&%#=]+$/

function FeedbackCard({ token }: { token: string }) {
    const [filter, setFilter] = useState<FeedbackFilter>("open")
    const [items, setItems] = useState<FeedbackItem[] | null>(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [busyId, setBusyId] = useState<string | null>(null)
    // the token field above stays editable after loading; requests read the
    // latest value without refetching the list on every keystroke
    const tokenRef = useRef(token)
    useEffect(() => { tokenRef.current = token }, [token])

    const authHeaders = () => ({ authorization: `Bearer ${tokenRef.current}` })

    // a slower, older request must not overwrite a newer filter's rows
    const loadSeq = useRef(0)
    const load = useCallback(async (status: FeedbackFilter) => {
        const mine = ++loadSeq.current
        setLoading(true)
        setError(null)
        try {
            const res = await fetch(`/api/admin/feedback?status=${status}`, { headers: { authorization: `Bearer ${tokenRef.current}` }, cache: "no-store" })
            if (mine !== loadSeq.current) return
            if (!res.ok) {
                setItems(null)
                setError(describeFailure(res.status))
                return
            }
            const body = await res.json()
            if (mine !== loadSeq.current) return
            setItems(body.items as FeedbackItem[])
        } catch {
            if (mine !== loadSeq.current) return
            setItems(null)
            setError("Network error.")
        } finally {
            if (mine === loadSeq.current) setLoading(false)
        }
    }, [])

    useEffect(() => { void load(filter) }, [load, filter])

    // PATCH/DELETE then reload: the list is small (≤ 500) and the server owns
    // done_at, so a refetch is simpler than mirroring the change locally
    const mutate = async (item: FeedbackItem, request: () => Promise<Response>) => {
        setBusyId(item.id)
        try {
            const res = await request()
            // 404 = already gone (deleted in another tab); the reload drops it
            if (!res.ok && res.status !== 404) {
                setError(describeFailure(res.status))
                return
            }
            await load(filter)
        } catch {
            setError("Network error.")
        } finally {
            setBusyId(null)
        }
    }

    const setDone = (item: FeedbackItem, done: boolean) =>
        mutate(item, () => fetch("/api/admin/feedback", {
            method: "PATCH",
            headers: { ...authHeaders(), "content-type": "application/json" },
            body: JSON.stringify({ id: item.id, done })
        }))

    const remove = (item: FeedbackItem) => {
        if (!window.confirm("Delete this feedback entry permanently?")) return
        void mutate(item, () => fetch(`/api/admin/feedback?id=${encodeURIComponent(item.id)}`, { method: "DELETE", headers: authHeaders() }))
    }

    const downloadCsv = async () => {
        try {
            const res = await fetch(`/api/admin/feedback?status=${filter}&format=csv`, { headers: authHeaders(), cache: "no-store" })
            if (!res.ok) {
                setError(describeFailure(res.status))
                return
            }
            const blob = await res.blob()
            const url = URL.createObjectURL(blob)
            const a = document.createElement("a")
            a.href = url
            a.download = "classperiment-feedback.csv"
            a.click()
            URL.revokeObjectURL(url)
        } catch {
            setError("Network error.")
        }
    }

    return (
        <Card>
            <CardHeader className="gap-3 space-y-0 sm:flex-row sm:items-start sm:justify-between">
                <div className="space-y-1">
                    <CardTitle className="text-base">Feedback</CardTitle>
                    <p className="text-xs text-muted-foreground">
                        Entries may contain an email address the sender volunteered. Delete them once processed — the privacy
                        policy promises at most 24 months.
                    </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                    <div role="group" aria-label="Filter feedback" className="flex gap-1">
                        {FEEDBACK_FILTERS.map((f) => (
                            <Button key={f} size="sm" variant={f === filter ? "default" : "outline"} aria-pressed={f === filter} onClick={() => setFilter(f)}>
                                {f}
                            </Button>
                        ))}
                    </div>
                    <Button size="sm" variant="outline" disabled={!items} onClick={() => void downloadCsv()}>Download CSV</Button>
                </div>
            </CardHeader>
            <CardContent className="space-y-3">
                {error && (
                    <p className="rounded-2xl border border-destructive/40 bg-destructive/5 p-3 text-sm text-destructive">{error}</p>
                )}
                {loading && !items && <p className="text-sm text-muted-foreground">Loading…</p>}
                {items && items.length === 0 && (
                    <p className="text-sm text-muted-foreground">No {filter === "all" ? "" : `${filter} `}entries.</p>
                )}
                {items && items.length > 0 && (
                    <p className="text-xs text-muted-foreground" aria-live="polite">
                        {items.length} {items.length === 1 ? "entry" : "entries"}{loading ? " · refreshing…" : ""}
                    </p>
                )}
                {items?.map((item) => {
                    const busy = busyId === item.id
                    return (
                        <article key={item.id} className="rounded-2xl border border-border/80 bg-card p-4">
                            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                                <Badge variant={FEEDBACK_BADGE[item.type]}>{item.type}</Badge>
                                <span>{new Date(item.createdAt).toLocaleString("en-US")}</span>
                                <span className="font-mono break-all">{item.page}</span>
                                <span>{item.locale}</span>
                                <span>v{item.appVersion}</span>
                                <span>{item.viewport}{item.touch ? " · touch" : ""}</span>
                                {item.doneAt && <span>done {new Date(item.doneAt).toLocaleString("en-US")}</span>}
                            </div>
                            <p className="mt-3 whitespace-pre-wrap break-words text-sm text-foreground">{item.message}</p>
                            {item.email && (
                                <p className="mt-2 text-sm">
                                    {/* mailto only for a plain address shape: the server pattern admits ?&= which could smuggle cc/body params */}
                                    {MAILTO_SAFE.test(item.email) ? (
                                        <a className="text-primary underline-offset-4 hover:underline" href={`mailto:${encodeURIComponent(item.email)}`}>{item.email}</a>
                                    ) : (
                                        <span className="break-all">{item.email}</span>
                                    )}
                                </p>
                            )}
                            <details className="mt-2 text-xs text-muted-foreground">
                                <summary className="cursor-pointer">User agent</summary>
                                <code className="mt-1 block break-all">{item.userAgent}</code>
                            </details>
                            <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                                <div className="flex items-center gap-2">
                                    <Checkbox
                                        id={`feedback-done-${item.id}`}
                                        checked={item.doneAt !== null}
                                        disabled={busy}
                                        onCheckedChange={(checked) => void setDone(item, checked === true)}
                                    />
                                    <Label htmlFor={`feedback-done-${item.id}`}>Done</Label>
                                </div>
                                <Button size="sm" variant="ghost" className="text-destructive hover:text-destructive" disabled={busy} onClick={() => remove(item)}>
                                    Delete
                                </Button>
                            </div>
                        </article>
                    )
                })}
            </CardContent>
        </Card>
    )
}

export default function AdminStatsPage() {
    const [token, setToken] = useState("")
    const [state, setState] = useState<LoadState>({ kind: "idle" })

    const load = useCallback(async (bearer: string) => {
        if (!bearer) return
        setState({ kind: "loading" })
        try {
            const res = await fetch("/api/admin/usage", { headers: { authorization: `Bearer ${bearer}` }, cache: "no-store" })
            if (res.status === 401) return setState({ kind: "unauthorized" })
            if (res.status === 503) return setState({ kind: "db_unavailable" })
            if (!res.ok) return setState({ kind: "error", message: `Request failed (${res.status})` })
            const body = await res.json()
            setState({ kind: "ok", stats: body.stats as UsageStats })
        } catch {
            setState({ kind: "error", message: "Network error." })
        }
    }, [])

    useEffect(() => {
        const saved = typeof window !== "undefined" ? window.localStorage.getItem(TOKEN_KEY) : null
        if (saved) {
            setToken(saved)
            void load(saved)
        }
    }, [load])

    const submit = () => {
        const trimmed = token.trim()
        window.localStorage.setItem(TOKEN_KEY, trimmed)
        void load(trimmed)
    }

    const downloadCsv = async () => {
        const res = await fetch("/api/admin/usage?format=csv", { headers: { authorization: `Bearer ${token.trim()}` }, cache: "no-store" })
        if (!res.ok) return
        const blob = await res.blob()
        const url = URL.createObjectURL(blob)
        const a = document.createElement("a")
        a.href = url
        a.download = "classperiment-usage.csv"
        a.click()
        URL.revokeObjectURL(url)
    }

    return (
        <main className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
            <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight text-foreground">Usage statistics</h1>
                    <p className="text-sm text-muted-foreground">Anonymous, aggregate — operator only. No personal data.</p>
                </div>
                {state.kind === "ok" && <Button variant="outline" onClick={() => void downloadCsv()}>Download CSV</Button>}
            </div>

            <Card className="mb-6">
                <CardContent className="flex flex-col gap-2 pt-6 sm:flex-row sm:items-end">
                    <div className="flex-1 space-y-1">
                        <Label htmlFor="admin-token">Admin token</Label>
                        <Input
                            id="admin-token"
                            type="password"
                            value={token}
                            autoComplete="off"
                            placeholder="ADMIN_TOKEN"
                            onChange={(e) => setToken(e.target.value)}
                            onKeyDown={(e) => { if (e.key === "Enter") submit() }}
                        />
                    </div>
                    <Button onClick={submit} disabled={!token.trim() || state.kind === "loading"}>
                        {state.kind === "loading" ? "Loading…" : "Load"}
                    </Button>
                </CardContent>
            </Card>

            {state.kind === "unauthorized" && (
                <p className="rounded-2xl border border-destructive/40 bg-destructive/5 p-4 text-sm text-destructive">
                    Token rejected. Check ADMIN_TOKEN in the server&apos;s .env.production.
                </p>
            )}
            {state.kind === "db_unavailable" && (
                <p className="rounded-2xl border border-amber-300/70 bg-amber-50/80 p-4 text-sm text-amber-900">
                    No database configured on this server, so no statistics are stored (this is normal in local development).
                </p>
            )}
            {state.kind === "error" && (
                <p className="rounded-2xl border border-destructive/40 bg-destructive/5 p-4 text-sm text-destructive">{state.message}</p>
            )}

            {state.kind === "ok" && (
                <div className="space-y-6">
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
                        <Metric label="Sessions" value={state.stats.totals.sessions} />
                        <Metric label="Joined" value={state.stats.totals.joined} />
                        <Metric label="Started" value={state.stats.totals.started} />
                        <Metric label="Finished" value={state.stats.totals.finished} />
                        <Metric label="Excluded" value={state.stats.totals.excluded} />
                        <Metric label="Published" value={state.stats.totals.published} />
                    </div>

                    <BarList title="Sessions per week" rows={state.stats.weekly.map((w) => ({ label: w.week, value: w.sessions }))} />

                    <div className="grid gap-6 lg:grid-cols-2">
                        <BarList title="Tasks (by sessions)" rows={state.stats.tasks.map((t) => ({ label: t.taskName, value: t.sessions }))} />
                        <BarList title="Students per session (finished)" rows={state.stats.distribution.map((d) => ({ label: d.bucket, value: d.sessions }))} />
                        <BarList title="Instructor country" rows={state.stats.instructorCountries.map((c) => ({ label: c.country, value: c.sessions }))} />
                        <BarList title="Student country (joins)" rows={state.stats.studentCountries.map((c) => ({ label: c.country, value: c.joins }))} />
                        <BarList title="App version" rows={state.stats.versions.map((v) => ({ label: v.appVersion, value: v.sessions }))} />
                        <BarList title="Instructor language" rows={state.stats.locales.map((l) => ({ label: l.locale, value: l.sessions }))} />
                    </div>

                    <p className="text-xs text-muted-foreground">
                        Generated {new Date(state.stats.generatedAtIso).toLocaleString("en-US")}. Countries are derived from the
                        network address at the moment of the request; the address itself is never stored or logged.
                    </p>

                    <FeedbackCard token={token.trim()} />
                </div>
            )}
        </main>
    )
}
