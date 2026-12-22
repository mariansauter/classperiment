import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Four estimation questions": "Cuatro preguntas de estimación",
        "You answer four knowledge questions. For each question you first compare a given number with the value you suspect. Then you enter your own estimate. Round to whole numbers.": "Vas a responder a cuatro preguntas de cultura general. En cada una, primero comparas un número propuesto con el valor que crees correcto. Después escribes tu propia estimación. Redondea a números enteros.",
        "Please estimate without looking anything up, without a calculator and without talking to others. There is no time limit. You may skip any question. The given numbers and the purpose of the task are explained after the shared reveal.": "Responde sin consultar nada, sin calculadora y sin hablar con nadie. No hay límite de tiempo. Puedes dejar sin responder cualquier pregunta. Los números de comparación y el objetivo de la tarea se explican en la puesta en común.",
        "How to respond": "Cómo responder",
        "Compare, then type your estimate": "Compara y luego escribe tu estimación",
        "Total questions: 4": "Preguntas en total: 4"
    }),
    runner: section({
        "Question 1 of 4": "Pregunta 1 de 4",
        "Smaller or larger than a given number?": "¿Menor o mayor que un número propuesto?",
        "Then your own estimate as a whole number": "Luego, tu propia estimación en número entero",
        "Continue to the estimate": "Ir a la estimación",
        "Skip the comparison": "Omitir la comparación",
        "Confirm estimate": "Confirmar la estimación",
        "Skip this estimate": "Omitir esta estimación",
        "Your answers are saved.": "Tus respuestas se han guardado.",
        // material interface texts (v0.23): the German variant derives them from these keys
        "Whole numbers only; you may skip the estimate.": "Solo números enteros; puedes omitir la estimación.",
        "Please enter a whole number from 1 to 999999999 without thousands separators, or skip the estimate.": "Escribe un número entero del 1 al 999999999 sin separador de miles u omite la estimación."
    }, {
        "Question ": "Pregunta ",
        " of 4 · Comparison": " de 4 · Comparación",
        " of 4 · Estimate": " de 4 · Estimación"
    }),
    summary: section({
        "Anchoring": "Efecto de anclaje",
        "Your four estimates": "Tus cuatro estimaciones",
        "Your estimate": "Tu estimación",
        "skipped / not answered": "omitida / sin responder",
        "Number you compared with": "Número de comparación",
        "Reference value": "Valor de referencia",
        "The reference values are for orientation only. Accuracy and the anchoring effect are two different questions.": "Los valores de referencia solo sirven para orientarse. La exactitud de las estimaciones y el efecto de anclaje son dos cuestiones distintas."
    })
} satisfies TaskRuntimeCopyEntry
