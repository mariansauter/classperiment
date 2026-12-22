import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the introduction, the rule
// sentences A and B, the field labels "Heranholen" / "Wegbewegen", the
// practice feedback, the progress "Abschnitt x von 2", the personal
// text and the closing line) in its lower-case du-form; the other
// screens are drafted (listed in the CHANGELOG for review) and follow
// the AMP and the IAT.
export default {
    instructions: section({
        "Moving words": "Déplacer des mots",
        // the specification's introduction (its last sentence stands on the start screen in a session)
        "You will see positive and negative words. Depending on the section, you are to bring certain words closer and move others away. Bringing a word closer makes it larger; moving it away makes it smaller. Use the keys or answer fields shown, as quickly and accurately as possible. The keys and fields keep their meaning; the rule for positive and negative words changes after the first section. Before each section you practise.": "Vous allez voir des mots positifs et des mots négatifs. Selon la partie, vous devez rapprocher certains mots et en éloigner d’autres. Rapprocher un mot l’agrandit ; l’éloigner le rapetisse. Utilisez les touches ou les zones de réponse indiquées, le plus vite possible, en évitant les erreurs. Les touches et les zones gardent leur sens ; la règle pour les mots positifs et négatifs change après la première partie. Avant chaque partie, vous vous entraînez.",
        "The two answer fields lie under the frame, one above the other: the upper one moves a word away, the lower one brings it closer. On a keyboard, use O (away) and M (closer) with your right hand, or E and C with your left. Please use one kind of input throughout: the keys, the mouse or touchpad, your finger or a pen.": "Les deux zones de réponse se trouvent sous le cadre, l’une au-dessus de l’autre : celle du haut éloigne le mot, celle du bas le rapproche. Au clavier, utilisez O (éloigner) et M (rapprocher) de la main droite, ou E et C de la main gauche. Utilisez un seul mode de réponse du début à la fin : les touches, la souris ou le pavé tactile, votre doigt ou un stylet.",
        "2 × 8 practice words and 2 sections of 64 words": "2 × 8 mots d’entraînement et 2 parties de 64 mots",
        // the example on the instructions page
        "Bring closer": "Rapprocher",
        "Move away": "Éloigner"
    }),
    runner: section({
        // the example on the instructions page and the two movement fields
        "Bring closer": "Rapprocher",
        "Move away": "Éloigner",
        // the specification's rule sentences
        "Bring positive words closer; move negative words away.": "Rapprochez les mots positifs ; éloignez les mots négatifs.",
        "Move positive words away; bring negative words closer.": "Éloignez les mots positifs ; rapprochez les mots négatifs.",
        "Upper field, key O or E: move away. Lower field, key M or C: bring closer.": "Zone du haut, touche O ou E : éloigner. Zone du bas, touche M ou C : rapprocher.",
        "Upper field: move away. Lower field: bring closer.": "Zone du haut : éloigner. Zone du bas : rapprocher.",
        // the start screen
        "The explanation and the results follow after the joint release.": "L’explication et les résultats suivront, une fois débloqués pour tout le groupe.",
        "Section 1 of 2 follows this rule:": "La partie 1 sur 2 suit cette règle :",
        "Please use one kind of input throughout: the keys, the mouse or touchpad, your finger or a pen.": "Utilisez un seul mode de réponse du début à la fin : les touches, la souris ou le pavé tactile, votre doigt ou un stylet.",
        "First you practise with 8 words, then section 1 follows with 64 words.": "Vous commencez par un entraînement de 8 mots, puis vient la partie 1, avec 64 mots.",
        "The rule, the frame and both fields must be fully visible. Scroll or enlarge the window, then try again.": "La règle, le cadre et les deux zones doivent être entièrement visibles. Faites défiler la page ou agrandissez la fenêtre, puis réessayez.",
        "Start practice": "Commencer l’entraînement",
        // the progress line (the specification's "Abschnitt x von 2")
        "Get ready …": "Préparez-vous…",
        "Practice": "Entraînement",
        "Trial ": "Essai ",
        " of 8": " sur 8",
        "Section ": "Partie ",
        " of 2": " sur 2",
        " of 128": " sur 128",
        // the specification's practice feedback
        "Correct": "Correct",
        "Other movement": "Autre mouvement",
        "Please answer faster": "Répondez plus vite",
        // the practice screens
        "Fewer than 6 of the 8 answers were correct and in time. Please read the rule again: the practice is repeated once in a new order.": "Moins de 6 réponses sur 8 étaient correctes et données à temps. Relisez la règle : l’entraînement est repris une fois, dans un ordre différent.",
        "Repeat practice": "Refaire l’entraînement",
        "Again fewer than 6 of the 8 answers were correct and in time, so the task ends here without a valid main comparison.": "Cette fois encore, moins de 6 réponses sur 8 étaient correctes et données à temps. La tâche s’arrête donc ici, sans comparaison principale valable.",
        "Your participation is counted.": "Votre participation est comptée.",
        "Continue": "Continuer",
        "The practice is over. Section 1 of 2 follows with 64 words; from now on there is no feedback.": "Fin de l’entraînement. Vient ensuite la partie 1 sur 2, avec 64 mots ; désormais, vous ne voyez plus si votre réponse est correcte.",
        "The practice is over. Section 2 of 2 follows with 64 words; from now on there is no feedback.": "Fin de l’entraînement. Vient ensuite la partie 2 sur 2, avec 64 mots ; désormais, vous ne voyez plus si votre réponse est correcte.",
        "Start section 1 of 2": "Commencer la partie 1 sur 2",
        "Start section 2 of 2": "Commencer la partie 2 sur 2",
        // the voluntary pause and the rule change, confirmed before the second practice
        "Section 1 of 2 is done. Take a short break if you like and continue when you are ready.": "Fin de la partie 1 sur 2. Faites une courte pause si vous le souhaitez, puis continuez quand vous voulez.",
        "New rule for section 2:": "Nouvelle règle pour la partie 2 :",
        "The movement fields keep their meaning; the word rule changes.": "Les zones de mouvement gardent leur sens ; la règle des mots change.",
        "First you practise the new rule with 8 words.": "Vous commencez par vous entraîner à la nouvelle règle avec 8 mots.",
        "New rule read – start practice": "Règle lue, commencer l’entraînement",
        // the pauses after an interruption or another input
        "You answered with another kind of input than before. Please use one kind of input from now on. Continue when you are ready.": "Vous avez changé de mode de réponse. À partir de maintenant, gardez un seul mode de réponse. Continuez quand vous voulez.",
        "You answered with another kind of input than before. This trial is not counted. Please use one kind of input from now on. Continue when you are ready.": "Vous avez changé de mode de réponse. Cet essai ne compte pas. À partir de maintenant, gardez un seul mode de réponse. Continuez quand vous voulez.",
        // which input before and which now (the four input classes; a touchpad reports as a mouse)
        "Before:": "Avant :",
        ". Now:": ". Maintenant :",
        "the keys": "les touches",
        "the mouse or touchpad": "la souris ou le pavé tactile",
        "your finger": "votre doigt",
        "a pen": "un stylet",
        "The task paused because the window size, the zoom or the orientation changed during a word. This practice trial counts as not correct. Continue when you are ready.": "La tâche a été mise en pause, car la taille de la fenêtre, le zoom ou l’orientation a changé pendant un mot. Cet essai d’entraînement compte comme une erreur. Continuez quand vous voulez.",
        "The task paused because the window size, the zoom or the orientation changed during a word. This trial is not counted. Continue when you are ready.": "La tâche a été mise en pause, car la taille de la fenêtre, le zoom ou l’orientation a changé pendant un mot. Cet essai ne compte pas. Continuez quand vous voulez.",
        "The task paused because the window size, the zoom or the orientation changed. Continue when you are ready.": "La tâche a été mise en pause, car la taille de la fenêtre, le zoom ou l’orientation a changé. Continuez quand vous voulez.",
        "The task paused because the page was in the background or not in focus during a word. This practice trial counts as not correct. Continue when you are ready.": "La tâche a été mise en pause, car pendant un mot, la page était en arrière-plan ou la fenêtre n’était plus active. Cet essai d’entraînement compte comme une erreur. Continuez quand vous voulez.",
        "The task paused because the page was in the background or not in focus during a word. This trial is not counted. Continue when you are ready.": "La tâche a été mise en pause, car pendant un mot, la page était en arrière-plan ou la fenêtre n’était plus active. Cet essai ne compte pas. Continuez quand vous voulez.",
        "The task paused because the page was in the background or not in focus. Continue when you are ready.": "La tâche a été mise en pause, car la page était en arrière-plan ou la fenêtre n’était plus active. Continuez quand vous voulez.",
        // the specification's closing line before the reveal
        "You are done. Please wait for the joint evaluation.": "Vous avez terminé. Attendez l’analyse des résultats en commun.",
        "Done. Thank you.": "Terminé, merci !"
    }),
    summary: section({
        "Approach–avoidance: word zoom adaptation": "Approche-évitement : adaptation de la tâche de zoom avec des mots",
        "This run repeats an earlier start on this device. It is counted apart and is not part of the class results.": "La tâche avait déjà été commencée sur cet appareil. Cette passation est comptée à part et n’entre pas dans les résultats du groupe.",
        "In both practice attempts before section 1, fewer than 6 of 8 answers were correct and in time, so the main comparison did not take place.": "Lors des deux tentatives d’entraînement avant la partie 1, moins de 6 réponses sur 8 étaient correctes et données à temps : la comparaison principale n’a donc pas eu lieu.",
        "In both practice attempts before section 2, fewer than 6 of 8 answers were correct and in time, so the main comparison did not take place.": "Lors des deux tentatives d’entraînement avant la partie 2, moins de 6 réponses sur 8 étaient correctes et données à temps : la comparaison principale n’a donc pas eu lieu.",
        "Your participation is counted.": "Votre participation est comptée.",
        // the specification's personal text
        "Your observed mapping difference is ": "L’écart de compatibilité observé chez vous est de ",
        "This value describes the run with these words, rules and your input device. It is not a diagnosis of your approach or avoidance tendency.": "Cette valeur décrit cette passation, avec ces mots, ces règles et votre mode de réponse. Ce n’est pas un diagnostic de votre tendance à l’approche ou à l’évitement.",
        "Not all 128 main trials were completed, so no comparison value is calculated for your run.": "Les 128 essais principaux n’ont pas tous été faits : aucune valeur de comparaison n’est donc calculée pour votre passation.",
        "In at least one of the four conditions there are fewer than 16 usable answers, so no comparison value is calculated for your run.": "Dans au moins une des quatre conditions, il y a moins de 16 réponses exploitables : aucune valeur de comparaison n’est donc calculée pour votre passation.",
        // the tiles: "passend" / "unpassend" appear only here, after the reveal
        "Difference I − C": "Différence I − C",
        "non-matching minus matching rule": "règle incompatible moins règle compatible",
        "Matching rule (C)": "Règle compatible (C)",
        "positive closer, negative away": "positifs rapprochés, négatifs éloignés",
        "Non-matching rule (I)": "Règle incompatible (I)",
        "positive away, negative closer": "positifs éloignés, négatifs rapprochés",
        "Main trials": "Essais principaux",
        "of 128": "sur 128",
        // the table of the four conditions
        "Your four conditions: median of the usable times, correct first answers and the trials per reason": "Vos quatre conditions : médiane des temps exploitables, premières réponses correctes et nombre d’essais par motif",
        "Condition": "Condition",
        "Median": "Médiane",
        "Correct": "Bonnes réponses",
        "Usable": "Exploitables",
        "Other movement": "Autre mouvement",
        "Over 2000 ms": "Plus de 2000 ms",
        "Under 200 ms": "Moins de 200 ms",
        "Technical": "Technique",
        "Positive · bring closer": "Positif · rapprocher",
        "Positive · move away": "Positif · éloigner",
        "Negative · bring closer": "Négatif · rapprocher",
        "Negative · move away": "Négatif · éloigner",
        "Usable: correct first answers from 200 to 2000 ms in technically valid trials; at least 16 per condition are needed.": "Exploitables : premières réponses correctes entre 200 et 2000 ms dans les essais techniquement valides ; il en faut au moins 16 par condition.",
        "Correct: correct first answers of the technically valid trials, whatever their time.": "Bonnes réponses : premières réponses correctes dans les essais techniquement valides, quel que soit leur temps.",
        "Presses during the cross (ignored):": "Appuis pendant la croix (non comptés) :",
        "Input:": "Mode de réponse :",
        "keys": "touches",
        "touch": "tactile",
        "mouse": "souris",
        "pen": "stylet",
        "mixed": "mixte",
        "none": "aucun"
    })
} satisfies TaskRuntimeCopyEntry
