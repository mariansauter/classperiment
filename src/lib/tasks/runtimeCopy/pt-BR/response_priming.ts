import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences in its du-form (the intro, the
// screens, the progress lines, the feedback and question line, the
// fields, the pause texts, the end dialogs, the result tiles, the table
// and the sentences); the stimuli are arrows and line patterns drawn in
// code, without any text. Every German meaning has its own English
// text: Continue / Resume / Keep going / End task / End / Skip task /
// Skip today
export default {
    instructions: section({
        "Arrows and Patterns": "Setas e padrões",
        // the specification's introduction, verbatim
        "In each trial a large arrow appears above or below the middle. Indicate as quickly and accurately as possible which way it points: F for left, J for right. On a phone, tap the left or the right field below the picture.": "Em cada tentativa, aparece uma seta grande acima ou abaixo do centro. Indique para que lado ela aponta, o mais rápido possível, tentando não errar: F para a esquerda, J para a direita. No celular, toque na área da esquerda ou da direita abaixo da imagem.",
        "Keep looking at the middle. Shortly before the large arrow, a small arrow flashes there each time, often followed by a pattern of lines. The small arrow does not tell you which way the large one points: respond only to the large arrow.": "Mantenha o olhar no centro. Pouco antes da seta grande, sempre pisca ali uma seta pequena, muitas vezes seguida de um padrão de traços. A seta pequena não indica para que lado a grande aponta: responda só à seta grande.",
        "You start with 12 practice trials with feedback. Then come 168 trials in two blocks with a short break, and finally a short part with 24 trials about the small arrow. The whole task takes about 6 minutes.": "Primeiro há 12 tentativas de treino, em que você vê se acertou. Depois vêm 168 tentativas em dois blocos, com uma pausa curta, e por fim uma parte curta de 24 tentativas sobre a seta pequena. A tarefa toda leva cerca de 6 minutos.",
        "12 practice trials, then 168 trials in 2 blocks and 24 trials about the small arrow": "12 tentativas de treino, depois 168 tentativas em 2 blocos e 24 tentativas sobre a seta pequena",
        // the preview's captions and the fields' words
        "small arrow": "seta pequena",
        "pattern": "padrão",
        "large arrow (above or below)": "seta grande (acima ou abaixo)",
        "left": "esquerda",
        "right": "direita"
    }),
    runner: section({
        // the answer fields (the preview on the instructions page speaks like the runner)
        "small arrow": "seta pequena",
        "pattern": "padrão",
        "large arrow (above or below)": "seta grande (acima ou abaixo)",
        "left": "esquerda",
        "right": "direita",
        // the fields' accessible names
        "Left (F)": "Esquerda (F)",
        "Right (J)": "Direita (J)",
        // the question line of the identification part
        "Which way did the small arrow point?": "Para que lado apontava a seta pequena?",
        // the start screen
        "Place your device on a steady surface or hold it still. Do not set the brightness too low, and keep it unchanged during the task.": "Apoie o aparelho num lugar firme ou segure sem mexer. Não deixe o brilho baixo demais e não mude o brilho durante a tarefa.",
        "Start practice": "Começar o treino",
        "Skip task": "Pular a tarefa",
        // the display check (the wording of visual_masking, as the task's own entries)
        "The brief display could not be shown reliably just now. Close other active windows or try the task on another device.": "Agora há pouco não foi possível mostrar o estímulo rápido de forma confiável. Feche as outras janelas abertas ou tente a tarefa em outro aparelho.",
        "Turn off power-saving mode.": "Desligue o modo de economia de energia.",
        "Try again": "Tentar de novo",
        "Skip today": "Pular hoje",
        "The brief display ran irregularly just now. Close other windows, turn off power-saving mode and keep this page in front.": "O estímulo rápido apareceu de forma irregular agora há pouco. Feche outras janelas, desligue o modo de economia de energia e mantenha esta página em primeiro plano.",
        "Continue when you are ready.": "Continue quando quiser.",
        "Continue": "Continuar",
        // the practice end (the score in its own text node)
        "Practice is over: ": "Fim do treino: ",
        " of 12 trials were correct. Now come 168 trials in two blocks with a short break. From now on, feedback only follows errors.": " de 12 respostas certas. Agora vêm 168 tentativas em dois blocos, com uma pausa curta. A partir de agora, só os erros são sinalizados.",
        "Start the main part": "Começar a parte principal",
        "Repeat practice": "Repetir o treino",
        // the break and the screen before the identification part
        "Break. Block 1 of 2 is done. Keep responding only to the large arrow, as quickly and accurately as possible.": "Pausa. O bloco 1 de 2 terminou. Continue respondendo só à seta grande, o mais rápido possível, tentando não errar.",
        "Almost done. Finally, 24 trials with a different task. The small arrow was there in every trial, even when the pattern came. Now watch the small arrow in the middle: after each trial we ask which way it pointed. If you did not see it, guess. You have up to 4 seconds for each answer; you do not need to be fast here. You do not need to respond to the large arrow.": "Falta pouco. Por fim, 24 tentativas com outra tarefa. A seta pequena apareceu em todas as tentativas, mesmo quando veio o padrão. Agora preste atenção à seta pequena no centro: depois de cada tentativa, perguntamos para que lado ela apontava. Se não viu, tente adivinhar. Você tem até 4 segundos para cada resposta; aqui a rapidez não importa. Não é preciso responder à seta grande.",
        "Start the identification part": "Começar a parte de identificação",
        "Done – thank you!": "Concluído. Agradecemos a sua participação!",
        // the progress line (the numbers in their own text nodes)
        "Get ready …": "Prepare-se…",
        "Practice · trial ": "Treino · tentativa ",
        " of 12": " de 12",
        "Identification · trial ": "Identificação · tentativa ",
        " of 24": " de 24",
        "Block ": "Bloco ",
        " of 2 · trial ": " de 2 · tentativa ",
        " of 84": " de 84",
        // the feedback line
        "Correct": "Certo",
        "Wrong direction": "Direção errada",
        "Too early": "Cedo demais",
        "Too slow": "Tarde demais",
        "No answer recorded": "Nenhuma resposta registrada",
        // the pause page and the zoom sentence (visual_masking's wording, as the task's own entries)
        "The task is paused.": "A tarefa está em pausa.",
        "The last trial does not count.": "A última tentativa não conta.",
        "To continue, set the zoom back to how it was when this block began.": "Para continuar, volte o zoom para como estava no início deste bloco.",
        "Resume": "Retomar",
        // "End task" and its two dialogs, verbatim
        "End task": "Encerrar a tarefa",
        "End the task? Your answers so far will then not count towards the class result.": "Quer parar a tarefa? Se sair agora, suas respostas não entram no resultado da turma.",
        "End the identification part? Your answers from the main part stay saved.": "Quer encerrar a parte de identificação? Suas respostas da parte principal continuam salvas.",
        "Keep going": "Continuar",
        "End": "Encerrar",
        "The question about ending appears after this trial.": "A pergunta sobre encerrar aparece depois desta tentativa."
    }),
    summary: section({
        "Response priming with arrows: visible and masked primes": "Priming de resposta com setas: primes visíveis e mascarados",
        "The display showed fewer than 50 frames per second, so the brief arrows could not be shown reliably.": "A tela mostrou menos de 50 quadros por segundo, por isso as setas rápidas não puderam ser mostradas de forma confiável.",
        "You skipped the task.": "Você pulou a tarefa.",
        "Your participation is counted.": "Sua participação foi contabilizada.",
        "You ended the task early. This round gives no priming effect.": "Você encerrou a tarefa antes do fim. Não é possível calcular o efeito de priming desta rodada.",
        "It does not count towards the class result.": "Ela não entra no resultado da turma.",
        // the tiles, verbatim; a missing value is the platform's dash
        "No pattern": "Sem padrão",
        "Pattern with the large arrow": "Padrão junto com a seta grande",
        "Pattern before the large arrow": "Padrão antes da seta grande",
        "opposite minus same direction": "direção oposta menos mesma direção",
        "Small arrow identified – with pattern": "Seta pequena identificada: com padrão",
        "Small arrow identified – without pattern": "Seta pequena identificada: sem padrão",
        "Large arrow correct": "Acertos na seta grande",
        " of ": " de ",
        // the table
        "Your response times (median, ms)": "Seus tempos de resposta (mediana, ms)",
        "Condition": "Condição",
        "same direction": "mesma direção",
        "opposite direction": "direção oposta",
        "difference": "diferença",
        "no pattern": "sem padrão",
        "pattern with the large arrow": "padrão junto com a seta grande",
        "pattern before the large arrow": "padrão antes da seta grande",
        // the result sentences, verbatim (the numbers in their own text nodes)
        "Your values need more valid trials: with the pattern, each of the two pattern conditions needs at least 22 of 36 correct answers within 1.5 s, for the same direction and for the opposite direction each.": "Para os seus valores faltam tentativas válidas: com padrão, cada uma das duas condições precisa de pelo menos 22 de 36 respostas certas em até 1,5 s, tanto para a mesma direção quanto para a direção oposta.",
        "When the pattern came together with the large arrow, your median answer was ": "Quando o padrão veio junto com a seta grande, sua resposta mediana foi ",
        " ms slower when the small arrow pointed the other way than when it pointed the same way.": " ms mais lenta quando a seta pequena apontava para o outro lado do que quando apontava para o mesmo lado.",
        " ms faster when the small arrow pointed the other way than when it pointed the same way.": " ms mais rápida quando a seta pequena apontava para o outro lado do que quando apontava para o mesmo lado.",
        "When the pattern came together with the large arrow, your median answer was just as fast whether the small arrow pointed the same way or the other way.": "Quando o padrão veio junto com a seta grande, sua resposta mediana foi igualmente rápida, apontasse a seta pequena para o mesmo lado ou para o outro.",
        "Your value without the pattern needs more valid trials (at least 6 of 12 for each direction).": "Para o valor sem padrão faltam tentativas válidas (pelo menos 6 de 12 em cada direção).",
        "You identified the small arrow with the pattern correctly in ": "Você identificou corretamente a seta pequena com padrão em ",
        " trials (": " tentativas (",
        " %). Pure guessing gives half on average. Fewer hits do not show that you did not see the small arrow – ": "%). Adivinhando ao acaso, acerta-se em média a metade. Menos acertos não mostram que você não viu a seta pequena: ",
        " trials are too few for that.": " tentativas são poucas demais para isso.",
        "This was a repeat on this device: your values are shown here, but only the first round counts towards the class result.": "Esta foi uma repetição neste aparelho: seus valores aparecem aqui, mas só a primeira rodada entra no resultado da turma.",
        "You ended the part about the small arrow; there are no values for it.": "Você encerrou a parte sobre a seta pequena; não há valores para ela."
    })
} satisfies TaskRuntimeCopyEntry
