import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Negative Priming": "Priming negativo",
        "You will see two numbers on the screen at the same time: one ": "Verás dos números a la vez en la pantalla: uno ",
        " (Target) and one ": " (objetivo) y otro ",
        "GRAY": "GRIS",
        " (Distractor).": " (distractor).",
        "Your task is to identify whether the ": "Tienes que decidir si el número ",
        " number is ODD or EVEN.": " es IMPAR o PAR.",
        "ONLY pay attention to the BLUE number.": "Fíjate SOLO en el número AZUL.",
        "BLUE": "AZUL",
        "ODD Target": "Objetivo IMPAR",
        "EVEN Target": "Objetivo PAR"
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Judge only the blue number: odd or even.": "Fíjate solo en el número azul: ¿impar o par?"
    }),
    summary: section({
        "Negative Priming": "Priming negativo",
        "NP RT - Control RT": "TR PN − TR control",
        "Control Trial RT": "TR en ensayos de control",
        "Negative Primed RT": "TR con priming negativo",
        "(Slower)": "(más lento)",
        "Time taken longer to respond to a previously ignored distractor": "Tiempo de más que se tarda en responder a un distractor que antes se ignoró"
    })
} satisfies TaskRuntimeCopyEntry
