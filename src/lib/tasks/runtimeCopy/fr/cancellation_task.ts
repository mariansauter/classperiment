import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the instruction, the sentence for
// too little room) verbatim in its du-form; the other screens, the
// resolution, the result view and the panel are drafted (for review)
export default {
    instructions: section({
        "Cross Out the Circles": "Barrer les cercles",
        // the specification's instruction, verbatim
        "Find all circles that are open at the top and tap or click them. Circles you have marked stay crossed out. Search as completely as you can. When you are done, choose “Done”. The field ends after one minute at the latest.": "Trouvez tous les cercles ouverts en haut et appuyez ou cliquez dessus. Les cercles marqués restent barrés. Essayez de n’en oublier aucun. Quand vous avez fini, choisissez « Terminé ». La grille s’arrête au plus tard au bout d’une minute.",
        "Every new tap or click marks one circle; tapping it again does not remove the mark. In the two search fields there is no feedback. In a classroom session, the explanation and results appear after the instructor releases them.": "Chaque nouvel appui ou clic marque un cercle ; appuyer de nouveau dessus n’efface pas la marque. Dans les deux grilles de recherche, vous ne voyez pas si vos réponses sont correctes. En séance, l’explication et les résultats s’affichent une fois débloqués pour tout le groupe.",
        "1 practice field (up to 30 s), then 2 search fields (up to 60 s each)": "1 grille d’entraînement (30 s au plus), puis 2 grilles de recherche (60 s au plus chacune)",
        // v0.20.9: the closed set (the specification's instruction with its own target) and the wide field
        "Find all closed circles (circles without a gap) and tap or click them. Circles you have marked stay crossed out. Search as completely as you can. When you are done, choose “Done”. The field ends after one minute at the latest.": "Trouvez tous les cercles fermés (les cercles sans ouverture) et appuyez ou cliquez dessus. Les cercles marqués restent barrés. Essayez de n’en oublier aucun. Quand vous avez fini, choisissez « Terminé ». La grille s’arrête au plus tard au bout d’une minute.",
        "The search fields are wide. If you use a phone, turn it to landscape.": "Les grilles de recherche sont larges. Si vous utilisez un téléphone, tournez-le à l’horizontale."
    }),
    runner: section({
        // the preview on the instructions page
        "Target: open at the top": "Cible : cercle ouvert en haut",
        "Target: closed": "Cible : cercle fermé",
        "Not a target": "Pas une cible",
        // the start screen
        "For this task you need a mouse, a touchpad, a pen or a touchscreen.": "Pour cette tâche, il vous faut une souris, un pavé tactile, un stylet ou un écran tactile.",
        "First a practice field with 12 circles (up to 30 s), then two search fields with 60 circles each (up to 60 s each). Every circle you tap or click stays crossed out.": "D’abord une grille d’entraînement de 12 cercles (30 s au plus), puis deux grilles de recherche de 60 cercles chacune (60 s au plus chacune). Chaque cercle sur lequel vous appuyez ou cliquez reste barré.",
        // the specification's sentence for too little room, verbatim
        "The whole search field must be visible. Enlarge the window or turn your device.": "Toute la grille de recherche doit être visible. Agrandissez la fenêtre ou tournez votre appareil.",
        // v0.20.9: the closed set's target on the start screen; the wide field in a window higher than wide
        "The targets are the closed circles, the circles without a gap.": "Les cibles sont les cercles fermés, c’est-à-dire les cercles sans ouverture.",
        "The wide search field needs more width. Widen the window or turn your device to landscape.": "La grille de recherche large demande plus de place en largeur. Élargissez la fenêtre ou tournez votre appareil à l’horizontale.",
        "Start practice": "Commencer l’entraînement",
        "Skip task": "Passer la tâche",
        // the field
        "Practice": "Entraînement",
        "Field ": "Grille ",
        " of 2": " sur 2",
        "Done": "Terminé",
        "Search field": "Grille de recherche",
        "The time for this field is up.": "Le temps est écoulé pour cette grille.",
        // the practice resolution
        "Resolution of the practice field": "Solution de la grille d’entraînement",
        " of 4 targets found": " sur 4 cibles trouvées",
        "target found": "cible trouvée",
        "target left out": "cible omise",
        "circle marked without a target": "non-cible marquée",
        "Continue": "Continuer",
        // the screens
        "Now two search fields follow, without feedback. Choose “Done” when you are finished; after 60 seconds a field ends by itself.": "Viennent maintenant deux grilles de recherche, où vous ne voyez pas si vos réponses sont correctes. Choisissez « Terminé » quand vous avez fini ; au bout de 60 secondes, une grille s’arrête d’elle-même.",
        "Start": "Commencer",
        "Short break – about 5 seconds are recommended. Continue when you are ready.": "Courte pause (environ 5 secondes conseillées). Continuez quand vous voulez.",
        "Recommended pause: ": "Pause recommandée : ",
        "The practice field was interrupted for technical reasons (the page was in the background, or the window, the zoom or the orientation changed). The task goes on without the resolution.": "La grille d’entraînement a été interrompue pour des raisons techniques (page en arrière-plan, ou changement de fenêtre, de zoom ou d’orientation). La tâche continue sans la solution.",
        "This field was interrupted for technical reasons (the page was in the background, or the window, the zoom or the orientation changed). It is not replaced.": "Cette grille a été interrompue pour des raisons techniques (page en arrière-plan, ou changement de fenêtre, de zoom ou d’orientation). Elle n’est pas remplacée.",
        "Done. Thank you.": "Terminé, merci."
    }),
    summary: section({
        // the colon that code puts after a number or a name ("Row 3, column 4: marked") is a text of
        // its own, so a language can write it with a space before it (French)
        ": ": " : ",
        "Cancellation task: visualizing search paths": "Tâche de barrage : visualiser les parcours de recherche",
        "You skipped the task. Your participation is counted.": "Vous n’avez pas fait cette tâche. Votre participation est comptée.",
        "This run follows an earlier start on this device. It is counted apart and is not part of the class results.": "Cette passation fait suite à un premier démarrage sur cet appareil. Elle est comptée à part et n’entre pas dans les résultats du groupe.",
        "Your hit share over both fields:": "Votre taux de détection sur les deux grilles :",
        "% of the targets (both fields with equal weight).": "% des cibles (les deux grilles comptent autant).",
        "Only one field ended regularly. Its hit share:": "Une seule grille s’est terminée normalement. Son taux de détection :",
        "% of the 20 targets of that field. A summary over both fields needs two regularly ended fields.": "% des 20 cibles de cette grille. Un résumé sur les deux grilles demande deux grilles terminées normalement.",
        "No field ended regularly, so there is no result for this run.": "Aucune grille ne s’est terminée normalement : cette passation ne donne donc pas de résultat.",
        "You left out no target in either field. That is common in this task (a ceiling effect); what stays informative is the order of your selections.": "Vous n’avez omis aucune cible, ni dans l’une ni dans l’autre grille. C’est fréquent dans cette tâche (effet plafond) ; ce qui reste instructif, c’est l’ordre de vos sélections.",
        // v0.20.9: the closed set's false marks by gap
        "Circles you marked without a target:": "Cercles marqués à tort :",
        "open on the left,": "ouverts à gauche,",
        "open on the right.": "ouverts à droite.",
        "The selection path shows the order of your selections, not your eye movements. These self-made fields are not a clinical test.": "Le tracé montre l’ordre de vos sélections, pas les mouvements de vos yeux. Ces grilles créées pour le cours ne sont pas un test clinique.",
        "Show larger": "Agrandir",
        "Show smaller": "Réduire",
        // the legend of the path
        "first selection of a target": "première sélection d’une cible",
        "circle marked without a target": "non-cible marquée",
        "revisit": "retour",
        "target left out": "cible omise",
        // one field
        "Field ": "Grille ",
        "This field was not reached.": "Cette grille n’a pas été atteinte.",
        "This field was interrupted for technical reasons and is not evaluated.": "Cette grille a été interrompue pour des raisons techniques et n’est pas analysée.",
        "Targets found": "Cibles trouvées",
        "of 20": "sur 20",
        "Targets left out": "Cibles omises",
        "left ": "gauche ",
        " · right ": " · droite ",
        "Side measure": "Asymétrie",
        "left out on the left − on the right": "omises à gauche − à droite",
        "Marked without a target": "Non-cibles marquées",
        "of 40": "sur 40",
        "Revisits": "Retours",
        "immediately ": "immédiats ",
        " · later ": " · différés ",
        "Presses beside the circles": "Appuis hors des cercles",
        "Time": "Temps",
        "ended with “Done”": "fin avec « Terminé »",
        "ended after 60 s (no time to completion)": "arrêt automatique à 60 s (pas de durée de recherche complète)",
        "First search side": "Premier côté exploré",
        "left": "gauche",
        "right": "droite",
        "not determinable": "non déterminable",
        // the playback of the path
        "Step back": "Étape précédente",
        "Step forward": "Étape suivante",
        "Play": "Lecture",
        "Pause": "Pause",
        "Show all": "Tout afficher",
        "Step ": "Étape ",
        " of ": " sur ",
        "Further presses not in the record:": "Autres appuis non enregistrés :",
        "All steps as a list": "Toutes les étapes sous forme de liste",
        "Row ": "Ligne ",
        ", column ": ", colonne ",
        "target, first selection": "cible, première sélection",
        "no target, marked": "non-cible, marquée",
        "revisit (immediately)": "retour (immédiat)",
        "revisit (later)": "retour (différé)",
        "beside the circles": "hors des cercles",
        // the panel "Cell map and search paths" (after the reveal)
        "No complete search fields yet.": "Pas encore de grille de recherche complète.",
        "Cell map": "Carte des cases",
        // the cell map's table for screen readers ("Row " stands above)
        "Column ": "Colonne ",
        "no target": "pas de cible",
        "For this summary, two regularly ended fields per person are needed.": "Pour ce résumé, il faut deux grilles terminées normalement par personne.",
        "Share of the targets found at each grid position (%), over both fields of the persons with two regularly ended fields; n = the targets that stood there. Empty positions held no target.": "Part des cibles trouvées à chaque position de la grille (%), sur les deux grilles des personnes ayant deux grilles terminées normalement ; n = nombre de cibles réellement présentes à cette position. Les positions vides ne contenaient pas de cible.",
        "Search paths (anonymous)": "Parcours de recherche (anonymes)",
        "Single search paths are offered from 3 persons with a regularly ended field.": "Les parcours individuels sont proposés à partir de 3 personnes ayant une grille terminée normalement.",
        // the choice of a path: the letters in a list, "Choose" first
        "Search path": "Parcours de recherche",
        "Choose": "Choisir",
        "Choose a search path to show it. Nothing is shown before.": "Choisissez un parcours de recherche pour l’afficher. Rien n’est affiché avant.",
        "This field did not end regularly.": "Cette grille ne s’est pas terminée normalement.",
        "The selection path shows the order of the selections, not eye movements.": "Le tracé montre l’ordre des sélections, pas les mouvements des yeux.",
        // more than 60 persons (or very long logs): the paths beyond the cap
        "Not offered (the list is capped): ": "Non proposés (liste limitée) : "
    })
} satisfies TaskRuntimeCopyEntry
