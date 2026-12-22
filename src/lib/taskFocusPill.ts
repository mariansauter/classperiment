// The task page's focus pill (v0.21.0): after the page was hidden during a
// run (another app, another tab, a locked screen), a small note at the
// bottom of the task says so ("This task noticed that the browser lost
// focus."). A task may hide it or give it its own words
// (TaskDefinition.focusPill): the inattentional-blindness task hides it,
// because the word "noticed" would sit beside the field while the students
// count, and a page hidden during a round already gets the task's own
// message. No React, no DOM: shared by the task page and the tests.

import type { TaskDefinition } from "./tasks/taskMetadata"

export type FocusPillOption = NonNullable<TaskDefinition["focusPill"]>

// The pill's words, or null when the task hides the pill. A task's own words
// come by message key where the task names one and the key exists (translate
// returns undefined for a missing key), else in the English label; without
// an option the platform's sentence (pages.task.focusWarning).
export function focusPillText(
    option: FocusPillOption | undefined,
    platformText: string,
    translate?: (key: string) => string | undefined
): string | null {
    if (option === "hidden") return null
    if (!option) return platformText
    const translated = option.labelKey && translate ? translate(option.labelKey) : undefined
    if (typeof translated === "string" && translated.trim() !== "") return translated
    return option.label.trim() !== "" ? option.label : platformText
}
