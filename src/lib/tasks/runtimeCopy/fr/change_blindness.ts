import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences in its du-form (the intro, the
// content note, the screens, the message row, the grid, the pause texts,
// the end dialog, the result, the figure and the lecturer panel); the
// scenes are drawn in code without any text
export default {
    instructions: section({
        "What Changes?": "Qu’est-ce qui change ?",
        // the specification's introduction, verbatim
        "You will see pictures of everyday scenes. Each picture keeps alternating with a second version in which exactly one thing is different: an object is there one moment and gone the next. Sometimes a grey field appears briefly between the two versions, so the picture flickers.": "Vous allez voir des images de scènes de la vie quotidienne. Chaque image alterne sans arrêt avec une deuxième version où une seule chose diffère : un objet est tantôt là, tantôt absent. Parfois, une surface grise apparaît brièvement entre les deux versions, si bien que l’image clignote.",
        "Look for the change. As soon as you have clearly seen it, press “Found it” (the button below the picture, or the space bar). Then choose the box in which something changed and confirm. You have one try per picture. Please do not guess: if you find nothing, the next picture follows by itself after 30 seconds.": "Cherchez le changement. Dès que vous l’avez vu clairement, appuyez sur « Trouvé » (le bouton sous l’image, ou la barre d’espace). Choisissez ensuite la case où quelque chose a changé, et confirmez. Vous n’avez droit qu’à une réponse par image. Ne répondez pas au hasard : si vous ne trouvez rien, l’image suivante arrive d’elle-même au bout de 30 secondes.",
        "You start with 2 practice pictures. Then come 12 pictures. The whole task takes about 3 to 5 minutes.": "Vous commencez par 2 images d’entraînement. Viennent ensuite 12 images. L’ensemble dure environ 3 à 5 minutes.",
        // the preview: the first practice picture with the button as a pattern
        "Found it": "Trouvé",
        "Space": "Espace",
        "Each picture alternates with a changed version.": "Chaque image alterne avec une version modifiée."
    }),
    runner: section({
        // the start screen: the introduction, the content note, the motion line, the buttons
        "You will see pictures of everyday scenes. Each picture keeps alternating with a second version in which exactly one thing is different: an object is there one moment and gone the next. Sometimes a grey field appears briefly between the two versions, so the picture flickers.": "Vous allez voir des images de scènes de la vie quotidienne. Chaque image alterne sans arrêt avec une deuxième version où une seule chose diffère : un objet est tantôt là, tantôt absent. Parfois, une surface grise apparaît brièvement entre les deux versions, si bien que l’image clignote.",
        "Look for the change. As soon as you have clearly seen it, press “Found it” (the button below the picture, or the space bar). Then choose the box in which something changed and confirm. You have one try per picture. Please do not guess: if you find nothing, the next picture follows by itself after 30 seconds.": "Cherchez le changement. Dès que vous l’avez vu clairement, appuyez sur « Trouvé » (le bouton sous l’image, ou la barre d’espace). Choisissez ensuite la case où quelque chose a changé, et confirmez. Vous n’avez droit qu’à une réponse par image. Ne répondez pas au hasard : si vous ne trouvez rien, l’image suivante arrive d’elle-même au bout de 30 secondes.",
        "You start with 2 practice pictures. Then come 12 pictures. The whole task takes about 3 to 5 minutes.": "Vous commencez par 2 images d’entraînement. Viennent ensuite 12 images. L’ensemble dure environ 3 à 5 minutes.",
        "In this task, pictures alternate with a grey field about two and a half times per second, so they flicker. If flickering pictures are unpleasant for you or you are sensitive to flickering light, skip the task. You can choose “End task” at any time; the flickering stops at once.": "Dans cette tâche, les images alternent avec une surface grise environ deux fois et demie par seconde : elles clignotent. Si les images qui clignotent vous gênent ou si vous êtes sensible à la lumière clignotante, passez cette tâche. Vous pouvez choisir « Arrêter la tâche » à tout moment ; le clignotement s’arrête aussitôt.",
        "Your device is set to reduce motion. This task flickers; you can skip it.": "Votre appareil est réglé pour réduire les animations. Cette tâche clignote ; vous pouvez la passer.",
        "Start practice": "Commencer l’entraînement",
        "Skip task": "Passer la tâche",
        // the status row (the numbers in their own text nodes)
        "One moment …": "Un instant…",
        "Practice · picture ": "Entraînement · image ",
        " of 2": " sur 2",
        "Picture ": "Image ",
        " of 12": " sur 12",
        // the message row (each at most 60 characters)
        "Press “Found it” as soon as you see the change.": "Appuyez sur « Trouvé » dès que vous voyez le changement.",
        "Where did something change? Choose the box.": "Où quelque chose a-t-il changé ? Choisissez la case.",
        "Correct – this is where something changed.": "Correct : c’est ici que quelque chose a changé.",
        "Not quite – the change was here.": "Pas tout à fait : le changement était ici.",
        "Time is up – the change was here.": "Temps écoulé : le changement était ici.",
        // the picture, the grid and the action button
        "Picture": "Image",
        "Box of the change": "Case du changement",
        "Found it": "Trouvé",
        "Space": "Espace",
        "Confirm choice": "Confirmer le choix",
        "Next picture": "Image suivante",
        "Continue": "Continuer",
        // the practice end
        "Practice is over. Now come 12 pictures. In each one, look for the change, press “Found it” and then choose the box. You have one try per picture and at most 30 seconds. Please do not tell anyone what you found.": "Fin de l’entraînement. Viennent maintenant 12 images. Pour chacune, cherchez le changement, appuyez sur « Trouvé », puis choisissez la case. Vous n’avez droit qu’à une réponse par image, et à 30 secondes au maximum. Ne dites à personne ce que vous avez trouvé.",
        "Start the pictures": "Passer aux images",
        // the pause screen (the restart text is drafted for review)
        "The picture does not fit into the window right now. Enlarge the window or turn your device, then tap “Resume”.": "L’image ne tient pas entièrement dans la fenêtre. Agrandissez la fenêtre ou tournez votre appareil, puis appuyez sur « Reprendre ».",
        "The task is paused. The last picture does not count.": "La tâche est en pause. La dernière image ne compte pas.",
        "The task is paused. The picture starts again when you continue.": "La tâche est en pause. L’image recommence au début quand vous reprenez.",
        "Resume": "Reprendre",
        "Done – thank you!": "Terminé, merci !",
        // "End task" and its dialog, verbatim
        "End task": "Arrêter la tâche",
        "End the task? Your answers so far will then not count towards the class result.": "Arrêter la tâche ? Vos réponses ne seront alors pas comptées dans le résultat du groupe.",
        "Keep going": "Continuer",
        "End": "Arrêter"
    }, {
        // the grid's accessible names "Row r, column c" piece by piece
        "Row ": "Ligne ",
        ", column ": ", colonne "
    }),
    summary: section({
        "Change blindness: the flicker paradigm with and without a blank": "Cécité au changement : paradigme flicker, avec et sans écran vide",
        "You skipped the task.": "Vous n’avez pas fait cette tâche.",
        "Your participation is counted.": "Votre participation est comptée.",
        "You ended the task early. This round gives no comparison.": "Vous avez arrêté la tâche avant la fin. Cette passation ne donne pas de comparaison.",
        "It does not count towards the class result.": "Elle ne compte pas dans le résultat du groupe.",
        // the tiles, verbatim; a missing value is a dash read as "missing"
        "With the blank (median)": "Avec écran vide (médiane)",
        "Without the blank (median)": "Sans écran vide (médiane)",
        "Your difference": "Votre écart",
        "Found with / without the blank": "Trouvés avec / sans écran vide",
        "With the blank: central object / marginal detail": "Avec écran vide : objet central / détail secondaire",
        "30 s (time limit)": "30 s (temps limite)",
        " of 6": " sur 6",
        "missing": "manquant",
        "Blank = the brief grey field between the two versions.": "Écran vide = la brève surface grise entre les deux versions.",
        // the personal figure
        "Your 12 searches": "Vos 12 recherches",
        "with the blank": "avec écran vide",
        "without the blank": "sans écran vide",
        "found": "trouvé",
        "wrong box (counts as 30 s)": "mauvaise case (compte pour 30 s)",
        "not found (30 s)": "non trouvé (30 s)",
        "median": "médiane",
        // the result sentences, verbatim (the numbers in their own text nodes)
        "With the blank, your median search time was ": "Avec écran vide, votre temps de recherche médian était de ",
        " s; without it, ": " s ; sans écran vide, de ",
        " s, that is ": " s, soit ",
        " s longer.": " s de plus.",
        " s shorter.": " s de moins.",
        " s, the same.": " s, soit le même temps.",
        "With the blank, you did not find most changes correctly within 30 s (median at the time limit); without it, ": "Avec écran vide, vous n’avez pas trouvé correctement la plupart des changements en moins de 30 s (médiane au temps limite) ; sans écran vide, votre temps médian était de ",
        " s, that is at least ": " s, soit au moins ",
        "Your comparison needs more valid pictures: at least 4 valid pictures with and without the blank, and at least 4 changes found correctly without the blank.": "Pour votre comparaison, il manque des images valides : il faut au moins 4 images valides avec écran vide et autant sans, et au moins 4 changements trouvés correctement sans écran vide.",
        "This device had seen these pictures in an earlier round. Your values are shown here; they do not count towards the class result.": "Ces images avaient déjà été affichées sur cet appareil lors d’une passation précédente. Vos valeurs apparaissent ici ; elles ne comptent pas dans le résultat du groupe.",
        // the lecturer panel "Show the scenes" (localised with the summary section)
        "Central objects": "Objets centraux",
        "Marginal details": "Détails secondaires",
        "with the blank: ": "avec écran vide : ",
        "without the blank: ": "sans écran vide : ",
        " s · ": " s · ",
        " % found (n = ": " % trouvés (n = ",
        "The scenes differ a lot; the comparison of central objects and marginal details rests on exactly these twelve drawings.": "Les scènes sont très différentes les unes des autres ; la comparaison entre objets centraux et détails secondaires repose uniquement sur ces douze dessins.",
        "Play with the blank": "Lancer avec écran vide",
        "Play without the blank": "Lancer sans écran vide",
        "Stop": "Arrêter",
        "Show the change": "Montrer le changement",
        "Back to all scenes": "Retour aux scènes",
        "Playback with the blank flickers about two and a half times per second. Announce it; anyone sensitive can look away.": "La lecture avec écran vide clignote environ deux fois et demie par seconde. Prévenez le groupe avant de la lancer ; les personnes sensibles peuvent détourner le regard.",
        // the scenes' names (the material table)
        "Kitchen": "Cuisine",
        "Harbour": "Port",
        "Street": "Rue",
        "Market": "Marché",
        "Living room": "Salon",
        "Farm": "Ferme",
        "Workshop": "Atelier",
        "Station": "Gare",
        "Beach": "Plage",
        "Playground": "Aire de jeux"
    })
} satisfies TaskRuntimeCopyEntry
