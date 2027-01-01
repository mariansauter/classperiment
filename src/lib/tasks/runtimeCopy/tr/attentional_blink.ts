import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Attentional Blink": "Dikkat kırpması",
        "You will see a rapid stream of letters appearing one by one in the center of the screen.": "Ekranın ortasında harfler hızla art arda görünür.",
        "Hidden inside this stream of letters are ": "Bu harflerin arasında şunlar gizlidir: ",
        "TWO NUMBERS (digits from 2-9)": "İKİ RAKAM (2–9 arası)",
        "Your task is to identify and remember these two numbers.": "Bu iki rakamı tanıyın ve aklınızda tutun.",
        "After the stream finishes, you will be asked to enter the two numbers you saw using your keyboard or the on-screen touch keypad.": "Harfler bittikten sonra gördüğünüz iki rakamı klavyeyle ya da ekrandaki rakam düğmeleriyle girersiniz.",
        "After the stream finishes, you will be asked to enter the two numbers you saw by tapping the on-screen keypad.": "Harfler bittikten sonra gördüğünüz iki rakamı ekrandaki rakam düğmelerine dokunarak girersiniz.",
        "Example": "Örnek",
        "You would type the numbers ": "Bu denemenin sonunda ",
        "You would enter the numbers ": "Bu denemenin sonunda ",
        " and ": " ve ",
        " at the end of the trial.": " rakamlarını girersiniz."
    }),
    runner: section({
        "What was the FIRST number?": "BİRİNCİ rakam hangisiydi?",
        "What was the SECOND number?": "İKİNCİ rakam hangisiydi?",
        "Tap a digit or use the number keys 2-9.": "Bir rakama dokunun ya da 2–9 rakam tuşlarını kullanın.",
        "First response: ": "İlk yanıt: "
    }),
    summary: section({
        "Blink Magnitude": "Kırpma büyüklüğü",
        "Magnitude of Attentional Blink": "Dikkat kırpmasının büyüklüğü",
        "T1 Detection": "T1 doğruluğu",
        "Lag 8 ACC - Lag 2 ACC": "Doğruluk: Lag 8 − Lag 2"
    })
} satisfies TaskRuntimeCopyEntry
