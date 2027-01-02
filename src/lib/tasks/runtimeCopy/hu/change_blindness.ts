import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences in its du-form (the intro, the
// content note, the screens, the message row, the grid, the pause texts,
// the end dialog, the result, the figure and the lecturer panel); the
// scenes are drawn in code without any text
export default {
    instructions: section({
        "What Changes?": "Mi változik?",
        // the specification's introduction, verbatim
        "You will see pictures of everyday scenes. Each picture keeps alternating with a second version in which exactly one thing is different: an object is there one moment and gone the next. Sometimes a grey field appears briefly between the two versions, so the picture flickers.": "Hétköznapi jelenetek képeit látod. Minden kép folyamatosan váltakozik egy második változattal, amelyben pontosan egy dolog más: egy tárgy hol ott van, hol nincs. Néha a két változat között egy pillanatra egy szürke, üres kép jelenik meg, ezért a kép villog.",
        "Look for the change. As soon as you have clearly seen it, press “Found it” (the button below the picture, or the space bar). Then choose the box in which something changed and confirm. You have one try per picture. Please do not guess: if you find nothing, the next picture follows by itself after 30 seconds.": "Keresd meg a változást. Amint biztosan láttad, nyomd meg a „Megvan” gombot a kép alatt vagy a szóköz billentyűt. Aztán válaszd ki azt a mezőt, ahol valami megváltozott, és erősítsd meg. Képenként egy próbálkozásod van. Ne tippelj: ha nem találsz semmit, 30 másodperc után magától jön a következő kép.",
        "You start with 2 practice pictures. Then come 12 pictures. The whole task takes about 3 to 5 minutes.": "Először 2 gyakorló kép következik, utána 12 kép. Az egész feladat körülbelül 3–5 perc.",
        // the preview: the first practice picture with the button as a pattern
        "Found it": "Megvan",
        "Space": "Szóköz",
        "Each picture alternates with a changed version.": "Minden kép egy megváltoztatott változatával váltakozik."
    }),
    runner: section({
        // the start screen: the introduction, the content note, the motion line, the buttons
        "You will see pictures of everyday scenes. Each picture keeps alternating with a second version in which exactly one thing is different: an object is there one moment and gone the next. Sometimes a grey field appears briefly between the two versions, so the picture flickers.": "Hétköznapi jelenetek képeit látod. Minden kép folyamatosan váltakozik egy második változattal, amelyben pontosan egy dolog más: egy tárgy hol ott van, hol nincs. Néha a két változat között egy pillanatra egy szürke, üres kép jelenik meg, ezért a kép villog.",
        "Look for the change. As soon as you have clearly seen it, press “Found it” (the button below the picture, or the space bar). Then choose the box in which something changed and confirm. You have one try per picture. Please do not guess: if you find nothing, the next picture follows by itself after 30 seconds.": "Keresd meg a változást. Amint biztosan láttad, nyomd meg a „Megvan” gombot a kép alatt vagy a szóköz billentyűt. Aztán válaszd ki azt a mezőt, ahol valami megváltozott, és erősítsd meg. Képenként egy próbálkozásod van. Ne tippelj: ha nem találsz semmit, 30 másodperc után magától jön a következő kép.",
        "You start with 2 practice pictures. Then come 12 pictures. The whole task takes about 3 to 5 minutes.": "Először 2 gyakorló kép következik, utána 12 kép. Az egész feladat körülbelül 3–5 perc.",
        "In this task, pictures alternate with a grey field about two and a half times per second, so they flicker. If flickering pictures are unpleasant for you or you are sensitive to flickering light, skip the task. You can choose “End task” at any time; the flickering stops at once.": "Ebben a feladatban a képek másodpercenként körülbelül két és félszer váltakoznak egy szürke, üres képpel, ezért villognak. Ha a villogó képek kellemetlenek számodra, vagy érzékeny vagy a villogó fényre, hagyd ki a feladatot. A „Feladat leállítása” gombot bármikor megnyomhatod; a villogás azonnal megszűnik.",
        "Your device is set to reduce motion. This task flickers; you can skip it.": "Az eszközödön be van kapcsolva a mozgás csökkentése. Ez a feladat villog; kihagyhatod.",
        "Start practice": "Gyakorlás indítása",
        "Skip task": "Feladat kihagyása",
        // the status row (the numbers in their own text nodes)
        "One moment …": "Egy pillanat…",
        "Practice · picture ": "Gyakorlás · kép: ",
        " of 2": " / 2",
        "Picture ": "Kép: ",
        " of 12": " / 12",
        // the message row (each at most 60 characters)
        "Press “Found it” as soon as you see the change.": "Amint látod a változást, nyomd meg a „Megvan” gombot.",
        "Where did something change? Choose the box.": "Hol változott meg valami? Válaszd ki a mezőt.",
        "Correct – this is where something changed.": "Helyes, itt változott meg valami.",
        "Not quite – the change was here.": "Nem egészen, a változás itt volt.",
        "Time is up – the change was here.": "Lejárt az idő, a változás itt volt.",
        // the picture, the grid and the action button
        "Picture": "Kép",
        "Box of the change": "A változás mezője",
        "Found it": "Megvan",
        "Space": "Szóköz",
        "Confirm choice": "Választás megerősítése",
        "Next picture": "Következő kép",
        "Continue": "Tovább",
        // the practice end
        "Practice is over. Now come 12 pictures. In each one, look for the change, press “Found it” and then choose the box. You have one try per picture and at most 30 seconds. Please do not tell anyone what you found.": "Vége a gyakorlásnak. Most 12 kép következik. Mindegyiken keresd meg a változást, nyomd meg a „Megvan” gombot, aztán válaszd ki a mezőt. Képenként egy próbálkozásod és legfeljebb 30 másodperced van. Ne áruld el senkinek, mit találtál.",
        "Start the pictures": "Képek indítása",
        // the pause screen (the restart text is drafted for review)
        "The picture does not fit into the window right now. Enlarge the window or turn your device, then tap “Resume”.": "A kép most nem fér el az ablakban. Növeld meg az ablak méretét, vagy fordítsd el az eszközödet, aztán nyomd meg a „Folytatás” gombot.",
        "The task is paused. The last picture does not count.": "A feladat szünetel. Az utolsó kép nem számít.",
        "The task is paused. The picture starts again when you continue.": "A feladat szünetel. Ha folytatod, a kép elölről kezdődik.",
        "Resume": "Folytatás",
        "Done – thank you!": "Kész, köszönjük!",
        // "End task" and its dialog, verbatim
        "End task": "Feladat leállítása",
        "End the task? Your answers so far will then not count towards the class result.": "Leállítod a feladatot? Akkor az eddigi válaszaid nem számítanak bele a kurzus eredményébe.",
        "Keep going": "Folytatás",
        "End": "Leállítás"
    }, {
        // the grid's accessible names "Row r, column c" piece by piece
        "Row ": "Sor: ",
        ", column ": ", oszlop: "
    }),
    summary: section({
        "Change blindness: the flicker paradigm with and without a blank": "Változási vakság: villogtatásos eljárás üres képpel és anélkül",
        "You skipped the task.": "Kihagytad a feladatot.",
        "Your participation is counted.": "A részvételed így is számít.",
        "You ended the task early. This round gives no comparison.": "A feladatot idő előtt leállítottad. Ebből a fordulóból nem számítható összehasonlítás.",
        "It does not count towards the class result.": "Nem számít bele a kurzus eredményébe.",
        // the tiles, verbatim; a missing value is a dash read as "missing"
        "With the blank (median)": "Üres képpel (medián)",
        "Without the blank (median)": "Üres kép nélkül (medián)",
        "Your difference": "Különbség nálad",
        "Found with / without the blank": "Megtalálva üres képpel / üres kép nélkül",
        "With the blank: central object / marginal detail": "Üres képpel: központi tárgy / mellékes részlet",
        "30 s (time limit)": "30 mp (időkorlát)",
        " of 6": " / 6",
        "missing": "hiányzik",
        "Blank = the brief grey field between the two versions.": "Üres kép = a rövid szürke kép a két változat között.",
        // the personal figure
        "Your 12 searches": "A 12 keresésed",
        "with the blank": "üres képpel",
        "without the blank": "üres kép nélkül",
        "found": "megtalálva",
        "wrong box (counts as 30 s)": "hibás mező (30 mp-nek számít)",
        "not found (30 s)": "nem találtad meg (30 mp)",
        "median": "medián",
        // the result sentences, verbatim (the numbers in their own text nodes)
        "With the blank, your median search time was ": "A keresési időd mediánja üres képpel ",
        " s; without it, ": " mp volt, üres kép nélkül ",
        " s, that is ": " mp. Üres képpel tehát ",
        " s longer.": " másodperccel tovább kerestél.",
        " s shorter.": " másodperccel rövidebb ideig kerestél.",
        " s, the same.": " mp, vagyis ugyanannyi.",
        "With the blank, you did not find most changes correctly within 30 s (median at the time limit); without it, ": "Üres képpel a legtöbb változást nem találtad meg helyesen 30 másodpercen belül (a medián az időkorlátnál van). Üres kép nélkül a keresési időd mediánja ",
        " s, that is at least ": " mp. Üres képpel tehát legalább ",
        "Your comparison needs more valid pictures: at least 4 valid pictures with and without the blank, and at least 4 changes found correctly without the blank.": "Az összehasonlításodhoz több érvényes kép kell: legalább 4 érvényes kép üres képpel és ugyanennyi anélkül, valamint legalább 4 helyesen megtalált változás üres kép nélkül.",
        "This device had seen these pictures in an earlier round. Your values are shown here; they do not count towards the class result.": "Ezek a képek ezen az eszközön már egy korábbi fordulóban is megjelentek. Az értékeidet itt látod; a kurzus eredményébe nem számítanak bele.",
        // the lecturer panel "Show the scenes" (localised with the summary section)
        "Central objects": "Központi tárgyak",
        "Marginal details": "Mellékes részletek",
        "with the blank: ": "üres képpel: ",
        "without the blank: ": "üres kép nélkül: ",
        " s · ": " mp · ",
        " % found (n = ": "százalék megtalálta (n = ",
        "The scenes differ a lot; the comparison of central objects and marginal details rests on exactly these twelve drawings.": "A jelenetek nagyon különböznek egymástól; a központi tárgyak és a mellékes részletek összehasonlítása csak erre a tizenkét rajzra épül.",
        "Play with the blank": "Lejátszás üres képpel",
        "Play without the blank": "Lejátszás üres kép nélkül",
        "Stop": "Megállítás",
        "Show the change": "Változás megmutatása",
        "Back to all scenes": "Vissza az összes jelenethez",
        "Playback with the blank flickers about two and a half times per second. Announce it; anyone sensitive can look away.": "Üres képpel lejátszva a kép másodpercenként körülbelül két és félszer villan. Szólj előre; aki érzékeny rá, elfordulhat.",
        // the scenes' names (the material table)
        "Kitchen": "Konyha",
        "Harbour": "Kikötő",
        "Street": "Utca",
        "Market": "Piac",
        "Living room": "Nappali",
        "Farm": "Tanya",
        "Workshop": "Műhely",
        "Station": "Pályaudvar",
        "Beach": "Tengerpart",
        "Playground": "Játszótér"
    })
} satisfies TaskRuntimeCopyEntry
