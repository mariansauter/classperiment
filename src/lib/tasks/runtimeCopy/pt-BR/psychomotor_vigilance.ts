import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Psychomotor Vigilance Task": "Teste de vigilância psicomotora (PVT)",
        "Keep watching the center of the screen.": "Mantenha o olhar no centro da tela.",
        "After an unpredictable delay, a bright target will appear. Press ": "Depois de uma espera imprevisível, aparece um estímulo luminoso. Pressione a tecla ",
        "After an unpredictable delay, a bright target will appear. Tap either side button as quickly as you can.": "Depois de uma espera imprevisível, aparece um estímulo luminoso. Toque em qualquer um dos botões laterais o mais rápido possível.",
        " as quickly as you can.": " o mais rápido possível.",
        "Response Key": "Tecla de resposta",
        "[J] Respond": "[J] Responder",
        "Tap either side button": "Toque em um dos botões laterais"
    }),
    runner: section({
        "Stay Ready": "Mantenha a atenção",
        "Respond": "Responder"
    }),
    summary: section({
        "Lapses": "Lapsos",
        "RT Variability": "Variabilidade do TR",
        "Slow Trials": "Tentativas lentas",
        "RT ≥ 500ms": "TR ≥ 500 ms",
        "Short-Wait RT": "TR com espera curta",
        "Wait < 2.5s": "Espera < 2,5 s",
        "Long-Wait RT": "TR com espera longa",
        "Wait ≥ 2.5s": "Espera ≥ 2,5 s",
        "Wait-Time Effect": "Efeito do tempo de espera",
        "Short − long wait": "Espera curta − longa",
        "Vigilance Decrement": "Decremento da vigilância",
        "RT change per minute": "Variação do TR por minuto"
    })
} satisfies TaskRuntimeCopyEntry
