import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (title, intro, the size-check
// message, the question, "Gesehen" / "Nicht gesehen", the instruction
// before the test, the insufficiency line and the resolution) in its
// wording with lower-case du; the object names are German on every device
export default {
    instructions: section({
        // the specification's neutral title and intro, verbatim (lower-case du)
        "A Room and Its Objects": "Une pièce et ses objets",
        "Look at the room carefully. A few short tasks follow.": "Regardez attentivement la pièce. Quelques courtes tâches suivent ensuite.",
        // the size check takes its buttons only; F and J answer the digits and the objects (the keys only where a keyboard is likely)
        "First a short size check shows how large the room will appear; answer it with the buttons on the screen.": "D’abord, une courte vérification montre la taille à laquelle la pièce s’affichera ; répondez avec les boutons à l’écran.",
        "Later you answer with two buttons on the screen or with the keys F and J.": "Plus tard, vous répondez avec deux boutons à l’écran ou avec les touches F et J.",
        "Later you answer with two buttons on the screen.": "Plus tard, vous répondez avec deux boutons à l’écran.",
        "Keep this page in front while the room is shown: if the page is hidden, another window comes to the front or the view changes, the run ends. In a classroom session, the explanation and results appear after the instructor releases them.": "Gardez cette page au premier plan pendant l’affichage de la pièce : si la page est masquée, si une autre fenêtre passe au premier plan ou si l’affichage change, la passation s’arrête. En séance, l’explication et les résultats s’affichent une fois débloqués pour tout le groupe.",
        "A size check, a room for 30 seconds, then a few short tasks": "Une vérification de taille, une pièce pendant 30 secondes, puis quelques courtes tâches"
    }),
    runner: section({
        "Seen: left button. Not seen: right button.": "Vu : bouton de gauche. Pas vu : bouton de droite.",
        "Not seen: left button. Seen: right button.": "Pas vu : bouton de gauche. Vu : bouton de droite.",
        "Seen: left button or F. Not seen: right button or J.": "Vu : bouton de gauche ou F. Pas vu : bouton de droite ou J.",
        "Not seen: left button or F. Seen: right button or J.": "Pas vu : bouton de gauche ou F. Vu : bouton de droite ou J.",
        // the size check
        "Before the start: a short size check.": "Avant de commencer : une courte vérification de taille.",
        "The room will be shown at this size. Can you clearly make out both objects?": "La pièce s’affichera à cette taille. Distinguez-vous nettement les deux objets ?",
        // the specification's message, verbatim (lower-case du)
        "Please use a larger view or turn your device.": "Agrandissez l’affichage ou tournez votre appareil.",
        "Please zoom the page back to its normal size before you start.": "Remettez la page à sa taille normale avant de commencer.",
        "I can clearly make out both": "Je distingue nettement les deux",
        "Not clearly": "Pas nettement",
        // the screen before the picture
        "The room will now be shown for 30 seconds. Look at it carefully.": "La pièce va maintenant s’afficher pendant 30 secondes. Regardez-la attentivement.",
        "Then ten digits follow, one every 3 seconds. Decide for each digit whether it is even or odd.": "Ensuite viennent dix chiffres, un toutes les 3 secondes. Pour chaque chiffre, indiquez s’il est pair ou impair.",
        "Even: left button or F. Odd: right button or J.": "Pair : bouton de gauche ou F. Impair : bouton de droite ou J.",
        "Even: left button. Odd: right button.": "Pair : bouton de gauche. Impair : bouton de droite.",
        "Keep this page in front while the room is shown; otherwise the run ends.": "Gardez cette page au premier plan pendant l’affichage de la pièce ; sinon, la passation s’arrête.",
        "Show the room": "Afficher la pièce",
        // the picture's neutral accessible name
        "Picture of a room": "Image d’une pièce",
        // the digits
        "Even or odd?": "Pair ou impair ?",
        "even": "pair",
        "odd": "impair",
        // the test
        "Object ": "Objet ",
        " of 16": " sur 16",
        // the specification's question and buttons
        "Was this object visible in the picture?": "Cet objet était-il visible sur l’image ?",
        "Seen": "Vu",
        "Not seen": "Pas vu",
        // the specification's instruction before the test, verbatim (lower-case du)
        "Decide for each object whether it was visible in the picture. Answer from memory. You cannot look at the picture again now.": "Pour chaque objet, indiquez s’il était visible sur l’image. Répondez de mémoire. Vous ne pouvez plus revoir l’image.",
        "You have up to 6 seconds for each object.": "Vous avez jusqu’à 6 secondes par objet.",
        "Start": "Commencer",
        // the neutral pages after an interruption
        "The page was in the background or another window was in front. This object is not counted and will not be shown again. Continue when you are ready.": "La page était en arrière-plan ou une autre fenêtre était au premier plan. Cet objet ne compte pas et ne sera pas présenté de nouveau. Continuez quand vous voulez.",
        "Continue": "Continuer",
        "Run interrupted": "Passation interrompue",
        "While the room was shown, the page was hidden, another window came to the front or the view changed. This run is saved as interrupted and is not part of the class results; the room will not be shown again.": "Pendant l’affichage de la pièce, la page a été masquée, une autre fenêtre est passée au premier plan ou l’affichage a changé. Cette passation est enregistrée comme interrompue et n’entre pas dans les résultats du groupe ; la pièce ne sera pas affichée de nouveau.",
        "OK": "OK",
        "Done. Thank you.": "Terminé, merci."
    }),
    summary: section({
        "Schema-guided scene memory: what was in the office?": "Mémoire de scène guidée par les schémas : qu’y avait-il dans le bureau ?",
        "Run interrupted: while the room was shown, the page was hidden, another window came to the front or the view changed. This run is not evaluated and is not part of the class results.": "Passation interrompue : pendant l’affichage de la pièce, la page a été masquée, une autre fenêtre est passée au premier plan ou l’affichage a changé. Cette passation n’est pas analysée et n’entre pas dans les résultats du groupe.",
        "This run repeats an earlier start on this device. It is counted apart and is not part of the class results.": "La tâche avait déjà été commencée sur cet appareil. Cette passation est comptée à part et n’entre pas dans les résultats du groupe.",
        "Your difference in false recognitions (missing office-typical minus missing unusual objects): ": "Votre écart de fausses reconnaissances (objets typiques d’un bureau manquants moins objets inhabituels manquants) : ",
        " points.": " points.",
        "With four objects per kind, this value moves in coarse steps and is very uncertain.": "Avec quatre objets par type, cette valeur évolue par paliers grossiers et reste très incertaine.",
        // the specification's sentence, verbatim
        "Answers to several objects are missing for the comparison.": "Pour la comparaison, il manque des réponses pour plusieurs objets.",
        // the four cells
        "In the picture: judged as seen": "Présents sur l’image : réponse « vu »",
        "Not in the picture: judged as seen": "Absents de l’image : réponse « vu »",
        "Office-typical objects": "Objets typiques d’un bureau",
        "Unusual objects": "Objets inhabituels",
        " of ": " sur ",
        "no valid answer": "aucune réponse valide",
        "No answer in time:": "Pas de réponse à temps :",
        " of 16": " sur 16",
        "Not counted after an interruption:": "Réponses non comptées après une interruption :",
        // the specification's resolution, verbatim; both pictures (also the projector panel) and the solution by form
        "The two pictures contained different objects. This makes it possible to compare, for each object, how often it was remembered when it was actually present or absent.": "Les deux images contenaient des objets différents. On peut ainsi comparer, pour chaque objet, combien de fois il a été « vu » selon qu’il était réellement présent ou absent.",
        "Picture A": "Image A",
        "Picture B": "Image B",
        "your picture": "votre image",
        "Office-typical: ": "Typiques d’un bureau : ",
        "Unusual: ": "Inhabituels : ",
        "Object": "Objet",
        "In picture": "Sur l’image",
        "Shaded rows: objects in your picture. Bold answers: judged as seen although the object was missing from your picture.": "Lignes colorées : objets présents sur votre image. Réponses en gras : « vu » alors que l’objet ne figurait pas sur votre image.",
        "Your answer": "Votre réponse",
        "office-typical": "typique d’un bureau",
        "unusual": "inhabituel",
        "Seen": "Vu",
        "Not seen": "Pas vu",
        "No answer in time": "Pas de réponse à temps",
        "Not counted (interruption)": "Non comptée (interruption)",
        "not asked": "non demandé"
    })
} satisfies TaskRuntimeCopyEntry
