import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the instruction, the material
// note, "Richtig" / the dot's side, "Keine Antwort erfasst", both empty
// texts) in its du-form; the words of the pairs are stimuli and never
// keys here (tests/emotionalDotProbe.test.ts checks both pools).
export default {
    instructions: section({
        "Two Words and a Dot": "Deux mots et un point",
        // the specification's instruction, verbatim
        "Look at the mark in the middle. Then two words appear. As soon as the dot appears, indicate as quickly and accurately as possible whether it is on the left or on the right. You do not have to rate the words.": "Regardez le repère au centre. Deux mots apparaissent ensuite. Dès que le point apparaît, indiquez le plus vite possible, en évitant les erreurs, s’il est à gauche ou à droite. Vous n’avez pas à juger les mots.",
        "Press F or tap the left area when the dot is on the left, and J or the right area when it is on the right. You have up to 1.5 seconds; the first press counts.": "Si le point est à gauche, appuyez sur F ou sur la zone de gauche ; s’il est à droite, sur J ou sur la zone de droite. Vous avez jusqu’à 1,5 seconde ; seul le premier appui compte.",
        "First you practise 8 times with feedback. In a classroom session, the explanation and results appear after the instructor releases them.": "Vous commencez par 8 essais d’entraînement, où vous voyez si votre réponse est correcte. En séance, l’explication et les résultats s’affichent une fois débloqués pour tout le groupe.",
        "8 practice trials, then 96 trials in 2 blocks": "8 essais d’entraînement, puis 96 essais en 2 blocs",
        // the example on the instructions page
        "Two words": "Deux mots",
        "Then a dot: here on the left": "Puis un point : ici à gauche",
        "left": "gauche",
        "right": "droite"
    }),
    runner: section({
        // the example on the instructions page
        "Two words": "Deux mots",
        "Then a dot: here on the left": "Puis un point : ici à gauche",
        // the answer areas (the specification's sides)
        "left": "gauche",
        "right": "droite",
        // the start screen: the specification's instruction and material note
        "Look at the mark in the middle. Then two words appear. As soon as the dot appears, indicate as quickly and accurately as possible whether it is on the left or on the right. You do not have to rate the words.": "Regardez le repère au centre. Deux mots apparaissent ensuite. Dès que le point apparaît, indiquez le plus vite possible, en évitant les erreurs, s’il est à gauche ou à droite. Vous n’avez pas à juger les mots.",
        "Press F or tap the left area when the dot is on the left, and J or the right area when it is on the right.": "Si le point est à gauche, appuyez sur F ou sur la zone de gauche ; s’il est à droite, sur J ou sur la zone de droite.",
        "Some words relate to fear, conflict and pain. You can skip the task.": "Certains mots évoquent la peur, les conflits et la douleur. Vous pouvez passer la tâche.",
        "Start practice": "Commencer l’entraînement",
        "Skip task": "Passer la tâche",
        // the status line
        "Get ready …": "Préparez-vous…",
        "Practice trial ": "Essai d’entraînement ",
        " of 8": " sur 8",
        "Trial ": "Essai ",
        " of 96": " sur 96",
        // the practice feedback and the timeout note (the specification's words)
        "Correct": "Correct",
        "The dot was on the left.": "Le point était à gauche.",
        "The dot was on the right.": "Le point était à droite.",
        "No answer recorded": "Aucune réponse enregistrée",
        // the screens
        "The practice is over. 96 trials follow in two blocks with a short break after 48, now without feedback.": "Fin de l’entraînement. Viennent ensuite 96 essais en deux blocs, avec une courte pause après 48. Désormais, vous ne voyez plus si votre réponse est correcte.",
        "Start 96 trials": "Commencer les 96 essais",
        "Short break. Continue when you are ready.": "Courte pause. Continuez quand vous voulez.",
        "Continue": "Continuer",
        // the end control at the break and on the pause screens (drafted)
        "End the task here": "Arrêter la tâche ici",
        "End the task here? Your answers so far are saved, but this round then gives no difference value.": "Arrêter la tâche ici ? Vos réponses sont enregistrées, mais cette passation ne donnera pas de valeur de différence.",
        "Continue the task": "Continuer la tâche",
        "End the task": "Arrêter la tâche",
        // the stage could not be shown whole before a part (drafted)
        "Make sure the grey field with both answer areas is fully visible, then continue.": "Vérifiez que la zone grise et ses deux zones de réponse sont entièrement visibles, puis continuez.",
        // the platform's pause texts
        "The task paused because the window size, the zoom or the orientation changed during a trial. This trial is not counted. Keep the device still and continue when you are ready.": "La tâche a été mise en pause, car la taille de la fenêtre, le zoom ou l’orientation a changé pendant un essai. Cet essai ne compte pas. Gardez l’appareil immobile et continuez quand vous voulez.",
        "The task paused because the page was in the background. This trial is not counted. Continue when you are ready.": "La tâche a été mise en pause, car la page était en arrière-plan. Cet essai ne compte pas. Continuez quand vous voulez.",
        "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.": "La tâche a été mise en pause, car la taille de la fenêtre, le zoom ou l’orientation a changé. Gardez l’appareil immobile et continuez quand vous voulez.",
        "The task paused because the page was in the background. Continue when you are ready.": "La tâche a été mise en pause, car la page était en arrière-plan. Continuez quand vous voulez.",
        "Done. Thank you.": "Terminé, merci."
    }),
    summary: section({
        "Emotional dot probe: a methods demonstration": "Dot-probe émotionnel : une démonstration de méthode",
        "You skipped the task.": "Vous n’avez pas fait cette tâche.",
        "Your participation is counted.": "Votre participation est comptée.",
        "You ended the task early. This round gives no difference value.": "Vous avez arrêté la tâche avant la fin. Cette passation ne donne pas de valeur de différence.",
        "Your difference in this round:": "Votre différence dans cette passation :",
        "(dot at the neutral word minus dot at the emotional word). It describes this single round only and says nothing about personal anxiety.": "(point à la place du mot neutre moins point à la place du mot émotionnel). Elle ne décrit que cette passation et ne dit rien de votre anxiété personnelle.",
        // the specification's empty texts, verbatim
        "For the comparison, at least 16 valid correct answers are missing in one of the four combinations.": "Il manque des bonnes réponses valides pour la comparaison : il en faut au moins 16 dans chacune des quatre combinaisons.",
        "For both block values, at least 8 valid correct answers per combination and block are needed.": "Pour les deux valeurs par bloc, il faut au moins 8 bonnes réponses valides par combinaison et par bloc.",
        // congruent and incongruent, explained only after the run
        "One word of each pair was emotional (negative), the other neutral. Congruent: the dot appeared where the emotional word had been. Incongruent: it appeared where the neutral word had been. Both kinds were equally frequent. A positive difference means that dots at the emotional word were answered faster in this round; zero and negative values are just as valid.": "Dans chaque paire, un mot était émotionnel (négatif) et l’autre neutre. Congruent : le point apparaissait à la place du mot émotionnel. Incongruent : il apparaissait à la place du mot neutre. Les deux types d’essais étaient aussi fréquents l’un que l’autre. Une différence positive signifie que, dans cette passation, vous avez répondu plus vite aux points apparus à la place du mot émotionnel ; une valeur nulle ou négative est tout aussi valable.",
        "Difference": "Différence",
        "incongruent minus congruent": "incongruent moins congruent",
        "Block 1": "Bloc 1",
        "Block 2": "Bloc 2",
        "Block 1 (ms)": "Bloc 1 (ms)",
        "Block 2 (ms)": "Bloc 2 (ms)",
        "difference in block 1": "différence dans le bloc 1",
        "difference in block 2": "différence dans le bloc 2",
        "Correct answers": "Bonnes réponses",
        "of": "sur",
        "Your median response time per combination (correct answers of 150 to 1500 ms), with the valid answers out of the trials shown and the medians of both blocks. Congruent is the mean of the first two rows, incongruent the mean of the last two.": "Votre temps de réponse médian par combinaison (bonnes réponses entre 150 et 1500 ms), avec le nombre de réponses valides sur les essais présentés et les médianes des deux blocs. « Congruent » est la moyenne des deux premières lignes, « incongruent » celle des deux dernières.",
        "Combination": "Combinaison",
        "Median": "Médiane",
        "Valid": "Valides",
        "Emotional left, dot left": "Émotionnel à gauche, point à gauche",
        "Emotional right, dot right": "Émotionnel à droite, point à droite",
        "Emotional left, dot right": "Émotionnel à gauche, point à droite",
        "Emotional right, dot left": "Émotionnel à droite, point à gauche",
        "congruent": "congruent",
        "incongruent": "incongruent",
        "Correct answers when the dot was at the emotional word:": "Bonnes réponses quand le point était à la place du mot émotionnel :",
        ", at the neutral word:": ", à la place du mot neutre :",
        ". Errors:": ". Erreurs :",
        ", no answer within 1.5 seconds:": ", sans réponse en 1,5 seconde :",
        ", too early (under 150 ms):": ", trop tôt (moins de 150 ms) :",
        ", technically disturbed:": ", problème technique :"
    })
} satisfies TaskRuntimeCopyEntry
