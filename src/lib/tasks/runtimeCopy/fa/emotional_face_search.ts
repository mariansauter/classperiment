import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the block intro "Suche in
// diesem Block dieses Gesicht.", the instruction, "Keine Antwort
// erfasst", the rating question with its anchors, "Überspringen", the
// accuracy empty text) in its du-form; the screens follow the visual
// masking task (pause texts), the rest drafted for review.
export default {
    instructions: section({
        "Is the Face There?": "چهره هست؟",
        "You search for a given face among other faces and decide whether it is there.": "یک چهره مشخص را بین چهره‌های دیگر جست‌وجو کنید و بگویید که هست یا نیست.",
        "Before each block you see the face you are looking for. Then several faces appear on a light field. Decide as quickly and accurately as possible whether the face is among them: “Present” or “Absent”. Answer with the two answer fields below the field or with the keys F and J; tapping or clicking a face does nothing. Which side means “Present” is shown before the practice.": "پیش از هر بلوک، چهره‌ای که باید پیدا کنید نمایش داده می‌شود. بعد چند چهره در یک کادر روشن ظاهر می‌شوند. هرچه سریع‌تر و دقیق‌تر مشخص کنید که آن چهره بین آنها «هست» یا «نیست». با دو دکمه پاسخ زیر کادر یا با کلیدهای F و J پاسخ دهید. لمس کردن یا کلیک کردن روی خود چهره‌ها اثری ندارد. پیش از تمرین می‌بینید که کدام طرف یعنی «هست».",
        "First you practise 8 times with the solution shown. Then 4 blocks of 16 trials follow, with a break between the blocks. At the end you can give your impression of two faces. In a classroom session, the explanation and results appear after the instructor releases them.": "اول 8 کوشش تمرینی انجام می‌دهید و پاسخ درست را می‌بینید. بعد 4 بلوک می‌آید، هر کدام با 16 کوشش، و بین بلوک‌ها استراحت هست. در پایان می‌توانید برداشت خود را از دو چهره بگویید. در جلسه کلاسی، توضیح و نتایج وقتی در کلاس نمایش داده شد، اینجا هم ظاهر می‌شود.",
        "For this task you need to see and tell apart the face symbols. You can skip the task.": "برای این تکلیف باید بتوانید چهره‌های ساده را ببینید و از هم تشخیص دهید. می‌توانید از این تکلیف صرف‌نظر کنید.",
        "8 practice trials, then 64 trials in 4 blocks": "8 کوشش تمرینی، بعد 64 کوشش در 4 بلوک"
    }),
    runner: section({
        // the example on the instructions page
        "An example field with four faces": "کادر نمونه با چهار چهره",
        // the answer fields and the mapping (the specification's words)
        "Present": "هست",
        "Absent": "نیست",
        ": F (left field)": ": F (دکمه چپ)",
        ": J (right field)": ": J (دکمه راست)",
        ": left field": ": دکمه چپ",
        ": right field": ": دکمه راست",
        // the block intro and the instruction, verbatim
        "Search for this face in this block.": "در این بلوک این چهره را پیدا کنید.",
        "Decide as quickly and accurately as possible whether this face appears among the other faces. Choose “Present” or “Absent”. It can appear at most once.": "هرچه سریع‌تر و دقیق‌تر مشخص کنید که این چهره بین چهره‌های دیگر «هست» یا «نیست». در هر کوشش، این چهره حداکثر یک بار بین چهره‌ها می‌آید.",
        // the start screen
        "Place your device on a steady surface and keep this page in front during the task.": "دستگاه را روی سطحی ثابت بگذارید و این صفحه را در تمام تکلیف در پیش‌زمینه نگه دارید.",
        "For this task you need to see and tell apart the face symbols. You can skip the task.": "برای این تکلیف باید بتوانید چهره‌های ساده را ببینید و از هم تشخیص دهید. می‌توانید از این تکلیف صرف‌نظر کنید.",
        "Start the practice": "شروع تمرین",
        "Skip task": "صرف‌نظر کردن از تکلیف",
        // the intros of the practice halves and the blocks
        "Practice: 4 trials with this face, then 4 with another one. You see the solution after each trial.": "تمرین: 4 کوشش با این چهره، بعد 4 کوشش با یک چهره دیگر. بعد از هر کوشش پاسخ درست را می‌بینید.",
        "Practice: now 4 trials with another face.": "تمرین: حالا 4 کوشش با یک چهره دیگر.",
        "Continue the practice": "ادامه تمرین",
        "The practice is over. Now the main part follows. There is no feedback any more.": "تمرین تمام شد. حالا بخش اصلی شروع می‌شود. از اینجا به بعد بازخوردی نمایش داده نمی‌شود.",
        "Block ": "بلوک ",
        " of 4 done. Take a break for as long as you like.": " از 4 تمام شد. هر قدر می‌خواهید استراحت کنید.",
        "Start block ": "شروع بلوک ",
        " of 4": " از 4",
        "Get ready …": "آماده شوید…",
        // the practice solution and the timeout note
        "Correct": "درست",
        "Not correct": "نادرست",
        "No answer recorded": "پاسخی ثبت نشد",
        "The face was there.": "چهره بین آنها بود.",
        "The face was not there.": "چهره بین آنها نبود.",
        // the pause texts (the platform's, and one for a field out of view)
        "The task paused because the window size, the zoom or the orientation changed during a trial. This trial is not counted. Keep the device still and continue when you are ready.": "تکلیف متوقف شد، چون در یک کوشش اندازه پنجره، بزرگ‌نمایی یا جهت دستگاه تغییر کرد. این کوشش به حساب نمی‌آید. دستگاه را ثابت نگه دارید و هر وقت آماده بودید، ادامه دهید.",
        "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.": "تکلیف متوقف شد، چون اندازه پنجره، بزرگ‌نمایی یا جهت دستگاه تغییر کرد. دستگاه را ثابت نگه دارید و هر وقت آماده بودید، ادامه دهید.",
        "The task paused because the search field and the two answer fields were not completely visible. Continue when you are ready.": "تکلیف متوقف شد، چون کادر جست‌وجو و دو دکمه پاسخ کامل دیده نمی‌شدند. هر وقت آماده بودید، ادامه دهید.",
        "The task paused because the page was in the background. This trial is not counted. Continue when you are ready.": "تکلیف متوقف شد، چون صفحه در پس‌زمینه بود. این کوشش به حساب نمی‌آید. هر وقت آماده بودید، ادامه دهید.",
        "The task paused because the page was in the background. Continue when you are ready.": "تکلیف متوقف شد، چون صفحه در پس‌زمینه بود. هر وقت آماده بودید، ادامه دهید.",
        "Continue": "ادامه",
        // the optional ratings (the specification's question, anchors and skip)
        "Finally, two optional questions about the two faces you searched for.": "در پایان، دو پرسش اختیاری درباره دو چهره‌ای که جست‌وجو کردید.",
        "Question ": "پرسش ",
        " of 2": " از 2",
        "How does this face seem to you?": "این چهره به نظر شما چگونه است؟",
        "very unfriendly": "خیلی غیردوستانه",
        "very friendly": "خیلی دوستانه",
        "Save": "ذخیره",
        "Skip": "صرف‌نظر",
        "Done. Thank you.": "تمام شد. متشکریم."
    }),
    summary: section({
        "Emotional visual search: schematic faces": "جست‌وجوی دیداری هیجانی: چهره‌های ساده",
        "You skipped the task.": "از این تکلیف صرف‌نظر کردید.",
        "Your participation is counted.": "شرکت شما شمرده می‌شود.",
        "Your search difference friendly − angry: at 4 faces": "تفاوت زمان جست‌وجوی شما (دوستانه − خشمگین): با 4 چهره",
        ", at 8 faces": "، با 8 چهره",
        ". Positive values mean that you found the angry-looking face faster in this run. The values describe this run only.": ". مقدار مثبت یعنی در این اجرا چهره خشمگین را سریع‌تر پیدا کردید. این مقدارها فقط همین اجرا را توصیف می‌کند.",
        // the specification's RT empty text
        "No complete search comparison yet. For each target type and set size, at least 5 correct, valid answers with the target present are needed.": "مقایسه هنوز کامل نیست. برای هر نوع هدف و هر تعداد چهره، دست‌کم 5 پاسخ درست و معتبر در کوشش‌های «هدف هست» لازم است.",
        "The task was ended early.": "تکلیف زودتر پایان یافت.",
        "Your median response times with the face present (correct, valid answers only):": "میانه زمان واکنش شما در کوشش‌های «هدف هست» (فقط پاسخ‌های درست و معتبر):",
        "Searched face": "چهره هدف",
        "4 faces": "4 چهره",
        "8 faces": "8 چهره",
        "friendly-looking": "دوستانه",
        "angry-looking": "خشمگین",
        "Your correct answers per cell, with the face present and without it (a missing answer within 3 seconds counts as not correct; premature answers and technically invalid trials are not counted):": "پاسخ‌های درست شما در هر خانه، در کوشش‌های «هدف هست» و «هدف نیست» (اگر در 3 ثانیه پاسخی داده نشود، نادرست به حساب می‌آید. پاسخ‌های خیلی زود و کوشش‌های کنارگذاشته به دلیل فنی به حساب نمی‌آید):",
        "Trials": "کوشش‌ها",
        "Present · 4 faces": "هست · 4 چهره",
        "Present · 8 faces": "هست · 8 چهره",
        "Absent · 4 faces": "نیست · 4 چهره",
        "Absent · 8 faces": "نیست · 8 چهره",
        // the specification's accuracy empty text
        "There are still too few valid trials for this cell.": "تعداد کوشش‌های معتبر این خانه هنوز کافی نیست.",
        "This device had already started the task in this session; this run is kept apart.": "این تکلیف پیش‌تر در همین جلسه روی این دستگاه شروع شده است. این اجرا جداگانه شمرده می‌شود.",
        "Of the ": "از ",
        " main trials: ": " کوشش اصلی: ",
        " without an answer within 3 s, ": " کوشش بدون پاسخ در 3 ثانیه، ",
        " technically invalid, ": " کوشش کنارگذاشته به دلیل فنی، ",
        " premature (under 150 ms).": " پاسخ خیلی زود (کمتر از 150 میلی‌ثانیه).",
        // the projector's panel "The three faces" (rendered with this section)
        "“friendly-looking”": "«دوستانه»",
        "“angry-looking”": "«خشمگین»",
        "neutral (the other faces)": "خنثی (چهره‌های دیگر)",
        "Corners of the mouth up": "گوشه‌های دهان رو به بالا",
        "Corners of the mouth down": "گوشه‌های دهان رو به پایین",
        "Mouth straight": "دهان صاف",
        "Brows higher at the inside": "سر داخلی ابروها بالاتر",
        "Brows lower at the inside": "سر داخلی ابروها پایین‌تر",
        "Brows horizontal": "ابروها افقی",
        "Working labels of our own drawings: outline, eyes, nose and line width are the same; the two searched faces differ from the others in the curvature of the mouth and the direction of the brows. The drawings are not normed. In the search each face was 40 CSS pixels wide.": "این نام‌ها را فقط برای اشاره به نقاشی‌های خودمان به کار می‌بریم. دور صورت، چشم‌ها، بینی و ضخامت خط‌ها یکسان است. دو چهره هدف در خمیدگی دهان و جهت ابروها با چهره‌های دیگر فرق دارند. این نقاشی‌ها هنجاریابی نشده است. در جست‌وجو، پهنای هر چهره 40 پیکسل CSS بود."
    })
} satisfies TaskRuntimeCopyEntry
