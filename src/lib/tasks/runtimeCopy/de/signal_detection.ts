import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Signal Detection Task": "Signalentdeckungs-Aufgabe",
        "You will see a square patch of visual static or noise, like an untuned television.": "Du siehst ein quadratisches Feld aus visuellem Rauschen, ähnlich wie bei einem nicht eingestellten Fernseher.",
        "On some trials, a very faint ": "In manchen Durchgängen ist ein sehr schwacher ",
        " will be hidden in the center of the noise. On other trials, it is just pure noise.": " in der Mitte des Rauschens verborgen. In anderen Durchgängen ist nur Rauschen zu sehen.",
        "Your task is to detect whether the target signal was PRESENT or ABSENT.": "Deine Aufgabe ist es zu entscheiden, ob das Zielsignal VORHANDEN oder NICHT VORHANDEN war.",
        "Example: the target at high visibility.": "Beispiel: So sieht der Zielreiz bei hoher Sichtbarkeit aus.",
        "← Noise Only": "← Nur Rauschen",
        "Signal Present →": "Signal vorhanden →"
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "A faint circle in the center → Signal, only noise → Noise.": "Ein schwacher Kreis in der Mitte → Signal, nur Rauschen → Rauschen."
    }),
    summary: section(
        {
            "Sensitivity (d-prime)": "Sensitivität (d')",
            "Criterion (c)": "Kriterium (c)"
        },
        {
            "Hit Rate: ": "Trefferquote: ",
            "FA Rate: ": "Falschalarmquote: "
        }
    )
} satisfies TaskRuntimeCopyEntry
