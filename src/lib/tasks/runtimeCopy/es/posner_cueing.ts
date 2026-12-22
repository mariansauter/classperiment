import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Posner Cueing Task": "Tarea de señalización de Posner",
        "Keep your eyes on the center cross ": "Mantén la mirada en la cruz del centro ",
        "Two boxes will appear on the screen. Before the target appears, you will see a brief flash (a cue).": "Verás dos recuadros en la pantalla. Antes del objetivo hay un parpadeo breve (una señal).",
        "Sometimes the left or right box will flash.": "A veces parpadea el recuadro izquierdo o el derecho.",
        "Sometimes both boxes will flash at the same time.": "A veces parpadean los dos recuadros a la vez.",
        "Shortly after, a triangle (the target) appears in one of the boxes, pointing up or down. Press the key for its direction; the box it appears in does not matter.": "Poco después aparece en uno de los recuadros un triángulo (el objetivo) que apunta hacia arriba o hacia abajo. Presiona la tecla correspondiente a esa dirección; no importa en qué recuadro aparezca.",
        "Shortly after, a triangle (the target) appears in one of the boxes, pointing up or down. Tap the button for its direction; the box it appears in does not matter.": "Poco después aparece en uno de los recuadros un triángulo (el objetivo) que apunta hacia arriba o hacia abajo. Toca el botón correspondiente a esa dirección; no importa en qué recuadro aparezca.",
        "▲ Up": "▲ Arriba",
        "▼ Down": "▼ Abajo",
        // 1.2 (v0.29.0): the central arrow's instructions; the rule names 3 out of 4 at 75 %,
        // "half" at 50 %, else the percentage
        "Keep your eyes on the center of the screen the whole time, also while the arrow is shown.": "Mantén la mirada en el centro de la pantalla todo el tiempo, incluso mientras se ve la flecha.",
        "Two boxes will appear on the screen. Before the target appears, the cross in the center turns into an arrow that points to the left or the right box.": "Verás dos recuadros en la pantalla. Antes de que aparezca el objetivo, la cruz del centro se convierte en una flecha que apunta al recuadro izquierdo o al derecho.",
        "In 3 out of 4 trials, the arrow points to the box in which the triangle appears.": "En 3 de cada 4 ensayos, la flecha apunta al recuadro en el que aparece el triángulo.",
        "The arrow points to the box with the triangle in only half of the trials, so it does not help you predict the box.": "La flecha apunta al recuadro del triángulo solo en la mitad de los ensayos, así que no te ayuda a saber en qué recuadro aparecerá.",
        // fragments around the percentage ("In about " 85 " % of the trials, ..."), read as one sentence
        "In about ": "En aproximadamente el ",
        " % of the trials, the arrow points to the box in which the triangle appears.": " % de los ensayos, la flecha apunta al recuadro en el que aparece el triángulo."
    }),
    summary: section({
        "Invalid - Valid": "Inválida - Válida",
        "Valid RT": "TR con señal válida",
        "Invalid RT": "TR con señal inválida",
        "Neutral RT": "TR con señal neutra"
    })
} satisfies TaskRuntimeCopyEntry
