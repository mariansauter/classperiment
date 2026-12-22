import type { ReactNode } from "react"
import { BookOpen } from "lucide-react"

// Server-rendered parts of the codebook pages (/<locale>/codebook and
// /<locale>/codebook/<task>, v0.25.0): the eyebrow, a section and one
// column of the class CSV.

export const codebookLinkClassName = "font-medium text-primary underline underline-offset-4 transition-colors hover:text-primary/80"

// the neutral eyebrow of the public pages (teach page), inlined because a
// server page cannot pass the icon component into the client component
export function CodebookEyebrow({ children }: { children: ReactNode }) {
    return (
        <div className="inline-flex items-center gap-2 rounded-full border border-border/80 bg-muted/30 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
            <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{children}</span>
        </div>
    )
}

export function CodebookSection({ id, title, children }: { id: string; title: string; children: ReactNode }) {
    return (
        <section aria-labelledby={id} className="space-y-4">
            <h2 id={id} className="scroll-mt-28 text-2xl font-semibold tracking-tight text-foreground">
                {title}
            </h2>
            {children}
        </section>
    )
}

// one column: its name as in the file, its type (and unit), an optional
// marker (only in some files) and its description or the "not yet
// described" mark. `lang` names the language of a description shown in
// English on a page in another language.
export function CodebookColumn({
    name,
    meta,
    marker,
    description,
    lang,
    children
}: {
    name: string
    meta: string
    marker?: string
    description?: string
    lang?: string
    children?: ReactNode
}) {
    return (
        <li className="rounded-2xl border border-border/80 bg-card px-4 py-3 shadow-sm">
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <code className="min-w-0 break-all font-mono text-sm font-semibold text-foreground">{name}</code>
                <span className="text-xs text-muted-foreground">{meta}</span>
                {marker && (
                    <span className="rounded-full border border-border/80 bg-muted/30 px-2 py-0.5 text-[11px] text-muted-foreground">{marker}</span>
                )}
            </div>
            {description && (
                <p {...(lang ? { lang } : {})} className="mt-1.5 text-sm leading-relaxed text-foreground/80">
                    {description}
                </p>
            )}
            {children}
        </li>
    )
}
