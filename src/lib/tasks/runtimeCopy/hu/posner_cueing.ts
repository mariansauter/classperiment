import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Posner Cueing Task": "Posner-féle jelzéses feladat",
        "Keep your eyes on the center cross ": "Végig a középen lévő keresztre nézz ",
        "Two boxes will appear on the screen. Before the target appears, you will see a brief flash (a cue).": "Két keret jelenik meg a képernyőn. A célinger előtt rövid felvillanást látsz (ez a jelzőinger).",
        "Sometimes the left or right box will flash.": "Néha a bal vagy a jobb oldali keret villan fel.",
        "Sometimes both boxes will flash at the same time.": "Néha mindkét keret egyszerre villan fel.",
        "Shortly after, a triangle (the target) appears in one of the boxes, pointing up or down. Press the key for its direction; the box it appears in does not matter.": "Röviddel ezután az egyik keretben megjelenik egy háromszög (a célinger), amely felfelé vagy lefelé mutat. Nyomd meg az irányának megfelelő billentyűt. Az nem számít, melyik keretben jelenik meg.",
        "Shortly after, a triangle (the target) appears in one of the boxes, pointing up or down. Tap the button for its direction; the box it appears in does not matter.": "Röviddel ezután az egyik keretben megjelenik egy háromszög (a célinger), amely felfelé vagy lefelé mutat. Koppints az irányának megfelelő gombra. Az nem számít, melyik keretben jelenik meg.",
        "▲ Up": "▲ Fel",
        "▼ Down": "▼ Le",
        // 1.2 (v0.29.0): the central arrow's instructions; the rule names 3 out of 4 at 75 %,
        // "half" at 50 %, else the percentage
        "Keep your eyes on the center of the screen the whole time, also while the arrow is shown.": "Végig a képernyő közepére nézz, akkor is, amikor a nyíl látható.",
        "Two boxes will appear on the screen. Before the target appears, the cross in the center turns into an arrow that points to the left or the right box.": "Két keret jelenik meg a képernyőn. A célinger előtt a középen lévő kereszt nyíllá változik, amely a bal vagy a jobb oldali keretre mutat.",
        "In 3 out of 4 trials, the arrow points to the box in which the triangle appears.": "4 próbából 3 esetben a nyíl arra a keretre mutat, amelyben a háromszög megjelenik.",
        "The arrow points to the box with the triangle in only half of the trials, so it does not help you predict the box.": "A nyíl csak a próbák felében mutat arra a keretre, amelyben a háromszög megjelenik, ezért nem segít előre kitalálni, melyik keret lesz az.",
        // fragments around the percentage ("In about " 85 " % of the trials, ..."), read as one sentence
        "In about ": "A nyíl a próbák körülbelül ",
        " % of the trials, the arrow points to the box in which the triangle appears.": "százalékában arra a keretre mutat, amelyben a háromszög megjelenik."
    }),
    summary: section({
        "Invalid - Valid": "Érvénytelen − érvényes",
        "Valid RT": "RI (érvényes)",
        "Invalid RT": "RI (érvénytelen)",
        "Neutral RT": "RI (semleges)"
    })
} satisfies TaskRuntimeCopyEntry
