import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Inhibition of Return": "Inhibición de retorno",
        "▲ Up": "▲ Arriba",
        "▼ Down": "▼ Abajo",
        "You will see three boxes on the screen. Keep your eyes on the center box.": "Verás tres recuadros en la pantalla. Mantén la mirada en el recuadro central.",
        "One of the outer boxes will briefly flash (the cue). ": "Uno de los recuadros de los lados parpadea un momento (la señal). ",
        "Ignore the flash": "No hagas caso del parpadeo",
        "Shortly after the flash, a triangle (the target) appears in the left or the right box, pointing up or down.": "Poco después del parpadeo aparece en el recuadro izquierdo o en el derecho un triángulo (el objetivo) que apunta hacia arriba o hacia abajo.",
        "Respond as quickly as possible to the direction of the triangle; the box it appears in does not matter.": "Indica lo más rápido posible hacia dónde apunta el triángulo; no importa en qué recuadro aparezca."
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Answer the direction of the triangle; ignore the flash and the box.": "Indica hacia dónde apunta el triángulo; no hagas caso del parpadeo ni del recuadro."
    }),
    summary: section({
        // established term, kept as-is in German
        "Inhibition of Return (IOR)": "Inhibición de retorno (IOR)",
        "Time relative difference (Cued vs Uncued)": "Diferencia de TR (señalado frente a no señalado)",
        "Cued RT - Uncued RT": "TR señalado − TR no señalado",
        "Uncued RT": "TR no señalado",
        "Cued RT": "TR señalado",
        "(Slower)": "(más lento)"
    })
} satisfies TaskRuntimeCopyEntry
