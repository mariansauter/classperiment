import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Delay Discounting": "Zeitliche Diskontierung",
        "Imagine you could choose between €500 now and €1,000 after a waiting time. Both payments are certain in this thought experiment, and there are no fees. The amounts will not actually be paid out.": "Stell dir vor, du könntest zwischen 500 € jetzt und 1.000 € nach einer Wartezeit wählen. Beide Zahlungen sind in diesem Gedankenexperiment sicher; es entstehen keine Gebühren. Die Beträge werden nicht wirklich ausgezahlt.",
        "Choose the option you would prefer, five times in a row. The waiting time changes with your answers. There are no right or wrong answers.": "Wähle fünfmal hintereinander die Möglichkeit, die du bevorzugen würdest. Die Wartezeit ändert sich mit deinen Antworten. Es gibt keine richtige oder falsche Antwort.",
        "How to respond": "So antwortest du",
        "Choose a card, then confirm": "Wähle eine Karte und bestätige",
        "Total decisions: 5": "Entscheidungen gesamt: 5"
    }),
    runner: section({
        "Before you start: will the amounts actually be paid out?": "Bevor du startest: Werden die Geldbeträge tatsächlich ausgezahlt?",
        "Yes": "Ja",
        "No": "Nein",
        "No. The amounts are hypothetical: nothing will be paid out. Decide as if the payments were real.": "Nein. Die Beträge sind hypothetisch: Es wird nichts ausgezahlt. Entscheide so, als wären die Zahlungen echt.",
        "What would you prefer?": "Was würdest du bevorzugen?",
        "€500 now": "500 € jetzt",
        "€1,000 in": "1.000 € in",
        "Confirm choice": "Auswahl bestätigen",
        "Your five decisions are complete.": "Deine fünf Entscheidungen sind abgeschlossen.",
        "€500 now or €1,000 later?": "500 € jetzt oder 1.000 € später?",
        // the delay words are their own text nodes (DelayWords); on the
        // cards they follow "in", so the plurals take the dative
        "hour": "Stunde", "hours": "Stunden",
        "day": "Tag", "days": "Tagen",
        "week": "Woche", "weeks": "Wochen",
        "month": "Monat", "months": "Monaten",
        "year": "Jahr", "years": "Jahren"
    }, {
        "Decision ": "Entscheidung ",
        " of 5": " von 5"
    }),
    summary: section({
        "Equivalence delay": "Gleichwertigkeitszeit",
        "€1,000 later is worth about as much as €500 now": "1.000 € später sind etwa so viel wert wie 500 € jetzt",
        "Lower limit of the scale": "Unterer Rand der Skala",
        "Upper limit of the scale": "Oberer Rand der Skala",
        "Later chosen": "Später gewählt",
        "of 5": "von 5",
        "decisions for €1,000 later": "Entscheidungen für 1.000 € später",
        "Discount Rate": "Diskontrate",
        "/day": "/Tag",
        "k per day, hyperbolic model V = A / (1 + kD)": "k pro Tag, hyperbolisches Modell V = A / (1 + kD)",
        "hour": "Stunde", "hours": "Stunden",
        "day": "Tag", "days": "Tage",
        "week": "Woche", "weeks": "Wochen",
        "month": "Monat", "months": "Monate",
        "year": "Jahr", "years": "Jahre"
    })
} satisfies TaskRuntimeCopyEntry
