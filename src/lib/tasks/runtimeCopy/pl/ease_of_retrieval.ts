import { section, type TaskRuntimeCopyEntry } from "../types"

// Ease of retrieval (v0.17.4): the chrome of "Remembering and judging"
// (the specification's buttons and steps); the task's texts (the two
// recall instructions, the privacy sentence, both questions and their
// labels) come from easeOfRetrievalMaterials.ts in the device's language
export default {
    instructions: section({
        "Remembering and judging": "Przypominanie i ocenianie",
        // the specification's common introduction, verbatim (lower-case du)
        "First you recall a few everyday situations, then you answer two short questions. Write only brief keywords, and no names or confidential details. Your notes are not shown to the class.": "Najpierw przypomnij sobie kilka codziennych sytuacji, a potem odpowiedz na dwa krótkie pytania. Zapisuj tylko krótkie notatki, bez nazwisk i poufnych szczegółów. Twoje notatki nie są pokazywane grupie.",
        "Afterwards, answer according to your impression at this moment. ": "Potem odpowiadaj zgodnie z wrażeniem, jakie masz w tej chwili. ",
        // in a session; on /try the explanation and the own result follow the task at once
        "The explanation and the results appear once they are released to the whole class.": "Wyjaśnienie i wyniki pojawią się, gdy osoba prowadząca pokaże je całej grupie.",
        "The explanation and your result appear right after the task.": "Wyjaśnienie i twój wynik pojawią się zaraz po zadaniu."
    }),
    runner: section({
        // the step line: Erinnern → Einschätzen → Abschluss
        "Progress": "Postęp",
        "Remember": "Przypominanie",
        "Judge": "Ocenianie",
        "Finish": "Koniec",
        // the specification's buttons (a no-break space before the dash:
        // on a phone the second line never starts with it)
        "Start the recall phase": "Rozpocznij przypominanie",
        "Continue to judging": "Przejdź do oceniania",
        "I can't think of anything else right now – continue": "Nic więcej nie przychodzi mi teraz do głowy – dalej",
        "Save answer": "Zapisz odpowiedź",
        "Skip question": "Pomiń pytanie",
        // the countdown, its announcements and the line after the deadline
        "Seconds left": "Pozostało sekund",
        "seconds left": "sekund do końca",
        "Time is up.": "Czas minął.",
        // the fields' accessible names and the disabled button's hint
        "Situation": "Sytuacja",
        "Available once every field holds at least three characters, or when the time is up.": "Przycisk działa, gdy w każdym polu są co najmniej trzy znaki albo gdy czas minął.",
        "Choose a value first, then save it.": "Najpierw wybierz wartość, a potem ją zapisz.",
        "Your answers are saved.": "Twoje odpowiedzi są zapisane.",
        // material interface texts (v0.23): the German variant derives them from these keys
        "Your keywords are for you alone. What is kept for the analysis is the number of keywords, the time you needed and your answers on the two scales.": "Twoje notatki są tylko dla ciebie. Do analizy zostają: liczba notatek, potrzebny czas i twoje odpowiedzi na obu skalach."
    }),
    summary: section({
        "Availability heuristic: ease of retrieval": "Heurystyka dostępności: łatwość przypominania",
        "Situations requested": "Sytuacje do przypomnienia",
        "Keywords entered": "Wpisane notatki",
        "fields with at least 3 characters": "pola z co najmniej 3 znakami",
        "Your self-rating": "Twoja ocena siebie",
        "Ease of recall": "Łatwość przypominania",
        "Skipped": "Pominięte",
        // the specification's sentence (lower-case du)
        "This is your judgement in this run. The task is not a personality test.": "To twoja ocena w tym podejściu. To zadanie nie jest testem osobowości.",
        "This device had already started the recall in this session. Such a run is counted apart and is not part of the class results.": "Przypominanie było już w tej sesji rozpoczęte na tym urządzeniu. Takie podejście jest liczone osobno i nie wchodzi do wyników grupy."
    })
} satisfies TaskRuntimeCopyEntry
