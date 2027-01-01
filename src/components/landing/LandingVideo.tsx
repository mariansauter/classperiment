"use client"

import { useRef, useState } from "react"
import { flushSync } from "react-dom"
import { Play } from "lucide-react"

import { VideoPlayer, type VideoPlayerProps } from "@/components/teach/VideoPlayer"

// The promo video of the start page. A whole lecture hall opens this page at
// once, so until the visitor asks for the video nothing of it is requested:
// only the poster image (lazy) and the play button are rendered. The player
// of /teach is mounted on the click, unchanged, and starts in place with its
// native controls; its events (video_play, video_complete) are the ones of
// /teach. "Read the transcript" mounts the player as well and opens its
// transcript, which loads the captions file then.

type Props = Omit<VideoPlayerProps, "videoId" | "chaptersSrc"> & {
    caption: string
    playLabel: string
    // accessible name of the play button: the visible label, the title and the length
    playName: string
    // "1:43"; null when the length of this recording is not known
    duration: string | null
    posterAlt: string
    transcriptLabel: string
}

export function LandingVideo({ caption, playLabel, playName, duration, posterAlt, transcriptLabel, ...player }: Props) {
    const [mounted, setMounted] = useState(false)
    const [posterFailed, setPosterFailed] = useState(false)
    const playerRef = useRef<HTMLDivElement>(null)

    // flushSync: the player is in the DOM before the handler returns, so
    // play() is called inside the click (browsers allow sound only then) and
    // the keyboard focus moves to the element that replaced the button
    const openPlayer = (then: "play" | "transcript") => {
        flushSync(() => setMounted(true))
        const root = playerRef.current
        if (!root) return
        if (then === "play") {
            const video = root.querySelector("video")
            video?.focus()
            video?.play().catch(() => {
                // a missing file is reported by the player; any other refusal
                // leaves the native controls for the visitor to press play
            })
        } else {
            const details = root.querySelector("details")
            if (details) {
                details.open = true
                details.querySelector("summary")?.focus()
            }
        }
    }

    return (
        <div className="flex w-full min-w-0 flex-col gap-3">
            {mounted ? (
                <div ref={playerRef}>
                    <VideoPlayer videoId="promo" mountedOnDemand {...player} />
                </div>
            ) : (
                <div className="keep-ltr relative aspect-video overflow-hidden rounded-[20px] bg-[#0B1437] [box-shadow:0_1px_2px_rgb(8_13_33/0.06),0_24px_48px_-20px_rgb(8_13_33/0.38)]">
                    {!posterFailed && (
                        // eslint-disable-next-line @next/next/no-img-element -- a plain lazy <img>: the poster is a self-hosted media file outside the build
                        <img
                            src={player.poster}
                            alt={posterAlt}
                            loading="lazy"
                            decoding="async"
                            onError={() => setPosterFailed(true)}
                            className="block h-full w-full object-cover"
                        />
                    )}
                    {/* the whole poster is the button; the pill sits where the poster's
                        own text leaves room (6.6 % and 3.5 % of the poster width) */}
                    <button
                        type="button"
                        aria-label={playName}
                        onClick={() => openPlayer("play")}
                        className="group absolute inset-0 flex items-end justify-start pb-[3.5%] pl-[6.6%] focus-visible:outline-none"
                    >
                        <span className="inline-flex h-12 max-w-full items-center gap-2.5 rounded-full bg-white pl-[7px] pr-4 text-[15.5px] font-semibold text-foreground shadow-[0_8px_20px_-8px_rgba(0,0,0,0.55)] ring-offset-[#0B1437] transition-colors duration-150 ease-out group-hover:bg-muted group-focus-visible:ring-2 group-focus-visible:ring-ring group-focus-visible:ring-offset-2">
                            <span aria-hidden="true" className="inline-flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-full bg-primary">
                                <Play className="ml-0.5 h-3.5 w-3.5 fill-white text-white" />
                            </span>
                            <span className="truncate">{playLabel}</span>
                            {duration && <span className="shrink-0 font-mono text-[13px] font-medium text-muted-foreground">{duration}</span>}
                        </span>
                    </button>
                </div>
            )}
            <div className="flex flex-wrap items-center justify-between gap-x-4 text-[14.5px] leading-normal">
                <p className="font-semibold text-foreground">{caption}</p>
                {/* after the player mounts, its own transcript disclosure takes over */}
                {!mounted && (
                    <button
                        type="button"
                        onClick={() => openPlayer("transcript")}
                        className="inline-flex min-h-11 items-center rounded-md font-medium text-primary underline-offset-4 transition-colors duration-150 ease-out hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                    >
                        {transcriptLabel}
                    </button>
                )}
            </div>
        </div>
    )
}
