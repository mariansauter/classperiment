import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Word or Nonword?": "Palavra ou não palavra?",
        "You will briefly see two strings of letters, one after the other. Decide only for the second string whether it is a real word.": "Você vai ver rapidamente duas sequências de letras, uma depois da outra. Decida apenas se a segunda é uma palavra que existe.",
        "Look at the plus sign in the middle. First a word appears briefly, then the string you respond to. Choose Word if this second string is a real word. Choose Nonword if it is not a real word. Respond as fast and as accurately as you can. There is nothing to remember.": "Olhe para o sinal de mais no centro. Primeiro aparece rapidamente uma palavra e depois a sequência à qual você responde. Escolha “Palavra” se essa segunda sequência for uma palavra que existe. Escolha “Não palavra” se não for. Responda o mais rápido possível, tentando não errar. Não é preciso memorizar nada.",
        "Use the left button for Word and the right button for Nonword.": "Use o botão da esquerda para “Palavra” e o da direita para “Não palavra”.",
        "Place one finger on F for Word and one on J for Nonword.": "Coloque um dedo na tecla F para “Palavra” e outro na J para “Não palavra”.",
        "First come 12 practice trials with feedback. Then 96 test trials follow.": "Primeiro vêm 12 tentativas de treino em que você vê se acertou. Depois vêm 96 tentativas da parte principal.",
        "Total trials: 96 in 3 blocks": "Total de tentativas: 96 em 3 blocos",
        "Word": "Palavra", "Nonword": "Não palavra", "Left": "Esquerda", "Right": "Direita",
        // the example of the preview: a word, then a nonword (in neither material)
        "pillow": "pillow", "marpel": "marpel"
    }),
    runner: section({
        "First come 12 practice trials with feedback. Then 96 test trials follow.": "Primeiro vêm 12 tentativas de treino em que você vê se acertou. Depois vêm 96 tentativas da parte principal.",
        "Start practice": "Começar o treino",
        "Skip today": "Pular por hoje",
        "Practice": "Treino",
        "Correct": "Certo",
        "Too slow": "Tarde demais",
        "Wrong – word": "Errado: era uma palavra",
        "Wrong – nonword": "Errado: não era uma palavra",
        "The task paused while the page was in the background. Continue when you are ready.": "A tarefa foi pausada enquanto a página estava em segundo plano. Continue quando quiser.",
        "The practice is over. In the test there is no feedback after single answers. The keys and buttons stay the same.": "Fim do treino. A partir de agora, você não vê mais se cada resposta está certa. As teclas e os botões continuam os mesmos.",
        "Start test": "Começar a parte principal",
        "Please check the mapping: F / left means Word; J / right means Nonword.": "Confira as teclas: F / esquerda significa “Palavra”; J / direita significa “Não palavra”.",
        "Repeat practice once": "Repetir o treino uma vez",
        "The task does not fit safely today. You can follow the class discussion.": "Hoje a tarefa para por aqui. Você pode acompanhar a discussão da turma.",
        "Short break. Continue when you are ready.": "Pausa curta. Continue quando quiser.",
        "Continue": "Continuar",
        "Done. Thank you.": "Concluído. Agradecemos a sua participação.",
        "Word": "Palavra", "Nonword": "Não palavra", "Left": "Esquerda", "Right": "Direita",
        // the example of the preview: a word, then a nonword (in neither material)
        "pillow": "pillow", "marpel": "marpel",
        "Block ": "Bloco ",
        " of 3": " de 3",
        " of 96": " de 96",
        " of 12": " de 12",
        "Trial ": "Tentativa "
    }),
    summary: section({
        "Semantic priming": "Priming semântico",
        "Priming effect": "Efeito de priming",
        "unrelated − related": "não relacionadas − relacionadas",
        "run skipped": "rodada pulada",
        "practice not passed": "critério do treino não atingido",
        "too few usable responses": "poucas respostas utilizáveis",
        "accuracy below 80 %": "taxa de acertos abaixo de 80%",
        "Related": "Relacionadas",
        "Unrelated": "Não relacionadas",
        "Accuracy": "% de acertos",
        "Accuracy:": "Acertos:",
        "Nonwords": "Não palavras",
        "Overall accuracy": "% de acertos no total",
        "Timeouts: ": "Fora do tempo: "
    })
} satisfies TaskRuntimeCopyEntry
