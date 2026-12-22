import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences in its du-form (the intro, the
// screens, the progress lines, the feedback, the pause page, the
// visibility notice, the end dialog, the result tiles and sentences); the
// stimuli are two shapes drawn in code, without any text
export default {
    instructions: section({
        "Square or Diamond?": "Carré ou losange ?",
        // the specification's introduction, verbatim
        "A shape keeps appearing in the middle: a square or a diamond (a square standing on its tip). Indicate as quickly and accurately as you can which shape you see: F for the square, J for the diamond – keep one index finger on F and one on J, and do not answer with the mouse or touchpad. On a phone or tablet, tap the left or the right field below the picture; keep one finger ready over each field (on a phone, both thumbs). The shape stays until you answer, at most 1.5 seconds; the first press counts.": "À chaque essai, une forme apparaît au milieu : un carré ou un losange (un carré posé sur une pointe). Indiquez le plus vite possible, en évitant les erreurs, quelle forme vous voyez : F pour le carré, J pour le losange. Gardez un index sur F et l’autre sur J, et ne répondez pas avec la souris ou le pavé tactile. Sur un téléphone ou une tablette, appuyez sur la zone de gauche ou de droite sous l’image ; gardez un doigt prêt au-dessus de chaque zone (sur un téléphone, les deux pouces). La forme reste affichée jusqu’à votre réponse, 1,5 seconde au maximum ; seul le premier appui compte.",
        "You start with 8 practice trials with feedback. Then come two parts of 84 trials each with a short break in between. The whole task takes about 4 minutes.": "Vous commencez par 8 essais d’entraînement, où vous voyez si votre réponse est correcte. Viennent ensuite deux parties de 84 essais chacune, avec une courte pause entre les deux. L’ensemble dure environ 4 minutes.",
        "8 practice trials, then 2 parts of 84 trials each": "8 essais d’entraînement, puis 2 parties de 84 essais chacune"
    }),
    runner: section({
        // the preview on the instructions page (it speaks like the runner)
        "Square: key F or left field": "Carré : touche F ou zone de gauche",
        "Diamond: key J or right field": "Losange : touche J ou zone de droite",
        // the answer fields
        "Square": "Carré",
        "Diamond": "Losange",
        // the progress line
        "Get ready …": "Préparez-vous…",
        "Practice · trial ": "Entraînement · essai ",
        " of 8": " sur 8",
        "Part ": "Partie ",
        " of 2 · trial ": " sur 2 · essai ",
        " of 84": " sur 84",
        // the start screen: the specification's introduction, verbatim
        "A shape keeps appearing in the middle: a square or a diamond (a square standing on its tip). Indicate as quickly and accurately as you can which shape you see: F for the square, J for the diamond – keep one index finger on F and one on J, and do not answer with the mouse or touchpad. On a phone or tablet, tap the left or the right field below the picture; keep one finger ready over each field (on a phone, both thumbs). The shape stays until you answer, at most 1.5 seconds; the first press counts.": "À chaque essai, une forme apparaît au milieu : un carré ou un losange (un carré posé sur une pointe). Indiquez le plus vite possible, en évitant les erreurs, quelle forme vous voyez : F pour le carré, J pour le losange. Gardez un index sur F et l’autre sur J, et ne répondez pas avec la souris ou le pavé tactile. Sur un téléphone ou une tablette, appuyez sur la zone de gauche ou de droite sous l’image ; gardez un doigt prêt au-dessus de chaque zone (sur un téléphone, les deux pouces). La forme reste affichée jusqu’à votre réponse, 1,5 seconde au maximum ; seul le premier appui compte.",
        "You start with 8 practice trials with feedback. Then come two parts of 84 trials each with a short break in between. The whole task takes about 4 minutes.": "Vous commencez par 8 essais d’entraînement, où vous voyez si votre réponse est correcte. Viennent ensuite deux parties de 84 essais chacune, avec une courte pause entre les deux. L’ensemble dure environ 4 minutes.",
        "Start practice": "Commencer l’entraînement",
        "Skip task": "Passer la tâche",
        // the practice end (the score in its own text node) and its input hint
        "Practice is over: ": "Fin de l’entraînement. Bonnes réponses : ",
        " of 8 trials were correct. Part 1 starts now with 84 trials. From now on, feedback only appears when you press the wrong key or answer too early or too slowly.": " sur 8. La partie 1 commence maintenant, avec 84 essais. Désormais, un message ne s’affiche que si vous appuyez sur la mauvaise touche ou si vous répondez trop tôt ou trop tard.",
        "Please do not answer with a mouse, touchpad or pen in the main part: on a laptop use F and J (one index finger on each), on a phone or tablet keep one finger over each field.": "Dans la tâche proprement dite, ne répondez pas avec une souris, un pavé tactile ou un stylet : sur un ordinateur, utilisez F et J (un index sur chaque touche) ; sur un téléphone ou une tablette, gardez un doigt au-dessus de chaque zone.",
        "Start part 1": "Commencer la partie 1",
        "Repeat practice": "Refaire l’entraînement",
        // the break between the parts
        "Break. Part 1 of 2 is done. Continue when you are ready.": "Pause. Fin de la partie 1 sur 2. Continuez quand vous voulez.",
        "Start part 2": "Commencer la partie 2",
        "Done – thank you!": "Terminé, merci !",
        // the feedback (practice: every outcome; main part: a wrong key, too early, too slow)
        "Correct": "Correct",
        "Wrong key – that was the square (F)": "Mauvaise touche : c’était le carré (F)",
        "Wrong key – that was the diamond (J)": "Mauvaise touche : c’était le losange (J)",
        "Wrong key": "Mauvaise touche",
        "Too slow": "Trop tard",
        "Too early": "Trop tôt",
        // the pause page and the visibility notice, verbatim
        "The task is paused.": "La tâche est en pause.",
        "The last trial does not count.": "Le dernier essai ne compte pas.",
        "Resume": "Reprendre",
        "Make sure the grey field with both answer fields is fully visible, then continue.": "Vérifiez que la surface grise et les deux zones de réponse sont entièrement visibles, puis continuez.",
        "Continue": "Continuer",
        // "End task" and its dialog, verbatim
        "End task": "Arrêter la tâche",
        "End the task? Your answers so far will then not count towards the class result.": "Arrêter la tâche ? Vos réponses ne seront alors pas comptées dans le résultat du groupe.",
        "Keep going": "Continuer",
        "End": "Arrêter",
        "The question about ending appears after this trial.": "La demande de confirmation s’affichera après cet essai."
    }),
    summary: section({
        "Oddball task: rare and frequent shapes": "Tâche oddball : formes rares et fréquentes",
        "You skipped the task.": "Vous n’avez pas fait cette tâche.",
        "Your participation is counted.": "Votre participation est comptée.",
        "You ended the task early. This round gives no difference value.": "Vous avez arrêté la tâche avant la fin. Cette passation ne donne pas d’écart.",
        "It does not count towards the class result.": "Elle ne compte pas dans le résultat du groupe.",
        // the tiles, verbatim; a missing value is a dash read as "missing"
        "Frequent shape": "Forme fréquente",
        "Rare shape": "Forme rare",
        "Your difference": "Votre écart",
        "Right after a change of shape": "Juste après un changement de forme",
        "varies a lot: fewer trials": "très variable : moins d’essais",
        "Wrong key: frequent / rare": "Erreurs : fréquente / rare",
        "Too slow / too early": "Trop tard / trop tôt",
        "missing": "manquant",
        // the result sentences, verbatim (the number in its own text node)
        "Your difference needs more valid answers: in both parts at least 10 correct answers to the rare and 40 to the frequent shape, each between 150 ms and 1.5 s.": "Pour calculer votre écart, il manque des réponses valides : il faut, dans chaque partie, au moins 10 bonnes réponses à la forme rare et 40 à la forme fréquente, chacune entre 150 ms et 1,5 s.",
        "Averaged over both parts, you answered the same shape ": "En moyenne sur les deux parties, vous avez répondu à une même forme ",
        " ms more slowly when it was rare than when it was frequent.": " ms plus lentement quand elle était rare que quand elle était fréquente.",
        " ms faster when it was rare than when it was frequent.": " ms plus vite quand elle était rare que quand elle était fréquente.",
        "You answered the same shape just as fast whether it was rare or frequent.": "Vous avez répondu à une même forme aussi vite, qu’elle soit rare ou fréquente.",
        // the input sentence of a run answered with a mouse, touchpad or pen
        "More than one in ten of your answers came from a mouse, touchpad or pen. Then every change of shape costs a movement to the other field, and the rare shape almost always follows the other shape – so your difference also contains this movement time.": "Plus d’une de vos réponses sur dix a été donnée avec la souris, le pavé tactile ou un stylet. Dans ce cas, chaque changement de forme demande un déplacement vers l’autre zone, et la forme rare suit presque toujours l’autre forme : votre écart contient donc aussi ce temps de déplacement.",
        "That is why it does not count towards the class result.": "C’est pourquoi cet écart ne compte pas dans le résultat du groupe.",
        // the resolution: which shape was rare in which part
        "In part 1 the square was rare, in part 2 the diamond.": "Dans la partie 1, le carré était rare ; dans la partie 2, c’était le losange.",
        "In part 1 the diamond was rare, in part 2 the square.": "Dans la partie 1, le losange était rare ; dans la partie 2, c’était le carré.",
        "This was a repeat on this device: your values are shown here, but only the first round counts towards the class result.": "C’était une répétition sur cet appareil : vos valeurs s’affichent ici, mais seule la première passation compte dans le résultat du groupe."
    })
} satisfies TaskRuntimeCopyEntry
