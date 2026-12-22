"use client"

import { useEffect, useRef, useState } from "react"
import { type ServerConfig } from "../apiContract"

// 5s base with ±1s random jitter: 300 students polling in lockstep behind one
// lecture-hall NAT would otherwise trip the per-IP rate limit.
const DEFAULT_SYNC_INTERVAL_MS = 5000
const SYNC_JITTER_MS = 1000
// consecutive 404s before a previously resolved session is treated as gone
// (e.g. the server was wiped) — the hook then stops polling for good
const SESSION_GONE_THRESHOLD = 4
// consecutive syncs without an answer of the server (network error, 5xx,
// 429) before the screens say that the connection is lost: about 15 s
const CONNECTION_LOST_THRESHOLD = 3
// "online" reaches every phone of a lecture hall at once: the sync that
// follows it waits up to 2 s
const ONLINE_SYNC_SPREAD_MS = 2000

export interface SessionSyncOptions {
    intervalMs?: number
    onSessionGone?: () => void
}

export interface SessionSyncState {
    // the server has not answered the last syncs, or the browser reports
    // that it is offline; cleared by the next answer
    connectionLost: boolean
}

export function useSessionStateSync(
    sessionCode: string,
    onConfig: (config: ServerConfig) => void,
    options: SessionSyncOptions = {}
): SessionSyncState {
    const { intervalMs = DEFAULT_SYNC_INTERVAL_MS, onSessionGone } = options
    const onConfigRef = useRef(onConfig)
    const onSessionGoneRef = useRef(onSessionGone)
    const [connectionLost, setConnectionLost] = useState(false)

    useEffect(() => {
        onConfigRef.current = onConfig
        onSessionGoneRef.current = onSessionGone
    }, [onConfig, onSessionGone])

    useEffect(() => {
        if (!sessionCode) return

        let isCancelled = false
        let timeoutId: number | null = null
        let activeController: AbortController | null = null
        let notFoundStreak = 0
        let failureStreak = 0
        let isSessionGone = false

        const scheduleSync = (delayMs: number) => {
            if (isCancelled || isSessionGone) return
            if (timeoutId !== null) window.clearTimeout(timeoutId)
            timeoutId = window.setTimeout(() => {
                timeoutId = null
                void sync()
            }, delayMs)
        }

        const scheduleNextSync = () => {
            const jitteredDelay = intervalMs + Math.round((Math.random() * 2 - 1) * SYNC_JITTER_MS)
            scheduleSync(Math.max(1000, jitteredDelay))
        }

        const sync = async () => {
            const controller = new AbortController()
            activeController = controller

            try {
                const response = await fetch(`/api/session?code=${sessionCode}&intent=sync`, {
                    signal: controller.signal
                })
                const payload = await response.json()

                if (isCancelled) return

                // an answer of the server (a 404 too): the connection holds;
                // 5xx and 429 count as no answer
                if (response.status >= 500 || response.status === 429) {
                    failureStreak += 1
                    if (failureStreak >= CONNECTION_LOST_THRESHOLD) setConnectionLost(true)
                } else {
                    failureStreak = 0
                    setConnectionLost(false)
                }

                if (response.status === 404) {
                    notFoundStreak += 1
                    if (notFoundStreak >= SESSION_GONE_THRESHOLD) {
                        isSessionGone = true
                        onSessionGoneRef.current?.()
                    }
                } else {
                    notFoundStreak = 0
                }

                if (response.ok && payload.ok && payload.serverConfig) {
                    onConfigRef.current(payload.serverConfig)
                }
            } catch (error) {
                if ((error as Error).name === "AbortError") {
                    return
                }

                // Best-effort sync only; a run of failures is shown as a
                // lost connection (an error page of the proxy is no JSON)
                if (!isCancelled) {
                    failureStreak += 1
                    if (failureStreak >= CONNECTION_LOST_THRESHOLD) setConnectionLost(true)
                }
            } finally {
                if (activeController === controller) {
                    activeController = null
                }

                scheduleNextSync()
            }
        }

        // the browser knows first: offline is shown at once, and when the
        // network is back the next sync comes early
        const handleOffline = () => setConnectionLost(true)
        const handleOnline = () => {
            if (activeController === null) scheduleSync(Math.round(Math.random() * ONLINE_SYNC_SPREAD_MS))
        }
        window.addEventListener("offline", handleOffline)
        window.addEventListener("online", handleOnline)

        void sync()

        return () => {
            isCancelled = true
            window.removeEventListener("offline", handleOffline)
            window.removeEventListener("online", handleOnline)
            if (timeoutId !== null) {
                window.clearTimeout(timeoutId)
            }
            activeController?.abort()
        }
    }, [intervalMs, sessionCode])

    return { connectionLost }
}
