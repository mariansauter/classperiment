import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (title, introduction, start
// button, "Betrachtungsphase", question, anchors, buttons, progress line,
// personal failure note) in its lower-case du-form; the room sentence
// comes from the page's shared notice (pages.task.space).
export default {
    instructions: section({
        "Looking at shapes": "Guardare forme",
        "First you will see a short sequence of abstract shapes. Look at the shapes attentively; you do not need to click anything or memorise anything. Afterwards you will rate some shapes based on your personal impression. There are no right or wrong ratings. The explanation and the class results appear after the shared reveal.": "Prima vedrai una breve sequenza di forme astratte. Guardale con attenzione: non devi toccare niente né memorizzare niente. Poi valuterai alcune forme in base alla tua impressione personale. Non ci sono valutazioni giuste o sbagliate. La spiegazione e i risultati del gruppo compaiono quando vengono mostrati a tutti.",
        "About one minute of looking, then 12 ratings": "Circa un minuto di osservazione, poi 12 valutazioni"
    }),
    runner: section({
        "Abstract shape": "Forma astratta",
        "The viewing phase takes about one minute. Keep this page in front during it; you do not need to click anything.": "La fase di osservazione dura circa un minuto. Nel frattempo tieni questa pagina in primo piano; non devi toccare niente.",
        "Start looking at the shapes": "Inizia a guardare le forme",
        "Viewing phase": "Fase di osservazione",
        "The viewing phase was interrupted because a shape was not shown for the planned time.": "La fase di osservazione si è interrotta perché una forma non è stata mostrata per il tempo previsto.",
        "The viewing phase was interrupted because the page was in the background or another window was in front.": "La fase di osservazione si è interrotta perché la pagina era in secondo piano o un’altra finestra era in primo piano.",
        "The viewing phase was interrupted because the window size, the zoom or the orientation changed.": "La fase di osservazione si è interrotta perché sono cambiati la dimensione della finestra, lo zoom o l’orientamento.",
        "You can finish the task, but this run is not part of the class comparison. The viewing phase continues with the next shapes. Continue when you are ready.": "Puoi finire il compito, ma questa partecipazione non entra nel confronto del gruppo. La fase di osservazione prosegue con le forme successive. Continua quando vuoi.",
        "You can finish the task, but this run is not part of the class comparison. The viewing phase is over; the ratings follow. Continue when you are ready.": "Puoi finire il compito, ma questa partecipazione non entra nel confronto del gruppo. La fase di osservazione è finita; ora seguono le valutazioni. Continua quando vuoi.",
        "Continue": "Continua",
        "The viewing phase is over.": "La fase di osservazione è finita.",
        "Now you will rate shapes based on your personal impression: 1 means you do not like the shape at all, 4 means medium, 7 means you like it very much. There are no right or wrong ratings.": "Ora valuti le forme in base alla tua impressione personale: 1 significa che la forma non ti piace per niente, 4 un giudizio intermedio, 7 che ti piace moltissimo. Non ci sono valutazioni giuste o sbagliate.",
        "An example, not part of the task: if you liked this triangle very much, you would choose 7; not at all, 1; somewhere in between, a value in the middle.": "Un esempio che non fa parte del compito: se questo triangolo ti piacesse moltissimo, sceglieresti 7; se non ti piacesse per niente, 1; se ti piacesse così così, un valore intermedio.",
        "You can change a value until you save it. Saved ratings cannot be changed.": "Puoi cambiare il valore finché non lo salvi. Le valutazioni salvate non si possono più cambiare.",
        "Start rating": "Inizia a valutare",
        "Rating ": "Valutazione ",
        " of 12": " di 12",
        "How much do you like this shape?": "Quanto ti piace questa forma?",
        "I do not like it at all": "non mi piace per niente",
        "medium": "intermedio",
        "I like it very much": "mi piace moltissimo",
        "Save rating": "Salva la valutazione",
        "Skip this shape": "Salta questa forma",
        "Done. Thank you.": "Fine, grazie."
    }),
    summary: section({
        "Mere exposure: repetition and liking": "Effetto di mera esposizione: ripetizione e gradimento",
        "Your ratings": "Le tue valutazioni",
        "This device had already started this task in this session. Such a run is counted apart and is not part of the class results.": "Su questo dispositivo il compito era già stato avviato in questa sessione. Una partecipazione così viene conteggiata a parte e non entra nel risultato del gruppo.",
        "Your run contains missing ratings or an interrupted viewing phase. Your individual ratings remain visible; no reliable comparison of the repetition levels is calculated from them.": "La tua partecipazione contiene valutazioni mancanti o una fase di osservazione interrotta. Le singole valutazioni restano visibili, ma non se ne ricava un confronto affidabile tra i livelli di ripetizione.",
        "Difference: 8 − 0 previous presentations": "Differenza: 8 − 0 presentazioni precedenti",
        "scale points": "punti della scala",
        "mean liking, scale 1 to 7": "gradimento medio, scala da 1 a 7",
        "Shown 0 times before": "Mostrate prima 0 volte",
        "Shown 2 times before": "Mostrate prima 2 volte",
        "Shown 8 times before": "Mostrate prima 8 volte",
        "mean of 4 ratings": "media di 4 valutazioni",
        "Ratings given: ": "Valutazioni date: ",
        " of 12": " di 12",
        " · skipped: ": " · saltate: ",
        "A positive difference means that you liked the shapes you had seen eight times before more than the shapes that were new when you rated them. With four shapes per level a single run varies a lot; the class comparison says more. This short task allows no conclusion about how easily an individual person is influenced.": "Una differenza positiva significa che le forme che avevi già visto otto volte ti sono piaciute di più di quelle che erano nuove al momento della valutazione. Con quattro forme per livello, una singola partecipazione varia molto; il risultato del gruppo dice di più. Questo breve compito non permette conclusioni su quanto una singola persona si lasci influenzare.",
        "Show the twelve shapes with your ratings": "Mostra le dodici forme con le tue valutazioni",
        "The numbers of presentations are the planned ones; your viewing phase was interrupted.": "Il numero di presentazioni è quello previsto; la tua fase di osservazione è stata interrotta.",
        "Not shown before (new when rated)": "Non mostrate prima (nuove al momento della valutazione)",
        "your rating: ": "la tua valutazione: ",
        "skipped": "saltata",
        "not reached": "non raggiunta",
        "Group ": "Gruppo ",
        "How often each group was shown before the rating, by material rotation (every person had one rotation)": "Quante volte ogni gruppo di forme è stato mostrato prima della valutazione, per rotazione del materiale (ogni persona ha avuto una rotazione)",
        "Rotation": "Rotazione"
    })
} satisfies TaskRuntimeCopyEntry
