import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the introduction, the rule
// sentences A and B, the field labels "Heranholen" / "Wegbewegen", the
// practice feedback, the progress "Abschnitt x von 2", the personal
// text and the closing line) in its lower-case du-form; the other
// screens are drafted (listed in the CHANGELOG for review) and follow
// the AMP and the IAT.
export default {
    instructions: section({
        "Moving words": "Poruszanie słów",
        // the specification's introduction (its last sentence stands on the start screen in a session)
        "You will see positive and negative words. Depending on the section, you are to bring certain words closer and move others away. Bringing a word closer makes it larger; moving it away makes it smaller. Use the keys or answer fields shown, as quickly and accurately as possible. The keys and fields keep their meaning; the rule for positive and negative words changes after the first section. Before each section you practise.": "Na ekranie pojawiają się słowa pozytywne i negatywne. W każdym etapie jedne z nich przybliżasz, a drugie oddalasz. Przybliżone słowo rośnie, oddalone maleje. Używaj podanych klawiszy lub przycisków i odpowiadaj jak najszybciej i jak najdokładniej. Znaczenie klawiszy i przycisków się nie zmienia; zasada dla słów pozytywnych i negatywnych zmienia się po pierwszym etapie. Przed każdym etapem jest krótki trening.",
        "The two answer fields lie under the frame, one above the other: the upper one moves a word away, the lower one brings it closer. On a keyboard, use O (away) and M (closer) with your right hand, or E and C with your left. Please use one kind of input throughout: the keys, the mouse or touchpad, your finger or a pen.": "Dwa przyciski odpowiedzi są pod ramką, jeden nad drugim: górny oddala słowo, dolny je przybliża. Na klawiaturze używaj prawą ręką klawiszy O (oddal) i M (przybliż) albo lewą ręką klawiszy E i C. Przez całe zadanie odpowiadaj w jeden sposób: klawiszami, myszą lub touchpadem, palcem albo rysikiem.",
        "2 × 8 practice words and 2 sections of 64 words": "2 × 8 słów treningowych i 2 etapy po 64 słowa",
        // the example on the instructions page
        "Bring closer": "Przybliż",
        "Move away": "Oddal"
    }),
    runner: section({
        // the example on the instructions page and the two movement fields
        "Bring closer": "Przybliż",
        "Move away": "Oddal",
        // the specification's rule sentences
        "Bring positive words closer; move negative words away.": "Przybliżaj słowa pozytywne, oddalaj słowa negatywne.",
        "Move positive words away; bring negative words closer.": "Oddalaj słowa pozytywne, przybliżaj słowa negatywne.",
        "Upper field, key O or E: move away. Lower field, key M or C: bring closer.": "Górny przycisk, klawisz O lub E: oddal. Dolny przycisk, klawisz M lub C: przybliż.",
        "Upper field: move away. Lower field: bring closer.": "Górny przycisk: oddal. Dolny przycisk: przybliż.",
        // the start screen
        "The explanation and the results follow after the joint release.": "Wyjaśnienie i wyniki pojawią się, gdy osoba prowadząca je pokaże.",
        "Section 1 of 2 follows this rule:": "W etapie 1 z 2 obowiązuje ta zasada:",
        "Please use one kind of input throughout: the keys, the mouse or touchpad, your finger or a pen.": "Przez całe zadanie odpowiadaj w jeden sposób: klawiszami, myszą lub touchpadem, palcem albo rysikiem.",
        "First you practise with 8 words, then section 1 follows with 64 words.": "Najpierw trening z 8 słowami, potem etap 1 z 64 słowami.",
        "The rule, the frame and both fields must be fully visible. Scroll or enlarge the window, then try again.": "Zasada, ramka i oba przyciski muszą być widoczne w całości. Przewiń stronę albo powiększ okno, a potem spróbuj ponownie.",
        "Start practice": "Rozpocznij trening",
        // the progress line (the specification's "Abschnitt x von 2")
        "Get ready …": "Przygotuj się…",
        "Practice": "Trening",
        "Trial ": "Próba ",
        " of 8": " z 8",
        "Section ": "Etap ",
        " of 2": " z 2",
        " of 128": " z 128",
        // the specification's practice feedback
        "Correct": "Poprawnie",
        "Other movement": "Inny ruch",
        "Please answer faster": "Odpowiadaj szybciej",
        // the practice screens
        "Fewer than 6 of the 8 answers were correct and in time. Please read the rule again: the practice is repeated once in a new order.": "Mniej niż 6 z 8 odpowiedzi było poprawnych i na czas. Przeczytaj zasadę jeszcze raz. Trening powtórzy się jeden raz, w nowej kolejności.",
        "Repeat practice": "Powtórz trening",
        "Again fewer than 6 of the 8 answers were correct and in time, so the task ends here without a valid main comparison.": "Znów mniej niż 6 z 8 odpowiedzi było poprawnych i na czas. Dlatego zadanie kończy się tutaj, bez ważnego głównego porównania.",
        "Your participation is counted.": "Twój udział został policzony.",
        "Continue": "Dalej",
        "The practice is over. Section 1 of 2 follows with 64 words; from now on there is no feedback.": "Koniec treningu. Teraz etap 1 z 2: 64 słowa. Od teraz nie zobaczysz, czy odpowiedź była poprawna.",
        "The practice is over. Section 2 of 2 follows with 64 words; from now on there is no feedback.": "Koniec treningu. Teraz etap 2 z 2: 64 słowa. Od teraz nie zobaczysz, czy odpowiedź była poprawna.",
        "Start section 1 of 2": "Rozpocznij etap 1 z 2",
        "Start section 2 of 2": "Rozpocznij etap 2 z 2",
        // the voluntary pause and the rule change, confirmed before the second practice
        "Section 1 of 2 is done. Take a short break if you like and continue when you are ready.": "Etap 1 z 2 ukończony. Jeśli chcesz, zrób krótką przerwę. Przejdź dalej, kiedy zechcesz.",
        "New rule for section 2:": "Nowa zasada w etapie 2:",
        "The movement fields keep their meaning; the word rule changes.": "Znaczenie przycisków się nie zmienia, zmienia się zasada dla słów.",
        "First you practise the new rule with 8 words.": "Najpierw trening nowej zasady z 8 słowami.",
        "New rule read – start practice": "Nowa zasada przeczytana – rozpocznij trening",
        // the pauses after an interruption or another input
        "You answered with another kind of input than before. Please use one kind of input from now on. Continue when you are ready.": "Ta odpowiedź została podana w inny sposób niż wcześniejsze. Od teraz odpowiadaj tylko w jeden sposób. Przejdź dalej, kiedy zechcesz.",
        "You answered with another kind of input than before. This trial is not counted. Please use one kind of input from now on. Continue when you are ready.": "Ta odpowiedź została podana w inny sposób niż wcześniejsze. Ta próba się nie liczy. Od teraz odpowiadaj tylko w jeden sposób. Przejdź dalej, kiedy zechcesz.",
        // which input before and which now (the four input classes; a touchpad reports as a mouse)
        "Before:": "Wcześniej:",
        ". Now:": ". Teraz:",
        "the keys": "klawisze",
        "the mouse or touchpad": "mysz lub touchpad",
        "your finger": "palec",
        "a pen": "rysik",
        "The task paused because the window size, the zoom or the orientation changed during a word. This practice trial counts as not correct. Continue when you are ready.": "Zadanie zostało wstrzymane, bo podczas wyświetlania słowa zmienił się rozmiar okna, powiększenie albo orientacja ekranu. Ta próba treningowa liczy się jako niepoprawna. Przejdź dalej, kiedy zechcesz.",
        "The task paused because the window size, the zoom or the orientation changed during a word. This trial is not counted. Continue when you are ready.": "Zadanie zostało wstrzymane, bo podczas wyświetlania słowa zmienił się rozmiar okna, powiększenie albo orientacja ekranu. Ta próba się nie liczy. Przejdź dalej, kiedy zechcesz.",
        "The task paused because the window size, the zoom or the orientation changed. Continue when you are ready.": "Zadanie zostało wstrzymane, bo zmienił się rozmiar okna, powiększenie albo orientacja ekranu. Przejdź dalej, kiedy zechcesz.",
        "The task paused because the page was in the background or not in focus during a word. This practice trial counts as not correct. Continue when you are ready.": "Zadanie zostało wstrzymane, bo podczas wyświetlania słowa strona była w tle albo jej okno było nieaktywne. Ta próba treningowa liczy się jako niepoprawna. Przejdź dalej, kiedy zechcesz.",
        "The task paused because the page was in the background or not in focus during a word. This trial is not counted. Continue when you are ready.": "Zadanie zostało wstrzymane, bo podczas wyświetlania słowa strona była w tle albo jej okno było nieaktywne. Ta próba się nie liczy. Przejdź dalej, kiedy zechcesz.",
        "The task paused because the page was in the background or not in focus. Continue when you are ready.": "Zadanie zostało wstrzymane, bo strona była w tle albo jej okno było nieaktywne. Przejdź dalej, kiedy zechcesz.",
        // the specification's closing line before the reveal
        "You are done. Please wait for the joint evaluation.": "To już koniec. Zaczekaj na wspólne omówienie.",
        "Done. Thank you.": "Gotowe. Dziękujemy."
    }),
    summary: section({
        "Approach–avoidance: word zoom adaptation": "Dążenie–unikanie: adaptacja z powiększaniem słów",
        "This run repeats an earlier start on this device. It is counted apart and is not part of the class results.": "To zadanie było już wcześniej rozpoczęte na tym urządzeniu. To podejście jest liczone osobno i nie wchodzi do wyników grupy.",
        "In both practice attempts before section 1, fewer than 6 of 8 answers were correct and in time, so the main comparison did not take place.": "W obu treningach przed etapem 1 mniej niż 6 z 8 odpowiedzi było poprawnych i na czas, dlatego nie doszło do głównego porównania.",
        "In both practice attempts before section 2, fewer than 6 of 8 answers were correct and in time, so the main comparison did not take place.": "W obu treningach przed etapem 2 mniej niż 6 z 8 odpowiedzi było poprawnych i na czas, dlatego nie doszło do głównego porównania.",
        "Your participation is counted.": "Twój udział został policzony.",
        // the specification's personal text
        "Your observed mapping difference is ": "Twoja zaobserwowana różnica między zasadami: ",
        "This value describes the run with these words, rules and your input device. It is not a diagnosis of your approach or avoidance tendency.": "Ta wartość opisuje podejście z tymi słowami, tymi zasadami i twoim sposobem odpowiadania. Nie jest diagnozą twojej skłonności do dążenia lub unikania.",
        "Not all 128 main trials were completed, so no comparison value is calculated for your run.": "Nie ukończono wszystkich 128 prób głównych, dlatego dla twojego podejścia nie obliczono wartości porównania.",
        "In at least one of the four conditions there are fewer than 16 usable answers, so no comparison value is calculated for your run.": "W co najmniej jednym z czterech warunków jest mniej niż 16 przydatnych odpowiedzi, dlatego dla twojego podejścia nie obliczono wartości porównania.",
        // the tiles: "passend" / "unpassend" appear only here, after the reveal
        "Difference I − C": "Różnica I − C",
        "non-matching minus matching rule": "zasada niezgodna minus zgodna",
        "Matching rule (C)": "Zasada zgodna (C)",
        "positive closer, negative away": "pozytywne przybliż, negatywne oddal",
        "Non-matching rule (I)": "Zasada niezgodna (I)",
        "positive away, negative closer": "pozytywne oddal, negatywne przybliż",
        "Main trials": "Próby główne",
        "of 128": "z 128",
        // the table of the four conditions
        "Your four conditions: median of the usable times, correct first answers and the trials per reason": "Twoje cztery warunki: mediana przydatnych czasów, poprawne pierwsze odpowiedzi i liczba prób według przyczyny",
        "Condition": "Warunek",
        "Median": "Mediana",
        "Correct": "Poprawnie",
        "Usable": "Przydatne",
        "Other movement": "Inny ruch",
        "Over 2000 ms": "Powyżej 2000 ms",
        "Under 200 ms": "Poniżej 200 ms",
        "Technical": "Techniczne",
        "Positive · bring closer": "Pozytywne · przybliż",
        "Positive · move away": "Pozytywne · oddal",
        "Negative · bring closer": "Negatywne · przybliż",
        "Negative · move away": "Negatywne · oddal",
        "Usable: correct first answers from 200 to 2000 ms in technically valid trials; at least 16 per condition are needed.": "Przydatne: poprawne pierwsze odpowiedzi w czasie od 200 do 2000 ms w próbach ważnych technicznie; w każdym warunku potrzeba ich co najmniej 16.",
        "Correct: correct first answers of the technically valid trials, whatever their time.": "Poprawnie: poprawne pierwsze odpowiedzi w próbach ważnych technicznie, niezależnie od czasu.",
        "Presses during the cross (ignored):": "Naciśnięcia, gdy na ekranie był krzyżyk (nie liczą się):",
        "Input:": "Sposób odpowiadania:",
        "keys": "klawisze",
        "touch": "dotyk",
        "mouse": "mysz",
        "pen": "rysik",
        "mixed": "mieszany",
        "none": "brak"
    })
} satisfies TaskRuntimeCopyEntry
