import { section, type TaskRuntimeCopyEntry } from "../types"

// Since v0.23 the interface texts of endowmentHypotheticalMaterials.ts come
// from here (the English variant's texts are the keys); the introduction, the
// object, the roles, the price prompt and the answers to choose from, the
// role question and the awareness question stay material
export default {
    instructions: section({
        "An object and its price": "Przedmiot i jego cena"
    }),
    runner: section({
        "Drawing: an upright dark grey A5 notebook with a darker spine on the left and a light grey page edge on the right": "Rysunek: ciemnoszary notes formatu A5 ustawiony pionowo, z ciemniejszym grzbietem po lewej i jasnoszarą krawędzią kartek po prawej",
        "Amount in euros": "Kwota w euro",
        "Or choose an alternative answer:": "Albo wybierz inną odpowiedź:",
        "Please enter 0 to 1000 € or choose the matching alternative answer.": "Wpisz kwotę od 0 do 1000 € albo wybierz pasującą odpowiedź z listy.",
        "Please enter a number with at most two decimal places and without a thousands separator.": "Wpisz liczbę z najwyżej dwoma miejscami po przecinku i bez separatora tysięcy.",
        "After you press “Continue”, the answer can no longer be changed.": "Po naciśnięciu „Dalej” nie można już zmienić odpowiedzi.",
        "Your role": "Twoja rola",
        "Thank you. This run ends here; no price is recorded.": "Dziękujemy. To podejście kończy się tutaj. Cena nie jest zapisywana.",
        "The object and your role": "Przedmiot i twoja rola",
        "A question about your role": "Pytanie o twoją rolę",
        "Your price": "Twoja cena",
        "One last question": "Ostatnie pytanie",
        "Continue": "Dalej",
        "Thank you. Your answers are saved.": "Dziękujemy. Twoje odpowiedzi są zapisane."
    }),
    summary: section({
        "Drawing: an upright dark grey A5 notebook with a darker spine on the left and a light grey page edge on the right": "Rysunek: ciemnoszary notes formatu A5 ustawiony pionowo, z ciemniejszym grzbietem po lewej i jasnoszarą krawędzią kartek po prawej",
        "Endowment effect: hypothetical valuations": "Efekt posiadania: hipotetyczne wyceny",
        "“My amount is above 1000 €”": "„Moja kwota przekracza 1000 €”",
        "“I would not give it up for any amount of money”": "„Nie oddam go za żadne pieniądze”",
        "“I do not want to give an amount”": "„Nie chcę podawać kwoty”",
        "“I would not buy it” (a highest buying price of 0 €)": "„Nie kupię go” (najwyższa cena kupna: 0 €)",
        "Your imagined role": "Twoja wyobrażona rola",
        "Selling role: the lowest price at which you would give up the notebook (WTA, willingness to accept)": "Rola osoby sprzedającej: najniższa cena, za jaką zgadzasz się oddać notes (WTA, gotowość do akceptacji ceny)",
        "Buying role: the highest price you would pay for the notebook (WTP, willingness to pay)": "Rola osoby kupującej: najwyższa cena, jaką zgadzasz się zapłacić za notes (WTP, gotowość do zapłaty)",
        "Was it clear to you that the situation was only imagined?": "Czy było dla ciebie jasne, że sytuacja jest tylko wyobrażona?",
        "not asked": "nie zadano pytania",
        "This run follows an earlier run on this device. It is counted apart and is not part of the class results.": "To zadanie było już wcześniej wykonywane na tym urządzeniu. To podejście jest liczone osobno i nie wchodzi do wyników grupy.",
        "The object": "Przedmiot",
        "You answered in the imagined selling role: ": "Twoja odpowiedź w wyobrażonej roli osoby sprzedającej: ",
        "You answered in the imagined buying role: ": "Twoja odpowiedź w wyobrażonej roli osoby kupującej: ",
        ". Neither your personal endowment effect nor a measure of your loss aversion can be determined from this.": ". Na tej podstawie nie da się ustalić ani twojego osobistego efektu posiadania, ani miary twojej awersji do strat.",
        "Your imagined role was the selling role. The role question was answered differently twice, so this run contains no price. Neither your personal endowment effect nor a measure of your loss aversion can be determined from this.": "Twoja wyobrażona rola to rola osoby sprzedającej. Odpowiedź na pytanie o rolę dwa razy nie pasowała do tej roli, dlatego to podejście nie zawiera ceny. Na tej podstawie nie da się ustalić ani twojego osobistego efektu posiadania, ani miary twojej awersji do strat.",
        "Your imagined role was the buying role. The role question was answered differently twice, so this run contains no price. Neither your personal endowment effect nor a measure of your loss aversion can be determined from this.": "Twoja wyobrażona rola to rola osoby kupującej. Odpowiedź na pytanie o rolę dwa razy nie pasowała do tej roli, dlatego to podejście nie zawiera ceny. Na tej podstawie nie da się ustalić ani twojego osobistego efektu posiadania, ani miary twojej awersji do strat."
    })
} satisfies TaskRuntimeCopyEntry
