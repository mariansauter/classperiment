import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences in its du-form (the intro, the
// content note, the screens, the message row, the grid, the pause texts,
// the end dialog, the result, the figure and the lecturer panel); the
// scenes are drawn in code without any text
export default {
    instructions: section({
        "What Changes?": "O que muda?",
        // the specification's introduction, verbatim
        "You will see pictures of everyday scenes. Each picture keeps alternating with a second version in which exactly one thing is different: an object is there one moment and gone the next. Sometimes a grey field appears briefly between the two versions, so the picture flickers.": "Você vai ver imagens de cenas do dia a dia. Cada imagem se alterna várias vezes com uma segunda versão em que exatamente uma coisa é diferente: um objeto ora está lá, ora some. Às vezes aparece por um instante um campo cinza entre as duas versões, e a imagem pisca.",
        "Look for the change. As soon as you have clearly seen it, press “Found it” (the button below the picture, or the space bar). Then choose the box in which something changed and confirm. You have one try per picture. Please do not guess: if you find nothing, the next picture follows by itself after 30 seconds.": "Procure a mudança. Assim que tiver certeza de que a viu, toque em “Achei” (o botão abaixo da imagem) ou pressione a barra de espaço. Depois escolha o quadrado em que algo mudou e confirme. Você tem uma chance por imagem. Não tente adivinhar: se não encontrar nada, a próxima imagem vem sozinha depois de 30 segundos.",
        "You start with 2 practice pictures. Then come 12 pictures. The whole task takes about 3 to 5 minutes.": "Primeiro você treina com 2 imagens. Depois vêm 12 imagens. A tarefa toda leva cerca de 3 a 5 minutos.",
        // the preview: the first practice picture with the button as a pattern
        "Found it": "Achei",
        "Space": "Espaço",
        "Each picture alternates with a changed version.": "Cada imagem se alterna com uma versão modificada."
    }),
    runner: section({
        // the start screen: the introduction, the content note, the motion line, the buttons
        "You will see pictures of everyday scenes. Each picture keeps alternating with a second version in which exactly one thing is different: an object is there one moment and gone the next. Sometimes a grey field appears briefly between the two versions, so the picture flickers.": "Você vai ver imagens de cenas do dia a dia. Cada imagem se alterna várias vezes com uma segunda versão em que exatamente uma coisa é diferente: um objeto ora está lá, ora some. Às vezes aparece por um instante um campo cinza entre as duas versões, e a imagem pisca.",
        "Look for the change. As soon as you have clearly seen it, press “Found it” (the button below the picture, or the space bar). Then choose the box in which something changed and confirm. You have one try per picture. Please do not guess: if you find nothing, the next picture follows by itself after 30 seconds.": "Procure a mudança. Assim que tiver certeza de que a viu, toque em “Achei” (o botão abaixo da imagem) ou pressione a barra de espaço. Depois escolha o quadrado em que algo mudou e confirme. Você tem uma chance por imagem. Não tente adivinhar: se não encontrar nada, a próxima imagem vem sozinha depois de 30 segundos.",
        "You start with 2 practice pictures. Then come 12 pictures. The whole task takes about 3 to 5 minutes.": "Primeiro você treina com 2 imagens. Depois vêm 12 imagens. A tarefa toda leva cerca de 3 a 5 minutos.",
        "In this task, pictures alternate with a grey field about two and a half times per second, so they flicker. If flickering pictures are unpleasant for you or you are sensitive to flickering light, skip the task. You can choose “End task” at any time; the flickering stops at once.": "Nesta tarefa, as imagens se alternam com um campo cinza cerca de duas vezes e meia por segundo, por isso piscam. Se imagens piscando forem desagradáveis para você ou se você for sensível a luz piscante, pule a tarefa. Você pode escolher “Encerrar a tarefa” a qualquer momento; a imagem para de piscar na hora.",
        "Your device is set to reduce motion. This task flickers; you can skip it.": "Seu aparelho está configurado para reduzir movimentos. Esta tarefa pisca; se preferir, pode pular.",
        "Start practice": "Começar o treino",
        "Skip task": "Pular a tarefa",
        // the status row (the numbers in their own text nodes)
        "One moment …": "Um momento…",
        "Practice · picture ": "Treino · imagem ",
        " of 2": " de 2",
        "Picture ": "Imagem ",
        " of 12": " de 12",
        // the message row (each at most 60 characters)
        "Press “Found it” as soon as you see the change.": "Use o botão “Achei” assim que vir a mudança.",
        "Where did something change? Choose the box.": "Onde algo mudou? Escolha o quadrado.",
        "Correct – this is where something changed.": "Certo: foi aqui que algo mudou.",
        "Not quite – the change was here.": "Não era esse quadrado: a mudança foi aqui.",
        "Time is up – the change was here.": "O tempo acabou: a mudança foi aqui.",
        // the picture, the grid and the action button
        "Picture": "Imagem",
        "Box of the change": "Quadrado da mudança",
        "Found it": "Achei",
        "Space": "Espaço",
        "Confirm choice": "Confirmar a escolha",
        "Next picture": "Próxima imagem",
        "Continue": "Continuar",
        // the practice end
        "Practice is over. Now come 12 pictures. In each one, look for the change, press “Found it” and then choose the box. You have one try per picture and at most 30 seconds. Please do not tell anyone what you found.": "Fim do treino. Agora vêm 12 imagens. Em cada uma, procure a mudança, use “Achei” e depois escolha o quadrado. Você tem uma chance por imagem e no máximo 30 segundos. Não conte a ninguém o que você encontrou.",
        "Start the pictures": "Começar as imagens",
        // the pause screen (the restart text is drafted for review)
        "The picture does not fit into the window right now. Enlarge the window or turn your device, then tap “Resume”.": "A imagem não cabe inteira na janela agora. Aumente a janela ou gire o aparelho e depois toque em “Retomar”.",
        "The task is paused. The last picture does not count.": "A tarefa está em pausa. A última imagem não conta.",
        "The task is paused. The picture starts again when you continue.": "A tarefa está em pausa. A imagem recomeça quando você continuar.",
        "Resume": "Retomar",
        "Done – thank you!": "Concluído. Agradecemos a sua participação!",
        // "End task" and its dialog, verbatim
        "End task": "Encerrar a tarefa",
        "End the task? Your answers so far will then not count towards the class result.": "Quer parar a tarefa? Se sair agora, suas respostas não entram no resultado da turma.",
        "Keep going": "Continuar",
        "End": "Encerrar"
    }, {
        // the grid's accessible names "Row r, column c" piece by piece
        "Row ": "Linha ",
        ", column ": ", coluna "
    }),
    summary: section({
        "Change blindness: the flicker paradigm with and without a blank": "Cegueira para mudanças: paradigma flicker com e sem tela vazia",
        "You skipped the task.": "Você pulou a tarefa.",
        "Your participation is counted.": "Sua participação foi contabilizada.",
        "You ended the task early. This round gives no comparison.": "Você encerrou a tarefa antes do fim. Não é possível fazer a comparação nesta rodada.",
        "It does not count towards the class result.": "Ela não entra no resultado da turma.",
        // the tiles, verbatim; a missing value is a dash read as "missing"
        "With the blank (median)": "Com tela vazia (mediana)",
        "Without the blank (median)": "Sem tela vazia (mediana)",
        "Your difference": "Sua diferença",
        "Found with / without the blank": "Achadas com / sem tela vazia",
        "With the blank: central object / marginal detail": "Com tela vazia: objeto central / detalhe",
        "30 s (time limit)": "30 s (tempo-limite)",
        " of 6": " de 6",
        "missing": "sem valor",
        "Blank = the brief grey field between the two versions.": "Tela vazia = o breve campo cinza entre as duas versões.",
        // the personal figure
        "Your 12 searches": "Suas 12 buscas",
        "with the blank": "com tela vazia",
        "without the blank": "sem tela vazia",
        "found": "achada",
        "wrong box (counts as 30 s)": "quadrado errado (conta como 30 s)",
        "not found (30 s)": "não achada (30 s)",
        "median": "mediana",
        // the result sentences, verbatim (the numbers in their own text nodes)
        "With the blank, your median search time was ": "Com tela vazia, seu tempo mediano de busca foi de ",
        " s; without it, ": " s; sem ela, foi de ",
        " s, that is ": " s, ou seja, ",
        " s longer.": " s a mais.",
        " s shorter.": " s a menos.",
        " s, the same.": " s, o mesmo tempo.",
        "With the blank, you did not find most changes correctly within 30 s (median at the time limit); without it, ": "Com tela vazia, você não achou corretamente a maioria das mudanças em 30 s (mediana no tempo-limite); sem ela, a mediana foi de ",
        " s, that is at least ": " s, ou seja, pelo menos ",
        "Your comparison needs more valid pictures: at least 4 valid pictures with and without the blank, and at least 4 changes found correctly without the blank.": "Para a sua comparação faltam imagens válidas: são necessárias pelo menos 4 imagens válidas tanto com quanto sem tela vazia, e pelo menos 4 mudanças achadas corretamente sem tela vazia.",
        "This device had seen these pictures in an earlier round. Your values are shown here; they do not count towards the class result.": "Este aparelho já tinha mostrado estas imagens numa rodada anterior. Seus valores aparecem aqui, mas não entram no resultado da turma.",
        // the lecturer panel "Show the scenes" (localised with the summary section)
        "Central objects": "Objetos centrais",
        "Marginal details": "Detalhes marginais",
        "with the blank: ": "com tela vazia: ",
        "without the blank: ": "sem tela vazia: ",
        " s · ": " s · ",
        " % found (n = ": "% achadas (n = ",
        "The scenes differ a lot; the comparison of central objects and marginal details rests on exactly these twelve drawings.": "As cenas diferem muito entre si; a comparação entre objetos centrais e detalhes marginais se baseia exatamente nestes doze desenhos.",
        "Play with the blank": "Reproduzir com tela vazia",
        "Play without the blank": "Reproduzir sem tela vazia",
        "Stop": "Parar",
        "Show the change": "Mostrar a mudança",
        "Back to all scenes": "Voltar a todas as cenas",
        "Playback with the blank flickers about two and a half times per second. Announce it; anyone sensitive can look away.": "A reprodução com tela vazia pisca cerca de duas vezes e meia por segundo. Avise a turma antes; quem for sensível pode desviar o olhar.",
        // the scenes' names (the material table)
        "Kitchen": "Cozinha",
        "Harbour": "Porto",
        "Street": "Rua",
        "Market": "Mercado",
        "Living room": "Sala de estar",
        "Farm": "Fazenda",
        "Workshop": "Oficina",
        "Station": "Estação",
        "Beach": "Praia",
        "Playground": "Parquinho"
    })
} satisfies TaskRuntimeCopyEntry
