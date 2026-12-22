import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the introduction, the feedback
// lines, the screens, the pause and end texts, the result sentences) in
// its du-form; every German meaning has its own English key ("Continue" =
// „Weiter", "Resume" = „Fortsetzen", "Keep going" = „Weitermachen", "End
// task" = „Aufgabe beenden", "End" = „Beenden", "Skip task" = „Aufgabe
// überspringen"). The stimuli are shapes without text.
export default {
    instructions: section({
        "Shape and Arrow": "Forme et flèche",
        // the specification's introduction, verbatim
        "Each trial shows two signs in quick succession: first a shape on the left, then an arrow on the right. Answer both – always the shape first, then the arrow.": "À chaque essai, deux symboles apparaissent coup sur coup : d’abord une forme à gauche, puis une flèche à droite. Répondez aux deux, toujours d’abord à la forme, puis à la flèche.",
        "Shape with your left hand: D for a circle, F for a square.": "Forme avec la main gauche : D pour un cercle, F pour un carré.",
        "Arrow with your right hand: J for an arrow pointing left, K for an arrow pointing right.": "Flèche avec la main droite : J pour une flèche vers la gauche, K pour une flèche vers la droite.",
        "On a phone, hold it upright and tap the shape with your left thumb and the arrow with your right thumb. On a laptop, please use the keys, not the mouse.": "Sur un téléphone, tenez-le à la verticale et répondez à la forme avec le pouce gauche, à la flèche avec le pouce droit. Sur un ordinateur, utilisez les touches, pas la souris.",
        "Answer the shape as soon as it appears, without waiting for the arrow. Then answer the arrow as quickly and accurately as possible.": "Répondez à la forme dès qu’elle apparaît, sans attendre la flèche. Répondez ensuite à la flèche le plus vite possible, en évitant les erreurs.",
        "You start with 8 practice trials with feedback. Then come 80 trials in two blocks with a short break. The whole task takes about 4 minutes.": "Vous commencez par 8 essais d’entraînement, où vous voyez si votre réponse est correcte. Viennent ensuite 80 essais en deux blocs, avec une courte pause. L’ensemble dure environ 4 minutes."
    }),
    runner: section({
        // the progress line
        "Practice · trial ": "Entraînement · essai ",
        " of 8": " sur 8",
        "Block ": "Bloc ",
        " of 2 · trial ": " sur 2 · essai ",
        " of 40": " sur 40",
        // the four answer fields' accessible names (the specification's)
        "Circle (D)": "Cercle (D)",
        "Square (F)": "Carré (F)",
        "Arrow pointing left (J)": "Flèche vers la gauche (J)",
        "Arrow pointing right (K)": "Flèche vers la droite (K)",
        // the feedback lines, verbatim
        "Correct": "Correct",
        "Shape: wrong key": "Forme : mauvaise touche",
        "Arrow: wrong key": "Flèche : mauvaise touche",
        "Shape first, then the arrow": "D’abord la forme, puis la flèche",
        "Too slow": "Trop tard",
        "Too early": "Trop tôt",
        "Almost at the same time – answer the shape right away, without waiting for the arrow": "Réponses presque simultanées : répondez tout de suite à la forme, sans attendre la flèche",
        "One pointer for both answers does not count – use the keys D, F, J, K or two fingers": "Répondre aux deux avec un seul doigt, la souris ou un stylet ne compte pas : utilisez les touches D, F, J, K ou deux doigts",
        // the screens, verbatim
        "Start practice": "Commencer l’entraînement",
        "Skip task": "Passer la tâche",
        "Practice is over: ": "Fin de l’entraînement. Essais entièrement réussis : ",
        " of 8 trials were fully correct.": " sur 8.",
        "The main part starts now: 80 trials in two blocks. From now on, feedback only follows errors and answers given almost at the same time.": "La tâche proprement dite commence : 80 essais en deux blocs. Désormais, seules les erreurs et les réponses presque simultanées sont signalées.",
        "Start the main part": "Passer à la tâche",
        "Repeat practice": "Refaire l’entraînement",
        "Break. Block 1 of 2 is done. Remember: answer the shape as soon as it appears, then the arrow.": "Pause. Fin du bloc 1 sur 2. Rappel : répondez à la forme dès qu’elle apparaît, puis à la flèche.",
        "Continue": "Continuer",
        "The task is paused. The last trial does not count.": "La tâche est en pause. Le dernier essai ne compte pas.",
        // a pause that voided nothing, and an area that could not be shown whole (drafted)
        "The task is paused.": "La tâche est en pause.",
        "The task is paused. Make sure the grey field and the four answer fields are fully visible.": "La tâche est en pause. Vérifiez que la zone grise et les quatre zones de réponse sont entièrement visibles.",
        "Resume": "Reprendre",
        "Done – thank you!": "Terminé, merci !",
        // "End task" and its dialog, verbatim
        "End task": "Arrêter la tâche",
        "End the task? Your answers so far will then not count towards the class result.": "Arrêter la tâche ? Vos réponses ne seront alors pas comptées dans le résultat du groupe.",
        "Keep going": "Continuer",
        "End": "Arrêter",
        "The question about ending appears after this trial.": "La demande de confirmation s’affichera après cet essai."
    }),
    summary: section({
        "Psychological refractory period (PRP): two tasks in quick succession": "Période réfractaire psychologique (PRP) : deux tâches coup sur coup",
        "You skipped the task.": "Vous n’avez pas fait cette tâche.",
        "Your participation is counted.": "Votre participation est comptée.",
        "You ended the task early. This round gives no PRP effect.": "Vous avez arrêté la tâche avant la fin. Cette passation ne donne pas d’effet PRP.",
        "It does not count towards the class result.": "Elle ne compte pas dans le résultat du groupe.",
        // the tiles, verbatim; a missing value is a dash read as "missing"
        "Arrow at a 50 ms interval": "Flèche à 50 ms d’écart",
        "Arrow at a 950 ms interval": "Flèche à 950 ms d’écart",
        "Your PRP effect": "Votre effet PRP",
        "Shape at 50 / 950 ms": "Forme à 50 / 950 ms",
        "Correct: shape / arrow": "Précision forme / flèche",
        "Answered almost at the same time": "Réponses presque simultanées",
        "missing": "manquant",
        // the personal figure (the title drafted, the legend verbatim)
        "Your median response times at the four intervals, each counted from its own sign": "Vos temps de réponse médians pour les quatre écarts, chacun mesuré à partir de l’apparition de son symbole",
        "Shape (first)": "Forme (en premier)",
        "Arrow (second)": "Flèche (en second)",
        // the result sentences, verbatim
        "Your PRP effect needs more valid trials: at every interval at least 8 trials with both answers correct, the shape first, not at the same time and not both with the mouse or a pen.": "Pour calculer votre effet PRP, il manque des essais valides : il faut, pour chaque écart, au moins 8 essais avec deux bonnes réponses, la forme en premier, sans réponses simultanées et sans les deux réponses à la souris ou au stylet.",
        "At a 50 ms interval you needed just as long (median, counted from the arrow's appearance) as at 950 ms.": "Avec un écart de 50 ms, il vous a fallu autant de temps (médiane, mesurée à partir de l’apparition de la flèche) qu’avec 950 ms.",
        "At a 50 ms interval you needed ": "Avec un écart de 50 ms, il vous a fallu ",
        " ms longer (median, counted from the arrow's appearance) than at 950 ms.": " ms de plus (médiane, mesurée à partir de l’apparition de la flèche) qu’avec 950 ms.",
        " ms less (median, counted from the arrow's appearance) than at 950 ms.": " ms de moins (médiane, mesurée à partir de l’apparition de la flèche) qu’avec 950 ms.",
        "This was a repeat on this device: your values are shown here, but only the first round counts towards the class result.": "C’était une répétition sur cet appareil : vos valeurs s’affichent ici, mais seule la première passation compte dans le résultat du groupe.",
        "You answered mostly with the mouse or a pen. One pointer for both tasks slows the second answer further.": "Vous avez surtout répondu avec la souris ou un stylet. Un seul pointeur pour les deux tâches ralentit encore la deuxième réponse.",
        "That is why this round does not count towards the class result.": "C’est pourquoi cette passation ne compte pas dans le résultat du groupe."
    })
} satisfies TaskRuntimeCopyEntry
