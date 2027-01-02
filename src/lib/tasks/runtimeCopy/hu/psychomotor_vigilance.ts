import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Psychomotor Vigilance Task": "Pszichomotoros vigilanciafeladat",
        "Keep watching the center of the screen.": "Végig a képernyő közepére nézz.",
        "After an unpredictable delay, a bright target will appear. Press ": "Kiszámíthatatlan idő után megjelenik egy világos inger. ",
        "After an unpredictable delay, a bright target will appear. Tap either side button as quickly as you can.": "Kiszámíthatatlan idő után megjelenik egy világos inger. Ekkor minél gyorsabban koppints bármelyik oldalsó gombra.",
        " as quickly as you can.": " a J billentyűvel, amilyen gyorsan csak tudsz.",
        "Response Key": "Válaszbillentyű",
        "[J] Respond": "[J] Reagálj",
        "Tap either side button": "Koppints bármelyik oldalsó gombra"
    }),
    runner: section({
        "Stay Ready": "Maradj készenlétben",
        "Respond": "Reagálj"
    }),
    summary: section({
        "Lapses": "Figyelmi kiesések",
        "RT Variability": "RI változékonysága",
        "Slow Trials": "Lassú próbák",
        "RT ≥ 500ms": "RI ≥ 500 ms",
        "Short-Wait RT": "RI, rövid várakozás",
        "Wait < 2.5s": "Várakozás < 2,5 mp",
        "Long-Wait RT": "RI, hosszú várakozás",
        "Wait ≥ 2.5s": "Várakozás ≥ 2,5 mp",
        "Wait-Time Effect": "Várakozási idő hatása",
        "Short − long wait": "Rövid − hosszú várakozás",
        "Vigilance Decrement": "Vigilanciacsökkenés",
        "RT change per minute": "RI változása percenként"
    })
} satisfies TaskRuntimeCopyEntry
