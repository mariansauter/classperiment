import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    // the introduction, the question, the cards and the teaching sentence
    // come from the material in the device's language
    // (repeatedPairChoicesMaterials.ts); these are the runner's own words
    instructions: section({
        "Repeated pair choices": "Choix répétés par paires",
        "First comes one question about chances. Then choose one of the two offers, “Both equally attractive” or “Skip this decision”, and confirm with “Save decision”. There is no time limit, no feedback and no going back to an earlier decision. You can take a short break between the four sections.": "D’abord, une question sur les chances de gain. Ensuite, choisissez l’une des deux offres, « Les deux se valent » ou « Passer cette décision », puis validez avec « Enregistrer la décision ». Il n’y a pas de limite de temps, aucun message ne s’affiche après vos choix et vous ne pouvez pas revenir sur une décision déjà prise. Vous pouvez faire une courte pause entre les quatre parties.",
        "One question, then 40 decisions in four sections of ten": "Une question, puis 40 décisions en quatre parties de dix",
        // the interface texts the material module holds (repeatedPairChoicesMaterials.ts): German from here since v0.23
        "You compare two imagined offers several times. Each offer can pay out an amount of money once, or €0 otherwise. No money is paid out. Decide afresh for each comparison which offer you would rather have, or choose “both equally attractive”. Offers can appear again. The results appear once they are released to the whole class.": "Vous comparez plusieurs fois deux offres imaginaires. Chaque offre peut rapporter une seule fois une somme d’argent, sinon 0 €. Aucun argent n’est versé. À chaque comparaison, décidez à nouveau quelle offre vous préféreriez, ou choisissez « Les deux se valent ». Les mêmes offres peuvent revenir. Les résultats s’affichent une fois débloqués pour tout le groupe."
    }),
    runner: section({
        // the example on the instructions page
        "Two offers per comparison": "Deux offres par comparaison",
        // the comprehension question (its text is the material's)
        "Before the decisions: one question": "Avant les décisions : une question",
        "Save answer": "Enregistrer la réponse",
        "Skip this question": "Passer cette question",
        // the specification's answers and button
        "Both equally attractive": "Les deux se valent",
        "Skip this decision": "Passer cette décision",
        "Save decision": "Enregistrer la décision",
        // "Decision 7 of 40 · Section 1 of 4"
        "Decision ": "Décision ",
        " of 40": " sur 40",
        "Section ": "Partie ",
        " of 4": " sur 4",
        // the voluntary pause between two sections
        " of 4 is complete. You can take a short break here. Continue when you are ready.": " sur 4 terminée. Vous pouvez faire une courte pause ici. Continuez quand vous voulez.",
        "Continue": "Continuer",
        "Your decisions are saved.": "Vos décisions sont enregistrées.",
        // the interface texts the material module holds (repeatedPairChoicesMaterials.ts): German from here since v0.23
        "Thank you. This run ends here; no decisions will be evaluated.": "Merci. Cette passation s’arrête ici ; aucune décision ne sera analysée."
    }),
    summary: section({
        "Intransitivity: repeated pair choices (after Tversky, 1969)": "Intransitivité : choix répétés par paires (d’après Tversky, 1969)",
        "This run follows an earlier start on this device. It is counted apart and is not part of the class results.": "La tâche avait déjà été commencée sur cet appareil. Cette passation est comptée à part et n’entre pas dans les résultats du groupe.",
        "The question about chances was not solved in this run, so it ended without decisions.": "La question sur les chances de gain n’a pas reçu de bonne réponse ; cette passation s’est donc arrêtée sans décisions.",
        "Decisions": "Décisions",
        "of 40 · equally attractive: ": "sur 40 · se valent : ",
        " · skipped: ": " · passées : ",
        " · equally attractive: ": " · se valent : ",
        "Pair directions": "Sens établis",
        "of 10 pairs with at least 3 of 4 answers for the same offer": "sur 10 paires, avec au moins 3 réponses sur 4 pour la même offre",
        "Checked triads": "Triades vérifiées",
        "of 10, all three directions determined": "sur 10, avec les trois sens établis",
        "Observed cycles": "Cycles observés",
        "in ": "dans ",
        " checked triads": " triades vérifiées",
        " checked triad": " triade vérifiée",
        // no checked triad: no statement about cycles
        "no triad checked": "aucune triade vérifiée",
        "No triad could be checked in this run: no triad has three determined pair directions. So this run allows no conclusion about cycles.": "Aucune triade n’a pu être vérifiée dans cette passation : aucune n’a un sens établi pour ses trois paires. Cette passation ne permet donc aucune conclusion sur les cycles.",
        "Directed cycles in your answers:": "Cycles orientés dans vos réponses :",
        // "L1 over L2": the terms' "A vor B"
        " over ": " préférée à ",
        "No directed cycle in the checked triads of this run.": "Aucun cycle orienté dans les triades vérifiées de cette passation.",
        "Your answers per pair": "Vos réponses par paire",
        "Pair": "Paire",
        "Your four answers": "Vos quatre réponses",
        "Direction": "Sens",
        "undetermined": "indéterminé",
        // the terms of the view (after the reveal; not in the glossary, which is open while the result is held)
        "Pair direction": "Sens d’une paire",
        "A pair has a direction when at least three of your four answers to it chose the same offer. Otherwise it stays undetermined; four answers prove no stable preference.": "Une paire a un sens quand vous avez choisi la même offre dans au moins trois de vos quatre réponses. Sinon, son sens reste indéterminé ; quatre réponses ne prouvent pas une préférence stable.",
        "Triad": "Triade",
        "Three of the five offers with their three pairs. A triad is checked only when all three pairs have a direction.": "Trois des cinq offres et leurs trois paires. Une triade n’est vérifiée que si ses trois paires ont un sens.",
        "Directed cycle": "Cycle orienté",
        "The three directions of a triad form a closed loop: A over B, B over C and C over A. Random fluctuations and indifference can produce such a pattern too.": "Les trois sens d’une triade forment une boucle fermée : A préférée à B, B à C et C à A. Des fluctuations dues au hasard et l’indifférence peuvent aussi produire ce schéma.",
        "These patterns describe this one run; they are neither a score nor a diagnosis.": "Ces schémas décrivent uniquement cette passation ; il ne s’agit ni d’un score ni d’un diagnostic.",
        // the interface texts the material module holds (repeatedPairChoicesMaterials.ts): German from here since v0.23
        "Repeated decisions can produce directed cycles. Random fluctuations, indifference and changing trade-offs can also produce such patterns. This short task shows descriptive choice patterns; it does not prove a stable intransitivity in any person.": "Des décisions répétées peuvent produire des cycles orientés. Des fluctuations aléatoires, l’indifférence ou des compromis qui changent peuvent aussi produire de tels schémas. Cette courte tâche décrit des schémas de choix ; elle ne prouve pas qu’une personne soit durablement intransitive."
    })
} satisfies TaskRuntimeCopyEntry
