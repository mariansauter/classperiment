import { section, type TaskRuntimeCopyEntry } from "../types"

// The German sentences of the specification (instruction, try-out,
// the screen before the main part, the start screen, the omission
// message, the feedback line) in its du-form; no number or colour name
// is shown during the task. The wheel's aria-valuetext is set by the
// runner in the page's language (not a localized attribute).
export default {
    instructions: section({
        "Colours in Memory": "Cores na memória",
        "Remember the colours and their positions. After a short pause, one position is highlighted. On the colour wheel, choose the colour that was there as precisely as you can, and confirm your choice. Accuracy matters more than speed. You have up to 8 seconds for this.": "Memorize as cores e as posições delas. Depois de uma pausa curta, uma posição fica destacada. No círculo de cores, escolha com a maior exatidão possível a cor que estava ali e confirme. Aqui, a exatidão importa mais do que a rapidez. Você tem até 8 segundos para isso.",
        "First you try out the colour wheel, then you practise 6 times. In a classroom session, the explanation and results appear after the instructor releases them.": "Primeiro, você experimenta o círculo de cores; depois, treina 6 vezes. Em uma sessão em sala, a explicação e os resultados aparecem quando forem mostrados para toda a turma.",
        "1 try-out, 6 practice trials, then 48 trials in 2 blocks": "1 teste do círculo, 6 tentativas de treino e depois 48 tentativas em 2 blocos"
    }),
    runner: section({
        "For this task you need to be able to tell colours apart. You can skip the task.": "Para esta tarefa, é preciso distinguir cores. Você pode pular a tarefa.",
        "Start": "Começar",
        "Skip task": "Pular a tarefa",
        "Try out the colour wheel. Here the target colour stays visible. Click or tap the matching hue, then choose “Confirm colour”.": "Experimente o círculo de cores. Aqui a cor-alvo continua visível. Clique ou toque no tom correspondente e depois em “Confirmar cor”.",
        "You can also drag along the ring. With the keyboard, the arrow keys move the choice from the top of the wheel in small steps, with Shift in larger steps; Enter or the space bar confirms.": "Você também pode arrastar ao longo do anel. No teclado, as setas movem a seleção a partir do topo do círculo em passos pequenos e, com Shift, em passos maiores; Enter ou a barra de espaço confirma.",
        "Get ready …": "Prepare-se…",
        "Try-out": "Teste do círculo",
        "Practice": "Treino",
        "Block ": "Bloco ",
        " of 2": " de 2",
        "Colour wheel": "Círculo de cores",
        "Arrow keys choose a colour, Enter or the space bar confirms.": "As setas escolhem uma cor; Enter ou a barra de espaço confirma.",
        "Confirm colour": "Confirmar cor",
        "Target": "Alvo",
        "Your colour": "Sua cor",
        "Deviation: ": "Desvio: ",
        "° on the colour wheel": "° no círculo de cores",
        "No confirmed colour recorded": "Nenhuma cor confirmada",
        "Choose a colour on the wheel and confirm it within 8 seconds.": "Escolha uma cor no círculo e confirme em até 8 segundos.",
        "Now 6 practice trials follow, with the timing of the task. After each one you see the target colour, your colour and the deviation.": "Agora vêm 6 tentativas de treino, no mesmo ritmo da tarefa. Depois de cada uma, você vê a cor-alvo, a sua cor e o desvio.",
        "Start practice": "Começar o treino",
        "Now 48 trials follow. You will get a summary only at the end.": "Agora vêm 48 tentativas. Você só recebe um resumo no final.",
        "Short break. Continue when you are ready.": "Pausa curta. Continue quando quiser.",
        "Continue": "Continuar",
        "The task paused because the window size, the zoom or the orientation changed during a trial. This trial is not counted. Keep the device still and continue when you are ready.": "A tarefa foi pausada porque o tamanho da janela, o zoom ou a orientação da tela mudou durante uma tentativa. Esta tentativa não conta. Mantenha o aparelho parado e continue quando quiser.",
        "The task paused because the page was in the background. This trial is not counted. Continue when you are ready.": "A tarefa foi pausada porque a página ficou em segundo plano. Esta tentativa não conta. Continue quando quiser.",
        // the pauses that void no trial (between trials, after an answer, during the frame measurement)
        "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.": "A tarefa foi pausada porque o tamanho da janela, o zoom ou a orientação da tela mudou. Mantenha o aparelho parado e continue quando quiser.",
        "The task paused because the page was in the background. Continue when you are ready.": "A tarefa foi pausada porque a página ficou em segundo plano. Continue quando quiser.",
        "Done. Thank you.": "Concluído. Agradecemos a sua participação."
    }),
    summary: section({
        "Continuous colour report: two or six colours": "Relato contínuo de cor: duas ou seis cores",
        "Continuous colour report: two or four colours": "Relato contínuo de cor: duas ou quatro cores",
        "You skipped the task. Your participation is counted.": "Você pulou a tarefa. Sua participação foi registrada.",
        "Your additional deviation with 6 colours is": "Seu desvio adicional com 6 cores é de",
        "Your additional deviation with 4 colours is": "Seu desvio adicional com 4 cores é de",
        ": the mean deviation on the colour wheel with six colours minus that with two.": ": o desvio médio no círculo de cores com seis cores menos o desvio com duas.",
        ": the mean deviation on the colour wheel with four colours minus that with two.": ": o desvio médio no círculo de cores com quatro cores menos o desvio com duas.",
        "This describes this run; a short run does not show a fixed number of memory slots.": "Isso descreve esta rodada; uma rodada curta não mostra um número fixo de espaços na memória.",
        "For a comparison, at least 16 confirmed, technically valid answers with two colours and 16 with six colours are needed.": "Para uma comparação, são necessárias pelo menos 16 respostas confirmadas e tecnicamente válidas com duas cores e 16 com seis cores.",
        "For a comparison, at least 16 confirmed, technically valid answers with two colours and 16 with four colours are needed.": "Para uma comparação, são necessárias pelo menos 16 respostas confirmadas e tecnicamente válidas com duas cores e 16 com quatro cores.",
        "Additional deviation with 6 colours": "Desvio adicional com 6 cores",
        "Additional deviation with 4 colours": "Desvio adicional com 4 cores",
        // the tile's sub-line (a variable in the SummaryView)
        "task skipped": "tarefa pulada",
        "fewer than 16 valid answers with 2 or 6 colours": "menos de 16 respostas válidas com 2 ou 6 cores",
        "fewer than 16 valid answers with 2 or 4 colours": "menos de 16 respostas válidas com 2 ou 4 cores",
        "6 minus 2 colours": "6 menos 2 cores",
        "4 minus 2 colours": "4 menos 2 cores",
        "2 colours": "2 cores",
        "6 colours": "6 cores",
        "4 colours": "4 cores",
        "mean deviation; valid": "desvio médio; válidas:",
        "of 24": "de 24",
        "Your answers by the size of the deviation (share of your valid answers)": "Suas respostas pelo tamanho do desvio (proporção das suas respostas válidas)",
        "Deviation": "Desvio",
        "Omissions:": "Omissões:",
        "(2 colours),": "(2 cores),",
        "(6 colours); technically invalid:": "(6 cores); inválidas por falha técnica:",
        "(4 colours); technically invalid:": "(4 cores); inválidas por falha técnica:",
        "(6 colours).": "(6 cores).",
        "(4 colours).": "(4 cores).",
        "Degrees refer to the colour wheel, not to visual angle.": "Os graus se referem ao círculo de cores, não ao ângulo visual."
    })
} satisfies TaskRuntimeCopyEntry
