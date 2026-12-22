"use client"
// Image stimuli of a task (v0.16.6, the AMP's photos): the files live in a
// versioned folder under public/ (public/tasks/<task>/v<n>/, served with long
// cache headers, see next.config.js), so a new material version never mixes
// with a cached old one. Before a run starts every image is loaded and
// decoded (HTMLImageElement.decode()); a run never begins with a missing
// image or a placeholder. useImagePreload reports "loading", "ready" or
// "failed" with the files that failed, and retry() loads them again.
// The runner then mounts the images as hidden layers ahead of time, so the
// first showing never waits for a decode.

import { useCallback, useEffect, useRef, useState } from "react"

export type ImagePreloadStatus = "loading" | "ready" | "failed"

// a whole load may take this long before it counts as failed
export const IMAGE_PRELOAD_TIMEOUT_MS = 30_000

// loads and decodes one image; resolves with the element or rejects
export function loadImage(url: string, timeoutMs: number = IMAGE_PRELOAD_TIMEOUT_MS): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
        const image = new Image()
        let settled = false
        const timer = window.setTimeout(() => {
            if (settled) return
            settled = true
            reject(new Error(`timeout: ${url}`))
        }, timeoutMs)
        const done = (error?: Error) => {
            if (settled) return
            settled = true
            window.clearTimeout(timer)
            if (error) reject(error)
            else resolve(image)
        }
        image.decoding = "async"
        image.onerror = () => done(new Error(`failed: ${url}`))
        image.onload = () => {
            // decode() where the browser has it, so the bitmap is ready
            const decoded = typeof image.decode === "function" ? image.decode() : Promise.resolve()
            decoded.then(() => done(), () => done(new Error(`decode failed: ${url}`)))
        }
        image.src = url
    })
}

// every image of a run: the list of URLs that failed (empty when all loaded)
export async function preloadImages(urls: readonly string[], timeoutMs?: number): Promise<{ failed: string[]; images: Map<string, HTMLImageElement> }> {
    const images = new Map<string, HTMLImageElement>()
    const failed: string[] = []
    await Promise.all(urls.map(async (url) => {
        try {
            images.set(url, await loadImage(url, timeoutMs))
        } catch {
            failed.push(url)
        }
    }))
    return { failed: failed.sort(), images }
}

export function useImagePreload(urls: readonly string[]): { status: ImagePreloadStatus; failed: string[]; retry: () => void } {
    const [status, setStatus] = useState<ImagePreloadStatus>("loading")
    const [failed, setFailed] = useState<string[]>([])
    const [attempt, setAttempt] = useState(0)
    // the decoded images stay referenced for the whole run
    const keepRef = useRef<Map<string, HTMLImageElement>>(new Map())
    const key = urls.join("|")

    useEffect(() => {
        let cancelled = false
        void preloadImages(key.split("|").filter(Boolean)).then((result) => {
            if (cancelled) return
            keepRef.current = result.images
            setFailed(result.failed)
            setStatus(result.failed.length === 0 ? "ready" : "failed")
        })
        return () => {
            cancelled = true
        }
    }, [attempt, key])

    const retry = useCallback(() => {
        setStatus("loading")
        setFailed([])
        setAttempt((value) => value + 1)
    }, [])

    return { status, failed, retry }
}
