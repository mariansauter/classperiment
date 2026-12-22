import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences in its du-form (the intro, the
// screens, the progress lines, the feedback, the pause page, the
// visibility notice, the end dialog, the result tiles and sentences); the
// stimuli are two shapes drawn in code, without any text
export default {
    instructions: section({
        "Square or Diamond?": "Quadrado ou losango?",
        // the specification's introduction, verbatim
        "A shape keeps appearing in the middle: a square or a diamond (a square standing on its tip). Indicate as quickly and accurately as you can which shape you see: F for the square, J for the diamond – keep one index finger on F and one on J, and do not answer with the mouse or touchpad. On a phone or tablet, tap the left or the right field below the picture; keep one finger ready over each field (on a phone, both thumbs). The shape stays until you answer, at most 1.5 seconds; the first press counts.": "No meio, aparece uma forma atrás da outra: um quadrado ou um losango (um quadrado apoiado numa das pontas). Indique qual forma você vê, o mais rápido possível, tentando não errar: F para o quadrado, J para o losango. Deixe um indicador sobre o F e o outro sobre o J, e não responda com o mouse nem com o touchpad. No celular ou tablet, toque na área da esquerda ou da direita abaixo da imagem; deixe um dedo pronto sobre cada área (no celular, os dois polegares). A forma fica na tela até você responder, no máximo 1,5 segundo; vale a primeira resposta.",
        "You start with 8 practice trials with feedback. Then come two parts of 84 trials each with a short break in between. The whole task takes about 4 minutes.": "Primeiro há 8 tentativas de treino, em que você vê se acertou. Depois vêm duas partes de 84 tentativas cada, com uma pausa curta entre elas. A tarefa toda leva cerca de 4 minutos.",
        "8 practice trials, then 2 parts of 84 trials each": "8 tentativas de treino, depois 2 partes de 84 tentativas cada"
    }),
    runner: section({
        // the preview on the instructions page (it speaks like the runner)
        "Square: key F or left field": "Quadrado: tecla F ou área da esquerda",
        "Diamond: key J or right field": "Losango: tecla J ou área da direita",
        // the answer fields
        "Square": "Quadrado",
        "Diamond": "Losango",
        // the progress line
        "Get ready …": "Prepare-se…",
        "Practice · trial ": "Treino · tentativa ",
        " of 8": " de 8",
        "Part ": "Parte ",
        " of 2 · trial ": " de 2 · tentativa ",
        " of 84": " de 84",
        // the start screen: the specification's introduction, verbatim
        "A shape keeps appearing in the middle: a square or a diamond (a square standing on its tip). Indicate as quickly and accurately as you can which shape you see: F for the square, J for the diamond – keep one index finger on F and one on J, and do not answer with the mouse or touchpad. On a phone or tablet, tap the left or the right field below the picture; keep one finger ready over each field (on a phone, both thumbs). The shape stays until you answer, at most 1.5 seconds; the first press counts.": "No meio, aparece uma forma atrás da outra: um quadrado ou um losango (um quadrado apoiado numa das pontas). Indique qual forma você vê, o mais rápido possível, tentando não errar: F para o quadrado, J para o losango. Deixe um indicador sobre o F e o outro sobre o J, e não responda com o mouse nem com o touchpad. No celular ou tablet, toque na área da esquerda ou da direita abaixo da imagem; deixe um dedo pronto sobre cada área (no celular, os dois polegares). A forma fica na tela até você responder, no máximo 1,5 segundo; vale a primeira resposta.",
        "You start with 8 practice trials with feedback. Then come two parts of 84 trials each with a short break in between. The whole task takes about 4 minutes.": "Primeiro há 8 tentativas de treino, em que você vê se acertou. Depois vêm duas partes de 84 tentativas cada, com uma pausa curta entre elas. A tarefa toda leva cerca de 4 minutos.",
        "Start practice": "Começar o treino",
        "Skip task": "Pular a tarefa",
        // the practice end (the score in its own text node) and its input hint
        "Practice is over: ": "Fim do treino: ",
        " of 8 trials were correct. Part 1 starts now with 84 trials. From now on, feedback only appears when you press the wrong key or answer too early or too slowly.": " de 8 respostas certas. Agora começa a parte 1, com 84 tentativas. A partir de agora, você só recebe um aviso se pressionar a tecla errada ou responder cedo ou tarde demais.",
        "Please do not answer with a mouse, touchpad or pen in the main part: on a laptop use F and J (one index finger on each), on a phone or tablet keep one finger over each field.": "Na parte principal, não responda com mouse, touchpad ou caneta: no notebook, use F e J (um indicador em cada); no celular ou tablet, deixe um dedo sobre cada área.",
        "Start part 1": "Começar a parte 1",
        "Repeat practice": "Repetir o treino",
        // the break between the parts
        "Break. Part 1 of 2 is done. Continue when you are ready.": "Pausa. A parte 1 de 2 terminou. Continue quando quiser.",
        "Start part 2": "Começar a parte 2",
        "Done – thank you!": "Concluído. Agradecemos a sua participação!",
        // the feedback (practice: every outcome; main part: a wrong key, too early, too slow)
        "Correct": "Certo",
        "Wrong key – that was the square (F)": "Tecla errada: era o quadrado (F)",
        "Wrong key – that was the diamond (J)": "Tecla errada: era o losango (J)",
        "Wrong key": "Tecla errada",
        "Too slow": "Tarde demais",
        "Too early": "Cedo demais",
        // the pause page and the visibility notice, verbatim
        "The task is paused.": "A tarefa está em pausa.",
        "The last trial does not count.": "A última tentativa não conta.",
        "Resume": "Retomar",
        "Make sure the grey field with both answer fields is fully visible, then continue.": "Confira se o campo cinza com as duas áreas de resposta aparece inteiro e continue.",
        "Continue": "Continuar",
        // "End task" and its dialog, verbatim
        "End task": "Encerrar a tarefa",
        "End the task? Your answers so far will then not count towards the class result.": "Quer parar a tarefa? Se sair agora, suas respostas não entram no resultado da turma.",
        "Keep going": "Continuar",
        "End": "Encerrar",
        "The question about ending appears after this trial.": "A pergunta sobre encerrar aparece depois desta tentativa."
    }),
    summary: section({
        "Oddball task: rare and frequent shapes": "Tarefa oddball: formas raras e frequentes",
        "You skipped the task.": "Você pulou a tarefa.",
        "Your participation is counted.": "Sua participação foi contabilizada.",
        "You ended the task early. This round gives no difference value.": "Você encerrou a tarefa antes do fim. Esta rodada não gera um valor de diferença.",
        "It does not count towards the class result.": "Ela não entra no resultado da turma.",
        // the tiles, verbatim; a missing value is a dash read as "missing"
        "Frequent shape": "Forma frequente",
        "Rare shape": "Forma rara",
        "Your difference": "Sua diferença",
        "Right after a change of shape": "Logo após uma troca de forma",
        "varies a lot: fewer trials": "varia muito: menos tentativas",
        "Wrong key: frequent / rare": "Tecla errada: frequente / rara",
        "Too slow / too early": "Tarde demais / cedo demais",
        "missing": "sem valor",
        // the result sentences, verbatim (the number in its own text node)
        "Your difference needs more valid answers: in both parts at least 10 correct answers to the rare and 40 to the frequent shape, each between 150 ms and 1.5 s.": "Para a sua diferença faltam respostas válidas: nas duas partes são necessárias pelo menos 10 respostas certas à forma rara e 40 à forma frequente, cada uma entre 150 ms e 1,5 s.",
        "Averaged over both parts, you answered the same shape ": "Na média das duas partes, você respondeu à mesma forma ",
        " ms more slowly when it was rare than when it was frequent.": " ms mais devagar quando ela era rara do que quando era frequente.",
        " ms faster when it was rare than when it was frequent.": " ms mais rápido quando ela era rara do que quando era frequente.",
        "You answered the same shape just as fast whether it was rare or frequent.": "Você respondeu à mesma forma com a mesma rapidez, fosse ela rara ou frequente.",
        // the input sentence of a run answered with a mouse, touchpad or pen
        "More than one in ten of your answers came from a mouse, touchpad or pen. Then every change of shape costs a movement to the other field, and the rare shape almost always follows the other shape – so your difference also contains this movement time.": "Mais de uma em cada dez respostas suas veio do mouse, do touchpad ou de uma caneta. Nesse caso, cada troca de forma exige um movimento até a outra área, e a forma rara quase sempre vem depois da outra forma; por isso sua diferença inclui também esse tempo de movimento.",
        "That is why it does not count towards the class result.": "Por isso esta rodada não entra no resultado da turma.",
        // the resolution: which shape was rare in which part
        "In part 1 the square was rare, in part 2 the diamond.": "Na parte 1, o quadrado era raro; na parte 2, o losango.",
        "In part 1 the diamond was rare, in part 2 the square.": "Na parte 1, o losango era raro; na parte 2, o quadrado.",
        "This was a repeat on this device: your values are shown here, but only the first round counts towards the class result.": "Esta foi uma repetição neste aparelho: seus valores aparecem aqui, mas só a primeira rodada entra no resultado da turma."
    })
} satisfies TaskRuntimeCopyEntry
