import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    // the runner, the result and the panel take their texts from the
    // material in the device's language (mouselabSearchMaterials.ts);
    // these are the instructions and the preview, verbatim from the
    // specification (lower-case du).
    // tests/mouselabSearch.test.ts checks that no German table changes a
    // text of the German material
    instructions: section({
        "Choosing a room": "Escolher um quarto",
        "Imagine you are looking for a room in a shared flat. You are about to make four decisions between rooms. Each room has four details: rent per month in € (bills included), travel time to the university in minutes, room size in m² and light from 1 (dark) to 5 (very bright). The details are covered. Tap or click a field to uncover it; it stays open until you open another field. Look at as many or as few details as you like, then choose the room you would take. There is no right or wrong choice and no time limit. The rooms and amounts are made up.": "Imagine que você está procurando um quarto numa república. Você vai tomar quatro decisões entre quartos. Cada quarto tem quatro informações: aluguel por mês em € (contas incluídas), tempo de deslocamento até a universidade em minutos, tamanho do quarto em m² e luminosidade de 1 (escuro) a 5 (muito claro). As informações estão cobertas. Toque ou clique em um campo para revelar a informação; ela fica visível até você abrir outro campo. Veja quantas informações quiser, muitas ou poucas, e depois escolha o quarto que você alugaria. Não há escolha certa ou errada nem limite de tempo. Os quartos e os valores são inventados.",
        "Tap or click a grey field to see the detail; tapping it again closes it. Then choose the room's letter below and tap Save choice. With a keyboard: Tab takes you into the grid, the arrow keys move between fields, Enter or Space opens one.": "Toque ou clique em um campo cinza para ver a informação; tocar de novo fecha o campo. Depois escolha abaixo a letra do quarto e toque em “Salvar escolha”. Com teclado: Tab leva você para a grade, as setas mudam de campo, Enter ou a barra de espaço abre o campo.",
        "How to respond": "Como responder",
        "One practice round, then four decisions": "Um treino, depois quatro decisões"
    }),
    // the preview on the instructions page (the café board, Café A · Price open)
    runner: section({
        // the interface texts the material module holds (mouselabSearchMaterials.ts): German from here since v0.23; the details, values, places and questions stay material
        "First you practise with two cafés.": "Primeiro, você treina com duas cafeterias.",
        "Start practice": "Começar o treino",
        "Skip task": "Pular a tarefa",
        "Practice": "Treino",
        "Tap or click a grey field to see the detail.": "Toque ou clique em um campo cinza para ver a informação.",
        "In practice: first open a field, then choose and save.": "No treino: primeiro abra um campo, depois escolha e salve.",
        "Save choice": "Salvar escolha",
        "The practice is over. Next come four decisions between rooms in a shared flat. The fields work as in the practice.": "O treino terminou. Agora vêm quatro decisões entre quartos de república. Os campos funcionam como no treino.",
        "Start the decisions": "Começar as decisões",
        "Decision 1 of 4": "Decisão 1 de 4",
        "Decision 2 of 4": "Decisão 2 de 4",
        "Decision 3 of 4": "Decisão 3 de 4",
        "Decision 4 of 4": "Decisão 4 de 4",
        "Grid with 2 rooms and four details. Arrow keys move between the fields, Enter or Space opens one.": "Grade com 2 quartos e quatro informações. As setas mudam de campo, Enter ou a barra de espaço abre um campo.",
        "Grid with 5 rooms and four details. Arrow keys move between the fields, Enter or Space opens one.": "Grade com 5 quartos e quatro informações. As setas mudam de campo, Enter ou a barra de espaço abre um campo.",
        "Grid with two cafés and two details. Arrow keys move between the fields, Enter or Space opens one.": "Grade com duas cafeterias e duas informações. As setas mudam de campo, Enter ou a barra de espaço abre um campo.",
        "Done – thank you! Your choices have been saved.": "Concluído. Agradecemos a sua participação! Suas escolhas foram salvas.",
        "End task": "Encerrar a tarefa",
        "End the task? Your choices so far will then not count towards the class result.": "Quer parar a tarefa? Se sair agora, suas escolhas não entram no resultado da turma.",
        "Keep going": "Continuar",
        "End": "Encerrar"
    }),
    // the interface texts the material module holds (mouselabSearchMaterials.ts): German from here since v0.23; the details, values, places and questions stay material
    summary: section({
        "Information search (Mouselab)": "Busca de informação (Mouselab)",
        "You skipped the task; there are no values.": "Você pulou a tarefa; não há valores.",
        "Fields opened with 2 rooms": "Campos abertos com 2 quartos",
        "Fields opened with 5 rooms": "Campos abertos com 5 quartos",
        "Difference 5 − 2 rooms": "Diferença 5 − 2 quartos",
        "Search index with 2 rooms": "Índice de busca com 2 quartos",
        "Search index with 5 rooms": "Índice de busca com 5 quartos",
        "Openings in total": "Aberturas no total",
        "points": "pontos",
        "Your search in your first decision with five rooms": "Sua busca na primeira decisão com cinco quartos",
        "Chosen: room A": "Escolhido: quarto A",
        "Chosen: room B": "Escolhido: quarto B",
        "Chosen: room C": "Escolhido: quarto C",
        "Chosen: room D": "Escolhido: quarto D",
        "Chosen: room E": "Escolhido: quarto E",
        "The numbers show the order in which you first opened the fields. You did not open the grey fields.": "Os números mostram a ordem em que você abriu cada campo pela primeira vez. Você não abriu os campos cinza.",
        "In at least one decision you chose without opening a field. Your values therefore do not count towards the class's main value; your decisions appear only in the table of search extent.": "Em pelo menos uma decisão, você escolheu sem abrir nenhum campo. Por isso seus valores não entram no valor principal da turma; suas decisões aparecem só na tabela da extensão da busca.",
        "You ended the task early. Your values do not count towards the class result.": "Você encerrou a tarefa antes do fim. Seus valores não entram no resultado da turma.",
        "This was a repeat on the same device; it does not count towards the class result.": "Esta foi uma repetição no mesmo aparelho; ela não entra no resultado da turma.",
        "For every decision, what was saved is which fields you opened, in which order, for how long and with what (mouse, finger, pen or keyboard), how long the decision took, whether the page was hidden meanwhile and which room you chose; from the practice only the number of openings. The rooms were made up; there was no right choice.": "Para cada decisão, ficou registrado quais campos você abriu, em que ordem, por quanto tempo e com quê (mouse, dedo, caneta ou teclado), quanto tempo a decisão levou, se a página ficou oculta nesse meio-tempo e qual quarto você escolheu; do treino, só o número de aberturas. Os quartos eram inventados; não havia escolha certa.",
        "Board S1 (5 rooms)": "Grade S1 (5 quartos)",
        "Board S2 (5 rooms)": "Grade S2 (5 quartos)",
        "Board L1 (5 rooms)": "Grade L1 (5 quartos)",
        "Board L2 (5 rooms)": "Grade L2 (5 quartos)",
        "Room 1": "Quarto 1",
        "Room 2": "Quarto 2",
        "Room 3": "Quarto 3",
        "Room 4": "Quarto 4",
        "Room 5": "Quarto 5",
        "chosen": "escolhido",
        "Share of persons who opened the field at least once; the positions were mixed for each person.": "Proporção de pessoas que abriram o campo pelo menos uma vez; as posições foram embaralhadas para cada pessoa.",
        "No data yet.": "Ainda não há dados."
    }, {
        // a label glued to the index ("random order: +0.12")
        "random order: ": "ordem aleatória: "
    })
} satisfies TaskRuntimeCopyEntry
