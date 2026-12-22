import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Mental Rotation (3D Objects)": "Rotación mental (objetos 3D)",
        "You will see a pair of three-dimensional shapes.": "Verás dos figuras tridimensionales.",
        "The shape on the right will be rotated. It might be the ": "La figura de la derecha está girada. Puede ser ",
        " object, just turned in space, or it might be a backward ": " objeto, solo que girado en el espacio, o bien una ",
        " of the shape on the left.": " de la figura de la izquierda.",
        "Identify whether the two shapes are the SAME or MIRROR versions.": "Decide si las dos figuras son IGUALES o si una es la imagen ESPECULAR de la otra.",
        "Respond as accurately as you can, and quickly.": "Intenta no equivocarte, pero responde con rapidez.",
        "Same Object": "Mismo objeto",
        "Mirror Object": "Objeto especular"
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Same if the right shape is only turned, Mirror if it is a mirror image.": "Igual si la figura de la derecha solo está girada; En espejo si es su imagen especular."
    }),
    summary: section({
        "3D Rotation Slope": "Pendiente de rotación 3D",
        "Increase in RT per degree of rotation (Mental Rotation Engine Speed)": "Aumento del TR por cada grado de rotación (velocidad de la rotación mental)",
        "ms/deg": "ms/grado",
        "RT by Disparity (ms)": "TR por diferencia angular (ms)",
        "Errors by Disparity (%)": "Errores por diferencia angular (%)"
    })
} satisfies TaskRuntimeCopyEntry
