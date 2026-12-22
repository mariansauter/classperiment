import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the instruction, the content
// note, the practice feedback, the quality sentence) in its du-form; the
// colour check, the practice screens, the pauses, the end question and
// the personal view are drafted for review. The words are stimuli and
// never keys of this table (tests/emotionalStroop.test.ts).
export default {
    instructions: section({
        "Words in Colour": "Mots en couleur",
        // the specification's instruction, verbatim (lower-case du)
        "Press the key or tap the field for the font colour. Respond as quickly and accurately as possible. The meaning of the word does not matter for your answer.": "Appuyez sur la touche ou sur la zone qui correspond à la couleur de l’encre. Répondez le plus vite possible, en évitant les erreurs. Ne tenez pas compte du sens du mot.",
        "Four fixed fields from left to right: Blue, Green, Orange, Violet (keys F, G, H, J). They keep their places throughout.": "Quatre zones fixes, de gauche à droite : Bleu, Vert, Orange, Violet (touches F, G, H, J). Elles ne changent jamais de place.",
        "Blue": "Bleu",
        "Green": "Vert",
        "Orange": "Orange",
        "Violet": "Violet",
        "First 12 practice trials with ####, then four blocks with words, with a short automatic pause after each of the first three.": "D’abord 12 essais d’entraînement avec ####, puis quatre blocs de mots, avec une courte pause automatique après chacun des trois premiers.",
        "In a classroom session, the explanation and results appear after the instructor releases them.": "En séance, l’explication et les résultats s’affichent une fois débloqués pour tout le groupe.",
        "Total trials: 12 practice trials, then 96 in 4 blocks": "Nombre d’essais : 12 essais d’entraînement, puis 96 en 4 blocs"
    }),
    runner: section({
        // the field names (the specification's colour names) and the group's name
        "Blue": "Bleu",
        "Green": "Vert",
        "Orange": "Orange",
        "Violet": "Violet",
        "Font colour": "Couleur de l’encre",
        // the progress lines
        "Block ": "Bloc ",
        " of 4": " sur 4",
        "Practice": "Entraînement",
        "Trial ": "Essai ",
        " of 12": " sur 12",
        // the colour check (the content note is the specification's)
        "This task also contains unpleasant words, for example about danger and loss. You can end your participation at any time.": "Cette tâche contient aussi des mots désagréables, par exemple sur le danger ou la perte. Vous pouvez arrêter votre participation à tout moment.",
        "First 12 practice trials with ####, then four blocks with words.": "D’abord 12 essais d’entraînement avec ####, puis quatre blocs de mots.",
        "Can you tell the four font colours apart here?": "Distinguez-vous bien les quatre couleurs d’encre sur cet écran ?",
        "Yes, start practice": "Oui, commencer l’entraînement",
        "Skip today": "Passer pour aujourd’hui",
        // the specification's practice feedback
        "Correct": "Correct",
        "Other colour": "Autre couleur",
        "Please answer faster": "Répondez plus vite",
        // the block pause (the specification's neutral cross and block progress)
        " of 4 done": " sur 4 terminé",
        "The next block starts in": "Le bloc suivant commence dans",
        // the screens
        "The task was interrupted because the page was in the background or another window was in front. Continue when you are ready.": "La tâche a été interrompue parce que la page était en arrière-plan ou qu’une autre fenêtre était au premier plan. Continuez quand vous voulez.",
        "Continue": "Continuer",
        "The practice is over. Now words will appear. Keep responding only to the font colour. There is no feedback in the main part.": "Fin de l’entraînement. Des mots vont maintenant apparaître. Continuez à répondre uniquement à la couleur de l’encre. Pendant la tâche proprement dite, vous ne verrez plus si votre réponse est correcte.",
        "Start main part": "Passer à la tâche",
        "Please check the colour keys again. You can repeat the practice once.": "Vérifiez encore une fois les touches des couleurs. Vous pouvez refaire l’entraînement une fois.",
        "Repeat practice": "Refaire l’entraînement",
        "Please check the colour keys again before you start.": "Vérifiez encore une fois les touches des couleurs avant de commencer.",
        "Done. Thank you.": "Terminé, merci.",
        // "End task" and its question
        "End task": "Arrêter la tâche",
        "The run will remain incomplete and is not part of the comparison. End the task?": "Votre passation restera incomplète et n’entrera pas dans la comparaison. Arrêter la tâche ?",
        "The question about ending follows after this trial.": "La demande de confirmation s’affichera après cet essai."
    }),
    summary: section({
        "Emotional Stroop task: naming colours": "Tâche de Stroop émotionnel : nommer la couleur",
        "You skipped the task today. You can still take part in the discussion.": "Vous n’avez pas fait cette tâche aujourd’hui. Vous pouvez quand même participer à la discussion.",
        "You ended the task early. This run is incomplete and is not part of the comparison.": "Vous avez arrêté la tâche avant la fin. Cette passation est incomplète et n’entre pas dans la comparaison.",
        "Your observed difference is": "La différence observée chez vous est de",
        ": negative minus neutral words.": " : mots négatifs moins mots neutres.",
        "A single run varies a lot; it is not a test result.": "Les valeurs d’une seule passation varient beaucoup ; ce n’est pas un résultat de test.",
        // the specification's sentence for a run without the comparison
        "Too few correct and timely usable answers for this comparison.": "Trop peu de bonnes réponses données à temps pour cette comparaison.",
        "This run follows an earlier start on this device. It is counted apart and is not part of the class results.": "Cette passation fait suite à un premier démarrage sur cet appareil. Elle est comptée à part et n’entre pas dans les résultats du groupe.",
        "Difference": "Différence",
        "negative minus neutral words": "mots négatifs moins mots neutres",
        "Negative words": "Mots négatifs",
        "Neutral words": "Mots neutres",
        "Errors:": "Erreurs :",
        "Your four blocks in the order shown": "Vos quatre blocs, dans l’ordre de présentation",
        "Block": "Bloc",
        "Words": "Mots",
        "Median": "Médiane",
        "Correct of 24": "Bonnes rép. sur 24",
        "Usable times": "Temps exploitables",
        "Not shown": "Non affiché",
        "Usable times are correct answers from 200 to 1,800 ms in trials without an interruption. A block counts with at least 18 of 24 correct answers and at least 12 usable times; your values need all four blocks.": "Les temps exploitables sont ceux des réponses correctes entre 200 et 1 800 ms, dans des essais sans interruption. Un bloc compte s’il a au moins 18 bonnes réponses sur 24 et au moins 12 temps exploitables ; vos valeurs ne sont calculées que si les quatre blocs comptent.",
        "Errors: another colour or no answer in time.": "Erreurs : autre couleur ou pas de réponse à temps."
    })
} satisfies TaskRuntimeCopyEntry
