import { section, type TaskRuntimeCopyEntry } from "../types"

// Allais choices (v0.17.2): every text of the runner, the result view and
// the projector panel comes from the locale's material
// (allaisChoicesMaterials.ts); only the instructions and the preview
// are English JSX
export default {
    instructions: section({
        "Two choices": "Dwa wybory",
        // the specification's introduction, verbatim (lower-case du)
        "You compare two imagined prize offers, twice. Imagine that exactly one of the offers would be played out once for you. There is no participation fee and there are no losses; in fact, no money is paid out in this task. Each time, choose the offer you would rather have. You can also say that both are equally attractive. The explanation and the class results appear once they are released to the whole class.": "Dwa razy porównujesz dwie wyobrażone oferty z wygraną. Wyobraź sobie, że dokładnie jedna z tych ofert zostanie dla ciebie jeden raz rozegrana. Udział nic nie kosztuje i nie można nic stracić; w rzeczywistości w tym zadaniu nie są wypłacane żadne pieniądze. Za każdym razem wybierz ofertę, którą wolisz. Możesz też zaznaczyć, że obie są równie atrakcyjne. Wyjaśnienie i wyniki grupy pojawią się, gdy osoba prowadząca pokaże je całej grupie.",
        "How to respond": "Jak odpowiadać",
        "First one short question on chances, then two decisions. Choose an offer or one of the two other answers, then save.": "Najpierw jedno krótkie pytanie o szanse, potem dwie decyzje. Wybierz ofertę albo jedną z dwóch pozostałych odpowiedzi, a potem zapisz.",
        "Total decisions: 2": "Liczba decyzji: 2"
    }),
    // the preview on the instructions page
    runner: section({
        "Offer": "Oferta",
        "One question, then two decisions": "Jedno pytanie, potem dwie decyzje",
        // the interface texts the material module holds (allaisChoicesMaterials.ts): German from here since v0.23
        "Before the decisions: one question": "Przed decyzjami: jedno pytanie",
        "Confirm answer": "Potwierdź odpowiedź",
        "Skip the question": "Pomiń pytanie",
        "Thank you. This run ends here; no decisions will be evaluated.": "Dziękujemy. To podejście kończy się w tym miejscu; żadne decyzje nie wejdą do analizy.",
        "Decision 1 of 2": "Decyzja 1 z 2",
        "Decision 2 of 2": "Decyzja 2 z 2",
        "Offer A": "Oferta A",
        "Offer B": "Oferta B",
        "Offer C": "Oferta C",
        "Offer D": "Oferta D",
        "Skip this decision": "Pomiń tę decyzję",
        "Save decision": "Zapisz decyzję",
        "Your decisions are saved.": "Twoje decyzje są zapisane.",
        // the note under the offers (v0.23)
        "All figures refer to a single draw.": "Wszystkie dane dotyczą jednego losowania."
    }),
    // the interface texts the material module holds (allaisChoicesMaterials.ts): German from here since v0.23
    summary: section({
        "Offer A": "Oferta A",
        "Offer B": "Oferta B",
        "Offer C": "Oferta C",
        "Offer D": "Oferta D",
        "Allais paradox: two lottery choices": "Paradoks Allais: dwa wybory loterii",
        "This run ended after the question before the decisions; no decisions were recorded. The resolution of the two decisions follows.": "To podejście zakończyło się po pytaniu przed decyzjami; nie zapisano żadnych decyzji. Poniżej wyjaśnienie obu decyzji.",
        "Your two choices": "Twoje dwa wybory",
        "Decision between A and B": "Decyzja między A i B",
        "Decision between C and D": "Decyzja między C i D",
        "Both equally attractive": "Obie równie atrakcyjne",
        "You skipped this decision": "Decyzja pominięta",
        "Your combination": "Twoja kombinacja",
        "A and C": "A i C",
        "A and D": "A i D",
        "A and both equally attractive (C or D)": "A i obie równie atrakcyjne (C lub D)",
        "A and skipped (C or D)": "A i decyzja pominięta (C lub D)",
        "B and C": "B i C",
        "B and D": "B i D",
        "B and both equally attractive (C or D)": "B i obie równie atrakcyjne (C lub D)",
        "B and skipped (C or D)": "B i decyzja pominięta (C lub D)",
        "both equally attractive (A or B) and C": "obie równie atrakcyjne (A lub B) i C",
        "both equally attractive (A or B) and D": "obie równie atrakcyjne (A lub B) i D",
        "both equally attractive (A or B) and both equally attractive (C or D)": "obie równie atrakcyjne (A lub B) i obie równie atrakcyjne (C lub D)",
        "both equally attractive (A or B) and skipped (C or D)": "obie równie atrakcyjne (A lub B) i decyzja pominięta (C lub D)",
        "skipped (A or B) and C": "decyzja pominięta (A lub B) i C",
        "skipped (A or B) and D": "decyzja pominięta (A lub B) i D",
        "skipped (A or B) and both equally attractive (C or D)": "decyzja pominięta (A lub B) i obie równie atrakcyjne (C lub D)",
        "skipped (A or B) and skipped (C or D)": "decyzja pominięta (A lub B) i decyzja pominięta (C lub D)",
        "There is no right or wrong answer here, and two answers say nothing general about how reasonable someone is.": "Nie ma tu dobrych ani złych odpowiedzi, a dwie odpowiedzi nie mówią nic ogólnego o tym, jak rozsądnie ktoś postępuje.",
        "Resolution: the same 100 cases": "Wyjaśnienie: te same 100 przypadków",
        "Think of the 100 equally likely cases of each offer as numbered 1 to 100. Each column shows what an offer pays in these cases.": "Wyobraź sobie, że 100 jednakowo prawdopodobnych przypadków każdej oferty ma numery od 1 do 100. Każda kolumna pokazuje, ile oferta wypłaca w tych przypadkach.",
        "Choice between A and B": "Wybór między A i B",
        "Choice between C and D": "Wybór między C i D",
        "Cases 1–89 give €1,000,000 with A and with B, and €0 with C and with D.": "Przypadki 1–89 dają 1 000 000 € w ofertach A i B oraz 0 € w ofertach C i D.",
        "Cases 90–99 give €1,000,000 with A and with C, and €5,000,000 with B and with D.": "Przypadki 90–99 dają 1 000 000 € w ofertach A i C oraz 5 000 000 € w ofertach B i D.",
        "Case 100 gives €1,000,000 with A and with C, and €0 with B and with D.": "Przypadek 100 daje 1 000 000 € w ofertach A i C oraz 0 € w ofertach B i D.",
        "This makes the common change visible: the choice between C and D arises from the choice between A and B by changing the same cases 1–89 from €1,000,000 to €0 in both offers. In cases 90–100, A and C are the same, and so are B and D.": "Widać w ten sposób wspólną zmianę: wybór między C i D powstaje z wyboru między A i B, gdy w obu ofertach te same przypadki 1–89 zmienią się z 1 000 000 € na 0 €. W przypadkach 90–100 oferty A i C są takie same, podobnie jak B i D.",
        "With strict preferences, the classic pattern A and D, like the reverse switch B and C, reverses the ranking under the same common change; that is what the independence axiom of expected utility theory rules out.": "Przy ścisłych preferencjach klasyczny wzorzec A i D, podobnie jak odwrotny wzorzec B i C, odwraca kolejność ofert przy tej samej wspólnej zmianie. Aksjomat niezależności w teorii oczekiwanej użyteczności wyklucza właśnie takie odwrócenie.",
        "Show the expected money values": "Pokaż oczekiwane wartości pieniężne",
        "Hide the expected money values": "Ukryj oczekiwane wartości pieniężne",
        "Expected money values": "Oczekiwane wartości pieniężne",
        "The expected money value weights every amount by its chance and adds the results.": "Oczekiwana wartość pieniężna to suma wszystkich kwot, z których każda jest pomnożona przez swoje prawdopodobieństwo.",
        "For example B: 0.89 × €1,000,000 + 0.10 × €5,000,000 + 0.01 × €0 = €1,390,000.": "Na przykład B: 0,89 × 1 000 000 € + 0,10 × 5 000 000 € + 0,01 × 0 € = 1 390 000 €.",
        "A higher expected money value does not make an offer the right choice that everyone must make. Expected utility theory weights the utility of the amounts, and with a curved utility function, preferring the sure €1,000,000 can be consistent with it.": "Wyższa oczekiwana wartość pieniężna nie sprawia, że każdy musi uznać daną ofertę za właściwy wybór. Teoria oczekiwanej użyteczności waży użyteczność kwot, a przy zakrzywionej funkcji użyteczności wybór pewnej kwoty 1 000 000 € może być z nią zgodny.",
        "Cases 1–89": "Przypadki 1–89",
        "Cases 90–99": "Przypadki 90–99",
        "Case 100": "Przypadek 100"
    })
} satisfies TaskRuntimeCopyEntry
