import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Four short judgement questions": "أربعة أسئلة قصيرة للحكم",
        "You read four invented short cases. In two cases you compare statements; in two cases you give a probability in percent. Please use only the information of the respective text and answer on your own.": "اقرأ أربع حالات قصيرة متخيلة. في حالتين، قارن بين عبارات. وفي حالتين، حدد احتمالًا بالنسبة المئوية. اعتمد فقط على المعلومات الواردة في نص الحالة، وأجب بمفردك.",
        "Statements are meant literally: additional attributes remain open when a statement does not mention them. There is no time limit. You may skip any case. The explanation follows after the shared reveal.": "تُؤخذ العبارات بمعناها الحرفي: إذا لم تذكر العبارة صفة إضافية، فقد تنطبق هذه الصفة وقد لا تنطبق. لا يوجد حد زمني. يمكنك تخطي أي حالة. سيأتي الشرح في المحاضرة.",
        "How to respond": "طريقة الإجابة",
        "Choose a statement or type a percentage": "اختر عبارة أو اكتب نسبة مئوية",
        "Total cases: 4": "مجموع الحالات: 4"
    }),
    runner: section({
        "Case 1 of 2": "الحالة 1 من 2",
        "Which statement is more probable?": "أي عبارة أكثر احتمالًا؟",
        "Statement 1": "العبارة 1",
        "Statement 2": "العبارة 2",
        "Both equally probable": "لهما الاحتمال نفسه",
        "Then two probability questions": "ثم سؤالان عن الاحتمال",
        "Continue": "متابعة",
        "Confirm answer": "تأكيد الإجابة",
        "Confirm probability": "تأكيد الاحتمال",
        "Skip this case": "تخطي هذه الحالة",
        "Your answers are saved.": "حُفظت إجاباتك.",
        // material interface texts (v0.23): the German variant derives them from these keys
        "Two probability questions follow now.": "يأتي الآن سؤالان عن الاحتمال.",
        "Please enter a whole number from 0 to 100, or skip the case.": "أدخل عددًا صحيحًا من 0 إلى 100، أو اضغط على «تخطي هذه الحالة»."
    }, {
        "Part 1 · Compare statements · Case ": "الجزء 1 · مقارنة العبارات · الحالة ",
        "Part 2 · Estimate probabilities · Case ": "الجزء 2 · تقدير الاحتمالات · الحالة ",
        " of 2": " من 2"
    }),
    summary: section({
        "Representativeness: conjunction and base rates": "التمثيلية: الاقتران والمعدلات الأساسية",
        "Part 1: comparing statements": "الجزء 1: مقارنة العبارات",
        "Part 2: estimating probabilities": "الجزء 2: تقدير الاحتمالات",
        "Your answer: ": "إجابتك: ",
        "skipped / not answered": "تُخطيت الحالة / دون إجابة",
        "Your probability": "الاحتمال الذي حددته",
        "Share given": "النسبة المعطاة",
        "Deviation": "الانحراف",
        "matches the share given": "يساوي النسبة المعطاة",
        "pts": "نقطة مئوية"
    })
} satisfies TaskRuntimeCopyEntry
