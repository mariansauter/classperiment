import { create } from "zustand"
import { createJSONStorage, persist } from "zustand/middleware"
import { ServerConfig } from "./apiContract"
import { safeLocalStorage } from "./client/safeStorage"
import type { StudentAssignment } from "./assignment"
import type { StudentDemographics } from "./demographics"
import { generateUuid } from "./uid"

// Owner decision (2026-07-04): summary sharing ships pre-checked, pending the
// external UGo legal review — if the review disagrees, flip this one constant.
// Store defaults, resetState, and the consent-page checkbox all read it.
export const SHARE_SUMMARY_DEFAULT = true

export interface ExperimentState {
    clientId: string
    sessionCode: string
    consentAgreed: boolean
    shareSummary: boolean
    pseudonym: string | null
    demographics: StudentDemographics | null

    // Generic config payload
    activeConfig: ServerConfig | null
    results: any[] // Array of plugin-specific trials

    // rehearsal test lane (?test=1 on the join link): this run's pings and
    // summary carry isTest so the server keeps them out of class results
    testLane: boolean

    // the server accepted a summary of this session's current run from this
    // device. Kept across reloads: the completion link of an online sample
    // must not depend on a later re-send, which an ended or deleted session
    // refuses. A new run (instructor reset) clears it with the results
    summaryAccepted: boolean

    // the online-sample completion link (e.g. Prolific) that came with the
    // acknowledgement of that accepted summary. The session config carries
    // only hasCompletionLink, so this is the one place the result page finds
    // the link; it lives and dies with summaryAccepted
    completionUrl: string | null

    // the summaryId of the summary the server accepted (v0.24.0), stored with
    // summaryAccepted: a later visit of the result page does not send that
    // run again, while a repeat run (a new resultSummaryId) is still sent.
    // Null in a state stored before v0.24.0
    acceptedSummaryId: string | null

    // the summaryId of the finished run in results (v0.17.11): drawn once when
    // the run ends and kept with the results, so that every send of this run
    // (a reload of the result page, a retry, "send anyway") carries the same
    // id and the server sees a duplicate, never a new run that arrived after
    // the reveal. A new run (another task run, instructor reset) and leaving
    // the session clear it with the results
    resultSummaryId: string | null

    // set when a sync detected an instructor reset (new run id); the waiting
    // room shows a one-line notice until the task starts again, and a phone
    // that finds the task already running again shows it briefly before the
    // runner starts (task page)
    resetNotice: boolean

    // the versions the server assigned this device for the session's run
    // (v0.14.0, TaskAssignmentDesign): asked for when the task starts, kept
    // across reloads so the run goes on with the same versions, and cleared
    // with the run. Checked against the session and run before use
    assignment: StudentAssignment | null

    setSessionCode: (code: string) => void
    setConsentAgreed: (agreed: boolean) => void
    setShareSummary: (shareSummary: boolean) => void
    setPseudonym: (name: string | null) => void
    setDemographics: (demographics: StudentDemographics | null) => void
    setActiveConfig: (config: ServerConfig) => void
    updateConfigState: (updates: Partial<ServerConfig>) => void
    setTestLane: (testLane: boolean) => void
    setSummaryAccepted: (accepted: boolean, completionUrl?: string | null, summaryId?: string | null) => void
    recordTrials: (trials: any[]) => void
    // the stored summaryId of the finished run; a run stored before
    // v0.17.11 (results without an id) gets one here, once, and keeps it
    ensureResultSummaryId: () => string
    // v0.36.0: the stored run gets a new summaryId (sharing again after the
    // summary was taken back: the server refuses the id it deleted)
    renewResultSummaryId: () => void
    startNewRun: (updates: Partial<ServerConfig>) => void
    setResetNotice: (resetNotice: boolean) => void
    setAssignment: (assignment: StudentAssignment | null) => void
    resetState: () => void
}

// Only an http(s) link is ever used as the button's href; the server checks
// the same rule when the session is created
function toCompletionUrl(value: unknown): string | null {
    return typeof value === "string" && /^https?:\/\//i.test(value) ? value : null
}

// Version 1 (2026-10): the completion link left the session config, which
// now carries only hasCompletionLink, and moved next to summaryAccepted.
export const EXPERIMENT_STORE_VERSION = 1

// Brings a stored state from an earlier version up to date. A version-0
// state may still hold the link inside activeConfig: it is removed there
// and kept only if the server had already accepted this device's summary,
// which is exactly when the server would release it now.
export function migrateExperimentState(persistedState: unknown, version: number): unknown {
    if (version >= EXPERIMENT_STORE_VERSION || !persistedState || typeof persistedState !== "object") return persistedState

    const state = { ...(persistedState as Record<string, unknown>) }
    const activeConfig = state.activeConfig
    if (activeConfig && typeof activeConfig === "object") {
        const { completionUrl: legacyCompletionUrl, ...config } = activeConfig as Record<string, unknown>
        const legacyLink = toCompletionUrl(legacyCompletionUrl)
        state.activeConfig = legacyLink ? { ...config, hasCompletionLink: true } : config
        state.completionUrl = state.summaryAccepted === true ? legacyLink : null
    }
    return state
}

export const useExperimentStore = create<ExperimentState>()(
    persist(
        (set, get) => ({
            clientId: generateUuid(),
            sessionCode: "",
            consentAgreed: false,
            // students can untick; participation consent itself stays a
            // separate required checkbox
            shareSummary: SHARE_SUMMARY_DEFAULT,
            // local-only display name for gamification — never sent to the server
            pseudonym: null,
            demographics: null,
            activeConfig: null,
            results: [],
            testLane: false,
            summaryAccepted: false,
            completionUrl: null,
            acceptedSummaryId: null,
            resultSummaryId: null,
            resetNotice: false,
            assignment: null,

            setSessionCode: (code) => set({ sessionCode: code }),
            setAssignment: (assignment) => set({ assignment }),
            setConsentAgreed: (agreed) => set({ consentAgreed: agreed }),
            setShareSummary: (shareSummary) => set({ shareSummary }),
            setPseudonym: (name) => set({ pseudonym: name?.trim().slice(0, 24) || null }),
            setDemographics: (demographics) => set({ demographics }),
            setActiveConfig: (config) => set({ activeConfig: config }),
            setTestLane: (testLane) => set({ testLane }),
            // the link is stored only together with an acceptance
            setSummaryAccepted: (summaryAccepted, completionUrl, summaryId) => set({
                summaryAccepted,
                completionUrl: summaryAccepted ? toCompletionUrl(completionUrl) : null,
                acceptedSummaryId: summaryAccepted && typeof summaryId === "string" ? summaryId : null
            }),
            updateConfigState: (updates) => set((state) => {
                if (!state.activeConfig) {
                    return state
                }

                const hasChanges = Object.entries(updates).some(([key, value]) => (
                    state.activeConfig?.[key as keyof ServerConfig] !== value
                ))

                if (!hasChanges) {
                    return state
                }

                return {
                    activeConfig: { ...state.activeConfig, ...updates }
                }
            }),

            // a finished run: its trials and the summaryId every send of
            // this run carries (a repeat run is a new run and gets a new id)
            recordTrials: (trials) =>
                set((state) => ({
                    results: trials,
                    resultSummaryId: trials.length > 0 ? generateUuid() : null,
                    // an acceptance stored without its id (before v0.24.0)
                    // belongs to the run before this one, which keeps the
                    // new run from counting as delivered
                    acceptedSummaryId: state.summaryAccepted && !state.acceptedSummaryId
                        ? (state.resultSummaryId ?? "earlier-run")
                        : state.acceptedSummaryId
                })),

            ensureResultSummaryId: () => {
                const stored = get().resultSummaryId
                if (stored) return stored
                const created = generateUuid()
                set({ resultSummaryId: created })
                return created
            },

            renewResultSummaryId: () => set({ resultSummaryId: generateUuid() }),

            // Instructor reset: drop only the run (results and their summaryId,
            // whether the server accepted its summary, and the completion link
            // that came with that) and take over the new run's state. sessionCode,
            // consentAgreed, shareSummary and testLane stay, so the phone
            // needs no new join — which is what lets it continue while
            // joining is locked.
            startNewRun: (updates) =>
                set((state) => ({
                    results: [],
                    summaryAccepted: false,
                    completionUrl: null,
                    acceptedSummaryId: null,
                    resultSummaryId: null,
                    resetNotice: true,
                    // the new run assigns afresh
                    assignment: null,
                    activeConfig: state.activeConfig ? { ...state.activeConfig, ...updates } : state.activeConfig
                })),

            setResetNotice: (resetNotice) => set({ resetNotice }),

            resetState: () =>
                set((state) => ({
                    sessionCode: "",
                    consentAgreed: false,
                    shareSummary: SHARE_SUMMARY_DEFAULT,
                    activeConfig: null,
                    results: [],
                    testLane: false,
                    summaryAccepted: false,
                    completionUrl: null,
                    acceptedSummaryId: null,
                    resultSummaryId: null,
                    resetNotice: false,
                    assignment: null,
                    // Note: We deliberately do NOT wipe state.clientId
                    // so we recognize the same device returning; the same
                    // goes for state.pseudonym (device-level preference) and
                    // state.demographics, which prefill the next consent page
                    // so multi-task lectures don't re-ask the same questions
                })),
        }),
        {
            name: "cognimize-classroom-storage-v1",
            // never throws (safeStorage.ts): a browser that blocks storage or
            // a full storage keeps the state in this tab's memory instead of
            // failing every update (a failed write threw out of set())
            storage: createJSONStorage(() => safeLocalStorage),
            version: EXPERIMENT_STORE_VERSION,
            migrate: (persistedState, version) => migrateExperimentState(persistedState, version) as ExperimentState
        }
    )
)
