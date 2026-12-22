import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the introduction, the rule
// sentences A and B, the field labels "Heranholen" / "Wegbewegen", the
// practice feedback, the progress "Abschnitt x von 2", the personal
// text and the closing line) in its lower-case du-form; the other
// screens are drafted (listed in the CHANGELOG for review) and follow
// the AMP and the IAT.
export default {
    instructions: section({
        "Moving words": "Mover palavras",
        // the specification's introduction (its last sentence stands on the start screen in a session)
        "You will see positive and negative words. Depending on the section, you are to bring certain words closer and move others away. Bringing a word closer makes it larger; moving it away makes it smaller. Use the keys or answer fields shown, as quickly and accurately as possible. The keys and fields keep their meaning; the rule for positive and negative words changes after the first section. Before each section you practise.": "Você vai ver palavras positivas e negativas. Conforme a parte, é preciso aproximar certas palavras e afastar outras. Aproximar deixa a palavra maior; afastar deixa a palavra menor. Use as teclas ou as áreas de resposta indicadas, o mais rápido possível, tentando não errar. As teclas e as áreas mantêm o significado; a regra para palavras positivas e negativas muda depois da primeira parte. Antes de cada parte, há um treino.",
        "The two answer fields lie under the frame, one above the other: the upper one moves a word away, the lower one brings it closer. On a keyboard, use O (away) and M (closer) with your right hand, or E and C with your left. Please use one kind of input throughout: the keys, the mouse or touchpad, your finger or a pen.": "As duas áreas de resposta ficam abaixo da moldura, uma acima da outra: a de cima afasta a palavra, a de baixo aproxima. No teclado, use O (afastar) e M (aproximar) com a mão direita, ou E e C com a esquerda. Use sempre a mesma forma de responder: as teclas, o mouse ou o touchpad, o dedo ou uma caneta.",
        "2 × 8 practice words and 2 sections of 64 words": "2 × 8 palavras de treino e 2 partes de 64 palavras",
        // the example on the instructions page
        "Bring closer": "Aproximar",
        "Move away": "Afastar"
    }),
    runner: section({
        // the example on the instructions page and the two movement fields
        "Bring closer": "Aproximar",
        "Move away": "Afastar",
        // the specification's rule sentences
        "Bring positive words closer; move negative words away.": "Aproxime as palavras positivas; afaste as negativas.",
        "Move positive words away; bring negative words closer.": "Afaste as palavras positivas; aproxime as negativas.",
        "Upper field, key O or E: move away. Lower field, key M or C: bring closer.": "Área de cima, tecla O ou E: afastar. Área de baixo, tecla M ou C: aproximar.",
        "Upper field: move away. Lower field: bring closer.": "Área de cima: afastar. Área de baixo: aproximar.",
        // the start screen
        "The explanation and the results follow after the joint release.": "A explicação e os resultados aparecem quando forem mostrados para a turma.",
        "Section 1 of 2 follows this rule:": "A parte 1 de 2 segue esta regra:",
        "Please use one kind of input throughout: the keys, the mouse or touchpad, your finger or a pen.": "Use sempre a mesma forma de responder: as teclas, o mouse ou o touchpad, o dedo ou uma caneta.",
        "First you practise with 8 words, then section 1 follows with 64 words.": "Primeiro você treina com 8 palavras; depois vem a parte 1, com 64 palavras.",
        "The rule, the frame and both fields must be fully visible. Scroll or enlarge the window, then try again.": "A regra, a moldura e as duas áreas precisam estar totalmente visíveis. Role a página ou aumente a janela e tente de novo.",
        "Start practice": "Começar o treino",
        // the progress line (the specification's "Abschnitt x von 2")
        "Get ready …": "Prepare-se…",
        "Practice": "Treino",
        "Trial ": "Tentativa ",
        " of 8": " de 8",
        "Section ": "Parte ",
        " of 2": " de 2",
        " of 128": " de 128",
        // the specification's practice feedback
        "Correct": "Certo",
        "Other movement": "Outro movimento",
        "Please answer faster": "Responda mais rápido",
        // the practice screens
        "Fewer than 6 of the 8 answers were correct and in time. Please read the rule again: the practice is repeated once in a new order.": "Menos de 6 das 8 respostas foram certas e dentro do tempo. Leia a regra mais uma vez: o treino vai se repetir uma vez, em outra ordem.",
        "Repeat practice": "Repetir o treino",
        "Again fewer than 6 of the 8 answers were correct and in time, so the task ends here without a valid main comparison.": "De novo, menos de 6 das 8 respostas foram certas e dentro do tempo. Por isso a tarefa termina aqui, sem uma comparação principal válida.",
        "Your participation is counted.": "Sua participação foi contabilizada.",
        "Continue": "Continuar",
        "The practice is over. Section 1 of 2 follows with 64 words; from now on there is no feedback.": "Fim do treino. Agora vem a parte 1 de 2, com 64 palavras, e você não vê mais se acertou.",
        "The practice is over. Section 2 of 2 follows with 64 words; from now on there is no feedback.": "Fim do treino. Agora vem a parte 2 de 2, com 64 palavras, e você não vê mais se acertou.",
        "Start section 1 of 2": "Começar a parte 1 de 2",
        "Start section 2 of 2": "Começar a parte 2 de 2",
        // the voluntary pause and the rule change, confirmed before the second practice
        "Section 1 of 2 is done. Take a short break if you like and continue when you are ready.": "Parte 1 de 2 concluída. Se precisar, faça uma pausa curta. Continue quando quiser.",
        "New rule for section 2:": "Nova regra para a parte 2:",
        "The movement fields keep their meaning; the word rule changes.": "As áreas de movimento mantêm o significado; a regra das palavras muda.",
        "First you practise the new rule with 8 words.": "Primeiro você treina a nova regra com 8 palavras.",
        "New rule read – start practice": "Começar o treino com a nova regra",
        // the pauses after an interruption or another input
        "You answered with another kind of input than before. Please use one kind of input from now on. Continue when you are ready.": "Você usou outra forma de responder. A partir de agora, use uma só. Continue quando quiser.",
        "You answered with another kind of input than before. This trial is not counted. Please use one kind of input from now on. Continue when you are ready.": "Você usou outra forma de responder. Esta tentativa não conta. A partir de agora, use uma só. Continue quando quiser.",
        // which input before and which now (the four input classes; a touchpad reports as a mouse)
        "Before:": "Antes:",
        ". Now:": ". Agora:",
        "the keys": "as teclas",
        "the mouse or touchpad": "o mouse ou o touchpad",
        "your finger": "o dedo",
        "a pen": "uma caneta",
        "The task paused because the window size, the zoom or the orientation changed during a word. This practice trial counts as not correct. Continue when you are ready.": "A tarefa foi pausada porque o tamanho da janela, o zoom ou a orientação mudou enquanto uma palavra estava na tela. Esta tentativa de treino conta como errada. Continue quando quiser.",
        "The task paused because the window size, the zoom or the orientation changed during a word. This trial is not counted. Continue when you are ready.": "A tarefa foi pausada porque o tamanho da janela, o zoom ou a orientação mudou enquanto uma palavra estava na tela. Esta tentativa não conta. Continue quando quiser.",
        "The task paused because the window size, the zoom or the orientation changed. Continue when you are ready.": "A tarefa foi pausada porque o tamanho da janela, o zoom ou a orientação da tela mudou. Continue quando quiser.",
        "The task paused because the page was in the background or not in focus during a word. This practice trial counts as not correct. Continue when you are ready.": "A tarefa foi pausada porque a página ficou em segundo plano ou perdeu o foco enquanto uma palavra estava na tela. Esta tentativa de treino conta como errada. Continue quando quiser.",
        "The task paused because the page was in the background or not in focus during a word. This trial is not counted. Continue when you are ready.": "A tarefa foi pausada porque a página ficou em segundo plano ou perdeu o foco enquanto uma palavra estava na tela. Esta tentativa não conta. Continue quando quiser.",
        "The task paused because the page was in the background or not in focus. Continue when you are ready.": "A tarefa foi pausada porque a página ficou em segundo plano ou fora de foco. Continue quando quiser.",
        // the specification's closing line before the reveal
        "You are done. Please wait for the joint evaluation.": "Você terminou. Aguarde a análise com a turma.",
        "Done. Thank you.": "Concluído. Agradecemos a sua participação."
    }),
    summary: section({
        "Approach–avoidance: word zoom adaptation": "Aproximação–evitação: adaptação com zoom de palavras",
        "This run repeats an earlier start on this device. It is counted apart and is not part of the class results.": "Esta rodada repete um início anterior neste aparelho. Ela é contada à parte e não entra no resultado da turma.",
        "In both practice attempts before section 1, fewer than 6 of 8 answers were correct and in time, so the main comparison did not take place.": "Nas duas rodadas de treino antes da parte 1, menos de 6 de 8 respostas foram certas e dentro do tempo; por isso a comparação principal não aconteceu.",
        "In both practice attempts before section 2, fewer than 6 of 8 answers were correct and in time, so the main comparison did not take place.": "Nas duas rodadas de treino antes da parte 2, menos de 6 de 8 respostas foram certas e dentro do tempo; por isso a comparação principal não aconteceu.",
        "Your participation is counted.": "Sua participação foi contabilizada.",
        // the specification's personal text
        "Your observed mapping difference is ": "Sua diferença entre as regras foi de ",
        "This value describes the run with these words, rules and your input device. It is not a diagnosis of your approach or avoidance tendency.": "Esse valor descreve esta rodada, com estas palavras, estas regras e o meio que você usou para responder. Não é um diagnóstico da sua tendência de aproximação ou de evitação.",
        "Not all 128 main trials were completed, so no comparison value is calculated for your run.": "Nem todas as 128 tentativas principais foram concluídas; por isso não há valor de comparação para a sua rodada.",
        "In at least one of the four conditions there are fewer than 16 usable answers, so no comparison value is calculated for your run.": "Em pelo menos uma das quatro condições há menos de 16 respostas aproveitáveis; por isso não há valor de comparação para a sua rodada.",
        // the tiles: "passend" / "unpassend" appear only here, after the reveal
        "Difference I − C": "Diferença I − C",
        "non-matching minus matching rule": "regra incompatível menos compatível",
        "Matching rule (C)": "Regra compatível (C)",
        "positive closer, negative away": "aproximar positivas, afastar negativas",
        "Non-matching rule (I)": "Regra incompatível (I)",
        "positive away, negative closer": "afastar positivas, aproximar negativas",
        "Main trials": "Tentativas principais",
        "of 128": "de 128",
        // the table of the four conditions
        "Your four conditions: median of the usable times, correct first answers and the trials per reason": "Suas quatro condições: mediana dos tempos aproveitáveis, primeiras respostas certas e tentativas por motivo",
        "Condition": "Condição",
        "Median": "Mediana",
        "Correct": "Respostas certas",
        "Usable": "Aproveitáveis",
        "Other movement": "Outro movimento",
        "Over 2000 ms": "Acima de 2.000 ms",
        "Under 200 ms": "Abaixo de 200 ms",
        "Technical": "Falha técnica",
        "Positive · bring closer": "Positivas · aproximar",
        "Positive · move away": "Positivas · afastar",
        "Negative · bring closer": "Negativas · aproximar",
        "Negative · move away": "Negativas · afastar",
        "Usable: correct first answers from 200 to 2000 ms in technically valid trials; at least 16 per condition are needed.": "Aproveitáveis: primeiras respostas certas entre 200 e 2.000 ms em tentativas tecnicamente válidas; são necessárias pelo menos 16 por condição.",
        "Correct: correct first answers of the technically valid trials, whatever their time.": "Respostas certas: primeiras respostas certas nas tentativas tecnicamente válidas, seja qual for o tempo.",
        "Presses during the cross (ignored):": "Respostas durante a cruz (ignoradas):",
        "Input:": "Resposta:",
        "keys": "teclas",
        "touch": "toque",
        "mouse": "mouse",
        "pen": "caneta",
        "mixed": "mista",
        "none": "nenhuma"
    })
} satisfies TaskRuntimeCopyEntry
