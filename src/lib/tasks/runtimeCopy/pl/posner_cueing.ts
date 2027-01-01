import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Posner Cueing Task": "Zadanie Posnera ze wskazówką",
        "Keep your eyes on the center cross ": "Patrz cały czas na krzyżyk na środku ekranu ",
        "Two boxes will appear on the screen. Before the target appears, you will see a brief flash (a cue).": "Na ekranie są dwie ramki. Zanim pojawi się cel, zobaczysz krótki błysk (wskazówkę).",
        "Sometimes the left or right box will flash.": "Czasem błyska lewa lub prawa ramka.",
        "Sometimes both boxes will flash at the same time.": "Czasem błyskają obie ramki jednocześnie.",
        "Shortly after, a triangle (the target) appears in one of the boxes, pointing up or down. Press the key for its direction; the box it appears in does not matter.": "Zaraz potem w jednej z ramek pojawia się trójkąt (cel), który wskazuje w górę lub w dół. Naciśnij klawisz zgodny z jego kierunkiem. Nie ma znaczenia, w której ramce się pojawi.",
        "Shortly after, a triangle (the target) appears in one of the boxes, pointing up or down. Tap the button for its direction; the box it appears in does not matter.": "Zaraz potem w jednej z ramek pojawia się trójkąt (cel), który wskazuje w górę lub w dół. Naciśnij przycisk zgodny z jego kierunkiem. Nie ma znaczenia, w której ramce się pojawi.",
        "▲ Up": "▲ Góra",
        "▼ Down": "▼ Dół",
        // 1.2 (v0.29.0): the central arrow's instructions; the rule names 3 out of 4 at 75 %,
        // "half" at 50 %, else the percentage
        "Keep your eyes on the center of the screen the whole time, also while the arrow is shown.": "Patrz cały czas na środek ekranu, także wtedy, gdy widać strzałkę.",
        "Two boxes will appear on the screen. Before the target appears, the cross in the center turns into an arrow that points to the left or the right box.": "Na ekranie są dwie ramki. Zanim pojawi się cel, krzyżyk na środku zmienia się w strzałkę, która wskazuje lewą lub prawą ramkę.",
        "In 3 out of 4 trials, the arrow points to the box in which the triangle appears.": "W 3 z 4 prób strzałka wskazuje ramkę, w której pojawia się trójkąt.",
        "The arrow points to the box with the triangle in only half of the trials, so it does not help you predict the box.": "Strzałka wskazuje właściwą ramkę tylko w połowie prób, więc nie pomaga przewidzieć, w której ramce będzie trójkąt.",
        // fragments around the percentage ("In about " 85 " % of the trials, ..."), read as one sentence
        "In about ": "W około ",
        " % of the trials, the arrow points to the box in which the triangle appears.": "% prób strzałka wskazuje ramkę, w której pojawia się trójkąt."
    }),
    summary: section({
        "Invalid - Valid": "Nietrafne − trafne",
        "Valid RT": "RT (trafne)",
        "Invalid RT": "RT (nietrafne)",
        "Neutral RT": "RT (neutralne)"
    })
} satisfies TaskRuntimeCopyEntry
