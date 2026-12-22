import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Mental Rotation (3D Objects)": "Rotazione mentale (oggetti 3D)",
        "You will see a pair of three-dimensional shapes.": "Vedrai una coppia di figure tridimensionali.",
        "The shape on the right will be rotated. It might be the ": "La figura a destra è ruotata. Rispetto a quella a sinistra può essere lo ",
        " object, just turned in space, or it might be a backward ": " oggetto, solo girato nello spazio, oppure la sua ",
        " of the shape on the left.": ".",
        "Identify whether the two shapes are the SAME or MIRROR versions.": "Indica se le due figure sono UGUALI o SPECULARI.",
        "Respond as accurately as you can, and quickly.": "Rispondi nel modo più preciso possibile, ma senza perdere tempo.",
        "Same Object": "Stesso oggetto",
        "Mirror Object": "Oggetto speculare"
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Same if the right shape is only turned, Mirror if it is a mirror image.": "Uguale se la figura a destra è solo ruotata, Speculare se è la sua immagine allo specchio."
    }),
    summary: section({
        "3D Rotation Slope": "Pendenza di rotazione 3D",
        "Increase in RT per degree of rotation (Mental Rotation Engine Speed)": "Aumento del TR per grado di rotazione (velocità della rotazione mentale)",
        "ms/deg": "ms/grado",
        "RT by Disparity (ms)": "TR per differenza angolare (ms)",
        "Errors by Disparity (%)": "Errori per differenza angolare (%)"
    })
} satisfies TaskRuntimeCopyEntry
