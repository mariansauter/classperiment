"use client"

// Video player of the lecturer page: a native <video> served from our own
// server, no third-party player. The video file itself is not requested
// before the visitor presses play (preload="none"); poster, captions and
// chapter markers are small files that load with the page from the same
// server. Chapter list and transcript are built from the WebVTT files.
import { type SyntheticEvent, useEffect, useId, useRef, useState } from "react"
import { useTranslations } from "next-intl"
import { ChevronDown, VideoOff } from "lucide-react"

import { ANALYTICS_EVENTS, track } from "@/lib/analytics"
import type { TutorialVideoId } from "@/lib/tutorials"
import { cn } from "@/lib/utils"
import { findActiveCueIndex, formatTimestamp, groupCuesIntoParagraphs, parseVtt, type VttCue } from "@/lib/webvtt"

export interface VideoPlayerProps {
    // analytics name of the video (video_play / video_complete)
    videoId: "promo" | TutorialVideoId
    // the language of the recording actually played (mediaLocale() of the
    // page locale: de or en today; a page in another language plays the
    // English one). The video events report this, not the page language.
    lang: string
    src: string
    poster: string
    captionsSrc: string
    chaptersSrc?: string
    title: string
    // true where the player is not in the server's HTML but mounted later, on
    // a click (the start page). See the catch-up effect below.
    mountedOnDemand?: boolean
}

type TranscriptState =
    | { status: "idle" | "loading" | "error" }
    | { status: "ready"; paragraphs: string[] }

// a hung connection must not leave the transcript stuck in "loading"
const REQUEST_TIMEOUT_MS = 15000

export function VideoPlayer(props: VideoPlayerProps) {
    // Keyed by source: after a locale switch React would otherwise keep the
    // old <video>, which does not reload when only its <source> child changes,
    // together with the chapters and transcript of the other language.
    return <VideoPlayerInstance key={`${props.videoId}:${props.lang}:${props.src}`} {...props} />
}

function VideoPlayerInstance({ videoId, lang, src, poster, captionsSrc, chaptersSrc, title, mountedOnDemand = false }: VideoPlayerProps) {
    const t = useTranslations("pages.teach.player")
    const baseId = useId()
    const chaptersTitleId = `${baseId}-chapters`

    const groupRef = useRef<HTMLDivElement>(null)
    const frameRef = useRef<HTMLDivElement>(null)
    const videoRef = useRef<HTMLVideoElement>(null)
    const noticeRef = useRef<HTMLDivElement>(null)
    const detailsRef = useRef<HTMLDetailsElement>(null)
    const playTrackedRef = useRef(false)
    // set when the error arrives while the keyboard focus is inside the player
    const focusNoticeRef = useRef(false)

    const [unavailable, setUnavailable] = useState(false)
    const [chapters, setChapters] = useState<VttCue[]>([])
    const [activeChapter, setActiveChapter] = useState(-1)
    const [transcript, setTranscript] = useState<TranscriptState>({ status: "idle" })
    // counts the transcript requests; 0 = the transcript was never opened
    const [transcriptAttempt, setTranscriptAttempt] = useState(0)

    useEffect(() => {
        if (!chaptersSrc) return
        const controller = new AbortController()
        const loadChapters = async () => {
            try {
                const response = await fetch(chaptersSrc, { signal: controller.signal })
                if (!response.ok) return
                const cues = parseVtt(await response.text())
                if (!controller.signal.aborted) setChapters(cues)
            } catch {
                // no chapter list is the fallback; the video itself still works
            }
        }
        void loadChapters()
        return () => controller.abort()
    }, [chaptersSrc])

    useEffect(() => {
        if (transcriptAttempt === 0) return
        let cancelled = false
        const controller = new AbortController()
        const timer = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS)
        const loadTranscript = async () => {
            try {
                const response = await fetch(captionsSrc, { signal: controller.signal })
                if (!response.ok) throw new Error(`transcript request failed: ${response.status}`)
                const paragraphs = groupCuesIntoParagraphs(parseVtt(await response.text()))
                if (cancelled) return
                // an answer without cues is not a transcript (e.g. an HTML error page)
                setTranscript(paragraphs.length > 0 ? { status: "ready", paragraphs } : { status: "error" })
            } catch {
                if (!cancelled) setTranscript({ status: "error" })
            } finally {
                window.clearTimeout(timer)
            }
        }
        void loadTranscript()
        return () => {
            cancelled = true
            window.clearTimeout(timer)
            controller.abort()
        }
    }, [transcriptAttempt, captionsSrc])

    const requestTranscript = () => {
        setTranscript({ status: "loading" })
        setTranscriptAttempt((attempt) => attempt + 1)
    }

    // Events that fire before hydration never reach React: a transcript opened
    // early would show "loading" forever, and an early playback error would
    // leave a dead player. Catch up once after mount.
    // Not for a player mounted on demand: its <video> is created with the
    // handlers attached, so no error can have been missed, and a video that
    // was just created reports NETWORK_NO_SOURCE until the browser has looked
    // at its <source> (one task later). Read at once, that is no error.
    useEffect(() => {
        if (!mountedOnDemand && videoRef.current?.networkState === HTMLMediaElement.NETWORK_NO_SOURCE) setUnavailable(true)
        if (detailsRef.current?.open) requestTranscript()
        // mountedOnDemand never changes for a mounted player, so this still runs once
    }, [mountedOnDemand])

    // the player disappears with the error; without this the focus would fall
    // back to <body> and the next Tab would start at the top of the page
    useEffect(() => {
        if (unavailable && focusNoticeRef.current) noticeRef.current?.focus()
    }, [unavailable])

    const handlePlay = () => {
        // pages hold several players: starting one silences the others
        document.querySelectorAll("video").forEach((other) => {
            if (other !== videoRef.current) other.pause()
        })
    }

    const handlePlaying = () => {
        // "playing" only fires once frames are shown, so a missing file is not
        // counted as a start. Once per mounted player: pause/resume and replays
        // are not new starts.
        if (playTrackedRef.current) return
        playTrackedRef.current = true
        track(ANALYTICS_EVENTS.videoPlay, { video: videoId, lang })
    }

    const handleEnded = () => {
        track(ANALYTICS_EVENTS.videoComplete, { video: videoId, lang })
    }

    const handleTimeUpdate = (event: SyntheticEvent<HTMLVideoElement>) => {
        if (chapters.length === 0) return
        // same index = same state, so React skips the re-render between chapters
        setActiveChapter(findActiveCueIndex(chapters, event.currentTarget.currentTime))
    }

    // With <source> children a missing file reports its error on the <source>,
    // not on the <video>; both handlers end up here.
    const handleError = () => {
        focusNoticeRef.current = Boolean(groupRef.current?.contains(document.activeElement))
        setUnavailable(true)
    }

    const seekToChapter = (index: number) => {
        const video = videoRef.current
        const chapter = chapters[index]
        if (!video || !chapter) return
        if (video.readyState >= HTMLMediaElement.HAVE_METADATA) {
            video.currentTime = chapter.start
        } else {
            // preload="none": before the first play there is nothing to seek in,
            // so the jump waits for the metadata that play() requests below
            video.addEventListener("loadedmetadata", () => {
                video.currentTime = chapter.start
            }, { once: true })
        }
        setActiveChapter(index)
        // on a phone the chapter list sits below the video: bring the video
        // back only when most of it is out of view, otherwise leave the page alone
        const frame = frameRef.current
        if (frame) {
            const rect = frame.getBoundingClientRect()
            const visible = Math.min(rect.bottom, window.innerHeight) - Math.max(rect.top, 0)
            if (visible < rect.height / 2) frame.scrollIntoView({ block: "start" })
        }
        video.play().catch(() => {
            // a missing file is reported by handleError; any other refusal
            // leaves the native controls for the visitor to press play
        })
    }

    const handleTranscriptToggle = (event: SyntheticEvent<HTMLDetailsElement>) => {
        if (!event.currentTarget.open) return
        // first open, or a retry after a failed request
        if (transcript.status === "idle" || transcript.status === "error") requestTranscript()
    }

    return (
        <div ref={groupRef} role="group" aria-label={title} className="space-y-4">
            {unavailable ? (
                <div
                    ref={noticeRef}
                    tabIndex={-1}
                    role="alert"
                    className="flex aspect-video w-full flex-col items-center justify-center gap-3 rounded-[24px] border border-border/80 bg-muted/30 px-6 py-6 text-center"
                >
                    <VideoOff className="h-8 w-8 text-muted-foreground" aria-hidden="true" />
                    <p className="max-w-md text-sm leading-relaxed text-muted-foreground">{t("unavailable")}</p>
                </div>
            ) : (
                // scroll-mt keeps the sticky header off the video after a chapter jump
                <div
                    ref={frameRef}
                    className="scroll-mt-28 overflow-hidden rounded-[24px] border border-border/80 bg-slate-950 shadow-[0_12px_32px_-24px_rgba(15,23,42,0.18)]"
                >
                    {/* aspect-video reserves the 16:9 box before the poster or the
                        metadata arrive, so the page does not jump */}
                    <video
                        ref={videoRef}
                        controls
                        playsInline
                        preload="none"
                        poster={poster}
                        aria-label={title}
                        className="block aspect-video w-full bg-slate-950"
                        onPlay={handlePlay}
                        onPlaying={handlePlaying}
                        onEnded={handleEnded}
                        onTimeUpdate={handleTimeUpdate}
                        onError={handleError}
                    >
                        <source src={src} type="video/mp4" onError={handleError} />
                        <track kind="captions" srcLang={lang} src={captionsSrc} label={t("captionsLabel")} default />
                    </video>
                </div>
            )}

            {!unavailable && chapters.length > 0 && (
                <div>
                    <h3 id={chaptersTitleId} className="text-sm font-semibold tracking-tight text-foreground">
                        {t("chaptersTitle")}
                    </h3>
                    {/* columns instead of a grid: the chapters read top to bottom.
                        The padding on each item keeps the focus ring inside its
                        column box; the negative margin re-aligns the list. */}
                    <ol aria-labelledby={chaptersTitleId} lang={lang} className="-mx-1 mt-1 gap-x-2 sm:columns-2">
                        {chapters.map((chapter, index) => {
                            const active = index === activeChapter
                            return (
                                <li key={`${chapter.start}-${index}`} className="break-inside-avoid p-1">
                                    <button
                                        type="button"
                                        aria-current={active ? "true" : undefined}
                                        onClick={() => seekToChapter(index)}
                                        className={cn(
                                            "flex min-h-[44px] w-full items-center gap-3 rounded-xl border px-3 py-2 text-left rtl:text-right text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                                            active
                                                ? "border-primary/40 bg-primary/5 font-semibold text-foreground"
                                                : "border-transparent text-foreground/80 hover:bg-muted/40"
                                        )}
                                    >
                                        <span className="min-w-[2.5rem] shrink-0 text-xs font-medium tabular-nums text-primary">
                                            {formatTimestamp(chapter.start)}
                                        </span>
                                        <span>{chapter.text}</span>
                                    </button>
                                </li>
                            )
                        })}
                    </ol>
                </div>
            )}

            {/* named group: the chevron must follow this disclosure only */}
            <details
                ref={detailsRef}
                className="group/transcript rounded-2xl border border-border/80 bg-card shadow-sm"
                onToggle={handleTranscriptToggle}
            >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-sm font-medium text-foreground marker:hidden [&::-webkit-details-marker]:hidden">
                    <span>{t("transcriptSummary")}</span>
                    <ChevronDown
                        className="h-4 w-4 text-muted-foreground transition-transform group-open/transcript:rotate-180"
                        aria-hidden="true"
                    />
                </summary>
                <div className="border-t border-border/70 px-4 py-4 text-sm leading-relaxed text-foreground/80">
                    {transcript.status === "ready" ? (
                        <div lang={lang} className="space-y-3">
                            {transcript.paragraphs.map((paragraph, index) => (
                                <p key={index}>{paragraph}</p>
                            ))}
                        </div>
                    ) : transcript.status === "error" ? (
                        <p role="alert" className="text-destructive">{t("transcriptError")}</p>
                    ) : (
                        <p role="status">{t("transcriptLoading")}</p>
                    )}
                </div>
            </details>
        </div>
    )
}
