import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Digit Memory Span": "Amplitud de dígitos",
        // two sequences per length (2.0)
        "You will see short digit sequences, one digit at a time. Remember the digits and their order.": "Verás series cortas de dígitos, que aparecen de uno en uno. Memoriza los dígitos y el orden en que aparecen.",
        "When the response field appears, enter the entire sequence using the on-screen buttons. Tap Delete last digit to correct a mistake. Tap Submit when you are ready.": "Cuando aparezca el campo de respuesta, escribe la serie completa con los botones de la pantalla. Si te equivocas, toca “Borrar el último dígito”. Cuando termines, toca “Enviar”.",
        "When the response field appears, enter the entire sequence using your keyboard or the on-screen buttons. Use Delete last digit or Backspace to correct a mistake. Press Submit or Enter when you are ready.": "Cuando aparezca el campo de respuesta, escribe la serie completa con las teclas numéricas o con los botones de la pantalla. Para corregir un error, usa “Borrar el último dígito” o la tecla Retroceso. Para confirmar, usa “Enviar” o Enter.",
        "When time runs out, the sequence entered so far will be scored automatically. Please do not take notes. You will receive two different sequences at each length.": "Si se acaba el tiempo, cuenta lo que hayas escrito hasta ese momento. No anotes nada. De cada longitud verás dos series distintas.",
        "In one direction you enter the digits in the same order, in the other in reverse order. Each direction starts with a short practice sequence.": "En una parte escribes los dígitos en el mismo orden; en la otra, en orden inverso. Cada parte empieza con una serie corta de práctica.",
        "You enter the digits in the same order. A short practice sequence comes first.": "Escribes los dígitos en el mismo orden. Primero hay una serie corta de práctica.",
        "You enter the digits in reverse order. A short practice sequence comes first.": "Escribes los dígitos en orden inverso. Primero hay una serie corta de práctica.",
        // one sequence per length (1.0), as before v0.13.1
        "You will see short digit sequences one digit at a time.": "Verás series cortas de dígitos, que aparecen de uno en uno.",
        "Some trials ask you to repeat them ": "En algunos ensayos tienes que repetirlas en ",
        "forward": "orden directo",
        "; others ask you to repeat them ": "; en otros, en ",
        "backward": "orden inverso",
        "After each sequence, enter the digits using the on-screen keypad or your number keys, then tap ": "Después de cada serie, escribe los dígitos con el teclado en pantalla o con las teclas numéricas y luego toca ",
        "After each sequence, enter the digits by tapping the on-screen keypad, then tap ": "Después de cada serie, escribe los dígitos con el teclado en pantalla y luego toca ",
        " or press ": " o presiona ",
        "Enter": "Enter",
        // matches the runner's Submit button label so the instructions
        // name the button the student will actually see
        "Submit": "Enviar"
    }, {
        "Total sequences: up to ": "Series en total: hasta "
    }),
    runner: section({
        "Enter the digits in the same order. Example: 4–1–8 becomes 4–1–8.": "Escribe los dígitos en el mismo orden. Ejemplo: si ves 4–1–8, escribes 4–1–8.",
        "Enter the digits in reverse order. Example: 6–2 becomes 2–6.": "Escribe los dígitos en orden inverso. Ejemplo: si ves 6–2, escribes 2–6.",
        "First a practice sequence. It is not scored.": "Primero, una serie de práctica. No cuenta.",
        "Start practice": "Empezar la práctica",
        "Practice complete.": "Práctica terminada.",
        "Start this direction": "Empezar esta parte",
        "Recall forward": "Repite en orden directo",
        "Recall backward": "Repite en orden inverso",
        "Same order as shown.": "En el mismo orden en que aparecieron.",
        "Reverse order: the last digit first.": "Orden inverso: el último dígito primero.",
        "Enter the entire sequence": "Escribe la serie completa",
        "Delete last digit": "Borrar el último dígito",
        "I do not remember": "No me acuerdo",
        "Enter a sequence or choose I do not remember.": "Escribe una serie o elige “No me acuerdo”.",
        "Sequence complete – submit now or correct it.": "Serie completa: envíala ahora o corrígela.",
        "Time is up; response recorded.": "Tiempo agotado; respuesta guardada.",
        "Paused.": "En pausa.",
        "The sequence was interrupted. A new sequence of the same length follows.": "La serie se ha interrumpido. Ahora viene otra de la misma longitud.",
        "The sequence was interrupted again. This direction ends here.": "La serie se ha vuelto a interrumpir. Esta parte termina aquí."
    }),
    summary: section({
        "Correct Sequences": "Series correctas",
        "Timeouts and Replacements": "Tiempo agotado y series sustituidas",
        "Correct by Length": "Correctas por longitud",
        "no sequence correct": "ninguna serie correcta",
        "longest length mastered": "longitud máxima alcanzada",
        "not administered": "no realizada",
        "incomplete: provisional": "sin terminar: provisional",
        "below ": "menos de ",
        "at least ": "al menos ",
        "Forward: ": "Directo: ",
        "Backward: ": "Inverso: ",
        "Time ran out: ": "Tiempo agotado: ",
        "Replaced sequences: ": "Series sustituidas: "
    }, {
        " of ": " de "
    })
} satisfies TaskRuntimeCopyEntry
