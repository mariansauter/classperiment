import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Mental Rotation (3D Objects)": "Mentale Rotation (3D-Objekte)",
        "You will see a pair of three-dimensional shapes.": "Du siehst ein Paar dreidimensionaler Formen.",
        "The shape on the right will be rotated. It might be the ": "Die Form rechts ist gedreht. Sie kann ",
        " object, just turned in space, or it might be a backward ": " Objekt sein, nur im Raum gedreht, oder ein ",
        " of the shape on the left.": " der linken Form.",
        "Identify whether the two shapes are the SAME or MIRROR versions.": "Entscheide, ob die beiden Formen GLEICHE oder SPIEGEL-Versionen sind.",
        "Respond as accurately as you can, and quickly.": "Antworte so richtig wie möglich und dabei zügig.",
        "Same Object": "Gleiches Objekt",
        "Mirror Object": "Gespiegeltes Objekt"
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Same if the right shape is only turned, Mirror if it is a mirror image.": "Gleich, wenn die rechte Form nur gedreht ist, Spiegelbild, wenn sie gespiegelt ist."
    }),
    summary: section({
        "3D Rotation Slope": "3D-Rotationssteigung",
        "Increase in RT per degree of rotation (Mental Rotation Engine Speed)": "RT-Anstieg pro Grad Rotation (Tempo der mentalen Rotation)",
        "ms/deg": "ms/Grad",
        "RT by Disparity (ms)": "RT nach Winkeldifferenz (ms)",
        "Errors by Disparity (%)": "Fehler nach Winkeldifferenz (%)"
    })
} satisfies TaskRuntimeCopyEntry
