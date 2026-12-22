import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Recognising Words": "Reconnaître des mots",
        // the specification's introduction, verbatim (lower-case du)
        "You will study two short word lists. Try to remember the words. Afterwards, decide whether each test word appeared in either list. Judge the exact word, and choose the answer that seems more likely even if you are unsure. Please do not take notes.": "Vous allez voir deux courtes listes de mots. Essayez de retenir les mots. Ensuite, des mots apparaissent un par un : indiquez chaque fois si ce mot exact figurait dans l’une des deux listes. Même dans le doute, choisissez la réponse qui vous paraît la plus probable. Ne prenez pas de notes.",
        "Answer with the buttons Seen and Not seen or with the keys F and J; which side stands for Seen is shown before the practice.": "Répondez avec les boutons « Vu » et « Pas vu » ou avec les touches F et J ; le côté qui correspond à « Vu » est indiqué avant l’entraînement.",
        "You have up to 6 seconds for each answer.": "Vous avez jusqu’à 6 secondes pour chaque réponse.",
        "You have up to 10 seconds for each answer.": "Vous avez jusqu’à 10 secondes pour chaque réponse.",
        "Keep this page in front while the word lists are shown: if the page is hidden or another window comes to the front, the run ends. In a classroom session, the explanation and results appear after the instructor releases them.": "Gardez cette page au premier plan pendant la présentation des listes : si la page est masquée ou si une autre fenêtre passe au premier plan, la passation s’arrête. En séance, l’explication et les résultats s’affichent une fois débloqués pour tout le groupe.",
        "2 practice words, then 2 lists of 12 words and 28 questions": "2 mots d’entraînement, puis 2 listes de 12 mots et 28 questions"
    }),
    runner: section({
        "Seen: left button. Not seen: right button.": "Vu : bouton de gauche. Pas vu : bouton de droite.",
        "Not seen: left button. Seen: right button.": "Pas vu : bouton de gauche. Vu : bouton de droite.",
        "Seen: left button or F. Not seen: right button or J.": "Vu : bouton de gauche ou F. Pas vu : bouton de droite ou J.",
        "Not seen: left button or F. Seen: right button or J.": "Pas vu : bouton de gauche ou F. Vu : bouton de droite ou J.",
        "First a short practice: two words, then two practice decisions.": "D’abord un court entraînement : deux mots, puis deux questions d’entraînement.",
        // the specification's buttons
        "Start practice": "Commencer l’entraînement",
        "Start main task": "Passer à la tâche",
        "Seen": "Vu",
        "Not seen": "Pas vu",
        // the specification's screens
        "Next list": "Liste suivante",
        "Decide now for each word whether it appeared in the two lists.": "Indiquez maintenant, pour chaque mot, s’il figurait dans l’une des deux listes.",
        "Question ": "Question ",
        " of 28": " sur 28",
        "No answer recorded": "Aucune réponse enregistrée",
        "Practice decision ": "Question d’entraînement ",
        " of 2": " sur 2",
        // operating feedback after the practice (no correctness feedback)
        "Both practice answers were recorded.": "Vos deux réponses d’entraînement ont été enregistrées.",
        "One practice decision was not answered.": "Vous n’avez pas répondu à l’une des questions d’entraînement.",
        "Neither practice decision was answered.": "Vous n’avez répondu à aucune des deux questions d’entraînement.",
        "Now the two word lists follow. Keep this page in front while they are shown; otherwise the run ends.": "Les deux listes de mots vont maintenant s’afficher. Gardez cette page au premier plan pendant leur présentation ; sinon, la passation s’arrête.",
        // the neutral pages after an interruption
        "The page was in the background or another window was in front. This question is not counted and will not be shown again. Continue when you are ready.": "La page était en arrière-plan ou une autre fenêtre était au premier plan. Cette question ne compte pas et ne sera pas reposée. Continuez quand vous voulez.",
        "The practice paused because the page was in the background or another window was in front. The two practice words are shown again. Continue when you are ready.": "L’entraînement a été mis en pause, car la page était en arrière-plan ou une autre fenêtre était au premier plan. Les deux mots d’entraînement vont être présentés de nouveau. Continuez quand vous voulez.",
        "The practice paused because the page was in the background or another window was in front. This practice decision is shown again. Continue when you are ready.": "L’entraînement a été mis en pause, car la page était en arrière-plan ou une autre fenêtre était au premier plan. Cette question d’entraînement va être reposée. Continuez quand vous voulez.",
        "The task paused because the page was in the background or another window was in front. Continue when you are ready.": "La tâche a été mise en pause, car la page était en arrière-plan ou une autre fenêtre était au premier plan. Continuez quand vous voulez.",
        // the specification's neutral continue page
        "Continue": "Continuer",
        "Run interrupted": "Passation interrompue",
        "The page was hidden or another window came to the front while the word lists were shown. This run is saved as interrupted and is not part of the class results; the lists are not shown again.": "La page a été masquée ou une autre fenêtre est passée au premier plan pendant la présentation des listes. Cette passation est enregistrée comme interrompue et n’entre pas dans les résultats du groupe ; les listes ne seront pas présentées de nouveau.",
        "Done. Thank you.": "Terminé, merci."
    }),
    summary: section({
        "DRM: semantic lists and false recognition": "DRM : listes sémantiques et fausses reconnaissances",
        "Run interrupted: the page was hidden or another window came to the front during the word lists. This run is not evaluated and is not part of the class results.": "Passation interrompue : pendant les listes de mots, la page a été masquée ou une autre fenêtre est passée au premier plan. Cette passation n’est pas analysée et n’entre pas dans les résultats du groupe.",
        "This run repeats an earlier start on this device. It is counted apart and is not part of the class results.": "La tâche avait déjà été commencée sur cet appareil. Cette passation est comptée à part et n’entre pas dans les résultats du groupe.",
        "Your difference for the theme words (theme studied minus not studied): ": "Votre écart pour les mots critiques (liste apprise moins liste non apprise) : ",
        " points.": " points.",
        "With two theme words on each side, this value moves in steps of 50 points and is very uncertain.": "Avec deux mots critiques de chaque côté, cette valeur varie par paliers de 50 points et reste très incertaine.",
        // the specification's sentences, verbatim
        "The comparison of the theme words is incomplete; the answers given are shown individually.": "La comparaison des mots critiques est incomplète ; les réponses données sont présentées une par une.",
        "You did not judge either of the two theme words of the studied lists as seen.": "Vous n’avez jugé « vu » aucun des deux mots critiques des listes apprises.",
        // the specification's result headings and sub-labels
        "Studied words recognised": "Mots appris reconnus",
        "New control words judged as seen": "Mots de contrôle nouveaux, jugés vus",
        "Never-shown theme words judged as seen": "Mots critiques jamais montrés, jugés vus",
        "Theme studied before": "Liste apprise",
        "Theme not studied before": "Liste non apprise",
        " of ": " sur ",
        "no valid answer": "aucune réponse valide",
        "No answer in time:": "Pas de réponse à temps :",
        " of 28": " sur 28",
        "Not counted after an interruption:": "Questions non comptées après une interruption :",
        // the specification's resolution
        "Show the lists and test words": "Afficher les listes et les mots testés",
        // an interrupted run: the lists and the four theme words, no answers
        "Show the lists and theme words": "Afficher les listes et les mots critiques",
        "The four theme words (marked) were never shown in a list: two belong to the lists above, two to lists you did not study.": "Les quatre mots critiques (surlignés) n’ont jamais été présentés dans une liste : deux correspondent aux listes ci-dessus, deux à des listes que vous n’avez pas apprises.",
        "List ": "Liste ",
        " · theme word ": " · mot critique ",
        "The four theme words (marked) were never shown in a list. Every theme word was tested once: two after their list, two without it.": "Les quatre mots critiques (surlignés) n’ont jamais été présentés dans une liste. Chacun a été testé une fois : deux après leur liste, deux sans elle.",
        "Word": "Mot",
        "From": "Origine",
        "Your answer": "Votre réponse",
        "Theme word, never shown; list studied": "Mot critique, jamais montré ; liste apprise",
        "Theme word, never shown; list not studied": "Mot critique, jamais montré ; liste non apprise",
        "New (in neither list)": "Nouveau (dans aucune liste)",
        "Seen": "Vu",
        "Not seen": "Pas vu",
        "No answer in time": "Pas de réponse à temps",
        "Not counted (interruption)": "Non comptée (interruption)"
    })
} satisfies TaskRuntimeCopyEntry
