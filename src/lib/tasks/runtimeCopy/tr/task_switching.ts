import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Task Switching": "Görevler arası geçiş",
        "You will see a letter and a number paired together (e.g., ": "Bir harf ile bir rakam yan yana görünür (örneğin ",
        ").": ").",
        "The pair will be presented on a colored background which tells you which of the two tasks to perform:": "Hangi görevi yapacağınızı zeminin rengi gösterir:",
        "BLUE BACKGROUND:": "MAVİ ZEMİN:",
        " Ignore the number. Identify the ": " Rakamı dikkate almayın, ",
        "Letter": "harfe",
        " (Vowel vs Consonant).": " göre yanıt verin (ünlü ya da ünsüz).",
        "ORANGE BACKGROUND:": "TURUNCU ZEMİN:",
        " Ignore the letter. Identify the ": " Harfi dikkate almayın, ",
        "Number": "rakama",
        " (Odd vs Even).": " göre yanıt verin (tek ya da çift).",
        " or ": " ya da ",
        "Vowel ": "Ünlü ",
        "Consonant ": "Ünsüz ",
        "Odd ": "Tek ",
        "Even ": "Çift ",
        "OR": "YA DA"
    }),
    runner: section({
        "Vowel": "Ünlü",
        "Consonant": "Ünsüz"
    }),
    summary: section({
        "Time taken longer to execute a rule switch over repeating a rule": "Kural değiştiğinde, aynı kuralın sürdüğü denemelere göre gereken ek süre",
        "Switch RT - Repeat RT": "Geçiş − tekrar",
        "Repeat Task RT": "TS (tekrar)",
        "Switch Task RT": "TS (geçiş)",
        "(Slower)": "(daha yavaş)"
    })
} satisfies TaskRuntimeCopyEntry
