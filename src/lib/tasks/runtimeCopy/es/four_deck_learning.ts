import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the instruction and its
// addition, the pause line, the end sentence, the empty text, the type
// names, the table headers) in lower-case du; the rest drafted for
// review. The decks carry no words; numbers are formatted by the page.
export default {
    instructions: section({
        // the specification's neutral title
        "Four Decks": "Cuatro mazos",
        // the specification's instruction, verbatim
        "You start with 2,000 points. Choose one of the four decks 100 times. Each draw brings points and can also cost points. Try to have as many points as possible at the end. On every draw you can freely decide which deck you choose.": "Empiezas con 2000 puntos. Elige 100 veces uno de los cuatro mazos. Cada carta da puntos y además puede quitarte puntos. Intenta tener el máximo de puntos al final. En cada carta puedes decidir libremente de qué mazo la sacas.",
        // the specification's addition, verbatim
        "The points are hypothetical. A low score has no consequences. The four decks stay available; their rules do not change during your participation.": "Los puntos son hipotéticos. Una puntuación baja no tiene consecuencias. Los cuatro mazos siguen disponibles todo el tiempo y sus reglas no cambian mientras participas.",
        "F, G, H and J choose decks 1 to 4 from left to right; you can also tap or click a deck. After each choice you first see the gain, then the whole result with your new score.": "Con F, G, H y J eliges los mazos 1 a 4, de izquierda a derecha; también puedes tocar un mazo o hacer clic en él. Después de cada elección verás primero la ganancia y luego el resultado completo con tu nueva puntuación.",
        "In a classroom session, the explanation and results appear after the instructor releases them.": "En clase, verás la explicación y los resultados cuando tu docente los muestre a todo el grupo.",
        "2 practice draws, then 100 decisions; about 8–12 minutes, longer at your own pace": "2 cartas de práctica y luego 100 decisiones; entre 8 y 12 minutos, o más si vas a tu ritmo"
    }),
    runner: section({
        // the progress ("Entscheidung 17 von 100") and the score; also the example screen
        "Decision ": "Decisión ",
        " of 100": " de 100",
        "Score ": "Puntuación ",
        // the start screen
        "First, two practice draws from a separate practice deck. They are not scored.": "Primero, dos cartas de práctica de un mazo de práctica aparte. No cuentan.",
        "In the practice, F, G, H or J or a click on the practice deck draws a card.": "En la práctica, sacas una carta con F, G, H o J o haciendo clic en el mazo de práctica.",
        "In the practice, tap the practice deck.": "En la práctica, toca el mazo de práctica.",
        "Start two practice draws": "Empezar la práctica",
        // after a reload
        "Your decisions so far are saved. The task continues where you left off.": "Tus decisiones hasta ahora están guardadas. La tarea sigue donde la dejaste.",
        // the practice
        "Practice draw ": "Carta de práctica ",
        " of 2": " de 2",
        "Practice score ": "Puntuación de práctica ",
        "Practice": "Práctica",
        "Practice deck": "Mazo de práctica",
        // a deck's name for screen readers ("Stapel 2")
        "Deck ": "Mazo ",
        // the keys under the practice deck
        "F G H J": "F G H J",
        // the feedback (the specification's steps)
        "Shown again after an interruption": "Se muestra de nuevo tras una interrupción",
        "Gain ": "Ganancia ",
        "Gain": "Ganancia",
        "Extra loss": "Pérdida adicional",
        "Change": "Variación",
        "New practice score": "Nueva puntuación de práctica",
        "New score": "Nueva puntuación",
        // the specification's line after 30 s without a choice
        "Do you need a break? You can continue here.": "¿Necesitas una pausa? Puedes seguir aquí.",
        // the whole result for screen readers
        ", extra loss ": ", pérdida adicional ",
        ", change ": ", variación ",
        ", new practice score ": ", nueva puntuación de práctica ",
        ", new score ": ", nueva puntuación ",
        // the screen after the practice
        "Now the task begins with 2,000 points and four new decks.": "Ahora empieza la tarea, con 2000 puntos y cuatro mazos nuevos.",
        "The practice deck tells you nothing about the four new decks.": "El mazo de práctica no dice nada sobre los cuatro mazos nuevos.",
        "F, G, H and J choose decks 1 to 4 from left to right; you can also click a deck.": "Con F, G, H y J eliges los mazos 1 a 4, de izquierda a derecha; también puedes hacer clic en un mazo.",
        "Tap a deck to choose it.": "Toca un mazo para elegirlo.",
        "Start 100 decisions": "Empezar las 100 decisiones",
        // the specification's sentence after an end
        "Your decisions so far have been recorded. The full learning comparison needs 100 decisions.": "Se han registrado tus decisiones hasta ahora. Para la comparación completa del aprendizaje hacen falta 100 decisiones.",
        "Done. Thank you.": "Listo. Gracias.",
        // the specification's button and the drafted dialog
        "End task": "Terminar la tarea",
        "End the task now? Your decisions so far are kept, but the full learning comparison needs 100 decisions.": "¿Quieres terminar la tarea ahora? Tus decisiones hasta este momento se conservan, pero para la comparación completa del aprendizaje hacen falta 100 decisiones.",
        "Continue": "Continuar",
        "The question to end the task follows after this feedback.": "Después de este resultado te preguntaremos si quieres terminar."
    }),
    summary: section({
        // the colon that code puts after a number or a name ("Block 1: 8 of 20", "Deck 2: C") is a text of
        // its own, so a language can write it with a space before it (French)
        ": ": ": ",
        // the task's name after the reveal (no IGT on the students' side)
        "Four decks: learning from gains and losses": "Cuatro mazos: aprender de las ganancias y las pérdidas",
        // the specification's sentence
        "Your decisions so far have been recorded. The full learning comparison needs 100 decisions.": "Se han registrado tus decisiones hasta ahora. Para la comparación completa del aprendizaje hacen falta 100 decisiones.",
        "This run follows an earlier start on this device in this session. It is counted apart and is not part of the class results.": "Ya habías empezado esta tarea en este dispositivo durante esta sesión. Este intento se cuenta aparte y no entra en los resultados de la clase.",
        // the own decks with their types (the specification's type names)
        "Your four decks": "Tus cuatro mazos",
        "Each deck had one of four point schedules. Positions and schedules stayed the same for all 100 decisions.": "Cada mazo tenía uno de cuatro esquemas de puntos. Las posiciones y los esquemas no cambiaron en las 100 decisiones.",
        "Deck ": "Mazo ",
        "A: frequent losses, unfavourable": "A: pérdidas frecuentes, desventajoso",
        "B: rare large loss, unfavourable": "B: pérdida grande e infrecuente, desventajoso",
        "C: frequent small losses, favourable": "C: pérdidas pequeñas frecuentes, ventajoso",
        "D: rare medium loss, favourable": "D: pérdida mediana infrecuente, ventajoso",
        "Gain per draw ": "Ganancia por carta ",
        " · extra losses in ten draws ": " · pérdidas adicionales en diez cartas ",
        " · net per ten draws ": " · neto por diez cartas ",
        "Your choices: ": "Tus elecciones: ",
        " of ": " de ",
        // the own curve
        "Your choices from C and D per block": "Tus elecciones de C y D por bloque",
        "Your share of choices from C and D per block": "Tu porcentaje de elecciones de C y D por bloque",
        "Block ": "Bloque ",
        " from C or D": " en C o D",
        " (incomplete block)": " (bloque incompleto)",
        "Show your incomplete curve": "Mostrar tu curva incompleta",
        "Incomplete: only blocks with all 20 decisions have a share. This curve is in no class figure.": "Incompleto: solo los bloques con las 20 decisiones tienen porcentaje. Esta curva no aparece en ningún gráfico de la clase.",
        // the tiles
        "Block 5 minus block 1": "Bloque 5 menos bloque 1",
        "percentage points": "puntos porcentuales",
        "share of choices from C and D": "porcentaje de elecciones de C y D",
        "Net choice score": "Puntuación neta",
        "choices from C and D minus A and B, from −100 to +100": "elecciones de C y D menos A y B, de −100 a +100",
        "Final score": "Puntuación final",
        "game points": "puntos de juego",
        "after ": "tras ",
        " decisions": " decisiones",
        " decision": " decisión",
        "Extra losses": "Pérdidas adicionales",
        "in ": "en ",
        " draws": " cartas",
        " draw": " carta",
        "Switches": "Cambios de mazo",
        "between consecutive decisions": "entre decisiones seguidas",
        "These values describe this one run. Single gains and the final total can turn out favourable or unfavourable by chance; they are not a diagnosis or a grade.": "Estos valores describen solo este intento. Las ganancias sueltas y el total final pueden salir favorables o desfavorables por azar; no son un diagnóstico ni una nota.",
        // the projector's panel after the reveal (the specification's table headers)
        "Every student had the four deck types at their own positions 1 to 4 (24 balanced orders); their personal result shows their own. Within every ten draws from a deck the extra losses came in a random order.": "Cada estudiante tenía los cuatro tipos de mazo en sus propias posiciones del 1 al 4 (24 órdenes equilibrados); el resultado personal muestra las suyas. Dentro de cada diez cartas de un mazo, las pérdidas adicionales aparecían en orden aleatorio.",
        "Type": "Tipo",
        "Gain on every draw": "Ganancia en cada carta",
        "Extra losses in ten own draws": "Pérdidas adicionales cada diez cartas del mazo",
        "Net / ten draws": "Neto / diez cartas",
        "Mean net / draw over a full cycle": "Neto medio por carta en un ciclo completo",
        "Always A or always B: ": "Siempre A o siempre B: ",
        " points after 100 draws; always C or always D: ": " puntos tras 100 cartas; siempre C o siempre D: ",
        " points (start: ": " puntos (inicio: "
    })
} satisfies TaskRuntimeCopyEntry
