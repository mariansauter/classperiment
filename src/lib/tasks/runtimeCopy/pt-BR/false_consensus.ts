import { section, type TaskRuntimeCopyEntry } from "../types"

// v0.17.1: Choosing and estimating (false consensus); the specification's
// German wording with the lower-case "du"
export default {
    instructions: section({
        "Choosing and estimating": "Escolher e estimar",
        "You answer four short questions about your preferences. Each time, choose the alternative that suits you better at the moment. Then you estimate how many of the people doing this task in your course today will choose option A. Include yourself.": "Você vai responder a quatro perguntas curtas sobre suas preferências. Em cada uma, escolha a alternativa que combina mais com você neste momento. Depois, estime quantas das pessoas que fazem esta tarefa hoje na sua turma vão escolher a opção A. Conte você também.",
        "Please do not discuss your answers with others yet. You can skip a question. ": "Não comente suas respostas com ninguém por enquanto. Você pode pular uma pergunta. ",
        "The explanation and the results are shown after the shared reveal.": "A explicação e os resultados aparecem quando forem mostrados em sala.",
        "The explanation appears right after the last question.": "A explicação aparece logo depois da última pergunta.",
        "How to respond": "Como responder",
        "Choose A or B, then type a percentage": "Escolha A ou B e digite uma porcentagem",
        "Total questions: 4": "Total de perguntas: 4"
    }),
    runner: section({
        "Question 1 of 4": "Pergunta 1 de 4",
        "A short question about your preferences": "Uma pergunta curta sobre suas preferências",
        "Option A": "Opção A",
        "Option B": "Opção B",
        "Then your estimate in percent": "Depois, sua estimativa em porcentagem",
        "Your answers so far are saved. The task continues with the next open question.": "Suas respostas até aqui estão salvas. A tarefa continua na próxima pergunta em aberto.",
        "Continue to the estimate": "Ir para a estimativa",
        "Skip question": "Pular a pergunta",
        "Your choice": "Sua escolha",
        "0 % = nobody; 100 % = everybody": "0% = ninguém; 100% = todo mundo",
        "Please enter a whole number from 0 to 100.": "Digite um número inteiro de 0 a 100.",
        "Save estimate": "Salvar estimativa",
        "Your answers are saved.": "Suas respostas foram salvas."
    }, {
        "Question ": "Pergunta ",
        " of 4": " de 4"
    }),
    summary: section({
        "False consensus: assumed similarity": "Falso consenso: semelhança presumida",
        "Your four answers": "Suas quatro respostas",
        "Your choice": "Sua escolha",
        "skipped": "pulada",
        "not answered": "sem resposta",
        "Your estimate for option A": "Sua estimativa para a opção A",
        "No complete pair: this question is not in the comparison.": "Par incompleto: esta pergunta não entra na comparação.",
        "More people are needed to compare the choice groups.": "Para comparar os grupos de escolha, são necessárias mais pessoas.",
        "Explanation": "Explicação"
    })
} satisfies TaskRuntimeCopyEntry
