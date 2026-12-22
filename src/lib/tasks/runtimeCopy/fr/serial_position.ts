import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Remembering Words": "Retenir des mots",
        "You will see words one at a time. Remember as many as you can. You then have ": "Des mots vont apparaître un par un. Retenez-en le plus possible. Vous aurez ensuite ",
        " seconds to enter the words you remember, in any order. Type one word and press Enter or tap Add. Your entries remain visible and can be removed and entered again until time runs out. Recall only words from the most recent list. Please do not take notes. First, practise the input with three words.": " secondes pour saisir les mots dont vous vous souvenez, dans n’importe quel ordre. Saisissez un mot, puis appuyez sur Entrée ou sur Ajouter. Vos saisies restent affichées : tant que le temps n’est pas écoulé, vous pouvez les supprimer et les saisir à nouveau. N’écrivez que des mots de la dernière liste. Ne prenez pas de notes. Vous commencez par vous entraîner à la saisie avec trois mots.",
        "One list of 15 words": "Une liste de 15 mots",
        "Two lists of 15 words": "Deux listes de 15 mots",
        // v0.20.9: the filler task for every student
        "After the last word of each list, you first count backwards in threes for 30 seconds. Then you enter the words.": "Après le dernier mot de chaque liste, vous comptez d’abord à rebours de trois en trois pendant 30 secondes. Ensuite, vous saisissez les mots.",
        "Violin": "Violon",
        "Enter one word": "Saisissez un mot",
        "Add": "Ajouter"
    }),
    runner: section({
        "First, practise the input with three words.": "Vous commencez par vous entraîner à la saisie avec trois mots.",
        "Practise input": "S’entraîner à la saisie",
        // v0.20.9: the filler task
        "After the words you count backwards in threes for a moment, one number per entry. Then you enter the words.": "Après les mots, vous comptez brièvement à rebours de trois en trois, un nombre par saisie. Ensuite, vous saisissez les mots.",
        "Count backwards in threes from this number.": "Comptez à rebours de trois en trois à partir de ce nombre.",
        "Type one number and press Enter or tap Add.": "Saisissez un nombre, puis appuyez sur Entrée ou sur Ajouter.",
        "Your next number": "Votre prochain nombre",
        "Number": "Nombre",
        "After each list you count backwards in threes for 30 seconds, then you enter the words.": "Après chaque liste, vous comptez à rebours de trois en trois pendant 30 secondes, puis vous saisissez les mots.",
        // the example word of the preview (in neither pool)
        "Violin": "Violon",
        "Practice": "Entraînement",
        "List ": "Liste ",
        " of ": " sur ",
        "Which words do you remember?": "De quels mots vous souvenez-vous ?",
        "Which words do you remember from this list?": "De quels mots de cette liste vous souvenez-vous ?",
        "Enter one word": "Saisissez un mot",
        "Add": "Ajouter",
        "Your entries": "Vos saisies",
        "Remove entry": "Supprimer la saisie",
        "Added: ": "Ajouté : ",
        "Time is up. Your entries have been recorded.": "Temps écoulé. Vos saisies ont été enregistrées.",
        "Please enter one word per entry.": "Saisissez un seul mot à la fois.",
        "At most 40 characters per entry.": "40 caractères au maximum par saisie.",
        "You have already added this entry.": "Vous avez déjà fait cette saisie.",
        "Input limit reached: 40 entries.": "Limite atteinte : 40 saisies.",
        "The practice is over. Now the words to remember follow.": "Fin de l’entraînement. Viennent maintenant les mots à retenir.",
        "Start the list": "Commencer la liste",
        "Start the two lists": "Commencer les deux listes",
        "The next list will begin shortly. Remember the new words.": "La liste suivante va commencer. Retenez les nouveaux mots."
    }),
    summary: section({
        "Words recalled": "Mots rappelés",
        "of 15": "sur 15",
        "of 30": "sur 30",
        "run incomplete": "passation incomplète",
        "List 1": "Liste 1",
        "List 2": "Liste 2",
        "Position effects": "Effets de position",
        "Other entries": "Autres saisies",
        "From the other list: ": "De l’autre liste : ",
        "On neither list: ": "Dans aucune liste : ",
        "recalled": "rappelé",
        "Primacy:": "Primauté :",
        "Recency:": "Récence :",
        "pts": "pts",
        "Show the lists": "Afficher les listes",
        "Recalled words are marked; other entries are counted but not kept.": "Les mots rappelés sont marqués ; les autres saisies sont comptées, mais pas conservées.",
        // v0.20.9: the filler task, in sessions with the setting
        "Before each recall you counted backwards in threes for 30 seconds.": "Avant chaque rappel, vous avez compté à rebours de trois en trois pendant 30 secondes.",
        "In this run you entered the words right after each list, without counting backwards.": "Dans cette passation, vous avez saisi les mots juste après chaque liste, sans compter à rebours."
    })
} satisfies TaskRuntimeCopyEntry
