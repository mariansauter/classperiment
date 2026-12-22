"use client"

import { useEffect, useState, type CSSProperties } from "react"
import { Check } from "lucide-react"

interface CelebrationParticle {
    left: string
    size: number
    tone: "primary" | "success"
    delay: string
    duration: string
    drift: string
}

const PARTICLES: CelebrationParticle[] = [
    { left: "6%", size: 7, tone: "primary", delay: "0.05s", duration: "1.5s", drift: "-10px" },
    { left: "16%", size: 5, tone: "success", delay: "0.25s", duration: "1.7s", drift: "14px" },
    { left: "28%", size: 8, tone: "success", delay: "0.1s", duration: "1.4s", drift: "-18px" },
    { left: "41%", size: 5, tone: "primary", delay: "0.35s", duration: "1.8s", drift: "10px" },
    { left: "53%", size: 7, tone: "success", delay: "0s", duration: "1.5s", drift: "16px" },
    { left: "64%", size: 6, tone: "primary", delay: "0.3s", duration: "1.6s", drift: "-12px" },
    { left: "75%", size: 8, tone: "primary", delay: "0.15s", duration: "1.4s", drift: "18px" },
    { left: "86%", size: 5, tone: "success", delay: "0.4s", duration: "1.7s", drift: "-14px" },
    { left: "93%", size: 6, tone: "primary", delay: "0.2s", duration: "1.5s", drift: "-8px" }
]

// Longest particle delay + duration is 2.2s; unmount just after everything rests.
const CELEBRATION_LIFETIME_MS = 2400

export function ResultCelebration() {
    const [isFinished, setIsFinished] = useState(false)
    // Reduced motion skips the overlay entirely; the globals.css media block
    // also disables the keyframes as a CSS-level fallback.
    const [prefersReducedMotion] = useState(() =>
        typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches)

    useEffect(() => {
        if (prefersReducedMotion) return
        const timer = window.setTimeout(() => setIsFinished(true), CELEBRATION_LIFETIME_MS)
        return () => window.clearTimeout(timer)
    }, [prefersReducedMotion])

    if (prefersReducedMotion || isFinished) return null

    return (
        <div className="celebration-overlay" aria-hidden="true">
            <div className="celebration-check">
                <Check className="h-6 w-6" strokeWidth={3} />
            </div>
            {PARTICLES.map((particle, index) => (
                <span
                    key={index}
                    className={`celebration-particle celebration-particle-${particle.tone}`}
                    style={{
                        left: particle.left,
                        width: particle.size,
                        height: particle.size,
                        "--celebration-delay": particle.delay,
                        "--celebration-duration": particle.duration,
                        "--celebration-drift": particle.drift
                    } as CSSProperties}
                />
            ))}
        </div>
    )
}
