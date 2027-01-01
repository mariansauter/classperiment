import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Posner Cueing Task": "Posner ipucu görevi",
        "Keep your eyes on the center cross ": "Görev boyunca bakacağınız yer: ortadaki artı işareti ",
        "Two boxes will appear on the screen. Before the target appears, you will see a brief flash (a cue).": "Ekranda iki kutu görünür. Hedeften önce kısa bir parlama (ipucu) olur.",
        "Sometimes the left or right box will flash.": "Bazen soldaki ya da sağdaki kutu parlar.",
        "Sometimes both boxes will flash at the same time.": "Bazen iki kutu aynı anda parlar.",
        "Shortly after, a triangle (the target) appears in one of the boxes, pointing up or down. Press the key for its direction; the box it appears in does not matter.": "Hemen ardından kutulardan birinde yukarıyı ya da aşağıyı gösteren bir üçgen (hedef) görünür. Yönüne karşılık gelen tuşa basın. Üçgenin hangi kutuda göründüğü önemli değildir.",
        "Shortly after, a triangle (the target) appears in one of the boxes, pointing up or down. Tap the button for its direction; the box it appears in does not matter.": "Hemen ardından kutulardan birinde yukarıyı ya da aşağıyı gösteren bir üçgen (hedef) görünür. Yönüne karşılık gelen düğmeye dokunun. Üçgenin hangi kutuda göründüğü önemli değildir.",
        "▲ Up": "▲ Yukarı",
        "▼ Down": "▼ Aşağı",
        // 1.2 (v0.29.0): the central arrow's instructions; the rule names 3 out of 4 at 75 %,
        // "half" at 50 %, else the percentage
        "Keep your eyes on the center of the screen the whole time, also while the arrow is shown.": "Görev boyunca, ok ekrandayken de gözlerinizi ekranın ortasından ayırmayın.",
        "Two boxes will appear on the screen. Before the target appears, the cross in the center turns into an arrow that points to the left or the right box.": "Ekranda iki kutu görünür. Hedeften önce ortadaki artı işareti, soldaki ya da sağdaki kutuyu gösteren bir oka dönüşür.",
        "In 3 out of 4 trials, the arrow points to the box in which the triangle appears.": "Her 4 denemenin 3 tanesinde ok, üçgenin göründüğü kutuyu gösterir.",
        "The arrow points to the box with the triangle in only half of the trials, so it does not help you predict the box.": "Ok, üçgenin göründüğü kutuyu denemelerin yalnızca yarısında gösterir. Bu yüzden kutuyu tahmin etmenize yardımcı olmaz.",
        // fragments around the percentage ("In about " 85 " % of the trials, ..."), read as one sentence
        "In about ": "Denemelerin yüzde ",
        " % of the trials, the arrow points to the box in which the triangle appears.": "kadarında ok, üçgenin göründüğü kutuyu gösterir."
    }),
    summary: section({
        "Invalid - Valid": "Geçersiz − geçerli",
        "Valid RT": "TS (geçerli)",
        "Invalid RT": "TS (geçersiz)",
        "Neutral RT": "TS (nötr)"
    })
} satisfies TaskRuntimeCopyEntry
