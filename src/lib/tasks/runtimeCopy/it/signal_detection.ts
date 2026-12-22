import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Signal Detection Task": "Detezione del segnale",
        "You will see a square patch of visual static or noise, like an untuned television.": "Vedrai un quadrato di rumore visivo, come la neve di un televisore non sintonizzato.",
        "On some trials, a very faint ": "In alcune prove, al centro del rumore, è nascosto un ",
        " will be hidden in the center of the noise. On other trials, it is just pure noise.": " molto tenue. In altre prove c’è solo rumore.",
        "Your task is to detect whether the target signal was PRESENT or ABSENT.": "Indica se il segnale bersaglio era PRESENTE o ASSENTE.",
        "Example: the target at high visibility.": "Esempio: il bersaglio ben visibile.",
        "← Noise Only": "← Solo rumore",
        "Signal Present →": "Segnale presente →"
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "A faint circle in the center → Signal, only noise → Noise.": "Un cerchio tenue al centro → Segnale, solo rumore → Rumore."
    }),
    summary: section(
        {
            "Sensitivity (d-prime)": "Sensibilità (d′)",
            "Criterion (c)": "Criterio (c)"
        },
        {
            "Hit Rate: ": "Tasso di hit: ",
            "FA Rate: ": "Tasso di falsi allarmi: "
        }
    )
} satisfies TaskRuntimeCopyEntry
