import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (title, introduction, rating
// question, scale labels, the sentence before the ratings after,
// attribution question and options, buttons, "Keine Bewertung erfasst")
// verbatim in the du-form; the further screens as the decisions word
// them. The names and words of the material are never translated (they
// are no keys here).
export default {
    instructions: section({
        "Names and Impressions": "Noms et impressions",
        // the specification's introduction, verbatim
        "First you rate a few made-up names. Then names appear together with words. Watch the pairings carefully. Afterwards you rate the names again based on your personal impression. There is no right or wrong answer in these ratings.": "Vous évaluez d’abord quelques noms inventés. Ensuite, des noms apparaissent avec des mots. Regardez attentivement ces paires. Puis vous évaluez de nouveau les noms selon votre impression personnelle. Pour ces évaluations, il n’y a pas de bonne ou de mauvaise réponse.",
        "You answer with one of seven buttons from −3 (very unpleasant) to +3 (very pleasant), by tapping or clicking; with the keyboard use the arrow keys and Enter. You have at most 6 seconds for each name.": "Vous répondez avec l’un des sept boutons, de −3 (très désagréable) à +3 (très agréable), en appuyant ou en cliquant ; au clavier, utilisez les flèches et la touche Entrée. Vous avez au maximum 6 secondes par nom.",
        "Keep this page in front while the names and words are shown: if the page is hidden or another window comes to the front, the round ends. In a classroom session, the explanation and results appear after the instructor releases them.": "Gardez cette page au premier plan pendant l’affichage des noms et des mots : si la page est masquée ou si une autre fenêtre passe au premier plan, la passation s’arrête. En séance, l’explication et les résultats s’affichent une fois débloqués pour tout le groupe.",
        "1 practice rating, 6 names, 48 pairings in two halves, the 6 names again, 12 words, 6 short questions": "1 évaluation d’entraînement, 6 noms, 48 paires en deux moitiés, de nouveau les 6 noms, 12 mots, 6 courtes questions"
    }),
    runner: section({
        "Names and Impressions": "Noms et impressions",
        "First you rate a few made-up names. Then names appear together with words. Watch the pairings carefully. Afterwards you rate the names again based on your personal impression. There is no right or wrong answer in these ratings.": "Vous évaluez d’abord quelques noms inventés. Ensuite, des noms apparaissent avec des mots. Regardez attentivement ces paires. Puis vous évaluez de nouveau les noms selon votre impression personnelle. Pour ces évaluations, il n’y a pas de bonne ou de mauvaise réponse.",
        // the specification's buttons
        "Start rating": "Commencer à évaluer",
        "Start pairings": "Voir les paires",
        "Continue": "Continuer",
        "Skip task": "Passer la tâche",
        "Pairings: part ": "Paires : partie ",
        " of 2": " sur 2",
        "Name ": "Nom ",
        " of 6": " sur 6",
        "Word ": "Mot ",
        " of 12": " sur 12",
        "Question ": "Question ",
        // the specification's question and scale labels
        "How pleasant does this name seem to you?": "À quel point ce nom vous semble-t-il agréable ?",
        "very unpleasant": "très désagréable",
        "neutral": "neutre",
        "very pleasant": "très agréable",
        // the word check (the decisions' wording)
        "How pleasant does this word seem to you?": "À quel point ce mot vous semble-t-il agréable ?",
        // the specification's attribution question and options
        "Which words appeared most often with this name?": "Quels mots apparaissaient le plus souvent avec ce nom ?",
        "pleasant words": "agréables",
        "unpleasant words": "désagréables",
        "neutral words": "neutres",
        "don't know": "je ne sais pas",
        // the specification's timeout hint; the questions' own variant
        "No rating recorded": "Aucune évaluation enregistrée",
        "No answer recorded": "Aucune réponse enregistrée",
        // the practice rating
        "Practice rating: this name does not appear again.": "Évaluation d’entraînement : ce nom ne reviendra pas.",
        "With the keyboard: arrow keys, then Enter.": "Au clavier : flèches, puis Entrée.",
        "Recorded: ": "Réponse enregistrée : ",
        "In the ratings that follow, your first choice counts, as it did here; you have at most 6 seconds for each name.": "Dans les évaluations suivantes aussi, votre premier choix compte ; vous avez au maximum 6 secondes par nom.",
        // the screens between the parts (the decisions' wording)
        "In a moment, names appear together with words. Watch the pairings carefully.": "Des noms vont apparaître avec des mots. Regardez attentivement ces paires.",
        "Keep this page in front while the pairings run (about one minute per half); otherwise the round ends.": "Gardez cette page au premier plan pendant les paires (environ une minute par moitié) ; sinon, la passation s’arrête.",
        "Short break. When you are ready, press “Continue”.": "Courte pause. Quand vous voulez, appuyez sur « Continuer ».",
        // the specification's sentence before the ratings after, verbatim
        "How pleasant do the names seem to you now? Rate each name based on your current impression.": "À quel point les noms vous semblent-ils agréables maintenant ? Évaluez chaque nom selon votre impression du moment.",
        "To finish, you rate single words on the same scale.": "Pour terminer, vous évaluez des mots isolés sur la même échelle.",
        "Last, a few short questions about the pairings.": "Enfin, quelques courtes questions sur les paires.",
        // a hidden page or another window during a rating
        "The task paused because the page was in the background or another window was in front.": "La tâche a été mise en pause, car la page était en arrière-plan ou une autre fenêtre était au premier plan.",
        "This rating will be shown again.": "Cette évaluation va être présentée de nouveau.",
        "This question will be shown again.": "Cette question va être posée de nouveau.",
        "This rating is not counted.": "Cette évaluation ne compte pas.",
        "This question is not counted.": "Cette question ne compte pas.",
        "Continue when you are ready.": "Continuez quand vous voulez.",
        // an interrupted pairing phase
        "Round interrupted": "Passation interrompue",
        "During the pairings the page was hidden, another window came to the front or the view changed. This round is saved as interrupted and is not part of the class results; the pairings are not shown again.": "Pendant les paires, la page a été masquée, une autre fenêtre est passée au premier plan ou l’affichage a changé. Cette passation est enregistrée comme interrompue et n’entre pas dans les résultats du groupe ; les paires ne seront pas présentées de nouveau.",
        "Done. Thank you.": "Terminé, merci."
    }),
    summary: section({
        "Evaluative conditioning: names and word pairings": "Conditionnement évaluatif : noms associés à des mots",
        "Round interrupted: during the pairings the page was hidden, another window came to the front or the view changed. This round is not evaluated and is not part of the class results.": "Passation interrompue : pendant les paires, la page a été masquée, une autre fenêtre est passée au premier plan ou l’affichage a changé. Cette passation n’est pas analysée et n’entre pas dans les résultats du groupe.",
        "You skipped the task.": "Vous n’avez pas fait cette tâche.",
        "This run repeats an earlier start on this device. It is counted apart and is not part of the class results.": "La tâche avait déjà été commencée sur cet appareil. Cette passation est comptée à part et n’entre pas dans les résultats du groupe.",
        "Your difference: pleasantly − unpleasantly paired names": "Votre écart : associations agréables − désagréables",
        "scale points": "points d’échelle",
        "change after minus before, mean of the two names in each group": "changement après moins avant, moyenne des deux noms de chaque catégorie",
        "Names paired with pleasant words": "Noms associés à des mots agréables",
        "Names paired with unpleasant words": "Noms associés à des mots désagréables",
        "Names paired with neutral words": "Noms associés à des mots neutres",
        "mean change": "changement moyen",
        // the specification's empty text, verbatim
        "For the before-and-after comparison, ratings of the same names are missing.": "Pour la comparaison avant-après, il manque des évaluations des mêmes noms.",
        "Your names": "Vos noms",
        "Name": "Nom",
        "Paired with": "Associé à",
        "Before": "Avant",
        "After": "Après",
        "Change": "Changement",
        "pleasant words": "des mots agréables",
        "unpleasant words": "des mots désagréables",
        "neutral words": "des mots neutres",
        "Ratings from −3 (very unpleasant) to +3 (very pleasant); — no valid rating.": "Évaluations de −3 (très désagréable) à +3 (très agréable) ; — : aucune évaluation valide.",
        // a run without a pairing for every name: the ratings before, no word groups
        "Your ratings of the names": "Vos évaluations des noms",
        "The pairings did not run for every name, so the names are shown without word groups.": "Les paires n’ont pas été présentées pour chaque nom ; les noms figurent donc ici sans catégorie de mots.",
        "Rating": "Évaluation",
        "Your word ratings": "Vos évaluations des mots",
        "Pleasant words": "Mots agréables",
        "Unpleasant words": "Mots désagréables",
        "Neutral words": "Mots neutres",
        "The mean of the four words of a group, with at least three of them rated.": "Moyenne des quatre mots d’une catégorie, si au moins trois d’entre eux ont été évalués.",
        "Which words appeared most often with each name?": "Quels mots apparaissaient le plus souvent avec chaque nom ?",
        "Your answer": "Votre réponse",
        "pleasant": "agréables",
        "unpleasant": "désagréables",
        "neutral": "neutres",
        "don't know": "je ne sais pas",
        "no answer in time": "pas de réponse à temps",
        "not counted (interruption)": "non comptée (interruption)",
        "No rating in time: ": "Pas d’évaluation à temps : ",
        " of 12 names, ": " sur 12 pour les noms, ",
        " of 12 words; questions without an answer in time: ": " sur 12 pour les mots ; questions sans réponse à temps : ",
        " of 6.": " sur 6.",
        "A positive difference means that the names paired with pleasant words gained more in your ratings than the names paired with unpleasant words. With two names per group a single run varies a lot; the class comparison says more. This short task allows no judgement about individual persons.": "Un écart positif signifie que, dans vos évaluations, les noms associés à des mots agréables ont davantage progressé que les noms associés à des mots désagréables. Avec deux noms par catégorie, une passation isolée varie beaucoup ; les résultats du groupe en disent plus. Cette courte tâche ne permet aucun jugement sur les personnes prises individuellement."
    })
} satisfies TaskRuntimeCopyEntry
