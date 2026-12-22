import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Letter Search": "Recherche de lettres",
        "Each screen shows one T among several Ls. The T lies on its side.": "Chaque image montre un T parmi plusieurs L. Le T est couché sur le côté.",
        "Find the T and decide which way its stem points.": "Trouvez le T et indiquez de quel côté pointe son pied.",
        "Stem points left": "Pied vers la gauche",
        "Press F": "Appuyez sur F",
        "Tap the left button": "Appuyez sur le bouton de gauche",
        "Stem points right": "Pied vers la droite",
        "Press J": "Appuyez sur J",
        "Tap the right button": "Appuyez sur le bouton de droite",
        "Answer as quickly as you can without making mistakes.": "Répondez le plus vite possible, en évitant les erreurs.",
        "A short message appears after a wrong or late answer.": "Un court message s’affiche après une réponse fausse ou trop tardive.",
        "Look at the cross in the middle before each screen.": "Avant chaque image, regardez la croix au centre.",
        "Rest your thumbs on the outer half of the two buttons and hold your phone the same way until the end.": "Posez les pouces sur la moitié extérieure des deux boutons et tenez votre téléphone de la même façon jusqu’à la fin.",
        "Keep your fingers on F and J.": "Gardez les doigts sur F et J.",
        "There are no breaks.": "Il n’y a pas de pause."
    }),
    // the Preview is rewritten with the runner table, so its chip labels
    // ("Stem left/right") live here too
    runner: section({
        "Too slow": "Trop tard",
        "One last question": "Une dernière question",
        "In which quarter did the T appear most often?": "Dans quel quart de l’écran le T est-il apparu le plus souvent ?",
        "Choose that quarter. If you are not sure, guess.": "Choisissez ce quart. En cas de doute, répondez au hasard.",
        "How sure are you?": "Quel est votre degré de certitude ?",
        "I guessed": "J’ai répondu au hasard",
        "I had a feeling": "J’avais une intuition",
        "I am fairly sure": "Je crois bien le savoir",
        "Top left quarter": "Quart en haut à gauche",
        "Top right quarter": "Quart en haut à droite",
        "Bottom left quarter": "Quart en bas à gauche",
        "Bottom right quarter": "Quart en bas à droite",
        "Stem left": "Pied à gauche",
        "Stem right": "Pied à droite"
    }),
    summary: section({
        "Your Advantage, Part 1": "Votre avantage, partie 1",
        "Other quarters minus your frequent quarter": "Autres quarts moins votre quart fréquent",
        "Frequent Quarter": "Quart fréquent",
        "Other Quarters": "Autres quarts",
        "Part 1": "Partie 1",
        "Advantage, Part 2": "Avantage, partie 2",
        "All quarters equally often": "Quarts équiprobables",
        "Your Frequent Quarter": "Votre quart fréquent",
        // exact text node including its trailing space; the quarter name
        // follows in its own span
        "Your answer: ": "Votre réponse : ",
        "No answer": "Pas de réponse",
        "Top left": "En haut à gauche",
        "Top right": "En haut à droite",
        "Bottom left": "En bas à gauche",
        "Bottom right": "En bas à droite",
        "Too many errors for a reliable effect": "Trop d’erreurs pour un effet fiable"
    })
} satisfies TaskRuntimeCopyEntry
