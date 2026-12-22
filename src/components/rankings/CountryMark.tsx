import { Globe } from "lucide-react"

import { INTERNATIONAL_COUNTRY_CODE } from "@/lib/autoPublishRules"

// The mark in front of an entry's name: the flag of its country, or a globe
// for "International" (v0.34.0: an automatic entry of a class whose students
// joined from several countries). `decorative` hides it from a screen
// reader where the name beside it says everything.
export function CountryMark({ code, name, decorative = false, className = "text-[15px]" }: { code: string; name: string; decorative?: boolean; className?: string }) {
    const label = decorative ? { "aria-hidden": true as const } : { role: "img" as const, "aria-label": name }
    if (code === INTERNATIONAL_COUNTRY_CODE) {
        return (
            <span {...label} className={`inline-flex shrink-0 text-muted-foreground ${className}`} data-country-mark="international">
                <Globe aria-hidden="true" className="h-[1.05em] w-[1.05em]" />
            </span>
        )
    }
    return <span {...label} className={`fi shrink-0 rounded-[2px] ${className} fi-${code.toLowerCase()}`} />
}
