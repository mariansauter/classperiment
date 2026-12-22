import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Change Detection Task": "Tarea de detección de cambios",
        "You will briefly see an array of colored squares.": "Durante un instante verás un conjunto de cuadrados de colores.",
        "Then, the screen will go blank for a short moment.": "Luego la pantalla se queda en blanco un momento.",
        "Another array of squares will appear. Your task is to decide if this second array is exactly the ": "Después aparece otro conjunto de cuadrados. Tienes que decidir si este segundo conjunto es exactamente ",
        " as the first, or if one square has a ": " que el primero o si un cuadrado tiene un color ",
        " color.": ".",
        "← Same": "← Igual",
        "Different →": "Diferente →"
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Same if every square kept its color, Different if one changed.": "Igual si todos los cuadrados mantienen su color; Diferente si uno ha cambiado."
    }),
    summary: section({
        "Visual WM Capacity": "Capacidad de memoria de trabajo visual",
        "Cowan's K Capacity": "Capacidad K de Cowan",
        "Set Size 2": "Conjunto de 2",
        "Set Size 4": "Conjunto de 4",
        "Set Size 6": "Conjunto de 6",
        "items": "elementos",
        // established abbreviation, kept as-is in German
        "ACC": "precisión"
    })
} satisfies TaskRuntimeCopyEntry
