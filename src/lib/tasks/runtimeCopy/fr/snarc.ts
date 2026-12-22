import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences in its du-form (the intro, the
// screens, the assignment lines, the feedback, the pause page, the end
// dialog, the result tiles and sentences); the stimuli are the digits
// 1-9 without 5, which equal no key here (tests/snarc.test.ts)
export default {
    instructions: section({
        "Even or Odd?": "Pair ou impair ?",
        // the specification's introduction, verbatim
        "In each trial a digit appears in the middle. Decide as quickly and as accurately as possible whether it is even or odd.": "À chaque essai, un chiffre apparaît au milieu de l’écran. Indiquez le plus vite possible, en évitant les erreurs, s’il est pair ou impair.",
        "One of the two answers belongs to the left side, the other to the right. The task has two parts; after the first part the assignment switches. Before each part you see the assignment and practise 8 trials with feedback.": "L’une des deux réponses correspond au côté gauche, l’autre au côté droit. La tâche comporte deux parties ; après la première, la répartition s’inverse. Avant chaque partie, la répartition s’affiche et vous faites 8 essais d’entraînement : après chaque réponse, vous voyez si elle est correcte.",
        "On a laptop: left index finger on F, right index finger on J – please do not use the mouse. On a phone: hold it upright with both hands and tap the left field with your left thumb and the right field with your right thumb.": "Sur un ordinateur : index gauche sur F, index droit sur J, sans utiliser la souris. Sur un téléphone : tenez-le à la verticale, à deux mains, et appuyez sur la zone de gauche avec le pouce gauche, sur la zone de droite avec le pouce droit.",
        "There are 160 trials in all. The whole task takes about 5 minutes.": "Il y a 160 essais en tout. L’ensemble dure environ 5 minutes."
    }),
    runner: section({
        // the preview on the instructions page (it speaks like the runner)
        "left (F)": "gauche (F)",
        "right (J)": "droite (J)",
        "Which side is even and which is odd is shown before each part.": "Le côté pair et le côté impair sont indiqués avant chaque partie.",
        // the progress line
        "Get ready …": "Préparez-vous…",
        "Practice · trial ": "Entraînement · essai ",
        " of 8": " sur 8",
        "Part ": "Partie ",
        " of 2 · trial ": " sur 2 · essai ",
        " of 80": " sur 80",
        // the answer fields (lower case on purpose: not the noun „Gerade“)
        "even": "pair",
        "odd": "impair",
        // the assignment, always left first, in the device's wording
        "Left side – key F: even · Right side – key J: odd": "Côté gauche (touche F) : pair · Côté droit (touche J) : impair",
        "Left side – key F: odd · Right side – key J: even": "Côté gauche (touche F) : impair · Côté droit (touche J) : pair",
        "Left field – left thumb: even · Right field – right thumb: odd": "Zone de gauche (pouce gauche) : pair · Zone de droite (pouce droit) : impair",
        "Left field – left thumb: odd · Right field – right thumb: even": "Zone de gauche (pouce gauche) : impair · Zone de droite (pouce droit) : pair",
        // the screens, verbatim
        "Part 1 of 2": "Partie 1 sur 2",
        "Answer as quickly and as accurately as possible. You first practise 8 trials with feedback.": "Répondez le plus vite possible, en évitant les erreurs. Vous commencez par 8 essais d’entraînement, où vous voyez si votre réponse est correcte.",
        "Start practice": "Commencer l’entraînement",
        "Skip task": "Passer la tâche",
        "Practice is over: ": "Fin de l’entraînement. Bonnes réponses : ",
        " of 8 correct. Part ": " sur 8. Début de la partie ",
        " of 2 starts now: 80 trials with this assignment. From now on, feedback only follows errors.": " sur 2 : 80 essais avec cette répartition. Désormais, seules les erreurs sont signalées.",
        "Please answer with the keys F and J, not with the mouse.": "Répondez avec les touches F et J, pas avec la souris.",
        "Start part 1": "Commencer la partie 1",
        "Start part 2": "Commencer la partie 2",
        "Repeat practice": "Refaire l’entraînement",
        "Part 1 is done – take a short break. Now the assignment switches:": "Fin de la partie 1 : faites une courte pause. La répartition s’inverse maintenant :",
        "You first practise 8 trials with feedback again.": "Vous refaites d’abord 8 essais d’entraînement, où vous voyez si votre réponse est correcte.",
        "Done – thank you!": "Terminé, merci !",
        // the feedback: the practice words (PracticeFeedback) and the main part's lines
        "Correct": "Correct",
        "Wrong": "Erreur",
        "Too slow": "Trop tard",
        "Too early": "Trop tôt",
        "Left: even · Right: odd": "Gauche : pair · Droite : impair",
        "Left: odd · Right: even": "Gauche : impair · Droite : pair",
        "Too early – wait until the digit appears.": "Trop tôt : attendez que le chiffre apparaisse.",
        // the pause page, verbatim
        "The task is paused.": "La tâche est en pause.",
        "The last trial does not count.": "Le dernier essai ne compte pas.",
        "Make sure the light grey digit field and both answer fields are fully visible, then choose “Resume”.": "Vérifiez que la zone gris clair du chiffre et les deux zones de réponse sont entièrement visibles, puis choisissez « Reprendre ».",
        "Resume": "Reprendre",
        // "End task" and its dialog, verbatim
        "End task": "Arrêter la tâche",
        "End the task? Your answers so far will then not count towards the class result.": "Arrêter la tâche ? Vos réponses ne seront alors pas comptées dans le résultat du groupe.",
        "Keep going": "Continuer",
        "End": "Arrêter",
        "The question about ending appears after this trial.": "La demande de confirmation s’affichera après cet essai."
    }),
    summary: section(
        {
            "SNARC effect: numbers and space in parity judgments": "Effet SNARC : nombres et espace dans le jugement de parité",
            "You skipped the task.": "Vous n’avez pas fait cette tâche.",
            "Your participation is counted.": "Votre participation est comptée.",
            "You ended the task early. This round gives no slope.": "Vous avez arrêté la tâche avant la fin. Cette passation ne donne pas de pente.",
            "It does not count towards the class result.": "Elle ne compte pas dans le résultat du groupe.",
            // the tiles, verbatim; a missing value is a dash read as "missing"
            "Your slope": "Votre pente",
            "per number step": "par unité",
            "Large minus small digits": "Grands − petits chiffres",
            "Correct": "Bonnes réponses",
            "Response time (median)": "Temps de réponse médian",
            "missing": "manquant",
            // the personal figure
            "right minus left (ms)": "droite moins gauche (ms)",
            "Digit": "Chiffre",
            "Above 0: faster on the left · below 0: faster on the right": "Au-dessus de 0 : plus rapide à gauche · en dessous de 0 : plus rapide à droite",
            // the result sentences, verbatim (the number in its own text node)
            "With every number one step larger, the right side gained ": "Quand le nombre augmentait d’une unité, votre côté droit gagnait en moyenne ",
            " ms on the left, on average: small numbers were relatively faster on the left, large ones relatively faster on the right.": " ms sur le côté gauche : vous avez répondu relativement plus vite à gauche aux petits nombres, et à droite aux grands.",
            "With every number one step larger, the left side gained ": "Quand le nombre augmentait d’une unité, votre côté gauche gagnait en moyenne ",
            " ms on the right, on average – the reverse of the pattern that is typical for people who read from left to right.": " ms sur le côté droit. C’est l’inverse du schéma typique chez les personnes qui lisent de gauche à droite.",
            "For you, the difference between right and left did not depend on the size of the number (slope 0.0).": "Chez vous, l’écart entre droite et gauche ne dépendait pas de la grandeur du nombre (pente 0,0).",
            "A single value from 160 trials is very uncertain: a second round would probably give a clearly different value, and even with a real effect many individuals show the reverse direction by chance.": "Une valeur unique issue de 160 essais est très incertaine : une deuxième passation donnerait probablement une valeur nettement différente, et même quand l’effet est réel, beaucoup de personnes montrent par hasard la tendance inverse.",
            "Your slope needs more valid answers: for every digit, at least 5 correct answers between 200 and 1,500 ms on each side.": "Pour calculer votre pente, il manque des réponses valides : il faut, pour chaque chiffre et de chaque côté, au moins 5 bonnes réponses entre 200 et 1 500 ms.",
            "This was a repeat on this device: your values are shown here, but only the first round counts towards the class result.": "C’était une répétition sur cet appareil : vos valeurs s’affichent ici, mais seule la première passation compte dans le résultat du groupe.",
            "You answered mostly with the mouse or a pen. A pointer that travels between the fields changes the response times for each side.": "Vous avez surtout répondu avec la souris ou un stylet. Un pointeur qui se déplace d’une zone à l’autre modifie les temps de réponse de chaque côté.",
            "That is why this round does not count towards the class result.": "C’est pourquoi cette passation ne compte pas dans le résultat du groupe."
        },
        {
            // the personal figure's accessible name around the slope (aria-label)
            "Right-minus-left difference by digit with the fitted line, slope ": "Différence droite moins gauche par chiffre, avec la ligne d’ajustement, pente ",
            " ms per number step": " ms par unité"
        }
    )
} satisfies TaskRuntimeCopyEntry
