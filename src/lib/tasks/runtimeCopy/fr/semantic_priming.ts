import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Word or Nonword?": "Mot ou non-mot ?",
        "You will briefly see two strings of letters, one after the other. Decide only for the second string whether it is a real word.": "Deux suites de lettres apparaissent brièvement, l’une après l’autre. Pour la deuxième seulement, décidez s’il s’agit d’un vrai mot.",
        "Look at the plus sign in the middle. First a word appears briefly, then the string you respond to. Choose Word if this second string is a real word. Choose Nonword if it is not a real word. Respond as fast and as accurately as you can. There is nothing to remember.": "Regardez le signe + au milieu de l’écran. Un mot apparaît d’abord brièvement, puis la suite de lettres à laquelle vous devez répondre. Choisissez « Mot » si cette deuxième suite est un vrai mot, et « Non-mot » si ce n’en est pas un. Répondez le plus vite possible, en évitant les erreurs. Vous n’avez rien à retenir.",
        "Use the left button for Word and the right button for Nonword.": "Utilisez le bouton de gauche pour « Mot » et celui de droite pour « Non-mot ».",
        "Place one finger on F for Word and one on J for Nonword.": "Placez un doigt sur F pour « Mot » et un doigt sur J pour « Non-mot ».",
        "First come 12 practice trials with feedback. Then 96 test trials follow.": "Vous commencez par 12 essais d’entraînement, où vous voyez si votre réponse est correcte. Viennent ensuite 96 essais de test.",
        "Total trials: 96 in 3 blocks": "Nombre d’essais : 96 en 3 blocs",
        "Word": "Mot", "Nonword": "Non-mot", "Left": "Gauche", "Right": "Droite",
        // the example of the preview: a word, then a nonword (in neither material)
        "pillow": "oreiller", "marpel": "marpel"
    }),
    runner: section({
        "First come 12 practice trials with feedback. Then 96 test trials follow.": "Vous commencez par 12 essais d’entraînement, où vous voyez si votre réponse est correcte. Viennent ensuite 96 essais de test.",
        "Start practice": "Commencer l’entraînement",
        "Skip today": "Passer pour aujourd’hui",
        "Practice": "Entraînement",
        "Correct": "Correct",
        "Too slow": "Trop tard",
        "Wrong – word": "Erreur : c’était un mot",
        "Wrong – nonword": "Erreur : c’était un non-mot",
        "The task paused while the page was in the background. Continue when you are ready.": "La tâche a été mise en pause pendant que la page était en arrière-plan. Continuez quand vous voulez.",
        "The practice is over. In the test there is no feedback after single answers. The keys and buttons stay the same.": "Fin de l’entraînement. Pendant le test, vous ne verrez plus si chaque réponse est correcte. Les touches et les boutons restent les mêmes.",
        "Start test": "Commencer le test",
        "Please check the mapping: F / left means Word; J / right means Nonword.": "Vérifiez la correspondance : F ou gauche pour « Mot », J ou droite pour « Non-mot ».",
        "Repeat practice once": "Refaire l’entraînement une fois",
        "The task does not fit safely today. You can follow the class discussion.": "La tâche ne peut pas se faire dans de bonnes conditions aujourd’hui. Vous pouvez suivre la discussion avec le groupe.",
        "Short break. Continue when you are ready.": "Courte pause. Continuez quand vous voulez.",
        "Continue": "Continuer",
        "Done. Thank you.": "Terminé, merci !",
        "Word": "Mot", "Nonword": "Non-mot", "Left": "Gauche", "Right": "Droite",
        // the example of the preview: a word, then a nonword (in neither material)
        "pillow": "oreiller", "marpel": "marpel",
        "Block ": "Bloc ",
        " of 3": " sur 3",
        " of 96": " sur 96",
        " of 12": " sur 12",
        "Trial ": "Essai "
    }),
    summary: section({
        "Semantic priming": "Amorçage sémantique",
        "Priming effect": "Effet d’amorçage",
        "unrelated − related": "non reliés − reliés",
        "run skipped": "tâche non effectuée",
        "practice not passed": "entraînement non réussi",
        "too few usable responses": "trop peu de réponses exploitables",
        "accuracy below 80 %": "précision inférieure à 80 %",
        "Related": "Reliés",
        "Unrelated": "Non reliés",
        "Accuracy": "Précision",
        "Accuracy:": "Précision :",
        "Nonwords": "Non-mots",
        "Overall accuracy": "Précision globale",
        "Timeouts: ": "Hors délai : "
    })
} satisfies TaskRuntimeCopyEntry
