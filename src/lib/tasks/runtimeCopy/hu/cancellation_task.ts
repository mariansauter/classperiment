import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the instruction, the sentence for
// too little room) verbatim in its du-form; the other screens, the
// resolution, the result view and the panel are drafted (for review)
export default {
    instructions: section({
        "Cross Out the Circles": "Húzd át a köröket",
        // the specification's instruction, verbatim
        "Find all circles that are open at the top and tap or click them. Circles you have marked stay crossed out. Search as completely as you can. When you are done, choose “Done”. The field ends after one minute at the latest.": "Keresd meg az összes felül nyitott kört, és koppints vagy kattints rájuk. A megjelölt körök áthúzva maradnak. Lehetőleg egyet se hagyj ki. Ha végeztél, válaszd a „Kész” gombot. A mező legkésőbb egy perc után lezárul.",
        "Every new tap or click marks one circle; tapping it again does not remove the mark. In the two search fields there is no feedback. In a classroom session, the explanation and results appear after the instructor releases them.": "Minden új koppintás vagy kattintás egy kört jelöl meg; ha ugyanarra a körre még egyszer rákoppintasz, a jelölés megmarad. A két keresési mezőben nincs visszajelzés. Élő munkamenetben a magyarázat és az eredmények akkor jelennek meg, amikor az oktató megmutatja a kurzus eredményét.",
        "1 practice field (up to 30 s), then 2 search fields (up to 60 s each)": "1 gyakorló mező (legfeljebb 30 mp), majd 2 keresési mező (egyenként legfeljebb 60 mp)",
        // v0.20.9: the closed set (the specification's instruction with its own target) and the wide field
        "Find all closed circles (circles without a gap) and tap or click them. Circles you have marked stay crossed out. Search as completely as you can. When you are done, choose “Done”. The field ends after one minute at the latest.": "Keresd meg az összes zárt kört (olyan kört, amelyen nincs rés), és koppints vagy kattints rájuk. A megjelölt körök áthúzva maradnak. Lehetőleg egyet se hagyj ki. Ha végeztél, válaszd a „Kész” gombot. A mező legkésőbb egy perc után lezárul.",
        "The search fields are wide. If you use a phone, turn it to landscape.": "A keresési mezők szélesek. Ha telefont használsz, fordítsd fekvő helyzetbe."
    }),
    runner: section({
        // the preview on the instructions page
        "Target: open at the top": "Célkör: felül nyitott",
        "Target: closed": "Célkör: zárt",
        "Not a target": "Nem célkör",
        // the start screen
        "For this task you need a mouse, a touchpad, a pen or a touchscreen.": "Ehhez a feladathoz egér, érintőpad, toll vagy érintőképernyő kell.",
        "First a practice field with 12 circles (up to 30 s), then two search fields with 60 circles each (up to 60 s each). Every circle you tap or click stays crossed out.": "Először egy gyakorló mező következik 12 körrel (legfeljebb 30 mp), majd két keresési mező, egyenként 60 körrel (mezőnként legfeljebb 60 mp). Minden kör, amelyre rákoppintasz vagy rákattintasz, áthúzva marad.",
        // the specification's sentence for too little room, verbatim
        "The whole search field must be visible. Enlarge the window or turn your device.": "Az egész keresési mezőnek látszania kell. Nagyítsd meg az ablakot, vagy fordítsd el az eszközödet.",
        // v0.20.9: the closed set's target on the start screen; the wide field in a window higher than wide
        "The targets are the closed circles, the circles without a gap.": "A célkörök a zárt körök, vagyis azok, amelyeken nincs rés.",
        "The wide search field needs more width. Widen the window or turn your device to landscape.": "A széles keresési mezőhöz több hely kell. Szélesítsd ki az ablakot, vagy fordítsd fekvő helyzetbe az eszközödet.",
        "Start practice": "Gyakorlás indítása",
        "Skip task": "Feladat kihagyása",
        // the field
        "Practice": "Gyakorlás",
        "Field ": "Mező: ",
        " of 2": " / 2",
        "Done": "Kész",
        "Search field": "Keresési mező",
        "The time for this field is up.": "Lejárt az idő ennél a mezőnél.",
        // the practice resolution
        "Resolution of the practice field": "A gyakorló mező megoldása",
        " of 4 targets found": " / 4 célkör megtalálva",
        "target found": "megtalált célkör",
        "target left out": "kihagyott célkör",
        "circle marked without a target": "tévesen megjelölt kör",
        "Continue": "Tovább",
        // the screens
        "Now two search fields follow, without feedback. Choose “Done” when you are finished; after 60 seconds a field ends by itself.": "Most két keresési mező következik, visszajelzés nélkül. Ha végeztél, válaszd a „Kész” gombot; 60 másodperc után a mező magától lezárul.",
        "Start": "Indítás",
        "Short break – about 5 seconds are recommended. Continue when you are ready.": "Rövid szünet, körülbelül 5 másodperc ajánlott. Folytasd, ha készen állsz.",
        "Recommended pause: ": "Ajánlott szünet: ",
        "The practice field was interrupted for technical reasons (the page was in the background, or the window, the zoom or the orientation changed). The task goes on without the resolution.": "A gyakorló mező technikai okból megszakadt (az oldal a háttérbe került, vagy megváltozott az ablak mérete, a nagyítás vagy a tájolás). A feladat a megoldás bemutatása nélkül folytatódik.",
        "This field was interrupted for technical reasons (the page was in the background, or the window, the zoom or the orientation changed). It is not replaced.": "Ez a mező technikai okból megszakadt (az oldal a háttérbe került, vagy megváltozott az ablak mérete, a nagyítás vagy a tájolás). Ezt a mezőt nem pótoljuk.",
        "Done. Thank you.": "Kész. Köszönjük."
    }),
    summary: section({
        // the colon that code puts after a number or a name ("Row 3, column 4: marked") is a text of
        // its own, so a language can write it with a space before it (French)
        ": ": "; ",
        "Cancellation task: visualizing search paths": "Áthúzásos feladat: a keresési útvonal láthatóvá tétele",
        "You skipped the task. Your participation is counted.": "Kihagytad a feladatot. A részvételed így is számít.",
        "This run follows an earlier start on this device. It is counted apart and is not part of the class results.": "Ezen az eszközön ez a feladat már korábban is elindult. A mostani válaszaid külön számítanak, és nem részei a kurzus eredményének.",
        "Your hit share over both fields:": "A megtalált célkörök aránya a két mezőben:",
        "% of the targets (both fields with equal weight).": "% (a két mező azonos súllyal számít).",
        "Only one field ended regularly. Its hit share:": "Csak egy mező zárult le szabályosan. Az ott megtalált célkörök aránya:",
        "% of the 20 targets of that field. A summary over both fields needs two regularly ended fields.": "% (a mezőben 20 célkör volt). A két mező közös eredményéhez két szabályosan lezárult mező kell.",
        "No field ended regularly, so there is no result for this run.": "Egyik mező sem zárult le szabályosan, ezért most nincs eredményed.",
        "You left out no target in either field. That is common in this task (a ceiling effect); what stays informative is the order of your selections.": "Egyik mezőben sem hagytál ki célkört. Ez ennél a feladatnál gyakori (plafonhatás); az viszont így is tanulságos, milyen sorrendben jelölted meg a köröket.",
        // v0.20.9: the closed set's false marks by gap
        "Circles you marked without a target:": "Tévesen megjelölt körök:",
        "open on the left,": "bal oldalon nyitott,",
        "open on the right.": "jobb oldalon nyitott.",
        "The selection path shows the order of your selections, not your eye movements. These self-made fields are not a clinical test.": "A jelölési útvonal a jelöléseid sorrendjét mutatja, nem a szemmozgásodat. Ezek a saját készítésű mezők nem számítanak klinikai tesztnek.",
        "Show larger": "Nagyobb nézet",
        "Show smaller": "Kisebb nézet",
        // the legend of the path
        "first selection of a target": "célkör első jelölése",
        "circle marked without a target": "tévesen megjelölt kör",
        "revisit": "ismételt jelölés",
        "target left out": "kihagyott célkör",
        // one field
        "Field ": "Mező: ",
        "This field was not reached.": "Erre a mezőre nem került sor.",
        "This field was interrupted for technical reasons and is not evaluated.": "Ez a mező technikai okból megszakadt, ezért nem értékeljük ki.",
        "Targets found": "Megtalált célkörök",
        "of 20": "20 célkörből",
        "Targets left out": "Kihagyott célkörök",
        "left ": "bal: ",
        " · right ": " · jobb: ",
        "Side measure": "Oldalkülönbség",
        "left out on the left − on the right": "kihagyva: bal − jobb",
        "Marked without a target": "Téves jelölések",
        "of 40": "40 másik körből",
        "Revisits": "Ismételt jelölések",
        "immediately ": "azonnal: ",
        " · later ": " · később: ",
        "Presses beside the circles": "Nyomás a körök mellé",
        "Time": "Idő",
        "ended with “Done”": "a „Kész” gombbal lezárva",
        "ended after 60 s (no time to completion)": "60 mp után lezárult (nincs befejezési idő)",
        "First search side": "Elsőként keresett oldal",
        "left": "bal",
        "right": "jobb",
        "not determinable": "nem állapítható meg",
        // the playback of the path
        "Step back": "Egy lépés vissza",
        "Step forward": "Egy lépés előre",
        "Play": "Lejátszás",
        "Pause": "Szüneteltetés",
        "Show all": "Összes megjelenítése",
        "Step ": "Lépés: ",
        " of ": " / ",
        "Further presses not in the record:": "További, nem rögzített nyomások:",
        "All steps as a list": "Az összes lépés listában",
        "Row ": "Sor: ",
        ", column ": ", oszlop: ",
        "target, first selection": "célkör, első jelölés",
        "no target, marked": "nem célkör, megjelölve",
        "revisit (immediately)": "ismételt jelölés (azonnal)",
        "revisit (later)": "ismételt jelölés (később)",
        "beside the circles": "a körök mellé",
        // the panel "Cell map and search paths" (after the reveal)
        "No complete search fields yet.": "Még nincs teljes keresési mező.",
        "Cell map": "Cellatérkép",
        // the cell map's table for screen readers ("Row " stands above)
        "Column ": "Oszlop: ",
        "no target": "nincs célkör",
        "For this summary, two regularly ended fields per person are needed.": "Ehhez az összesítéshez résztvevőnként két szabályosan lezárult mező kell.",
        "Share of the targets found at each grid position (%), over both fields of the persons with two regularly ended fields; n = the targets that stood there. Empty positions held no target.": "A megtalált célkörök aránya a rács egyes helyein (%), azoknak a résztvevőknek a két mezője alapján, akiknél mindkét mező szabályosan lezárult; n = az adott helyen látható célkörök száma. Az üres helyeken nem volt célkör.",
        "Search paths (anonymous)": "Keresési útvonalak (névtelen)",
        "Single search paths are offered from 3 persons with a regularly ended field.": "Egy-egy keresési útvonal akkor jeleníthető meg, ha legalább 3 résztvevőnek van szabályosan lezárult mezője.",
        // the choice of a path: the letters in a list, "Choose" first
        "Search path": "Keresési útvonal",
        "Choose": "Válassz",
        "Choose a search path to show it. Nothing is shown before.": "A megjelenítéshez válassz egy keresési útvonalat. Addig semmi sem látható.",
        "This field did not end regularly.": "Ez a mező nem zárult le szabályosan.",
        "The selection path shows the order of the selections, not eye movements.": "A jelölési útvonal a jelölések sorrendjét mutatja, nem a szemmozgást.",
        // more than 60 persons (or very long logs): the paths beyond the cap
        "Not offered (the list is capped): ": "Nem választható (a lista hossza korlátozott): "
    })
} satisfies TaskRuntimeCopyEntry
