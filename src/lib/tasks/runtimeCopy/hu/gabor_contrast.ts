import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (title, subtitle, instruction,
// start note, buttons, pause, "Keine Antwort erfasst.", "Richtig",
// "Richtig wäre:") in its du-form; the room sentence comes from the
// page's shared notice (pages.task.space).
export default {
    instructions: section({
        "Spot the Stripes": "Vedd észre a csíkokat",
        "Decide which way the stripes were tilted.": "Döntsd el, merre dőltek a csíkok.",
        "Look at the dot in the middle. Then a striped pattern appears very briefly. Choose tilted left or tilted right. If you are unsure, choose a direction anyway. Answer as soon as the two answer buttons appear.": "Nézd a középen lévő pontot. Ezután egy pillanatra megjelenik egy csíkos minta. Válaszd ki, hogy balra vagy jobbra dől. Ha nem vagy biztos benne, akkor is válassz egy irányt. Válaszolj, amint megjelenik a két válaszgomb.",
        "Use F for tilted left and J for tilted right, or tap or click the two buttons under the grey field.": "Balra dől: F billentyű, jobbra dől: J billentyű. A szürke mező alatti két gombra is koppinthatsz vagy kattinthatsz.",
        "First you practise 8 times with feedback. In a classroom session, the explanation and results appear after the instructor releases them.": "Először 8 gyakorló próba következik visszajelzéssel. Élő munkamenetben a magyarázat és az eredmények akkor jelennek meg, amikor az oktató megmutatja a kurzus eredményét.",
        "8 practice trials, then 60 trials in 2 blocks": "8 gyakorló próba, majd 60 próba 2 blokkban"
    }),
    runner: section({
        "Place your device on a steady surface. Keep the brightness and the display settings unchanged during the task.": "Tedd az eszközödet stabil felületre. A feladat közben ne változtass a fényerőn és a kijelző beállításain.",
        "Start 8 practice trials": "8 gyakorló próba indítása",
        "Skip task": "Feladat kihagyása",
        "Get ready …": "Készülj…",
        "Practice trial ": "Gyakorló próba: ",
        " of 8": " / 8",
        "Trial ": "Próba: ",
        " of 60": " / 60",
        // the answer buttons, the feedback and the example on the instructions page
        "Tilted left": "Balra dől",
        "Tilted right": "Jobbra dől",
        "Correct": "Helyes",
        "Correct answer:": "A helyes válasz:",
        "No answer recorded.": "Nincs rögzített válasz.",
        "The practice is over. Next come 60 trials without feedback, with a short break after 30.": "Vége a gyakorlásnak. Most 60 próba következik visszajelzés nélkül, a 30. próba után rövid szünettel.",
        "Start 60 trials": "60 próba indítása",
        "Short break. Continue when you are ready.": "Rövid szünet. Folytasd, ha készen állsz.",
        "Continue": "Tovább",
        "The task paused because the window size, the zoom or the orientation changed during a trial. This trial is not counted. Keep the device still and continue when you are ready.": "A feladat szünetel, mert egy próba közben megváltozott az ablak mérete, a nagyítás vagy a tájolás. Ez a próba nem számít. Tartsd mozdulatlanul az eszközt, és folytasd, ha készen állsz.",
        "The task paused because the page was in the background. This trial is not counted. Continue when you are ready.": "A feladat szünetel, mert az oldal a háttérbe került. Ez a próba nem számít. Folytasd, ha készen állsz.",
        // the pauses that void no trial (a fixation starts again, a recorded answer stays)
        "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.": "A feladat szünetel, mert megváltozott az ablak mérete, a nagyítás vagy a tájolás. Tartsd mozdulatlanul az eszközt, és folytasd, ha készen állsz.",
        "The task paused because the page was in the background. Continue when you are ready.": "A feladat szünetel, mert az oldal a háttérbe került. Folytasd, ha készen állsz.",
        // the pause screen while the zoom or the pinch zoom differs from the block's start
        "To continue, set the zoom back to how it was when this block began.": "A folytatáshoz állítsd vissza a nagyítást olyanra, amilyen a blokk elején volt.",
        "Done. Thank you.": "Kész. Köszönjük."
    }),
    summary: section({
        "Gabor patches: contrast and detectability": "Gábor-foltok: kontraszt és észlelhetőség",
        "You skipped the task.": "Kihagytad a feladatot.",
        "Your participation is counted.": "A részvételed így is számít.",
        "Your share of correct answers at each of the six contrast levels. With ten answers per level the values vary a lot; this is not an eyesight test.": "A helyes válaszaid aránya a hat kontrasztszinten. Szintenként tíz válasznál az értékek erősen ingadoznak; ez nem látásvizsgálat.",
        "For the class curve, at least 8 valid answers are needed at every contrast level.": "A kurzus görbéjéhez minden kontrasztszinten legalább 8 érvényes válasz kell.",
        "The task was ended early.": "A feladatot idő előtt leállítottad.",
        "Correct answers, mean of the six levels": "Helyes válaszok, a hat szint átlaga",
        "chance level: 50 %": "véletlen szint: 50%",
        "Valid answers": "Érvényes válaszok",
        "of 60": "60-ból",
        "No answer in time": "Nem érkezett válasz időben",
        "Technical failures": "Technikai hibák",
        "Your answers per nominal image contrast": "A válaszaid a névleges képkontraszt szerint",
        "Contrast": "Kontraszt",
        "Correct": "Helyes",
        "The percentages describe the image file (nominal image contrast), not what reached your eyes: screen, brightness, viewing distance and the display time change what is visible.": "A százalékok a képfájlt írják le (névleges képkontraszt), nem azt, ami a szemedhez eljutott: a képernyő, a fényerő, a nézési távolság és a megjelenítés ideje is befolyásolja, mi látható."
    })
} satisfies TaskRuntimeCopyEntry
