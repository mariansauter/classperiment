import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    // the runner, the result and the panel take their texts from the
    // material in the device's language (mouselabSearchMaterials.ts);
    // these are the instructions and the preview, verbatim from the
    // specification (lower-case du).
    // tests/mouselabSearch.test.ts checks that no German table changes a
    // text of the German material
    instructions: section({
        "Choosing a room": "Wybór pokoju",
        "Imagine you are looking for a room in a shared flat. You are about to make four decisions between rooms. Each room has four details: rent per month in € (bills included), travel time to the university in minutes, room size in m² and light from 1 (dark) to 5 (very bright). The details are covered. Tap or click a field to uncover it; it stays open until you open another field. Look at as many or as few details as you like, then choose the room you would take. There is no right or wrong choice and no time limit. The rooms and amounts are made up.": "Wyobraź sobie, że szukasz pokoju w mieszkaniu wynajmowanym wspólnie z innymi osobami. Za chwilę podejmiesz cztery decyzje, który pokój wybrać. O każdym pokoju są cztery informacje: czynsz za miesiąc w € (z opłatami), czas dojazdu na uczelnię w minutach, powierzchnia pokoju w m² i światło od 1 (ciemno) do 5 (bardzo jasno). Informacje są zakryte. Naciśnij pole, aby je odsłonić; pozostaje odsłonięte, dopóki nie odsłonisz innego. Obejrzyj tyle informacji, ile chcesz, a potem wybierz pokój, który chcesz wziąć. Nie ma dobrego ani złego wyboru i nie ma limitu czasu. Pokoje i kwoty są zmyślone.",
        "Tap or click a grey field to see the detail; tapping it again closes it. Then choose the room's letter below and tap Save choice. With a keyboard: Tab takes you into the grid, the arrow keys move between fields, Enter or Space opens one.": "Naciśnij szare pole, aby zobaczyć informację; ponowne naciśnięcie ją zakrywa. Potem wybierz poniżej literę pokoju i naciśnij „Zapisz wybór”. Na klawiaturze: klawisz Tab przenosi do siatki, klawiszami strzałek przechodzisz między polami, Enter lub spacja odsłania pole.",
        "How to respond": "Jak odpowiadać",
        "One practice round, then four decisions": "Jeden trening, potem cztery decyzje"
    }),
    // the preview on the instructions page (the café board, Café A · Price open)
    runner: section({
        // the interface texts the material module holds (mouselabSearchMaterials.ts): German from here since v0.23; the details, values, places and questions stay material
        "First you practise with two cafés.": "Najpierw krótki trening z dwiema kawiarniami.",
        "Start practice": "Rozpocznij trening",
        "Skip task": "Pomiń zadanie",
        "Practice": "Trening",
        "Tap or click a grey field to see the detail.": "Naciśnij szare pole, aby zobaczyć informację.",
        "In practice: first open a field, then choose and save.": "W treningu: najpierw odsłoń pole, potem wybierz i zapisz.",
        "Save choice": "Zapisz wybór",
        "The practice is over. Next come four decisions between rooms in a shared flat. The fields work as in the practice.": "Koniec treningu. Teraz cztery decyzje, w których wybierasz pokój we wspólnym mieszkaniu. Pola działają tak samo jak w treningu.",
        "Start the decisions": "Przejdź do decyzji",
        "Decision 1 of 4": "Decyzja 1 z 4",
        "Decision 2 of 4": "Decyzja 2 z 4",
        "Decision 3 of 4": "Decyzja 3 z 4",
        "Decision 4 of 4": "Decyzja 4 z 4",
        "Grid with 2 rooms and four details. Arrow keys move between the fields, Enter or Space opens one.": "Siatka: 2 pokoje i cztery informacje. Klawiszami strzałek przechodzisz między polami, Enter lub spacja odsłania pole.",
        "Grid with 5 rooms and four details. Arrow keys move between the fields, Enter or Space opens one.": "Siatka: 5 pokoi i cztery informacje. Klawiszami strzałek przechodzisz między polami, Enter lub spacja odsłania pole.",
        "Grid with two cafés and two details. Arrow keys move between the fields, Enter or Space opens one.": "Siatka: dwie kawiarnie i dwie informacje. Klawiszami strzałek przechodzisz między polami, Enter lub spacja odsłania pole.",
        "Done – thank you! Your choices have been saved.": "Gotowe. Dziękujemy! Twoje wybory są zapisane.",
        "End task": "Zakończ zadanie",
        "End the task? Your choices so far will then not count towards the class result.": "Zakończyć zadanie? Twoje dotychczasowe wybory nie wejdą wtedy do wyniku grupy.",
        "Keep going": "Wróć do zadania",
        "End": "Zakończ"
    }),
    // the interface texts the material module holds (mouselabSearchMaterials.ts): German from here since v0.23; the details, values, places and questions stay material
    summary: section({
        "Information search (Mouselab)": "Wyszukiwanie informacji (Mouselab)",
        "You skipped the task; there are no values.": "Zadanie pominięte; nie ma żadnych wartości.",
        "Fields opened with 2 rooms": "Odsłonięte pola: 2 pokoje",
        "Fields opened with 5 rooms": "Odsłonięte pola: 5 pokoi",
        "Difference 5 − 2 rooms": "Różnica: 5 pokoi − 2 pokoje",
        "Search index with 2 rooms": "Wskaźnik wyszukiwania: 2 pokoje",
        "Search index with 5 rooms": "Wskaźnik wyszukiwania: 5 pokoi",
        "Openings in total": "Odsłonięcia łącznie",
        "points": "p.p.",
        "Your search in your first decision with five rooms": "Twoje wyszukiwanie w pierwszej decyzji z pięcioma pokojami",
        "Chosen: room A": "Wybrany: pokój A",
        "Chosen: room B": "Wybrany: pokój B",
        "Chosen: room C": "Wybrany: pokój C",
        "Chosen: room D": "Wybrany: pokój D",
        "Chosen: room E": "Wybrany: pokój E",
        "The numbers show the order in which you first opened the fields. You did not open the grey fields.": "Liczby pokazują, w jakiej kolejności pola zostały odsłonięte po raz pierwszy. Szare pola nie zostały odsłonięte.",
        "In at least one decision you chose without opening a field. Your values therefore do not count towards the class's main value; your decisions appear only in the table of search extent.": "Co najmniej jedna decyzja zapadła bez odsłonięcia żadnego pola. Dlatego twoje wartości nie wchodzą do głównego wyniku grupy; twoje decyzje pojawiają się tylko w tabeli z zakresem wyszukiwania.",
        "You ended the task early. Your values do not count towards the class result.": "Zadanie zakończone przed czasem. Twoje wartości nie wchodzą do wyniku grupy.",
        "This was a repeat on the same device; it does not count towards the class result.": "To było powtórne podejście na tym samym urządzeniu; nie wchodzi ono do wyniku grupy.",
        "For every decision, what was saved is which fields you opened, in which order, for how long and with what (mouse, finger, pen or keyboard), how long the decision took, whether the page was hidden meanwhile and which room you chose; from the practice only the number of openings. The rooms were made up; there was no right choice.": "Przy każdej decyzji zapisano, które pola zostały odsłonięte, w jakiej kolejności, na jak długo i czym (mysz, palec, rysik czy klawiatura), ile trwała decyzja, czy strona była w tym czasie w tle i który pokój został wybrany; z treningu tylko liczbę odsłonięć. Pokoje były zmyślone; nie było właściwego wyboru.",
        "Board S1 (5 rooms)": "Plansza S1 (5 pokoi)",
        "Board S2 (5 rooms)": "Plansza S2 (5 pokoi)",
        "Board L1 (5 rooms)": "Plansza L1 (5 pokoi)",
        "Board L2 (5 rooms)": "Plansza L2 (5 pokoi)",
        "Room 1": "Pokój 1",
        "Room 2": "Pokój 2",
        "Room 3": "Pokój 3",
        "Room 4": "Pokój 4",
        "Room 5": "Pokój 5",
        "chosen": "wybrany",
        "Share of persons who opened the field at least once; the positions were mixed for each person.": "Odsetek osób, które odsłoniły pole co najmniej raz; u każdej osoby położenie pól było inaczej wymieszane.",
        "No data yet.": "Na razie brak danych."
    }, {
        // a label glued to the index ("random order: +0.12")
        "random order: ": "losowa kolejność: "
    })
} satisfies TaskRuntimeCopyEntry
