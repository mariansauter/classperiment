import { section, type TaskRuntimeCopyEntry } from "../types"

// Ease of retrieval (v0.17.4): the chrome of "Remembering and judging"
// (the specification's buttons and steps); the task's texts (the two
// recall instructions, the privacy sentence, both questions and their
// labels) come from easeOfRetrievalMaterials.ts in the device's language
export default {
    instructions: section({
        "Remembering and judging": "Lembrar e avaliar",
        // the specification's common introduction, verbatim (lower-case du)
        "First you recall a few everyday situations, then you answer two short questions. Write only brief keywords, and no names or confidential details. Your notes are not shown to the class.": "Primeiro você vai lembrar algumas situações do dia a dia; depois, vai responder a duas perguntas curtas. Escreva só palavras-chave curtas, sem nomes nem detalhes confidenciais. Suas anotações não aparecem para a turma.",
        "Afterwards, answer according to your impression at this moment. ": "Depois, responda de acordo com a sua impressão neste momento. ",
        // in a session; on /try the explanation and the own result follow the task at once
        "The explanation and the results appear once they are released to the whole class.": "A explicação e os resultados aparecem quando forem mostrados em sala.",
        "The explanation and your result appear right after the task.": "A explicação e o seu resultado aparecem logo depois da tarefa."
    }),
    runner: section({
        // the step line: Erinnern → Einschätzen → Abschluss
        "Progress": "Progresso",
        "Remember": "Lembrar",
        "Judge": "Avaliar",
        "Finish": "Conclusão",
        // the specification's buttons (a no-break space before the dash:
        // on a phone the second line never starts with it)
        "Start the recall phase": "Começar a fase de recordação",
        "Continue to judging": "Ir para a avaliação",
        "I can't think of anything else right now – continue": "Não lembro de mais nada agora: continuar",
        "Save answer": "Salvar resposta",
        "Skip question": "Pular a pergunta",
        // the countdown, its announcements and the line after the deadline
        "Seconds left": "Segundos restantes",
        "seconds left": "segundos restantes",
        "Time is up.": "O tempo acabou.",
        // the fields' accessible names and the disabled button's hint
        "Situation": "Situação",
        "Available once every field holds at least three characters, or when the time is up.": "Fica disponível quando cada campo tiver pelo menos três caracteres ou quando o tempo acabar.",
        "Choose a value first, then save it.": "Escolha um valor primeiro e depois salve.",
        "Your answers are saved.": "Suas respostas foram salvas.",
        // material interface texts (v0.23): the German variant derives them from these keys
        "Your keywords are for you alone. What is kept for the analysis is the number of keywords, the time you needed and your answers on the two scales.": "Suas palavras-chave são só para você. Para a análise ficam guardados o número de palavras-chave, o tempo que você levou e suas respostas nas duas escalas."
    }),
    summary: section({
        "Availability heuristic: ease of retrieval": "Heurística da disponibilidade: facilidade de recordação",
        "Situations requested": "Situações pedidas",
        "Keywords entered": "Palavras-chave digitadas",
        "fields with at least 3 characters": "campos com pelo menos 3 caracteres",
        "Your self-rating": "Sua autoavaliação",
        "Ease of recall": "Facilidade de lembrar",
        "Skipped": "Pulada",
        // the specification's sentence (lower-case du)
        "This is your judgement in this run. The task is not a personality test.": "Esta é a sua avaliação nesta rodada. A tarefa não é um teste de personalidade.",
        "This device had already started the recall in this session. Such a run is counted apart and is not part of the class results.": "Este aparelho já tinha começado a fase de recordação nesta sessão. Uma rodada assim é contada à parte e não entra no resultado da turma."
    })
} satisfies TaskRuntimeCopyEntry
