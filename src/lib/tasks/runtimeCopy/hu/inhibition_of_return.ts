import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Inhibition of Return": "Visszatérési gátlás",
        "▲ Up": "▲ Fel",
        "▼ Down": "▼ Le",
        "You will see three boxes on the screen. Keep your eyes on the center box.": "Három keretet látsz a képernyőn. Végig a középső keretre nézz.",
        "One of the outer boxes will briefly flash (the cue). ": "Az egyik szélső keret egy pillanatra felvillan (ez a jelzőinger). ",
        "Ignore the flash": "Hagyd figyelmen kívül a felvillanást",
        "Shortly after the flash, a triangle (the target) appears in the left or the right box, pointing up or down.": "Röviddel a felvillanás után a bal vagy a jobb oldali keretben megjelenik egy háromszög (a célinger), amely felfelé vagy lefelé mutat.",
        "Respond as quickly as possible to the direction of the triangle; the box it appears in does not matter.": "A háromszög irányára reagálj, minél gyorsabban. Az nem számít, melyik keretben jelenik meg."
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Answer the direction of the triangle; ignore the flash and the box.": "A háromszög irányára reagálj. A felvillanás és a keret nem számít."
    }),
    summary: section({
        // established term, kept as-is in German
        "Inhibition of Return (IOR)": "Visszatérési gátlás (IOR)",
        "Time relative difference (Cued vs Uncued)": "A reakcióidő különbsége a jelzett és a nem jelzett hely között",
        "Cued RT - Uncued RT": "RI: jelzett − nem jelzett",
        "Uncued RT": "RI (nem jelzett)",
        "Cued RT": "RI (jelzett)",
        "(Slower)": "(lassabb)"
    })
} satisfies TaskRuntimeCopyEntry
