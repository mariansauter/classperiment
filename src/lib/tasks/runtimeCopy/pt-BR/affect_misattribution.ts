import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Judging symbols": "Avaliar símbolos",
        // the specification's intro (lower-case du)
        "You will briefly see a photograph or a grey square, followed by an unfamiliar symbol. Judge only the symbol: does it look more pleasant or more unpleasant to you? There is no correct answer. Respond with your first impression when the black-and-white pattern appears. The preceding image may influence your impression; try to base your answer only on the symbol. There are six practice trials and two sections of 30 trials. In a classroom session, the explanation and results appear after the instructor releases them.": "Você vai ver rapidamente uma foto ou um quadrado cinza e, em seguida, um símbolo desconhecido. Avalie só o símbolo: ele parece mais agradável ou mais desagradável para você? Não existe resposta certa. Responda pela primeira impressão, quando aparecer o padrão preto e branco. A imagem anterior pode influenciar sua impressão; tente basear a resposta só no símbolo. São seis tentativas de treino e duas seções de 30 tentativas. Em uma sessão em sala, a explicação e os resultados aparecem quando forem mostrados para toda a turma.",
        "Answer with F and J or with the two answer fields under the picture frame. Which side stands for rather pleasant is shown before the practice.": "Responda com F e J ou com as duas áreas de resposta abaixo da moldura da imagem. Antes do treino, aparece qual lado corresponde a “mais agradável”.",
        "Two symbols of the kind you will judge:": "Dois símbolos do tipo que você vai avaliar:",
        "6 practice trials, then 60 trials in 2 sections": "6 tentativas de treino e depois 60 tentativas em 2 seções"
    }),
    runner: section({
        // the specification's mapping line, mirrored for the right side
        "F / left: rather pleasant. J / right: rather unpleasant.": "F / esquerda: mais agradável. J / direita: mais desagradável.",
        "F / left: rather unpleasant. J / right: rather pleasant.": "F / esquerda: mais desagradável. J / direita: mais agradável.",
        "rather pleasant": "mais agradável",
        "rather unpleasant": "mais desagradável",
        // the specification's content note
        "The task contains pleasant and unpleasant pictures of everyday scenes, animals and nature.": "A tarefa contém imagens agradáveis e desagradáveis de cenas do dia a dia, animais e natureza.",
        "Loading the pictures …": "Carregando as imagens…",
        // the specification's load-error text
        "The pictures have not fully loaded yet. Please try again.": "As imagens ainda não carregaram por completo. Tente de novo.",
        "Try again": "Tentar de novo",
        "First six practice trials, then two sections of 30 symbols.": "Primeiro, seis tentativas de treino; depois, duas seções de 30 símbolos.",
        "Start practice": "Começar o treino",
        "Skip today": "Pular hoje",
        "Get ready …": "Prepare-se…",
        "Practice": "Treino",
        "Trial ": "Tentativa ",
        " of 6": " de 6",
        "Section ": "Seção ",
        " of 2": " de 2",
        " of 60 done": " de 60 concluídas",
        // the practice interval (the specification's texts)
        "Answer recorded": "Resposta registrada",
        "Please answer once the pattern appears": "Responda depois que o padrão aparecer",
        "Fewer than four answers came in time. Please answer as soon as the black-and-white pattern appears. The practice is repeated once in a new order.": "Menos de quatro respostas vieram a tempo. Responda assim que aparecer o padrão preto e branco. O treino será repetido uma vez, em outra ordem.",
        "Repeat practice": "Repetir o treino",
        "In the practice, fewer than four answers came in time again, so the task ends here without the main part.": "No treino, de novo menos de quatro respostas vieram a tempo; por isso, a tarefa termina aqui, sem a parte principal.",
        "Your participation is counted.": "Sua participação foi contabilizada.",
        "Continue": "Continuar",
        "The practice is over. Two sections of 30 symbols follow; from now on, no message appears after your answers.": "Fim do treino. Agora vêm duas seções de 30 símbolos; daqui em diante, nenhuma mensagem aparece depois das suas respostas.",
        "Section 1 of 2 – Start": "Começar a seção 1 de 2",
        "Short break. Continue when you are ready.": "Pausa curta. Continue quando quiser.",
        // the specification's button before the second section
        "Section 2 of 2 – Continue": "Continuar com a seção 2 de 2",
        "The task paused because the window size, the zoom or the orientation changed during a trial. This practice trial is shown again. Continue when you are ready.": "A tarefa foi pausada porque o tamanho da janela, o zoom ou a orientação da tela mudou durante uma tentativa. Esta tentativa de treino será mostrada de novo. Continue quando quiser.",
        "The task paused because the window size, the zoom or the orientation changed during a trial. This trial is not counted. Continue when you are ready.": "A tarefa foi pausada porque o tamanho da janela, o zoom ou a orientação da tela mudou durante uma tentativa. Esta tentativa não conta. Continue quando quiser.",
        "The task paused because the window size, the zoom or the orientation changed. Continue when you are ready.": "A tarefa foi pausada porque o tamanho da janela, o zoom ou a orientação da tela mudou. Continue quando quiser.",
        "The task paused because the page was in the background or not in focus. This practice trial is shown again. Continue when you are ready.": "A tarefa foi pausada porque a página ficou em segundo plano ou fora de foco. Esta tentativa de treino será mostrada de novo. Continue quando quiser.",
        "The task paused because the page was in the background or not in focus. This trial is not counted. Continue when you are ready.": "A tarefa foi pausada porque a página ficou em segundo plano ou fora de foco. Esta tentativa não conta. Continue quando quiser.",
        "The task paused because the page was in the background or not in focus. Continue when you are ready.": "A tarefa foi pausada porque a página ficou em segundo plano ou fora de foco. Continue quando quiser.",
        // the specification's closing question and its five options
        "Did you base your answers mainly on the symbols or on the preceding pictures?": "Você baseou suas respostas principalmente nos símbolos ou nas imagens que vinham antes?",
        "The symbols": "Nos símbolos",
        "The preceding pictures": "Nas imagens anteriores",
        "Both": "Nos dois",
        "Unsure": "Não tenho certeza",
        "Prefer not to say": "Prefiro não responder",
        // the specification's closing line in a session
        "You are done. Please wait for the joint evaluation.": "Você terminou. Aguarde a análise com a turma.",
        "Done. Thank you.": "Concluído. Agradecemos a sua participação."
    }),
    summary: section({
        "Affect Misattribution Procedure (AMP)": "Procedimento de atribuição errônea de afeto (AMP)",
        "This run repeats an earlier start on this device. It is counted apart and is not part of the class results.": "Esta rodada repete um início anterior neste aparelho. Ela é contada à parte e não entra no resultado da turma.",
        "You skipped the task today.": "Você pulou a tarefa hoje.",
        "Your participation is counted.": "Sua participação foi contabilizada.",
        "In both practice rounds, fewer than four answers came in time, so the main part did not take place.": "Nas duas rodadas de treino, menos de quatro respostas vieram a tempo; por isso, a parte principal não aconteceu.",
        "Your observed difference (positive minus negative photo): ": "Sua diferença observada (foto positiva menos foto negativa): ",
        " points.": " pontos.",
        "The value describes this run only.": "O valor descreve só esta rodada.",
        "Not all 60 trials were completed, so no comparison value is calculated for your run.": "Nem todas as 60 tentativas foram concluídas; por isso, não é calculado um valor de comparação para a sua rodada.",
        // the specification's personal failure text
        "In at least one picture condition there are fewer than twelve valid judgements. Therefore no comparison value is calculated for your run.": "Em pelo menos uma condição de imagem há menos de doze avaliações válidas. Por isso, não é calculado um valor de comparação para a sua rodada.",
        "Judged rather pleasant, of your valid judgements": "Avaliados como mais agradáveis, entre as suas avaliações válidas",
        "Before the symbol": "Antes do símbolo",
        "Rather pleasant": "Mais agradável",
        "Share": "Proporção",
        "Positive photo": "Foto positiva",
        "Grey square": "Quadrado cinza",
        "Negative photo": "Foto negativa",
        " of ": " de ",
        "Difference": "Diferença",
        "points": "pontos",
        "positive minus negative photo": "foto positiva menos negativa",
        "Valid judgements": "Avaliações válidas",
        "of 60": "de 60",
        "No answer in time": "Sem resposta a tempo",
        "Answers under 100 ms": "Respostas abaixo de 100 ms",
        "Technically invalid trials (interruptions, display timing):": "Tentativas inválidas por falha técnica (interrupções, tempo de exibição):",
        // F / J presses and touches of an answer field
        "Presses before the pattern:": "Respostas antes do padrão:",
        // the specification's material note
        "The neutral condition showed a grey square. It therefore also differed from the photographs in its picture content and its visual complexity. For the main conclusion we compare the positive and the negative photographs.": "A condição neutra mostrava um quadrado cinza. Por isso, ela também se diferenciava das fotos no conteúdo da imagem e na complexidade visual. Para a conclusão principal, comparamos as fotos positivas com as negativas."
    })
} satisfies TaskRuntimeCopyEntry
