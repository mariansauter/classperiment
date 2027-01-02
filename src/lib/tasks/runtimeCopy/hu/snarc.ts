import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences in its du-form (the intro, the
// screens, the assignment lines, the feedback, the pause page, the end
// dialog, the result tiles and sentences); the stimuli are the digits
// 1-9 without 5, which equal no key here (tests/snarc.test.ts)
export default {
    instructions: section({
        "Even or Odd?": "Páros vagy páratlan?",
        // the specification's introduction, verbatim
        "In each trial a digit appears in the middle. Decide as quickly and as accurately as possible whether it is even or odd.": "Minden próbában megjelenik középen egy számjegy. Döntsd el minél gyorsabban és pontosabban, hogy páros vagy páratlan.",
        "One of the two answers belongs to the left side, the other to the right. The task has two parts; after the first part the assignment switches. Before each part you see the assignment and practise 8 trials with feedback.": "Az egyik válasz a bal, a másik a jobb oldalhoz tartozik. A feladat két részből áll; az első rész után felcserélődik a válaszkiosztás. Mindkét rész előtt látod a kiosztást, és 8 próbát gyakorolsz visszajelzéssel.",
        "On a laptop: left index finger on F, right index finger on J – please do not use the mouse. On a phone: hold it upright with both hands and tap the left field with your left thumb and the right field with your right thumb.": "Laptopon: a bal mutatóujjad az F, a jobb a J billentyűn legyen, és ne használd az egeret. Telefonon: tartsd a telefont két kézzel, álló helyzetben, és a bal oldali mezőre a bal, a jobb oldalira a jobb hüvelykujjaddal koppints.",
        "There are 160 trials in all. The whole task takes about 5 minutes.": "Összesen 160 próba van. Az egész feladat körülbelül 5 perc."
    }),
    runner: section({
        // the preview on the instructions page (it speaks like the runner)
        "left (F)": "bal (F)",
        "right (J)": "jobb (J)",
        "Which side is even and which is odd is shown before each part.": "Mindkét rész előtt látod, melyik oldal a páros, és melyik a páratlan.",
        // the progress line
        "Get ready …": "Készülj…",
        "Practice · trial ": "Gyakorlás · próba: ",
        " of 8": " / 8",
        "Part ": "Rész: ",
        " of 2 · trial ": " / 2 · próba: ",
        " of 80": " / 80",
        // the answer fields (lower case on purpose: not the noun „Gerade“)
        "even": "páros",
        "odd": "páratlan",
        // the assignment, always left first, in the device's wording
        "Left side – key F: even · Right side – key J: odd": "Bal oldal, F billentyű: páros · Jobb oldal, J billentyű: páratlan",
        "Left side – key F: odd · Right side – key J: even": "Bal oldal, F billentyű: páratlan · Jobb oldal, J billentyű: páros",
        "Left field – left thumb: even · Right field – right thumb: odd": "Bal oldali mező, bal hüvelykujj: páros · Jobb oldali mező, jobb hüvelykujj: páratlan",
        "Left field – left thumb: odd · Right field – right thumb: even": "Bal oldali mező, bal hüvelykujj: páratlan · Jobb oldali mező, jobb hüvelykujj: páros",
        // the screens, verbatim
        "Part 1 of 2": "Rész: 1 / 2",
        "Answer as quickly and as accurately as possible. You first practise 8 trials with feedback.": "Minél gyorsabban és pontosabban válaszolj. Először 8 próbát gyakorolsz visszajelzéssel.",
        "Start practice": "Gyakorlás indítása",
        "Skip task": "Feladat kihagyása",
        "Practice is over: ": "Vége a gyakorlásnak: ",
        " of 8 correct. Part ": " / 8 helyes. Most kezdődő rész: ",
        " of 2 starts now: 80 trials with this assignment. From now on, feedback only follows errors.": " / 2. Ebben 80 próba következik ezzel a válaszkiosztással. Innentől csak hiba után kapsz visszajelzést.",
        "Please answer with the keys F and J, not with the mouse.": "Az F és a J billentyűvel válaszolj, ne egérrel.",
        "Start part 1": "1. rész indítása",
        "Start part 2": "2. rész indítása",
        "Repeat practice": "Gyakorlás ismétlése",
        "Part 1 is done – take a short break. Now the assignment switches:": "Kész az 1. rész, tarts egy rövid szünetet. Most felcserélődik a válaszkiosztás:",
        "You first practise 8 trials with feedback again.": "Először megint 8 próbát gyakorolsz visszajelzéssel.",
        "Done – thank you!": "Kész, köszönjük!",
        // the feedback: the practice words (PracticeFeedback) and the main part's lines
        "Correct": "Helyes",
        "Wrong": "Hibás",
        "Too slow": "Túl lassú",
        "Too early": "Túl korai",
        "Left: even · Right: odd": "Bal: páros · Jobb: páratlan",
        "Left: odd · Right: even": "Bal: páratlan · Jobb: páros",
        "Too early – wait until the digit appears.": "Túl korai: várd meg, amíg megjelenik a számjegy.",
        // the pause page, verbatim
        "The task is paused.": "A feladat szünetel.",
        "The last trial does not count.": "Az utolsó próba nem számít.",
        "Make sure the light grey digit field and both answer fields are fully visible, then choose “Resume”.": "Ügyelj rá, hogy a számjegy világosszürke mezője és a két válaszmező teljesen látsszon, majd válaszd a „Folytatás” gombot.",
        "Resume": "Folytatás",
        // "End task" and its dialog, verbatim
        "End task": "Feladat leállítása",
        "End the task? Your answers so far will then not count towards the class result.": "Leállítod a feladatot? Akkor az eddigi válaszaid nem számítanak bele a kurzus eredményébe.",
        "Keep going": "Folytatás",
        "End": "Leállítás",
        "The question about ending appears after this trial.": "A leállításról szóló kérdés e próba után jelenik meg."
    }),
    summary: section(
        {
            "SNARC effect: numbers and space in parity judgments": "SNARC-hatás: számok és tér a paritásítéletben",
            "You skipped the task.": "Kihagytad a feladatot.",
            "Your participation is counted.": "A részvételed így is számít.",
            "You ended the task early. This round gives no slope.": "A feladatot idő előtt leállítottad. Ebből a fordulóból nem számítható ki a meredekség.",
            "It does not count towards the class result.": "Nem számít bele a kurzus eredményébe.",
            // the tiles, verbatim; a missing value is a dash read as "missing"
            "Your slope": "Meredekség nálad",
            "per number step": "számlépésenként",
            "Large minus small digits": "Nagy − kis számjegyek",
            "Correct": "Helyes",
            "Response time (median)": "Reakcióidő (medián)",
            "missing": "hiányzik",
            // the personal figure
            "right minus left (ms)": "jobb − bal (ms)",
            "Digit": "Számjegy",
            "Above 0: faster on the left · below 0: faster on the right": "0 felett: a bal oldal gyorsabb · 0 alatt: a jobb oldal gyorsabb",
            // the result sentences, verbatim (the number in its own text node)
            "With every number one step larger, the right side gained ": "Minden eggyel nagyobb számmal a jobb oldali válaszaid átlagosan ",
            " ms on the left, on average: small numbers were relatively faster on the left, large ones relatively faster on the right.": " ms-mal gyorsultak a bal oldaliakhoz képest: a kis számoknál a bal, a nagyoknál a jobb oldal volt viszonylag gyorsabb.",
            "With every number one step larger, the left side gained ": "Minden eggyel nagyobb számmal a bal oldali válaszaid átlagosan ",
            " ms on the right, on average – the reverse of the pattern that is typical for people who read from left to right.": " ms-mal gyorsultak a jobb oldaliakhoz képest. Ez a fordítottja annak a mintázatnak, amely a balról jobbra olvasókra jellemző.",
            "For you, the difference between right and left did not depend on the size of the number (slope 0.0).": "Nálad a jobb és a bal oldal közötti különbség nem függött a szám nagyságától (meredekség: 0,0).",
            "A single value from 160 trials is very uncertain: a second round would probably give a clearly different value, and even with a real effect many individuals show the reverse direction by chance.": "Egyetlen érték 160 próbából nagyon bizonytalan: egy második forduló valószínűleg jól láthatóan más értéket adna, és valódi hatás mellett is sok résztvevőnél véletlenül fordított irány adódik.",
            "Your slope needs more valid answers: for every digit, at least 5 correct answers between 200 and 1,500 ms on each side.": "A meredekség kiszámításához több érvényes válasz kell: minden számjegynél mindkét oldalon legalább 5 helyes válasz 200 és 1500 ms között.",
            "This was a repeat on this device: your values are shown here, but only the first round counts towards the class result.": "Ezen az eszközön ez már ismétlés volt: az értékeidet itt látod, de a kurzus eredményébe csak az első forduló számít bele.",
            "You answered mostly with the mouse or a pen. A pointer that travels between the fields changes the response times for each side.": "Többnyire egérrel vagy tollal válaszoltál. A mezők között mozgó mutató mindkét oldalon megváltoztatja a reakcióidőket.",
            "That is why this round does not count towards the class result.": "Ezért ez a forduló nem számít bele a kurzus eredményébe."
        },
        {
            // the personal figure's accessible name around the slope (aria-label)
            "Right-minus-left difference by digit with the fitted line, slope ": "A jobb − bal különbség számjegyenként, illesztett egyenessel, meredekség: ",
            " ms per number step": " ms számlépésenként"
        }
    )
} satisfies TaskRuntimeCopyEntry
