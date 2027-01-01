import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the introduction, the feedback
// lines, the screens, the pause and end texts, the result sentences) in
// its du-form; every German meaning has its own English key ("Continue" =
// „Weiter", "Resume" = „Fortsetzen", "Keep going" = „Weitermachen", "End
// task" = „Aufgabe beenden", "End" = „Beenden", "Skip task" = „Aufgabe
// überspringen"). The stimuli are shapes without text.
export default {
    instructions: section({
        "Shape and Arrow": "Kształt i strzałka",
        // the specification's introduction, verbatim
        "Each trial shows two signs in quick succession: first a shape on the left, then an arrow on the right. Answer both – always the shape first, then the arrow.": "W każdej próbie szybko po sobie pojawiają się dwa znaki: najpierw kształt po lewej, potem strzałka po prawej. Odpowiedz na oba, zawsze najpierw na kształt, potem na strzałkę.",
        "Shape with your left hand: D for a circle, F for a square.": "Kształt, lewa ręka: naciśnij D, jeśli widzisz koło, a F, jeśli widzisz kwadrat.",
        "Arrow with your right hand: J for an arrow pointing left, K for an arrow pointing right.": "Strzałka, prawa ręka: naciśnij J, jeśli strzałka wskazuje w lewo, a K, jeśli wskazuje w prawo.",
        "On a phone, hold it upright and tap the shape with your left thumb and the arrow with your right thumb. On a laptop, please use the keys, not the mouse.": "Telefon trzymaj pionowo: na kształt odpowiadaj lewym kciukiem, na strzałkę prawym. Na laptopie używaj klawiszy, a nie myszy.",
        "Answer the shape as soon as it appears, without waiting for the arrow. Then answer the arrow as quickly and accurately as possible.": "Odpowiedz na kształt, gdy tylko się pojawi, i nie czekaj na strzałkę. Potem jak najszybciej i jak najdokładniej odpowiedz na strzałkę.",
        "You start with 8 practice trials with feedback. Then come 80 trials in two blocks with a short break. The whole task takes about 4 minutes.": "Na początku jest 8 prób treningowych z informacją, czy odpowiedź była poprawna. Potem 80 prób w dwóch blokach z krótką przerwą. Całe zadanie trwa około 4 minut."
    }),
    runner: section({
        // the progress line
        "Practice · trial ": "Trening · Próba ",
        " of 8": " z 8",
        "Block ": "Blok ",
        " of 2 · trial ": " z 2 · Próba ",
        " of 40": " z 40",
        // the four answer fields' accessible names (the specification's)
        "Circle (D)": "Koło (D)",
        "Square (F)": "Kwadrat (F)",
        "Arrow pointing left (J)": "Strzałka w lewo (J)",
        "Arrow pointing right (K)": "Strzałka w prawo (K)",
        // the feedback lines, verbatim
        "Correct": "Poprawnie",
        "Shape: wrong key": "Kształt: niewłaściwy klawisz",
        "Arrow: wrong key": "Strzałka: niewłaściwy klawisz",
        "Shape first, then the arrow": "Najpierw kształt, potem strzałka",
        "Too slow": "Za wolno",
        "Too early": "Za wcześnie",
        "Almost at the same time – answer the shape right away, without waiting for the arrow": "Prawie jednocześnie – odpowiadaj na kształt od razu, nie czekaj na strzałkę",
        "One pointer for both answers does not count – use the keys D, F, J, K or two fingers": "Obie odpowiedzi podane myszą lub rysikiem się nie liczą – używaj klawiszy D, F, J, K albo dwóch palców",
        // the screens, verbatim
        "Start practice": "Rozpocznij trening",
        "Skip task": "Pomiń zadanie",
        "Practice is over: ": "Koniec treningu. W pełni poprawne próby: ",
        " of 8 trials were fully correct.": " z 8.",
        "The main part starts now: 80 trials in two blocks. From now on, feedback only follows errors and answers given almost at the same time.": "Teraz zaczyna się część główna: 80 prób w dwóch blokach. Od teraz informacja zwrotna pojawia się tylko po błędach i po odpowiedziach prawie jednoczesnych.",
        "Start the main part": "Rozpocznij część główną",
        "Repeat practice": "Powtórz trening",
        "Break. Block 1 of 2 is done. Remember: answer the shape as soon as it appears, then the arrow.": "Przerwa. Koniec bloku 1 z 2. Pamiętaj: odpowiedz na kształt, gdy tylko się pojawi, a potem na strzałkę.",
        "Continue": "Dalej",
        "The task is paused. The last trial does not count.": "Zadanie jest wstrzymane. Ostatnia próba się nie liczy.",
        // a pause that voided nothing, and an area that could not be shown whole (drafted)
        "The task is paused.": "Zadanie jest wstrzymane.",
        "The task is paused. Make sure the grey field and the four answer fields are fully visible.": "Zadanie jest wstrzymane. Ustaw ekran tak, aby szare pole i cztery pola odpowiedzi były w całości widoczne.",
        "Resume": "Wznów",
        "Done – thank you!": "Gotowe. Dziękujemy!",
        // "End task" and its dialog, verbatim
        "End task": "Zakończ zadanie",
        "End the task? Your answers so far will then not count towards the class result.": "Zakończyć zadanie? Twoje dotychczasowe odpowiedzi nie wejdą wtedy do wyniku grupy.",
        "Keep going": "Wróć do zadania",
        "End": "Zakończ",
        "The question about ending appears after this trial.": "Pytanie o zakończenie pojawi się po tej próbie."
    }),
    summary: section({
        "Psychological refractory period (PRP): two tasks in quick succession": "Psychologiczny okres refrakcji (PRP): dwa zadania szybko po sobie",
        "You skipped the task.": "Zadanie pominięte.",
        "Your participation is counted.": "Twój udział został policzony.",
        "You ended the task early. This round gives no PRP effect.": "Zadanie zakończone przed czasem. To podejście nie pozwala obliczyć efektu PRP.",
        "It does not count towards the class result.": "Nie wchodzi ono do wyniku grupy.",
        // the tiles, verbatim; a missing value is a dash read as "missing"
        "Arrow at a 50 ms interval": "Strzałka, odstęp 50 ms",
        "Arrow at a 950 ms interval": "Strzałka, odstęp 950 ms",
        "Your PRP effect": "Twój efekt PRP",
        "Shape at 50 / 950 ms": "Kształt, 50 / 950 ms",
        "Correct: shape / arrow": "Poprawnie: kształt / strzałka",
        "Answered almost at the same time": "Odpowiedzi prawie jednoczesne",
        "missing": "brak danych",
        // the personal figure (the title drafted, the legend verbatim)
        "Your median response times at the four intervals, each counted from its own sign": "Mediany twoich czasów reakcji przy czterech odstępach, każda liczona od pojawienia się danego znaku",
        "Shape (first)": "Kształt (pierwszy)",
        "Arrow (second)": "Strzałka (druga)",
        // the result sentences, verbatim
        "Your PRP effect needs more valid trials: at every interval at least 8 trials with both answers correct, the shape first, not at the same time and not both with the mouse or a pen.": "Do obliczenia twojego efektu PRP potrzeba więcej ważnych prób: przy każdym odstępie co najmniej 8 prób, w których obie odpowiedzi są poprawne, odpowiedź na kształt jest pierwsza, odpowiedzi nie są jednoczesne i nie obie podano myszą lub rysikiem.",
        "At a 50 ms interval you needed just as long (median, counted from the arrow's appearance) as at 950 ms.": "Przy odstępie 50 ms odpowiedź na strzałkę trwała tyle samo co przy 950 ms (mediana, liczona od pojawienia się strzałki).",
        "At a 50 ms interval you needed ": "Przy odstępie 50 ms odpowiedź na strzałkę trwała o ",
        " ms longer (median, counted from the arrow's appearance) than at 950 ms.": " ms dłużej niż przy 950 ms (mediana, liczona od pojawienia się strzałki).",
        " ms less (median, counted from the arrow's appearance) than at 950 ms.": " ms krócej niż przy 950 ms (mediana, liczona od pojawienia się strzałki).",
        "This was a repeat on this device: your values are shown here, but only the first round counts towards the class result.": "To było powtórne podejście na tym urządzeniu: twoje wartości widzisz tutaj, ale do wyniku grupy wchodzi tylko pierwsze podejście.",
        "You answered mostly with the mouse or a pen. One pointer for both tasks slows the second answer further.": "Większość twoich odpowiedzi została podana myszą lub rysikiem. Używanie tej samej myszy lub tego samego rysika do obu zadań dodatkowo spowalnia drugą odpowiedź.",
        "That is why this round does not count towards the class result.": "Dlatego to podejście nie wchodzi do wyniku grupy."
    })
} satisfies TaskRuntimeCopyEntry
