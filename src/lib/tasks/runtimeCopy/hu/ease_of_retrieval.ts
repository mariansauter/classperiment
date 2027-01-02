import { section, type TaskRuntimeCopyEntry } from "../types"

// Ease of retrieval (v0.17.4): the chrome of "Remembering and judging"
// (the specification's buttons and steps); the task's texts (the two
// recall instructions, the privacy sentence, both questions and their
// labels) come from easeOfRetrievalMaterials.ts in the device's language
export default {
    instructions: section({
        "Remembering and judging": "Felidézés és megítélés",
        // the specification's common introduction, verbatim (lower-case du)
        "First you recall a few everyday situations, then you answer two short questions. Write only brief keywords, and no names or confidential details. Your notes are not shown to the class.": "Először felidézel néhány hétköznapi helyzetet, aztán két rövid kérdésre válaszolsz. Csak rövid kulcsszavakat írj, neveket és bizalmas részleteket ne. A jegyzeteidet a kurzus nem látja.",
        "Afterwards, answer according to your impression at this moment. ": "Utána a pillanatnyi benyomásod szerint válaszolj. ",
        // in a session; on /try the explanation and the own result follow the task at once
        "The explanation and the results appear once they are released to the whole class.": "A magyarázat és az eredmények akkor jelennek meg, amikor az oktató megmutatja őket az egész kurzusnak.",
        "The explanation and your result appear right after the task.": "A magyarázat és az eredményed közvetlenül a feladat után jelenik meg."
    }),
    runner: section({
        // the step line: Erinnern → Einschätzen → Abschluss
        "Progress": "Haladás",
        "Remember": "Felidézés",
        "Judge": "Megítélés",
        "Finish": "Befejezés",
        // the specification's buttons (a no-break space before the dash:
        // on a phone the second line never starts with it)
        "Start the recall phase": "Felidézés indítása",
        "Continue to judging": "Tovább a megítéléshez",
        "I can't think of anything else right now – continue": "Most nem jut eszembe több – tovább",
        "Save answer": "Válasz mentése",
        "Skip question": "Kérdés kihagyása",
        // the countdown, its announcements and the line after the deadline
        "Seconds left": "Hátralévő másodperc",
        "seconds left": "másodperc van hátra",
        "Time is up.": "Lejárt az idő.",
        // the fields' accessible names and the disabled button's hint
        "Situation": "Helyzet",
        "Available once every field holds at least three characters, or when the time is up.": "Akkor lesz elérhető, ha minden mezőben legalább három karakter áll, vagy ha lejárt az idő.",
        "Choose a value first, then save it.": "Először válassz egy értéket, majd mentsd el.",
        "Your answers are saved.": "A válaszaidat elmentettük.",
        // material interface texts (v0.23): the German variant derives them from these keys
        "Your keywords are for you alone. What is kept for the analysis is the number of keywords, the time you needed and your answers on the two scales.": "A kulcsszavaid csak neked szólnak. A kiértékeléshez a kulcsszavak számát, a felhasznált időt és a két skálán adott válaszaidat őrizzük meg."
    }),
    summary: section({
        "Availability heuristic: ease of retrieval": "Hozzáférhetőségi heurisztika: a felidézés könnyűsége",
        "Situations requested": "Kért helyzetek",
        "Keywords entered": "Beírt kulcsszavak",
        "fields with at least 3 characters": "legalább 3 karaktert tartalmazó mezők",
        "Your self-rating": "Az önértékelésed",
        "Ease of recall": "A felidézés könnyűsége",
        "Skipped": "Kihagyva",
        // the specification's sentence (lower-case du)
        "This is your judgement in this run. The task is not a personality test.": "Így ítélted meg magad most. A feladat nem személyiségteszt.",
        "This device had already started the recall in this session. Such a run is counted apart and is not part of the class results.": "Ezen az eszközön a felidézés ebben a munkamenetben már korábban is elindult. A mostani válaszaid külön számítanak, és nem részei a kurzus eredményének."
    })
} satisfies TaskRuntimeCopyEntry
