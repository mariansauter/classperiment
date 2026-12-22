import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences in its du-form (the intro, the
// screens, the progress lines, the feedback and question line, the
// fields, the pause texts, the end dialogs, the result tiles, the table
// and the sentences); the stimuli are arrows and line patterns drawn in
// code, without any text. Every German meaning has its own English
// text: Continue / Resume / Keep going / End task / End / Skip task /
// Skip today
export default {
    instructions: section({
        "Arrows and Patterns": "Flèches et motifs",
        // the specification's introduction, verbatim
        "In each trial a large arrow appears above or below the middle. Indicate as quickly and accurately as possible which way it points: F for left, J for right. On a phone, tap the left or the right field below the picture.": "À chaque essai, une grande flèche apparaît au-dessus ou en dessous du milieu. Indiquez le plus vite possible, en évitant les erreurs, dans quel sens elle pointe : F pour la gauche, J pour la droite. Sur un téléphone, appuyez sur la zone de gauche ou de droite sous l’image.",
        "Keep looking at the middle. Shortly before the large arrow, a small arrow flashes there each time, often followed by a pattern of lines. The small arrow does not tell you which way the large one points: respond only to the large arrow.": "Gardez les yeux sur le milieu. Juste avant la grande flèche, une petite flèche y apparaît brièvement à chaque fois, souvent suivie d’un motif de traits. La petite flèche n’indique pas le sens de la grande : répondez uniquement à la grande flèche.",
        "You start with 12 practice trials with feedback. Then come 168 trials in two blocks with a short break, and finally a short part with 24 trials about the small arrow. The whole task takes about 6 minutes.": "Vous commencez par 12 essais d’entraînement, où vous voyez si votre réponse est correcte. Viennent ensuite 168 essais en deux blocs, avec une courte pause, puis une courte partie de 24 essais sur la petite flèche. L’ensemble dure environ 6 minutes.",
        "12 practice trials, then 168 trials in 2 blocks and 24 trials about the small arrow": "12 essais d’entraînement, puis 168 essais en 2 blocs et 24 essais sur la petite flèche",
        // the preview's captions and the fields' words
        "small arrow": "petite flèche",
        "pattern": "motif",
        "large arrow (above or below)": "grande flèche (en haut ou en bas)",
        "left": "gauche",
        "right": "droite"
    }),
    runner: section({
        // the answer fields (the preview on the instructions page speaks like the runner)
        "small arrow": "petite flèche",
        "pattern": "motif",
        "large arrow (above or below)": "grande flèche (en haut ou en bas)",
        "left": "gauche",
        "right": "droite",
        // the fields' accessible names
        "Left (F)": "Gauche (F)",
        "Right (J)": "Droite (J)",
        // the question line of the identification part
        "Which way did the small arrow point?": "Où pointait la petite flèche ?",
        // the start screen
        "Place your device on a steady surface or hold it still. Do not set the brightness too low, and keep it unchanged during the task.": "Posez votre appareil sur une surface stable ou tenez-le immobile. Ne réglez pas la luminosité trop bas, et ne la modifiez pas pendant la tâche.",
        "Start practice": "Commencer l’entraînement",
        "Skip task": "Passer la tâche",
        // the display check (the wording of visual_masking, as the task's own entries)
        "The brief display could not be shown reliably just now. Close other active windows or try the task on another device.": "L’affichage bref n’a pas pu être présenté de façon fiable. Fermez les autres fenêtres ouvertes ou essayez la tâche sur un autre appareil.",
        "Turn off power-saving mode.": "Désactivez le mode économie d’énergie.",
        "Try again": "Réessayer",
        "Skip today": "Passer pour aujourd’hui",
        "The brief display ran irregularly just now. Close other windows, turn off power-saving mode and keep this page in front.": "L’affichage bref a été irrégulier. Fermez les autres fenêtres, désactivez le mode économie d’énergie et gardez cette page au premier plan.",
        "Continue when you are ready.": "Continuez quand vous voulez.",
        "Continue": "Continuer",
        // the practice end (the score in its own text node)
        "Practice is over: ": "Fin de l’entraînement. Bonnes réponses : ",
        " of 12 trials were correct. Now come 168 trials in two blocks with a short break. From now on, feedback only follows errors.": " sur 12. Viennent maintenant 168 essais en deux blocs, avec une courte pause. Désormais, seules les erreurs sont signalées.",
        "Start the main part": "Passer à la tâche",
        "Repeat practice": "Refaire l’entraînement",
        // the break and the screen before the identification part
        "Break. Block 1 of 2 is done. Keep responding only to the large arrow, as quickly and accurately as possible.": "Pause. Fin du bloc 1 sur 2. Continuez à répondre uniquement à la grande flèche, le plus vite possible, en évitant les erreurs.",
        "Almost done. Finally, 24 trials with a different task. The small arrow was there in every trial, even when the pattern came. Now watch the small arrow in the middle: after each trial we ask which way it pointed. If you did not see it, guess. You have up to 4 seconds for each answer; you do not need to be fast here. You do not need to respond to the large arrow.": "Vous avez presque terminé. Pour finir, 24 essais avec une autre consigne. La petite flèche était présente à chaque essai, même quand le motif apparaissait. Regardez maintenant la petite flèche au milieu : après chaque essai, on vous demande dans quel sens elle pointait. Si vous ne l’avez pas vue, devinez. Vous avez jusqu’à 4 secondes pour chaque réponse ; ici, inutile d’aller vite. Vous n’avez pas besoin de répondre à la grande flèche.",
        "Start the identification part": "Passer à l’identification",
        "Done – thank you!": "Terminé, merci !",
        // the progress line (the numbers in their own text nodes)
        "Get ready …": "Préparez-vous…",
        "Practice · trial ": "Entraînement · essai ",
        " of 12": " sur 12",
        "Identification · trial ": "Identification · essai ",
        " of 24": " sur 24",
        "Block ": "Bloc ",
        " of 2 · trial ": " sur 2 · essai ",
        " of 84": " sur 84",
        // the feedback line
        "Correct": "Correct",
        "Wrong direction": "Mauvais sens",
        "Too early": "Trop tôt",
        "Too slow": "Trop tard",
        "No answer recorded": "Aucune réponse enregistrée",
        // the pause page and the zoom sentence (visual_masking's wording, as the task's own entries)
        "The task is paused.": "La tâche est en pause.",
        "The last trial does not count.": "Le dernier essai ne compte pas.",
        "To continue, set the zoom back to how it was when this block began.": "Pour continuer, remettez le zoom comme au début de ce bloc.",
        "Resume": "Reprendre",
        // "End task" and its two dialogs, verbatim
        "End task": "Arrêter la tâche",
        "End the task? Your answers so far will then not count towards the class result.": "Arrêter la tâche ? Vos réponses ne seront alors pas comptées dans le résultat du groupe.",
        "End the identification part? Your answers from the main part stay saved.": "Arrêter la partie d’identification ? Vos réponses à la tâche proprement dite restent enregistrées.",
        "Keep going": "Continuer",
        "End": "Arrêter",
        "The question about ending appears after this trial.": "La demande de confirmation s’affichera après cet essai."
    }),
    summary: section({
        "Response priming with arrows: visible and masked primes": "Amorçage de la réponse avec des flèches : amorces visibles et masquées",
        "The display showed fewer than 50 frames per second, so the brief arrows could not be shown reliably.": "L’écran a affiché moins de 50 images par seconde : les flèches brèves n’ont donc pas pu être présentées de façon fiable.",
        "You skipped the task.": "Vous n’avez pas fait cette tâche.",
        "Your participation is counted.": "Votre participation est comptée.",
        "You ended the task early. This round gives no priming effect.": "Vous avez arrêté la tâche avant la fin. Cette passation ne donne pas d’effet d’amorçage.",
        "It does not count towards the class result.": "Elle ne compte pas dans le résultat du groupe.",
        // the tiles, verbatim; a missing value is the platform's dash
        "No pattern": "Sans motif",
        "Pattern with the large arrow": "Motif avec la grande flèche",
        "Pattern before the large arrow": "Motif avant la grande flèche",
        "opposite minus same direction": "sens opposé moins même sens",
        "Small arrow identified – with pattern": "Petite flèche identifiée (avec motif)",
        "Small arrow identified – without pattern": "Petite flèche identifiée (sans motif)",
        "Large arrow correct": "Réussite grande flèche",
        " of ": " sur ",
        // the table
        "Your response times (median, ms)": "Vos temps de réponse (médiane, ms)",
        "Condition": "Condition",
        "same direction": "même sens",
        "opposite direction": "sens opposé",
        "difference": "écart",
        "no pattern": "sans motif",
        "pattern with the large arrow": "motif avec la grande flèche",
        "pattern before the large arrow": "motif avant la grande flèche",
        // the result sentences, verbatim (the numbers in their own text nodes)
        "Your values need more valid trials: with the pattern, each of the two pattern conditions needs at least 22 of 36 correct answers within 1.5 s, for the same direction and for the opposite direction each.": "Pour vos valeurs, il manque des essais valides : dans chacune des deux conditions avec motif, il faut au moins 22 bonnes réponses sur 36 en moins de 1,5 s, pour le même sens comme pour le sens opposé.",
        "When the pattern came together with the large arrow, your median answer was ": "Quand le motif arrivait en même temps que la grande flèche, vous avez répondu, en médiane, ",
        " ms slower when the small arrow pointed the other way than when it pointed the same way.": " ms plus lentement quand la petite flèche pointait dans le sens opposé que quand elle pointait dans le même sens.",
        " ms faster when the small arrow pointed the other way than when it pointed the same way.": " ms plus vite quand la petite flèche pointait dans le sens opposé que quand elle pointait dans le même sens.",
        "When the pattern came together with the large arrow, your median answer was just as fast whether the small arrow pointed the same way or the other way.": "Quand le motif arrivait en même temps que la grande flèche, vous avez répondu, en médiane, aussi vite dans les deux cas, que la petite flèche pointe dans le même sens ou dans le sens opposé.",
        "Your value without the pattern needs more valid trials (at least 6 of 12 for each direction).": "Pour la valeur sans motif, il manque des essais valides (au moins 6 sur 12 dans chaque sens).",
        "You identified the small arrow with the pattern correctly in ": "Avec le motif, vous avez identifié correctement la petite flèche dans ",
        " trials (": " essais (",
        " %). Pure guessing gives half on average. Fewer hits do not show that you did not see the small arrow – ": " %). En répondant au hasard, on obtient en moyenne la moitié. Un score plus faible ne prouve pas que vous n’avez pas vu la petite flèche : ",
        " trials are too few for that.": " essais ne suffisent pas pour le dire.",
        "This was a repeat on this device: your values are shown here, but only the first round counts towards the class result.": "C’était une répétition sur cet appareil : vos valeurs s’affichent ici, mais seule la première passation compte dans le résultat du groupe.",
        "You ended the part about the small arrow; there are no values for it.": "Vous avez arrêté la partie sur la petite flèche ; il n’y a pas de valeurs pour cette partie."
    })
} satisfies TaskRuntimeCopyEntry
