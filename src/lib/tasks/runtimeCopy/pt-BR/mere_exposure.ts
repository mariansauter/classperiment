import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (title, introduction, start
// button, "Betrachtungsphase", question, anchors, buttons, progress line,
// personal failure note) in its lower-case du-form; the room sentence
// comes from the page's shared notice (pages.task.space).
export default {
    instructions: section({
        "Looking at shapes": "Olhar formas",
        "First you will see a short sequence of abstract shapes. Look at the shapes attentively; you do not need to click anything or memorise anything. Afterwards you will rate some shapes based on your personal impression. There are no right or wrong ratings. The explanation and the class results appear after the shared reveal.": "Primeiro você vai ver uma sequência curta de formas abstratas. Olhe as formas com atenção; não precisa clicar em nada nem memorizar nada. Depois, você vai avaliar algumas formas pela sua impressão pessoal. Não há avaliações certas ou erradas. A explicação e os resultados da turma aparecem quando forem mostrados em sala.",
        "About one minute of looking, then 12 ratings": "Cerca de um minuto olhando, depois 12 avaliações"
    }),
    runner: section({
        "Abstract shape": "Forma abstrata",
        "The viewing phase takes about one minute. Keep this page in front during it; you do not need to click anything.": "A fase de observação dura cerca de um minuto. Mantenha esta página em primeiro plano durante esse tempo; não precisa clicar em nada.",
        "Start looking at the shapes": "Começar a ver as formas",
        "Viewing phase": "Fase de observação",
        "The viewing phase was interrupted because a shape was not shown for the planned time.": "A fase de observação foi interrompida porque uma forma não ficou na tela pelo tempo previsto.",
        "The viewing phase was interrupted because the page was in the background or another window was in front.": "A fase de observação foi interrompida porque a página ficou em segundo plano ou outra janela estava na frente.",
        "The viewing phase was interrupted because the window size, the zoom or the orientation changed.": "A fase de observação foi interrompida porque o tamanho da janela, o zoom ou a orientação da tela mudou.",
        "You can finish the task, but this run is not part of the class comparison. The viewing phase continues with the next shapes. Continue when you are ready.": "Você pode terminar a tarefa, mas esta rodada não entra na comparação da turma. A fase de observação continua com as próximas formas. Continue quando quiser.",
        "You can finish the task, but this run is not part of the class comparison. The viewing phase is over; the ratings follow. Continue when you are ready.": "Você pode terminar a tarefa, mas esta rodada não entra na comparação da turma. A fase de observação terminou; agora vêm as avaliações. Continue quando quiser.",
        "Continue": "Continuar",
        "The viewing phase is over.": "A fase de observação terminou.",
        "Now you will rate shapes based on your personal impression: 1 means you do not like the shape at all, 4 means medium, 7 means you like it very much. There are no right or wrong ratings.": "Agora você vai avaliar formas pela sua impressão pessoal: 1 quer dizer que você não gosta nada da forma, 4 quer dizer mais ou menos, 7 quer dizer que você gosta muito. Não há avaliações certas ou erradas.",
        "An example, not part of the task: if you liked this triangle very much, you would choose 7; not at all, 1; somewhere in between, a value in the middle.": "Um exemplo, que não faz parte da tarefa: se você gostasse muito deste triângulo, escolheria 7; se não gostasse nada, 1; se ficasse no meio-termo, um valor intermediário.",
        "You can change a value until you save it. Saved ratings cannot be changed.": "Você pode mudar o valor até salvar. Avaliações salvas não podem mais ser mudadas.",
        "Start rating": "Começar a avaliação",
        "Rating ": "Avaliação ",
        " of 12": " de 12",
        "How much do you like this shape?": "Quanto você gosta desta forma?",
        "I do not like it at all": "não gosto nada",
        "medium": "mais ou menos",
        "I like it very much": "gosto muito",
        "Save rating": "Salvar avaliação",
        "Skip this shape": "Pular esta forma",
        "Done. Thank you.": "Concluído. Agradecemos a sua participação."
    }),
    summary: section({
        "Mere exposure: repetition and liking": "Mera exposição: repetição e preferência",
        "Your ratings": "Suas avaliações",
        "This device had already started this task in this session. Such a run is counted apart and is not part of the class results.": "Este aparelho já tinha começado esta tarefa nesta sessão. Uma rodada assim é contada à parte e não entra no resultado da turma.",
        "Your run contains missing ratings or an interrupted viewing phase. Your individual ratings remain visible; no reliable comparison of the repetition levels is calculated from them.": "Sua rodada tem avaliações faltando ou uma fase de observação interrompida. Suas avaliações individuais continuam visíveis, mas a partir delas não se calcula uma comparação confiável entre os níveis de repetição.",
        "Difference: 8 − 0 previous presentations": "Diferença: 8 − 0 apresentações anteriores",
        "scale points": "pontos da escala",
        "mean liking, scale 1 to 7": "agrado médio, escala de 1 a 7",
        "Shown 0 times before": "Vistas 0 vezes antes",
        "Shown 2 times before": "Vistas 2 vezes antes",
        "Shown 8 times before": "Vistas 8 vezes antes",
        "mean of 4 ratings": "média de 4 avaliações",
        "Ratings given: ": "Avaliações feitas: ",
        " of 12": " de 12",
        " · skipped: ": " · puladas: ",
        "A positive difference means that you liked the shapes you had seen eight times before more than the shapes that were new when you rated them. With four shapes per level a single run varies a lot; the class comparison says more. This short task allows no conclusion about how easily an individual person is influenced.": "Uma diferença positiva quer dizer que você gostou mais das formas que já tinha visto oito vezes do que das formas que eram novas na hora da avaliação. Com quatro formas por nível, uma única rodada varia muito; a comparação da turma diz mais. Esta tarefa curta não permite concluir nada sobre o quanto uma pessoa se deixa influenciar.",
        "Show the twelve shapes with your ratings": "Mostrar as doze formas com as suas avaliações",
        "The numbers of presentations are the planned ones; your viewing phase was interrupted.": "Os números de apresentações são os planejados; sua fase de observação foi interrompida.",
        "Not shown before (new when rated)": "Não vistas antes (novas na avaliação)",
        "your rating: ": "sua avaliação: ",
        "skipped": "pulada",
        "not reached": "não alcançada",
        "Group ": "Grupo ",
        "How often each group was shown before the rating, by material rotation (every person had one rotation)": "Quantas vezes cada grupo foi mostrado antes da avaliação, por rotação do material (cada pessoa teve uma rotação)",
        "Rotation": "Rotação"
    })
} satisfies TaskRuntimeCopyEntry
