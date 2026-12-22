import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Psychomotor Vigilance Task": "Compito di vigilanza psicomotoria (PVT)",
        "Keep watching the center of the screen.": "Tieni lo sguardo al centro dello schermo.",
        "After an unpredictable delay, a bright target will appear. Press ": "Dopo un’attesa imprevedibile compare uno stimolo luminoso. Premi ",
        "After an unpredictable delay, a bright target will appear. Tap either side button as quickly as you can.": "Dopo un’attesa imprevedibile compare uno stimolo luminoso. Tocca uno dei due pulsanti laterali il più velocemente possibile.",
        " as quickly as you can.": " il più velocemente possibile.",
        "Response Key": "Tasto di risposta",
        "[J] Respond": "[J] Rispondi",
        "Tap either side button": "Tocca uno dei pulsanti laterali"
    }),
    runner: section({
        "Stay Ready": "Attendi lo stimolo",
        "Respond": "Rispondi"
    }),
    summary: section({
        "Lapses": "Lapsus",
        "RT Variability": "Variabilità dei TR",
        "Slow Trials": "Prove lente",
        "RT ≥ 500ms": "TR ≥ 500 ms",
        "Short-Wait RT": "TR attesa breve",
        "Wait < 2.5s": "Attesa < 2,5 s",
        "Long-Wait RT": "TR attesa lunga",
        "Wait ≥ 2.5s": "Attesa ≥ 2,5 s",
        "Wait-Time Effect": "Effetto dell’attesa",
        "Short − long wait": "Attesa breve − lunga",
        "Vigilance Decrement": "Calo di vigilanza",
        "RT change per minute": "Variazione del TR al minuto"
    })
} satisfies TaskRuntimeCopyEntry
