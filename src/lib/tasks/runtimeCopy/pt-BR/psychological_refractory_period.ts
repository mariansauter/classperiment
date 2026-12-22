import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the introduction, the feedback
// lines, the screens, the pause and end texts, the result sentences) in
// its du-form; every German meaning has its own English key ("Continue" =
// „Weiter", "Resume" = „Fortsetzen", "Keep going" = „Weitermachen", "End
// task" = „Aufgabe beenden", "End" = „Beenden", "Skip task" = „Aufgabe
// überspringen"). The stimuli are shapes without text.
export default {
    instructions: section({
        "Shape and Arrow": "Forma e seta",
        // the specification's introduction, verbatim
        "Each trial shows two signs in quick succession: first a shape on the left, then an arrow on the right. Answer both – always the shape first, then the arrow.": "Em cada tentativa, aparecem dois símbolos em sequência rápida: primeiro uma forma à esquerda, depois uma seta à direita. Responda aos dois, sempre primeiro à forma e depois à seta.",
        "Shape with your left hand: D for a circle, F for a square.": "Forma com a mão esquerda: D para círculo, F para quadrado.",
        "Arrow with your right hand: J for an arrow pointing left, K for an arrow pointing right.": "Seta com a mão direita: J para seta apontando para a esquerda, K para seta apontando para a direita.",
        "On a phone, hold it upright and tap the shape with your left thumb and the arrow with your right thumb. On a laptop, please use the keys, not the mouse.": "No celular, segure o aparelho na vertical e toque na forma com o polegar esquerdo e na seta com o polegar direito. No notebook, use as teclas, não o mouse.",
        "Answer the shape as soon as it appears, without waiting for the arrow. Then answer the arrow as quickly and accurately as possible.": "Responda à forma assim que ela aparecer, sem esperar a seta. Depois responda à seta o mais rápido possível, tentando não errar.",
        "You start with 8 practice trials with feedback. Then come 80 trials in two blocks with a short break. The whole task takes about 4 minutes.": "Primeiro há 8 tentativas de treino, em que você vê se acertou. Depois vêm 80 tentativas em dois blocos, com uma pausa curta. A tarefa toda leva cerca de 4 minutos."
    }),
    runner: section({
        // the progress line
        "Practice · trial ": "Treino · tentativa ",
        " of 8": " de 8",
        "Block ": "Bloco ",
        " of 2 · trial ": " de 2 · tentativa ",
        " of 40": " de 40",
        // the four answer fields' accessible names (the specification's)
        "Circle (D)": "Círculo (D)",
        "Square (F)": "Quadrado (F)",
        "Arrow pointing left (J)": "Seta para a esquerda (J)",
        "Arrow pointing right (K)": "Seta para a direita (K)",
        // the feedback lines, verbatim
        "Correct": "Certo",
        "Shape: wrong key": "Forma: tecla errada",
        "Arrow: wrong key": "Seta: tecla errada",
        "Shape first, then the arrow": "Primeiro a forma, depois a seta",
        "Too slow": "Tarde demais",
        "Too early": "Cedo demais",
        "Almost at the same time – answer the shape right away, without waiting for the arrow": "Quase ao mesmo tempo: responda à forma logo, sem esperar a seta",
        "One pointer for both answers does not count – use the keys D, F, J, K or two fingers": "As duas respostas com o mesmo mouse ou caneta não valem: use as teclas D, F, J, K ou dois dedos",
        // the screens, verbatim
        "Start practice": "Começar o treino",
        "Skip task": "Pular a tarefa",
        "Practice is over: ": "Fim do treino: ",
        " of 8 trials were fully correct.": " de 8 tentativas estavam totalmente certas.",
        "The main part starts now: 80 trials in two blocks. From now on, feedback only follows errors and answers given almost at the same time.": "Agora começa a parte principal: 80 tentativas em dois blocos. A partir de agora, só são sinalizados os erros e as respostas dadas quase ao mesmo tempo.",
        "Start the main part": "Começar a parte principal",
        "Repeat practice": "Repetir o treino",
        "Break. Block 1 of 2 is done. Remember: answer the shape as soon as it appears, then the arrow.": "Pausa. O bloco 1 de 2 terminou. Lembre-se: responda à forma assim que ela aparecer e depois à seta.",
        "Continue": "Continuar",
        "The task is paused. The last trial does not count.": "A tarefa está em pausa. A última tentativa não conta.",
        // a pause that voided nothing, and an area that could not be shown whole (drafted)
        "The task is paused.": "A tarefa está em pausa.",
        "The task is paused. Make sure the grey field and the four answer fields are fully visible.": "A tarefa está em pausa. Confira se o campo cinza e as quatro áreas de resposta aparecem inteiros.",
        "Resume": "Retomar",
        "Done – thank you!": "Concluído. Agradecemos a sua participação!",
        // "End task" and its dialog, verbatim
        "End task": "Encerrar a tarefa",
        "End the task? Your answers so far will then not count towards the class result.": "Quer parar a tarefa? Se sair agora, suas respostas não entram no resultado da turma.",
        "Keep going": "Continuar",
        "End": "Encerrar",
        "The question about ending appears after this trial.": "A pergunta sobre encerrar aparece depois desta tentativa."
    }),
    summary: section({
        "Psychological refractory period (PRP): two tasks in quick succession": "Período refratário psicológico (PRP): duas tarefas em sequência rápida",
        "You skipped the task.": "Você pulou a tarefa.",
        "Your participation is counted.": "Sua participação foi contabilizada.",
        "You ended the task early. This round gives no PRP effect.": "Você encerrou a tarefa antes do fim. Não é possível calcular o efeito PRP desta rodada.",
        "It does not count towards the class result.": "Ela não entra no resultado da turma.",
        // the tiles, verbatim; a missing value is a dash read as "missing"
        "Arrow at a 50 ms interval": "Seta com intervalo de 50 ms",
        "Arrow at a 950 ms interval": "Seta com intervalo de 950 ms",
        "Your PRP effect": "Seu efeito PRP",
        "Shape at 50 / 950 ms": "Forma com 50 / 950 ms",
        "Correct: shape / arrow": "Acertos: forma / seta",
        "Answered almost at the same time": "Respostas quase simultâneas",
        "missing": "sem valor",
        // the personal figure (the title drafted, the legend verbatim)
        "Your median response times at the four intervals, each counted from its own sign": "Seus tempos de resposta medianos nos quatro intervalos, cada um medido a partir do próprio símbolo",
        "Shape (first)": "Forma (primeira)",
        "Arrow (second)": "Seta (segunda)",
        // the result sentences, verbatim
        "Your PRP effect needs more valid trials: at every interval at least 8 trials with both answers correct, the shape first, not at the same time and not both with the mouse or a pen.": "Para calcular o seu efeito PRP, faltam tentativas válidas: em cada intervalo, são necessárias pelo menos 8 tentativas com as duas respostas certas, a forma primeiro, não ao mesmo tempo e não as duas com mouse ou caneta.",
        "At a 50 ms interval you needed just as long (median, counted from the arrow's appearance) as at 950 ms.": "Com intervalo de 50 ms, você levou o mesmo tempo (mediana, contada a partir do aparecimento da seta) que com 950 ms.",
        "At a 50 ms interval you needed ": "Com intervalo de 50 ms, você levou ",
        " ms longer (median, counted from the arrow's appearance) than at 950 ms.": " ms a mais (mediana, contada a partir do aparecimento da seta) do que com 950 ms.",
        " ms less (median, counted from the arrow's appearance) than at 950 ms.": " ms a menos (mediana, contada a partir do aparecimento da seta) do que com 950 ms.",
        "This was a repeat on this device: your values are shown here, but only the first round counts towards the class result.": "Esta foi uma repetição neste aparelho: seus valores aparecem aqui, mas só a primeira rodada entra no resultado da turma.",
        "You answered mostly with the mouse or a pen. One pointer for both tasks slows the second answer further.": "Você respondeu principalmente com mouse ou caneta. Usar o mesmo ponteiro para as duas tarefas deixa a segunda resposta ainda mais lenta.",
        "That is why this round does not count towards the class result.": "Por isso esta rodada não entra no resultado da turma."
    })
} satisfies TaskRuntimeCopyEntry
