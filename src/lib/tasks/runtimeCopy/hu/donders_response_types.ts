import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Donders Response Types": "Donders-féle reakciótípusok",
        "You will complete three short blocks:": "A feladat három rövid blokkból áll:",
        "Simple RT:": "Egyszerű reakcióidő:",
        " press J (or Space) as soon as the blue circle appears. Other keys do nothing.": " nyomd meg a J (vagy a szóköz) billentyűt, amint megjelenik a kék kör. A többi billentyűnek nincs szerepe.",
        " tap the right (Go) button as soon as the blue circle appears. The left button does nothing.": " koppints a jobb oldali (Go) gombra, amint megjelenik a kék kör. A bal oldali gombnak nincs szerepe.",
        "Go / No-Go:": "Go / No-Go:",
        " press J for the blue circle. Do not press anything for the orange circle.": " kék körnél nyomd meg a J billentyűt. Narancssárga körnél ne nyomj meg semmit.",
        " tap the right (Go) button for the blue circle. Do not tap anything for the orange circle.": " kék körnél koppints a jobb oldali (Go) gombra. Narancssárga körnél ne koppints sehova.",
        "Choice RT:": "Választásos reakcióidő:",
        " press F for a left arrow (<) and J for a right arrow (>).": " balra mutató nyílnál (<) nyomd meg az F billentyűt, jobbra mutató nyílnál (>) a J billentyűt.",
        " tap the left button for a left arrow (<) and the right button for a right arrow (>).": " balra mutató nyílnál (<) koppints a bal oldali gombra, jobbra mutató nyílnál (>) a jobb oldali gombra.",
        "Each block starts with a short practice round that is not scored.": "Minden blokk rövid gyakorlással kezdődik, amely nem számít bele az eredménybe."
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Blue circle → Go. Orange circle → do nothing.": "Kék kör → Go. Narancssárga kör → ne nyomj meg semmit.",
        "< → left, > → right.": "< → bal oldal, > → jobb oldal."
    }),
    summary: section(
        {
            "Choice: ": "Választásos: ",
            "No-Go: ": "No-Go: "
        },
        {
            // the shared "Cost: " entry is a runner entry; the result tiles need their own
            "Cost: ": "Költség: "
        }
    )
} satisfies TaskRuntimeCopyEntry
