// Cookieless usage analytics (self-hosted Umami, mounted by
// components/analytics/UmamiScript.tsx). Custom events fire only at phase
// boundaries — never inside trial loops, timers, or runner key handlers — and
// carry at most the internal task name, the feedback category
// (bug/idea/other), or the video id and language of a video on /teach or
// /tutorials (promo, tutorial, tutorial-<slug>; de/en). No session codes, results,
// demographics, or free text ever enter an event payload.

export const ANALYTICS_EVENTS = {
    sessionCreate: "session_create",
    sessionStart: "session_start",
    sessionPublish: "session_publish",
    sessionCsv: "session_csv",
    coilLinkCreate: "coil_link_create",
    consentAccept: "consent_accept",
    taskPracticeDone: "task_practice_done",
    taskDone: "task_done",
    summarySent: "summary_sent",
    resultCsv: "result_csv",
    resultExit: "result_exit",
    tryStart: "try_start",
    feedbackSent: "feedback_sent",
    videoPlay: "video_play",
    videoComplete: "video_complete",
    // v0.20.11: the dashboard's news card (by placement) and the news page's two
    // links; no payload
    newsCardCreatedOpen: "news_card_created_open",
    newsCardCreatedDismiss: "news_card_created_dismiss",
    newsCardEndedOpen: "news_card_ended_open",
    newsCardEndedDismiss: "news_card_ended_dismiss",
    newsUpdateMail: "news_update_mail",
    newsFeedOpen: "news_feed_open"
} as const

export type AnalyticsEvent = (typeof ANALYTICS_EVENTS)[keyof typeof ANALYTICS_EVENTS]
export type AnalyticsEventData = Record<string, string | number | boolean>

interface UmamiTracker {
    track: (event: string, data?: AnalyticsEventData) => unknown
}

// Optional task name -> event payload; a missing name keeps the event
// payload-free instead of sending an empty string.
export function taskData(taskName?: string | null): AnalyticsEventData | undefined {
    return taskName ? { task: taskName } : undefined
}

// Safe no-op on the server and whenever the tracker is absent (env vars unset
// at build time, script blocked by the browser, or not loaded yet).
export function track(event: string, data?: AnalyticsEventData): void {
    if (typeof window === "undefined") return
    try {
        const umami = (window as Window & { umami?: UmamiTracker }).umami
        if (!umami || typeof umami.track !== "function") return
        void umami.track(event, data)
    } catch {
        // analytics must never break the app
    }
}
