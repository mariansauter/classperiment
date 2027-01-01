import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Dot Reaction Task": "Noktaya tepki görevi",
        "Keep your eyes on the cross in the center of the screen.": "Gözlerinizi ekranın ortasındaki artı işaretinden ayırmayın.",
        "After a short wait of varying length a dot flashes up on the left or on the right, or two dots flash up at once, one on each side.": "Süresi değişen kısa bir beklemeden sonra solda ya da sağda bir nokta kısa süre parlar. Bazen de iki tarafta aynı anda birer nokta parlar.",
        "Tap a side button as quickly as you can as soon as you see a dot, no matter where it is or how many there are.": "Bir nokta görür görmez yan düğmelerden birine olabildiğince hızlı dokunun. Noktanın nerede olduğu ve kaç nokta göründüğü fark etmez.",
        "Press the key as quickly as you can as soon as you see a dot, no matter where it is or how many there are.": "Bir nokta görür görmez tuşa olabildiğince hızlı basın. Noktanın nerede olduğu ve kaç nokta göründüğü fark etmez.",
        "Use your dominant hand: always the same thumb on the same side button.": "Baskın elinizi kullanın: hep aynı başparmak, hep aynı yan düğme.",
        "Use your dominant hand, always with the same finger.": "Baskın elinizi ve hep aynı parmağınızı kullanın.",
        "Sometimes no dot appears. Then do not respond.": "Bazen hiç nokta görünmez. O zaman yanıt vermeyin.",
        "Response Key": "Yanıt tuşu",
        "[J] or space bar": "[J] ya da boşluk tuşu",
        "Tap one side button": "Bir yan düğmeye dokunun"
    }),
    runner: section({
        "Please press only when one or two dots appear.": "Yalnızca bir ya da iki nokta göründüğünde basın.",
        "Respond as soon as a dot appears": "Bir nokta görünür görünmez yanıt verin"
    }),
    summary: section({
        "Redundancy Gain": "Artıklık kazancı",
        "One dot minus two dots": "Bir nokta − iki nokta",
        "One Dot": "Bir nokta",
        "Two Dots": "İki nokta",
        "Both sides at once": "İki tarafta aynı anda",
        "Left:": "Sol:",
        "Right:": "Sağ:",
        "mean": "ortalama",
        "Too many responses without a dot or too many missed dots for a reliable result": "Nokta yokken verilen yanıtlar ya da kaçırılan noktalar, güvenilir bir sonuç için çok fazla"
    }, {
        "Missed: ": "Kaçırılan: ",
        "False alarms: ": "Yanlış alarm: ",
        "Too early: ": "Çok erken: "
    })
} satisfies TaskRuntimeCopyEntry
