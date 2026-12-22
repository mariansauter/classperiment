import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Dot Reaction Task": "Reazione ai punti",
        "Keep your eyes on the cross in the center of the screen.": "Tieni lo sguardo sulla croce al centro dello schermo.",
        "After a short wait of varying length a dot flashes up on the left or on the right, or two dots flash up at once, one on each side.": "Dopo una breve attesa, ogni volta diversa, compare per un attimo un punto a sinistra o a destra, oppure due punti insieme, uno per lato.",
        "Tap a side button as quickly as you can as soon as you see a dot, no matter where it is or how many there are.": "Appena vedi un punto, tocca un pulsante laterale il più velocemente possibile, non importa dove sia né quanti punti ci siano.",
        "Press the key as quickly as you can as soon as you see a dot, no matter where it is or how many there are.": "Appena vedi un punto, premi il tasto il più velocemente possibile, non importa dove sia né quanti punti ci siano.",
        "Use your dominant hand: always the same thumb on the same side button.": "Usa la mano dominante: sempre lo stesso pollice sullo stesso pulsante laterale.",
        "Use your dominant hand, always with the same finger.": "Usa la mano dominante, sempre con lo stesso dito.",
        "Sometimes no dot appears. Then do not respond.": "A volte non compare nessun punto. In quel caso non rispondere.",
        "Response Key": "Tasto di risposta",
        "[J] or space bar": "[J] o barra spaziatrice",
        "Tap one side button": "Tocca un pulsante laterale"
    }),
    runner: section({
        "Please press only when one or two dots appear.": "Premi solo quando compaiono uno o due punti.",
        "Respond as soon as a dot appears": "Rispondi appena compare un punto"
    }),
    summary: section({
        "Redundancy Gain": "Guadagno da ridondanza",
        "One dot minus two dots": "Un punto meno due punti",
        "One Dot": "Un punto",
        "Two Dots": "Due punti",
        "Both sides at once": "Entrambi i lati insieme",
        "Left:": "Sinistra:",
        "Right:": "Destra:",
        "mean": "media",
        "Too many responses without a dot or too many missed dots for a reliable result": "Troppe risposte senza punto o troppi punti mancati per un risultato affidabile"
    }, {
        "Missed: ": "Mancati: ",
        "False alarms: ": "Falsi allarmi: ",
        "Too early: ": "Troppo presto: "
    })
} satisfies TaskRuntimeCopyEntry
