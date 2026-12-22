import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German instruction and content note in its
// du-form; the prompts, the feedback, the timeout note, the pause and
// display texts drafted (the masking task's wording where it fits). The
// stream words and the options are the material itself: a German
// device shows the German list, which no entry here may equal
// (tests/emotionalAttentionalBlink.test.ts)
export default {
    instructions: section({
        "Two Highlighted Words": "Dos palabras destacadas",
        // the specification's instruction, verbatim
        "Remember the two bright words in their order. Afterwards choose first the first and then the second bright word. If you did not recognise any word, choose “Don’t know”. Pay attention to both words.": "Memoriza las dos palabras blancas y su orden. Después elige primero la primera palabra blanca y luego la segunda. Si no reconoces ninguna, elige “No lo sé”. Fíjate en las dos palabras.",
        "Words appear one after another very quickly in the middle of a grey field. Most are black; two are bright (white). After each sequence four words appear for each question: press the digit 1–4 or tap the word; 5 or the button below them means “Don’t know”. You have up to 3 seconds per question, and the first choice counts.": "Aparecen palabras muy rápido, una tras otra, en el centro de un recuadro gris. La mayoría son negras; dos son blancas. Después de cada serie aparecen cuatro palabras para cada pregunta: presiona una tecla del 1 al 4 o toca la palabra; el 5 o el botón de debajo significa “No lo sé”. Tienes como máximo 3 segundos por pregunta, y cuenta lo primero que elijas.",
        "First you practise 8 times; afterwards you briefly see the two bright words and your choices. In a classroom session, the explanation and results appear after the instructor releases them.": "Primero haces 8 ensayos de práctica; después de cada uno aparecen un momento las dos palabras blancas y lo que elegiste. En clase, verás la explicación y los resultados cuando tu docente los muestre a todo el grupo.",
        "8 practice trials, then 48 trials in 2 blocks": "8 ensayos de práctica y después 48 ensayos en 2 bloques"
    }),
    runner: section({
        // the example on the instructions page
        "Most words: black": "La mayoría de las palabras: negras",
        "The two words to remember: bright": "Las dos palabras que debes memorizar: blancas",
        // the start screen (the content note: the specification's sentence) and the status line
        "Place your device on a steady surface. Keep the brightness and the display settings unchanged during the task.": "Apoya el dispositivo en un lugar firme. No cambies el brillo ni la configuración de la pantalla durante la tarea.",
        "The task contains words about fear, conflicts and pain. You can skip it.": "La tarea contiene palabras sobre miedo, conflictos y dolor. Puedes omitirla.",
        "Start 8 practice trials": "Empezar 8 ensayos de práctica",
        "Skip task": "Omitir la tarea",
        "Get ready …": "Ya empieza…",
        "Practice trial ": "Ensayo de práctica ",
        " of 8": " de 8",
        "Trial ": "Ensayo ",
        " of 48": " de 48",
        // the two questions (drafted prompts; "Weiß ich nicht" is the specification's)
        "Which was the first bright word?": "¿Cuál era la primera palabra blanca?",
        "Which was the second bright word?": "¿Cuál era la segunda palabra blanca?",
        "Don’t know": "No lo sé",
        // the practice feedback and the timeout note (drafted)
        "First bright word": "Primera palabra blanca",
        "Second bright word": "Segunda palabra blanca",
        "Your choice: ": "Tu elección: ",
        "no answer": "sin respuesta",
        "First bright word: ": "Primera palabra blanca: ",
        "Second bright word: ": "Segunda palabra blanca: ",
        ". Your choice: ": ". Tu elección: ",
        "No answer recorded": "Sin respuesta",
        // the screens
        "The practice is over. 48 trials follow, with a short break after 24, now without the solution.": "Práctica terminada. Ahora vienen 48 ensayos, con una pausa corta después de 24, ya sin la solución.",
        "Start 48 trials": "Empezar los 48 ensayos",
        "Short break. Continue when you are ready.": "Pausa corta. Continúa cuando quieras.",
        "Continue": "Continuar",
        // the display check below 50 frames per second
        "The fast word sequence could not be shown reliably just now. Close other active windows or try the task on another device.": "La serie rápida de palabras no se ha podido mostrar de forma fiable. Cierra otras ventanas activas o prueba la tarea en otro dispositivo.",
        "Turn off power-saving mode.": "Desactiva el modo de ahorro de energía.",
        "Try again": "Volver a intentarlo",
        "Skip today": "Omitir por hoy",
        // the irregular-display notice before block 2 (drafted, no refusal)
        "The fast word sequence ran irregularly just now. Close other windows, turn off power-saving mode and keep this page in front.": "La serie rápida de palabras no se ha mostrado con regularidad. Cierra otras ventanas, desactiva el modo de ahorro de energía y mantén esta página en primer plano.",
        "Continue when you are ready.": "Continúa cuando quieras.",
        // the pause texts (the platform's, with the task's word sequence and the practice repetition)
        "The task paused because the window size, the zoom or the orientation changed during the word sequence. This trial is not counted. Keep the device still and continue when you are ready.": "La tarea se ha puesto en pausa porque cambió el tamaño de la ventana, el zoom o la orientación durante la serie de palabras. Este ensayo no cuenta. Mantén el dispositivo quieto y continúa cuando quieras.",
        "The task paused because the window size, the zoom or the orientation changed during the word sequence. This practice trial will be shown again. Keep the device still and continue when you are ready.": "La tarea se ha puesto en pausa porque cambió el tamaño de la ventana, el zoom o la orientación durante la serie de palabras. Este ensayo de práctica se repetirá. Mantén el dispositivo quieto y continúa cuando quieras.",
        "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.": "La tarea se ha puesto en pausa porque cambió el tamaño de la ventana, el zoom o la orientación. Mantén el dispositivo quieto y continúa cuando quieras.",
        "The task paused because the page was in the background. This trial is not counted. Continue when you are ready.": "La tarea se ha puesto en pausa porque la página quedó en segundo plano. Este ensayo no cuenta. Continúa cuando quieras.",
        "The task paused because the page was in the background. This practice trial will be shown again. Continue when you are ready.": "La tarea se ha puesto en pausa porque la página quedó en segundo plano. Este ensayo de práctica se repetirá. Continúa cuando quieras.",
        "The task paused because the page was in the background. Continue when you are ready.": "La tarea se ha puesto en pausa porque la página quedó en segundo plano. Continúa cuando quieras.",
        // the field not fully on screen before a stream (stageReveal; drafted)
        "The task paused because the grey field was not fully visible. Close anything that covers it and continue when you are ready.": "La tarea se ha puesto en pausa porque el recuadro gris no se veía entero. Cierra lo que lo tape y continúa cuando quieras.",
        // a part starts at the normal page size only (drafted)
        "First zoom out to the normal page size, so that the whole grey field fits on the screen.": "Primero reduce el zoom hasta el tamaño normal de la página, para que todo el recuadro gris quepa en la pantalla.",
        "To continue, set the zoom back to how it was when this block began.": "Para continuar, vuelve a poner el zoom como estaba al empezar este bloque.",
        "Done. Thank you.": "Listo. Gracias."
    }),
    summary: section({
        "Emotional attentional blink: second word target": "Parpadeo atencional emocional: palabra como segundo objetivo",
        "You skipped the task.": "Has omitido la tarea.",
        "Your participation is counted.": "Se ha registrado tu participación.",
        "Second word recognised after a correctly recognised first word, negative minus neutral: at Lag 3": "Segunda palabra reconocida después de reconocer bien la primera, negativas menos neutras: en el lag 3",
        "points, at Lag 8": "puntos, en el lag 8",
        "points. The values describe this run only.": "puntos. Los valores solo describen esta ronda.",
        "The display showed fewer than 50 frames per second, so the fast word sequence could not be shown reliably and the task ended early.": "La pantalla mostró menos de 50 fotogramas por segundo, así que la serie rápida de palabras no se pudo mostrar de forma fiable y la tarea terminó antes de tiempo.",
        "No complete comparison yet. At least 8 trials with a correctly recognised first word are needed in each of the four conditions.": "Todavía no hay una comparación completa. Hacen falta al menos 8 ensayos con la primera palabra bien reconocida en cada una de las cuatro condiciones.",
        "The task was ended early.": "La tarea se terminó antes de tiempo.",
        "Lag 3: negative − neutral": "Lag 3: negativas − neutras",
        "Lag 8: negative − neutral": "Lag 8: negativas − neutras",
        "Difference of the two": "Diferencia entre ambas",
        "points": "puntos",
        "second word given a correct first word": "segunda palabra con la primera correcta",
        "Lag 3 minus Lag 8": "Lag 3 menos lag 8",
        "Technical failures": "Fallos técnicos",
        "of": "de",
        "Your answers per condition: the second word correct among the trials with a correct first word (with the number of these trials), the first word correct, and the second word correct over all valid trials.": "Tus respuestas por condición: la segunda palabra correcta entre los ensayos con la primera correcta (con el número de esos ensayos), la primera palabra correcta y la segunda palabra correcta en todos los ensayos válidos.",
        "Condition": "Condición",
        "2nd | 1st correct": "2.ª | 1.ª correcta",
        "1st word": "1.ª palabra",
        "2nd word": "2.ª palabra",
        "Negative, Lag 3": "Negativas, lag 3",
        "Negative, Lag 8": "Negativas, lag 8",
        "Neutral, Lag 3": "Neutras, lag 3",
        "Neutral, Lag 8": "Neutras, lag 8",
        "“Don’t know”: first word": "“No lo sé”: primera palabra",
        ", second word": ", segunda palabra",
        ". No answer within 3 s: first word": ". Sin respuesta en 3 s: primera palabra",
        "With four options, guessing alone gives about 25 % correct answers; this reference is not an estimate of your own guessing. A trial with a wrong first word is left out of the column “2nd | 1st correct” only; technically invalid trials are not counted.": "Con cuatro opciones, solo adivinando se acierta alrededor del 25 %; esta referencia no es una estimación de lo que adivinaste tú. Un ensayo con la primera palabra incorrecta solo queda fuera de la columna “2.ª | 1.ª correcta”; los ensayos con problemas técnicos no cuentan."
    })
} satisfies TaskRuntimeCopyEntry
