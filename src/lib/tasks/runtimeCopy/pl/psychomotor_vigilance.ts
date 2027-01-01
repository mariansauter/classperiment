import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Psychomotor Vigilance Task": "Zadanie czujności psychomotorycznej",
        "Keep watching the center of the screen.": "Patrz cały czas na środek ekranu.",
        "After an unpredictable delay, a bright target will appear. Press ": "Po nieprzewidywalnym czasie pojawi się jasny bodziec. Naciśnij wtedy klawisz ",
        "After an unpredictable delay, a bright target will appear. Tap either side button as quickly as you can.": "Po nieprzewidywalnym czasie pojawi się jasny bodziec. Naciśnij wtedy jak najszybciej dowolny przycisk boczny.",
        " as quickly as you can.": " jak najszybciej.",
        "Response Key": "Klawisz odpowiedzi",
        "[J] Respond": "[J] Reaguj",
        "Tap either side button": "Naciśnij dowolny przycisk boczny"
    }),
    runner: section({
        "Stay Ready": "Czekaj w gotowości",
        "Respond": "Reaguj"
    }),
    summary: section({
        "Lapses": "Zaniki uwagi",
        "RT Variability": "Zmienność RT",
        "Slow Trials": "Wolne próby",
        "RT ≥ 500ms": "RT ≥ 500 ms",
        "Short-Wait RT": "RT, krótkie oczekiwanie",
        "Wait < 2.5s": "Oczekiwanie < 2,5 s",
        "Long-Wait RT": "RT, długie oczekiwanie",
        "Wait ≥ 2.5s": "Oczekiwanie ≥ 2,5 s",
        "Wait-Time Effect": "Efekt czasu oczekiwania",
        "Short − long wait": "Krótkie − długie oczekiwanie",
        "Vigilance Decrement": "Spadek czujności",
        "RT change per minute": "Zmiana RT na minutę"
    })
} satisfies TaskRuntimeCopyEntry
