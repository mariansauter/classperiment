// Focus mode while a task runs (live task page and playground): the body
// attribute hides the global chrome on short landscape phones (globals.css),
// and keyboard focus leaves the header. Runners read Space and Enter from a
// window listener, so a still-focused header control (the menu button after
// a click or Escape, a nav link) would otherwise also receive every Space
// or Enter response: the menu would toggle, a link would navigate away.
export function enterTaskFocus(): () => void {
    document.body.setAttribute("data-task-focus", "true")
    const active = document.activeElement
    if (active instanceof HTMLElement && active.closest(".app-header")) active.blur()
    return () => document.body.removeAttribute("data-task-focus")
}

export function isTaskFocusActive(): boolean {
    return typeof document !== "undefined" && document.body.hasAttribute("data-task-focus")
}
