import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (title, introduction, start
// button, "Betrachtungsphase", question, anchors, buttons, progress line,
// personal failure note) in its lower-case du-form; the room sentence
// comes from the page's shared notice (pages.task.space).
export default {
    instructions: section({
        "Looking at shapes": "Regarder des formes",
        "First you will see a short sequence of abstract shapes. Look at the shapes attentively; you do not need to click anything or memorise anything. Afterwards you will rate some shapes based on your personal impression. There are no right or wrong ratings. The explanation and the class results appear after the shared reveal.": "Vous allez d’abord voir une courte suite de formes abstraites. Regardez-les attentivement ; il n’y a rien à toucher ni à mémoriser. Ensuite, vous noterez quelques formes selon votre impression personnelle. Il n’y a pas de bonne ou de mauvaise note. L’explication et les résultats du groupe s’affichent une fois débloqués pour tous.",
        "About one minute of looking, then 12 ratings": "Environ une minute d’observation, puis 12 formes à noter"
    }),
    runner: section({
        "Abstract shape": "Forme abstraite",
        "The viewing phase takes about one minute. Keep this page in front during it; you do not need to click anything.": "La phase d’observation dure environ une minute. Pendant ce temps, gardez cette page au premier plan ; il n’y a rien à toucher.",
        "Start looking at the shapes": "Commencer l’observation",
        "Viewing phase": "Phase d’observation",
        "The viewing phase was interrupted because a shape was not shown for the planned time.": "La phase d’observation a été interrompue, car une forme n’est pas restée affichée pendant la durée prévue.",
        "The viewing phase was interrupted because the page was in the background or another window was in front.": "La phase d’observation a été interrompue, car la page était en arrière-plan ou une autre fenêtre était au premier plan.",
        "The viewing phase was interrupted because the window size, the zoom or the orientation changed.": "La phase d’observation a été interrompue, car la taille de la fenêtre, le zoom ou l’orientation a changé.",
        "You can finish the task, but this run is not part of the class comparison. The viewing phase continues with the next shapes. Continue when you are ready.": "Vous pouvez terminer la tâche, mais cette passation n’entre pas dans les résultats du groupe. La phase d’observation reprend avec les formes suivantes. Continuez quand vous voulez.",
        "You can finish the task, but this run is not part of the class comparison. The viewing phase is over; the ratings follow. Continue when you are ready.": "Vous pouvez terminer la tâche, mais cette passation n’entre pas dans les résultats du groupe. La phase d’observation est terminée ; vous allez maintenant noter les formes. Continuez quand vous voulez.",
        "Continue": "Continuer",
        "The viewing phase is over.": "La phase d’observation est terminée.",
        "Now you will rate shapes based on your personal impression: 1 means you do not like the shape at all, 4 means medium, 7 means you like it very much. There are no right or wrong ratings.": "Vous allez maintenant noter des formes selon votre impression personnelle : 1 signifie que la forme ne vous plaît pas du tout, 4 qu’elle vous plaît moyennement, 7 qu’elle vous plaît beaucoup. Il n’y a pas de bonne ou de mauvaise note.",
        "An example, not part of the task: if you liked this triangle very much, you would choose 7; not at all, 1; somewhere in between, a value in the middle.": "Un exemple, qui ne fait pas partie de la tâche : si ce triangle vous plaisait beaucoup, vous choisiriez 7 ; s’il ne vous plaisait pas du tout, 1 ; entre les deux, une valeur au milieu.",
        "You can change a value until you save it. Saved ratings cannot be changed.": "Vous pouvez modifier une valeur tant que vous ne l’avez pas enregistrée. Une note enregistrée ne peut plus être modifiée.",
        "Start rating": "Commencer à noter",
        "Rating ": "Forme ",
        " of 12": " sur 12",
        "How much do you like this shape?": "À quel point cette forme vous plaît-elle ?",
        "I do not like it at all": "ne me plaît pas du tout",
        "medium": "moyennement",
        "I like it very much": "me plaît beaucoup",
        "Save rating": "Enregistrer la note",
        "Skip this shape": "Passer cette forme",
        "Done. Thank you.": "Terminé, merci."
    }),
    summary: section({
        "Mere exposure: repetition and liking": "Effet de simple exposition : répétition et appréciation",
        "Your ratings": "Vos notes",
        "This device had already started this task in this session. Such a run is counted apart and is not part of the class results.": "La tâche avait déjà été commencée sur cet appareil pendant cette séance. Une telle passation est comptée à part et n’entre pas dans les résultats du groupe.",
        "Your run contains missing ratings or an interrupted viewing phase. Your individual ratings remain visible; no reliable comparison of the repetition levels is calculated from them.": "Votre passation comporte des notes manquantes ou une phase d’observation interrompue. Vos notes restent visibles, mais aucune comparaison fiable des niveaux de répétition n’en est tirée.",
        "Difference: 8 − 0 previous presentations": "Écart : 8 − 0 présentations préalables",
        "scale points": "points d’échelle",
        "mean liking, scale 1 to 7": "appréciation moyenne, échelle de 1 à 7",
        "Shown 0 times before": "0 présentation préalable",
        "Shown 2 times before": "2 présentations préalables",
        "Shown 8 times before": "8 présentations préalables",
        "mean of 4 ratings": "moyenne de 4 notes",
        "Ratings given: ": "Notes données : ",
        " of 12": " sur 12",
        " · skipped: ": " · passées : ",
        "A positive difference means that you liked the shapes you had seen eight times before more than the shapes that were new when you rated them. With four shapes per level a single run varies a lot; the class comparison says more. This short task allows no conclusion about how easily an individual person is influenced.": "Un écart positif signifie que les formes que vous aviez déjà vues huit fois vous ont plu davantage que celles qui étaient nouvelles au moment de la notation. Avec quatre formes par niveau, une passation isolée varie beaucoup ; les résultats du groupe en disent plus. Cette courte tâche ne permet aucune conclusion sur la facilité avec laquelle une personne se laisse influencer.",
        "Show the twelve shapes with your ratings": "Afficher les douze formes avec vos notes",
        "The numbers of presentations are the planned ones; your viewing phase was interrupted.": "Les nombres de présentations sont ceux qui étaient prévus ; votre phase d’observation a été interrompue.",
        "Not shown before (new when rated)": "Aucune présentation préalable (nouvelle à la notation)",
        "your rating: ": "votre note : ",
        "skipped": "passée",
        "not reached": "non atteinte",
        "Group ": "Série ",
        "How often each group was shown before the rating, by material rotation (every person had one rotation)": "Nombre de présentations de chaque série avant la notation, par rotation du matériel (chaque personne a eu une seule rotation)",
        "Rotation": "Rotation"
    })
} satisfies TaskRuntimeCopyEntry
