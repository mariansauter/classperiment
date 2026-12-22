import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Four estimation questions": "Quatro perguntas de estimativa",
        "You answer four knowledge questions. For each question you first compare a given number with the value you suspect. Then you enter your own estimate. Round to whole numbers.": "Você vai responder a quatro perguntas de conhecimentos gerais. Em cada pergunta, primeiro você compara um número dado com o valor que imagina ser o certo. Depois digita a sua própria estimativa. Arredonde para números inteiros.",
        "Please estimate without looking anything up, without a calculator and without talking to others. There is no time limit. You may skip any question. The given numbers and the purpose of the task are explained after the shared reveal.": "Faça as estimativas sem consultar nada, sem calculadora e sem conversar com ninguém. Não há limite de tempo. Você pode pular qualquer pergunta. Os números dados e o objetivo da tarefa são explicados quando os resultados forem mostrados.",
        "How to respond": "Como responder",
        "Compare, then type your estimate": "Compare e depois digite a sua estimativa",
        "Total questions: 4": "Total de perguntas: 4"
    }),
    runner: section({
        "Question 1 of 4": "Pergunta 1 de 4",
        "Smaller or larger than a given number?": "Menor ou maior que um número dado?",
        "Then your own estimate as a whole number": "Depois, a sua própria estimativa em número inteiro",
        "Continue to the estimate": "Ir para a estimativa",
        "Skip the comparison": "Pular a comparação",
        "Confirm estimate": "Confirmar a estimativa",
        "Skip this estimate": "Pular esta estimativa",
        "Your answers are saved.": "Suas respostas foram salvas.",
        // material interface texts (v0.23): the German variant derives them from these keys
        "Whole numbers only; you may skip the estimate.": "Só números inteiros; você pode pular a estimativa.",
        "Please enter a whole number from 1 to 999999999 without thousands separators, or skip the estimate.": "Digite um número inteiro de 1 a 999999999, sem ponto de milhar, ou pule a estimativa."
    }, {
        "Question ": "Pergunta ",
        " of 4 · Comparison": " de 4 · Comparação",
        " of 4 · Estimate": " de 4 · Estimativa"
    }),
    summary: section({
        "Anchoring": "Efeito de ancoragem",
        "Your four estimates": "Suas quatro estimativas",
        "Your estimate": "Sua estimativa",
        "skipped / not answered": "pulada / sem resposta",
        "Number you compared with": "Número de comparação",
        "Reference value": "Valor de referência",
        "The reference values are for orientation only. Accuracy and the anchoring effect are two different questions.": "Os valores de referência servem só como orientação. A exatidão das estimativas e o efeito de ancoragem são duas questões diferentes."
    })
} satisfies TaskRuntimeCopyEntry
