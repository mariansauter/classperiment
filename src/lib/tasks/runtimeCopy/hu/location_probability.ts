import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Letter Search": "Betűkeresés",
        "Each screen shows one T among several Ls. The T lies on its side.": "Minden ábrán egy T van több L között. A T az oldalán fekszik.",
        "Find the T and decide which way its stem points.": "Keresd meg a T betűt, és döntsd el, merre mutat a szára.",
        "Stem points left": "A szár balra mutat",
        "Press F": "Nyomd meg az F billentyűt",
        "Tap the left button": "Koppints a bal oldali gombra",
        "Stem points right": "A szár jobbra mutat",
        "Press J": "Nyomd meg a J billentyűt",
        "Tap the right button": "Koppints a jobb oldali gombra",
        "Answer as quickly as you can without making mistakes.": "Válaszolj olyan gyorsan, ahogy csak tudsz, de hiba nélkül.",
        "A short message appears after a wrong or late answer.": "Hibás vagy késői válasz után rövid üzenet jelenik meg.",
        "Look at the cross in the middle before each screen.": "Minden ábra előtt a középen lévő keresztre nézz.",
        "Rest your thumbs on the outer half of the two buttons and hold your phone the same way until the end.": "Tedd a hüvelykujjaidat a két gomb külső felére, és a végéig tartsd ugyanúgy a telefont.",
        "Keep your fingers on F and J.": "Tartsd az ujjaidat az F és a J billentyűn.",
        "There are no breaks.": "Nincsenek szünetek."
    }),
    // the Preview is rewritten with the runner table, so its chip labels
    // ("Stem left/right") live here too
    runner: section({
        "Too slow": "Túl lassú",
        "One last question": "Még egy utolsó kérdés",
        "In which quarter did the T appear most often?": "Melyik negyedben jelent meg leggyakrabban a T?",
        "Choose that quarter. If you are not sure, guess.": "Válaszd ki azt a negyedet. Ha nem vagy biztos benne, tippelj.",
        "How sure are you?": "Mennyire vagy biztos benne?",
        "I guessed": "Tippeltem",
        "I had a feeling": "Volt egy megérzésem",
        "I am fairly sure": "Elég biztos vagyok benne",
        "Top left quarter": "Bal felső negyed",
        "Top right quarter": "Jobb felső negyed",
        "Bottom left quarter": "Bal alsó negyed",
        "Bottom right quarter": "Jobb alsó negyed",
        "Stem left": "Szár balra",
        "Stem right": "Szár jobbra"
    }),
    summary: section({
        "Your Advantage, Part 1": "Az előnyöd, 1. rész",
        "Other quarters minus your frequent quarter": "Többi negyed − a nálad gyakori negyed",
        "Frequent Quarter": "Gyakori negyed",
        "Other Quarters": "Többi negyed",
        "Part 1": "1. rész",
        "Advantage, Part 2": "Előny, 2. rész",
        "All quarters equally often": "Minden negyed egyformán gyakori",
        "Your Frequent Quarter": "A nálad gyakori negyed",
        // exact text node including its trailing space; the quarter name
        // follows in its own span
        "Your answer: ": "A válaszod: ",
        "No answer": "Nincs válasz",
        "Top left": "Bal felső",
        "Top right": "Jobb felső",
        "Bottom left": "Bal alsó",
        "Bottom right": "Jobb alsó",
        "Too many errors for a reliable effect": "Túl sok hiba, a hatás nem megbízható"
    })
} satisfies TaskRuntimeCopyEntry
