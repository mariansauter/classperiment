import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section(
        {
            "Visual Search Task": "Przeszukiwanie wzrokowe",
            "You will see two boxes side-by-side filled with colored shapes.": "Na ekranie pojawiają się obok siebie dwa pola z kolorowymi kształtami.",
            // segment-wise rewrite cannot move the German verb to the end
            // ("... den blauen Kreis zu finden"), so use the imperative
            "Your task is to find the ": "Znajdź ",
            "Exactly ONE of the boxes will contain a Blue Circle. Find it as quickly as possible without making mistakes.": "Niebieskie koło jest dokładnie w JEDNYM z tych pól. Znajdź je jak najszybciej, ale bez błędów.",
            "Blue Circle": "niebieskie koło",
            "The task starts with a short practice block of 6 trials.": "Na początku jest krótki blok treningowy (liczba prób: 6)."
        },
        {
            "Target is on Left": "Cel po lewej",
            "Target is on Right": "Cel po prawej",
            "(+6 practice)": "(+6 treningowych)"
        }
    ),
    runner: section({
        "Target is on Left": "Cel po lewej",
        "Target is on Right": "Cel po prawej"
    }),
    summary: section({
        "Feature Slope": "Nachylenie: cecha",
        "Conj. Slope": "Nachylenie: koniunkcja",
        "Gap Effect": "Różnica nachyleń",
        "ms/item": "ms/element"
    })
} satisfies TaskRuntimeCopyEntry
