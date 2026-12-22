import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Donders Response Types": "Tipos de reacción de Donders",
        "You will complete three short blocks:": "Vas a hacer tres bloques cortos:",
        "Simple RT:": "TR simple:",
        " press J (or Space) as soon as the blue circle appears. Other keys do nothing.": " presiona J (o la barra espaciadora) en cuanto aparezca el círculo azul. Las demás teclas no hacen nada.",
        " tap the right (Go) button as soon as the blue circle appears. The left button does nothing.": " toca el botón derecho (Go) en cuanto aparezca el círculo azul. El botón izquierdo no hace nada.",
        "Go / No-Go:": "Go / No-Go:",
        " press J for the blue circle. Do not press anything for the orange circle.": " presiona J cuando aparezca el círculo azul. Si el círculo es naranja, no presiones nada.",
        " tap the right (Go) button for the blue circle. Do not tap anything for the orange circle.": " toca el botón derecho (Go) cuando aparezca el círculo azul. Si el círculo es naranja, no toques nada.",
        "Choice RT:": "TR de elección:",
        " press F for a left arrow (<) and J for a right arrow (>).": " presiona F si la flecha apunta a la izquierda (<) y J si apunta a la derecha (>).",
        " tap the left button for a left arrow (<) and the right button for a right arrow (>).": " toca el botón izquierdo si la flecha apunta a la izquierda (<) y el derecho si apunta a la derecha (>).",
        "Each block starts with a short practice round that is not scored.": "Cada bloque empieza con una ronda corta de práctica que no cuenta."
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Blue circle → Go. Orange circle → do nothing.": "Círculo azul → Go. Círculo naranja → no respondas.",
        "< → left, > → right.": "< → izquierda, > → derecha."
    }),
    summary: section(
        {
            "Choice: ": "Elección: ",
            "No-Go: ": "No-Go: "
        },
        {
            // the shared "Cost: " entry is a runner entry; the result tiles need their own
            "Cost: ": "Costo: "
        }
    )
} satisfies TaskRuntimeCopyEntry
