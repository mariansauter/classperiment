import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the introduction, the feedback
// lines, the screens, the pause and end texts, the result sentences) in
// its du-form; every German meaning has its own English key ("Continue" =
// „Weiter", "Resume" = „Fortsetzen", "Keep going" = „Weitermachen", "End
// task" = „Aufgabe beenden", "End" = „Beenden", "Skip task" = „Aufgabe
// überspringen"). The stimuli are shapes without text.
export default {
    instructions: section({
        "Shape and Arrow": "Alakzat és nyíl",
        // the specification's introduction, verbatim
        "Each trial shows two signs in quick succession: first a shape on the left, then an arrow on the right. Answer both – always the shape first, then the arrow.": "Minden próbában két ábra jelenik meg gyorsan egymás után: először a bal oldalon egy alakzat, aztán a jobb oldalon egy nyíl. Mindkettőre válaszolj, mindig előbb az alakzatra, aztán a nyílra.",
        "Shape with your left hand: D for a circle, F for a square.": "Az alakzatra a bal kezeddel válaszolj. Kör: D billentyű, négyzet: F billentyű.",
        "Arrow with your right hand: J for an arrow pointing left, K for an arrow pointing right.": "A nyílra a jobb kezeddel válaszolj. Balra mutató nyíl: J billentyű, jobbra mutató nyíl: K billentyű.",
        "On a phone, hold it upright and tap the shape with your left thumb and the arrow with your right thumb. On a laptop, please use the keys, not the mouse.": "Telefonon tartsd álló helyzetben a készüléket, és az alakzatra a bal, a nyílra a jobb hüvelykujjaddal koppints. Laptopon a billentyűket használd, ne az egeret.",
        "Answer the shape as soon as it appears, without waiting for the arrow. Then answer the arrow as quickly and accurately as possible.": "Az alakzatra azonnal válaszolj, amint megjelenik, ne várj a nyílra. Ezután válaszolj a nyílra, minél gyorsabban és pontosabban.",
        "You start with 8 practice trials with feedback. Then come 80 trials in two blocks with a short break. The whole task takes about 4 minutes.": "Először 8 gyakorló próba következik visszajelzéssel. Utána 80 próba jön két blokkban, közben rövid szünettel. Az egész feladat körülbelül 4 perc."
    }),
    runner: section({
        // the progress line
        "Practice · trial ": "Gyakorlás · próba: ",
        " of 8": " / 8",
        "Block ": "Blokk: ",
        " of 2 · trial ": " / 2 · próba: ",
        " of 40": " / 40",
        // the four answer fields' accessible names (the specification's)
        "Circle (D)": "Kör (D)",
        "Square (F)": "Négyzet (F)",
        "Arrow pointing left (J)": "Balra mutató nyíl (J)",
        "Arrow pointing right (K)": "Jobbra mutató nyíl (K)",
        // the feedback lines, verbatim
        "Correct": "Helyes",
        "Shape: wrong key": "Alakzat: hibás válasz",
        "Arrow: wrong key": "Nyíl: hibás válasz",
        "Shape first, then the arrow": "Előbb az alakzat, aztán a nyíl",
        "Too slow": "Túl lassú",
        "Too early": "Túl korai",
        "Almost at the same time – answer the shape right away, without waiting for the arrow": "Majdnem egyszerre. Az alakzatra azonnal válaszolj, ne várj a nyílra",
        "One pointer for both answers does not count – use the keys D, F, J, K or two fingers": "Ha mindkét választ egérrel vagy tollal adod, az nem számít. Használd a D, F, J, K billentyűket vagy két ujjadat",
        // the screens, verbatim
        "Start practice": "Gyakorlás indítása",
        "Skip task": "Feladat kihagyása",
        "Practice is over: ": "Vége a gyakorlásnak: ",
        " of 8 trials were fully correct.": " próba volt teljesen helyes a 8-ból.",
        "The main part starts now: 80 trials in two blocks. From now on, feedback only follows errors and answers given almost at the same time.": "Most kezdődik az éles feladat: 80 próba két blokkban. Innentől csak akkor kapsz visszajelzést, ha hibázol, vagy ha a két válaszod majdnem egyszerre érkezik.",
        "Start the main part": "Éles feladat indítása",
        "Repeat practice": "Gyakorlás ismétlése",
        "Break. Block 1 of 2 is done. Remember: answer the shape as soon as it appears, then the arrow.": "Szünet. A 2 blokkból 1 kész. Ne feledd: az alakzatra azonnal válaszolj, amint megjelenik, aztán a nyílra.",
        "Continue": "Tovább",
        "The task is paused. The last trial does not count.": "A feladat szünetel. Az utolsó próba nem számít.",
        // a pause that voided nothing, and an area that could not be shown whole (drafted)
        "The task is paused.": "A feladat szünetel.",
        "The task is paused. Make sure the grey field and the four answer fields are fully visible.": "A feladat szünetel. Ügyelj rá, hogy a szürke mező és a négy válaszmező teljesen látsszon.",
        "Resume": "Folytatás",
        "Done – thank you!": "Kész, köszönjük!",
        // "End task" and its dialog, verbatim
        "End task": "Feladat leállítása",
        "End the task? Your answers so far will then not count towards the class result.": "Leállítod a feladatot? Akkor az eddigi válaszaid nem számítanak bele a kurzus eredményébe.",
        "Keep going": "Folytatás",
        "End": "Leállítás",
        "The question about ending appears after this trial.": "A leállításról szóló kérdés e próba után jelenik meg."
    }),
    summary: section({
        "Psychological refractory period (PRP): two tasks in quick succession": "Pszichológiai refrakter periódus (PRP): két feladat gyorsan egymás után",
        "You skipped the task.": "Kihagytad a feladatot.",
        "Your participation is counted.": "A részvételed így is számít.",
        "You ended the task early. This round gives no PRP effect.": "A feladatot idő előtt leállítottad. Ebből a fordulóból nem számítható PRP-hatás.",
        "It does not count towards the class result.": "Nem számít bele a kurzus eredményébe.",
        // the tiles, verbatim; a missing value is a dash read as "missing"
        "Arrow at a 50 ms interval": "Nyíl, 50 ms időköz",
        "Arrow at a 950 ms interval": "Nyíl, 950 ms időköz",
        "Your PRP effect": "PRP-hatásod",
        "Shape at 50 / 950 ms": "Alakzat, 50 / 950 ms",
        "Correct: shape / arrow": "Helyes: alakzat / nyíl",
        "Answered almost at the same time": "Majdnem egyszerre adott válaszok",
        "missing": "hiányzik",
        // the personal figure (the title drafted, the legend verbatim)
        "Your median response times at the four intervals, each counted from its own sign": "A reakcióidőid mediánja a négy időköznél, az alakzat, illetve a nyíl megjelenésétől mérve",
        "Shape (first)": "Alakzat (első)",
        "Arrow (second)": "Nyíl (második)",
        // the result sentences, verbatim
        "Your PRP effect needs more valid trials: at every interval at least 8 trials with both answers correct, the shape first, not at the same time and not both with the mouse or a pen.": "A PRP-hatásodhoz több érvényes próba kell: minden időköznél legalább 8 olyan próba, amelyben mindkét válasz helyes, előbb az alakzatra válaszoltál, a két válasz nem egyszerre érkezett, és nem mindkettőt adtad egérrel vagy tollal.",
        "At a 50 ms interval you needed just as long (median, counted from the arrow's appearance) as at 950 ms.": "Az 50 ms-os időköznél ugyanolyan gyorsan válaszoltál a nyílra, mint a 950 ms-osnál (medián, a nyíl megjelenésétől mérve).",
        "At a 50 ms interval you needed ": "Az 50 ms-os időköznél ",
        " ms longer (median, counted from the arrow's appearance) than at 950 ms.": " ezredmásodperccel lassabban válaszoltál a nyílra, mint a 950 ms-osnál (medián, a nyíl megjelenésétől mérve).",
        " ms less (median, counted from the arrow's appearance) than at 950 ms.": " ezredmásodperccel gyorsabban válaszoltál a nyílra, mint a 950 ms-osnál (medián, a nyíl megjelenésétől mérve).",
        "This was a repeat on this device: your values are shown here, but only the first round counts towards the class result.": "Ezen az eszközön ez már ismétlés volt: az értékeidet itt látod, de a kurzus eredményébe csak az első forduló számít bele.",
        "You answered mostly with the mouse or a pen. One pointer for both tasks slows the second answer further.": "Többnyire egérrel vagy tollal válaszoltál. Ha mindkét feladatra ugyanazzal az egérrel vagy tollal válaszolsz, az tovább lassítja a második választ.",
        "That is why this round does not count towards the class result.": "Ezért ez a forduló nem számít bele a kurzus eredményébe."
    })
} satisfies TaskRuntimeCopyEntry
