import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Digit Memory Span": "Sayı uzamı",
        // two sequences per length (2.0)
        "You will see short digit sequences, one digit at a time. Remember the digits and their order.": "Kısa rakam dizileri görünür. Rakamlar tek tek gösterilir. Rakamları ve sıralarını aklınızda tutun.",
        "When the response field appears, enter the entire sequence using the on-screen buttons. Tap Delete last digit to correct a mistake. Tap Submit when you are ready.": "Yanıt alanı görününce dizinin tamamını ekrandaki düğmelerle girin. Bir hatayı düzeltmek için “Son rakamı sil” düğmesine dokunun. Hazır olduğunuzda “Gönder” düğmesine dokunun.",
        "When the response field appears, enter the entire sequence using your keyboard or the on-screen buttons. Use Delete last digit or Backspace to correct a mistake. Press Submit or Enter when you are ready.": "Yanıt alanı görününce dizinin tamamını klavyeyle ya da ekrandaki düğmelerle girin. Bir hatayı düzeltmek için “Son rakamı sil” düğmesini ya da Backspace tuşunu kullanın. Hazır olduğunuzda “Gönder” düğmesine ya da Enter tuşuna basın.",
        "When time runs out, the sequence entered so far will be scored automatically. Please do not take notes. You will receive two different sequences at each length.": "Süre dolduğunda o ana kadar girdiğiniz dizi yanıtınız sayılır. Not almayın. Her uzunlukta iki farklı dizi gelir.",
        "In one direction you enter the digits in the same order, in the other in reverse order. Each direction starts with a short practice sequence.": "Rakamları bir bölümde aynı sırayla, diğer bölümde ters sırayla girersiniz. Her bölüm kısa bir alıştırma dizisiyle başlar.",
        "You enter the digits in the same order. A short practice sequence comes first.": "Rakamları aynı sırayla girersiniz. Önce kısa bir alıştırma dizisi gelir.",
        "You enter the digits in reverse order. A short practice sequence comes first.": "Rakamları ters sırayla girersiniz. Önce kısa bir alıştırma dizisi gelir.",
        // one sequence per length (1.0), as before v0.13.1
        "You will see short digit sequences one digit at a time.": "Kısa rakam dizileri görünür. Rakamlar tek tek gösterilir.",
        "Some trials ask you to repeat them ": "Dizileri tekrarlayın: bazı denemelerde ",
        "forward": "aynı sırayla",
        "; others ask you to repeat them ": ", bazı denemelerde ",
        "backward": "ters sırayla",
        "After each sequence, enter the digits using the on-screen keypad or your number keys, then tap ": "Her diziden sonra rakamları ekrandaki düğmelerle ya da klavyedeki rakam tuşlarıyla girin. Bitirdiğinizde basacağınız düğme: ",
        "After each sequence, enter the digits by tapping the on-screen keypad, then tap ": "Her diziden sonra rakamları ekrandaki düğmelere dokunarak girin. Bitirdiğinizde dokunacağınız düğme: ",
        " or press ": " ya da klavyede ",
        "Enter": "Enter",
        // matches the runner's Submit button label so the instructions
        // name the button the student will actually see
        "Submit": "Gönder"
    }, {
        "Total sequences: up to ": "Toplam dizi: en fazla "
    }),
    runner: section({
        "Enter the digits in the same order. Example: 4–1–8 becomes 4–1–8.": "Rakamları aynı sırayla girin. Örnek: 4–1–8 için yanıt 4–1–8.",
        "Enter the digits in reverse order. Example: 6–2 becomes 2–6.": "Rakamları ters sırayla girin. Örnek: 6–2 için yanıt 2–6.",
        "First a practice sequence. It is not scored.": "Önce bir alıştırma dizisi gelir. Bu dizi sonuca dâhil edilmez.",
        "Start practice": "Alıştırmayı başlat",
        "Practice complete.": "Alıştırma tamamlandı.",
        "Start this direction": "Bu bölümü başlat",
        "Recall forward": "Aynı sırayla tekrarlayın",
        "Recall backward": "Ters sırayla tekrarlayın",
        "Same order as shown.": "Gösterilen sırayla.",
        "Reverse order: the last digit first.": "Ters sırayla: önce son rakam.",
        "Enter the entire sequence": "Dizinin tamamını girin",
        "Delete last digit": "Son rakamı sil",
        "I do not remember": "Hatırlamıyorum",
        "Enter a sequence or choose I do not remember.": "Bir dizi girin ya da “Hatırlamıyorum” düğmesine basın.",
        "Sequence complete – submit now or correct it.": "Dizi tamam. Şimdi gönderin ya da düzeltin.",
        "Time is up; response recorded.": "Süre doldu, yanıtınız kaydedildi.",
        "Paused.": "Duraklatıldı.",
        "The sequence was interrupted. A new sequence of the same length follows.": "Dizi yarıda kesildi. Aynı uzunlukta yeni bir dizi gelir.",
        "The sequence was interrupted again. This direction ends here.": "Dizi yeniden yarıda kesildi. Bu bölüm burada sona erer."
    }),
    summary: section({
        "Correct Sequences": "Doğru diziler",
        "Timeouts and Replacements": "Süre aşımı ve yenilenen diziler",
        "Correct by Length": "Uzunluğa göre doğru",
        "no sequence correct": "doğru dizi yok",
        "longest length mastered": "en uzun dizi doğru",
        "not administered": "yapılmadı",
        "incomplete: provisional": "eksik: geçici değer",
        "below ": "< ",
        "at least ": "en az ",
        "Forward: ": "Düz sıra: ",
        "Backward: ": "Ters sıra: ",
        "Time ran out: ": "Süre aşımı: ",
        "Replaced sequences: ": "Yenilenen diziler: "
    }, {
        " of ": " / "
    })
} satisfies TaskRuntimeCopyEntry
