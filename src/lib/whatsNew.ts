import type { TaskLibraryCategoryId } from "./tasks/taskLibrary"

// The "What's new" note above the Create page's heading (v0.18.15). It has
// no expiry date: it stays until the instructor clicks "Got it" in this
// browser, which stores WHATS_NEW_ID under WHATS_NEW_STORAGE_KEY in
// localStorage, so later visits in this browser no longer show it.
//
// A later release retires or replaces the note by changing WHATS_NEW_ID:
// - replace: new texts under pages.instructor.whatsNew and a new id (for
//   example "2027-01"); every browser shows the new note once, because its
//   stored id no longer matches;
// - retire: set the id to null; the note is shown nowhere and stored values
//   are ignored (the texts can then go as well).
// 2026-11 (v0.20.8): the note for the thirteen experimental tasks of
// v0.19.1 to v0.20.8 (the 2026-10 note announced the 40 tasks up to v0.18.15)
// 2026-12 (v1.0.1): 1.0 is out, the open beta is complete and the source is
// public; the funding ended in 2026 and the operator has paid the running
// costs privately since January. The owner's texts of 2026-12-23: a title
// that is shown, three sentences in the first person, the operator's name
// and a link to the support page (the three switches below).
export const WHATS_NEW_ID: string | null = "2026-12"

// The current note speaks in the operator's first person: his name
// (SUPPORT_SIGNATURE) stands after the text. A later note in the usual
// neutral voice sets this to false.
export const WHATS_NEW_SIGNED = true
// The current note links to the support page, before the link to all news.
export const WHATS_NEW_SUPPORT_LINK = true
// The current note's title is its first statement ("Classperiment 1.0 is
// here") and is shown in bold before the text. The notes before had a title
// for screen readers only ("New in Classperiment"); a later note of that
// kind sets this to false.
export const WHATS_NEW_TITLE_VISIBLE = true

export const WHATS_NEW_STORAGE_KEY = "classperiment.whatsNew.dismissed"

// The categories the note names, by placeholder: every category of the list
// on the left that the deployed v0.12.7 did not have. Their names come from
// the rail's own keys (pages.instructor.library.categoryShort.<id>), so the
// note reads exactly as the list.
export const WHATS_NEW_CATEGORIES = {
    decisions: "judgement_decision",
    evaluation: "social_affective",
    emotion: "emotion_attention"
} as const satisfies Record<string, TaskLibraryCategoryId>

// true while the note is to be shown: a current note that this browser has
// not dismissed (an empty, unreadable or older stored id shows it)
export function shouldShowWhatsNew(storedValue: string | null, currentId: string | null = WHATS_NEW_ID): boolean {
    return currentId !== null && storedValue !== currentId
}
