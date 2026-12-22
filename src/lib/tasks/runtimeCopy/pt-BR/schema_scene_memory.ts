import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (title, intro, the size-check
// message, the question, "Gesehen" / "Nicht gesehen", the instruction
// before the test, the insufficiency line and the resolution) in its
// wording with lower-case du; the object names are German on every device
export default {
    instructions: section({
        // the specification's neutral title and intro, verbatim (lower-case du)
        "A Room and Its Objects": "Uma sala e seus objetos",
        "Look at the room carefully. A few short tasks follow.": "Observe a sala com atenção. Depois, vêm algumas tarefas curtas.",
        // the size check takes its buttons only; F and J answer the digits and the objects (the keys only where a keyboard is likely)
        "First a short size check shows how large the room will appear; answer it with the buttons on the screen.": "Primeiro, uma verificação rápida mostra o tamanho em que a sala vai aparecer; responda com os botões da tela.",
        "Later you answer with two buttons on the screen or with the keys F and J.": "Depois, você responde com dois botões na tela ou com as teclas F e J.",
        "Later you answer with two buttons on the screen.": "Depois, você responde com dois botões na tela.",
        "Keep this page in front while the room is shown: if the page is hidden, another window comes to the front or the view changes, the run ends. In a classroom session, the explanation and results appear after the instructor releases them.": "Mantenha esta página em primeiro plano enquanto a sala aparece: se a página ficar oculta, se outra janela vier para a frente ou se a visualização mudar, a rodada termina. Na aula, a explicação e os resultados só aparecem quando forem mostrados para a turma.",
        "A size check, a room for 30 seconds, then a few short tasks": "Uma verificação de tamanho, uma sala por 30 segundos e depois algumas tarefas curtas"
    }),
    runner: section({
        "Seen: left button. Not seen: right button.": "“Vi”: botão da esquerda. “Não vi”: botão da direita.",
        "Not seen: left button. Seen: right button.": "“Não vi”: botão da esquerda. “Vi”: botão da direita.",
        "Seen: left button or F. Not seen: right button or J.": "“Vi”: botão da esquerda ou F. “Não vi”: botão da direita ou J.",
        "Not seen: left button or F. Seen: right button or J.": "“Não vi”: botão da esquerda ou F. “Vi”: botão da direita ou J.",
        // the size check
        "Before the start: a short size check.": "Antes de começar: uma verificação rápida de tamanho.",
        "The room will be shown at this size. Can you clearly make out both objects?": "A sala vai aparecer neste tamanho. Você consegue distinguir bem os dois objetos?",
        // the specification's message, verbatim (lower-case du)
        "Please use a larger view or turn your device.": "Use uma visualização maior ou gire o aparelho.",
        "Please zoom the page back to its normal size before you start.": "Antes de começar, volte o zoom da página ao tamanho normal.",
        "I can clearly make out both": "Consigo distinguir bem os dois",
        "Not clearly": "Não com clareza",
        // the screen before the picture
        "The room will now be shown for 30 seconds. Look at it carefully.": "A sala vai aparecer agora por 30 segundos. Observe com atenção.",
        "Then ten digits follow, one every 3 seconds. Decide for each digit whether it is even or odd.": "Depois, vêm dez dígitos, um a cada 3 segundos. Para cada dígito, decida se é par ou ímpar.",
        "Even: left button or F. Odd: right button or J.": "Par: botão da esquerda ou F. Ímpar: botão da direita ou J.",
        "Even: left button. Odd: right button.": "Par: botão da esquerda. Ímpar: botão da direita.",
        "Keep this page in front while the room is shown; otherwise the run ends.": "Mantenha esta página em primeiro plano enquanto a sala aparece; senão, a rodada termina.",
        "Show the room": "Mostrar a sala",
        // the picture's neutral accessible name
        "Picture of a room": "Imagem de uma sala",
        // the digits
        "Even or odd?": "Par ou ímpar?",
        "even": "par",
        "odd": "ímpar",
        // the test
        "Object ": "Objeto ",
        " of 16": " de 16",
        // the specification's question and buttons
        "Was this object visible in the picture?": "Este objeto aparecia na imagem?",
        "Seen": "Vi",
        "Not seen": "Não vi",
        // the specification's instruction before the test, verbatim (lower-case du)
        "Decide for each object whether it was visible in the picture. Answer from memory. You cannot look at the picture again now.": "Para cada objeto, decida se ele aparecia na imagem. Responda de memória. Não dá para ver a imagem de novo agora.",
        "You have up to 6 seconds for each object.": "Você tem até 6 segundos para cada objeto.",
        "Start": "Começar",
        // the neutral pages after an interruption
        "The page was in the background or another window was in front. This object is not counted and will not be shown again. Continue when you are ready.": "A página ficou em segundo plano ou outra janela ficou na frente. Este objeto não conta e não vai aparecer de novo. Continue quando quiser.",
        "Continue": "Continuar",
        "Run interrupted": "Rodada interrompida",
        "While the room was shown, the page was hidden, another window came to the front or the view changed. This run is saved as interrupted and is not part of the class results; the room will not be shown again.": "Enquanto a sala aparecia, a página ficou oculta, outra janela veio para a frente ou a visualização mudou. Esta rodada fica salva como interrompida e não entra nos resultados da turma; a sala não vai aparecer de novo.",
        "OK": "OK",
        "Done. Thank you.": "Concluído. Agradecemos a sua participação."
    }),
    summary: section({
        "Schema-guided scene memory: what was in the office?": "Memória de cenas guiada por esquemas: o que havia no escritório?",
        "Run interrupted: while the room was shown, the page was hidden, another window came to the front or the view changed. This run is not evaluated and is not part of the class results.": "Rodada interrompida: enquanto a sala aparecia, a página ficou oculta, outra janela veio para a frente ou a visualização mudou. Esta rodada não é avaliada e não entra nos resultados da turma.",
        "This run repeats an earlier start on this device. It is counted apart and is not part of the class results.": "Esta rodada repete um início anterior neste aparelho. Ela é contada à parte e não entra no resultado da turma.",
        "Your difference in false recognitions (missing office-typical minus missing unusual objects): ": "Sua diferença nos falsos reconhecimentos (objetos ausentes típicos de escritório menos objetos ausentes incomuns): ",
        " points.": " pontos.",
        "With four objects per kind, this value moves in coarse steps and is very uncertain.": "Com quatro objetos de cada tipo, este valor muda em saltos grandes e é muito incerto.",
        // the specification's sentence, verbatim
        "Answers to several objects are missing for the comparison.": "Faltam respostas a vários objetos para fazer a comparação.",
        // the four cells
        "In the picture: judged as seen": "Na imagem: marcados como vistos",
        "Not in the picture: judged as seen": "Fora da imagem: marcados como vistos",
        "Office-typical objects": "Objetos típicos de escritório",
        "Unusual objects": "Objetos incomuns",
        " of ": " de ",
        "no valid answer": "nenhuma resposta válida",
        "No answer in time:": "Sem resposta a tempo:",
        " of 16": " de 16",
        "Not counted after an interruption:": "Não contadas depois de uma interrupção:",
        // the specification's resolution, verbatim; both pictures (also the projector panel) and the solution by form
        "The two pictures contained different objects. This makes it possible to compare, for each object, how often it was remembered when it was actually present or absent.": "As duas imagens tinham objetos diferentes. Assim, dá para comparar, para cada objeto, com que frequência ele foi lembrado quando estava de fato presente ou ausente.",
        "Picture A": "Imagem A",
        "Picture B": "Imagem B",
        "your picture": "sua imagem",
        "Office-typical: ": "Típicos de escritório: ",
        "Unusual: ": "Incomuns: ",
        "Object": "Objeto",
        "In picture": "Na imagem",
        "Shaded rows: objects in your picture. Bold answers: judged as seen although the object was missing from your picture.": "Linhas sombreadas: objetos da sua imagem. Respostas em negrito: marcado como visto, embora o objeto não estivesse na sua imagem.",
        "Your answer": "Sua resposta",
        "office-typical": "típico de escritório",
        "unusual": "incomum",
        "Seen": "Vi",
        "Not seen": "Não vi",
        "No answer in time": "Sem resposta a tempo",
        "Not counted (interruption)": "Não contado (interrupção)",
        "not asked": "não perguntado"
    })
} satisfies TaskRuntimeCopyEntry
