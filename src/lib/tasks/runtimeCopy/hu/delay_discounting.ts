import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Delay Discounting": "Késleltetési diszkontálás",
        "Imagine you could choose between €500 now and €1,000 after a waiting time. Both payments are certain in this thought experiment, and there are no fees. The amounts will not actually be paid out.": "Képzeld el, hogy választhatsz: 500 € most vagy 1000 € egy bizonyos várakozási idő után. Ebben a gondolatkísérletben mindkét kifizetés biztos, és semmilyen költség nincs. Az összegeket a valóságban nem fizetjük ki.",
        "Choose the option you would prefer, five times in a row. The waiting time changes with your answers. There are no right or wrong answers.": "Ötször egymás után válaszd ki azt a lehetőséget, amelyiket jobban szeretnéd. A várakozási idő a válaszaid szerint változik. Nincs helyes vagy hibás válasz.",
        "How to respond": "Így válaszolj",
        "Choose a card, then confirm": "Válassz egy kártyát, majd erősítsd meg",
        "Total decisions: 5": "Összes döntés: 5"
    }),
    runner: section({
        "Before you start: will the amounts actually be paid out?": "Mielőtt elkezded: valóban kifizetjük az összegeket?",
        "Yes": "Igen",
        "No": "Nem",
        "No. The amounts are hypothetical: nothing will be paid out. Decide as if the payments were real.": "Nem. Az összegek csak elképzeltek, semmit sem fizetünk ki. Dönts úgy, mintha valódi kifizetésekről lenne szó.",
        "What would you prefer?": "Melyiket választanád?",
        "€500 now": "500 € most",
        "€1,000 in": "1000 € ennyi idő múlva:",
        "Confirm choice": "Választás megerősítése",
        "Your five decisions are complete.": "Mind az öt döntést meghoztad.",
        "€500 now or €1,000 later?": "500 € most vagy 1000 € később?",
        // the delay words are their own text nodes (DelayWords); on the
        // cards they follow "in", so the plurals take the dative
        "hour": "óra", "hours": "óra",
        "day": "nap", "days": "nap",
        "week": "hét", "weeks": "hét",
        "month": "hónap", "months": "hónap",
        "year": "év", "years": "év"
    }, {
        "Decision ": "Döntés: ",
        " of 5": " / 5"
    }),
    summary: section({
        "Equivalence delay": "Egyenértékűségi késleltetés",
        "€1,000 later is worth about as much as €500 now": "Ennyi várakozás után 1000 € körülbelül annyit ér, mint 500 € most",
        "Lower limit of the scale": "A skála alsó határa",
        "Upper limit of the scale": "A skála felső határa",
        "Later chosen": "Későbbi összeg",
        "of 5": "/ 5",
        "decisions for €1,000 later": "döntés a későbbi 1000 € mellett",
        "Discount Rate": "Diszkontráta",
        "/day": "/nap",
        "k per day, hyperbolic model V = A / (1 + kD)": "k naponta, hiperbolikus modell: V = A / (1 + kD)",
        "hour": "óra", "hours": "óra",
        "day": "nap", "days": "nap",
        "week": "hét", "weeks": "hét",
        "month": "hónap", "months": "hónap",
        "year": "év", "years": "év"
    })
} satisfies TaskRuntimeCopyEntry
