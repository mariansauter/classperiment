import { mediaLocale, type AppLocale } from "./locale"

// The tutorial series on /tutorials: one short video per question an
// instructor asks before, during or after a session, plus a clip for
// students. Titles, questions and summaries live in messages/*.json under
// pages.tutorials.videos.<slug>; this file holds what is not text.
//
// The slug is the anchor on the page (/tutorials#generalprobe) and part of
// the media file name. It is the same in both languages, so links from the
// app need no locale-specific anchors.

export const TUTORIAL_SLUGS = [
    "ablauf",
    "aufgabe",
    "generalprobe",
    "beamer",
    "studierende",
    "ergebnisse",
    "schiefgeht",
    "mehrere-aufgaben",
    "daten",
    "datenschutz",
    "studierenden-clip"
] as const

export type TutorialSlug = (typeof TUTORIAL_SLUGS)[number]

// Analytics name of a video (video_play / video_complete carry it). Video 1
// is the tutorial that /teach shows as well, so it keeps that page's name.
export type TutorialVideoId = "tutorial" | `tutorial-${Exclude<TutorialSlug, "ablauf">}`

export interface TutorialEntry {
    slug: TutorialSlug
    // position in the series as shown on the page (1-10 for instructors, 11
    // is the student clip)
    number: number
    audience: "instructors" | "students"
    // false until the recording exists in both languages: the page then shows
    // a placeholder instead of the player
    published: boolean
    // length of the published recording per language (each language is its
    // own recording, so the lengths differ)
    durationSeconds?: { de: number; en: number }
    // with chapter markers (chapters.vtt next to the video)
    hasChapters: boolean
}

export const TUTORIALS: readonly TutorialEntry[] = [
    { slug: "ablauf", number: 1, audience: "instructors", published: true, durationSeconds: { de: 208, en: 200 }, hasChapters: true },
    { slug: "aufgabe", number: 2, audience: "instructors", published: true, durationSeconds: { de: 115, en: 106 }, hasChapters: true },
    { slug: "generalprobe", number: 3, audience: "instructors", published: true, durationSeconds: { de: 94, en: 95 }, hasChapters: true },
    { slug: "beamer", number: 4, audience: "instructors", published: true, durationSeconds: { de: 113, en: 112 }, hasChapters: true },
    { slug: "studierende", number: 5, audience: "instructors", published: true, durationSeconds: { de: 117, en: 118 }, hasChapters: true },
    { slug: "ergebnisse", number: 6, audience: "instructors", published: true, durationSeconds: { de: 147, en: 144 }, hasChapters: true },
    { slug: "schiefgeht", number: 7, audience: "instructors", published: true, durationSeconds: { de: 121, en: 121 }, hasChapters: true },
    { slug: "mehrere-aufgaben", number: 8, audience: "instructors", published: true, durationSeconds: { de: 94, en: 90 }, hasChapters: true },
    { slug: "daten", number: 9, audience: "instructors", published: true, durationSeconds: { de: 126, en: 125 }, hasChapters: true },
    { slug: "datenschutz", number: 10, audience: "instructors", published: true, durationSeconds: { de: 124, en: 124 }, hasChapters: true },
    { slug: "studierenden-clip", number: 11, audience: "students", published: true, durationSeconds: { de: 53, en: 55 }, hasChapters: false }
]

export function tutorialVideoId(slug: TutorialSlug): TutorialVideoId {
    return slug === "ablauf" ? "tutorial" : `tutorial-${slug}`
}

// Self-hosted static files (not in git), one set per language. Video 1 keeps
// the file names it has on /teach. Recordings exist in de and en only; any
// other locale gets the English files (mediaLocale).
export function tutorialMediaUrl(slug: TutorialSlug, locale: string, extension: string): string {
    const base = slug === "ablauf" ? "classperiment-tutorial" : `classperiment-tutorial-${slug}`
    return `/media/${base}-${mediaLocale(locale)}.${extension}`
}

// the page in the reader's locale (it shows the English recording where no other exists)
export function tutorialHref(locale: AppLocale, slug?: TutorialSlug): string {
    return `/${locale}/tutorials${slug ? `#${slug}` : ""}`
}

// "4:08"; whole minutes and seconds, as on the player
export function formatTutorialDuration(totalSeconds: number): string {
    const seconds = Math.max(0, Math.round(totalSeconds))
    return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`
}

// the next video of the same audience, for the "Next: video n" link
export function nextTutorial(slug: TutorialSlug): TutorialEntry | null {
    const index = TUTORIALS.findIndex((entry) => entry.slug === slug)
    if (index < 0) return null
    const current = TUTORIALS[index]
    const next = TUTORIALS[index + 1]
    return next && next.audience === current.audience ? next : null
}
