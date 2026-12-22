import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the instruction, "Markierung
// erfasst", "Keine Markierung erfasst", the practice hint "Klicke oder
// tippe direkt auf die Linie", the main part's introduction) in its
// du-form; the field and the lines carry no words.
export default {
    instructions: section({
        "Mark the Middle": "Marcar o meio",
        // the specification's instruction, verbatim
        "Mark the middle of the line as precisely as you can. Click or tap there once. Use the same hand and the same input method for all lines. What counts is your estimate; you do not need to be particularly fast.": "Marque o meio da linha com a maior precisão possível. Clique ou toque ali uma vez. Use a mesma mão e o mesmo modo de resposta em todas as linhas. O que conta é a sua estimativa; não precisa ter pressa.",
        "Before each line, press “Ready” and let go; the line appears a moment later and stays for up to 10 seconds. Only your first click or tap on the line counts, and it cannot be corrected. In a classroom session, the explanation and results appear after the instructor releases them.": "Antes de cada linha, pressione “OK” e solte; a linha aparece logo depois e fica na tela por até 10 segundos. Só conta o seu primeiro clique ou toque na linha, e ele não pode ser corrigido. Em uma sessão em sala, a explicação e os resultados aparecem quando forem mostrados para toda a turma.",
        // 1.1: the adjustable marker (the default marking)
        "Mark the middle of the line as precisely as you can. Tap or click there; a marker appears. You can drag the marker or tap again to move it. Then choose “Confirm”. Use the same hand and the same input method for all lines. What counts is your estimate; you do not need to be particularly fast.": "Marque o meio da linha com a maior precisão possível. Toque ou clique ali; aparece um marcador. Você pode arrastar o marcador ou tocar de novo para mudar a posição dele. Depois, escolha “Confirmar”. Use a mesma mão e o mesmo modo de resposta em todas as linhas. O que conta é a sua estimativa; não precisa ter pressa.",
        "Before each line, press “Ready” and let go; the line appears a moment later and stays for up to 10 seconds until your first tap or click. After that you have up to 20 seconds to confirm. In a classroom session, the explanation and results appear after the instructor releases them.": "Antes de cada linha, pressione “OK” e solte; a linha aparece logo depois e fica na tela por até 10 segundos, até o seu primeiro toque ou clique. Depois disso, você tem até 20 segundos para confirmar. Em uma sessão em sala, a explicação e os resultados aparecem quando forem mostrados para toda a turma.",
        "4 practice lines, then 24 lines": "4 linhas de treino e depois 24 linhas"
    }),
    runner: section({
        // the start screen
        "For this task you need a mouse, a touchpad, a pen or a touchscreen.": "Para esta tarefa, você precisa de um mouse, um touchpad, uma caneta ou uma tela sensível ao toque.",
        "Before each line, press “Ready” and let go; the line appears a moment later. Mark its middle with one click or tap. First 4 practice lines, then 24 lines.": "Antes de cada linha, pressione “OK” e solte; a linha aparece logo depois. Marque o meio dela com um clique ou toque. Primeiro 4 linhas de treino, depois 24 linhas.",
        "Before each line, press “Ready” and let go; the line appears a moment later. Tap or click its middle. A marker appears; you can move it, then choose “Confirm”. First 4 practice lines, then 24 lines.": "Antes de cada linha, pressione “OK” e solte; a linha aparece logo depois. Toque ou clique no meio dela. Aparece um marcador; você pode mudar a posição dele e depois escolher “Confirmar”. Primeiro 4 linhas de treino, depois 24 linhas.",
        "Start practice": "Começar o treino",
        "Skip task": "Pular a tarefa",
        // the status line
        "Practice ": "Treino ",
        " of 4": " de 4",
        "Line ": "Linha ",
        " of 24": " de 24",
        "Marking recorded": "Marcação registrada",
        "No marking recorded": "Nenhuma marcação registrada",
        "Click or tap directly on the line": "Clique ou toque direto na linha",
        "Scroll or zoom out until the whole grey field is visible, then press Ready again.": "Role a tela ou diminua o zoom até ver toda a área cinza e depois pressione “OK” de novo.",
        // the field and its button (also the preview on the instructions page)
        "Task field": "Área da tarefa",
        "Ready": "OK",
        // 1.1: the row below the field (the first practice line, then "Confirm")
        "Tap the line, move the marker if needed, then confirm.": "Toque na linha, mude a posição do marcador se precisar e depois confirme.",
        "Confirm": "Confirmar",
        // the screens
        "Now 24 lines follow. There is no feedback on accuracy.": "Agora vêm 24 linhas. Você não vai ver se acertou o meio.",
        "Start": "Começar",
        "The task paused because the window size, the zoom or the orientation changed while a line was shown. This line is not counted. Keep the device still and continue when you are ready.": "A tarefa foi pausada porque o tamanho da janela, o zoom ou a orientação da tela mudou enquanto uma linha era mostrada. Esta linha não conta. Mantenha o aparelho parado e continue quando quiser.",
        "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.": "A tarefa foi pausada porque o tamanho da janela, o zoom ou a orientação da tela mudou. Mantenha o aparelho parado e continue quando quiser.",
        "The task paused because the page was in the background while a line was shown. This line is not counted. Continue when you are ready.": "A tarefa foi pausada porque a página ficou em segundo plano enquanto uma linha era mostrada. Esta linha não conta. Continue quando quiser.",
        "The task paused because the page was in the background. Continue when you are ready.": "A tarefa foi pausada porque a página ficou em segundo plano. Continue quando quiser.",
        "Continue": "Continuar",
        "Done. Thank you.": "Concluído. Agradecemos a sua participação."
    }),
    summary: section({
        "Line bisection: midpoint and lateral bias": "Bissecção de linhas: ponto médio e desvio lateral",
        "You skipped the task. Your participation is counted.": "Você pulou a tarefa. Sua participação foi registrada.",
        "Your mean deviation from the true middle:": "Seu desvio médio em relação ao meio exato:",
        "% of the line length": "% do comprimento da linha",
        "(a leftward deviation in this round).": "(um desvio para a esquerda nesta rodada).",
        "(a rightward deviation in this round).": "(um desvio para a direita nesta rodada).",
        "(no lateral deviation in this round).": "(nenhum desvio lateral nesta rodada).",
        "This describes this run only. It shows neither neglect of one side of space nor any other neuropsychological characteristic.": "Isso descreve só esta rodada. Não indica negligência de um lado do espaço nem qualquer outra característica neuropsicológica.",
        "No complete result for this run: for each combination of line length and position, at least 3 of 4 valid markings are needed, at least one of them after Ready on the left and one after Ready on the right.": "Não há resultado completo para esta rodada: para cada combinação de comprimento e posição da linha, são necessárias pelo menos 3 de 4 marcações válidas, sendo pelo menos uma depois de “OK” à esquerda e uma depois de “OK” à direita.",
        "Signed deviation": "Desvio com sinal",
        "of the line length; minus = left": "do comprimento da linha; menos = esquerda",
        "Absolute inaccuracy": "Imprecisão absoluta",
        "of the line length, without direction": "do comprimento da linha, sem direção",
        "120 px lines": "Linhas de 120 px",
        "180 px lines": "Linhas de 180 px",
        "240 px lines": "Linhas de 240 px",
        "signed deviation": "desvio com sinal",
        "Valid markings:": "Marcações válidas:",
        "of 24; no marking within 10 s:": "de 24; nenhuma marcação em até 10 s:",
        "; technically interrupted:": "; interrompidas por falha técnica:",
        "The percentages refer to the length of each line on your screen; screen pixels are not centimetres.": "As porcentagens se referem ao comprimento de cada linha na sua tela; pixels de tela não são centímetros."
    })
} satisfies TaskRuntimeCopyEntry
