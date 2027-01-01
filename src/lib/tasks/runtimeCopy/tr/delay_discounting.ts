import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Delay Discounting": "Gecikme indirimi",
        "Imagine you could choose between €500 now and €1,000 after a waiting time. Both payments are certain in this thought experiment, and there are no fees. The amounts will not actually be paid out.": "Şimdi 500 € ile bir bekleme süresinden sonra 1.000 € arasında seçim yapabildiğinizi düşünün. Bu düşünce deneyinde iki ödeme de kesindir ve hiçbir ücret alınmaz. Tutarlar gerçekte ödenmez.",
        "Choose the option you would prefer, five times in a row. The waiting time changes with your answers. There are no right or wrong answers.": "Art arda beş kez, tercih edeceğiniz seçeneği seçin. Bekleme süresi yanıtlarınıza göre değişir. Doğru ya da yanlış yanıt yoktur.",
        "How to respond": "Nasıl yanıt verilir?",
        "Choose a card, then confirm": "Bir kart seçin, sonra onaylayın",
        "Total decisions: 5": "Toplam karar: 5"
    }),
    runner: section({
        "Before you start: will the amounts actually be paid out?": "Başlamadan önce: Bu tutarlar gerçekten ödenecek mi?",
        "Yes": "Evet",
        "No": "Hayır",
        "No. The amounts are hypothetical: nothing will be paid out. Decide as if the payments were real.": "Hayır. Tutarlar varsayımsaldır, hiçbir ödeme yapılmaz. Ödemeler gerçekmiş gibi karar verin.",
        "What would you prefer?": "Hangisini tercih edersiniz?",
        "€500 now": "Şimdi 500 €",
        "€1,000 in": "1.000 €, bekleme süresi:",
        "Confirm choice": "Seçimi onayla",
        "Your five decisions are complete.": "Beş kararınız tamamlandı.",
        "€500 now or €1,000 later?": "Şimdi 500 € mu, sonra 1.000 € mu?",
        // the delay words are their own text nodes (DelayWords); on the
        // cards they follow "in", so the plurals take the dative
        "hour": "saat", "hours": "saat",
        "day": "gün", "days": "gün",
        "week": "hafta", "weeks": "hafta",
        "month": "ay", "months": "ay",
        "year": "yıl", "years": "yıl"
    }, {
        "Decision ": "Karar ",
        " of 5": " / 5"
    }),
    summary: section({
        "Equivalence delay": "Eşdeğerlik gecikmesi",
        "€1,000 later is worth about as much as €500 now": "Bu gecikmeyle 1.000 €, şimdiki 500 € ile yaklaşık aynı değerdedir",
        "Lower limit of the scale": "Ölçeğin alt sınırı",
        "Upper limit of the scale": "Ölçeğin üst sınırı",
        "Later chosen": "Sonraki ödemeyi seçme",
        "of 5": "/ 5",
        "decisions for €1,000 later": "kararda sonraki 1.000 € seçildi",
        "Discount Rate": "İndirim oranı",
        "/day": "/gün",
        "k per day, hyperbolic model V = A / (1 + kD)": "günlük k, hiperbolik model V = A / (1 + kD)",
        "hour": "saat", "hours": "saat",
        "day": "gün", "days": "gün",
        "week": "hafta", "weeks": "hafta",
        "month": "ay", "months": "ay",
        "year": "yıl", "years": "yıl"
    })
} satisfies TaskRuntimeCopyEntry
