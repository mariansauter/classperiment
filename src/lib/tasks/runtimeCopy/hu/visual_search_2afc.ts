import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section(
        {
            "Visual Search Task": "Vizuális keresési feladat",
            "You will see two boxes side-by-side filled with colored shapes.": "Két keretet látsz egymás mellett, tele színes alakzatokkal.",
            // segment-wise rewrite cannot move the German verb to the end
            // ("... den blauen Kreis zu finden"), so use the imperative
            "Your task is to find the ": "Keresd meg ezt az alakzatot: ",
            "Exactly ONE of the boxes will contain a Blue Circle. Find it as quickly as possible without making mistakes.": "A két keret közül pontosan EGYBEN van kék kör. Keresd meg olyan gyorsan, ahogy csak tudsz, de hiba nélkül.",
            "Blue Circle": "kék kör",
            "The task starts with a short practice block of 6 trials.": "A feladat rövid, 6 próbás gyakorlással kezdődik."
        },
        {
            "Target is on Left": "Célinger balra",
            "Target is on Right": "Célinger jobbra",
            "(+6 practice)": "(+6 gyakorló próba)"
        }
    ),
    runner: section({
        "Target is on Left": "Célinger balra",
        "Target is on Right": "Célinger jobbra"
    }),
    summary: section({
        "Feature Slope": "Meredekség, vonás",
        "Conj. Slope": "Meredekség, konjunkció",
        "Gap Effect": "Meredekségek különbsége",
        "ms/item": "ms/elem"
    })
} satisfies TaskRuntimeCopyEntry
