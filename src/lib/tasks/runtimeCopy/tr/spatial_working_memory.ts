import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Spatial Working Memory": "Uzamsal çalışma belleği",
        "You will see a grid of squares on the screen.": "Ekranda karelerden oluşan bir ızgara görünür.",
        "On each trial, a sequence of squares will flash one by one.": "Her denemede bazı kareler sırayla, tek tek parlar.",
        "Your task is to memorize the sequence and then ": "Sırayı aklınızda tutun, sonra ",
        "tap the squares in the exact same order": "kareleri tam olarak aynı sırayla seçin",
        "Wait until the GO signal before you start clicking.": "Tıklamaya başlamadan önce “BAŞLAYIN!” yazısını bekleyin.",
        "Wait until the GO signal before you start tapping.": "Dokunmaya başlamadan önce “BAŞLAYIN!” yazısını bekleyin.",
        "The sequences will range from 3 to 7 items long.": "Dizilerin uzunluğu 3 ile 7 kare arasında değişir.",
        "Response Input": "Yanıt yöntemi",
        "Use your ": "Kareleri ",
        "mouse or touchscreen": "fareyle ya da dokunmatik ekranda",
        " to tap the squares.": " seçin.",
        "Tap the squares directly on the screen.": "Ekrandaki karelere doğrudan dokunun.",
        "You can also use the arrow keys and Enter to select squares.": "Kareleri yön tuşları ve Enter tuşuyla da seçebilirsiniz."
    }),
    runner: section({
        // matches the instructions, which keep the "GO" signal untranslated
        "GO!": "BAŞLAYIN!",
        // the reminder after a wrong practice answer (v0.25.0)
        "Pick the squares in the same order as they flashed.": "Kareleri parladıkları sırayla seçin."
    }, {
        // substring entries: the grid cells' dynamic aria-labels
        // ("Row 2, column 3") are rewritten piecewise
        "Row ": "Satır ",
        ", column ": ", sütun "
    }),
    summary: section({
        "Memory Span Threshold": "Bellek uzamı (eşik)",
        "Average highest sequence length recalled successfully": "Doğru hatırlanan en uzun dizilerin ortalama uzunluğu",
        "Items Capacity": "Kapasite (öge)"
    })
} satisfies TaskRuntimeCopyEntry
