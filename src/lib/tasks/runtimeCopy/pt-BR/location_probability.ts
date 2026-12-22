import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Letter Search": "Busca de letras",
        "Each screen shows one T among several Ls. The T lies on its side.": "Cada tela mostra um T entre vários L. O T está deitado.",
        "Find the T and decide which way its stem points.": "Encontre o T e decida para que lado aponta a haste dele.",
        "Stem points left": "Haste para a esquerda",
        "Press F": "Pressione F",
        "Tap the left button": "Toque no botão da esquerda",
        "Stem points right": "Haste para a direita",
        "Press J": "Pressione J",
        "Tap the right button": "Toque no botão da direita",
        "Answer as quickly as you can without making mistakes.": "Responda o mais rápido possível, tentando não errar.",
        "A short message appears after a wrong or late answer.": "Depois de uma resposta errada ou atrasada, aparece um aviso curto.",
        "Look at the cross in the middle before each screen.": "Antes de cada tela, olhe para a cruz no meio.",
        "Rest your thumbs on the outer half of the two buttons and hold your phone the same way until the end.": "Apoie os polegares na metade de fora dos dois botões e segure o celular do mesmo jeito até o fim.",
        "Keep your fingers on F and J.": "Mantenha os dedos nas teclas F e J.",
        "There are no breaks.": "Não há pausas."
    }),
    // the Preview is rewritten with the runner table, so its chip labels
    // ("Stem left/right") live here too
    runner: section({
        "Too slow": "Tarde demais",
        "One last question": "Uma última pergunta",
        "In which quarter did the T appear most often?": "Em que quadrante o T apareceu mais vezes?",
        "Choose that quarter. If you are not sure, guess.": "Escolha esse quadrante. Se não tiver certeza, dê um palpite.",
        "How sure are you?": "Quanta certeza você tem?",
        "I guessed": "Dei um palpite",
        "I had a feeling": "Tive uma intuição",
        "I am fairly sure": "Tenho bastante certeza",
        "Top left quarter": "Quadrante superior esquerdo",
        "Top right quarter": "Quadrante superior direito",
        "Bottom left quarter": "Quadrante inferior esquerdo",
        "Bottom right quarter": "Quadrante inferior direito",
        "Stem left": "Haste à esquerda",
        "Stem right": "Haste à direita"
    }),
    summary: section({
        "Your Advantage, Part 1": "Sua vantagem, parte 1",
        "Other quarters minus your frequent quarter": "Outros quadrantes menos o seu quadrante frequente",
        "Frequent Quarter": "Quadrante frequente",
        "Other Quarters": "Outros quadrantes",
        "Part 1": "Parte 1",
        "Advantage, Part 2": "Vantagem, parte 2",
        "All quarters equally often": "Todos os quadrantes com a mesma frequência",
        "Your Frequent Quarter": "Seu quadrante frequente",
        // exact text node including its trailing space; the quarter name
        // follows in its own span
        "Your answer: ": "Sua resposta: ",
        "No answer": "Sem resposta",
        "Top left": "Superior esquerdo",
        "Top right": "Superior direito",
        "Bottom left": "Inferior esquerdo",
        "Bottom right": "Inferior direito",
        "Too many errors for a reliable effect": "Erros demais para um efeito confiável"
    })
} satisfies TaskRuntimeCopyEntry
