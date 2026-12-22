// The two dates the privacy page names (German and English wording).
//
// PRIVACY_AS_OF: the day the page's current wording went live ("as of",
// "last updated"). Set it on the day of the deployment that changes the page.
//
// RESEARCH_CLAUSE_FROM: the day the research clause of section 3 took effect
// (v0.34.0). It is the day v0.34.0 went live: from then on a new session
// carries the mark the server stores class values under. Set it once, on
// that day; it never changes afterwards.
export const PRIVACY_AS_OF = {
    de: "11. Dezember 2026",
    en: "December 11, 2026"
} as const

export const RESEARCH_CLAUSE_FROM = {
    de: "11. Dezember 2026",
    en: "December 11, 2026"
} as const
