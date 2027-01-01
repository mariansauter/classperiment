import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Signal Detection Task": "Sinyal algılama görevi",
        "You will see a square patch of visual static or noise, like an untuned television.": "Ekranda, ayarı bozuk bir televizyondaki gibi karıncalanan kare bir alan görünür. Bu görüntüye gürültü denir.",
        "On some trials, a very faint ": "Bazı denemelerde çok silik bir ",
        " will be hidden in the center of the noise. On other trials, it is just pure noise.": " gürültünün ortasında gizlidir. Diğer denemelerde yalnızca gürültü vardır.",
        "Your task is to detect whether the target signal was PRESENT or ABSENT.": "Her denemede karar verin: Hedef sinyal VAR mıydı, YOK muydu?",
        "Example: the target at high visibility.": "Örnek: hedefin çok net görünen hâli.",
        "← Noise Only": "← Yalnızca gürültü",
        "Signal Present →": "Sinyal var →"
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "A faint circle in the center → Signal, only noise → Noise.": "Ortada silik bir daire → Sinyal, yalnızca gürültü → Gürültü."
    }),
    summary: section(
        {
            "Sensitivity (d-prime)": "Duyarlılık (d′)",
            "Criterion (c)": "Karar ölçütü (c)"
        },
        {
            "Hit Rate: ": "İsabet oranı: ",
            "FA Rate: ": "Yanlış alarm oranı: "
        }
    )
} satisfies TaskRuntimeCopyEntry
