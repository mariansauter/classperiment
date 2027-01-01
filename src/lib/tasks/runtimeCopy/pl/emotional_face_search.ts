import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the block intro "Suche in
// diesem Block dieses Gesicht.", the instruction, "Keine Antwort
// erfasst", the rating question with its anchors, "Überspringen", the
// accuracy empty text) in its du-form; the screens follow the visual
// masking task (pause texts), the rest drafted for review.
export default {
    instructions: section({
        "Is the Face There?": "Czy jest ta twarz?",
        "You search for a given face among other faces and decide whether it is there.": "Szukasz podanej twarzy wśród innych twarzy i decydujesz, czy tam jest.",
        "Before each block you see the face you are looking for. Then several faces appear on a light field. Decide as quickly and accurately as possible whether the face is among them: “Present” or “Absent”. Answer with the two answer fields below the field or with the keys F and J; tapping or clicking a face does nothing. Which side means “Present” is shown before the practice.": "Przed każdym blokiem zobaczysz twarz, której masz szukać. Potem na jasnym polu pojawia się kilka twarzy. Zdecyduj jak najszybciej i jak najdokładniej, czy ta twarz jest wśród nich: „Jest” czy „Nie ma”. Odpowiadaj dwoma przyciskami pod polem albo klawiszami F i J; naciskanie twarzy nic nie daje. Przed treningiem zobaczysz, po której stronie jest odpowiedź „Jest”.",
        "First you practise 8 times with the solution shown. Then 4 blocks of 16 trials follow, with a break between the blocks. At the end you can give your impression of two faces. In a classroom session, the explanation and results appear after the instructor releases them.": "Najpierw trening: 8 prób, po każdej zobaczysz rozwiązanie. Potem są 4 bloki po 16 prób, z przerwami między blokami. Na końcu możesz podać swoje wrażenie na temat dwóch twarzy. W sesji na zajęciach wyjaśnienie i wyniki pojawią się, gdy osoba prowadząca je pokaże.",
        "For this task you need to see and tell apart the face symbols. You can skip the task.": "W tym zadaniu trzeba widzieć i rozróżniać symbole twarzy. Możesz pominąć to zadanie.",
        "8 practice trials, then 64 trials in 4 blocks": "8 prób treningowych, potem 64 próby w 4 blokach"
    }),
    runner: section({
        // the example on the instructions page
        "An example field with four faces": "Przykładowe pole z czterema twarzami",
        // the answer fields and the mapping (the specification's words)
        "Present": "Jest",
        "Absent": "Nie ma",
        ": F (left field)": ": F (lewy przycisk)",
        ": J (right field)": ": J (prawy przycisk)",
        ": left field": ": lewy przycisk",
        ": right field": ": prawy przycisk",
        // the block intro and the instruction, verbatim
        "Search for this face in this block.": "W tym bloku szukaj tej twarzy.",
        "Decide as quickly and accurately as possible whether this face appears among the other faces. Choose “Present” or “Absent”. It can appear at most once.": "Zdecyduj jak najszybciej i jak najdokładniej, czy ta twarz jest wśród innych twarzy. Wybierz „Jest” albo „Nie ma”. Szukana twarz może się pojawić najwyżej raz.",
        // the start screen
        "Place your device on a steady surface and keep this page in front during the task.": "Połóż urządzenie na stabilnej powierzchni i podczas zadania trzymaj tę stronę na pierwszym planie.",
        "For this task you need to see and tell apart the face symbols. You can skip the task.": "W tym zadaniu trzeba widzieć i rozróżniać symbole twarzy. Możesz pominąć to zadanie.",
        "Start the practice": "Rozpocznij trening",
        "Skip task": "Pomiń zadanie",
        // the intros of the practice halves and the blocks
        "Practice: 4 trials with this face, then 4 with another one. You see the solution after each trial.": "Trening: 4 próby z tą twarzą, potem 4 z inną. Po każdej próbie zobaczysz rozwiązanie.",
        "Practice: now 4 trials with another face.": "Trening: teraz 4 próby z inną twarzą.",
        "Continue the practice": "Kontynuuj trening",
        "The practice is over. Now the main part follows. There is no feedback any more.": "Koniec treningu. Teraz część główna. Od teraz nie zobaczysz, czy odpowiedź była poprawna.",
        "Block ": "Blok ",
        " of 4 done. Take a break for as long as you like.": " z 4 ukończony. Przerwa może trwać tak długo, jak chcesz.",
        "Start block ": "Rozpocznij blok ",
        " of 4": " z 4",
        "Get ready …": "Przygotuj się…",
        // the practice solution and the timeout note
        "Correct": "Poprawnie",
        "Not correct": "Błędnie",
        "No answer recorded": "Nie zapisano odpowiedzi",
        "The face was there.": "Ta twarz tam była.",
        "The face was not there.": "Tej twarzy tam nie było.",
        // the pause texts (the platform's, and one for a field out of view)
        "The task paused because the window size, the zoom or the orientation changed during a trial. This trial is not counted. Keep the device still and continue when you are ready.": "Zadanie zostało wstrzymane, bo podczas próby zmienił się rozmiar okna, powiększenie albo orientacja ekranu. Ta próba się nie liczy. Trzymaj urządzenie nieruchomo. Przejdź dalej, kiedy zechcesz.",
        "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.": "Zadanie zostało wstrzymane, bo zmienił się rozmiar okna, powiększenie albo orientacja ekranu. Trzymaj urządzenie nieruchomo. Przejdź dalej, kiedy zechcesz.",
        "The task paused because the search field and the two answer fields were not completely visible. Continue when you are ready.": "Zadanie zostało wstrzymane, bo pole z twarzami i oba przyciski odpowiedzi nie były widoczne w całości. Przejdź dalej, kiedy zechcesz.",
        "The task paused because the page was in the background. This trial is not counted. Continue when you are ready.": "Zadanie zostało wstrzymane, bo strona była w tle. Ta próba się nie liczy. Przejdź dalej, kiedy zechcesz.",
        "The task paused because the page was in the background. Continue when you are ready.": "Zadanie zostało wstrzymane, bo strona była w tle. Przejdź dalej, kiedy zechcesz.",
        "Continue": "Dalej",
        // the optional ratings (the specification's question, anchors and skip)
        "Finally, two optional questions about the two faces you searched for.": "Na koniec dwa dobrowolne pytania o dwie twarze, których trzeba było szukać.",
        "Question ": "Pytanie ",
        " of 2": " z 2",
        "How does this face seem to you?": "Jaka wydaje ci się ta twarz?",
        "very unfriendly": "bardzo nieprzyjazna",
        "very friendly": "bardzo przyjazna",
        "Save": "Zapisz",
        "Skip": "Pomiń",
        "Done. Thank you.": "Gotowe. Dziękujemy."
    }),
    summary: section({
        "Emotional visual search: schematic faces": "Emocjonalne przeszukiwanie wzrokowe: schematyczne twarze",
        "You skipped the task.": "Zadanie pominięte.",
        "Your participation is counted.": "Twój udział został policzony.",
        "Your search difference friendly − angry: at 4 faces": "Twoja różnica w szukaniu, twarz przyjazna − gniewna: przy 4 twarzach",
        ", at 8 faces": ", przy 8 twarzach",
        ". Positive values mean that you found the angry-looking face faster in this run. The values describe this run only.": ". Wartości dodatnie oznaczają, że w tym podejściu szukanie twarzy, która wygląda gniewnie, trwało krócej. Wartości opisują tylko to podejście.",
        // the specification's RT empty text
        "No complete search comparison yet. For each target type and set size, at least 5 correct, valid answers with the target present are needed.": "Nie ma jeszcze pełnego porównania. Dla każdego rodzaju celu i każdej liczby twarzy potrzeba co najmniej 5 poprawnych, ważnych odpowiedzi w próbach, w których cel był na ekranie.",
        "The task was ended early.": "Zadanie zakończone przed czasem.",
        "Your median response times with the face present (correct, valid answers only):": "Twoje mediany czasu reakcji, gdy szukana twarz była na ekranie (tylko poprawne, ważne odpowiedzi):",
        "Searched face": "Szukana twarz",
        "4 faces": "4 twarze",
        "8 faces": "8 twarzy",
        "friendly-looking": "wygląda przyjaźnie",
        "angry-looking": "wygląda gniewnie",
        "Your correct answers per cell, with the face present and without it (a missing answer within 3 seconds counts as not correct; premature answers and technically invalid trials are not counted):": "Twoje poprawne odpowiedzi w każdej komórce, gdy szukana twarz była i gdy jej nie było (brak odpowiedzi w ciągu 3 sekund liczy się jako błąd; odpowiedzi przedwczesne i próby wykluczone z przyczyn technicznych się nie liczą):",
        "Trials": "Próby",
        "Present · 4 faces": "Jest · 4 twarze",
        "Present · 8 faces": "Jest · 8 twarzy",
        "Absent · 4 faces": "Nie ma · 4 twarze",
        "Absent · 8 faces": "Nie ma · 8 twarzy",
        // the specification's accuracy empty text
        "There are still too few valid trials for this cell.": "W tej komórce jest jeszcze za mało ważnych prób.",
        "This device had already started the task in this session; this run is kept apart.": "To zadanie było już w tej sesji rozpoczęte na tym urządzeniu. To podejście jest liczone osobno.",
        "Of the ": "Z ",
        " main trials: ": " prób głównych: ",
        " without an answer within 3 s, ": " × brak odpowiedzi w ciągu 3 s, ",
        " technically invalid, ": " × wykluczenie z przyczyn technicznych, ",
        " premature (under 150 ms).": " × odpowiedź przedwczesna (poniżej 150 ms).",
        // the projector's panel "The three faces" (rendered with this section)
        "“friendly-looking”": "„wygląda przyjaźnie”",
        "“angry-looking”": "„wygląda gniewnie”",
        "neutral (the other faces)": "neutralna (pozostałe twarze)",
        "Corners of the mouth up": "Kąciki ust uniesione",
        "Corners of the mouth down": "Kąciki ust opuszczone",
        "Mouth straight": "Usta proste",
        "Brows higher at the inside": "Brwi wyżej po wewnętrznej stronie",
        "Brows lower at the inside": "Brwi niżej po wewnętrznej stronie",
        "Brows horizontal": "Brwi poziome",
        "Working labels of our own drawings: outline, eyes, nose and line width are the same; the two searched faces differ from the others in the curvature of the mouth and the direction of the brows. The drawings are not normed. In the search each face was 40 CSS pixels wide.": "To robocze nazwy rysunków przygotowanych specjalnie do tego zadania. Kontur, oczy, nos i grubość linii są takie same; obie szukane twarze różnią się od pozostałych krzywizną ust i kierunkiem brwi. Rysunki nie mają norm. Podczas szukania każda twarz miała szerokość 40 pikseli CSS."
    })
} satisfies TaskRuntimeCopyEntry
