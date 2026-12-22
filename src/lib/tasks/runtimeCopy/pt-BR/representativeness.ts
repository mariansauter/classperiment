import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Four short judgement questions": "Quatro perguntas rápidas de julgamento",
        "You read four invented short cases. In two cases you compare statements; in two cases you give a probability in percent. Please use only the information of the respective text and answer on your own.": "Você vai ler quatro casos curtos inventados. Em dois, você compara afirmações; nos outros dois, dá uma probabilidade em porcentagem. Use só as informações de cada texto e responda sem ajuda.",
        "Statements are meant literally: additional attributes remain open when a statement does not mention them. There is no time limit. You may skip any case. The explanation follows after the shared reveal.": "As afirmações valem ao pé da letra: o que uma afirmação não menciona fica em aberto. Não há limite de tempo. Você pode pular qualquer caso. A explicação vem quando os resultados forem mostrados.",
        "How to respond": "Como responder",
        "Choose a statement or type a percentage": "Escolha uma afirmação ou digite uma porcentagem",
        "Total cases: 4": "Total de casos: 4"
    }),
    runner: section({
        "Case 1 of 2": "Caso 1 de 2",
        "Which statement is more probable?": "Qual afirmação é mais provável?",
        "Statement 1": "Afirmação 1",
        "Statement 2": "Afirmação 2",
        "Both equally probable": "As duas são igualmente prováveis",
        "Then two probability questions": "Depois, duas perguntas de probabilidade",
        "Continue": "Continuar",
        "Confirm answer": "Confirmar a resposta",
        "Confirm probability": "Confirmar a probabilidade",
        "Skip this case": "Pular este caso",
        "Your answers are saved.": "Suas respostas foram salvas.",
        // material interface texts (v0.23): the German variant derives them from these keys
        "Two probability questions follow now.": "Agora vêm duas perguntas de probabilidade.",
        "Please enter a whole number from 0 to 100, or skip the case.": "Digite um número inteiro de 0 a 100 ou pule o caso."
    }, {
        "Part 1 · Compare statements · Case ": "Parte 1 · Comparar afirmações · Caso ",
        "Part 2 · Estimate probabilities · Case ": "Parte 2 · Estimar probabilidades · Caso ",
        " of 2": " de 2"
    }),
    summary: section({
        "Representativeness: conjunction and base rates": "Representatividade: conjunção e taxas-base",
        "Part 1: comparing statements": "Parte 1: comparar afirmações",
        "Part 2: estimating probabilities": "Parte 2: estimar probabilidades",
        "Your answer: ": "Sua resposta: ",
        "skipped / not answered": "pulada / sem resposta",
        "Your probability": "Sua probabilidade",
        "Share given": "Proporção informada",
        "Deviation": "Desvio",
        "matches the share given": "igual à proporção informada",
        "pts": "pontos"
    })
} satisfies TaskRuntimeCopyEntry
