import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Mental Rotation (Letters)": "Zihinsel döndürme (harfler)",
        "You will see a letter (e.g., R, F, G) that may be tilted at various angles.": "Ekranda bir harf görünür (örneğin R, F, G). Harf farklı açılarda döndürülmüş olabilir.",
        "Your task is to mentally rotate the letter back to upright and decide if it is a ": "Harfi zihninizde döndürüp dik konuma getirin ve hangisi olduğuna karar verin: ",
        " letter or a backward ": " ya da ",
        " letter.": " (aynadaki gibi ters harf).",
        "Respond as accurately as you can, and quickly.": "Olabildiğince doğru, aynı zamanda hızlı yanıt verin.",
        "Mirror": "Ayna görüntüsü"
    }),
    runner: section({
        "Normal": "Normal",
        "Mirror": "Ayna görüntüsü"
    }),
    summary: section({
        "Rotation Slope": "Döndürme eğimi",
        "Increase in RT per degree of rotation": "Döndürme açısının her derecesi için TS artışı",
        "ms/deg": "ms/derece",
        "RT by Angle (ms)": "Açıya göre TS (ms)",
        "Errors by Angle (%)": "Açıya göre hata (%)"
    })
} satisfies TaskRuntimeCopyEntry
