// The task page's focus pill (v0.21.0, moved out of task-page.tsx): the
// note at the bottom of a running task after the page was hidden. Shown as
// before (no role, not focusable, pointer-events none: it never takes a tap
// meant for the task); nothing when the task hides it (text null, see
// taskFocusPill.ts). No imports, so tests/focusPill.test.ts renders it in
// node. v0.21.0: as wide as its words need, up to the page width less 1 rem
// a side (before, half the page: the German wrapped to four lines on a phone
// and covered more of the task), lines balanced.

export function FocusLostPill({ text }: { text: string | null }) {
    if (text === null) return null
    return (
        <div
            className="pointer-events-none absolute bottom-4 left-1/2 z-30 w-max max-w-[calc(100%-2rem)] -translate-x-1/2 rounded-full border border-amber-200/80 bg-amber-50/95 px-4 py-2 text-center text-xs font-medium text-amber-800 shadow-sm [text-wrap:balance]"
            data-focus-pill=""
        >
            {text}
        </div>
    )
}
