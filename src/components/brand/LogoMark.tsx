import React from "react"

// Mock-design brand mark: rounded square with a stylized neuron half-ring
// (five nodes arcing around a lit center). Inline SVG so it stays crisp at
// every size; colors are fixed to the mark's own palette, not theme tokens.
export const LogoMark = ({ className = "" }: { className?: string }) => {
    return (
        <svg
            viewBox="0 0 32 32"
            fill="none"
            aria-hidden="true"
            className={`h-8 w-8 shrink-0 ${className}`}
        >
            <rect width="32" height="32" rx="9" fill="#2563EB" />
            <g stroke="#ffffff" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" opacity="0.4">
                <path d="M16 16 L16 6 M16 16 L8 10 M16 16 L6 16 M16 16 L8 22 M16 16 L16 26" />
            </g>
            <path d="M16 6 L8 10 L6 16 L8 22 L16 26" fill="none" stroke="#ffffff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            <g fill="#ffffff">
                <circle cx="16" cy="6" r="2" />
                <circle cx="8" cy="10" r="2" />
                <circle cx="6" cy="16" r="2" />
                <circle cx="8" cy="22" r="2" />
                <circle cx="16" cy="26" r="2" />
            </g>
            <circle cx="16" cy="16" r="3.1" fill="#bcd8ff" />
        </svg>
    )
}
