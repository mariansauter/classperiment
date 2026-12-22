import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German instruction and content note in its
// du-form; the prompts, the feedback, the timeout note, the pause and
// display texts drafted (the masking task's wording where it fits). The
// stream words and the options are the material itself: a German
// device shows the German list, which no entry here may equal
// (tests/emotionalAttentionalBlink.test.ts)
export default {
    instructions: section({
        "Two Highlighted Words": "Duas palavras destacadas",
        // the specification's instruction, verbatim
        "Remember the two bright words in their order. Afterwards choose first the first and then the second bright word. If you did not recognise any word, choose “Don’t know”. Pay attention to both words.": "Memorize as duas palavras brancas na ordem em que aparecem. Depois, indique a primeira e, em seguida, a segunda palavra branca. Se não reconheceu nenhuma, escolha “Não sei”. Preste atenção nas duas palavras.",
        "Words appear one after another very quickly in the middle of a grey field. Most are black; two are bright (white). After each sequence four words appear for each question: press the digit 1–4 or tap the word; 5 or the button below them means “Don’t know”. You have up to 3 seconds per question, and the first choice counts.": "As palavras aparecem muito rápido, uma depois da outra, no meio de um campo cinza. A maioria é preta; duas se destacam em branco. Depois de cada sequência, aparecem quatro palavras para cada pergunta: pressione o dígito 1–4 ou toque na palavra; 5 ou o botão embaixo delas significa “Não sei”. Você tem até 3 segundos por pergunta, e vale a primeira escolha.",
        "First you practise 8 times; afterwards you briefly see the two bright words and your choices. In a classroom session, the explanation and results appear after the instructor releases them.": "Primeiro, você treina 8 vezes; depois de cada vez, vê rapidamente as duas palavras brancas e as suas escolhas. Na aula, a explicação e os resultados só aparecem quando forem mostrados para a turma.",
        "8 practice trials, then 48 trials in 2 blocks": "8 tentativas de treino, depois 48 tentativas em 2 blocos"
    }),
    runner: section({
        // the example on the instructions page
        "Most words: black": "A maioria das palavras: preta",
        "The two words to remember: bright": "As duas palavras para memorizar: brancas",
        // the start screen (the content note: the specification's sentence) and the status line
        "Place your device on a steady surface. Keep the brightness and the display settings unchanged during the task.": "Apoie o aparelho num lugar firme. Não mude o brilho nem as configurações da tela durante a tarefa.",
        "The task contains words about fear, conflicts and pain. You can skip it.": "A tarefa tem palavras sobre medo, conflitos e dor. Você pode pular a tarefa.",
        "Start 8 practice trials": "Começar 8 tentativas de treino",
        "Skip task": "Pular a tarefa",
        "Get ready …": "Prepare-se…",
        "Practice trial ": "Tentativa de treino ",
        " of 8": " de 8",
        "Trial ": "Tentativa ",
        " of 48": " de 48",
        // the two questions (drafted prompts; "Weiß ich nicht" is the specification's)
        "Which was the first bright word?": "Qual foi a primeira palavra branca?",
        "Which was the second bright word?": "Qual foi a segunda palavra branca?",
        "Don’t know": "Não sei",
        // the practice feedback and the timeout note (drafted)
        "First bright word": "Primeira palavra branca",
        "Second bright word": "Segunda palavra branca",
        "Your choice: ": "Sua escolha: ",
        "no answer": "sem resposta",
        "First bright word: ": "Primeira palavra branca: ",
        "Second bright word: ": "Segunda palavra branca: ",
        ". Your choice: ": ". Sua escolha: ",
        "No answer recorded": "Nenhuma resposta registrada",
        // the screens
        "The practice is over. 48 trials follow, with a short break after 24, now without the solution.": "Fim do treino. Agora vêm 48 tentativas, com uma pausa curta depois de 24, e a solução não aparece mais.",
        "Start 48 trials": "Começar as 48 tentativas",
        "Short break. Continue when you are ready.": "Pausa curta. Continue quando quiser.",
        "Continue": "Continuar",
        // the display check below 50 frames per second
        "The fast word sequence could not be shown reliably just now. Close other active windows or try the task on another device.": "Não foi possível exibir a sequência rápida de palavras de forma confiável agora. Feche outras janelas abertas ou tente a tarefa em outro aparelho.",
        "Turn off power-saving mode.": "Desligue o modo de economia de energia.",
        "Try again": "Tentar de novo",
        "Skip today": "Pular hoje",
        // the irregular-display notice before block 2 (drafted, no refusal)
        "The fast word sequence ran irregularly just now. Close other windows, turn off power-saving mode and keep this page in front.": "A sequência rápida de palavras ficou irregular agora há pouco. Feche outras janelas, desligue o modo de economia de energia e mantenha esta página em primeiro plano.",
        "Continue when you are ready.": "Continue quando quiser.",
        // the pause texts (the platform's, with the task's word sequence and the practice repetition)
        "The task paused because the window size, the zoom or the orientation changed during the word sequence. This trial is not counted. Keep the device still and continue when you are ready.": "A tarefa foi pausada porque o tamanho da janela, o zoom ou a orientação mudou durante a sequência de palavras. Esta tentativa não conta. Mantenha o aparelho parado e continue quando quiser.",
        "The task paused because the window size, the zoom or the orientation changed during the word sequence. This practice trial will be shown again. Keep the device still and continue when you are ready.": "A tarefa foi pausada porque o tamanho da janela, o zoom ou a orientação mudou durante a sequência de palavras. Esta tentativa de treino vai aparecer de novo. Mantenha o aparelho parado e continue quando quiser.",
        "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.": "A tarefa foi pausada porque o tamanho da janela, o zoom ou a orientação da tela mudou. Mantenha o aparelho parado e continue quando quiser.",
        "The task paused because the page was in the background. This trial is not counted. Continue when you are ready.": "A tarefa foi pausada porque a página ficou em segundo plano. Esta tentativa não conta. Continue quando quiser.",
        "The task paused because the page was in the background. This practice trial will be shown again. Continue when you are ready.": "A tarefa foi pausada porque a página ficou em segundo plano. Esta tentativa de treino vai aparecer de novo. Continue quando quiser.",
        "The task paused because the page was in the background. Continue when you are ready.": "A tarefa foi pausada porque a página ficou em segundo plano. Continue quando quiser.",
        // the field not fully on screen before a stream (stageReveal; drafted)
        "The task paused because the grey field was not fully visible. Close anything that covers it and continue when you are ready.": "A tarefa foi pausada porque o campo cinza não estava totalmente visível. Feche o que estiver cobrindo o campo e continue quando quiser.",
        // a part starts at the normal page size only (drafted)
        "First zoom out to the normal page size, so that the whole grey field fits on the screen.": "Primeiro, reduza o zoom até o tamanho normal da página, para que o campo cinza caiba inteiro na tela.",
        "To continue, set the zoom back to how it was when this block began.": "Para continuar, volte o zoom para como estava no início deste bloco.",
        "Done. Thank you.": "Concluído. Agradecemos a sua participação."
    }),
    summary: section({
        "Emotional attentional blink: second word target": "Piscar atencional emocional: segunda palavra-alvo",
        "You skipped the task.": "Você pulou a tarefa.",
        "Your participation is counted.": "Sua participação foi contabilizada.",
        "Second word recognised after a correctly recognised first word, negative minus neutral: at Lag 3": "Segunda palavra reconhecida (com a primeira reconhecida corretamente), negativas menos neutras: no lag 3",
        "points, at Lag 8": "pontos, no lag 8",
        "points. The values describe this run only.": "pontos. Os valores descrevem só esta rodada.",
        "The display showed fewer than 50 frames per second, so the fast word sequence could not be shown reliably and the task ended early.": "A tela mostrou menos de 50 quadros por segundo; por isso, não foi possível exibir a sequência rápida de palavras de forma confiável, e a tarefa foi encerrada antes do fim.",
        "No complete comparison yet. At least 8 trials with a correctly recognised first word are needed in each of the four conditions.": "Ainda não há comparação completa. São necessárias, em cada uma das quatro condições, pelo menos 8 tentativas com a primeira palavra reconhecida corretamente.",
        "The task was ended early.": "A tarefa foi encerrada antes do fim.",
        "Lag 3: negative − neutral": "Lag 3: negativas − neutras",
        "Lag 8: negative − neutral": "Lag 8: negativas − neutras",
        "Difference of the two": "Diferença entre os dois",
        "points": "pontos",
        "second word given a correct first word": "segunda palavra, com a primeira certa",
        "Lag 3 minus Lag 8": "Lag 3 menos lag 8",
        "Technical failures": "Falhas técnicas",
        "of": "de",
        "Your answers per condition: the second word correct among the trials with a correct first word (with the number of these trials), the first word correct, and the second word correct over all valid trials.": "Suas respostas por condição: segunda palavra certa entre as tentativas com a primeira certa (com o número dessas tentativas), primeira palavra certa e segunda palavra certa em todas as tentativas válidas.",
        "Condition": "Condição",
        "2nd | 1st correct": "2ª | 1ª certa",
        "1st word": "1ª palavra",
        "2nd word": "2ª palavra",
        "Negative, Lag 3": "Negativas, lag 3",
        "Negative, Lag 8": "Negativas, lag 8",
        "Neutral, Lag 3": "Neutras, lag 3",
        "Neutral, Lag 8": "Neutras, lag 8",
        "“Don’t know”: first word": "“Não sei”: primeira palavra",
        ", second word": ", segunda palavra",
        ". No answer within 3 s: first word": ". Sem resposta em 3 s: primeira palavra",
        "With four options, guessing alone gives about 25 % correct answers; this reference is not an estimate of your own guessing. A trial with a wrong first word is left out of the column “2nd | 1st correct” only; technically invalid trials are not counted.": "Com quatro opções, só no chute já se acertam cerca de 25% das respostas; essa referência não é uma estimativa do seu próprio chute. Uma tentativa com a primeira palavra errada fica de fora só da coluna “2ª | 1ª certa”; tentativas inválidas por falha técnica não contam."
    })
} satisfies TaskRuntimeCopyEntry
