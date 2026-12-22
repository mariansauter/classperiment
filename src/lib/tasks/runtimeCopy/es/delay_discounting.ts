import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Delay Discounting": "Descuento por demora",
        "Imagine you could choose between €500 now and €1,000 after a waiting time. Both payments are certain in this thought experiment, and there are no fees. The amounts will not actually be paid out.": "Imagina que puedes elegir entre 500 € ahora y 1000 € después de un tiempo de espera. En este experimento mental los dos pagos son seguros y no hay comisiones. Las cantidades no se pagarán de verdad.",
        "Choose the option you would prefer, five times in a row. The waiting time changes with your answers. There are no right or wrong answers.": "Elige cinco veces seguidas la opción que prefieras. El tiempo de espera cambia según tus respuestas. No hay respuestas correctas ni incorrectas.",
        "How to respond": "Cómo responder",
        "Choose a card, then confirm": "Elige una tarjeta y confirma",
        "Total decisions: 5": "Decisiones en total: 5"
    }),
    runner: section({
        "Before you start: will the amounts actually be paid out?": "Antes de empezar: ¿se pagarán de verdad estas cantidades?",
        "Yes": "Sí",
        "No": "No",
        "No. The amounts are hypothetical: nothing will be paid out. Decide as if the payments were real.": "No. Las cantidades son hipotéticas: no se paga nada. Decide como si los pagos fueran reales.",
        "What would you prefer?": "¿Qué preferirías?",
        "€500 now": "500 € ahora",
        "€1,000 in": "1000 € dentro de",
        "Confirm choice": "Confirmar la elección",
        "Your five decisions are complete.": "Has tomado tus cinco decisiones.",
        "€500 now or €1,000 later?": "¿500 € ahora o 1000 € más tarde?",
        // the delay words are their own text nodes (DelayWords); on the
        // cards they follow "in", so the plurals take the dative
        "hour": "hora", "hours": "horas",
        "day": "día", "days": "días",
        "week": "semana", "weeks": "semanas",
        "month": "mes", "months": "meses",
        "year": "año", "years": "años"
    }, {
        "Decision ": "Decisión ",
        " of 5": " de 5"
    }),
    summary: section({
        "Equivalence delay": "Demora equivalente",
        "€1,000 later is worth about as much as €500 now": "1000 € más tarde valen más o menos lo mismo que 500 € ahora",
        "Lower limit of the scale": "Límite inferior de la escala",
        "Upper limit of the scale": "Límite superior de la escala",
        "Later chosen": "Elegiste esperar",
        "of 5": "de 5",
        "decisions for €1,000 later": "decisiones por 1000 € más tarde",
        "Discount Rate": "Tasa de descuento",
        "/day": "/día",
        "k per day, hyperbolic model V = A / (1 + kD)": "k por día, modelo hiperbólico V = A / (1 + kD)",
        "hour": "hora", "hours": "horas",
        "day": "día", "days": "días",
        "week": "semana", "weeks": "semanas",
        "month": "mes", "months": "meses",
        "year": "año", "years": "años"
    })
} satisfies TaskRuntimeCopyEntry
