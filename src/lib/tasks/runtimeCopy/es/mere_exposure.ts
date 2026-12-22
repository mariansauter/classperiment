import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (title, introduction, start
// button, "Betrachtungsphase", question, anchors, buttons, progress line,
// personal failure note) in its lower-case du-form; the room sentence
// comes from the page's shared notice (pages.task.space).
export default {
    instructions: section({
        "Looking at shapes": "Mirar formas",
        "First you will see a short sequence of abstract shapes. Look at the shapes attentively; you do not need to click anything or memorise anything. Afterwards you will rate some shapes based on your personal impression. There are no right or wrong ratings. The explanation and the class results appear after the shared reveal.": "Primero verás una breve secuencia de formas abstractas. Míralas con atención; no tienes que hacer clic en nada ni memorizar nada. Después valorarás algunas formas según tu impresión personal. No hay valoraciones correctas ni incorrectas. La explicación y los resultados de la clase se verán en la puesta en común.",
        "About one minute of looking, then 12 ratings": "Alrededor de un minuto mirando y después 12 valoraciones"
    }),
    runner: section({
        "Abstract shape": "Forma abstracta",
        "The viewing phase takes about one minute. Keep this page in front during it; you do not need to click anything.": "La fase de observación dura alrededor de un minuto. Mientras tanto, mantén esta página en primer plano; no tienes que hacer clic en nada.",
        "Start looking at the shapes": "Empezar a mirar las formas",
        "Viewing phase": "Fase de observación",
        "The viewing phase was interrupted because a shape was not shown for the planned time.": "La fase de observación se ha interrumpido porque una forma no se ha mostrado durante el tiempo previsto.",
        "The viewing phase was interrupted because the page was in the background or another window was in front.": "La fase de observación se ha interrumpido porque la página estaba en segundo plano o había otra ventana delante.",
        "The viewing phase was interrupted because the window size, the zoom or the orientation changed.": "La fase de observación se ha interrumpido porque ha cambiado el tamaño de la ventana, el zoom o la orientación.",
        "You can finish the task, but this run is not part of the class comparison. The viewing phase continues with the next shapes. Continue when you are ready.": "Puedes terminar la tarea, pero esta ronda no entra en la comparación de la clase. La fase de observación sigue con las formas siguientes. Continúa cuando quieras.",
        "You can finish the task, but this run is not part of the class comparison. The viewing phase is over; the ratings follow. Continue when you are ready.": "Puedes terminar la tarea, pero esta ronda no entra en la comparación de la clase. La fase de observación ha terminado; ahora vienen las valoraciones. Continúa cuando quieras.",
        "Continue": "Continuar",
        "The viewing phase is over.": "La fase de observación ha terminado.",
        "Now you will rate shapes based on your personal impression: 1 means you do not like the shape at all, 4 means medium, 7 means you like it very much. There are no right or wrong ratings.": "Ahora vas a valorar formas según tu impresión personal: 1 significa que la forma no te gusta nada, 4 es un punto intermedio y 7 significa que te gusta mucho. No hay valoraciones correctas ni incorrectas.",
        "An example, not part of the task: if you liked this triangle very much, you would choose 7; not at all, 1; somewhere in between, a value in the middle.": "Un ejemplo que no forma parte de la tarea: si este triángulo te gustara mucho, elegirías 7; si no te gustara nada, 1; si te gustara a medias, un valor intermedio.",
        "You can change a value until you save it. Saved ratings cannot be changed.": "Puedes cambiar el valor hasta que lo guardes. Las valoraciones guardadas ya no se pueden cambiar.",
        "Start rating": "Empezar a valorar",
        "Rating ": "Valoración ",
        " of 12": " de 12",
        "How much do you like this shape?": "¿Cuánto te gusta esta forma?",
        "I do not like it at all": "no me gusta nada",
        "medium": "intermedio",
        "I like it very much": "me gusta mucho",
        "Save rating": "Guardar la valoración",
        "Skip this shape": "Omitir esta forma",
        "Done. Thank you.": "Listo. Gracias."
    }),
    summary: section({
        "Mere exposure: repetition and liking": "Efecto de mera exposición: repetición y agrado",
        "Your ratings": "Tus valoraciones",
        "This device had already started this task in this session. Such a run is counted apart and is not part of the class results.": "Este dispositivo ya había empezado esta tarea en esta sesión. Una ronda así se cuenta aparte y no entra en los resultados de la clase.",
        "Your run contains missing ratings or an interrupted viewing phase. Your individual ratings remain visible; no reliable comparison of the repetition levels is calculated from them.": "En tu ronda faltan valoraciones o se interrumpió la fase de observación. Tus valoraciones individuales siguen visibles, pero con ellas no se calcula una comparación fiable entre los niveles de repetición.",
        "Difference: 8 − 0 previous presentations": "Diferencia: 8 − 0 presentaciones previas",
        "scale points": "puntos de escala",
        "mean liking, scale 1 to 7": "agrado medio, escala de 1 a 7",
        "Shown 0 times before": "0 presentaciones previas",
        "Shown 2 times before": "2 presentaciones previas",
        "Shown 8 times before": "8 presentaciones previas",
        "mean of 4 ratings": "media de 4 valoraciones",
        "Ratings given: ": "Valoraciones dadas: ",
        " of 12": " de 12",
        " · skipped: ": " · omitidas: ",
        "A positive difference means that you liked the shapes you had seen eight times before more than the shapes that were new when you rated them. With four shapes per level a single run varies a lot; the class comparison says more. This short task allows no conclusion about how easily an individual person is influenced.": "Una diferencia positiva significa que te gustaron más las formas que habías visto ocho veces antes que las que eran nuevas al valorarlas. Con cuatro formas por nivel, una sola ronda varía mucho; la comparación de la clase dice más. Esta tarea breve no permite sacar conclusiones sobre lo fácil que es influir en una persona concreta.",
        "Show the twelve shapes with your ratings": "Ver las doce formas con tus valoraciones",
        "The numbers of presentations are the planned ones; your viewing phase was interrupted.": "Los números de presentaciones son los previstos; tu fase de observación se interrumpió.",
        "Not shown before (new when rated)": "Sin presentación previa (nueva al valorarla)",
        "your rating: ": "tu valoración: ",
        "skipped": "omitida",
        "not reached": "no alcanzada",
        "Group ": "Grupo ",
        "How often each group was shown before the rating, by material rotation (every person had one rotation)": "Cuántas veces se mostró cada grupo antes de la valoración, según la rotación del material (cada persona tuvo una rotación)",
        "Rotation": "Rotación"
    })
} satisfies TaskRuntimeCopyEntry
