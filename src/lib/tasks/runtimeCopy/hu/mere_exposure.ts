import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (title, introduction, start
// button, "Betrachtungsphase", question, anchors, buttons, progress line,
// personal failure note) in its lower-case du-form; the room sentence
// comes from the page's shared notice (pages.task.space).
export default {
    instructions: section({
        "Looking at shapes": "Alakzatok nézése",
        "First you will see a short sequence of abstract shapes. Look at the shapes attentively; you do not need to click anything or memorise anything. Afterwards you will rate some shapes based on your personal impression. There are no right or wrong ratings. The explanation and the class results appear after the shared reveal.": "Először elvont alakzatok rövid sorozata jelenik meg. Nézd figyelmesen az alakzatokat; semmire sem kell kattintanod, és semmit sem kell megjegyezned. Utána néhány alakzatot értékelsz a személyes benyomásod alapján. Nincs helyes vagy hibás értékelés. A magyarázat és a kurzus eredménye akkor jelenik meg, amikor az oktató megmutatja az egész kurzusnak.",
        "About one minute of looking, then 12 ratings": "Körülbelül egy perc megfigyelés, aztán 12 értékelés"
    }),
    runner: section({
        "Abstract shape": "Elvont alakzat",
        "The viewing phase takes about one minute. Keep this page in front during it; you do not need to click anything.": "A megfigyelés körülbelül egy percig tart. Közben tartsd ezt az oldalt előtérben; semmire sem kell kattintanod.",
        "Start looking at the shapes": "Megfigyelés indítása",
        "Viewing phase": "Megfigyelés",
        "The viewing phase was interrupted because a shape was not shown for the planned time.": "A megfigyelés megszakadt, mert az egyik alakzat nem a tervezett ideig volt látható.",
        "The viewing phase was interrupted because the page was in the background or another window was in front.": "A megfigyelés megszakadt, mert az oldal a háttérbe került, vagy egy másik ablak volt előtérben.",
        "The viewing phase was interrupted because the window size, the zoom or the orientation changed.": "A megfigyelés megszakadt, mert megváltozott az ablak mérete, a nagyítás vagy a tájolás.",
        "You can finish the task, but this run is not part of the class comparison. The viewing phase continues with the next shapes. Continue when you are ready.": "A feladatot befejezheted, de a mostani válaszaid nem számítanak bele a kurzus összesített eredményébe. A megfigyelés a következő alakzatokkal folytatódik. Folytasd, ha készen állsz.",
        "You can finish the task, but this run is not part of the class comparison. The viewing phase is over; the ratings follow. Continue when you are ready.": "A feladatot befejezheted, de a mostani válaszaid nem számítanak bele a kurzus összesített eredményébe. A megfigyelésnek vége, az értékelések következnek. Folytasd, ha készen állsz.",
        "Continue": "Tovább",
        "The viewing phase is over.": "Vége a megfigyelésnek.",
        "Now you will rate shapes based on your personal impression: 1 means you do not like the shape at all, 4 means medium, 7 means you like it very much. There are no right or wrong ratings.": "Most alakzatokat értékelsz a személyes benyomásod alapján. 1: egyáltalán nem tetszik az alakzat, 4: közepesen tetszik, 7: nagyon tetszik. Nincs helyes vagy hibás értékelés.",
        "An example, not part of the task: if you liked this triangle very much, you would choose 7; not at all, 1; somewhere in between, a value in the middle.": "Egy példa, amely nem része a feladatnak: ha ez a háromszög nagyon tetszene, a 7-es értéket választanád; ha egyáltalán nem, az 1-es értéket; ha a kettő között, akkor egy középső értéket.",
        "You can change a value until you save it. Saved ratings cannot be changed.": "Az értéket a mentésig módosíthatod. Az elmentett értékelésen már nem lehet változtatni.",
        "Start rating": "Értékelés indítása",
        "Rating ": "Értékelés: ",
        " of 12": " / 12",
        "How much do you like this shape?": "Mennyire tetszik ez az alakzat?",
        "I do not like it at all": "egyáltalán nem tetszik",
        "medium": "közepesen",
        "I like it very much": "nagyon tetszik",
        "Save rating": "Értékelés mentése",
        "Skip this shape": "Alakzat kihagyása",
        "Done. Thank you.": "Kész. Köszönjük."
    }),
    summary: section({
        "Mere exposure: repetition and liking": "A puszta kitettség hatása: ismétlés és tetszés",
        "Your ratings": "Az értékeléseid",
        "This device had already started this task in this session. Such a run is counted apart and is not part of the class results.": "Ezen az eszközön ez a feladat ebben a munkamenetben már korábban is elindult. A mostani válaszaid külön számítanak, és nem részei a kurzus eredményének.",
        "Your run contains missing ratings or an interrupted viewing phase. Your individual ratings remain visible; no reliable comparison of the repetition levels is calculated from them.": "Nálad hiányzik néhány értékelés, vagy megszakadt a megfigyelés. Az egyes értékeléseid továbbra is láthatók, de az ismétlések hatását nem lehet belőlük megbízhatóan kiszámítani.",
        "Difference: 8 − 0 previous presentations": "Különbség: 8 − 0 korábbi bemutatás",
        "scale points": "skálapont",
        "mean liking, scale 1 to 7": "átlagos tetszés, skála: 1–7",
        "Shown 0 times before": "0 korábbi bemutatás",
        "Shown 2 times before": "2 korábbi bemutatás",
        "Shown 8 times before": "8 korábbi bemutatás",
        "mean of 4 ratings": "4 értékelés átlaga",
        "Ratings given: ": "Leadott értékelések: ",
        " of 12": " / 12",
        " · skipped: ": " · kihagyva: ",
        "A positive difference means that you liked the shapes you had seen eight times before more than the shapes that were new when you rated them. With four shapes per level a single run varies a lot; the class comparison says more. This short task allows no conclusion about how easily an individual person is influenced.": "A pozitív különbség azt jelenti, hogy az előzőleg nyolcszor látott alakzatok jobban tetszettek neked, mint azok, amelyek az értékeléskor újak voltak. Szintenként négy alakzat mellett egy-egy résztvevő értéke erősen ingadozik; a kurzus összesített eredménye többet mond. Ez a rövid feladat nem árulja el, hogy valaki milyen könnyen befolyásolható.",
        "Show the twelve shapes with your ratings": "A tizenkét alakzat az értékeléseiddel",
        "The numbers of presentations are the planned ones; your viewing phase was interrupted.": "Itt a bemutatások tervezett száma látható; nálad a megfigyelés megszakadt.",
        "Not shown before (new when rated)": "Korábban nem volt látható (az értékeléskor új)",
        "your rating: ": "az értékelésed: ",
        "skipped": "kihagyva",
        "not reached": "nem került sorra",
        "Group ": "Alakzatcsoport: ",
        "How often each group was shown before the rating, by material rotation (every person had one rotation)": "Hányszor voltak láthatók az egyes alakzatcsoportok az értékelés előtt, az anyag rotációi szerint (minden résztvevő egy rotációt kapott)",
        "Rotation": "Rotáció"
    })
} satisfies TaskRuntimeCopyEntry
