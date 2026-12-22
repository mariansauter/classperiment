import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Delay Discounting": "Dépréciation temporelle",
        "Imagine you could choose between €500 now and €1,000 after a waiting time. Both payments are certain in this thought experiment, and there are no fees. The amounts will not actually be paid out.": "Imaginez que vous puissiez choisir entre 500 € maintenant et 1 000 € après un certain délai. Dans cette expérience de pensée, les deux paiements sont garantis et il n’y a pas de frais. Les montants ne seront pas réellement versés.",
        "Choose the option you would prefer, five times in a row. The waiting time changes with your answers. There are no right or wrong answers.": "Choisissez cinq fois de suite l’option que vous préférez. Le délai d’attente change en fonction de vos réponses. Il n’y a pas de bonne ou de mauvaise réponse.",
        "How to respond": "Comment répondre",
        "Choose a card, then confirm": "Choisissez une carte, puis validez",
        "Total decisions: 5": "Nombre de décisions : 5"
    }),
    runner: section({
        "Before you start: will the amounts actually be paid out?": "Avant de commencer : les montants seront-ils réellement versés ?",
        "Yes": "Oui",
        "No": "Non",
        "No. The amounts are hypothetical: nothing will be paid out. Decide as if the payments were real.": "Non. Les montants sont hypothétiques : rien ne sera versé. Décidez comme si les paiements étaient réels.",
        "What would you prefer?": "Que préféreriez-vous ?",
        "€500 now": "500 € maintenant",
        "€1,000 in": "1 000 € dans",
        "Confirm choice": "Valider le choix",
        "Your five decisions are complete.": "Vous avez pris vos cinq décisions.",
        "€500 now or €1,000 later?": "500 € maintenant ou 1 000 € plus tard ?",
        // the delay words are their own text nodes (DelayWords); on the
        // cards they follow "in", so the plurals take the dative
        "hour": "heure", "hours": "heures",
        "day": "jour", "days": "jours",
        "week": "semaine", "weeks": "semaines",
        "month": "mois", "months": "mois",
        "year": "an", "years": "ans"
    }, {
        "Decision ": "Décision ",
        " of 5": " sur 5"
    }),
    summary: section({
        "Equivalence delay": "Délai d’équivalence",
        "€1,000 later is worth about as much as €500 now": "1 000 € plus tard valent à peu près autant que 500 € maintenant",
        "Lower limit of the scale": "Limite inférieure de l’échelle",
        "Upper limit of the scale": "Limite supérieure de l’échelle",
        "Later chosen": "Choix « plus tard »",
        "of 5": "sur 5",
        "decisions for €1,000 later": "décisions pour 1 000 € plus tard",
        "Discount Rate": "Taux de dépréciation",
        "/day": "/jour",
        "k per day, hyperbolic model V = A / (1 + kD)": "k par jour, modèle hyperbolique V = A / (1 + kD)",
        "hour": "heure", "hours": "heures",
        "day": "jour", "days": "jours",
        "week": "semaine", "weeks": "semaines",
        "month": "mois", "months": "mois",
        "year": "an", "years": "ans"
    })
} satisfies TaskRuntimeCopyEntry
