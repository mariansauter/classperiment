import { cn } from "@/lib/utils"

// The duration in the rows and starter tiles of /try (v0.29): the short span
// is what is seen ("6–9 Min.", "<1 Min."); a screen reader hears it with its
// label instead ("Bearbeitungszeit: 6–9 Min.", owner decision 2: no additions
// in the list). No hooks, so the server page and the client part share it.
export function RowDuration({ text, spoken, className }: { text: string | null; spoken: string | null; className?: string }) {
    if (!text) return null
    return (
        <span className={cn("shrink-0 whitespace-nowrap tabular-nums", className)}>
            <span aria-hidden={spoken ? true : undefined}>{text}</span>
            {spoken && <span className="sr-only">, {spoken}</span>}
        </span>
    )
}
