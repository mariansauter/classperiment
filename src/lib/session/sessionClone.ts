import { readSessionMaterialLanguage } from "../tasks/material/sessionLanguage"
import { clampConfigToFields, getTaskDefinition, taskVersionForConfig, type TaskDefinition } from "../tasks/taskMetadata"

// What "Clone Session" takes over from the original session
export interface CloneSource {
    taskName: string
    config: unknown
    collectDemographics?: boolean
    feedbackUrl?: string
    completionUrl?: string
    materialLanguage?: string
}

export interface ClonedSessionPayload {
    taskName: string
    taskVersion: string
    config: Record<string, unknown>
    collectDemographics: boolean
    feedbackUrl?: string
    completionUrl?: string
    materialLanguage?: string
}

type CloneTaskDefinition = Pick<TaskDefinition, "taskVersion" | "configFields" | "validateConfig" | "versionFor">

// A clone runs the task as it is now: the current taskVersion of the task
// definition, and the original settings validated and clamped exactly like
// the create route does. Copying the old version would label results of a
// rebuilt task with the old version (and publish them under it); copying
// the old config unchecked would hand the new runner settings it does not
// know. For a task whose version did not change this only fills in settings
// added since. Null when the task no longer exists.
export function buildClonedSession(
    source: CloneSource,
    resolveTask: (taskName: string) => CloneTaskDefinition | undefined = getTaskDefinition
): ClonedSessionPayload | null {
    const definition = resolveTask(source.taskName)
    if (!definition) return null

    const config = clampConfigToFields(definition, definition.validateConfig(source.config))
    // v0.25: the material language as chosen, checked against the task as it
    // is now; a session without one (each device's own language, or created
    // before v0.25) clones without one
    const materialLanguage = readSessionMaterialLanguage(source.taskName, source.materialLanguage)
    return {
        taskName: source.taskName,
        // the version of these settings (digit span: by protocol)
        taskVersion: taskVersionForConfig(definition, config) ?? definition.taskVersion,
        config,
        collectDemographics: source.collectDemographics === true,
        // copied like the settings; the successor pointer is not copied
        feedbackUrl: source.feedbackUrl,
        completionUrl: source.completionUrl,
        ...(materialLanguage !== undefined ? { materialLanguage } : {})
    }
}
