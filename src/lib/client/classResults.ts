"use client"

import { useEffect, useState } from "react"
import { type ClassResultsSnapshot, type ServerAck } from "../apiContract"

// Slow refresh while revealed: late summaries keep trickling in during the
// 10-minute grace window, so the student histogram should fill in — but at
// 300 students this must stay far below the 5s session-sync cadence.
const REFRESH_INTERVAL_MS = 30_000
const REFRESH_JITTER_MS = 5_000
// consecutive 404s before the session is treated as purged/expired — the
// hook then clears the snapshot and stops for good (mirrors sessionSync.ts)
const SESSION_GONE_THRESHOLD = 4

// "You vs the class" data for the student result page. Fetches once when the
// instructor reveals (the reveal flag arrives via the existing session sync),
// then refreshes slowly while the page stays open and visible. The server
// enforces the reveal gate independently; a 403 here simply clears the card.
export function useClassResults(sessionCode: string, revealed: boolean) {
    const [snapshot, setSnapshot] = useState<ClassResultsSnapshot | null>(null)

    useEffect(() => {
        if (!sessionCode || !revealed) {
            setSnapshot(null)
            return
        }

        let isCancelled = false
        let timeoutId: number | null = null
        let activeController: AbortController | null = null
        let hasSnapshot = false
        let notFoundStreak = 0
        let isSessionGone = false

        const scheduleNextFetch = () => {
            if (isCancelled || isSessionGone) return
            const jitteredDelay = REFRESH_INTERVAL_MS + Math.round(Math.random() * REFRESH_JITTER_MS)
            timeoutId = window.setTimeout(() => {
                void fetchSnapshot()
            }, jitteredDelay)
        }

        const fetchSnapshot = async () => {
            // background tabs skip the network round-trip but keep the loop alive
            if (document.hidden && hasSnapshot) {
                scheduleNextFetch()
                return
            }

            const controller = new AbortController()
            activeController = controller

            try {
                const response = await fetch(`/api/session?code=${sessionCode}&intent=classResults`, {
                    signal: controller.signal
                })
                const payload = await response.json() as ServerAck

                if (isCancelled) return

                if (response.status === 404) {
                    notFoundStreak += 1
                    if (notFoundStreak >= SESSION_GONE_THRESHOLD) {
                        // session purged or expired: retract the class picture
                        isSessionGone = true
                        hasSnapshot = false
                        setSnapshot(null)
                    }
                } else {
                    notFoundStreak = 0
                }

                if (response.ok && payload.ok && payload.classResults) {
                    hasSnapshot = true
                    setSnapshot(payload.classResults)
                } else if (response.status === 403) {
                    // instructor hid the results again
                    hasSnapshot = false
                    setSnapshot(null)
                }
            } catch {
                // best-effort: keep the last snapshot, retry on the next tick
            } finally {
                if (activeController === controller) {
                    activeController = null
                }
                scheduleNextFetch()
            }
        }

        void fetchSnapshot()

        return () => {
            isCancelled = true
            if (timeoutId !== null) {
                window.clearTimeout(timeoutId)
            }
            activeController?.abort()
        }
    }, [revealed, sessionCode])

    return snapshot
}
