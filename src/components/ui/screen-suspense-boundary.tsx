import { Suspense } from "react"

// the screens' loading state: also shown while a task's runtime copy loads
export function ScreenSuspenseFallback() {
    return (
        <div className="flex flex-1 items-center justify-center p-4">
            <div
                aria-hidden="true"
                className="h-10 w-10 animate-spin rounded-full border-2 border-border/70 border-t-primary"
            />
        </div>
    )
}

export function ScreenSuspenseBoundary({
    children
}: {
    children: React.ReactNode
}) {
    return (
        <Suspense fallback={<ScreenSuspenseFallback />}>
            {children}
        </Suspense>
    )
}
