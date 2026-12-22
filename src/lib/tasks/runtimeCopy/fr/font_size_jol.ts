import { section, type TaskRuntimeCopyEntry } from "../types"

// No entry may match a word of the pool (fontSizeJolMaterials.ts): the
// stimulus words and the word key pass through these tables too
// (tests/fontSizeJol.test.ts). The German sentences are the
// specification's, in its du-form.
export default {
    instructions: section({
        "Learning and rating words": "Apprendre et évaluer des mots",
        "You will see 24 words one at a time. Try to remember as many as you can. After each word, estimate the chance that you will recall it at the end, from 0% to 100%.": "Vous allez voir 24 mots, un par un. Essayez d’en retenir le plus possible. Après chaque mot, estimez la probabilité de vous en souvenir à la fin, de 0 % à 100 %.",
        "You will then have one minute to type the words you remember in any order.": "Vous aurez ensuite une minute pour saisir les mots dont vous vous souvenez, dans l’ordre que vous voulez.",
        "You will then have 45 seconds to type the words you remember in any order.": "Vous aurez ensuite 45 secondes pour saisir les mots dont vous vous souvenez, dans l’ordre que vous voulez.",
        "Please do not take notes.": "Ne prenez pas de notes.",
        "First you practise with two words and 10 seconds of typing. In a classroom session, the explanation and results appear after the instructor releases them.": "Vous commencez par un entraînement avec deux mots et 10 secondes pour les saisir. En séance, l’explication et les résultats s’affichent une fois débloqués pour tout le groupe.",
        "2 practice words, then 24 words and one recall": "2 mots d’entraînement, puis 24 mots et un rappel"
    }),
    runner: section({
        "First a short practice: two words, each followed by your estimate, then 10 seconds to type them.": "D’abord un court entraînement : deux mots, chacun suivi de votre estimation, puis 10 secondes pour les saisir.",
        "Start practice": "Commencer l’entraînement",
        "Practice word ": "Mot d’entraînement ",
        " of 2": " sur 2",
        "Word ": "Mot ",
        " of 24": " sur 24",
        // the judgement page (and the preview)
        "How likely are you to remember this word at the end?": "Quelle est la probabilité que vous vous souveniez de ce mot à la fin ?",
        "0% – certainly not": "0 % : certainement pas",
        "100% – certainly": "100 % : certainement",
        "Choose a value within 5 seconds. The bar shows the time left.": "Choisissez une valeur dans les 5 secondes. La barre indique le temps restant.",
        // the recall
        "Type all the words you remember – in any order. Press Enter or choose Add after each word. Your entries so far stay visible.": "Saisissez tous les mots dont vous vous souvenez, dans l’ordre que vous voulez. Après chaque mot, appuyez sur Entrée ou sur Ajouter. Vos saisies restent affichées.",
        "Remaining: ": "Temps restant : ",
        "Remembered word": "Mot retenu",
        "Add": "Ajouter",
        "Remove": "Retirer",
        "Your entries": "Vos saisies",
        "Time is up. Your entries have been recorded.": "Temps écoulé. Vos saisies ont été enregistrées.",
        "Added: ": "Ajouté : ",
        "Please enter one word per entry.": "Saisissez un seul mot à la fois.",
        "At most 40 characters per entry.": "40 caractères au maximum par saisie.",
        "This word is already in your list.": "Ce mot est déjà dans votre liste.",
        "Input limit reached: 40 entries.": "Limite atteinte : 40 saisies.",
        "The practice is over. Next come the 24 words, then the recall.": "Fin de l’entraînement. Viennent maintenant les 24 mots, puis le rappel.",
        "Start main task": "Passer à la tâche",
        "Run interrupted": "Passation interrompue",
        "The page was hidden, or the window size or the zoom changed during the task. This run is saved as interrupted and is not part of the class results.": "Pendant la tâche, la page a été masquée, ou la taille de la fenêtre ou le zoom a changé. Cette passation est enregistrée comme interrompue et n’entre pas dans les résultats du groupe.",
        "Continue": "Continuer"
    }),
    summary: section({
        "Metamemory: font size and judgments of learning": "Métamémoire : taille des caractères et jugements d’apprentissage",
        "Run interrupted: this run is not evaluated and is not part of the class results.": "Passation interrompue : elle n’est pas analysée et n’entre pas dans les résultats du groupe.",
        "This run repeats an earlier start on this device. It is counted separately and is not part of the class results.": "La tâche avait déjà été commencée sur cet appareil. Cette passation est comptée à part et n’entre pas dans les résultats du groupe.",
        "There are too few ratings in one or both font sizes to compare expectations.": "Pour comparer les estimations, il en manque dans l’une des deux tailles de caractères ou dans les deux.",
        "You did not enter any words. The recall rate is 0 %.": "Vous n’avez saisi aucun mot. Le taux de rappel est de 0 %.",
        "Expectation: large − small": "Estimation : grand − petit",
        "Recall: large − small": "Rappel : grand − petit",
        "pts": "pts",
        "mean rating, large minus small print": "estimation moyenne, grands moins petits caractères",
        "recalled share, large minus small print": "part de mots rappelés, grands moins petits caractères",
        "Small print": "Petits caractères",
        "Large print": "Grands caractères",
        "mean rating; recalled": "estimation moyenne ; mots rappelés :",
        "of 12": "sur 12",
        "Rating minus recall on the words you rated (over- or underestimation): small print": "Estimation moins rappel pour les mots évalués (sur- ou sous-estimation) : petits caractères",
        ", large print": ", grands caractères",
        "This describes your run. A short run of 24 words varies a lot; the class comparison says more.": "Ce résultat décrit votre passation. Une courte passation de 24 mots varie beaucoup ; les résultats du groupe en disent plus.",
        "Show the words": "Afficher les mots",
        "Word": "Mot",
        "Print": "Caractères",
        "Your rating": "Votre estimation",
        "Recalled": "Rappelé",
        "large": "grands",
        "small": "petits",
        "none": "aucune",
        "yes": "oui",
        "with a typo": "avec une faute de frappe",
        "no": "non",
        "Other entries are counted but not kept.": "Les autres saisies sont comptées, mais pas conservées."
    })
} satisfies TaskRuntimeCopyEntry
