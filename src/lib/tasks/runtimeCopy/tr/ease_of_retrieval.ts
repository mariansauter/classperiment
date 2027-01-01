import { section, type TaskRuntimeCopyEntry } from "../types"

// Ease of retrieval (v0.17.4): the chrome of "Remembering and judging"
// (the specification's buttons and steps); the task's texts (the two
// recall instructions, the privacy sentence, both questions and their
// labels) come from easeOfRetrievalMaterials.ts in the device's language
export default {
    instructions: section({
        "Remembering and judging": "Hatırlama ve değerlendirme",
        // the specification's common introduction, verbatim (lower-case du)
        "First you recall a few everyday situations, then you answer two short questions. Write only brief keywords, and no names or confidential details. Your notes are not shown to the class.": "Önce günlük yaşamdan birkaç durumu hatırlayın, sonra iki kısa soruyu yanıtlayın. Yalnızca kısa anahtar kelimeler yazın; isim ya da gizli kalması gereken ayrıntılar yazmayın. Notlarınız sınıfa gösterilmez.",
        "Afterwards, answer according to your impression at this moment. ": "Ardından şu anki izleniminize göre yanıt verin. ",
        // in a session; on /try the explanation and the own result follow the task at once
        "The explanation and the results appear once they are released to the whole class.": "Açıklama ve sonuçlar, derste gösterildikten sonra burada görünür.",
        "The explanation and your result appear right after the task.": "Açıklama ve sonucunuz görevden hemen sonra görünür."
    }),
    runner: section({
        // the step line: Erinnern → Einschätzen → Abschluss
        "Progress": "İlerleme",
        "Remember": "Hatırlama",
        "Judge": "Değerlendirme",
        "Finish": "Bitiş",
        // the specification's buttons (a no-break space before the dash:
        // on a phone the second line never starts with it)
        "Start the recall phase": "Hatırlama bölümünü başlat",
        "Continue to judging": "Değerlendirmeye geç",
        "I can't think of anything else right now – continue": "Şu anda aklıma başka bir şey gelmiyor, devam et",
        "Save answer": "Yanıtı kaydet",
        "Skip question": "Soruyu atla",
        // the countdown, its announcements and the line after the deadline
        "Seconds left": "Kalan saniye",
        "seconds left": "saniye kaldı",
        "Time is up.": "Süre doldu.",
        // the fields' accessible names and the disabled button's hint
        "Situation": "Durum",
        "Available once every field holds at least three characters, or when the time is up.": "Her alanda en az üç karakter olduğunda ya da süre dolduğunda etkinleşir.",
        "Choose a value first, then save it.": "Önce bir değer seçin, sonra kaydedin.",
        "Your answers are saved.": "Yanıtlarınız kaydedildi.",
        // material interface texts (v0.23): the German variant derives them from these keys
        "Your keywords are for you alone. What is kept for the analysis is the number of keywords, the time you needed and your answers on the two scales.": "Anahtar kelimeleriniz yalnızca sizin içindir. Analiz için anahtar kelimelerin sayısı, kullandığınız süre ve iki ölçekteki yanıtlarınız saklanır."
    }),
    summary: section({
        "Availability heuristic: ease of retrieval": "Bulunabilirlik kestirme yolu: hatırlama kolaylığı",
        "Situations requested": "İstenen durum sayısı",
        "Keywords entered": "Yazılan anahtar kelime",
        "fields with at least 3 characters": "en az 3 karakter içeren alanlar",
        "Your self-rating": "Öz değerlendirmeniz",
        "Ease of recall": "Hatırlama kolaylığı",
        "Skipped": "Atlandı",
        // the specification's sentence (lower-case du)
        "This is your judgement in this run. The task is not a personality test.": "Bu, sizin bu görevdeki değerlendirmenizdir. Görev bir kişilik testi değildir.",
        "This device had already started the recall in this session. Such a run is counted apart and is not part of the class results.": "Hatırlama bölümü bu oturumda bu cihazda daha önce de başlatıldı. Böyle bir katılım ayrı sayılır ve sınıf sonucuna dâhil edilmez."
    })
} satisfies TaskRuntimeCopyEntry
