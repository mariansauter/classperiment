import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the block intro "Suche in
// diesem Block dieses Gesicht.", the instruction, "Keine Antwort
// erfasst", the rating question with its anchors, "Überspringen", the
// accuracy empty text) in its du-form; the screens follow the visual
// masking task (pause texts), the rest drafted for review.
export default {
    instructions: section({
        "Is the Face There?": "Le visage est-il là ?",
        "You search for a given face among other faces and decide whether it is there.": "Vous cherchez un visage donné parmi d’autres visages et vous indiquez s’il est présent.",
        "Before each block you see the face you are looking for. Then several faces appear on a light field. Decide as quickly and accurately as possible whether the face is among them: “Present” or “Absent”. Answer with the two answer fields below the field or with the keys F and J; tapping or clicking a face does nothing. Which side means “Present” is shown before the practice.": "Avant chaque bloc, vous voyez le visage à chercher. Ensuite, plusieurs visages apparaissent sur un fond clair. Indiquez le plus vite possible, en évitant les erreurs, si le visage se trouve parmi eux : « Présent » ou « Absent ». Répondez avec les deux zones de réponse sous l’image ou avec les touches F et J ; appuyer ou cliquer sur un visage n’a aucun effet. Le côté qui correspond à « Présent » est indiqué avant l’entraînement.",
        "First you practise 8 times with the solution shown. Then 4 blocks of 16 trials follow, with a break between the blocks. At the end you can give your impression of two faces. In a classroom session, the explanation and results appear after the instructor releases them.": "Vous commencez par 8 essais d’entraînement, avec la bonne réponse affichée. Viennent ensuite 4 blocs de 16 essais, avec une pause entre les blocs. À la fin, vous pouvez donner votre impression sur deux visages. En séance, l’explication et les résultats s’affichent une fois débloqués pour tout le groupe.",
        "For this task you need to see and tell apart the face symbols. You can skip the task.": "Pour cette tâche, il faut pouvoir voir et distinguer des visages dessinés. Vous pouvez passer la tâche.",
        "8 practice trials, then 64 trials in 4 blocks": "8 essais d’entraînement, puis 64 essais en 4 blocs"
    }),
    runner: section({
        // the example on the instructions page
        "An example field with four faces": "Exemple d’affichage avec quatre visages",
        // the answer fields and the mapping (the specification's words)
        "Present": "Présent",
        "Absent": "Absent",
        ": F (left field)": " : F (zone de gauche)",
        ": J (right field)": " : J (zone de droite)",
        ": left field": " : zone de gauche",
        ": right field": " : zone de droite",
        // the block intro and the instruction, verbatim
        "Search for this face in this block.": "Dans ce bloc, cherchez ce visage.",
        "Decide as quickly and accurately as possible whether this face appears among the other faces. Choose “Present” or “Absent”. It can appear at most once.": "Indiquez le plus vite possible, en évitant les erreurs, si ce visage se trouve parmi les autres. Choisissez « Présent » ou « Absent ». Il apparaît au plus une fois.",
        // the start screen
        "Place your device on a steady surface and keep this page in front during the task.": "Posez votre appareil sur une surface stable et gardez cette page au premier plan pendant la tâche.",
        "For this task you need to see and tell apart the face symbols. You can skip the task.": "Pour cette tâche, il faut pouvoir voir et distinguer des visages dessinés. Vous pouvez passer la tâche.",
        "Start the practice": "Commencer l’entraînement",
        "Skip task": "Passer la tâche",
        // the intros of the practice halves and the blocks
        "Practice: 4 trials with this face, then 4 with another one. You see the solution after each trial.": "Entraînement : 4 essais avec ce visage, puis 4 avec un autre. Après chaque essai, vous voyez la bonne réponse.",
        "Practice: now 4 trials with another face.": "Entraînement : maintenant 4 essais avec un autre visage.",
        "Continue the practice": "Continuer l’entraînement",
        "The practice is over. Now the main part follows. There is no feedback any more.": "Fin de l’entraînement. La tâche proprement dite commence maintenant. Vous ne verrez plus si votre réponse est correcte.",
        "Block ": "Bloc ",
        " of 4 done. Take a break for as long as you like.": " sur 4 terminé. Faites une pause aussi longue que vous le souhaitez.",
        "Start block ": "Commencer le bloc ",
        " of 4": " sur 4",
        "Get ready …": "Préparez-vous…",
        // the practice solution and the timeout note
        "Correct": "Correct",
        "Not correct": "Erreur",
        "No answer recorded": "Aucune réponse enregistrée",
        "The face was there.": "Le visage était là.",
        "The face was not there.": "Le visage n’était pas là.",
        // the pause texts (the platform's, and one for a field out of view)
        "The task paused because the window size, the zoom or the orientation changed during a trial. This trial is not counted. Keep the device still and continue when you are ready.": "La tâche a été mise en pause, car la taille de la fenêtre, le zoom ou l’orientation a changé pendant un essai. Cet essai ne compte pas. Gardez l’appareil immobile et continuez quand vous voulez.",
        "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.": "La tâche a été mise en pause, car la taille de la fenêtre, le zoom ou l’orientation a changé. Gardez l’appareil immobile et continuez quand vous voulez.",
        "The task paused because the search field and the two answer fields were not completely visible. Continue when you are ready.": "La tâche a été mise en pause, car la zone de recherche et les deux zones de réponse n’étaient pas entièrement visibles. Continuez quand vous voulez.",
        "The task paused because the page was in the background. This trial is not counted. Continue when you are ready.": "La tâche a été mise en pause, car la page était en arrière-plan. Cet essai ne compte pas. Continuez quand vous voulez.",
        "The task paused because the page was in the background. Continue when you are ready.": "La tâche a été mise en pause, car la page était en arrière-plan. Continuez quand vous voulez.",
        "Continue": "Continuer",
        // the optional ratings (the specification's question, anchors and skip)
        "Finally, two optional questions about the two faces you searched for.": "Pour finir, deux questions facultatives sur les deux visages que vous avez cherchés.",
        "Question ": "Question ",
        " of 2": " sur 2",
        "How does this face seem to you?": "Quelle impression vous donne ce visage ?",
        "very unfriendly": "très inamical",
        "very friendly": "très amical",
        "Save": "Enregistrer",
        "Skip": "Passer",
        "Done. Thank you.": "Terminé, merci."
    }),
    summary: section({
        "Emotional visual search: schematic faces": "Recherche visuelle émotionnelle : visages schématiques",
        "You skipped the task.": "Vous n’avez pas fait cette tâche.",
        "Your participation is counted.": "Votre participation est comptée.",
        "Your search difference friendly − angry: at 4 faces": "Votre écart de recherche amical − en colère : avec 4 visages",
        ", at 8 faces": ", avec 8 visages",
        ". Positive values mean that you found the angry-looking face faster in this run. The values describe this run only.": ". Des valeurs positives signifient que, dans cette passation, vous avez trouvé plus vite le visage à l’air en colère. Ces valeurs ne décrivent que cette passation.",
        // the specification's RT empty text
        "No complete search comparison yet. For each target type and set size, at least 5 correct, valid answers with the target present are needed.": "Pas encore de comparaison complète. Pour chaque type de cible et chaque nombre de visages, il faut au moins 5 réponses correctes et valides avec la cible présente.",
        "The task was ended early.": "La tâche a été arrêtée avant la fin.",
        "Your median response times with the face present (correct, valid answers only):": "Vos temps de réponse médians quand le visage était présent (bonnes réponses valides uniquement) :",
        "Searched face": "Visage cherché",
        "4 faces": "4 visages",
        "8 faces": "8 visages",
        "friendly-looking": "à l’air amical",
        "angry-looking": "à l’air en colère",
        "Your correct answers per cell, with the face present and without it (a missing answer within 3 seconds counts as not correct; premature answers and technically invalid trials are not counted):": "Vos bonnes réponses par case, avec et sans le visage présent (l’absence de réponse en 3 secondes compte comme une erreur ; les réponses trop rapides et les essais avec un problème technique ne sont pas comptés) :",
        "Trials": "Essais",
        "Present · 4 faces": "Présent · 4 visages",
        "Present · 8 faces": "Présent · 8 visages",
        "Absent · 4 faces": "Absent · 4 visages",
        "Absent · 8 faces": "Absent · 8 visages",
        // the specification's accuracy empty text
        "There are still too few valid trials for this cell.": "Il n’y a pas encore assez d’essais valides pour cette case.",
        "This device had already started the task in this session; this run is kept apart.": "La tâche avait déjà été commencée sur cet appareil pendant cette séance ; cette passation est comptée à part.",
        "Of the ": "Sur les ",
        " main trials: ": " essais principaux : ",
        " without an answer within 3 s, ": " sans réponse en 3 s, ",
        " technically invalid, ": " avec un problème technique, ",
        " premature (under 150 ms).": " trop tôt (moins de 150 ms).",
        // the projector's panel "The three faces" (rendered with this section)
        "“friendly-looking”": "« à l’air amical »",
        "“angry-looking”": "« à l’air en colère »",
        "neutral (the other faces)": "neutre (les autres visages)",
        "Corners of the mouth up": "Coins de la bouche vers le haut",
        "Corners of the mouth down": "Coins de la bouche vers le bas",
        "Mouth straight": "Bouche droite",
        "Brows higher at the inside": "Sourcils plus hauts côté intérieur",
        "Brows lower at the inside": "Sourcils plus bas côté intérieur",
        "Brows horizontal": "Sourcils horizontaux",
        "Working labels of our own drawings: outline, eyes, nose and line width are the same; the two searched faces differ from the others in the curvature of the mouth and the direction of the brows. The drawings are not normed. In the search each face was 40 CSS pixels wide.": "Noms de travail donnés à nos propres dessins : le contour, les yeux, le nez et l’épaisseur du trait sont identiques ; les deux visages cherchés se distinguent des autres par la courbure de la bouche et l’orientation des sourcils. Les dessins ne sont pas normés. Pendant la recherche, chaque visage mesurait 40 pixels CSS de large."
    })
} satisfies TaskRuntimeCopyEntry
