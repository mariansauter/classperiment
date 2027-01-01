import { section, type TaskRuntimeCopyEntry } from "../types"

// Since v0.23 the interface texts of endowmentHypotheticalMaterials.ts come
// from here (the English variant's texts are the keys); the introduction, the
// object, the roles, the price prompt and the answers to choose from, the
// role question and the awareness question stay material
export default {
    instructions: section({
        "An object and its price": "Bir eşya ve fiyatı"
    }),
    runner: section({
        "Drawing: an upright dark grey A5 notebook with a darker spine on the left and a light grey page edge on the right": "Çizim: A5 boyutunda, dik duran koyu gri bir defter; solda daha koyu bir sırt, sağda açık gri sayfa kenarı",
        "Amount in euros": "Tutar (euro)",
        "Or choose an alternative answer:": "Ya da başka bir yanıt seçin:",
        "Please enter 0 to 1000 € or choose the matching alternative answer.": "0 ile 1000 € arasında bir tutar girin ya da diğer yanıtlardan size uyanı seçin.",
        "Please enter a number with at most two decimal places and without a thousands separator.": "En çok iki ondalık basamaklı bir sayı girin ve binlik ayırıcı kullanmayın.",
        "After you press “Continue”, the answer can no longer be changed.": "“Devam et” düğmesine bastıktan sonra yanıt değiştirilemez.",
        "Your role": "Rolünüz",
        "Thank you. This run ends here; no price is recorded.": "Teşekkürler. Görev burada sona eriyor; fiyat kaydedilmiyor.",
        "The object and your role": "Eşya ve rolünüz",
        "A question about your role": "Rolünüzle ilgili bir soru",
        "Your price": "Fiyatınız",
        "One last question": "Son bir soru",
        "Continue": "Devam et",
        "Thank you. Your answers are saved.": "Teşekkürler. Yanıtlarınız kaydedildi."
    }),
    summary: section({
        "Drawing: an upright dark grey A5 notebook with a darker spine on the left and a light grey page edge on the right": "Çizim: A5 boyutunda, dik duran koyu gri bir defter; solda daha koyu bir sırt, sağda açık gri sayfa kenarı",
        "Endowment effect: hypothetical valuations": "Sahiplik etkisi: varsayımsal değer biçme",
        "“My amount is above 1000 €”": "“Belirlediğim tutar 1000 € üzerinde”",
        "“I would not give it up for any amount of money”": "“Onu hiçbir para karşılığında vermem”",
        "“I do not want to give an amount”": "“Tutar belirtmek istemiyorum”",
        "“I would not buy it” (a highest buying price of 0 €)": "“Onu satın almam” (en yüksek alış fiyatı: 0 €)",
        "Your imagined role": "Hayal ettiğiniz rol",
        "Selling role: the lowest price at which you would give up the notebook (WTA, willingness to accept)": "Satıcı rolü: defteri vermeyi kabul edeceğiniz en düşük fiyat (kabul etme istekliliği, WTA)",
        "Buying role: the highest price you would pay for the notebook (WTP, willingness to pay)": "Alıcı rolü: defter için ödeyeceğiniz en yüksek fiyat (ödeme istekliliği, WTP)",
        "Was it clear to you that the situation was only imagined?": "Durumun yalnızca hayali olduğu sizin için açık mıydı?",
        "not asked": "sorulmadı",
        "This run follows an earlier run on this device. It is counted apart and is not part of the class results.": "Bu görev bu cihazda daha önce de yapıldı. Bu katılım ayrı sayılır ve sınıf sonucuna dâhil edilmez.",
        "The object": "Eşya",
        "You answered in the imagined selling role: ": "Hayal ettiğiniz satıcı rolünde verdiğiniz yanıt: ",
        "You answered in the imagined buying role: ": "Hayal ettiğiniz alıcı rolünde verdiğiniz yanıt: ",
        ". Neither your personal endowment effect nor a measure of your loss aversion can be determined from this.": ". Bu yanıttan ne kişisel sahiplik etkiniz ne de kayıptan kaçınmanızın bir ölçüsü çıkarılabilir.",
        "Your imagined role was the selling role. The role question was answered differently twice, so this run contains no price. Neither your personal endowment effect nor a measure of your loss aversion can be determined from this.": "Hayal ettiğiniz rol satıcı rolüydü. Rol sorusuna iki kez rolünüze uymayan bir yanıt verildiği için bu görevde fiyat kaydedilmedi. Buradan ne kişisel sahiplik etkiniz ne de kayıptan kaçınmanızın bir ölçüsü çıkarılabilir.",
        "Your imagined role was the buying role. The role question was answered differently twice, so this run contains no price. Neither your personal endowment effect nor a measure of your loss aversion can be determined from this.": "Hayal ettiğiniz rol alıcı rolüydü. Rol sorusuna iki kez rolünüze uymayan bir yanıt verildiği için bu görevde fiyat kaydedilmedi. Buradan ne kişisel sahiplik etkiniz ne de kayıptan kaçınmanızın bir ölçüsü çıkarılabilir."
    })
} satisfies TaskRuntimeCopyEntry
