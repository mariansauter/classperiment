import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (title, intro, the size-check
// message, the question, "Gesehen" / "Nicht gesehen", the instruction
// before the test, the insufficiency line and the resolution) in its
// wording with lower-case du; the object names are German on every device
export default {
    instructions: section({
        // the specification's neutral title and intro, verbatim (lower-case du)
        "A Room and Its Objects": "Egy szoba és a tárgyai",
        "Look at the room carefully. A few short tasks follow.": "Nézd meg figyelmesen a szobát. Utána néhány rövid feladat következik.",
        // the size check takes its buttons only; F and J answer the digits and the objects (the keys only where a keyboard is likely)
        "First a short size check shows how large the room will appear; answer it with the buttons on the screen.": "Először egy rövid méretellenőrzés mutatja meg, mekkora lesz a szoba képe; a képernyőn lévő gombokkal válaszolj.",
        "Later you answer with two buttons on the screen or with the keys F and J.": "Később a képernyőn lévő két gombbal vagy az F és a J billentyűvel válaszolsz.",
        "Later you answer with two buttons on the screen.": "Később a képernyőn lévő két gombbal válaszolsz.",
        "Keep this page in front while the room is shown: if the page is hidden, another window comes to the front or the view changes, the run ends. In a classroom session, the explanation and results appear after the instructor releases them.": "Tartsd ezt az oldalt előtérben, amíg a szoba látható. Ha az oldal a háttérbe kerül, egy másik ablak jelenik meg előtte, vagy megváltozik a nézet, a feladat véget ér. Élő munkamenetben a magyarázat és az eredmények akkor jelennek meg, amikor az oktató megmutatja a kurzus eredményét.",
        "A size check, a room for 30 seconds, then a few short tasks": "Méretellenőrzés, egy szoba 30 másodpercig, aztán néhány rövid feladat"
    }),
    runner: section({
        "Seen: left button. Not seen: right button.": "Láttam: bal oldali gomb. Nem láttam: jobb oldali gomb.",
        "Not seen: left button. Seen: right button.": "Nem láttam: bal oldali gomb. Láttam: jobb oldali gomb.",
        "Seen: left button or F. Not seen: right button or J.": "Láttam: bal oldali gomb vagy F billentyű. Nem láttam: jobb oldali gomb vagy J billentyű.",
        "Not seen: left button or F. Seen: right button or J.": "Nem láttam: bal oldali gomb vagy F billentyű. Láttam: jobb oldali gomb vagy J billentyű.",
        // the size check
        "Before the start: a short size check.": "Kezdés előtt: rövid méretellenőrzés.",
        "The room will be shown at this size. Can you clearly make out both objects?": "A szoba ebben a méretben jelenik meg. Mindkét tárgyat tisztán felismered?",
        // the specification's message, verbatim (lower-case du)
        "Please use a larger view or turn your device.": "Használj nagyobb nézetet, vagy fordítsd el az eszközödet.",
        "Please zoom the page back to its normal size before you start.": "Kezdés előtt állítsd vissza az oldal nagyítását a normál méretre.",
        "I can clearly make out both": "Mindkettőt tisztán felismerem",
        "Not clearly": "Nem tisztán",
        // the screen before the picture
        "The room will now be shown for 30 seconds. Look at it carefully.": "Most 30 másodpercig látható a szoba. Nézd meg figyelmesen.",
        "Then ten digits follow, one every 3 seconds. Decide for each digit whether it is even or odd.": "Ezután tíz számjegy következik, 3 másodpercenként egy. Mindegyikről döntsd el, hogy páros vagy páratlan.",
        "Even: left button or F. Odd: right button or J.": "Páros: bal oldali gomb vagy F billentyű. Páratlan: jobb oldali gomb vagy J billentyű.",
        "Even: left button. Odd: right button.": "Páros: bal oldali gomb. Páratlan: jobb oldali gomb.",
        "Keep this page in front while the room is shown; otherwise the run ends.": "Tartsd ezt az oldalt előtérben, amíg a szoba látható, különben a feladat véget ér.",
        "Show the room": "Szoba megjelenítése",
        // the picture's neutral accessible name
        "Picture of a room": "Egy szoba képe",
        // the digits
        "Even or odd?": "Páros vagy páratlan?",
        "even": "páros",
        "odd": "páratlan",
        // the test
        "Object ": "Tárgy: ",
        " of 16": " / 16",
        // the specification's question and buttons
        "Was this object visible in the picture?": "Látható volt ez a tárgy a képen?",
        "Seen": "Láttam",
        "Not seen": "Nem láttam",
        // the specification's instruction before the test, verbatim (lower-case du)
        "Decide for each object whether it was visible in the picture. Answer from memory. You cannot look at the picture again now.": "Minden tárgyról döntsd el, hogy látható volt-e a képen. Emlékezetből válaszolj. A képet most már nem nézheted meg újra.",
        "You have up to 6 seconds for each object.": "Minden tárgyra legfeljebb 6 másodperced van.",
        "Start": "Indítás",
        // the neutral pages after an interruption
        "The page was in the background or another window was in front. This object is not counted and will not be shown again. Continue when you are ready.": "Az oldal a háttérbe került, vagy egy másik ablak volt előtérben. Ez a tárgy nem számít, és nem jelenik meg újra. Folytasd, ha készen állsz.",
        "Continue": "Tovább",
        "Run interrupted": "A feladat megszakadt",
        "While the room was shown, the page was hidden, another window came to the front or the view changed. This run is saved as interrupted and is not part of the class results; the room will not be shown again.": "Amíg a szoba látható volt, az oldal a háttérbe került, egy másik ablak jelent meg előtte, vagy megváltozott a nézet. A válaszaidat megszakadt feladatként mentjük, és nem számítanak bele a kurzus eredményébe; a szoba nem jelenik meg újra.",
        "OK": "Rendben",
        "Done. Thank you.": "Kész. Köszönjük."
    }),
    summary: section({
        "Schema-guided scene memory: what was in the office?": "Sémavezérelt jelenetemlékezet: mi volt az irodában?",
        "Run interrupted: while the room was shown, the page was hidden, another window came to the front or the view changed. This run is not evaluated and is not part of the class results.": "A feladat megszakadt: amíg a szoba látható volt, az oldal a háttérbe került, egy másik ablak jelent meg előtte, vagy megváltozott a nézet. A válaszaidat nem értékeljük ki, és nem számítanak bele a kurzus eredményébe.",
        "This run repeats an earlier start on this device. It is counted apart and is not part of the class results.": "Ezen az eszközön ez a feladat már korábban is elindult. A mostani válaszaid külön számítanak, és nem részei a kurzus eredményének.",
        "Your difference in false recognitions (missing office-typical minus missing unusual objects): ": "A téves felismerések különbsége nálad (a képről hiányzó tárgyaknál: irodára jellemző − szokatlan): ",
        " points.": " százalékpont.",
        "With four objects per kind, this value moves in coarse steps and is very uncertain.": "Mivel mindkét fajtából csak négy tárgy van, ez az érték nagy lépésekben változik, és nagyon bizonytalan.",
        // the specification's sentence, verbatim
        "Answers to several objects are missing for the comparison.": "Az összehasonlításhoz több tárgynál hiányzik a válasz.",
        // the four cells
        "In the picture: judged as seen": "A képen volt: „Láttam” válasz",
        "Not in the picture: judged as seen": "Nem volt a képen: „Láttam” válasz",
        "Office-typical objects": "Irodára jellemző tárgyak",
        "Unusual objects": "Szokatlan tárgyak",
        " of ": " / ",
        "no valid answer": "nincs érvényes válasz",
        "No answer in time:": "Nem érkezett válasz időben:",
        " of 16": " / 16",
        "Not counted after an interruption:": "Megszakítás miatt nem számít:",
        // the specification's resolution, verbatim; both pictures (also the projector panel) and the solution by form
        "The two pictures contained different objects. This makes it possible to compare, for each object, how often it was remembered when it was actually present or absent.": "A két képen különböző tárgyak voltak. Így minden tárgynál összehasonlítható, milyen gyakran emlékeztek rá, amikor valóban a képen volt, és amikor nem.",
        "Picture A": "„A” kép",
        "Picture B": "„B” kép",
        "your picture": "a te képed",
        "Office-typical: ": "Irodára jellemző: ",
        "Unusual: ": "Szokatlan: ",
        "Object": "Tárgy",
        "In picture": "A képen",
        "Shaded rows: objects in your picture. Bold answers: judged as seen although the object was missing from your picture.": "Színezett sorok: a te képeden szereplő tárgyak. Félkövér válaszok: „Láttam”, pedig a tárgy nem volt a képeden.",
        "Your answer": "A válaszod",
        "office-typical": "irodára jellemző",
        "unusual": "szokatlan",
        "Seen": "Láttam",
        "Not seen": "Nem láttam",
        "No answer in time": "Nem érkezett válasz időben",
        "Not counted (interruption)": "Nem számít (megszakadt)",
        "not asked": "nem kérdeztük"
    })
} satisfies TaskRuntimeCopyEntry
