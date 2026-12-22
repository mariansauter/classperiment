import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Donders Response Types": "Tipi di reazione di Donders",
        "You will complete three short blocks:": "Il compito ha tre brevi blocchi:",
        "Simple RT:": "TR semplice:",
        " press J (or Space) as soon as the blue circle appears. Other keys do nothing.": " premi J (o la barra spaziatrice) appena compare il cerchio blu. Gli altri tasti non fanno nulla.",
        " tap the right (Go) button as soon as the blue circle appears. The left button does nothing.": " tocca il pulsante destro (Go) appena compare il cerchio blu. Il pulsante sinistro non fa nulla.",
        "Go / No-Go:": "Go / No-Go:",
        " press J for the blue circle. Do not press anything for the orange circle.": " premi J quando compare il cerchio blu. Con il cerchio arancione non premere nulla.",
        " tap the right (Go) button for the blue circle. Do not tap anything for the orange circle.": " tocca il pulsante destro (Go) quando compare il cerchio blu. Con il cerchio arancione non toccare nulla.",
        "Choice RT:": "TR di scelta:",
        " press F for a left arrow (<) and J for a right arrow (>).": " premi F per una freccia verso sinistra (<) e J per una freccia verso destra (>).",
        " tap the left button for a left arrow (<) and the right button for a right arrow (>).": " tocca il pulsante sinistro per una freccia verso sinistra (<) e quello destro per una freccia verso destra (>).",
        "Each block starts with a short practice round that is not scored.": "Ogni blocco comincia con una breve fase di pratica, che non conta."
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Blue circle → Go. Orange circle → do nothing.": "Cerchio blu → Go. Cerchio arancione → non premere nulla.",
        "< → left, > → right.": "< → sinistra, > → destra."
    }),
    summary: section(
        {
            "Choice: ": "Scelta: ",
            "No-Go: ": "No-Go: "
        },
        {
            // the shared "Cost: " entry is a runner entry; the result tiles need their own
            "Cost: ": "Costo: "
        }
    )
} satisfies TaskRuntimeCopyEntry
