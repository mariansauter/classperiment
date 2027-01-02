import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    // the runner, the result and the panel take their texts from the
    // material in the device's language (mouselabSearchMaterials.ts);
    // these are the instructions and the preview, verbatim from the
    // specification (lower-case du).
    // tests/mouselabSearch.test.ts checks that no German table changes a
    // text of the German material
    instructions: section({
        "Choosing a room": "Szobaválasztás",
        "Imagine you are looking for a room in a shared flat. You are about to make four decisions between rooms. Each room has four details: rent per month in € (bills included), travel time to the university in minutes, room size in m² and light from 1 (dark) to 5 (very bright). The details are covered. Tap or click a field to uncover it; it stays open until you open another field. Look at as many or as few details as you like, then choose the room you would take. There is no right or wrong choice and no time limit. The rooms and amounts are made up.": "Képzeld el, hogy szobát keresel egy közösen bérelt lakásban. Négyszer kell szobák közül választanod. Minden szobáról négy adatot tudhatsz meg: a havi bérleti díjat euróban (€, rezsivel együtt), az utat az egyetemig percben, a szoba méretét m²-ben és a világosságát 1-től (sötét) 5-ig (nagyon világos). Az adatok el vannak takarva. Koppints vagy kattints egy mezőre, és megnyílik; nyitva marad, amíg másik mezőt nem nyitsz meg. Annyi adatot nézz meg, amennyit szeretnél, aztán válaszd azt a szobát, amelyiket kivennéd. Nincs helyes vagy hibás választás, és nincs időkorlát. A szobák és az összegek kitaláltak.",
        "Tap or click a grey field to see the detail; tapping it again closes it. Then choose the room's letter below and tap Save choice. With a keyboard: Tab takes you into the grid, the arrow keys move between fields, Enter or Space opens one.": "Koppints vagy kattints egy szürke mezőre, és látod az adatot; ha újra rákoppintasz, a mező bezárul. Aztán válaszd ki alul a szoba betűjelét, és nyomd meg a „Választás mentése” gombot. Billentyűzettel: a Tab billentyűvel a táblázatba jutsz, a nyílbillentyűkkel lépkedhetsz a mezők között, az Enter vagy a szóköz billentyűvel megnyithatod a mezőt.",
        "How to respond": "Így válaszolj",
        "One practice round, then four decisions": "Egy rövid gyakorlás, majd négy döntés"
    }),
    // the preview on the instructions page (the café board, Café A · Price open)
    runner: section({
        // the interface texts the material module holds (mouselabSearchMaterials.ts): German from here since v0.23; the details, values, places and questions stay material
        "First you practise with two cafés.": "Először két kávézóval gyakorolsz.",
        "Start practice": "Gyakorlás indítása",
        "Skip task": "Feladat kihagyása",
        "Practice": "Gyakorlás",
        "Tap or click a grey field to see the detail.": "Koppints vagy kattints egy szürke mezőre, és látod az adatot.",
        "In practice: first open a field, then choose and save.": "A gyakorlásban előbb nyiss meg egy mezőt, aztán válassz, és mentsd el a választásodat.",
        "Save choice": "Választás mentése",
        "The practice is over. Next come four decisions between rooms in a shared flat. The fields work as in the practice.": "Vége a gyakorlásnak. Most négyszer kell választanod egy közösen bérelt lakás szobái közül. A mezők ugyanúgy működnek, mint a gyakorlásban.",
        "Start the decisions": "Döntések indítása",
        "Decision 1 of 4": "Döntés: 1 / 4",
        "Decision 2 of 4": "Döntés: 2 / 4",
        "Decision 3 of 4": "Döntés: 3 / 4",
        "Decision 4 of 4": "Döntés: 4 / 4",
        "Grid with 2 rooms and four details. Arrow keys move between the fields, Enter or Space opens one.": "Táblázat 2 szobával és négy adattal. A nyílbillentyűkkel lépkedhetsz a mezők között, az Enter vagy a szóköz billentyűvel megnyithatod a mezőt.",
        "Grid with 5 rooms and four details. Arrow keys move between the fields, Enter or Space opens one.": "Táblázat 5 szobával és négy adattal. A nyílbillentyűkkel lépkedhetsz a mezők között, az Enter vagy a szóköz billentyűvel megnyithatod a mezőt.",
        "Grid with two cafés and two details. Arrow keys move between the fields, Enter or Space opens one.": "Táblázat két kávézóval és két adattal. A nyílbillentyűkkel lépkedhetsz a mezők között, az Enter vagy a szóköz billentyűvel megnyithatod a mezőt.",
        "Done – thank you! Your choices have been saved.": "Kész, köszönjük! A választásaidat elmentettük.",
        "End task": "Feladat leállítása",
        "End the task? Your choices so far will then not count towards the class result.": "Leállítod a feladatot? Akkor az eddigi választásaid nem számítanak bele a kurzus eredményébe.",
        "Keep going": "Folytatás",
        "End": "Leállítás"
    }),
    // the interface texts the material module holds (mouselabSearchMaterials.ts): German from here since v0.23; the details, values, places and questions stay material
    summary: section({
        "Information search (Mouselab)": "Információkeresés (Mouselab)",
        "You skipped the task; there are no values.": "Kihagytad a feladatot, ezért nincsenek értékek.",
        "Fields opened with 2 rooms": "Megnyitott mezők, 2 szoba",
        "Fields opened with 5 rooms": "Megnyitott mezők, 5 szoba",
        "Difference 5 − 2 rooms": "Különbség, 5 − 2 szoba",
        "Search index with 2 rooms": "Keresési index, 2 szoba",
        "Search index with 5 rooms": "Keresési index, 5 szoba",
        "Openings in total": "Összes megnyitás",
        "points": "százalékpont",
        "Your search in your first decision with five rooms": "Így kerestél, amikor először választottál öt szoba közül",
        "Chosen: room A": "A választott szoba: A",
        "Chosen: room B": "A választott szoba: B",
        "Chosen: room C": "A választott szoba: C",
        "Chosen: room D": "A választott szoba: D",
        "Chosen: room E": "A választott szoba: E",
        "The numbers show the order in which you first opened the fields. You did not open the grey fields.": "A számok azt mutatják, milyen sorrendben nyitottad meg először a mezőket. A szürke mezőket nem nyitottad meg.",
        "In at least one decision you chose without opening a field. Your values therefore do not count towards the class's main value; your decisions appear only in the table of search extent.": "Legalább egy döntésnél úgy választottál, hogy egyetlen mezőt sem nyitottál meg. Az értékeid ezért nem számítanak bele a kurzus fő értékébe; a döntéseid csak a keresés terjedelmét mutató táblázatban jelennek meg.",
        "You ended the task early. Your values do not count towards the class result.": "A feladatot idő előtt leállítottad. Az értékeid nem számítanak bele a kurzus eredményébe.",
        "This was a repeat on the same device; it does not count towards the class result.": "Ez ismétlés volt ugyanazon az eszközön; nem számít bele a kurzus eredményébe.",
        "For every decision, what was saved is which fields you opened, in which order, for how long and with what (mouse, finger, pen or keyboard), how long the decision took, whether the page was hidden meanwhile and which room you chose; from the practice only the number of openings. The rooms were made up; there was no right choice.": "Minden döntésnél azt mentettük el, mely mezőket nyitottad meg, milyen sorrendben, mennyi időre és mivel (egér, ujj, toll vagy billentyűzet), meddig tartott a döntés, volt-e közben az oldal a háttérben, és melyik szobát választottad; a gyakorlásból csak a megnyitások számát. A szobák kitaláltak voltak, helyes választás nem volt.",
        "Board S1 (5 rooms)": "S1 táblázat (5 szoba)",
        "Board S2 (5 rooms)": "S2 táblázat (5 szoba)",
        "Board L1 (5 rooms)": "L1 táblázat (5 szoba)",
        "Board L2 (5 rooms)": "L2 táblázat (5 szoba)",
        "Room 1": "1. szoba",
        "Room 2": "2. szoba",
        "Room 3": "3. szoba",
        "Room 4": "4. szoba",
        "Room 5": "5. szoba",
        "chosen": "választották",
        "Share of persons who opened the field at least once; the positions were mixed for each person.": "Azok aránya, akik a mezőt legalább egyszer megnyitották; a helyeket mindenkinél megkevertük.",
        "No data yet.": "Még nincs adat."
    }, {
        // a label glued to the index ("random order: +0.12")
        "random order: ": "véletlen sorrend: "
    })
} satisfies TaskRuntimeCopyEntry
