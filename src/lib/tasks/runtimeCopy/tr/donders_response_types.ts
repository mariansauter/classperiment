import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Donders Response Types": "Donders tepki türleri",
        "You will complete three short blocks:": "Görev üç kısa bloktan oluşur:",
        "Simple RT:": "Basit TS:",
        " press J (or Space) as soon as the blue circle appears. Other keys do nothing.": " Mavi daire görünür görünmez J tuşuna (ya da boşluk tuşuna) basın. Diğer tuşların işlevi yoktur.",
        " tap the right (Go) button as soon as the blue circle appears. The left button does nothing.": " Mavi daire görünür görünmez sağdaki (Go) düğmeye dokunun. Soldaki düğmenin işlevi yoktur.",
        "Go / No-Go:": "Go / No-Go:",
        " press J for the blue circle. Do not press anything for the orange circle.": " Mavi dairede J tuşuna basın. Turuncu dairede hiçbir tuşa basmayın.",
        " tap the right (Go) button for the blue circle. Do not tap anything for the orange circle.": " Mavi dairede sağdaki (Go) düğmeye dokunun. Turuncu dairede hiçbir düğmeye dokunmayın.",
        "Choice RT:": "Seçmeli TS:",
        " press F for a left arrow (<) and J for a right arrow (>).": " Sola bakan ok (<) için F, sağa bakan ok (>) için J tuşuna basın.",
        " tap the left button for a left arrow (<) and the right button for a right arrow (>).": " Sola bakan ok (<) için soldaki, sağa bakan ok (>) için sağdaki düğmeye dokunun.",
        "Each block starts with a short practice round that is not scored.": "Her blok, sonuca dâhil edilmeyen kısa bir alıştırmayla başlar."
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Blue circle → Go. Orange circle → do nothing.": "Mavi daire → Go. Turuncu daire → hiçbir şeye basmayın.",
        "< → left, > → right.": "< → sol, > → sağ."
    }),
    summary: section(
        {
            "Choice: ": "Seçmeli: ",
            "No-Go: ": "No-Go: "
        },
        {
            // the shared "Cost: " entry is a runner entry; the result tiles need their own
            "Cost: ": "Maliyet: "
        }
    )
} satisfies TaskRuntimeCopyEntry
