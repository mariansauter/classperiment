import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences in its du-form (the intro, the
// content note, the screens, the message row, the grid, the pause texts,
// the end dialog, the result, the figure and the lecturer panel); the
// scenes are drawn in code without any text
export default {
    instructions: section({
        "What Changes?": "Co się zmienia?",
        // the specification's introduction, verbatim
        "You will see pictures of everyday scenes. Each picture keeps alternating with a second version in which exactly one thing is different: an object is there one moment and gone the next. Sometimes a grey field appears briefly between the two versions, so the picture flickers.": "Zobaczysz obrazy scen z życia codziennego. Każdy obraz pojawia się na przemian z drugą wersją, w której dokładnie jedna rzecz jest inna: jakiś przedmiot raz jest, a raz go nie ma. Czasem między dwiema wersjami na krótko pojawia się szary ekran, więc obraz migocze.",
        "Look for the change. As soon as you have clearly seen it, press “Found it” (the button below the picture, or the space bar). Then choose the box in which something changed and confirm. You have one try per picture. Please do not guess: if you find nothing, the next picture follows by itself after 30 seconds.": "Szukaj zmiany. Gdy tylko wyraźnie ją zobaczysz, naciśnij „Widzę zmianę” (przycisk pod obrazem albo spacja). Potem wybierz pole, w którym coś się zmieniło, i potwierdź. Przy każdym obrazie możesz odpowiedzieć tylko raz. Nie zgaduj: jeśli nic nie znajdziesz, po 30 sekundach automatycznie pojawi się następny obraz.",
        "You start with 2 practice pictures. Then come 12 pictures. The whole task takes about 3 to 5 minutes.": "Na początku są 2 obrazy treningowe. Potem 12 obrazów. Całe zadanie trwa około 3–5 minut.",
        // the preview: the first practice picture with the button as a pattern
        "Found it": "Widzę zmianę",
        "Space": "Spacja",
        "Each picture alternates with a changed version.": "Każdy obraz pojawia się na przemian ze zmienioną wersją."
    }),
    runner: section({
        // the start screen: the introduction, the content note, the motion line, the buttons
        "You will see pictures of everyday scenes. Each picture keeps alternating with a second version in which exactly one thing is different: an object is there one moment and gone the next. Sometimes a grey field appears briefly between the two versions, so the picture flickers.": "Zobaczysz obrazy scen z życia codziennego. Każdy obraz pojawia się na przemian z drugą wersją, w której dokładnie jedna rzecz jest inna: jakiś przedmiot raz jest, a raz go nie ma. Czasem między dwiema wersjami na krótko pojawia się szary ekran, więc obraz migocze.",
        "Look for the change. As soon as you have clearly seen it, press “Found it” (the button below the picture, or the space bar). Then choose the box in which something changed and confirm. You have one try per picture. Please do not guess: if you find nothing, the next picture follows by itself after 30 seconds.": "Szukaj zmiany. Gdy tylko wyraźnie ją zobaczysz, naciśnij „Widzę zmianę” (przycisk pod obrazem albo spacja). Potem wybierz pole, w którym coś się zmieniło, i potwierdź. Przy każdym obrazie możesz odpowiedzieć tylko raz. Nie zgaduj: jeśli nic nie znajdziesz, po 30 sekundach automatycznie pojawi się następny obraz.",
        "You start with 2 practice pictures. Then come 12 pictures. The whole task takes about 3 to 5 minutes.": "Na początku są 2 obrazy treningowe. Potem 12 obrazów. Całe zadanie trwa około 3–5 minut.",
        "In this task, pictures alternate with a grey field about two and a half times per second, so they flicker. If flickering pictures are unpleasant for you or you are sensitive to flickering light, skip the task. You can choose “End task” at any time; the flickering stops at once.": "W tym zadaniu obrazy pojawiają się na przemian z szarym ekranem około dwa i pół raza na sekundę, więc migoczą. Jeśli migoczące obrazy są dla ciebie nieprzyjemne albo reagujesz wrażliwie na migoczące światło, pomiń zadanie. W każdej chwili możesz wybrać „Zakończ zadanie”; migotanie od razu ustanie.",
        "Your device is set to reduce motion. This task flickers; you can skip it.": "Na twoim urządzeniu włączone jest ograniczanie ruchu. W tym zadaniu obraz migocze; możesz pominąć zadanie.",
        "Start practice": "Rozpocznij trening",
        "Skip task": "Pomiń zadanie",
        // the status row (the numbers in their own text nodes)
        "One moment …": "Chwileczkę…",
        "Practice · picture ": "Trening · Obraz ",
        " of 2": " z 2",
        "Picture ": "Obraz ",
        " of 12": " z 12",
        // the message row (each at most 60 characters)
        "Press “Found it” as soon as you see the change.": "Naciśnij „Widzę zmianę”, gdy tylko zobaczysz zmianę.",
        "Where did something change? Choose the box.": "Gdzie coś się zmieniło? Wybierz pole.",
        "Correct – this is where something changed.": "Poprawnie. Tutaj coś się zmieniło.",
        "Not quite – the change was here.": "Niezupełnie. Zmiana była tutaj.",
        "Time is up – the change was here.": "Czas minął. Zmiana była tutaj.",
        // the picture, the grid and the action button
        "Picture": "Obraz",
        "Box of the change": "Pole ze zmianą",
        "Found it": "Widzę zmianę",
        "Space": "Spacja",
        "Confirm choice": "Potwierdź wybór",
        "Next picture": "Następny obraz",
        "Continue": "Dalej",
        // the practice end
        "Practice is over. Now come 12 pictures. In each one, look for the change, press “Found it” and then choose the box. You have one try per picture and at most 30 seconds. Please do not tell anyone what you found.": "Koniec treningu. Teraz 12 obrazów. Na każdym szukaj zmiany, naciśnij „Widzę zmianę”, a potem wybierz pole. Przy każdym obrazie możesz odpowiedzieć tylko raz, w ciągu najwyżej 30 sekund. Nie mów nikomu, jakie to były zmiany.",
        "Start the pictures": "Pokaż obrazy",
        // the pause screen (the restart text is drafted for review)
        "The picture does not fit into the window right now. Enlarge the window or turn your device, then tap “Resume”.": "Obraz nie mieści się teraz w oknie. Powiększ okno lub obróć urządzenie, a potem naciśnij „Wznów”.",
        "The task is paused. The last picture does not count.": "Zadanie jest wstrzymane. Ostatni obraz się nie liczy.",
        "The task is paused. The picture starts again when you continue.": "Zadanie jest wstrzymane. Po wznowieniu obraz zacznie się od nowa.",
        "Resume": "Wznów",
        "Done – thank you!": "Gotowe. Dziękujemy!",
        // "End task" and its dialog, verbatim
        "End task": "Zakończ zadanie",
        "End the task? Your answers so far will then not count towards the class result.": "Zakończyć zadanie? Twoje dotychczasowe odpowiedzi nie wejdą wtedy do wyniku grupy.",
        "Keep going": "Wróć do zadania",
        "End": "Zakończ"
    }, {
        // the grid's accessible names "Row r, column c" piece by piece
        "Row ": "Wiersz ",
        ", column ": ", kolumna "
    }),
    summary: section({
        "Change blindness: the flicker paradigm with and without a blank": "Ślepota na zmiany: paradygmat migotania z pustym ekranem i bez niego",
        "You skipped the task.": "Zadanie pominięte.",
        "Your participation is counted.": "Twój udział został policzony.",
        "You ended the task early. This round gives no comparison.": "Zadanie zakończone przed czasem. To podejście nie pozwala na porównanie.",
        "It does not count towards the class result.": "Nie wchodzi ono do wyniku grupy.",
        // the tiles, verbatim; a missing value is a dash read as "missing"
        "With the blank (median)": "Z pustym ekranem (mediana)",
        "Without the blank (median)": "Bez pustego ekranu (mediana)",
        "Your difference": "Twoja różnica",
        "Found with / without the blank": "Znalezione: z pustym ekranem / bez",
        "With the blank: central object / marginal detail": "Z pustym ekranem: obiekt centralny / drugorzędny szczegół",
        "30 s (time limit)": "30 s (limit czasu)",
        " of 6": " z 6",
        "missing": "brak danych",
        "Blank = the brief grey field between the two versions.": "Pusty ekran = krótko widoczny szary ekran między dwiema wersjami.",
        // the personal figure
        "Your 12 searches": "Twoje czasy szukania w 12 obrazach",
        "with the blank": "z pustym ekranem",
        "without the blank": "bez pustego ekranu",
        "found": "znaleziona zmiana",
        "wrong box (counts as 30 s)": "niewłaściwe pole (liczy się jako 30 s)",
        "not found (30 s)": "nieznaleziona zmiana (30 s)",
        "median": "mediana",
        // the result sentences, verbatim (the numbers in their own text nodes)
        "With the blank, your median search time was ": "Mediana twojego czasu szukania: z pustym ekranem ",
        " s; without it, ": " s, bez pustego ekranu ",
        " s, that is ": " s. Z pustym ekranem szukanie trwało o ",
        " s longer.": " s dłużej.",
        " s shorter.": " s krócej.",
        " s, the same.": " s, czyli tyle samo.",
        "With the blank, you did not find most changes correctly within 30 s (median at the time limit); without it, ": "Z pustym ekranem większość zmian nie została poprawnie znaleziona w ciągu 30 s (mediana równa limitowi czasu). Bez pustego ekranu mediana to ",
        " s, that is at least ": " s, czyli szukanie z pustym ekranem trwało co najmniej o ",
        "Your comparison needs more valid pictures: at least 4 valid pictures with and without the blank, and at least 4 changes found correctly without the blank.": "Do twojego porównania potrzeba więcej ważnych obrazów: co najmniej 4 ważnych obrazów zarówno z pustym ekranem, jak i bez niego, oraz co najmniej 4 poprawnie znalezionych zmian bez pustego ekranu.",
        "This device had seen these pictures in an earlier round. Your values are shown here; they do not count towards the class result.": "Te obrazy były już pokazane na tym urządzeniu we wcześniejszym podejściu. Twoje wartości widzisz tutaj, ale nie wchodzą one do wyniku grupy.",
        // the lecturer panel "Show the scenes" (localised with the summary section)
        "Central objects": "Obiekty centralne",
        "Marginal details": "Drugorzędne szczegóły",
        "with the blank: ": "z pustym ekranem: ",
        "without the blank: ": "bez pustego ekranu: ",
        " s · ": " s · ",
        " % found (n = ": "% znalezionych (n = ",
        "The scenes differ a lot; the comparison of central objects and marginal details rests on exactly these twelve drawings.": "Sceny bardzo się od siebie różnią; porównanie obiektów centralnych i drugorzędnych szczegółów opiera się na dokładnie tych dwunastu rysunkach.",
        "Play with the blank": "Odtwórz z pustym ekranem",
        "Play without the blank": "Odtwórz bez pustego ekranu",
        "Stop": "Zatrzymaj",
        "Show the change": "Pokaż zmianę",
        "Back to all scenes": "Wróć do wszystkich scen",
        "Playback with the blank flickers about two and a half times per second. Announce it; anyone sensitive can look away.": "Podczas odtwarzania z pustym ekranem obraz migocze około dwa i pół raza na sekundę. Zapowiedz to; osoby wrażliwe mogą odwrócić wzrok.",
        // the scenes' names (the material table)
        "Kitchen": "Kuchnia",
        "Harbour": "Port",
        "Street": "Ulica",
        "Market": "Targ",
        "Living room": "Salon",
        "Farm": "Gospodarstwo rolne",
        "Workshop": "Warsztat",
        "Station": "Dworzec",
        "Beach": "Plaża",
        "Playground": "Plac zabaw"
    })
} satisfies TaskRuntimeCopyEntry
