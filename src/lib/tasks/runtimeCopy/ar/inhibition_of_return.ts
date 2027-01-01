import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Inhibition of Return": "كف العودة",
        "▲ Up": "▲ أعلى",
        "▼ Down": "▼ أسفل",
        "You will see three boxes on the screen. Keep your eyes on the center box.": "تظهر على الشاشة ثلاثة إطارات. ثبّت نظرك على الإطار الأوسط.",
        "One of the outer boxes will briefly flash (the cue). ": "يومض أحد الإطارين الخارجيين لفترة وجيزة (التلميح). ",
        "Ignore the flash": "تجاهل الوميض",
        "Shortly after the flash, a triangle (the target) appears in the left or the right box, pointing up or down.": "بعد الوميض بقليل يظهر مثلث (الهدف) في الإطار الأيسر أو في الإطار الأيمن، ويشير إلى الأعلى أو إلى الأسفل.",
        "Respond as quickly as possible to the direction of the triangle; the box it appears in does not matter.": "حدد اتجاه المثلث بأسرع ما يمكنك؛ ولا يهم الإطار الذي يظهر فيه."
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Answer the direction of the triangle; ignore the flash and the box.": "حدد اتجاه المثلث، وتجاهل الوميض والإطار."
    }),
    summary: section({
        // established term, kept as-is in German
        "Inhibition of Return (IOR)": "كف العودة (IOR)",
        "Time relative difference (Cued vs Uncued)": "الفرق في زمن الرجع بين موضع التلميح والموضع الآخر",
        "Cued RT - Uncued RT": "موضع التلميح − الموضع الآخر",
        "Uncued RT": "زمن الرجع (الموضع الآخر)",
        "Cued RT": "زمن الرجع (موضع التلميح)",
        "(Slower)": "(أطول)"
    })
} satisfies TaskRuntimeCopyEntry
