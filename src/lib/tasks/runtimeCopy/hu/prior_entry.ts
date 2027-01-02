import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences in its du-form (the intro, the
// screens, the question line, the fields, the progress lines, the
// feedback, the pause texts, the end dialog, the result tiles, the
// figure and the sentences); the stimuli are boxes, a cross, a circle and
// a square drawn in code, without any text
export default {
    instructions: section({
        "First or at the Same Time?": "Előbb vagy egyszerre?",
        // the specification's introduction, verbatim
        "In each trial you see two boxes to the left and right of a cross. A circle appears in one box and a square in the other – one shortly after the other or exactly at the same time.": "Minden próbában két keretet látsz egy kereszt bal és jobb oldalán. Az egyik keretben egy kör, a másikban egy négyzet jelenik meg, röviddel egymás után vagy pontosan egyszerre.",
        "Just before, one of the boxes is marked: its outline turns thick for a moment. The marking says nothing about which shape comes first: the shape in the marked box comes first just as often as the other one.": "Röviddel előtte az egyik keret jelölést kap: egy pillanatra megvastagodik a körvonala. A jelölés semmit nem mond arról, melyik alakzat jelenik meg előbb: a megjelölt keretben lévő alakzat ugyanolyan gyakran jelenik meg előbb, mint a másik.",
        "Keep your eyes on the cross in the middle during a trial.": "Próba közben végig a középen lévő keresztre nézz.",
        "The task has two parts. In one part you say which shape came first: F for the circle, J for the square. In the other you say whether both came at the same time: F for ‘same time’, J for ‘in sequence’. On a phone, tap the two fields below the boxes.": "A feladat két részből áll. Az egyik részben azt jelzed, melyik alakzat jelent meg előbb. Kör: F billentyű, négyzet: J billentyű. A másik részben azt jelzed, hogy egyszerre jelentek-e meg. „Egyszerre”: F billentyű, „Egymás után”: J billentyű. Telefonon koppints a keretek alatti két mező egyikére.",
        "Speed does not matter; you have 2.5 seconds for each answer. If you are unsure, go with your impression.": "A gyorsaság nem számít: minden válaszra 2,5 másodperced van. Ha bizonytalan vagy, dönts a benyomásod alapján.",
        "Before each part you practise 4 trials with feedback; then 54 trials follow in each part without feedback. The whole task takes about 5 minutes.": "Minden rész előtt 4 próbát gyakorolsz visszajelzéssel, utána részenként 54 próba következik visszajelzés nélkül. Az egész feladat körülbelül 5 perc.",
        // the preview's caption
        "A circle and a square appear – one after the other or at the same time.": "Egy kör és egy négyzet jelenik meg, egymás után vagy egyszerre."
    }),
    runner: section({
        // the answer fields (the preview on the instructions page speaks like the runner)
        "Circle": "Kör",
        "Square": "Négyzet",
        "Same time": "Egyszerre",
        "In sequence": "Egymás után",
        "A circle and a square appear – one after the other or at the same time.": "Egy kör és egy négyzet jelenik meg, egymás után vagy egyszerre.",
        // the question line of a part
        "Which shape came first?": "Melyik alakzat jelent meg előbb?",
        "Did both come at the same time?": "Egyszerre jelent meg a kettő?",
        // the instruction of a part (start screen and switch screen; the part's number in its own text node)
        "Part ": "Rész: ",
        " of 2: Which shape came first? Press F if the circle came first and J if the square came first – or tap the matching field. If they seemed simultaneous to you, go with your impression.": " / 2. Melyik alakzat jelent meg előbb? Ha a kör, nyomd meg az F billentyűt, ha a négyzet, a J billentyűt, vagy koppints a megfelelő mezőre. Ha úgy láttad, hogy egyszerre jelentek meg, dönts a benyomásod alapján.",
        " of 2: Did both shapes come at the same time? Press F for ‘same time’ and J for ‘in sequence’ – or tap the matching field.": " / 2. Egyszerre jelent meg a két alakzat? Ha egyszerre, nyomd meg az F billentyűt, ha egymás után, a J billentyűt, vagy koppints a megfelelő mezőre.",
        // the start screen
        "Keep your eyes on the cross during a trial. The brief marking of a box says nothing about the order.": "Próba közben végig a keresztre nézz. A keret rövid jelölése semmit nem mond a sorrendről.",
        "Start practice": "Gyakorlás indítása",
        "Skip task": "Feladat kihagyása",
        // the practice end (the score in its own text node)
        "Practice is over: ": "Vége a gyakorlásnak: ",
        " of 4 correct. Now 54 trials follow without feedback.": " / 4 helyes. Most 54 próba következik visszajelzés nélkül.",
        "Start part 1": "1. rész indítása",
        "Start part 2": "2. rész indítása",
        "Repeat practice": "Gyakorlás ismétlése",
        // the switch between the parts
        "Part 1 is done. Now the question changes.": "Kész az 1. rész. Most más lesz a kérdés.",
        "Done – thank you!": "Kész, köszönjük!",
        // the progress line (the numbers in their own text nodes)
        "Get ready …": "Készülj…",
        " of 2 · practice · trial ": " / 2 · gyakorlás · próba: ",
        " of 4": " / 4",
        " of 2 · trial ": " / 2 · próba: ",
        " of 54": " / 54",
        // the feedback line
        "Correct": "Helyes",
        "The circle came first.": "A kör jelent meg előbb.",
        "The square came first.": "A négyzet jelent meg előbb.",
        "Both came at the same time.": "Egyszerre jelentek meg.",
        "They came one after the other.": "Egymás után jelentek meg.",
        "No answer recorded": "Nincs rögzített válasz",
        "Too early – wait for both shapes": "Túl korai: várd meg mindkét alakzatot",
        // the pause texts (the wording of emotional_dot_probe, as the task's own entries) and the visibility notice
        "The task paused because the page was in the background. This trial is not counted. Continue when you are ready.": "A feladat szünetel, mert az oldal a háttérbe került. Ez a próba nem számít. Folytasd, ha készen állsz.",
        "The task paused because the window size, the zoom or the orientation changed during a trial. This trial is not counted. Keep the device still and continue when you are ready.": "A feladat szünetel, mert egy próba közben megváltozott az ablak mérete, a nagyítás vagy a tájolás. Ez a próba nem számít. Tartsd mozdulatlanul az eszközt, és folytasd, ha készen állsz.",
        "The task paused because the page was in the background. Continue when you are ready.": "A feladat szünetel, mert az oldal a háttérbe került. Folytasd, ha készen állsz.",
        "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.": "A feladat szünetel, mert megváltozott az ablak mérete, a nagyítás vagy a tájolás. Tartsd mozdulatlanul az eszközt, és folytasd, ha készen állsz.",
        "Make sure the grey field with both answer fields is fully visible, then continue.": "Ügyelj rá, hogy a szürke mező és a két válaszmező teljesen látsszon, majd folytasd.",
        "Continue": "Tovább",
        // "End task" and its dialog, verbatim
        "End task": "Feladat leállítása",
        "End the task? Your answers so far will then not count towards the class result.": "Leállítod a feladatot? Akkor az eddigi válaszaid nem számítanak bele a kurzus eredményébe.",
        "Keep going": "Folytatás",
        "End": "Leállítás",
        "The question about ending appears after this trial.": "A leállításról szóló kérdés e próba után jelenik meg."
    }),
    summary: section({
        "Prior entry: temporal order vs simultaneity judgments": "Prior entry: sorrendi és egyidejűségi ítéletek",
        "You skipped the task.": "Kihagytad a feladatot.",
        "Your participation is counted.": "A részvételed így is számít.",
        "You ended the task early.": "A feladatot idő előtt leállítottad.",
        "This round does not count towards the class result.": "Ez a forduló nem számít bele a kurzus eredményébe.",
        // the tiles, verbatim; a missing value is a dash read as "missing"
        "Order: shift towards the marked shape": "Sorrend: eltolódás a megjelölt alakzat javára",
        "Simultaneity: shift towards the marked shape": "Egyidejűség: eltolódás a megjelölt alakzat javára",
        "At 0 ms: marked shape chosen first": "0 ms-nál: megjelölt alakzat elsőnek választva",
        "Order correct at 100 and 133 ms": "Helyes sorrend 100 és 133 ms-nál",
        "missing": "hiányzik",
        // the personal figure (the axis title in two text nodes after the colon)
        "Your answers by onset difference": "A válaszaid az időkülönbség szerint",
        "Onset difference:": "Időkülönbség:",
        "marked shape first (+) or later (−) (ms)": "megjelölt alakzat előbb (+) vagy később (−) (ms)",
        "Marked shape first": "Megjelölt alakzat előbb",
        "Answer ‘same time’": "„Egyszerre” válasz",
        // the result sentences, verbatim (the number in its own text node)
        "When both appeared at the same time, you chose the shape in the marked box first in ": "Amikor a két alakzat egyszerre jelent meg, a próbák ",
        " % of the trials.": "százalékában a megjelölt keretben lévőt választottad elsőnek.",
        "Across all onset differences, you chose the marked shape as if it had come ": "Az összes időkülönbséget figyelembe véve úgy választottál, mintha a megjelölt alakzat ",
        " ms earlier.": " ms-mal korábban jelent volna meg.",
        " ms later.": " ms-mal később jelent volna meg.",
        "Across all onset differences, your order judgments were shifted neither towards the marked nor towards the other shape.": "Az összes időkülönbséget figyelembe véve a sorrendi ítéleteid sem a megjelölt, sem a másik alakzat javára nem tolódtak el.",
        // the simultaneity sentence: its closing period apart, so its words differ from the order sentence's
        "On average, your ‘same time’ answers centred on about the point where the marked shape came ": "Az „Egyszerre” válaszaid súlypontja körülbelül ott volt, ahol a megjelölt alakzat ",
        " ms later": " ms-mal később jelent meg",
        " ms earlier": " ms-mal korábban jelent meg",
        "On average, your ‘same time’ answers centred on about the point where both shapes came exactly at the same time.": "Az „Egyszerre” válaszaid súlypontja körülbelül ott volt, ahol a két alakzat pontosan egyszerre jelent meg.",
        // why a value is missing
        "Your order value needs more valid answers: at least 3 at every onset difference and at least 40 of 54 in total.": "A sorrendi értékedhez több érvényes válasz kell: minden időkülönbségnél legalább 3, összesen pedig legalább 40 az 54-ből.",
        "For your order value, you chose the shape that really came first too rarely at the large onset differences (100 and 133 ms; below 75 %). Perhaps the keys were swapped.": "A sorrendi értéked nem számítható ki: a nagy időkülönbségeknél (100 és 133 ms) túl ritkán, az esetek 75%-ánál kevesebbszer választottad azt az alakzatot, amely valóban előbb jelent meg. Lehet, hogy felcserélted a billentyűket.",
        "For your order value, your device’s frame rate changed during the part, so the onset differences are no longer comparable.": "A sorrendi értéked nem számítható ki, mert az eszközöd képfrissítési gyakorisága a rész közben megváltozott, és így az időkülönbségek már nem hasonlíthatók össze.",
        "Your simultaneity value needs more valid answers: at least 3 at every onset difference and at least 40 of 54 in total.": "Az egyidejűségi értékedhez több érvényes válasz kell: minden időkülönbségnél legalább 3, összesen pedig legalább 40 az 54-ből.",
        "For your simultaneity value, you chose ‘same time’ about as often at small as at large onset differences; no centre can be determined from that.": "Az egyidejűségi értéked nem számítható ki: kis és nagy időkülönbségeknél nagyjából ugyanolyan gyakran választottad az „Egyszerre” választ, és ebből nem határozható meg súlypont.",
        "For your simultaneity value, your device’s frame rate changed during the part, so the onset differences are no longer comparable.": "Az egyidejűségi értéked nem számítható ki, mert az eszközöd képfrissítési gyakorisága a rész közben megváltozott, és így az időkülönbségek már nem hasonlíthatók össze.",
        "This was a repeat on this device: your values are shown here, but only the first round counts towards the class result.": "Ezen az eszközön ez már ismétlés volt: az értékeidet itt látod, de a kurzus eredményébe csak az első forduló számít bele."
    })
} satisfies TaskRuntimeCopyEntry
