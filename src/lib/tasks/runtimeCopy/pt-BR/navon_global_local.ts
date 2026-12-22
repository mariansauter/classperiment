import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Global vs Local Processing (Navon Task)": "Processamento global vs. local (tarefa de Navon)",
        "You will see a large letter that is made up of smaller letters.": "Você vê uma letra grande formada por letras menores.",
        "Before each trial, an instruction will tell you to focus on either the ": "Antes de cada tentativa, uma indicação diz se você deve se concentrar na letra ",
        " letter or the ": " ou nas letras ",
        " letters.": ".",
        "Identify whether the letter you are focusing on is an ": "Indique se a letra em que você está se concentrando é um ",
        " or an ": " ou um ",
        ".": ".",
        "LARGE": "GRANDE",
        "SMALL": "PEQUENAS"
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "LARGE: answer the big letter. SMALL: answer the small letters.": "GRANDE: responda pela letra grande. PEQUENAS: responda pelas letras pequenas."
    }),
    summary: section({
        "Global Precedence": "Precedência global",
        "Interference Effect": "Efeito de interferência",
        "Congruent RT": "TR congruente",
        "Global RT": "TR global",
        "Local RT": "TR local",
        "Local RT - Global RT": "TR local - TR global",
        "Incongruent RT - Congruent RT": "TR incongruente - TR congruente",
        "Time difference identifying Local vs Global targets": "Diferença de tempo entre alvos locais e globais",
        "Interference from the distractor level": "Interferência do nível distrator"
    })
} satisfies TaskRuntimeCopyEntry
