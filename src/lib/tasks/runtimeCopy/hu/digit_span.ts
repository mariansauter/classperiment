import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Digit Memory Span": "Számterjedelem",
        // two sequences per length (2.0)
        "You will see short digit sequences, one digit at a time. Remember the digits and their order.": "Rövid számsorokat látsz, egyszerre egy számjegyet. Jegyezd meg a számjegyeket és a sorrendjüket.",
        "When the response field appears, enter the entire sequence using the on-screen buttons. Tap Delete last digit to correct a mistake. Tap Submit when you are ready.": "Amikor megjelenik a válaszmező, írd be az egész számsort a képernyőn lévő gombokkal. Ha hibáztál, koppints az „Utolsó számjegy törlése” gombra. Ha kész vagy, koppints a „Küldés” gombra.",
        "When the response field appears, enter the entire sequence using your keyboard or the on-screen buttons. Use Delete last digit or Backspace to correct a mistake. Press Submit or Enter when you are ready.": "Amikor megjelenik a válaszmező, írd be az egész számsort a billentyűzettel vagy a képernyőn lévő gombokkal. Ha hibáztál, használd az „Utolsó számjegy törlése” gombot vagy a Backspace billentyűt. Ha kész vagy, nyomd meg a „Küldés” gombot vagy az Enter billentyűt.",
        "When time runs out, the sequence entered so far will be scored automatically. Please do not take notes. You will receive two different sequences at each length.": "Ha lejár az idő, az addig beírt számsor számít válasznak. Ne jegyzetelj. Minden hosszúságból két különböző számsort kapsz.",
        "In one direction you enter the digits in the same order, in the other in reverse order. Each direction starts with a short practice sequence.": "Az egyik irányban ugyanabban a sorrendben írod be a számjegyeket, a másikban fordított sorrendben. Mindkét irány egy rövid gyakorló számsorral kezdődik.",
        "You enter the digits in the same order. A short practice sequence comes first.": "A számjegyeket ugyanabban a sorrendben írod be. Először egy rövid gyakorló számsor következik.",
        "You enter the digits in reverse order. A short practice sequence comes first.": "A számjegyeket fordított sorrendben írod be. Először egy rövid gyakorló számsor következik.",
        // one sequence per length (1.0), as before v0.13.1
        "You will see short digit sequences one digit at a time.": "Rövid számsorokat látsz, egyszerre egy számjegyet.",
        "Some trials ask you to repeat them ": "Ismételd meg a számsorokat: egyes próbákban ",
        "forward": "előre",
        "; others ask you to repeat them ": ", másokban ",
        "backward": "visszafelé",
        "After each sequence, enter the digits using the on-screen keypad or your number keys, then tap ": "Minden számsor után írd be a számjegyeket a képernyőn lévő gombokkal vagy a számbillentyűkkel, majd zárd le ezzel: ",
        "After each sequence, enter the digits by tapping the on-screen keypad, then tap ": "Minden számsor után írd be a számjegyeket a képernyőn lévő gombokkal, majd zárd le ezzel: ",
        " or press ": " vagy ",
        "Enter": "Enter",
        // matches the runner's Submit button label so the instructions
        // name the button the student will actually see
        "Submit": "Küldés"
    }, {
        "Total sequences: up to ": "Összes számsor: legfeljebb "
    }),
    runner: section({
        "Enter the digits in the same order. Example: 4–1–8 becomes 4–1–8.": "Írd be a számjegyeket ugyanabban a sorrendben. Példa: 4–1–8, a válasz 4–1–8.",
        "Enter the digits in reverse order. Example: 6–2 becomes 2–6.": "Írd be a számjegyeket fordított sorrendben. Példa: 6–2, a válasz 2–6.",
        "First a practice sequence. It is not scored.": "Először egy gyakorló számsor következik. Nem számít bele az eredménybe.",
        "Start practice": "Gyakorlás indítása",
        "Practice complete.": "Vége a gyakorlásnak.",
        "Start this direction": "Indítás ebben az irányban",
        "Recall forward": "Felidézés előre",
        "Recall backward": "Felidézés visszafelé",
        "Same order as shown.": "Ugyanabban a sorrendben, ahogy láttad.",
        "Reverse order: the last digit first.": "Fordított sorrendben: az utolsó számjeggyel kezdd.",
        "Enter the entire sequence": "Írd be az egész számsort",
        "Delete last digit": "Utolsó számjegy törlése",
        "I do not remember": "Nem emlékszem",
        "Enter a sequence or choose I do not remember.": "Írj be egy számsort, vagy válaszd a „Nem emlékszem” gombot.",
        "Sequence complete – submit now or correct it.": "Teljes a számsor. Küldd el, vagy javítsd ki.",
        "Time is up; response recorded.": "Lejárt az idő. A válaszodat rögzítettük.",
        "Paused.": "A feladat szünetel.",
        "The sequence was interrupted. A new sequence of the same length follows.": "A számsor megszakadt. Új, ugyanilyen hosszú számsor következik.",
        "The sequence was interrupted again. This direction ends here.": "A számsor újra megszakadt. Ez az irány itt véget ér."
    }),
    summary: section({
        "Correct Sequences": "Helyes számsorok",
        "Timeouts and Replacements": "Időtúllépések és pótolt számsorok",
        "Correct by Length": "Helyes számsorok hossz szerint",
        "no sequence correct": "nincs helyes számsor",
        "longest length mastered": "a leghosszabb is sikerült",
        "not administered": "nem szerepelt",
        "incomplete: provisional": "hiányos: előzetes érték",
        "below ": "kevesebb mint ",
        "at least ": "legalább ",
        "Forward: ": "Előre: ",
        "Backward: ": "Visszafelé: ",
        "Time ran out: ": "Lejárt az idő: ",
        "Replaced sequences: ": "Pótolt számsorok: "
    }, {
        " of ": " / "
    })
} satisfies TaskRuntimeCopyEntry
