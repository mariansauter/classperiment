import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Remembering Words": "Zapamiętywanie słów",
        "You will see words one at a time. Remember as many as you can. You then have ": "Na ekranie pojawiają się słowa, jedno po drugim. Zapamiętaj ich jak najwięcej. Potem masz ",
        " seconds to enter the words you remember, in any order. Type one word and press Enter or tap Add. Your entries remain visible and can be removed and entered again until time runs out. Recall only words from the most recent list. Please do not take notes. First, practise the input with three words.": " sekund na wpisanie słów, które pamiętasz, w dowolnej kolejności. Wpisz jedno słowo i naciśnij klawisz Enter lub przycisk „Dodaj”. Wpisy pozostają widoczne. Dopóki nie minie czas, możesz je usuwać i wpisywać ponownie. Wpisuj tylko słowa z ostatniej listy. Nie rób notatek. Najpierw przećwicz wpisywanie na trzech słowach.",
        "One list of 15 words": "Jedna lista, 15 słów",
        "Two lists of 15 words": "Dwie listy po 15 słów",
        // v0.20.9: the filler task for every student
        "After the last word of each list, you first count backwards in threes for 30 seconds. Then you enter the words.": "Po ostatnim słowie każdej listy najpierw przez 30 sekund odliczasz wstecz co trzy. Potem wpisujesz słowa.",
        "Violin": "Violin",
        "Enter one word": "Wpisz jedno słowo",
        "Add": "Dodaj"
    }),
    runner: section({
        "First, practise the input with three words.": "Najpierw przećwicz wpisywanie na trzech słowach.",
        "Practise input": "Przećwicz wpisywanie",
        // v0.20.9: the filler task
        "After the words you count backwards in threes for a moment, one number per entry. Then you enter the words.": "Po słowach przez chwilę odliczasz wstecz co trzy i wpisujesz po jednej liczbie. Potem wpisujesz słowa.",
        "Count backwards in threes from this number.": "Odliczaj od tej liczby wstecz co trzy.",
        "Type one number and press Enter or tap Add.": "Wpisz jedną liczbę i naciśnij klawisz Enter lub przycisk „Dodaj”.",
        "Your next number": "Następna liczba",
        "Number": "Liczba",
        "After each list you count backwards in threes for 30 seconds, then you enter the words.": "Po każdej liście przez 30 sekund odliczasz wstecz co trzy, a potem wpisujesz słowa.",
        // the example word of the preview (in neither pool)
        "Violin": "Violin",
        "Practice": "Trening",
        "List ": "Lista ",
        " of ": " z ",
        "Which words do you remember?": "Które słowa pamiętasz?",
        "Which words do you remember from this list?": "Które słowa pamiętasz z tej listy?",
        "Enter one word": "Wpisz jedno słowo",
        "Add": "Dodaj",
        "Your entries": "Twoje wpisy",
        "Remove entry": "Usuń wpis",
        "Added: ": "Dodano: ",
        "Time is up. Your entries have been recorded.": "Czas minął. Twoje wpisy zostały zapisane.",
        "Please enter one word per entry.": "Wpisuj po jednym słowie.",
        "At most 40 characters per entry.": "Jeden wpis może mieć najwyżej 40 znaków.",
        "You have already added this entry.": "Taki wpis już jest.",
        "Input limit reached: 40 entries.": "Osiągnięto limit: 40 wpisów.",
        "The practice is over. Now the words to remember follow.": "Koniec treningu. Teraz pojawią się słowa do zapamiętania.",
        "Start the list": "Rozpocznij listę",
        "Start the two lists": "Rozpocznij dwie listy",
        "The next list will begin shortly. Remember the new words.": "Za chwilę zacznie się następna lista. Zapamiętaj nowe słowa."
    }),
    summary: section({
        "Words recalled": "Odtworzone słowa",
        "of 15": "z 15",
        "of 30": "z 30",
        "run incomplete": "podejście niepełne",
        "List 1": "Lista 1",
        "List 2": "Lista 2",
        "Position effects": "Efekty pozycji",
        "Other entries": "Inne wpisy",
        "From the other list: ": "Z niewłaściwej listy: ",
        "On neither list: ": "Z żadnej z list: ",
        "recalled": "odtworzone",
        "Primacy:": "Pierwszeństwo:",
        "Recency:": "Świeżość:",
        "pts": "p.p.",
        "Show the lists": "Pokaż listy",
        "Recalled words are marked; other entries are counted but not kept.": "Odtworzone słowa są zaznaczone; inne wpisy są liczone, ale nie są zapisywane.",
        // v0.20.9: the filler task, in sessions with the setting
        "Before each recall you counted backwards in threes for 30 seconds.": "Przed każdym wpisywaniem słów przez 30 sekund trwało odliczanie wstecz co trzy.",
        "In this run you entered the words right after each list, without counting backwards.": "W tym podejściu wpisywanie słów następowało od razu po każdej liście, bez odliczania wstecz."
    })
} satisfies TaskRuntimeCopyEntry
