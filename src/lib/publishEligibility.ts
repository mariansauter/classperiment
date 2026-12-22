// Which sessions the rankings can list at all (v0.34.0: one place for the
// lecturer's own Publish and for the automatic, anonymous entry, so the
// automatic path never publishes what a lecturer could not publish by hand).
// The floor of ten persons and the fields of the form are checked by the
// callers; this file answers only "is this kind of session listed".

import { getAssignmentDesign, hasCondition } from "./assignment"
import { getTaskDefinition, getTaskHeadline } from "./tasks/taskMetadata"
import { acceptedTaskVersions, isCurrentTaskVersion } from "./taskVersionCompat"

export type PublishBlockCode =
    | "test_session"
    | "variant_not_ranked"
    | "task_version_outdated"
    | "headline_not_ranked"
    | "task_not_ranked"
    | "design_not_ranked"

export interface PublishBlock {
    code: PublishBlockCode
    // the English message of the API answer (the dashboard has its own texts per code)
    message: string
}

export function publishBlock(session: { taskName: string; taskVersion: string; config: unknown; isTest?: boolean }): PublishBlock | null {
    // Rehearsal sessions can NEVER reach the public rankings: synthetic
    // data under an institution's name would be reputationally fatal
    if (session.isTest) {
        return { code: "test_session", message: "This session contains simulated test data and cannot be published" }
    }
    // a session from before an update that gave the task a new version
    // would be stored under the old one, which the task's ranking no
    // longer lists
    if (!isCurrentTaskVersion(session.taskName, session.taskVersion)) {
        // a marked variant whose settings give it a version of its own
        // (v0.16.1: the font-size task's 45 s of recall; digit span's one
        // sequence per length): the rankings list the standard version only
        if (acceptedTaskVersions(session.taskName).includes(session.taskVersion)) {
            return { code: "variant_not_ranked", message: "This session runs a variant of the task with its own version, which the rankings do not list" }
        }
        return { code: "task_version_outdated", message: "This session ran an earlier version of the task, which the rankings no longer list" }
    }
    const definition = getTaskDefinition(session.taskName)
    // the rankings list one metric per task: a session whose settings
    // change the headline (digit span with the backward block only)
    // measured something else
    const headline = getTaskHeadline(definition, session.config as Record<string, unknown> | undefined)
    if (headline && !headline.isDefault) {
        return { code: "headline_not_ranked", message: "This session's headline is not the metric the rankings list" }
    }
    // v0.16.5: a task the rankings never list (the Gabor patches: the
    // nominal contrast measures the room's screens as much as the students)
    if (definition?.notRanked === true) {
        return { code: "task_not_ranked", message: "This task is not listed in the rankings" }
    }
    // a between-subjects session compares its groups; the rankings list
    // one value per class
    if (hasCondition(getAssignmentDesign(definition, session.config))) {
        return { code: "design_not_ranked", message: "This session compares randomly assigned groups, which the rankings do not list" }
    }
    return null
}
