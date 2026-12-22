import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Delay Discounting": "Desconto temporal",
        "Imagine you could choose between €500 now and €1,000 after a waiting time. Both payments are certain in this thought experiment, and there are no fees. The amounts will not actually be paid out.": "Imagine que você pode escolher entre € 500 agora e € 1.000 depois de um tempo de espera. Neste experimento mental, os dois pagamentos são garantidos e não há taxas. Os valores não serão pagos de verdade.",
        "Choose the option you would prefer, five times in a row. The waiting time changes with your answers. There are no right or wrong answers.": "Escolha a opção que preferir, cinco vezes seguidas. O tempo de espera muda conforme as suas respostas. Não há respostas certas ou erradas.",
        "How to respond": "Como responder",
        "Choose a card, then confirm": "Escolha um cartão e confirme",
        "Total decisions: 5": "Total de decisões: 5"
    }),
    runner: section({
        "Before you start: will the amounts actually be paid out?": "Antes de começar: os valores vão ser pagos de verdade?",
        "Yes": "Sim",
        "No": "Não",
        "No. The amounts are hypothetical: nothing will be paid out. Decide as if the payments were real.": "Não. Os valores são hipotéticos: nada será pago. Decida como se os pagamentos fossem reais.",
        "What would you prefer?": "O que você prefere?",
        "€500 now": "€ 500 agora",
        "€1,000 in": "€ 1.000 daqui a",
        "Confirm choice": "Confirmar a escolha",
        "Your five decisions are complete.": "Você tomou as cinco decisões.",
        "€500 now or €1,000 later?": "€ 500 agora ou € 1.000 mais tarde?",
        // the delay words are their own text nodes (DelayWords); on the
        // cards they follow "in", so the plurals take the dative
        "hour": "hora", "hours": "horas",
        "day": "dia", "days": "dias",
        "week": "semana", "weeks": "semanas",
        "month": "mês", "months": "meses",
        "year": "ano", "years": "anos"
    }, {
        "Decision ": "Decisão ",
        " of 5": " de 5"
    }),
    summary: section({
        "Equivalence delay": "Espera equivalente",
        "€1,000 later is worth about as much as €500 now": "€ 1.000 mais tarde valem mais ou menos o mesmo que € 500 agora",
        "Lower limit of the scale": "Limite inferior da escala",
        "Upper limit of the scale": "Limite superior da escala",
        "Later chosen": "Escolhas por esperar",
        "of 5": "de 5",
        "decisions for €1,000 later": "decisões por € 1.000 mais tarde",
        "Discount Rate": "Taxa de desconto",
        "/day": "/dia",
        "k per day, hyperbolic model V = A / (1 + kD)": "k por dia, modelo hiperbólico V = A / (1 + kD)",
        "hour": "hora", "hours": "horas",
        "day": "dia", "days": "dias",
        "week": "semana", "weeks": "semanas",
        "month": "mês", "months": "meses",
        "year": "ano", "years": "anos"
    })
} satisfies TaskRuntimeCopyEntry
