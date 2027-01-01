import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Trail Making": "İz sürme",
        "You will complete two short boards by tapping or clicking items in order.": "Ögelere doğru sırayla dokunarak ya da tıklayarak iki kısa panoyu tamamlayın.",
        "Part A:": "A bölümü:",
        " click the numbers in ascending order.": " Sayılara küçükten büyüğe doğru sırayla tıklayın.",
        " tap the numbers in ascending order.": " Sayılara küçükten büyüğe doğru sırayla dokunun.",
        "Part B:": "B bölümü:",
        " alternate between numbers and letters.": " Bir sayıya, bir harfe olmak üzere dönüşümlü ilerleyin.",
        "Each part times out after ": "Her bölüm için süre sınırı ",
        " seconds.": " saniyedir."
    }),
    runner: section({
        "Click 1 to 8 in order.": "1’den 8’e kadar sırayla basın.",
        "Alternate 1-A-2-B-3-C-4-D.": "Bir sayıya, bir harfe basın: 1-A-2-B-3-C-4-D.",
        "Board complete": "Pano tamamlandı",
        // the rule before a practice board of 4 or 6 circles and the reminder after a practice board with a wrong tap (v0.25.0)
        "Click 1 to 4 in order.": "1’den 4’e kadar sırayla basın.",
        "Click 1 to 6 in order.": "1’den 6’ya kadar sırayla basın.",
        "Alternate 1-A-2-B.": "Bir sayıya, bir harfe basın: 1-A-2-B.",
        "Alternate 1-A-2-B-3-C.": "Bir sayıya, bir harfe basın: 1-A-2-B-3-C.",
        "Tap the circles in order; the next one is always shown above the board.": "Dairelere sırayla basın; sıradaki daire her zaman panonun üstünde gösterilir."
    })
} satisfies TaskRuntimeCopyEntry
