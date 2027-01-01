import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Negative Priming": "Negatif hazırlama",
        "You will see two numbers on the screen at the same time: one ": "Ekranda aynı anda iki sayı görünür: biri ",
        " (Target) and one ": " (hedef), biri ",
        "GRAY": "GRİ",
        " (Distractor).": " (çeldirici).",
        "Your task is to identify whether the ": "Her denemede karar verin: ",
        " number is ODD or EVEN.": " sayı TEK mi, ÇİFT mi?",
        "ONLY pay attention to the BLUE number.": "YALNIZCA MAVİ sayıya dikkat edin.",
        "BLUE": "MAVİ",
        "ODD Target": "Hedef TEK",
        "EVEN Target": "Hedef ÇİFT"
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Judge only the blue number: odd or even.": "Yalnızca mavi sayıya göre yanıt verin: tek mi, çift mi?"
    }),
    summary: section({
        "Negative Priming": "Negatif hazırlama",
        "NP RT - Control RT": "Negatif hazırlama − kontrol",
        "Control Trial RT": "TS (kontrol)",
        "Negative Primed RT": "TS (negatif hazırlama)",
        "(Slower)": "(daha yavaş)",
        "Time taken longer to respond to a previously ignored distractor": "Önceki denemede dikkate alınmayan çeldirici hedef olduğunda gereken ek tepki süresi"
    })
} satisfies TaskRuntimeCopyEntry
