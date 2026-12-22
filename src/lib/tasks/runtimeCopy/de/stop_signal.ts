import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Stop Signal Task": "Stop-Signal-Aufgabe",
        "Most of the time you will respond to the direction of the arrow as quickly as possible.": "Meistens reagierst du so schnell wie möglich auf die Richtung des Pfeils.",
        "On some trials a ": "In manchen Durchgängen erscheint kurz nach dem Pfeil ein ",
        " signal will appear shortly after the arrow. If that happens, try to withhold your response.": "-Signal. Wenn das passiert, versuche deine Reaktion zu unterdrücken.",
        " stop trials expected)": " erwartete Stop-Durchgänge)"
    }),
    summary: section(
        {
            "Approx. SSRT": "Ungef. SSRT",
            "Stop Success": "Stopp-Erfolg"
        },
        {
            "Mean SSD: ": "Mittlere SSD: "
        }
    )
} satisfies TaskRuntimeCopyEntry
