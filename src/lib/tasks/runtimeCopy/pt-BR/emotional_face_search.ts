import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the block intro "Suche in
// diesem Block dieses Gesicht.", the instruction, "Keine Antwort
// erfasst", the rating question with its anchors, "Überspringen", the
// accuracy empty text) in its du-form; the screens follow the visual
// masking task (pause texts), the rest drafted for review.
export default {
    instructions: section({
        "Is the Face There?": "O rosto está aí?",
        "You search for a given face among other faces and decide whether it is there.": "Procure um rosto indicado entre outros rostos e decida se ele está presente.",
        "Before each block you see the face you are looking for. Then several faces appear on a light field. Decide as quickly and accurately as possible whether the face is among them: “Present” or “Absent”. Answer with the two answer fields below the field or with the keys F and J; tapping or clicking a face does nothing. Which side means “Present” is shown before the practice.": "Antes de cada bloco, você vê o rosto que deve procurar. Depois aparecem vários rostos num campo claro. Decida, o mais rápido possível, tentando não errar, se o rosto está entre eles: “Presente” ou “Ausente”. Responda com as duas áreas de resposta abaixo do campo ou com as teclas F e J; tocar ou clicar num rosto não faz nada. Antes do treino aparece qual lado significa “Presente”.",
        "First you practise 8 times with the solution shown. Then 4 blocks of 16 trials follow, with a break between the blocks. At the end you can give your impression of two faces. In a classroom session, the explanation and results appear after the instructor releases them.": "Primeiro você treina 8 vezes, vendo a solução. Depois vêm 4 blocos de 16 tentativas, com uma pausa entre os blocos. No fim, você pode dar a sua impressão sobre dois rostos. Na aula, a explicação e os resultados só aparecem quando forem mostrados para a turma.",
        "For this task you need to see and tell apart the face symbols. You can skip the task.": "Para esta tarefa, é preciso enxergar e distinguir os símbolos de rosto. Você pode pular a tarefa.",
        "8 practice trials, then 64 trials in 4 blocks": "8 tentativas de treino, depois 64 tentativas em 4 blocos"
    }),
    runner: section({
        // the example on the instructions page
        "An example field with four faces": "Um campo de exemplo com quatro rostos",
        // the answer fields and the mapping (the specification's words)
        "Present": "Presente",
        "Absent": "Ausente",
        ": F (left field)": ": F (área da esquerda)",
        ": J (right field)": ": J (área da direita)",
        ": left field": ": área da esquerda",
        ": right field": ": área da direita",
        // the block intro and the instruction, verbatim
        "Search for this face in this block.": "Neste bloco, procure este rosto.",
        "Decide as quickly and accurately as possible whether this face appears among the other faces. Choose “Present” or “Absent”. It can appear at most once.": "Decida, o mais rápido possível, tentando não errar, se este rosto aparece entre os outros. Escolha “Presente” ou “Ausente”. Ele aparece no máximo uma vez.",
        // the start screen
        "Place your device on a steady surface and keep this page in front during the task.": "Apoie o aparelho num lugar firme e mantenha esta página em primeiro plano durante a tarefa.",
        "For this task you need to see and tell apart the face symbols. You can skip the task.": "Para esta tarefa, é preciso enxergar e distinguir os símbolos de rosto. Você pode pular a tarefa.",
        "Start the practice": "Começar o treino",
        "Skip task": "Pular a tarefa",
        // the intros of the practice halves and the blocks
        "Practice: 4 trials with this face, then 4 with another one. You see the solution after each trial.": "Treino: 4 tentativas com este rosto, depois 4 com outro. Depois de cada tentativa, você vê a solução.",
        "Practice: now 4 trials with another face.": "Treino: agora 4 tentativas com outro rosto.",
        "Continue the practice": "Continuar o treino",
        "The practice is over. Now the main part follows. There is no feedback any more.": "Fim do treino. Agora começa a parte principal. Você não vê mais se acertou.",
        "Block ": "Bloco ",
        " of 4 done. Take a break for as long as you like.": " de 4 concluído. Faça uma pausa pelo tempo que quiser.",
        "Start block ": "Começar o bloco ",
        " of 4": " de 4",
        "Get ready …": "Prepare-se…",
        // the practice solution and the timeout note
        "Correct": "Certo",
        "Not correct": "Errado",
        "No answer recorded": "Nenhuma resposta registrada",
        "The face was there.": "O rosto estava presente.",
        "The face was not there.": "O rosto não estava presente.",
        // the pause texts (the platform's, and one for a field out of view)
        "The task paused because the window size, the zoom or the orientation changed during a trial. This trial is not counted. Keep the device still and continue when you are ready.": "A tarefa foi pausada porque o tamanho da janela, o zoom ou a orientação da tela mudou durante uma tentativa. Esta tentativa não conta. Mantenha o aparelho parado e continue quando quiser.",
        "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.": "A tarefa foi pausada porque o tamanho da janela, o zoom ou a orientação da tela mudou. Mantenha o aparelho parado e continue quando quiser.",
        "The task paused because the search field and the two answer fields were not completely visible. Continue when you are ready.": "A tarefa foi pausada porque o campo de busca e as duas áreas de resposta não estavam totalmente visíveis. Continue quando quiser.",
        "The task paused because the page was in the background. This trial is not counted. Continue when you are ready.": "A tarefa foi pausada porque a página ficou em segundo plano. Esta tentativa não conta. Continue quando quiser.",
        "The task paused because the page was in the background. Continue when you are ready.": "A tarefa foi pausada porque a página ficou em segundo plano. Continue quando quiser.",
        "Continue": "Continuar",
        // the optional ratings (the specification's question, anchors and skip)
        "Finally, two optional questions about the two faces you searched for.": "Para terminar, duas perguntas opcionais sobre os dois rostos que você procurou.",
        "Question ": "Pergunta ",
        " of 2": " de 2",
        "How does this face seem to you?": "Que impressão este rosto causa em você?",
        "very unfriendly": "muito antipático",
        "very friendly": "muito simpático",
        "Save": "Salvar",
        "Skip": "Pular",
        "Done. Thank you.": "Concluído. Agradecemos a sua participação."
    }),
    summary: section({
        "Emotional visual search: schematic faces": "Busca visual emocional: rostos esquemáticos",
        "You skipped the task.": "Você pulou a tarefa.",
        "Your participation is counted.": "Sua participação foi contabilizada.",
        "Your search difference friendly − angry: at 4 faces": "Sua diferença na busca amigável − zangado: com 4 rostos",
        ", at 8 faces": ", com 8 rostos",
        ". Positive values mean that you found the angry-looking face faster in this run. The values describe this run only.": ". Valores positivos significam que, nesta rodada, você encontrou mais rápido o rosto de aparência zangada. Os valores descrevem só esta rodada.",
        // the specification's RT empty text
        "No complete search comparison yet. For each target type and set size, at least 5 correct, valid answers with the target present are needed.": "Ainda não há uma comparação de busca completa. Para cada tipo de alvo e tamanho do conjunto, são necessárias pelo menos 5 respostas certas e válidas com o alvo presente.",
        "The task was ended early.": "A tarefa foi encerrada antes do fim.",
        "Your median response times with the face present (correct, valid answers only):": "Seus tempos de resposta medianos com o rosto presente (só respostas certas e válidas):",
        "Searched face": "Rosto procurado",
        "4 faces": "4 rostos",
        "8 faces": "8 rostos",
        "friendly-looking": "de aparência amigável",
        "angry-looking": "de aparência zangada",
        "Your correct answers per cell, with the face present and without it (a missing answer within 3 seconds counts as not correct; premature answers and technically invalid trials are not counted):": "Suas respostas certas por célula, com o rosto presente e ausente (sem resposta em 3 segundos conta como errada; respostas antecipadas e tentativas inválidas por falha técnica não contam):",
        "Trials": "Tentativas",
        "Present · 4 faces": "Presente · 4 rostos",
        "Present · 8 faces": "Presente · 8 rostos",
        "Absent · 4 faces": "Ausente · 4 rostos",
        "Absent · 8 faces": "Ausente · 8 rostos",
        // the specification's accuracy empty text
        "There are still too few valid trials for this cell.": "Ainda há poucas tentativas válidas para esta célula.",
        "This device had already started the task in this session; this run is kept apart.": "A tarefa já tinha sido iniciada neste aparelho nesta sessão; esta rodada fica à parte.",
        "Of the ": "Das ",
        " main trials: ": " tentativas principais: ",
        " without an answer within 3 s, ": " sem resposta em 3 s, ",
        " technically invalid, ": " inválidas por falha técnica, ",
        " premature (under 150 ms).": " antecipadas (abaixo de 150 ms).",
        // the projector's panel "The three faces" (rendered with this section)
        "“friendly-looking”": "“de aparência amigável”",
        "“angry-looking”": "“de aparência zangada”",
        "neutral (the other faces)": "neutros (os outros rostos)",
        "Corners of the mouth up": "Cantos da boca para cima",
        "Corners of the mouth down": "Cantos da boca para baixo",
        "Mouth straight": "Boca reta",
        "Brows higher at the inside": "Sobrancelhas mais altas por dentro",
        "Brows lower at the inside": "Sobrancelhas mais baixas por dentro",
        "Brows horizontal": "Sobrancelhas horizontais",
        "Working labels of our own drawings: outline, eyes, nose and line width are the same; the two searched faces differ from the others in the curvature of the mouth and the direction of the brows. The drawings are not normed. In the search each face was 40 CSS pixels wide.": "Nomes provisórios dos nossos próprios desenhos: contorno, olhos, nariz e espessura do traço são iguais; os dois rostos procurados se diferenciam dos outros pela curvatura da boca e pela direção das sobrancelhas. Os desenhos não são normatizados. Na busca, cada rosto tinha 40 pixels CSS de largura."
    })
} satisfies TaskRuntimeCopyEntry
