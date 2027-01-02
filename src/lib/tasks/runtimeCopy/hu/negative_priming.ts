import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Negative Priming": "Negatív előfeszítés",
        "You will see two numbers on the screen at the same time: one ": "Egyszerre két számot látsz a képernyőn: az egyik ",
        " (Target) and one ": " (célinger), a másik ",
        "GRAY": "SZÜRKE",
        " (Distractor).": " (elterelő inger).",
        "Your task is to identify whether the ": "Döntsd el, hogy a ",
        " number is ODD or EVEN.": " szám PÁRATLAN vagy PÁROS.",
        "ONLY pay attention to the BLUE number.": "CSAK a KÉK számra figyelj.",
        "BLUE": "KÉK",
        "ODD Target": "PÁRATLAN célszám",
        "EVEN Target": "PÁROS célszám"
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Judge only the blue number: odd or even.": "Csak a kék számot nézd: páratlan vagy páros?"
    }),
    summary: section({
        "Negative Priming": "Negatív előfeszítés",
        "NP RT - Control RT": "RI: előfeszített − kontroll",
        "Control Trial RT": "RI (kontrollpróbák)",
        "Negative Primed RT": "RI (negatív előfeszítés)",
        "(Slower)": "(lassabb)",
        "Time taken longer to respond to a previously ignored distractor": "Ennyivel több idő kell a válaszhoz, ha az inger korábban figyelmen kívül hagyott elterelő inger volt"
    })
} satisfies TaskRuntimeCopyEntry
