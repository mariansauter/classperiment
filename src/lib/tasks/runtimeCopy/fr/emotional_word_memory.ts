import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        // the neutral title and the specification's instruction, verbatim (lower-case du)
        "Remembering a word list": "Retenir une liste de mots",
        "You will see single words in a moment. Try to remember them. After a short task in between, type all the words you still remember. The order is up to you.": "Vous allez voir des mots, un par un. Essayez de les retenir. Après une courte tâche intermédiaire, saisissez tous les mots dont vous vous souvenez encore, dans l’ordre que vous voulez.",
        "Please do not take notes.": "Ne prenez pas de notes.",
        "First you practise with two words and 10 seconds of typing.": "Vous commencez par un entraînement avec deux mots et 10 secondes de saisie.",
        "Keep this page in front while the words and the digits are shown. In a classroom session, the explanation and results appear after the instructor releases them.": "Gardez cette page au premier plan tant que les mots et les chiffres s’affichent. En séance, l’explication et les résultats apparaissent une fois débloqués pour tout le groupe.",
        "2 practice words, then 36 words, ten digits and 90 seconds of typing": "2 mots d’entraînement, puis 36 mots, dix chiffres et 90 secondes de saisie"
    }),
    runner: section({
        // the example on the instructions page
        "Remembered word": "Mot retenu",
        "Add": "Ajouter",
        // the start screen: the specification's sentence before the start (lower-case du)
        "Some words refer to danger or unpleasant feelings. You can skip this task or end it at any time.": "Certains mots évoquent un danger ou des sentiments désagréables. Vous pouvez passer cette tâche ou l’arrêter à tout moment.",
        "First a short practice: two words, then 10 seconds to type them.": "D’abord un court entraînement : deux mots, puis 10 secondes pour les saisir.",
        "Start practice": "Commencer l’entraînement",
        "Skip task": "Passer la tâche",
        // the digits
        "Even or odd?": "Pair ou impair ?",
        "even": "pair",
        "odd": "impair",
        // the recall: the specification's hint, verbatim (lower-case du), and the panel's lines
        "Time left: ": "Temps restant : ",
        "Enter one word at a time and confirm it with Enter or “Add”. You can remove or correct entries until the time is up.": "Saisissez un mot à la fois et validez-le avec Entrée ou « Ajouter ». Jusqu’à la fin du temps, vous pouvez retirer ou corriger vos saisies.",
        "Remove": "Retirer",
        "Your entries": "Vos saisies",
        "Your entries have been recorded.": "Vos saisies ont été enregistrées.",
        "Added: ": "Ajouté : ",
        "Please enter one word per entry.": "Saisissez un seul mot à la fois.",
        "At most 40 characters per entry.": "40 caractères au maximum par saisie.",
        "This word is already in your list.": "Ce mot est déjà dans votre liste.",
        "Input limit reached: 40 entries.": "Limite atteinte : 40 saisies.",
        "Finish recall": "Terminer le rappel",
        "Finish the recall now? You cannot enter more words afterwards.": "Terminer le rappel maintenant ? Vous ne pourrez plus saisir de mots ensuite.",
        "Keep typing": "Continuer la saisie",
        "Finish": "Terminer",
        "Your recall took": "Votre rappel a duré",
        " seconds": " secondes",
        " second": " seconde",
        "Time is up.": "Le temps est écoulé.",
        // the screens between
        "The practice was paused. The two practice words are shown again. Continue when you are ready.": "L’entraînement a été mis en pause. Les deux mots d’entraînement vont s’afficher à nouveau. Continuez quand vous voulez.",
        "Continue": "Continuer",
        "The practice is over. The word list follows now.": "Fin de l’entraînement. La liste de mots commence maintenant.",
        "Then ten digits appear, 3 seconds each. Decide for each digit whether it is even or odd. Then you have 90 seconds to type the words.": "Ensuite, dix chiffres apparaissent, pendant 3 secondes chacun. Pour chaque chiffre, indiquez s’il est pair ou impair. Vous avez ensuite 90 secondes pour saisir les mots.",
        "Even: left button or F. Odd: right button or J.": "Pair : bouton de gauche ou F. Impair : bouton de droite ou J.",
        "Even: left button. Odd: right button.": "Pair : bouton de gauche. Impair : bouton de droite.",
        "Keep this page in front while the words and the digits are shown.": "Gardez cette page au premier plan tant que les mots et les chiffres s’affichent.",
        "Start the word list": "Commencer la liste de mots",
        // the specification's sentence for a missing study phase, verbatim; the digits drafted alike
        "The word list was interrupted; this recall is not part of the class comparison.": "La liste de mots a été interrompue ; ce rappel n’entre pas dans la comparaison du groupe.",
        "The digit task was interrupted; this recall is not part of the class comparison.": "La tâche des chiffres a été interrompue ; ce rappel n’entre pas dans la comparaison du groupe.",
        "The list is not shown again. The digits and the recall follow; you will see your own result.": "La liste ne sera pas montrée une deuxième fois. Viennent ensuite les chiffres et le rappel ; vous verrez votre propre résultat.",
        "The remaining digits and the recall follow; you will see your own result.": "Viennent ensuite les chiffres restants et le rappel ; vous verrez votre propre résultat.",
        "The recall follows; you will see your own result.": "Vient ensuite le rappel ; vous verrez votre propre résultat.",
        // "End task" (the platform's EndTaskControl)
        "End task": "Arrêter la tâche",
        "End the task now? Your answers so far are then not evaluated.": "Arrêter la tâche maintenant ? Vos réponses ne seront alors pas analysées.",
        "Continue the task": "Continuer la tâche",
        "End the task": "Arrêter la tâche",
        "The task ends after the current word or digit.": "La tâche s’arrêtera après le mot ou le chiffre en cours."
    }),
    summary: section({
        // the specification's group headings (held until the resolution)
        "Negative / threat": "Négatif / menace",
        "Neutral / tools": "Neutre / outils",
        "Neutral / mixed": "Neutre / divers",
        "(recalled)": "(rappelé)",
        "Emotional word memory and semantic relatedness": "Mémoire de mots émotionnels : émotion et lien sémantique",
        "You skipped the task.": "Vous n’avez pas fait cette tâche.",
        "You ended the task early. No result was computed.": "Vous avez arrêté la tâche avant la fin. Aucun résultat n’a été calculé.",
        "The word list was interrupted; this recall is not part of the class comparison.": "La liste de mots a été interrompue ; ce rappel n’entre pas dans la comparaison du groupe.",
        "The digit task was interrupted; this recall is not part of the class comparison.": "La tâche des chiffres a été interrompue ; ce rappel n’entre pas dans la comparaison du groupe.",
        "This run repeats an earlier start on this device. It is counted apart and is not part of the class results.": "La tâche avait déjà été commencée sur cet appareil. Cette passation est comptée à part et n’entre pas dans les résultats du groupe.",
        "Your difference, negative minus tool words: ": "Votre différence, mots négatifs moins mots d’outils : ",
        " points.": " points.",
        "Descriptive comparisons: negative minus mixed words": "Comparaisons descriptives : mots négatifs moins mots divers",
        " points, tool minus mixed words": " points, mots d’outils moins mots divers",
        "With twelve words per group, each value moves in steps of about 8 points.": "Avec douze mots par groupe, chaque valeur varie par paliers d’environ 8 points.",
        " of 12": " sur 12",
        "Your recall took": "Votre rappel a duré",
        " seconds": " secondes",
        " second": " seconde",
        " (finished early)": " (terminé plus tôt)",
        "Other entries (counted, not kept):": "Autres saisies (comptées, non conservées) :",
        "; repeated entries of a word:": " ; mots saisis plusieurs fois :",
        "You did not enter any words. Your recall counts as 0 %.": "Vous n’avez saisi aucun mot. Votre rappel compte comme 0 %.",
        "The three word groups": "Les trois groupes de mots",
        // the specification's resolution, verbatim
        "A difference can be linked to emotional content, relatedness, familiarity or properties of individual words. The tool group offers a thematically related neutral comparison. The words of this teaching version have not yet been normed for this.": "Une différence peut être liée au contenu émotionnel, au lien entre les mots, à leur familiarité ou aux propriétés de certains mots. Le groupe des outils fournit une comparaison neutre, avec des mots eux aussi liés par le thème. Les mots de cette version pédagogique n’ont pas encore été normés pour cela.",
        "Ticked and bold: the words you recalled.": "Cochés et en gras : les mots que vous avez rappelés.",
        "This task is a short version of its own with immediate recall. Long-term memory, emotional consolidation and individual psychological traits cannot be judged from it.": "Cette tâche est une version courte qui nous est propre, avec un rappel immédiat. Elle ne permet de juger ni la mémoire à long terme, ni la consolidation émotionnelle, ni des traits psychologiques individuels.",
        // the projector's panel (rendered with this section)
        "German word list": "Liste de mots en allemand",
        "English word list": "Liste de mots en anglais"
    })
} satisfies TaskRuntimeCopyEntry
