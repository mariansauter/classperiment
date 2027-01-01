import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Posner Letter Match": "Posner harf eşleştirme",
        "Two letters appear side by side.": "Yan yana iki harf görünür.",
        "Do they have the same name? Upper and lower case do not matter: A and a have the same name.": "Bu harflerin adı aynı mı? Büyük ya da küçük yazılmaları fark etmez: A ile a harflerinin adı aynıdır.",
        "Examples": "Örnekler",
        "Answer as quickly as you can while making as few errors as possible.": "Olabildiğince hızlı yanıt verin ve olabildiğince az hata yapın."
    }),
    // the Preview renders through this section too
    runner: section({
        "Same": "Aynı",
        "Different": "Farklı",
        "Same name": "Adları aynı",
        "Same name → Same, whether upper or lower case.": "Adları aynıysa → Aynı; büyük ya da küçük harf fark etmez."
    }),
    summary: section({
        "Name Cost": "Ad maliyeti",
        // identical on purpose: letter examples, not words
        "Aa minus AA": "Aa − AA",
        "Physical Identity (AA)": "Fiziksel özdeşlik (AA)",
        "Name Identity (Aa)": "Ad özdeşliği (Aa)",
        "Different Names (AB)": "Farklı adlar (AB)",
        "Accuracy:": "Doğruluk:",
        "Most Aa pairs were answered Different. The task asks about names: A and a have the same name.": "Aa çiftlerinin çoğuna “Farklı” yanıtı verildi. Bu görevde harflerin adı sorulur: A ile a harflerinin adı aynıdır."
    })
} satisfies TaskRuntimeCopyEntry
