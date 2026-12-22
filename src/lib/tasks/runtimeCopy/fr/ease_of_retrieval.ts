import { section, type TaskRuntimeCopyEntry } from "../types"

// Ease of retrieval (v0.17.4): the chrome of "Remembering and judging"
// (the specification's buttons and steps); the task's texts (the two
// recall instructions, the privacy sentence, both questions and their
// labels) come from easeOfRetrievalMaterials.ts in the device's language
export default {
    instructions: section({
        "Remembering and judging": "Se souvenir et évaluer",
        // the specification's common introduction, verbatim (lower-case du)
        "First you recall a few everyday situations, then you answer two short questions. Write only brief keywords, and no names or confidential details. Your notes are not shown to the class.": "Vous allez d’abord vous rappeler quelques situations du quotidien, puis répondre à deux courtes questions. Notez seulement des mots-clés brefs, sans noms ni détails confidentiels. Vos notes ne sont pas montrées au groupe.",
        "Afterwards, answer according to your impression at this moment. ": "Répondez ensuite selon votre impression du moment. ",
        // in a session; on /try the explanation and the own result follow the task at once
        "The explanation and the results appear once they are released to the whole class.": "L’explication et les résultats s’affichent une fois débloqués pour tout le groupe.",
        "The explanation and your result appear right after the task.": "L’explication et votre résultat s’affichent juste après la tâche."
    }),
    runner: section({
        // the step line: Erinnern → Einschätzen → Abschluss
        "Progress": "Progression",
        "Remember": "Se souvenir",
        "Judge": "Évaluer",
        "Finish": "Fin",
        // the specification's buttons (a no-break space before the dash:
        // on a phone the second line never starts with it)
        "Start the recall phase": "Commencer la phase de rappel",
        "Continue to judging": "Passer à l’évaluation",
        "I can't think of anything else right now – continue": "Rien d’autre ne me vient pour l’instant : continuer",
        "Save answer": "Enregistrer la réponse",
        "Skip question": "Passer la question",
        // the countdown, its announcements and the line after the deadline
        "Seconds left": "Secondes restantes",
        "seconds left": "secondes restantes",
        "Time is up.": "Le temps est écoulé.",
        // the fields' accessible names and the disabled button's hint
        "Situation": "Situation",
        "Available once every field holds at least three characters, or when the time is up.": "Disponible dès que chaque champ contient au moins trois caractères, ou quand le temps est écoulé.",
        "Choose a value first, then save it.": "Choisissez d’abord une valeur, puis enregistrez-la.",
        "Your answers are saved.": "Vos réponses sont enregistrées.",
        // material interface texts (v0.23): the German variant derives them from these keys
        "Your keywords are for you alone. What is kept for the analysis is the number of keywords, the time you needed and your answers on the two scales.": "Vos mots-clés ne servent qu’à vous. Pour l’analyse, on garde seulement leur nombre, le temps que vous avez mis et vos réponses aux deux échelles."
    }),
    summary: section({
        "Availability heuristic: ease of retrieval": "Heuristique de disponibilité : facilité de rappel",
        "Situations requested": "Situations demandées",
        "Keywords entered": "Mots-clés saisis",
        "fields with at least 3 characters": "champs d’au moins 3 caractères",
        "Your self-rating": "Votre auto-évaluation",
        "Ease of recall": "Facilité de rappel",
        "Skipped": "Question passée",
        // the specification's sentence (lower-case du)
        "This is your judgement in this run. The task is not a personality test.": "C’est votre jugement lors de cette passation. Cette tâche n’est pas un test de personnalité.",
        "This device had already started the recall in this session. Such a run is counted apart and is not part of the class results.": "La phase de rappel avait déjà été commencée sur cet appareil pendant cette séance. Une telle passation est comptée à part et n’entre pas dans les résultats du groupe."
    })
} satisfies TaskRuntimeCopyEntry
