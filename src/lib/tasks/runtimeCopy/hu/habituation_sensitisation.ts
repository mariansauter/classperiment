import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences in its du-form (the intro, the
// material note, the screens between the parts, the feedback, the
// interruption and visibility pages, the end dialog, the final question,
// the result tiles and texts); the stimuli are drawn shapes, no words
export default {
    instructions: section({
        "Which Way Does the Arrow Point?": "Merre mutat a nyíl?",
        // the specification's intro, verbatim
        "A small arrow appears briefly in the middle. Indicate as quickly and accurately as you can which way it points: F for left, J for right – on a phone or tablet, tap the left or right field below the picture. Sometimes shapes appear briefly at the edge. They do not matter for the task; attend only to the arrow. The task has a short practice and three parts with breaks and takes about six minutes.": "Középen egy pillanatra megjelenik egy kis nyíl. Jelezd minél gyorsabban és pontosabban, merre mutat. Balra: F billentyű, jobbra: J billentyű; telefonon vagy táblagépen koppints a kép alatti bal vagy jobb oldali mezőre. Néha rövid ideig alakzatok jelennek meg a szélen. Ezek nem számítanak, csak a nyílra figyelj. A feladat rövid gyakorlásból és három részből áll, a részek között szünettel, és körülbelül hat percig tart.",
        "In a classroom session, the explanation and the results appear after the instructor releases them.": "Élő munkamenetben a magyarázat és az eredmények akkor jelennek meg, amikor az oktató megmutatja a kurzus eredményét.",
        "8 practice trials, then 3 parts with 180 trials in all": "8 gyakorló próba, majd 3 rész, összesen 180 próba",
        // the example on the instructions page
        "A cross in the middle": "Középen egy kereszt",
        "Then the arrow: here to the left (F)": "Aztán a nyíl: itt balra mutat (F)",
        "left": "bal",
        "right": "jobb"
    }),
    runner: section({
        // the example on the instructions page
        "A cross in the middle": "Középen egy kereszt",
        "Then the arrow: here to the left (F)": "Aztán a nyíl: itt balra mutat (F)",
        // the start screen: the specification's intro and material note
        "A small arrow appears briefly in the middle. Indicate as quickly and accurately as you can which way it points: F for left, J for right – on a phone or tablet, tap the left or right field below the picture. Sometimes shapes appear briefly at the edge. They do not matter for the task; attend only to the arrow. The task has a short practice and three parts with breaks and takes about six minutes.": "Középen egy pillanatra megjelenik egy kis nyíl. Jelezd minél gyorsabban és pontosabban, merre mutat. Balra: F billentyű, jobbra: J billentyű; telefonon vagy táblagépen koppints a kép alatti bal vagy jobb oldali mezőre. Néha rövid ideig alakzatok jelennek meg a szélen. Ezek nem számítanak, csak a nyílra figyelj. A feladat rövid gyakorlásból és három részből áll, a részek között szünettel, és körülbelül hat percig tart.",
        "In the last part, a large dark patch appears briefly a few times (a single change, no flicker). You can skip the task.": "Az utolsó részben néhányszor egy pillanatra egy nagy sötét folt jelenik meg (egyszeri változás, nem villog). A feladatot kihagyhatod.",
        "Start practice": "Gyakorlás indítása",
        "Skip task": "Feladat kihagyása",
        // the answer fields
        "left": "bal",
        "right": "jobb",
        // the status line (updated between two trials only)
        "Practice": "Gyakorlás",
        " of 8": " / 8",
        "Part 1 of 3": "Rész: 1 / 3",
        " of 96": " / 96",
        "Part 2 of 3": "Rész: 2 / 3",
        " of 36": " / 36",
        "Part 3 of 3": "Rész: 3 / 3",
        " of 48": " / 48",
        // the message box: the practice feedback and the timeout note
        "Correct": "Helyes",
        "Wrong side": "Rossz oldal",
        "Too slow": "Túl lassú",
        "Too early": "Túl korai",
        "No answer recorded": "Nincs rögzített válasz",
        // the screens between the parts
        "Part 1 of 3 starts now (96 trials, without feedback). Attend only to the arrow.": "Most a 3 rész közül az 1. következik (96 próba, visszajelzés nélkül). Csak a nyílra figyelj.",
        "Start part 1": "1. rész indítása",
        "Some practice answers were wrong. As a reminder: arrow pointing left = F (left field), arrow pointing right = J (right field).": "A gyakorlásban néhány válaszod hibás volt. Emlékeztetőül: balra mutató nyíl: F billentyű (bal oldali mező), jobbra mutató nyíl: J billentyű (jobb oldali mező).",
        "Practise again": "Gyakorlás ismétlése",
        "Continue to part 1": "Tovább az 1. részhez",
        "Part 1 is done. Short break. Part 2 of 3 (36 trials) continues the same way: attend only to the arrow.": "Az 1. rész kész. Rövid szünet. A 3 rész közül a 2. következik (36 próba), ugyanígy: csak a nyílra figyelj.",
        "Start part 2": "2. rész indítása",
        "Part 2 is done. Part 3 of 3 (48 trials) continues the same way. Now and then a patch appears briefly in the middle between two arrows; it needs no response.": "A 2. rész kész. A 3 rész közül a 3. következik (48 próba), ugyanígy. Két nyíl között néha egy pillanatra egy folt jelenik meg középen; erre nem kell válaszolnod.",
        "Start part 3": "3. rész indítása",
        // the interruption and visibility pages (the specification's; the second interruption text drafted)
        "The picture and the answer fields are not fully visible. Scroll so that both are fully visible, or turn the device to portrait or enlarge the window. Then continue.": "A kép és a válaszmezők nem látszanak teljesen. Görgess úgy, hogy mindkettő teljesen látsszon, vagy fordítsd álló helyzetbe az eszközt, vagy növeld meg az ablak méretét. Utána folytasd.",
        "The task was briefly interrupted (page in the background or window changed). This trial does not count. The next trial follows.": "A feladat rövid időre megszakadt (az oldal a háttérbe került, vagy megváltozott az ablak). Ez a próba nem számít. Jön a következő próba.",
        "The task was briefly interrupted (page in the background or window changed). The next trial follows.": "A feladat rövid időre megszakadt (az oldal a háttérbe került, vagy megváltozott az ablak). Jön a következő próba.",
        "Continue": "Tovább",
        // the end dialog (the specification's)
        "End task": "Feladat leállítása",
        "End the task? Your answers so far are saved but only partly evaluated.": "Leállítod a feladatot? Az eddigi válaszaidat elmentjük, de csak részben értékeljük ki.",
        "Continue the task": "Feladat folytatása",
        "The dialog opens after this trial.": "A leállításról szóló kérdés e próba után jelenik meg.",
        // the final question
        "One last question: have you done this task (arrows with shapes at the edge) before this run – also today or to try it out?": "Még egy utolsó kérdés: csináltad már korábban ezt a feladatot (nyilak, a szélen alakzatokkal), akár ma is, akár csak kipróbálásként?",
        "Yes": "Igen",
        "No": "Nem",
        "Not sure": "Nem tudom biztosan",
        "Done": "Kész",
        "Skip question": "Kérdés kihagyása",
        "Thank you! Your answers are saved.": "Köszönjük! A válaszaidat elmentettük."
    }),
    summary: section({
        "Habituation and sensitisation: distraction by a repeated shape": "Habituáció és szenzitizáció: egy ismétlődő alakzat elterelő hatása",
        "You skipped the task.": "Kihagytad a feladatot.",
        "Your participation is counted.": "A részvételed így is számít.",
        "You ended the task early.": "A feladatot idő előtt leállítottad.",
        // the specification's note on the device marker
        "This device has shown this task before. Such runs are counted separately and are not part of the class result.": "Ezen az eszközön ez a feladat már korábban is megjelent. Az ilyen kitöltések külön számítanak, és nem részei a kurzus eredményének.",
        // the specification's seven tiles and the two missing-value texts
        "Slowing by the shape at the start (section 1)": "Az alakzat okozta lassulás az elején (1. szakasz)",
        "Slowing at the end of part 1 (section 4)": "Lassulás az 1. rész végén (4. szakasz)",
        "Decrease in slowing (section 1 minus 4)": "A lassulás csökkenése (1. szakasz − 4. szakasz)",
        "New minus familiar shape (part 2)": "Új − ismert alakzat (2. rész)",
        "After the large minus after the small patch (part 3)": "Nagy folt után − kis folt után (3. rész)",
        "Correct answers": "Helyes válaszok",
        "Typical response time without a shape (median)": "Jellemző reakcióidőd alakzat nélkül (medián)",
        "not reached (task ended earlier)": "nincs adat (előtte leállítottad a feladatot)",
        "not available (too few valid answers)": "nem meghatározható (túl kevés érvényes válasz)",
        // the own figure (drafted caption; the groups as in the specification)
        "Your slowing by the shape (response time with minus without a shape, in ms): part 1 by section, part 2 with the familiar and the new shape, part 3 after the small and after the large patch. The dashed line is zero.": "Az alakzat okozta lassulásod (reakcióidő alakzattal − alakzat nélkül, ms-ban): az 1. rész szakaszonként, a 2. rész az ismert és az új alakzattal, a 3. rész a kis és a nagy folt után. A szaggatott vonal a nulla.",
        "Your slowing by the shape per part (ms)": "Az alakzat okozta lassulásod részenként (ms)",
        "familiar": "ismert",
        "new": "új",
        "after small": "kicsi után",
        "after large": "nagy után",
        "Part 1": "1. rész",
        "Part 2": "2. rész",
        "Part 3": "3. rész",
        // the own figure's eight values for screen readers (drafted)
        "Part 1, section 1": "1. rész, 1. szakasz",
        "Part 1, section 2": "1. rész, 2. szakasz",
        "Part 1, section 3": "1. rész, 3. szakasz",
        "Part 1, section 4": "1. rész, 4. szakasz",
        "Part 2, familiar shape": "2. rész, ismert alakzat",
        "Part 2, new shape": "2. rész, új alakzat",
        "Part 3, after the small patch": "3. rész, a kis folt után",
        "Part 3, after the large patch": "3. rész, a nagy folt után",
        "Your own values rest on few trials and vary a lot; a negative value is not an error.": "A saját értékeid kevés próbából származnak, és erősen ingadoznak; a negatív érték nem hiba."
    })
} satisfies TaskRuntimeCopyEntry
