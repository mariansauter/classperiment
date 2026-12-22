import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (title, introduction, rating
// question, scale labels, the sentence before the ratings after,
// attribution question and options, buttons, "Keine Bewertung erfasst")
// verbatim in the du-form; the further screens as the decisions word
// them. The names and words of the material are never translated (they
// are no keys here).
export default {
    instructions: section({
        "Names and Impressions": "Nomes e impressões",
        // the specification's introduction, verbatim
        "First you rate a few made-up names. Then names appear together with words. Watch the pairings carefully. Afterwards you rate the names again based on your personal impression. There is no right or wrong answer in these ratings.": "Primeiro você avalia alguns nomes inventados. Depois aparecem nomes junto com palavras. Observe os pareamentos com atenção. Em seguida, você avalia os nomes de novo, pela sua impressão pessoal. Nessas avaliações não há resposta certa ou errada.",
        "You answer with one of seven buttons from −3 (very unpleasant) to +3 (very pleasant), by tapping or clicking; with the keyboard use the arrow keys and Enter. You have at most 6 seconds for each name.": "Você responde com um de sete botões, de −3 (muito desagradável) a +3 (muito agradável), tocando ou clicando; no teclado, use as setas e Enter. Você tem no máximo 6 segundos para cada nome.",
        "Keep this page in front while the names and words are shown: if the page is hidden or another window comes to the front, the round ends. In a classroom session, the explanation and results appear after the instructor releases them.": "Mantenha esta página em primeiro plano enquanto nomes e palavras são mostrados: se a página ficar oculta ou outra janela vier para a frente, a rodada termina. Em uma sessão em sala, a explicação e os resultados aparecem quando forem mostrados para toda a turma.",
        "1 practice rating, 6 names, 48 pairings in two halves, the 6 names again, 12 words, 6 short questions": "1 avaliação de treino, 6 nomes, 48 pareamentos em duas metades, os 6 nomes de novo, 12 palavras, 6 perguntas curtas"
    }),
    runner: section({
        "Names and Impressions": "Nomes e impressões",
        "First you rate a few made-up names. Then names appear together with words. Watch the pairings carefully. Afterwards you rate the names again based on your personal impression. There is no right or wrong answer in these ratings.": "Primeiro você avalia alguns nomes inventados. Depois aparecem nomes junto com palavras. Observe os pareamentos com atenção. Em seguida, você avalia os nomes de novo, pela sua impressão pessoal. Nessas avaliações não há resposta certa ou errada.",
        // the specification's buttons
        "Start rating": "Começar a avaliação",
        "Start pairings": "Começar os pareamentos",
        "Continue": "Continuar",
        "Skip task": "Pular a tarefa",
        "Pairings: part ": "Pareamentos: parte ",
        " of 2": " de 2",
        "Name ": "Nome ",
        " of 6": " de 6",
        "Word ": "Palavra ",
        " of 12": " de 12",
        "Question ": "Pergunta ",
        // the specification's question and scale labels
        "How pleasant does this name seem to you?": "O quanto este nome parece agradável para você?",
        "very unpleasant": "muito desagradável",
        "neutral": "neutro",
        "very pleasant": "muito agradável",
        // the word check (the decisions' wording)
        "How pleasant does this word seem to you?": "O quanto esta palavra parece agradável para você?",
        // the specification's attribution question and options
        "Which words appeared most often with this name?": "Que palavras apareceram mais vezes com este nome?",
        "pleasant words": "palavras agradáveis",
        "unpleasant words": "palavras desagradáveis",
        "neutral words": "palavras neutras",
        "don't know": "não sei",
        // the specification's timeout hint; the questions' own variant
        "No rating recorded": "Nenhuma avaliação registrada",
        "No answer recorded": "Nenhuma resposta registrada",
        // the practice rating
        "Practice rating: this name does not appear again.": "Avaliação de treino: este nome não aparece de novo.",
        "With the keyboard: arrow keys, then Enter.": "No teclado: setas, depois Enter.",
        "Recorded: ": "Registrado: ",
        "In the ratings that follow, your first choice counts, as it did here; you have at most 6 seconds for each name.": "Nas próximas avaliações, vale a sua primeira escolha, como aqui; você tem no máximo 6 segundos para cada nome.",
        // the screens between the parts (the decisions' wording)
        "In a moment, names appear together with words. Watch the pairings carefully.": "Daqui a pouco aparecem nomes junto com palavras. Observe os pareamentos com atenção.",
        "Keep this page in front while the pairings run (about one minute per half); otherwise the round ends.": "Mantenha esta página em primeiro plano enquanto os pareamentos passam (cerca de um minuto por metade); senão, a rodada termina.",
        "Short break. When you are ready, press “Continue”.": "Pausa curta. Quando quiser, toque ou clique em “Continuar”.",
        // the specification's sentence before the ratings after, verbatim
        "How pleasant do the names seem to you now? Rate each name based on your current impression.": "O quanto os nomes parecem agradáveis para você agora? Avalie cada nome pela sua impressão atual.",
        "To finish, you rate single words on the same scale.": "Para terminar, você avalia palavras isoladas na mesma escala.",
        "Last, a few short questions about the pairings.": "Por último, algumas perguntas curtas sobre os pareamentos.",
        // a hidden page or another window during a rating
        "The task paused because the page was in the background or another window was in front.": "A tarefa foi pausada porque a página ficou em segundo plano ou outra janela estava na frente.",
        "This rating will be shown again.": "Esta avaliação será mostrada de novo.",
        "This question will be shown again.": "Esta pergunta será mostrada de novo.",
        "This rating is not counted.": "Esta avaliação não conta.",
        "This question is not counted.": "Esta pergunta não conta.",
        "Continue when you are ready.": "Continue quando quiser.",
        // an interrupted pairing phase
        "Round interrupted": "Rodada interrompida",
        "During the pairings the page was hidden, another window came to the front or the view changed. This round is saved as interrupted and is not part of the class results; the pairings are not shown again.": "Durante os pareamentos, a página ficou oculta, outra janela veio para a frente ou a visualização mudou. Esta rodada fica salva como interrompida e não entra no resultado da turma; os pareamentos não serão mostrados de novo.",
        "Done. Thank you.": "Concluído. Agradecemos a sua participação."
    }),
    summary: section({
        "Evaluative conditioning: names and word pairings": "Condicionamento avaliativo: nomes e pareamentos com palavras",
        "Round interrupted: during the pairings the page was hidden, another window came to the front or the view changed. This round is not evaluated and is not part of the class results.": "Rodada interrompida: durante os pareamentos, a página ficou oculta, outra janela veio para a frente ou a visualização mudou. Esta rodada não é analisada e não entra no resultado da turma.",
        "You skipped the task.": "Você pulou a tarefa.",
        "This run repeats an earlier start on this device. It is counted apart and is not part of the class results.": "Esta rodada repete um início anterior neste aparelho. Ela é contada à parte e não entra no resultado da turma.",
        "Your difference: pleasantly − unpleasantly paired names": "Sua diferença: nomes com pareamento agradável − desagradável",
        "scale points": "pontos da escala",
        "change after minus before, mean of the two names in each group": "mudança depois menos antes, média dos dois nomes de cada grupo",
        "Names paired with pleasant words": "Nomes pareados com palavras agradáveis",
        "Names paired with unpleasant words": "Nomes pareados com palavras desagradáveis",
        "Names paired with neutral words": "Nomes pareados com palavras neutras",
        "mean change": "mudança média",
        // the specification's empty text, verbatim
        "For the before-and-after comparison, ratings of the same names are missing.": "Para a comparação antes e depois, faltam avaliações dos mesmos nomes.",
        "Your names": "Seus nomes",
        "Name": "Nome",
        "Paired with": "Pareado com",
        "Before": "Antes",
        "After": "Depois",
        "Change": "Mudança",
        "pleasant words": "palavras agradáveis",
        "unpleasant words": "palavras desagradáveis",
        "neutral words": "palavras neutras",
        "Ratings from −3 (very unpleasant) to +3 (very pleasant); — no valid rating.": "Avaliações de −3 (muito desagradável) a +3 (muito agradável); — sem avaliação válida.",
        // a run without a pairing for every name: the ratings before, no word groups
        "Your ratings of the names": "Suas avaliações dos nomes",
        "The pairings did not run for every name, so the names are shown without word groups.": "Os pareamentos não passaram para todos os nomes; por isso, os nomes aparecem aqui sem grupo de palavras.",
        "Rating": "Avaliação",
        "Your word ratings": "Suas avaliações das palavras",
        "Pleasant words": "Palavras agradáveis",
        "Unpleasant words": "Palavras desagradáveis",
        "Neutral words": "Palavras neutras",
        "The mean of the four words of a group, with at least three of them rated.": "A média das quatro palavras de um grupo, quando pelo menos três delas foram avaliadas.",
        "Which words appeared most often with each name?": "Que palavras apareceram mais vezes com cada nome?",
        "Your answer": "Sua resposta",
        "pleasant": "agradáveis",
        "unpleasant": "desagradáveis",
        "neutral": "neutras",
        "don't know": "não sei",
        "no answer in time": "sem resposta a tempo",
        "not counted (interruption)": "não conta (interrupção)",
        "No rating in time: ": "Sem avaliação a tempo: ",
        " of 12 names, ": " de 12 nomes, ",
        " of 12 words; questions without an answer in time: ": " de 12 palavras; perguntas sem resposta a tempo: ",
        " of 6.": " de 6.",
        "A positive difference means that the names paired with pleasant words gained more in your ratings than the names paired with unpleasant words. With two names per group a single run varies a lot; the class comparison says more. This short task allows no judgement about individual persons.": "Uma diferença positiva quer dizer que os nomes pareados com palavras agradáveis ganharam mais nas suas avaliações do que os nomes pareados com palavras desagradáveis. Com dois nomes por grupo, uma única rodada varia muito; a comparação da turma diz mais. Esta tarefa curta não permite julgar pessoas individualmente."
    })
} satisfies TaskRuntimeCopyEntry
