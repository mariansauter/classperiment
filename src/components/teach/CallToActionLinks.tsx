import { buttonVariants } from "@/components/ui/button"
import type { AppLocale } from "@/lib/i18nRouting"
import { cn } from "@/lib/utils"

// "Create a session" / "Try the experiments" pair of the pages for
// instructors (/teach, /tutorials) and of the start page. Plain links, so
// server pages can use it. `linkClassName` restyles both links (the start
// page's two equal buttons); without it they look as on /teach.
export function CallToActionLinks({
    locale,
    createLabel,
    tryLabel,
    className,
    linkClassName
}: {
    locale: AppLocale
    createLabel: string
    tryLabel: string
    className?: string
    linkClassName?: string
}) {
    return (
        // stacked and full width on phones so neither label has to shrink or wrap at 360 px
        <div className={cn("flex flex-col gap-2 sm:flex-row", className)}>
            <a
                href={`/${locale}/instructor`}
                className={cn(buttonVariants({ size: "lg" }), "w-full sm:w-auto", linkClassName)}
            >
                {createLabel}
            </a>
            <a
                href={`/${locale}/try`}
                className={cn(buttonVariants({ variant: "outline", size: "lg" }), "w-full sm:w-auto", linkClassName)}
            >
                {tryLabel}
            </a>
        </div>
    )
}
