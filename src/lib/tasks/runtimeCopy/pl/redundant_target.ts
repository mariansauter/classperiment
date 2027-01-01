import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Dot Reaction Task": "Reagowanie na kropki",
        "Keep your eyes on the cross in the center of the screen.": "Patrz cały czas na krzyżyk na środku ekranu.",
        "After a short wait of varying length a dot flashes up on the left or on the right, or two dots flash up at once, one on each side.": "Po krótkiej chwili, za każdym razem innej długości, po lewej lub po prawej stronie błyska kropka albo błyskają dwie kropki naraz, po jednej z każdej strony.",
        "Tap a side button as quickly as you can as soon as you see a dot, no matter where it is or how many there are.": "Gdy tylko zobaczysz kropkę, jak najszybciej naciśnij przycisk boczny. Nie ma znaczenia, gdzie się pojawi i ile jest kropek.",
        "Press the key as quickly as you can as soon as you see a dot, no matter where it is or how many there are.": "Gdy tylko zobaczysz kropkę, jak najszybciej naciśnij klawisz. Nie ma znaczenia, gdzie się pojawi i ile jest kropek.",
        "Use your dominant hand: always the same thumb on the same side button.": "Używaj ręki dominującej: zawsze tego samego kciuka na tym samym przycisku bocznym.",
        "Use your dominant hand, always with the same finger.": "Używaj ręki dominującej, zawsze tego samego palca.",
        "Sometimes no dot appears. Then do not respond.": "Czasem kropka się nie pojawia. Wtedy nie reaguj.",
        "Response Key": "Klawisz odpowiedzi",
        "[J] or space bar": "[J] lub spacja",
        "Tap one side button": "Naciskaj jeden przycisk boczny"
    }),
    runner: section({
        "Please press only when one or two dots appear.": "Naciskaj tylko wtedy, gdy pojawi się jedna kropka lub dwie kropki.",
        "Respond as soon as a dot appears": "Reaguj, gdy tylko pojawi się kropka"
    }),
    summary: section({
        "Redundancy Gain": "Zysk z redundancji",
        "One dot minus two dots": "Jedna kropka − dwie kropki",
        "One Dot": "Jedna kropka",
        "Two Dots": "Dwie kropki",
        "Both sides at once": "Po obu stronach naraz",
        "Left:": "Po lewej:",
        "Right:": "Po prawej:",
        "mean": "średnia",
        "Too many responses without a dot or too many missed dots for a reliable result": "Za dużo reakcji bez kropki albo za dużo pominiętych kropek, aby wynik był wiarygodny"
    }, {
        "Missed: ": "Pominięcia: ",
        "False alarms: ": "Fałszywe alarmy: ",
        "Too early: ": "Za wcześnie: "
    })
} satisfies TaskRuntimeCopyEntry
