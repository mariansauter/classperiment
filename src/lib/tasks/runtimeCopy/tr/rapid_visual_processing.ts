import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Rapid Visual Processing": "Hızlı görsel işleme",
        "You will see short rapid streams of digits.": "Ekranda kısa ve hızlı rakam akışları görünür.",
        "Your job is to decide whether the target sequence ": "Hedef dizi ",
        " appeared in the stream.": " akışta geçtiyse “Var”, geçmediyse “Yok” yanıtını verin."
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Present only when 2, 4, 6 came in a row, in that order.": "“Var” yanıtı yalnızca 2, 4, 6 art arda ve tam bu sırayla geldiyse doğrudur."
    })
} satisfies TaskRuntimeCopyEntry
