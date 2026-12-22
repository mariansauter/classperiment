import { cn } from "@/lib/utils"

// The mark of a task that is still in testing (v0.28.0, owner decision 11 of
// the Create page redesign): a half-filled circle. Until v0.27 the status
// read "Experimental" and, where it had an icon, used the flask; but every
// task here is an experiment, so the word did not say "not yet tested", and
// the flask stands for an experiment as such. One drawing for every page:
// the outline in the text colour, the right half filled.
//
// With label: an image with that text alternative (the marker stands alone,
// as in the Create page's task rows). Without: decoration next to the
// written status.
export function InTestingIcon({ label, className }: { label?: string; className?: string }) {
    return (
        <svg
            viewBox="0 0 24 24"
            role={label ? "img" : undefined}
            aria-label={label}
            aria-hidden={label ? undefined : true}
            data-in-testing-icon=""
            className={cn("h-4 w-4 shrink-0", className)}
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            {label && <title>{label}</title>}
            <circle cx="12" cy="12" r="8.5" />
            <path d="M12 3.5a8.5 8.5 0 0 1 0 17Z" fill="currentColor" stroke="none" />
        </svg>
    )
}

// The status as a pill: the icon and the word (common.experimental.badge).
// Opaque ground, so a tinted row behind it never lowers the contrast of the
// small type (amber-900 on amber-50: 9.7:1).
export function InTestingBadge({ label, title, className }: { label: string; title?: string; className?: string }) {
    return (
        <span
            title={title}
            data-in-testing-badge=""
            className={cn(
                "inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full border border-amber-300 bg-amber-50 px-2 py-0.5 text-[11px] font-semibold leading-tight text-amber-900",
                className
            )}
        >
            <InTestingIcon className="h-3 w-3" />
            {label}
        </span>
    )
}
