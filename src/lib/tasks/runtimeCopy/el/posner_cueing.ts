import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Posner Cueing Task": "Δοκιμασία Posner με ένδειξη",
        "Keep your eyes on the center cross ": "Κράτα το βλέμμα σου στον σταυρό στο κέντρο ",
        "Two boxes will appear on the screen. Before the target appears, you will see a brief flash (a cue).": "Στην οθόνη εμφανίζονται δύο πλαίσια. Πριν εμφανιστεί ο στόχος, θα δεις μια σύντομη αναλαμπή (την ένδειξη).",
        "Sometimes the left or right box will flash.": "Άλλοτε φωτίζεται για λίγο το αριστερό ή το δεξί πλαίσιο.",
        "Sometimes both boxes will flash at the same time.": "Άλλοτε φωτίζονται για λίγο και τα δύο πλαίσια ταυτόχρονα.",
        "Shortly after, a triangle (the target) appears in one of the boxes, pointing up or down. Press the key for its direction; the box it appears in does not matter.": "Λίγο μετά εμφανίζεται σε ένα από τα πλαίσια ένα τρίγωνο (ο στόχος) που δείχνει προς τα επάνω ή προς τα κάτω. Πάτησε το πλήκτρο που αντιστοιχεί στην κατεύθυνσή του. Δεν έχει σημασία σε ποιο πλαίσιο εμφανίζεται.",
        "Shortly after, a triangle (the target) appears in one of the boxes, pointing up or down. Tap the button for its direction; the box it appears in does not matter.": "Λίγο μετά εμφανίζεται σε ένα από τα πλαίσια ένα τρίγωνο (ο στόχος) που δείχνει προς τα επάνω ή προς τα κάτω. Πάτησε το κουμπί που αντιστοιχεί στην κατεύθυνσή του. Δεν έχει σημασία σε ποιο πλαίσιο εμφανίζεται.",
        "▲ Up": "▲ Επάνω",
        "▼ Down": "▼ Κάτω",
        // 1.2 (v0.29.0): the central arrow's instructions; the rule names 3 out of 4 at 75 %,
        // "half" at 50 %, else the percentage
        "Keep your eyes on the center of the screen the whole time, also while the arrow is shown.": "Κράτα το βλέμμα σου στο κέντρο της οθόνης σε όλη τη διάρκεια της δοκιμασίας, ακόμη και όσο φαίνεται το βέλος.",
        "Two boxes will appear on the screen. Before the target appears, the cross in the center turns into an arrow that points to the left or the right box.": "Στην οθόνη εμφανίζονται δύο πλαίσια. Πριν εμφανιστεί ο στόχος, ο σταυρός στο κέντρο γίνεται βέλος που δείχνει το αριστερό ή το δεξί πλαίσιο.",
        "In 3 out of 4 trials, the arrow points to the box in which the triangle appears.": "Σε 3 στις 4 δοκιμές το βέλος δείχνει το πλαίσιο όπου θα εμφανιστεί το τρίγωνο.",
        "The arrow points to the box with the triangle in only half of the trials, so it does not help you predict the box.": "Το βέλος δείχνει το πλαίσιο με το τρίγωνο μόνο στις μισές δοκιμές. Επομένως δεν σε βοηθά να προβλέψεις σε ποιο πλαίσιο θα εμφανιστεί.",
        // fragments around the percentage ("In about " 85 " % of the trials, ..."), read as one sentence
        "In about ": "Περίπου στο ",
        " % of the trials, the arrow points to the box in which the triangle appears.": "% των δοκιμών το βέλος δείχνει το πλαίσιο όπου θα εμφανιστεί το τρίγωνο."
    }),
    summary: section({
        "Invalid - Valid": "Άκυρη − έγκυρη",
        "Valid RT": "ΧΑ έγκυρης",
        "Invalid RT": "ΧΑ άκυρης",
        "Neutral RT": "ΧΑ ουδέτερης"
    })
} satisfies TaskRuntimeCopyEntry
