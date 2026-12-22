import type { ComponentType } from "react"

// Icon arrives as a prop so no component identity is created during render
// (react-hooks/static-components); getTaskIcon only reads a static registry.
export function TaskIconGlyph({ icon: Icon, className }: { icon: ComponentType<{ className?: string, "aria-hidden"?: boolean }>, className?: string }) {
    return <Icon className={className} aria-hidden />
}
