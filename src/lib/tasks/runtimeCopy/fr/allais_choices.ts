import { section, type TaskRuntimeCopyEntry } from "../types"

// Allais choices (v0.17.2): every text of the runner, the result view and
// the projector panel comes from the locale's material
// (allaisChoicesMaterials.ts); only the instructions and the preview
// are English JSX
export default {
    instructions: section({
        "Two choices": "Deux choix",
        // the specification's introduction, verbatim (lower-case du)
        "You compare two imagined prize offers, twice. Imagine that exactly one of the offers would be played out once for you. There is no participation fee and there are no losses; in fact, no money is paid out in this task. Each time, choose the offer you would rather have. You can also say that both are equally attractive. The explanation and the class results appear once they are released to the whole class.": "Vous comparez deux fois deux offres de gain imaginaires. Imaginez qu’une seule de ces offres soit jouée, une fois, pour vous. Il n’y a ni frais de participation ni pertes ; en réalité, cette tâche ne verse aucun argent. Chaque fois, choisissez l’offre que vous préféreriez avoir. Vous pouvez aussi indiquer que les deux vous attirent autant. L’explication et les résultats du groupe s’affichent une fois débloqués pour tous.",
        "How to respond": "Comment répondre",
        "First one short question on chances, then two decisions. Choose an offer or one of the two other answers, then save.": "D’abord une courte question sur les chances de gain, puis deux décisions. Choisissez une offre ou l’une des deux autres réponses, puis enregistrez.",
        "Total decisions: 2": "Nombre de décisions : 2"
    }),
    // the preview on the instructions page
    runner: section({
        "Offer": "Offre",
        "One question, then two decisions": "Une question, puis deux décisions",
        // the interface texts the material module holds (allaisChoicesMaterials.ts): German from here since v0.23
        "Before the decisions: one question": "Avant les décisions : une question",
        "Confirm answer": "Valider la réponse",
        "Skip the question": "Passer la question",
        "Thank you. This run ends here; no decisions will be evaluated.": "Merci. Cette passation s’arrête ici ; aucune décision ne sera analysée.",
        "Decision 1 of 2": "Décision 1 sur 2",
        "Decision 2 of 2": "Décision 2 sur 2",
        "Offer A": "Offre A",
        "Offer B": "Offre B",
        "Offer C": "Offre C",
        "Offer D": "Offre D",
        "Skip this decision": "Passer cette décision",
        "Save decision": "Enregistrer la décision",
        "Your decisions are saved.": "Vos décisions sont enregistrées.",
        // the note under the offers (v0.23)
        "All figures refer to a single draw.": "Tous les chiffres portent sur un seul tirage."
    }),
    // the interface texts the material module holds (allaisChoicesMaterials.ts): German from here since v0.23
    summary: section({
        "Offer A": "Offre A",
        "Offer B": "Offre B",
        "Offer C": "Offre C",
        "Offer D": "Offre D",
        "Allais paradox: two lottery choices": "Paradoxe d’Allais : deux choix entre loteries",
        "This run ended after the question before the decisions; no decisions were recorded. The resolution of the two decisions follows.": "Cette passation s’est arrêtée après la question qui précède les décisions ; aucune décision n’a été enregistrée. Voici la solution des deux décisions.",
        "Your two choices": "Vos deux choix",
        "Decision between A and B": "Décision entre A et B",
        "Decision between C and D": "Décision entre C et D",
        "Both equally attractive": "Les deux se valent",
        "You skipped this decision": "Vous avez passé cette décision",
        "Your combination": "Votre combinaison",
        "A and C": "A et C",
        "A and D": "A et D",
        "A and both equally attractive (C or D)": "A et « les deux se valent » (C ou D)",
        "A and skipped (C or D)": "A et aucun choix (C ou D)",
        "B and C": "B et C",
        "B and D": "B et D",
        "B and both equally attractive (C or D)": "B et « les deux se valent » (C ou D)",
        "B and skipped (C or D)": "B et aucun choix (C ou D)",
        "both equally attractive (A or B) and C": "« Les deux se valent » (A ou B) et C",
        "both equally attractive (A or B) and D": "« Les deux se valent » (A ou B) et D",
        "both equally attractive (A or B) and both equally attractive (C or D)": "« Les deux se valent » (A ou B) et « les deux se valent » (C ou D)",
        "both equally attractive (A or B) and skipped (C or D)": "« Les deux se valent » (A ou B) et aucun choix (C ou D)",
        "skipped (A or B) and C": "Aucun choix (A ou B) et C",
        "skipped (A or B) and D": "Aucun choix (A ou B) et D",
        "skipped (A or B) and both equally attractive (C or D)": "Aucun choix (A ou B) et « les deux se valent » (C ou D)",
        "skipped (A or B) and skipped (C or D)": "Aucun choix (A ou B) et aucun choix (C ou D)",
        "There is no right or wrong answer here, and two answers say nothing general about how reasonable someone is.": "Il n’y a pas de bonne ou de mauvaise réponse ici, et deux réponses ne disent rien de la rationalité d’une personne en général.",
        "Resolution: the same 100 cases": "Solution : les mêmes 100 cas",
        "Think of the 100 equally likely cases of each offer as numbered 1 to 100. Each column shows what an offer pays in these cases.": "Imaginez que les 100 cas équiprobables de chaque offre sont numérotés de 1 à 100. Chaque colonne indique ce qu’une offre rapporte dans ces cas.",
        "Choice between A and B": "Choix entre A et B",
        "Choice between C and D": "Choix entre C et D",
        "Cases 1–89 give €1,000,000 with A and with B, and €0 with C and with D.": "Les cas 1–89 rapportent 1 000 000 € avec A et avec B, et 0 € avec C et avec D.",
        "Cases 90–99 give €1,000,000 with A and with C, and €5,000,000 with B and with D.": "Les cas 90–99 rapportent 1 000 000 € avec A et avec C, et 5 000 000 € avec B et avec D.",
        "Case 100 gives €1,000,000 with A and with C, and €0 with B and with D.": "Le cas 100 rapporte 1 000 000 € avec A et avec C, et 0 € avec B et avec D.",
        "This makes the common change visible: the choice between C and D arises from the choice between A and B by changing the same cases 1–89 from €1,000,000 to €0 in both offers. In cases 90–100, A and C are the same, and so are B and D.": "On voit ainsi le changement commun : le choix entre C et D s’obtient à partir du choix entre A et B en faisant passer, dans les deux offres, les mêmes cas 1–89 de 1 000 000 € à 0 €. Dans les cas 90–100, A et C sont identiques, tout comme B et D.",
        "With strict preferences, the classic pattern A and D, like the reverse switch B and C, reverses the ranking under the same common change; that is what the independence axiom of expected utility theory rules out.": "Avec des préférences strictes, le schéma classique A et D, tout comme l’inversion contraire B et C, renverse le classement sous l’effet du même changement commun ; c’est précisément ce qu’exclut l’axiome d’indépendance de la théorie de l’utilité espérée.",
        "Show the expected money values": "Afficher les valeurs monétaires espérées",
        "Hide the expected money values": "Masquer les valeurs monétaires espérées",
        "Expected money values": "Valeurs monétaires espérées",
        "The expected money value weights every amount by its chance and adds the results.": "La valeur monétaire espérée pondère chaque montant par sa probabilité, puis additionne les résultats.",
        "For example B: 0.89 × €1,000,000 + 0.10 × €5,000,000 + 0.01 × €0 = €1,390,000.": "Par exemple B : 0,89 × 1 000 000 € + 0,10 × 5 000 000 € + 0,01 × 0 € = 1 390 000 €.",
        "A higher expected money value does not make an offer the right choice that everyone must make. Expected utility theory weights the utility of the amounts, and with a curved utility function, preferring the sure €1,000,000 can be consistent with it.": "Une valeur monétaire espérée plus élevée ne fait pas d’une offre le bon choix que tout le monde devrait faire. La théorie de l’utilité espérée pondère l’utilité des montants, et avec une fonction d’utilité courbe, préférer les 1 000 000 € assurés peut tout à fait s’accorder avec elle.",
        "Cases 1–89": "Cas 1–89",
        "Cases 90–99": "Cas 90–99",
        "Case 100": "Cas 100"
    })
} satisfies TaskRuntimeCopyEntry
