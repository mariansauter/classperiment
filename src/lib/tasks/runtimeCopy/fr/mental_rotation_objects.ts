import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Mental Rotation (3D Objects)": "Rotation mentale (objets 3D)",
        "You will see a pair of three-dimensional shapes.": "Vous voyez deux formes en trois dimensions.",
        "The shape on the right will be rotated. It might be the ": "La forme de droite est tournée. Ce peut être ",
        " object, just turned in space, or it might be a backward ": " objet, simplement tourné dans l’espace, ou bien une ",
        " of the shape on the left.": " de la forme de gauche.",
        "Identify whether the two shapes are the SAME or MIRROR versions.": "Indiquez si les deux formes sont IDENTIQUES ou EN MIROIR.",
        "Respond as accurately as you can, and quickly.": "Cherchez d’abord à répondre juste, sans traîner pour autant.",
        "Same Object": "Même objet",
        "Mirror Object": "Objet en miroir"
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Same if the right shape is only turned, Mirror if it is a mirror image.": "Identique si la forme de droite est seulement tournée, Miroir si c’est son image en miroir."
    }),
    summary: section({
        "3D Rotation Slope": "Pente de rotation 3D",
        "Increase in RT per degree of rotation (Mental Rotation Engine Speed)": "Hausse du TR par degré de rotation (vitesse de la rotation mentale)",
        "ms/deg": "ms/°",
        "RT by Disparity (ms)": "TR selon l’angle (ms)",
        "Errors by Disparity (%)": "Erreurs selon l’angle (%)"
    })
} satisfies TaskRuntimeCopyEntry
