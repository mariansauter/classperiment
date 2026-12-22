// Credits of third-party stimulus material (v0.16.6), by task: the library
// entry, the instructions page and the result page show them in a short
// disclosure (components/tasks/MaterialCredits.tsx); NOTICE carries the same
// credit. Today only the AMP's OASIS photos.

import { AMP_MATERIAL_INFO, AMP_PHOTOS } from "./affectMisattributionMaterials"

export interface TaskMaterialCredits {
    // the kind of the material, which picks the disclosure's wording
    kind: "oasisPhotos"
    citation: string
    doi: string
    download: string
    retrieved: string
    entries: Array<{ id: string; theme: string; source: string }>
}

const CREDITS: Record<string, TaskMaterialCredits> = {
    affect_misattribution: {
        kind: "oasisPhotos",
        citation: AMP_MATERIAL_INFO.oasis.citation,
        doi: AMP_MATERIAL_INFO.oasis.doi,
        download: AMP_MATERIAL_INFO.oasis.download,
        retrieved: AMP_MATERIAL_INFO.retrieved,
        entries: AMP_PHOTOS.map((photo) => ({ id: photo.id, theme: photo.theme, source: photo.source }))
    }
}

export function getTaskMaterialCredits(taskName: string | null | undefined): TaskMaterialCredits | null {
    return taskName && Object.prototype.hasOwnProperty.call(CREDITS, taskName) ? CREDITS[taskName] : null
}
