import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Similar shapes, similar expectations": "Formas parecidas, expectativas parecidas",
        // the specification's introduction, verbatim
        "Watch what happens after the circles. For each circle, estimate how likely it is that a star appears afterwards. You learn the relations from the events on the screen. The events do not depend on your answer.": "Observa qué pasa después de los círculos. En cada círculo, estima qué probabilidad hay de que después aparezca una estrella. Las relaciones las aprendes de lo que ves en la pantalla. Lo que pasa no depende de tu respuesta.",
        "Tap or click one of the eleven percentages from 0 to 100 %, or move to it with the arrow keys and press Enter. Your first choice counts.": "Toca o haz clic en uno de los once porcentajes, de 0 a 100 %, o elígelo con las flechas del teclado y presiona Enter. Cuenta la primera opción que elijas.",
        "In a classroom session, the explanation and results appear after the instructor releases them.": "En clase, verás la explicación y los resultados cuando tu docente los muestre a todo el grupo.",
        "2 practice runs, a learning phase with 32 circles, then a test with 28 comparisons": "2 ensayos de práctica, una fase de aprendizaje con 32 círculos y luego una prueba con 28 comparaciones"
    }),
    runner: section({
        // the specification's questions, scale ends and outcome texts
        "How likely is a star to appear now?": "¿Qué probabilidad hay de que ahora aparezca una estrella?",
        "How likely would a star be with this circle?": "Con este círculo, ¿qué probabilidad habría de que apareciera una estrella?",
        "0 % – certainly no star": "0 %: seguro que no hay estrella",
        "100 % – certainly a star": "100 %: seguro que hay estrella",
        "Star appeared": "Aparece una estrella",
        "No star": "Sin estrella",
        "Your choice is saved.": "Se ha guardado tu elección.",
        // the start screen
        "First, two practice runs with a square. They are not scored.": "Primero, dos ensayos de práctica con un cuadrado. No cuentan.",
        "Tap or click a percentage, or move to it with the arrow keys and press Enter.": "Toca o haz clic en un porcentaje, o elígelo con las flechas del teclado y presiona Enter.",
        "The circle and the scale did not fully fit on the screen. Check the window size and the zoom, then start again.": "El círculo y la escala no cabían enteros en la pantalla. Comprueba el tamaño de la ventana y el zoom y vuelve a empezar.",
        // the specification's buttons
        "Try the procedure": "Probar cómo funciona",
        "Start the learning phase": "Empezar el aprendizaje",
        "Start the test": "Empezar la prueba",
        "Skip task": "Omitir la tarea",
        "Continue": "Continuar",
        // the progress lines (the specification's "Vergleich 1 von 28"; the others drafted)
        "Practice run ": "Ensayo de práctica ",
        " of 2": " de 2",
        "Trial ": "Ensayo ",
        " of 32": " de 32",
        "Comparison ": "Comparación ",
        " of 28": " de 28",
        // the screens (drafted; the transition text is the specification's, verbatim)
        "The practice paused because the page was in the background or another window was in front. This practice run is shown again.": "La práctica se ha puesto en pausa porque la página estaba en segundo plano o había otra ventana delante. Este ensayo de práctica se repetirá.",
        "The practice is over. Now the learning phase with circles follows.": "Práctica terminada. Ahora viene la fase de aprendizaje con círculos.",
        "Watch what happens after each circle and estimate each time how likely a star is to appear. Keep the page in front until the end and do not change the window size or the zoom.": "Observa qué pasa después de cada círculo y estima cada vez qué probabilidad hay de que aparezca una estrella. Mantén la página en primer plano hasta el final y no cambies el tamaño de la ventana ni el zoom.",
        "Now you will see known and new circle sizes. Estimate how likely a star would be for this size. You will not get any feedback about the event.": "Ahora verás tamaños de círculo conocidos y nuevos. Estima qué probabilidad habría de una estrella con este tamaño. Esta vez no verás si aparece o no la estrella.",
        "Run interrupted": "Ronda interrumpida",
        "The page was in the background, another window was in front, or the window size or zoom changed. This run therefore ends here; its curve is not part of the class results.": "La página ha estado en segundo plano, otra ventana se ha puesto delante o han cambiado el tamaño de la ventana o el zoom. Por eso esta ronda termina aquí, y su curva no entra en los resultados de la clase.",
        "Done. Thank you.": "Listo. ¡Gracias!",
        // the end dialog
        "The task will be skipped and this run stays incomplete. Skip the task?": "Si omites la tarea, esta ronda queda incompleta. ¿Quieres omitir la tarea?",
        "The question follows after this trial.": "Al acabar este ensayo te preguntaremos si quieres omitir la tarea."
    }),
    summary: section({
        "Discrimination and generalization: judging similar circles": "Discriminación y generalización: juzgar círculos parecidos",
        "You skipped the task.": "Has omitido la tarea.",
        "You ended the task early. This run has no complete test curve.": "Has terminado la tarea antes de tiempo. Esta ronda no tiene una curva de prueba completa.",
        "The run was interrupted: the page was in the background, another window was in front, or the window size or zoom changed. Its curve is not part of the class results; your values describe this run only.": "La ronda se ha interrumpido: la página ha estado en segundo plano, otra ventana se ha puesto delante o han cambiado el tamaño de la ventana o el zoom. Su curva no entra en los resultados de la clase; tus valores describen solo esta ronda.",
        "This run follows an earlier start on this device (a repeated learning experience). It is counted apart and is not part of the class results.": "Ya habías empezado esta tarea en este dispositivo (el aprendizaje se repite). Esta ronda se cuenta aparte y no entra en los resultados de la clase.",
        // the contingencies and the names, after the test
        "In the learning phase only two sizes appeared. For you the small circle (40 px) was always followed by the star, 16 of 16 times; the large circle (130 px) never, 0 of 16 times.": "En la fase de aprendizaje solo aparecieron dos tamaños. En tu caso, después del círculo pequeño (40 px) apareció siempre la estrella, 16 de 16 veces; después del grande (130 px), nunca, 0 de 16 veces.",
        "In the learning phase only two sizes appeared. For you the large circle (130 px) was always followed by the star, 16 of 16 times; the small circle (40 px) never, 0 of 16 times.": "En la fase de aprendizaje solo aparecieron dos tamaños. En tu caso, después del círculo grande (130 px) apareció siempre la estrella, 16 de 16 veces; después del pequeño (40 px), nunca, 0 de 16 veces.",
        // a skipped or early-ended run: the planned design, not what it showed
        "In the full learning phase only two sizes appear. For your run the star was planned after the small circle (40 px) every time, 16 of 16 times, and after the large circle (130 px) never, 0 of 16 times.": "En la fase de aprendizaje completa solo aparecen dos tamaños. En tu ronda, la estrella estaba prevista siempre después del círculo pequeño (40 px), 16 de 16 veces, y nunca después del grande (130 px), 0 de 16 veces.",
        "In the full learning phase only two sizes appear. For your run the star was planned after the large circle (130 px) every time, 16 of 16 times, and after the small circle (40 px) never, 0 of 16 times.": "En la fase de aprendizaje completa solo aparecen dos tamaños. En tu ronda, la estrella estaba prevista siempre después del círculo grande (130 px), 16 de 16 veces, y nunca después del pequeño (40 px), 0 de 16 veces.",
        "The circle followed by the star is called CS+, the other one CS−. Telling the two apart is discrimination. In the test five new sizes in between were added; carrying an expectation over to similar sizes is generalization. The new sizes had no set probability of a star: there is no right or wrong answer for them.": "El círculo que iba seguido de la estrella se llama CS+ (en muchos manuales en español, EC+), y el otro, CS−. Distinguir entre los dos es la discriminación. En la prueba se añadieron cinco tamaños nuevos intermedios; trasladar una expectativa a tamaños parecidos es la generalización. Los tamaños nuevos no tenían una probabilidad fija de estrella: con ellos no hay respuestas correctas ni incorrectas.",
        "Learning criterion (last 8 learning trials)": "Criterio de aprendizaje (últimos 8 ensayos de aprendizaje)",
        "Reached.": "Alcanzado.",
        "Not reached.": "No alcanzado.",
        // the specification's sentence
        "The learning status cannot be determined because ratings are missing.": "No se puede saber si se alcanzó el criterio de aprendizaje porque faltan estimaciones.",
        "No complete learning phase.": "No hay una fase de aprendizaje completa.",
        "After the circle with the star: ": "Después del círculo con estrella: ",
        " · after the other one: ": " · después del otro: ",
        "The criterion: at least 3 ratings after each trained circle, after the circle with the star on average at least 70 %, after the other one at most 30 %.": "El criterio: al menos 3 estimaciones después de cada círculo entrenado; después del círculo con estrella, en promedio al menos el 70 %, y después del otro, como mucho el 30 %.",
        "Your expectations in the test": "Tus expectativas en la prueba",
        "Your expectation of a star per distance": "Tu expectativa de estrella según la distancia",
        "Distance from your circle with the star (0) to the other trained circle (6); below it the circle's outer diameter in px. Open squares: the two trained sizes.": "Distancia desde tu círculo con estrella (0) hasta el otro círculo entrenado (6); debajo, el diámetro exterior del círculo en px. Cuadrados vacíos: los dos tamaños entrenados.",
        // the specification's sentence
        "The curve needs at least three ratings per circle size.": "Para la curva hacen falta al menos tres estimaciones por tamaño de círculo.",
        "No complete test.": "No hay una prueba completa.",
        "Near minus far new sizes": "Nuevos: cercanos menos lejanos",
        "points": "puntos",
        "distances 1, 2 minus 4, 5": "distancias 1, 2 menos 4, 5",
        "Near new sizes (1, 2)": "Tamaños nuevos cercanos (1, 2)",
        "Far new sizes (4, 5)": "Tamaños nuevos lejanos (4, 5)",
        "No choice in time": "Sin respuesta a tiempo",
        "learning phase ": "fase de aprendizaje ",
        " · test ": " · prueba ",
        "These values describe this one run. They are not a diagnosis or a grade.": "Estos valores describen solo esta ronda. No son un diagnóstico ni una nota."
    })
} satisfies TaskRuntimeCopyEntry
