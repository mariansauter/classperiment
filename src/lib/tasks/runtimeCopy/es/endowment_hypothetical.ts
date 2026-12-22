import { section, type TaskRuntimeCopyEntry } from "../types"

// Since v0.23 the interface texts of endowmentHypotheticalMaterials.ts come
// from here (the English variant's texts are the keys); the introduction, the
// object, the roles, the price prompt and the answers to choose from, the
// role question and the awareness question stay material
export default {
    instructions: section({
        "An object and its price": "Un objeto y su precio"
    }),
    runner: section({
        "Drawing: an upright dark grey A5 notebook with a darker spine on the left and a light grey page edge on the right": "Dibujo: un cuaderno A5 gris oscuro en vertical, con el lomo más oscuro a la izquierda y el canto de las hojas gris claro a la derecha",
        "Amount in euros": "Cantidad en euros",
        "Or choose an alternative answer:": "O elige una de estas respuestas:",
        "Please enter 0 to 1000 € or choose the matching alternative answer.": "Escribe una cantidad de 0 a 1000 € o elige la respuesta que corresponda.",
        "Please enter a number with at most two decimal places and without a thousands separator.": "Escribe un número con dos decimales como máximo y sin separador de miles.",
        "After you press “Continue”, the answer can no longer be changed.": "Después de “Continuar” ya no podrás cambiar la respuesta.",
        "Your role": "Tu papel",
        "Thank you. This run ends here; no price is recorded.": "Gracias. Aquí termina la tarea; no se registra ningún precio.",
        "The object and your role": "El objeto y tu papel",
        "A question about your role": "Una pregunta sobre tu papel",
        "Your price": "Tu precio",
        "One last question": "Una última pregunta",
        "Continue": "Continuar",
        "Thank you. Your answers are saved.": "Gracias. Tus respuestas se han guardado."
    }),
    summary: section({
        "Drawing: an upright dark grey A5 notebook with a darker spine on the left and a light grey page edge on the right": "Dibujo: un cuaderno A5 gris oscuro en vertical, con el lomo más oscuro a la izquierda y el canto de las hojas gris claro a la derecha",
        "Endowment effect: hypothetical valuations": "Efecto dotación: valoraciones hipotéticas",
        "“My amount is above 1000 €”": "“Mi cantidad es superior a 1000 €”",
        "“I would not give it up for any amount of money”": "“No lo cedería por ninguna cantidad de dinero”",
        "“I do not want to give an amount”": "“No quiero indicar una cantidad”",
        "“I would not buy it” (a highest buying price of 0 €)": "“No lo compraría” (como precio máximo de compra, 0 €)",
        "Your imagined role": "Tu papel imaginario",
        "Selling role: the lowest price at which you would give up the notebook (WTA, willingness to accept)": "Papel de venta: el precio mínimo por el que te desprenderías del cuaderno (WTA, disposición a aceptar)",
        "Buying role: the highest price you would pay for the notebook (WTP, willingness to pay)": "Papel de compra: el precio máximo que pagarías por el cuaderno (WTP, disposición a pagar)",
        "Was it clear to you that the situation was only imagined?": "¿Tenías claro que la situación era solo imaginaria?",
        "not asked": "no se preguntó",
        "This run follows an earlier run on this device. It is counted apart and is not part of the class results.": "Ya habías hecho la tarea antes en este dispositivo. Esta vez se cuenta aparte y no entra en los resultados de la clase.",
        "The object": "El objeto",
        "You answered in the imagined selling role: ": "Has respondido desde el papel imaginario de venta: ",
        "You answered in the imagined buying role: ": "Has respondido desde el papel imaginario de compra: ",
        ". Neither your personal endowment effect nor a measure of your loss aversion can be determined from this.": ". Con esto no se puede determinar ni tu efecto dotación personal ni una medida de tu aversión a las pérdidas.",
        "Your imagined role was the selling role. The role question was answered differently twice, so this run contains no price. Neither your personal endowment effect nor a measure of your loss aversion can be determined from this.": "Tu papel imaginario era el de venta. Las dos veces, la respuesta a la pregunta sobre el papel no correspondía a ese papel, así que esta vez no hay ningún precio. Con esto no se puede determinar ni tu efecto dotación personal ni una medida de tu aversión a las pérdidas.",
        "Your imagined role was the buying role. The role question was answered differently twice, so this run contains no price. Neither your personal endowment effect nor a measure of your loss aversion can be determined from this.": "Tu papel imaginario era el de compra. Las dos veces, la respuesta a la pregunta sobre el papel no correspondía a ese papel, así que esta vez no hay ningún precio. Con esto no se puede determinar ni tu efecto dotación personal ni una medida de tu aversión a las pérdidas."
    })
} satisfies TaskRuntimeCopyEntry
