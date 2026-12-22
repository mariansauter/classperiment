import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (title, instruction, the sentence
// before the main part, the closing line, the instability sentence,
// "Weiß ich nicht", "Zeile bestätigen", "Aufgabe überspringen") in its
// du-form; the room sentence comes from the page's shared notice
// (pages.task.space). The letters of the field and of the pad are never
// translated (they are no keys here).
export default {
    instructions: section({
        "Letters at a Glance": "Letras num relance",
        // v0.20.9: the letters per row and the time to answer follow the settings
        "Look at the middle. In a moment a field with three rows will appear very briefly. Remember as much as you can from the whole field. Only afterwards does an arrow show which row you should report. Enter its": "Olhe para o meio da tela. Em instantes, um campo com três linhas aparece muito rápido. Memorize o máximo que puder do campo inteiro. Só depois uma seta mostra qual linha você deve informar. Digite as",
        "four letters": "quatro letras",
        "three letters": "três letras",
        "from left to right. If you do not know one, choose “Don’t know”. Confirm your row; you have up to": "dessa linha, da esquerda para a direita. Se não souber alguma, escolha “Não sei”. Confirme a linha; você tem até",
        "seconds for this.": "segundos para isso.",
        "Tap or click the letters on the letter pad, or type them on the keyboard: ? stands for “Don’t know”, Backspace deletes, Enter confirms. Tap a position to correct it.": "Toque ou clique nas letras do teclado de letras ou use o teclado do computador: ? significa “Não sei”, Backspace apaga, Enter confirma. Toque em uma posição para corrigir.",
        "First, three examples in which the field stays visible, then 6 practice trials. In a classroom session, the explanation and results appear after the instructor releases them.": "Primeiro, três exemplos em que o campo continua visível; depois, 6 tentativas de treino. Em uma sessão em sala, a explicação e os resultados aparecem quando forem mostrados para toda a turma.",
        "3 examples, 6 practice trials, then 36 trials in 3 blocks": "3 exemplos, 6 tentativas de treino e depois 36 tentativas em 3 blocos"
    }),
    runner: section({
        // the start screen
        "Lay your device down so that it stays still, and keep the brightness and the display settings unchanged during the task.": "Apoie o aparelho para que fique parado e não mude o brilho nem as configurações da tela durante a tarefa.",
        "First, three examples in which the field stays visible, then 6 practice trials and 36 trials in 3 blocks.": "Primeiro, três exemplos em que o campo continua visível; depois, 6 tentativas de treino e 36 tentativas em 3 blocos.",
        "Start the examples": "Começar os exemplos",
        "Skip task": "Pular a tarefa",
        // the status line
        "Get ready …": "Prepare-se…",
        "Example ": "Exemplo ",
        " of 3": " de 3",
        "Practice ": "Treino ",
        " of 6": " de 6",
        "Block ": "Bloco ",
        "Trial ": "Tentativa ",
        " of 36": " de 36",
        // the examples
        "The arrow points to the top row. Enter its four letters from left to right, then confirm.": "A seta aponta para a linha de cima. Digite as quatro letras dessa linha, da esquerda para a direita, e confirme.",
        "The arrow points to the middle row. Enter its four letters from left to right, then confirm.": "A seta aponta para a linha do meio. Digite as quatro letras dessa linha, da esquerda para a direita, e confirme.",
        "The arrow points to the bottom row. Enter its four letters from left to right, then confirm.": "A seta aponta para a linha de baixo. Digite as quatro letras dessa linha, da esquerda para a direita, e confirme.",
        // v0.20.9: rows of three letters
        "The arrow points to the top row. Enter its three letters from left to right, then confirm.": "A seta aponta para a linha de cima. Digite as três letras dessa linha, da esquerda para a direita, e confirme.",
        "The arrow points to the middle row. Enter its three letters from left to right, then confirm.": "A seta aponta para a linha do meio. Digite as três letras dessa linha, da esquerda para a direita, e confirme.",
        "The arrow points to the bottom row. Enter its three letters from left to right, then confirm.": "A seta aponta para a linha de baixo. Digite as três letras dessa linha, da esquerda para a direita, e confirme.",
        " of 3 letters in the right position.": " de 3 letras na posição certa.",
        "In the examples the field stays visible and there is no time limit. Later the field appears only very briefly, and the arrow follows afterwards.": "Nos exemplos, o campo continua visível e não há limite de tempo. Depois, o campo aparece só por um instante, e a seta vem em seguida.",
        " of 4 letters in the right position.": " de 4 letras na posição certa.",
        "Next": "Avançar",
        // the queried row (the heading of the answer) and the answer positions
        "Top row": "Linha de cima",
        "Middle row": "Linha do meio",
        "Bottom row": "Linha de baixo",
        "Answer positions": "Posições da resposta",
        "Position ": "Posição ",
        "empty": "vazia",
        "right position": "na posição certa",
        "not right": "errada",
        // the letter pad
        "Letter pad": "Teclado de letras",
        "Don’t know": "Não sei",
        "Confirm row": "Confirmar linha",
        // the practice feedback
        "Correct row": "Linha correta",
        "Your answer": "Sua resposta",
        // the screens
        "Now 6 practice trials follow with the real timing: the field appears only very briefly, then the arrow. After each trial you see the correct row and your answer for a moment.": "Agora vêm 6 tentativas de treino no ritmo real: o campo aparece só por um instante e depois vem a seta. Depois de cada tentativa, você vê por um momento a linha correta e a sua resposta.",
        "Start practice": "Começar o treino",
        "Now 36 trials follow. After each trial you enter only the marked row. During this round we do not show the correct answers.": "Agora vêm 36 tentativas. Depois de cada uma, você digita só a linha marcada. Nesta parte, não mostramos as respostas certas.",
        "Start": "Começar",
        "Short break. Continue when you are ready.": "Pausa curta. Continue quando quiser.",
        "Continue": "Continuar",
        // the display check below 50 frames per second, and the instability sentence
        "The brief display could not be shown reliably just now. Close other active windows or try the task on another device.": "Agora há pouco não foi possível mostrar o estímulo rápido de forma confiável. Feche as outras janelas abertas ou tente a tarefa em outro aparelho.",
        "Turn off power-saving mode.": "Desligue o modo de economia de energia.",
        "Try again": "Tentar de novo",
        "Skip today": "Pular hoje",
        // the platform's pause texts
        "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.": "A tarefa foi pausada porque o tamanho da janela, o zoom ou a orientação da tela mudou. Mantenha o aparelho parado e continue quando quiser.",
        "The task paused because the page was in the background. This trial is not counted. Continue when you are ready.": "A tarefa foi pausada porque a página ficou em segundo plano. Esta tentativa não conta. Continue quando quiser.",
        "The task paused because the page was in the background. Continue when you are ready.": "A tarefa foi pausada porque a página ficou em segundo plano. Continue quando quiser.",
        "To continue, set the zoom back to how it was when this block began.": "Para continuar, volte o zoom para como estava no início deste bloco.",
        // the specification's closing line
        "Done. The results can now be looked at together.": "Concluído. Os resultados já podem ser vistos com a turma."
    }),
    summary: section({
        "Sperling partial report: cue delay": "Relato parcial de Sperling: atraso da pista",
        "You skipped the task.": "Você pulou a tarefa.",
        "Your participation is counted.": "Sua participação foi contabilizada.",
        "Letters in the right position: with the immediate cue": "Letras na posição certa: com a pista imediata",
        ", with the cue after 1 second": ", com a pista depois de 1 segundo",
        ". Your difference:": ". Sua diferença:",
        "points. The values describe this run only.": "pontos. Os valores descrevem só esta rodada.",
        "The display showed fewer than 50 frames per second, so the brief field could not be shown reliably and the task ended early.": "A tela exibiu menos de 50 quadros por segundo; por isso, o campo rápido não pôde ser mostrado de forma confiável e a tarefa terminou antes do fim.",
        "For a comparison, at least 12 technically valid trials with each cue time are needed, at least 3 of them for each row.": "Para uma comparação, são necessárias pelo menos 12 tentativas tecnicamente válidas com cada tempo de pista, sendo pelo menos 3 para cada linha.",
        "The task was ended early.": "A tarefa foi encerrada antes do fim.",
        "Advantage of the immediate cue": "Vantagem da pista imediata",
        "points": "pontos",
        "immediately minus after 1 second": "imediata menos depois de 1 segundo",
        "Cue immediately": "Pista imediata",
        "Cue after 1 second": "Pista depois de 1 segundo",
        "letters in the right position; valid trials": "letras na posição certa; tentativas válidas",
        // the denominators: the main trials the run showed (fewer after an early end)
        " of ": " de ",
        "of": "de",
        "Technical failures": "Falhas técnicas",
        "Letters in the right position per row (valid trials in brackets)": "Letras na posição certa por linha (tentativas válidas entre parênteses)",
        "Row": "Linha",
        "Top row": "Linha de cima",
        "Middle row": "Linha do meio",
        "Bottom row": "Linha de baixo",
        "Of your valid trials – deadline passed:": "Das suas tentativas válidas, tempo esgotado:",
        "; all positions empty:": "; todas as posições vazias:",
        // v0.20.9: the settings of the run, when they differ from the standard
        "Settings of this run: letters shown for": "Configurações desta rodada: letras visíveis por",
        "ms;": "ms;",
        "letters per row;": "letras por linha;",
        "seconds to answer.": "segundos para responder.",
        "; empty positions:": "; posições vazias:",
        "%; “Don’t know”:": "%; “Não sei”:",
        "A letter counts only at its original position.": "Uma letra só conta na sua posição original."
    })
} satisfies TaskRuntimeCopyEntry
