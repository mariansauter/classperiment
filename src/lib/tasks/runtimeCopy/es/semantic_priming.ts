import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Word or Nonword?": "¿Palabra o no palabra?",
        "You will briefly see two strings of letters, one after the other. Decide only for the second string whether it is a real word.": "Verás brevemente dos cadenas de letras, una tras otra. Solo tienes que decidir si la segunda es una palabra que existe.",
        "Look at the plus sign in the middle. First a word appears briefly, then the string you respond to. Choose Word if this second string is a real word. Choose Nonword if it is not a real word. Respond as fast and as accurately as you can. There is nothing to remember.": "Mira el signo + del centro. Primero aparece brevemente una palabra y luego la cadena de letras a la que respondes. Elige “Palabra” si esta segunda cadena es una palabra que existe. Elige “No palabra” si no lo es. Responde lo más rápido posible y sin equivocarte. No tienes que memorizar nada.",
        "Use the left button for Word and the right button for Nonword.": "Usa el botón izquierdo para “Palabra” y el derecho para “No palabra”.",
        "Place one finger on F for Word and one on J for Nonword.": "Pon un dedo en la F para “Palabra” y otro en la J para “No palabra”.",
        "First come 12 practice trials with feedback. Then 96 test trials follow.": "Primero hay 12 ensayos de práctica con aviso de acierto o error. Después vienen 96 ensayos que cuentan.",
        "Total trials: 96 in 3 blocks": "Ensayos en total: 96 en 3 bloques",
        "Word": "Palabra", "Nonword": "No palabra", "Left": "Izquierda", "Right": "Derecha",
        // the example of the preview: a word, then a nonword (in neither material)
        "pillow": "almohada", "marpel": "marpel"
    }),
    runner: section({
        "First come 12 practice trials with feedback. Then 96 test trials follow.": "Primero hay 12 ensayos de práctica con aviso de acierto o error. Después vienen 96 ensayos que cuentan.",
        "Start practice": "Empezar la práctica",
        "Skip today": "Omitir por hoy",
        "Practice": "Práctica",
        "Correct": "Correcto",
        "Too slow": "Demasiado tarde",
        "Wrong – word": "Incorrecto: era una palabra",
        "Wrong – nonword": "Incorrecto: no era una palabra",
        "The task paused while the page was in the background. Continue when you are ready.": "La tarea se ha puesto en pausa mientras la página estaba en segundo plano. Continúa cuando quieras.",
        "The practice is over. In the test there is no feedback after single answers. The keys and buttons stay the same.": "Práctica terminada. A partir de aquí ya no habrá aviso de acierto o error después de cada respuesta. Las teclas y los botones no cambian.",
        "Start test": "Empezar la tarea",
        "Please check the mapping: F / left means Word; J / right means Nonword.": "Comprueba la asignación: F / izquierda es “Palabra”; J / derecha es “No palabra”.",
        "Repeat practice once": "Repetir la práctica una vez",
        "The task does not fit safely today. You can follow the class discussion.": "Por hoy dejamos aquí la tarea. Puedes seguir lo que se comente en clase.",
        "Short break. Continue when you are ready.": "Pausa corta. Continúa cuando quieras.",
        "Continue": "Continuar",
        "Done. Thank you.": "Listo. ¡Gracias!",
        "Word": "Palabra", "Nonword": "No palabra", "Left": "Izquierda", "Right": "Derecha",
        // the example of the preview: a word, then a nonword (in neither material)
        "pillow": "almohada", "marpel": "marpel",
        "Block ": "Bloque ",
        " of 3": " de 3",
        " of 96": " de 96",
        " of 12": " de 12",
        "Trial ": "Ensayo "
    }),
    summary: section({
        "Semantic priming": "Priming semántico",
        "Priming effect": "Efecto de priming",
        "unrelated − related": "no relacionadas − relacionadas",
        "run skipped": "ronda omitida",
        "practice not passed": "práctica no superada",
        "too few usable responses": "muy pocas respuestas utilizables",
        "accuracy below 80 %": "precisión inferior al 80 %",
        "Related": "Relacionadas",
        "Unrelated": "No relacionadas",
        "Accuracy": "Precisión",
        "Accuracy:": "Precisión:",
        "Nonwords": "No palabras",
        "Overall accuracy": "Precisión global",
        "Timeouts: ": "Sin respuesta: "
    })
} satisfies TaskRuntimeCopyEntry
