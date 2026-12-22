// Publishing policy shared by server validation, the instructor publish
// panel, and the public rankings page.

// Minimum participants before a class aggregate may be published (and before
// a published row is listed). Small-group aggregates are re-identifiable, so
// this is a privacy safeguard, not just a statistics threshold — it is also
// stated in the privacy policy (section 8). Do not change it without updating
// the policy text. Lowered 20 → 10 on 2026-06-11 for the 2026 testing/pilot
// phase (the participant count is always displayed alongside every published
// entry); PLANNED: raise again after December 2026. Raising is safe at any
// time — the listing filter uses this constant, so below-floor rows simply
// become unlisted while remaining stored and retractable.
export const MIN_PUBLISH_PARTICIPANTS = 10

// The participants a publication speaks for: the summaries that count (not
// quality-excluded, not after a closing reveal) AND carry a headline value.
// The published median, the class mean and the presenter come from those
// alone, so the floor above and the stored participant count use this
// number: a run that a task's own rule leaves without a value (a failed
// practice, too few usable answers) must not lift a class of four over the
// floor. valueCount is the number of usable headline values.
export function publishableParticipantCount(aggregates: {
    participantCount: number
    excludedCount?: number
    afterRevealCount?: number
    // v0.16.7: the repeated runs within afterRevealCount, which
    // participantCount never held
    afterRevealRepeatCount?: number
    distribution?: { values?: number[] | null; valueCount?: number } | null
}): number {
    const scored = aggregates.participantCount - (aggregates.excludedCount ?? 0) - ((aggregates.afterRevealCount ?? 0) - (aggregates.afterRevealRepeatCount ?? 0))
    const distribution = aggregates.distribution
    const valueCount = !distribution
        ? 0
        : typeof distribution.valueCount === "number" && Number.isFinite(distribution.valueCount)
            ? distribution.valueCount
            : (distribution.values ?? []).filter((value) => Number.isFinite(value)).length
    return Math.max(0, Math.min(scored, valueCount))
}

// Demographic bucket counts are only attached to a publication when at least
// this many students gave a real answer to the respective question ("prefer
// not to say" does not count); smaller counts stay session-local.
// Same privacy rationale (and policy section) as above. The live dashboard
// uses the same rule and also moves its counts only in steps of this many
// answers (toDashboardDemographics): a lower floor there would show single
// students' answers to the instructor, who knows who is present.
export const MIN_DEMOGRAPHICS_RESPONDENTS = 10

// Smallest demographic cell that may be published or shown on the dashboard:
// an age band chosen by fewer students is folded into the neighbouring band,
// a yes/no question with a smaller side is left out (see
// toPublishableDemographics).
export const MIN_DEMOGRAPHICS_CELL = 3

// Students only get the binned class histogram ("you vs the class") once this
// many scored summaries arrived: with fewer, single classmates are readable
// from the bins. Lower than the publish floor because the projector already
// shows the same histogram to the whole room during a live session — this
// only guards very small groups against 1:1 readability on personal devices.
export const MIN_CLASS_RESULTS_PARTICIPANTS = 5
