import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences in its du-form (the intro, the
// screens, the question line, the fields, the progress lines, the
// feedback, the pause texts, the end dialog, the result tiles, the
// figure and the sentences); the stimuli are boxes, a cross, a circle and
// a square drawn in code, without any text
export default {
    instructions: section({
        "First or at the Same Time?": "En premier ou en même temps ?",
        // the specification's introduction, verbatim
        "In each trial you see two boxes to the left and right of a cross. A circle appears in one box and a square in the other – one shortly after the other or exactly at the same time.": "À chaque essai, vous voyez deux cadres, à gauche et à droite d’une croix. Un cercle apparaît dans l’un des cadres et un carré dans l’autre, l’un peu après l’autre ou exactement en même temps.",
        "Just before, one of the boxes is marked: its outline turns thick for a moment. The marking says nothing about which shape comes first: the shape in the marked box comes first just as often as the other one.": "Juste avant, l’un des cadres est marqué : son contour s’épaissit un instant. Ce marquage n’indique pas quelle forme vient en premier : la forme du cadre marqué arrive en premier aussi souvent que l’autre.",
        "Keep your eyes on the cross in the middle during a trial.": "Pendant un essai, gardez les yeux sur la croix au milieu.",
        "The task has two parts. In one part you say which shape came first: F for the circle, J for the square. In the other you say whether both came at the same time: F for ‘same time’, J for ‘in sequence’. On a phone, tap the two fields below the boxes.": "La tâche comporte deux parties. Dans l’une, vous indiquez quelle forme est apparue en premier : F pour le cercle, J pour le carré. Dans l’autre, vous indiquez si les deux formes sont apparues en même temps : F pour « simultanées », J pour « successives ». Sur un téléphone, appuyez sur les deux zones sous les cadres.",
        "Speed does not matter; you have 2.5 seconds for each answer. If you are unsure, go with your impression.": "La vitesse ne compte pas ; vous avez 2,5 secondes pour chaque réponse. En cas de doute, fiez-vous à votre impression.",
        "Before each part you practise 4 trials with feedback; then 54 trials follow in each part without feedback. The whole task takes about 5 minutes.": "Avant chaque partie, vous faites 4 essais d’entraînement, où vous voyez si votre réponse est correcte ; viennent ensuite, dans chaque partie, 54 essais où vous ne le voyez plus. L’ensemble dure environ 5 minutes.",
        // the preview's caption
        "A circle and a square appear – one after the other or at the same time.": "Un cercle et un carré apparaissent, l’un après l’autre ou en même temps."
    }),
    runner: section({
        // the answer fields (the preview on the instructions page speaks like the runner)
        "Circle": "Cercle",
        "Square": "Carré",
        "Same time": "Simultanées",
        "In sequence": "Successives",
        "A circle and a square appear – one after the other or at the same time.": "Un cercle et un carré apparaissent, l’un après l’autre ou en même temps.",
        // the question line of a part
        "Which shape came first?": "Quelle forme en premier ?",
        "Did both come at the same time?": "Les deux en même temps ?",
        // the instruction of a part (start screen and switch screen; the part's number in its own text node)
        "Part ": "Partie ",
        " of 2: Which shape came first? Press F if the circle came first and J if the square came first – or tap the matching field. If they seemed simultaneous to you, go with your impression.": " sur 2 : quelle forme est apparue en premier ? Appuyez sur F si c’est le cercle, sur J si c’est le carré, ou sur la zone correspondante. Si elles vous ont semblé simultanées, fiez-vous à votre impression.",
        " of 2: Did both shapes come at the same time? Press F for ‘same time’ and J for ‘in sequence’ – or tap the matching field.": " sur 2 : les deux formes sont-elles apparues en même temps ? Appuyez sur F pour « simultanées » et sur J pour « successives », ou sur la zone correspondante.",
        // the start screen
        "Keep your eyes on the cross during a trial. The brief marking of a box says nothing about the order.": "Pendant un essai, gardez les yeux sur la croix. Le bref marquage d’un cadre n’indique rien sur l’ordre.",
        "Start practice": "Commencer l’entraînement",
        "Skip task": "Passer la tâche",
        // the practice end (the score in its own text node)
        "Practice is over: ": "Fin de l’entraînement. Bonnes réponses : ",
        " of 4 correct. Now 54 trials follow without feedback.": " sur 4. Viennent maintenant 54 essais, où vous ne voyez plus si votre réponse est correcte.",
        "Start part 1": "Commencer la partie 1",
        "Start part 2": "Commencer la partie 2",
        "Repeat practice": "Refaire l’entraînement",
        // the switch between the parts
        "Part 1 is done. Now the question changes.": "Fin de la partie 1. La question change maintenant.",
        "Done – thank you!": "Terminé, merci !",
        // the progress line (the numbers in their own text nodes)
        "Get ready …": "Préparez-vous…",
        " of 2 · practice · trial ": " sur 2 · entraînement · essai ",
        " of 4": " sur 4",
        " of 2 · trial ": " sur 2 · essai ",
        " of 54": " sur 54",
        // the feedback line
        "Correct": "Correct",
        "The circle came first.": "Le cercle est apparu en premier.",
        "The square came first.": "Le carré est apparu en premier.",
        "Both came at the same time.": "Les deux sont apparues en même temps.",
        "They came one after the other.": "Elles sont apparues l’une après l’autre.",
        "No answer recorded": "Aucune réponse enregistrée",
        "Too early – wait for both shapes": "Trop tôt : attendez les deux formes",
        // the pause texts (the wording of emotional_dot_probe, as the task's own entries) and the visibility notice
        "The task paused because the page was in the background. This trial is not counted. Continue when you are ready.": "La tâche a été mise en pause, car la page était en arrière-plan. Cet essai ne compte pas. Continuez quand vous voulez.",
        "The task paused because the window size, the zoom or the orientation changed during a trial. This trial is not counted. Keep the device still and continue when you are ready.": "La tâche a été mise en pause, car la taille de la fenêtre, le zoom ou l’orientation a changé pendant un essai. Cet essai ne compte pas. Gardez l’appareil immobile et continuez quand vous voulez.",
        "The task paused because the page was in the background. Continue when you are ready.": "La tâche a été mise en pause, car la page était en arrière-plan. Continuez quand vous voulez.",
        "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.": "La tâche a été mise en pause, car la taille de la fenêtre, le zoom ou l’orientation a changé. Gardez l’appareil immobile et continuez quand vous voulez.",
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
        "Prior entry: temporal order vs simultaneity judgments": "Entrée prioritaire (prior entry) : jugements d’ordre temporel et de simultanéité",
        "You skipped the task.": "Vous n’avez pas fait cette tâche.",
        "Your participation is counted.": "Votre participation est comptée.",
        "You ended the task early.": "Vous avez arrêté la tâche avant la fin.",
        "This round does not count towards the class result.": "Cette passation ne compte pas dans le résultat du groupe.",
        // the tiles, verbatim; a missing value is a dash read as "missing"
        "Order: shift towards the marked shape": "Ordre : décalage vers la forme marquée",
        "Simultaneity: shift towards the marked shape": "Simultanéité : décalage vers la forme marquée",
        "At 0 ms: marked shape chosen first": "À 0 ms : forme marquée choisie en premier",
        "Order correct at 100 and 133 ms": "Ordre correct à 100 et 133 ms",
        "missing": "manquant",
        // the personal figure (the axis title in two text nodes after the colon)
        "Your answers by onset difference": "Vos réponses selon l’écart",
        "Onset difference:": "Écart :",
        "marked shape first (+) or later (−) (ms)": "forme marquée avant (+) ou après (−) (ms)",
        "Marked shape first": "Forme marquée en premier",
        "Answer ‘same time’": "Réponse « simultanées »",
        // the result sentences, verbatim (the number in its own text node)
        "When both appeared at the same time, you chose the shape in the marked box first in ": "Quand les deux formes apparaissaient en même temps, vous avez choisi en premier la forme du cadre marqué dans ",
        " % of the trials.": " % des essais.",
        "Across all onset differences, you chose the marked shape as if it had come ": "Sur l’ensemble des écarts, vous avez choisi la forme marquée comme si elle était apparue ",
        " ms earlier.": " ms plus tôt.",
        " ms later.": " ms plus tard.",
        "Across all onset differences, your order judgments were shifted neither towards the marked nor towards the other shape.": "Sur l’ensemble des écarts, vos jugements d’ordre ne penchaient ni vers la forme marquée ni vers l’autre.",
        // the simultaneity sentence: its closing period apart, so its words differ from the order sentence's
        "On average, your ‘same time’ answers centred on about the point where the marked shape came ": "En moyenne, vos réponses « simultanées » se situaient à peu près là où la forme marquée apparaissait ",
        " ms later": " ms plus tard",
        " ms earlier": " ms plus tôt",
        "On average, your ‘same time’ answers centred on about the point where both shapes came exactly at the same time.": "En moyenne, vos réponses « simultanées » se situaient à peu près là où les deux formes apparaissaient exactement en même temps.",
        // why a value is missing
        "Your order value needs more valid answers: at least 3 at every onset difference and at least 40 of 54 in total.": "Pour votre valeur d’ordre, il manque des réponses valides : il faut au moins 3 réponses à chaque écart et au moins 40 sur 54 au total.",
        "For your order value, you chose the shape that really came first too rarely at the large onset differences (100 and 133 ms; below 75 %). Perhaps the keys were swapped.": "Pour votre valeur d’ordre, vous avez trop rarement choisi la forme réellement apparue en premier aux grands écarts (100 et 133 ms ; moins de 75 %). Vous avez peut-être inversé les touches.",
        "For your order value, your device’s frame rate changed during the part, so the onset differences are no longer comparable.": "Pour votre valeur d’ordre, la fréquence d’images de votre appareil a changé pendant la partie : les écarts ne sont donc plus comparables.",
        "Your simultaneity value needs more valid answers: at least 3 at every onset difference and at least 40 of 54 in total.": "Pour votre valeur de simultanéité, il manque des réponses valides : il faut au moins 3 réponses à chaque écart et au moins 40 sur 54 au total.",
        "For your simultaneity value, you chose ‘same time’ about as often at small as at large onset differences; no centre can be determined from that.": "Pour votre valeur de simultanéité, vous avez choisi « simultanées » à peu près aussi souvent aux petits écarts qu’aux grands : on ne peut pas en déduire de point central.",
        "For your simultaneity value, your device’s frame rate changed during the part, so the onset differences are no longer comparable.": "Pour votre valeur de simultanéité, la fréquence d’images de votre appareil a changé pendant la partie : les écarts ne sont donc plus comparables.",
        "This was a repeat on this device: your values are shown here, but only the first round counts towards the class result.": "C’était une répétition sur cet appareil : vos valeurs s’affichent ici, mais seule la première passation compte dans le résultat du groupe."
    })
} satisfies TaskRuntimeCopyEntry
