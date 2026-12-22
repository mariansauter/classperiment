import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Posner Cueing Task": "Paradigma di Posner",
        "Keep your eyes on the center cross ": "Tieni lo sguardo sulla croce centrale ",
        "Two boxes will appear on the screen. Before the target appears, you will see a brief flash (a cue).": "Sullo schermo compaiono due riquadri. Prima del bersaglio vedrai un breve lampo (un indizio, o cue).",
        "Sometimes the left or right box will flash.": "A volte lampeggia il riquadro di sinistra o quello di destra.",
        "Sometimes both boxes will flash at the same time.": "A volte lampeggiano tutti e due i riquadri insieme.",
        "Shortly after, a triangle (the target) appears in one of the boxes, pointing up or down. Press the key for its direction; the box it appears in does not matter.": "Poco dopo, in uno dei riquadri compare un triangolo (il bersaglio) con la punta in su o in giù. Premi il tasto corrispondente alla direzione della punta; non conta in quale riquadro compare.",
        "Shortly after, a triangle (the target) appears in one of the boxes, pointing up or down. Tap the button for its direction; the box it appears in does not matter.": "Poco dopo, in uno dei riquadri compare un triangolo (il bersaglio) con la punta in su o in giù. Tocca il pulsante corrispondente alla direzione della punta; non conta in quale riquadro compare.",
        "▲ Up": "▲ Su",
        "▼ Down": "▼ Giù",
        // 1.2 (v0.29.0): the central arrow's instructions; the rule names 3 out of 4 at 75 %,
        // "half" at 50 %, else the percentage
        "Keep your eyes on the center of the screen the whole time, also while the arrow is shown.": "Tieni lo sguardo al centro dello schermo per tutto il tempo, anche mentre è visibile la freccia.",
        "Two boxes will appear on the screen. Before the target appears, the cross in the center turns into an arrow that points to the left or the right box.": "Sullo schermo compaiono due riquadri. Prima del bersaglio, la croce al centro diventa una freccia che indica il riquadro di sinistra o quello di destra.",
        "In 3 out of 4 trials, the arrow points to the box in which the triangle appears.": "In 3 prove su 4 la freccia indica il riquadro in cui compare il triangolo.",
        "The arrow points to the box with the triangle in only half of the trials, so it does not help you predict the box.": "La freccia indica il riquadro del triangolo solo nella metà delle prove, quindi non ti aiuta a prevedere dove comparirà.",
        // fragments around the percentage ("In about " 85 " % of the trials, ..."), read as one sentence
        "In about ": "In circa ",
        " % of the trials, the arrow points to the box in which the triangle appears.": " prove su 100 la freccia indica il riquadro in cui compare il triangolo."
    }),
    summary: section({
        "Invalid - Valid": "Cue non valido − cue valido",
        "Valid RT": "TR con cue valido",
        "Invalid RT": "TR con cue non valido",
        "Neutral RT": "TR con cue neutro"
    })
} satisfies TaskRuntimeCopyEntry
