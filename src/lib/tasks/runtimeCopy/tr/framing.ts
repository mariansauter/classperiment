import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "A decision about two programmes": "İki program hakkında bir karar",
        "Read the hypothetical situation and choose the programme you prefer, using only the stated outcomes. Decide independently and discuss it after the shared explanation.": "Varsayımsal durumu okuyun ve yalnızca belirtilen sonuçlara bakarak tercih ettiğiniz programı seçin. Kararınızı tek başınıza verin; durumu ancak derste yapılacak açıklamadan sonra tartışın.",
        "There is no time limit, and you may skip the decision. The explanation will be released to the class together.": "Süre sınırı yoktur, isterseniz kararı atlayabilirsiniz. Açıklama derste yapılacak.",
        "How to respond": "Nasıl yanıt verilir?",
        "Choose a programme, then confirm": "Bir program seçin, sonra onaylayın",
        "Total decisions: 1": "Toplam karar: 1"
    }),
    runner: section({
        "Programme A": "A programı",
        "Programme B": "B programı",
        "One decision between two programmes": "İki program arasında tek bir karar",
        "Decision 1 of 1": "Karar 1 / 1",
        "The situation": "Durum",
        "Choose Programme A": "A programını seç",
        "Choose Programme B": "B programını seç",
        "Confirm choice": "Seçimi onayla",
        "Skip the decision": "Kararı atla",
        "Your decision is saved.": "Kararınız kaydedildi."
    }),
    summary: section({
        "Risky-choice framing": "Riskli seçimde çerçeveleme",
        "Your wording": "Size gösterilen ifade",
        "Gains: the people saved": "Kazançlar: kurtarılan insanlar",
        "Losses: the people who die": "Kayıplar: ölen insanlar",
        "Your choice": "Seçiminiz",
        "The safe programme": "Kesin sonuçlu program",
        "The risky programme": "Riskli program",
        "Skipped": "Atlandı",
        "shown as Programme A": "A programı olarak gösterildi",
        "shown as Programme B": "B programı olarak gösterildi",
        "Decision time": "Karar süresi",
        "s": "sn",
        "Both wordings describe the same outcomes": "İki ifade de aynı sonuçları anlatır",
        "Wording": "İfade",
        "Safe programme": "Kesin sonuçlu program",
        "Risky programme": "Riskli program",
        "Gains": "Kazançlar",
        "Losses": "Kayıplar"
    })
} satisfies TaskRuntimeCopyEntry
