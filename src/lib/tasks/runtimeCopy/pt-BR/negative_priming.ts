import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Negative Priming": "Priming negativo",
        "You will see two numbers on the screen at the same time: one ": "Aparecem dois números na tela ao mesmo tempo: um ",
        " (Target) and one ": " (alvo) e um ",
        "GRAY": "CINZA",
        " (Distractor).": " (distrator).",
        "Your task is to identify whether the ": "Indique se o número ",
        " number is ODD or EVEN.": " é ÍMPAR ou PAR.",
        "ONLY pay attention to the BLUE number.": "Preste atenção SÓ no número AZUL.",
        "BLUE": "AZUL",
        "ODD Target": "Alvo ÍMPAR",
        "EVEN Target": "Alvo PAR"
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Judge only the blue number: odd or even.": "Só o número azul conta: ímpar ou par?"
    }),
    summary: section({
        "Negative Priming": "Priming negativo",
        "NP RT - Control RT": "TR com priming - TR controle",
        "Control Trial RT": "TR tentativas controle",
        "Negative Primed RT": "TR com priming negativo",
        "(Slower)": "(mais lento)",
        "Time taken longer to respond to a previously ignored distractor": "Tempo a mais para responder a um distrator que antes foi ignorado"
    })
} satisfies TaskRuntimeCopyEntry
