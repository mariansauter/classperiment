import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Psychomotor Vigilance Task": "Psikomotor vijilans görevi",
        "Keep watching the center of the screen.": "Gözlerinizi ekranın ortasından ayırmayın.",
        "After an unpredictable delay, a bright target will appear. Press ": "Ne kadar süreceği bilinmeyen bir beklemeden sonra parlak bir hedef görünür. Hedefi görür görmez ",
        "After an unpredictable delay, a bright target will appear. Tap either side button as quickly as you can.": "Ne kadar süreceği bilinmeyen bir beklemeden sonra parlak bir hedef görünür. Hedefi görür görmez yan düğmelerden birine olabildiğince hızlı dokunun.",
        " as quickly as you can.": " tuşuna olabildiğince hızlı basın.",
        "Response Key": "Yanıt tuşu",
        "[J] Respond": "[J] Yanıt ver",
        "Tap either side button": "Yan düğmelerden birine dokunun"
    }),
    runner: section({
        "Stay Ready": "Hazır bekleyin",
        "Respond": "Yanıt ver"
    }),
    summary: section({
        "Lapses": "Dikkat kopmaları",
        "RT Variability": "TS değişkenliği",
        "Slow Trials": "Yavaş denemeler",
        "RT ≥ 500ms": "TS ≥ 500 ms",
        "Short-Wait RT": "TS (kısa bekleme)",
        "Wait < 2.5s": "Bekleme < 2,5 sn",
        "Long-Wait RT": "TS (uzun bekleme)",
        "Wait ≥ 2.5s": "Bekleme ≥ 2,5 sn",
        "Wait-Time Effect": "Bekleme süresi etkisi",
        "Short − long wait": "Kısa − uzun bekleme",
        "Vigilance Decrement": "Vijilans düşüşü",
        "RT change per minute": "Dakika başına TS değişimi"
    })
} satisfies TaskRuntimeCopyEntry
