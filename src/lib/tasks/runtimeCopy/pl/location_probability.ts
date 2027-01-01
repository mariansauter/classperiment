import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Letter Search": "Szukanie litery",
        "Each screen shows one T among several Ls. The T lies on its side.": "Na każdym ekranie jest jedno T wśród kilku liter L. Litera T leży na boku.",
        "Find the T and decide which way its stem points.": "Znajdź T i określ, w którą stronę wskazuje jego nóżka.",
        "Stem points left": "Nóżka wskazuje w lewo",
        "Press F": "Naciśnij F",
        "Tap the left button": "Naciśnij lewy przycisk",
        "Stem points right": "Nóżka wskazuje w prawo",
        "Press J": "Naciśnij J",
        "Tap the right button": "Naciśnij prawy przycisk",
        "Answer as quickly as you can without making mistakes.": "Odpowiadaj jak najszybciej, ale bez błędów.",
        "A short message appears after a wrong or late answer.": "Po błędnej lub zbyt późnej odpowiedzi pojawia się krótki komunikat.",
        "Look at the cross in the middle before each screen.": "Przed każdym ekranem patrz na krzyżyk na środku.",
        "Rest your thumbs on the outer half of the two buttons and hold your phone the same way until the end.": "Oprzyj kciuki na zewnętrznych połowach obu przycisków i do końca trzymaj telefon w ten sam sposób.",
        "Keep your fingers on F and J.": "Trzymaj palce na klawiszach F i J.",
        "There are no breaks.": "W zadaniu nie ma przerw."
    }),
    // the Preview is rewritten with the runner table, so its chip labels
    // ("Stem left/right") live here too
    runner: section({
        "Too slow": "Za wolno",
        "One last question": "Ostatnie pytanie",
        "In which quarter did the T appear most often?": "W której ćwiartce T pojawiało się najczęściej?",
        "Choose that quarter. If you are not sure, guess.": "Wybierz tę ćwiartkę. Jeśli nie masz pewności, zgaduj.",
        "How sure are you?": "Na ile masz pewność co do tej odpowiedzi?",
        "I guessed": "Zgaduję",
        "I had a feeling": "Mam takie przeczucie",
        "I am fairly sure": "Mam dość dużą pewność",
        "Top left quarter": "Lewa górna ćwiartka",
        "Top right quarter": "Prawa górna ćwiartka",
        "Bottom left quarter": "Lewa dolna ćwiartka",
        "Bottom right quarter": "Prawa dolna ćwiartka",
        "Stem left": "Nóżka w lewo",
        "Stem right": "Nóżka w prawo"
    }),
    summary: section({
        "Your Advantage, Part 1": "Twoja przewaga, część 1",
        "Other quarters minus your frequent quarter": "Pozostałe ćwiartki minus twoja częsta ćwiartka",
        "Frequent Quarter": "Częsta ćwiartka",
        "Other Quarters": "Pozostałe ćwiartki",
        "Part 1": "Część 1",
        "Advantage, Part 2": "Przewaga, część 2",
        "All quarters equally often": "Wszystkie ćwiartki równie często",
        "Your Frequent Quarter": "Twoja częsta ćwiartka",
        // exact text node including its trailing space; the quarter name
        // follows in its own span
        "Your answer: ": "Twoja odpowiedź: ",
        "No answer": "Brak odpowiedzi",
        "Top left": "Lewa górna",
        "Top right": "Prawa górna",
        "Bottom left": "Lewa dolna",
        "Bottom right": "Prawa dolna",
        "Too many errors for a reliable effect": "Za dużo błędów, aby efekt był wiarygodny"
    })
} satisfies TaskRuntimeCopyEntry
