import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Mental Rotation (3D Objects)": "Zihinsel döndürme (3B nesneler)",
        "You will see a pair of three-dimensional shapes.": "Yan yana üç boyutlu iki şekil görünür.",
        "The shape on the right will be rotated. It might be the ": "Sağdaki şekil döndürülmüş olarak görünür. Bu şekil soldakiyle ",
        " object, just turned in space, or it might be a backward ": " olabilir (yalnızca uzayda döndürülmüştür) ya da soldakinin ",
        " of the shape on the left.": " olabilir.",
        "Identify whether the two shapes are the SAME or MIRROR versions.": "Karar verin: İki şekil AYNI mı, yoksa biri diğerinin AYNA GÖRÜNTÜSÜ mü?",
        "Respond as accurately as you can, and quickly.": "Olabildiğince doğru, aynı zamanda hızlı yanıt verin.",
        "Same Object": "Aynı nesne",
        "Mirror Object": "Ayna görüntüsü"
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Same if the right shape is only turned, Mirror if it is a mirror image.": "Sağdaki şekil yalnızca döndürülmüşse “Aynı”, soldakinin ayna görüntüsüyse “Ayna görüntüsü” yanıtını verin."
    }),
    summary: section({
        "3D Rotation Slope": "3B döndürme eğimi",
        "Increase in RT per degree of rotation (Mental Rotation Engine Speed)": "Döndürme açısının her derecesi için TS artışı (zihinsel döndürme hızı)",
        "ms/deg": "ms/derece",
        "RT by Disparity (ms)": "Açı farkına göre TS (ms)",
        "Errors by Disparity (%)": "Açı farkına göre hata (%)"
    })
} satisfies TaskRuntimeCopyEntry
