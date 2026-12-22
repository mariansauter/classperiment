import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences in its du-form (the intro, the
// screens, the assignment lines, the feedback, the pause page, the end
// dialog, the result tiles and sentences); the stimuli are the digits
// 1-9 without 5, which equal no key here (tests/snarc.test.ts)
export default {
    instructions: section({
        "Even or Odd?": "Par ou ímpar?",
        // the specification's introduction, verbatim
        "In each trial a digit appears in the middle. Decide as quickly and as accurately as possible whether it is even or odd.": "Em cada tentativa, aparece um dígito no meio da tela. Decida se ele é par ou ímpar, o mais rápido possível, tentando não errar.",
        "One of the two answers belongs to the left side, the other to the right. The task has two parts; after the first part the assignment switches. Before each part you see the assignment and practise 8 trials with feedback.": "Uma das duas respostas fica do lado esquerdo, a outra do lado direito. A tarefa tem duas partes; depois da primeira, a distribuição se inverte. Antes de cada parte, você vê a distribuição e faz 8 tentativas de treino, em que vê se acertou.",
        "On a laptop: left index finger on F, right index finger on J – please do not use the mouse. On a phone: hold it upright with both hands and tap the left field with your left thumb and the right field with your right thumb.": "No notebook: indicador esquerdo no F, indicador direito no J; não use o mouse. No celular: segure na vertical com as duas mãos e toque na área da esquerda com o polegar esquerdo e na da direita com o polegar direito.",
        "There are 160 trials in all. The whole task takes about 5 minutes.": "São 160 tentativas ao todo. A tarefa toda leva cerca de 5 minutos."
    }),
    runner: section({
        // the preview on the instructions page (it speaks like the runner)
        "left (F)": "esquerda (F)",
        "right (J)": "direita (J)",
        "Which side is even and which is odd is shown before each part.": "Antes de cada parte, você vê qual lado é par e qual é ímpar.",
        // the progress line
        "Get ready …": "Prepare-se…",
        "Practice · trial ": "Treino · tentativa ",
        " of 8": " de 8",
        "Part ": "Parte ",
        " of 2 · trial ": " de 2 · tentativa ",
        " of 80": " de 80",
        // the answer fields (lower case on purpose: not the noun „Gerade“)
        "even": "par",
        "odd": "ímpar",
        // the assignment, always left first, in the device's wording
        "Left side – key F: even · Right side – key J: odd": "Lado esquerdo, tecla F: par · Lado direito, tecla J: ímpar",
        "Left side – key F: odd · Right side – key J: even": "Lado esquerdo, tecla F: ímpar · Lado direito, tecla J: par",
        "Left field – left thumb: even · Right field – right thumb: odd": "Área da esquerda, polegar esquerdo: par · Área da direita, polegar direito: ímpar",
        "Left field – left thumb: odd · Right field – right thumb: even": "Área da esquerda, polegar esquerdo: ímpar · Área da direita, polegar direito: par",
        // the screens, verbatim
        "Part 1 of 2": "Parte 1 de 2",
        "Answer as quickly and as accurately as possible. You first practise 8 trials with feedback.": "Responda o mais rápido possível, tentando não errar. Primeiro você faz 8 tentativas de treino, em que vê se acertou.",
        "Start practice": "Começar o treino",
        "Skip task": "Pular a tarefa",
        "Practice is over: ": "Fim do treino: ",
        " of 8 correct. Part ": " de 8 respostas certas. Agora começa a parte ",
        " of 2 starts now: 80 trials with this assignment. From now on, feedback only follows errors.": " de 2: 80 tentativas com esta distribuição. A partir de agora, só os erros são sinalizados.",
        "Please answer with the keys F and J, not with the mouse.": "Responda com as teclas F e J, não com o mouse.",
        "Start part 1": "Começar a parte 1",
        "Start part 2": "Começar a parte 2",
        "Repeat practice": "Repetir o treino",
        "Part 1 is done – take a short break. Now the assignment switches:": "A parte 1 terminou: faça uma pausa curta. Agora a distribuição se inverte:",
        "You first practise 8 trials with feedback again.": "Primeiro você faz de novo 8 tentativas de treino, em que vê se acertou.",
        "Done – thank you!": "Concluído. Agradecemos a sua participação!",
        // the feedback: the practice words (PracticeFeedback) and the main part's lines
        "Correct": "Certo",
        "Wrong": "Errado",
        "Too slow": "Tarde demais",
        "Too early": "Cedo demais",
        "Left: even · Right: odd": "Esquerda: par · Direita: ímpar",
        "Left: odd · Right: even": "Esquerda: ímpar · Direita: par",
        "Too early – wait until the digit appears.": "Cedo demais: espere o dígito aparecer.",
        // the pause page, verbatim
        "The task is paused.": "A tarefa está em pausa.",
        "The last trial does not count.": "A última tentativa não conta.",
        "Make sure the light grey digit field and both answer fields are fully visible, then choose “Resume”.": "Confira se a área cinza-clara do número e as duas áreas de resposta aparecem inteiras e depois escolha “Retomar”.",
        "Resume": "Retomar",
        // "End task" and its dialog, verbatim
        "End task": "Encerrar a tarefa",
        "End the task? Your answers so far will then not count towards the class result.": "Quer parar a tarefa? Se sair agora, suas respostas não entram no resultado da turma.",
        "Keep going": "Continuar",
        "End": "Encerrar",
        "The question about ending appears after this trial.": "A pergunta sobre encerrar aparece depois desta tentativa."
    }),
    summary: section(
        {
            "SNARC effect: numbers and space in parity judgments": "Efeito SNARC: números e espaço no julgamento de paridade",
            "You skipped the task.": "Você pulou a tarefa.",
            "Your participation is counted.": "Sua participação foi contabilizada.",
            "You ended the task early. This round gives no slope.": "Você encerrou a tarefa antes do fim. Não é possível calcular a inclinação desta rodada.",
            "It does not count towards the class result.": "Ela não entra no resultado da turma.",
            // the tiles, verbatim; a missing value is a dash read as "missing"
            "Your slope": "Sua inclinação",
            "per number step": "por unidade",
            "Large minus small digits": "Dígitos grandes menos pequenos",
            "Correct": "Respostas certas",
            "Response time (median)": "Tempo de resposta mediano",
            "missing": "sem valor",
            // the personal figure
            "right minus left (ms)": "direita menos esquerda (ms)",
            "Digit": "Dígito",
            "Above 0: faster on the left · below 0: faster on the right": "Acima de 0: mais rápido à esquerda · abaixo de 0: mais rápido à direita",
            // the result sentences, verbatim (the number in its own text node)
            "With every number one step larger, the right side gained ": "Quando o número aumentava uma unidade, o lado direito ganhava em média ",
            " ms on the left, on average: small numbers were relatively faster on the left, large ones relatively faster on the right.": " ms em relação ao esquerdo: números pequenos foram relativamente mais rápidos à esquerda, e os grandes, relativamente mais rápidos à direita.",
            "With every number one step larger, the left side gained ": "Quando o número aumentava uma unidade, o lado esquerdo ganhava em média ",
            " ms on the right, on average – the reverse of the pattern that is typical for people who read from left to right.": " ms em relação ao direito: o inverso do padrão típico de quem lê da esquerda para a direita.",
            "For you, the difference between right and left did not depend on the size of the number (slope 0.0).": "No seu caso, a diferença entre direita e esquerda não dependeu do tamanho do número (inclinação 0,0).",
            "A single value from 160 trials is very uncertain: a second round would probably give a clearly different value, and even with a real effect many individuals show the reverse direction by chance.": "Um valor isolado, vindo de 160 tentativas, é muito incerto: numa segunda rodada, provavelmente sairia um valor bem diferente, e, mesmo com um efeito real, muitas pessoas mostram por acaso a direção inversa.",
            "Your slope needs more valid answers: for every digit, at least 5 correct answers between 200 and 1,500 ms on each side.": "Para a sua inclinação faltam respostas válidas: são necessárias, para cada dígito, pelo menos 5 respostas certas entre 200 e 1.500 ms de cada lado.",
            "This was a repeat on this device: your values are shown here, but only the first round counts towards the class result.": "Esta foi uma repetição neste aparelho: seus valores aparecem aqui, mas só a primeira rodada entra no resultado da turma.",
            "You answered mostly with the mouse or a pen. A pointer that travels between the fields changes the response times for each side.": "Você respondeu principalmente com o mouse ou uma caneta. Um cursor que se desloca entre as áreas altera os tempos de resposta de cada lado.",
            "That is why this round does not count towards the class result.": "Por isso esta rodada não entra no resultado da turma."
        },
        {
            // the personal figure's accessible name around the slope (aria-label)
            "Right-minus-left difference by digit with the fitted line, slope ": "Diferença direita menos esquerda por dígito, com a reta ajustada, inclinação ",
            " ms per number step": " ms por unidade"
        }
    )
} satisfies TaskRuntimeCopyEntry
