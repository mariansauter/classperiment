import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Four short judgement questions": "Négy rövid kérdés",
        "You read four invented short cases. In two cases you compare statements; in two cases you give a probability in percent. Please use only the information of the respective text and answer on your own.": "Négy rövid, kitalált esetet olvasol. Két esetben állításokat hasonlítasz össze, két esetben egy valószínűséget adsz meg százalékban. Mindig csak az adott szöveg információit használd, és válaszolj önállóan.",
        "Statements are meant literally: additional attributes remain open when a statement does not mention them. There is no time limit. You may skip any case. The explanation follows after the shared reveal.": "Az állításokat szó szerint értsd: amit egy állítás nem említ, az nyitott kérdés marad. Nincs időkorlát. Bármelyik esetet kihagyhatod. A magyarázat a közös megbeszélésen következik.",
        "How to respond": "Így válaszolj",
        "Choose a statement or type a percentage": "Válassz egy állítást, vagy írj be egy százalékértéket",
        "Total cases: 4": "Összes eset: 4"
    }),
    runner: section({
        "Case 1 of 2": "Eset: 1 / 2",
        "Which statement is more probable?": "Melyik állítás a valószínűbb?",
        "Statement 1": "1. állítás",
        "Statement 2": "2. állítás",
        "Both equally probable": "Mindkettő egyformán valószínű",
        "Then two probability questions": "Utána két kérdés valószínűségekről",
        "Continue": "Tovább",
        "Confirm answer": "Válasz megerősítése",
        "Confirm probability": "Valószínűség megerősítése",
        "Skip this case": "Eset kihagyása",
        "Your answers are saved.": "A válaszaidat elmentettük.",
        // material interface texts (v0.23): the German variant derives them from these keys
        "Two probability questions follow now.": "Most két kérdés következik valószínűségekről.",
        "Please enter a whole number from 0 to 100, or skip the case.": "Írj be egy egész számot 0 és 100 között, vagy hagyd ki az esetet."
    }, {
        "Part 1 · Compare statements · Case ": "1. rész · Állítások összehasonlítása · Eset: ",
        "Part 2 · Estimate probabilities · Case ": "2. rész · Valószínűségek becslése · Eset: ",
        " of 2": " / 2"
    }),
    summary: section({
        "Representativeness: conjunction and base rates": "Reprezentativitás: konjunkció és alaparány",
        "Part 1: comparing statements": "1. rész: állítások összehasonlítása",
        "Part 2: estimating probabilities": "2. rész: valószínűségek becslése",
        "Your answer: ": "A válaszod: ",
        "skipped / not answered": "kihagyva / nincs válasz",
        "Your probability": "Az általad megadott valószínűség",
        "Share given": "Arány a szövegben",
        "Deviation": "Eltérés",
        "matches the share given": "megegyezik a szövegben szereplő aránnyal",
        "pts": "százalékpont"
    })
} satisfies TaskRuntimeCopyEntry
