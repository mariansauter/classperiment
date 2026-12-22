import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Similar shapes, similar expectations": "Forme simili, aspettative simili",
        // the specification's introduction, verbatim
        "Watch what happens after the circles. For each circle, estimate how likely it is that a star appears afterwards. You learn the relations from the events on the screen. The events do not depend on your answer.": "Osserva cosa succede dopo i cerchi. Per ogni cerchio, stima quanto è probabile che dopo compaia una stella. Impari i collegamenti dagli eventi sullo schermo. Gli eventi non dipendono dalla tua risposta.",
        "Tap or click one of the eleven percentages from 0 to 100 %, or move to it with the arrow keys and press Enter. Your first choice counts.": "Tocca o seleziona con il mouse una delle undici percentuali, da 0 a 100%, oppure raggiungila con i tasti freccia e premi Invio. Conta la prima scelta.",
        "In a classroom session, the explanation and results appear after the instructor releases them.": "Se partecipi a una sessione durante la lezione, la spiegazione e i risultati compaiono quando vengono resi visibili a tutto il gruppo.",
        "2 practice runs, a learning phase with 32 circles, then a test with 28 comparisons": "2 prove di pratica, una fase di apprendimento con 32 cerchi, poi un test con 28 confronti"
    }),
    runner: section({
        // the specification's questions, scale ends and outcome texts
        "How likely is a star to appear now?": "Quanto è probabile che ora compaia una stella?",
        "How likely would a star be with this circle?": "Con questo cerchio, quanto sarebbe probabile una stella?",
        "0 % – certainly no star": "0%: di sicuro nessuna stella",
        "100 % – certainly a star": "100%: di sicuro una stella",
        "Star appeared": "Stella comparsa",
        "No star": "Nessuna stella",
        "Your choice is saved.": "La tua scelta è stata salvata.",
        // the start screen
        "First, two practice runs with a square. They are not scored.": "Prima due prove di pratica con un quadrato. Non vengono conteggiate.",
        "Tap or click a percentage, or move to it with the arrow keys and press Enter.": "Tocca o seleziona con il mouse una percentuale, oppure raggiungila con i tasti freccia e premi Invio.",
        "The circle and the scale did not fully fit on the screen. Check the window size and the zoom, then start again.": "Il cerchio e la scala non entravano completamente nello schermo. Controlla la dimensione della finestra e lo zoom, poi ricomincia.",
        // the specification's buttons
        "Try the procedure": "Inizia la pratica",
        "Start the learning phase": "Inizia la fase di apprendimento",
        "Start the test": "Inizia il test",
        "Skip task": "Salta il compito",
        "Continue": "Continua",
        // the progress lines (the specification's "Vergleich 1 von 28"; the others drafted)
        "Practice run ": "Prova di pratica ",
        " of 2": " di 2",
        "Trial ": "Prova ",
        " of 32": " di 32",
        "Comparison ": "Confronto ",
        " of 28": " di 28",
        // the screens (drafted; the transition text is the specification's, verbatim)
        "The practice paused because the page was in the background or another window was in front. This practice run is shown again.": "La fase di pratica è in pausa: la pagina era in secondo piano o un’altra finestra era in primo piano. Questa prova di pratica viene mostrata di nuovo.",
        "The practice is over. Now the learning phase with circles follows.": "La fase di pratica è finita. Ora segue la fase di apprendimento con i cerchi.",
        "Watch what happens after each circle and estimate each time how likely a star is to appear. Keep the page in front until the end and do not change the window size or the zoom.": "Osserva cosa succede dopo ogni cerchio e stima ogni volta quanto è probabile che compaia una stella. Tieni la pagina in primo piano fino alla fine e non cambiare né la dimensione della finestra né lo zoom.",
        "Now you will see known and new circle sizes. Estimate how likely a star would be for this size. You will not get any feedback about the event.": "Ora vedrai dimensioni del cerchio già note e nuove. Stima quanto sarebbe probabile una stella con questa dimensione. Non vedrai che cosa succede dopo il cerchio.",
        "Run interrupted": "Compito interrotto",
        "The page was in the background, another window was in front, or the window size or zoom changed. This run therefore ends here; its curve is not part of the class results.": "La pagina era in secondo piano, un’altra finestra era in primo piano oppure sono cambiati la dimensione della finestra o lo zoom. Per questo il compito finisce qui e la tua curva non entra nei risultati del gruppo.",
        "Done. Thank you.": "Fine, grazie!",
        // the end dialog
        "The task will be skipped and this run stays incomplete. Skip the task?": "Se salti il compito, questa partecipazione resta incompleta. Vuoi saltare il compito?",
        "The question follows after this trial.": "La domanda arriva dopo questa prova."
    }),
    summary: section({
        "Discrimination and generalization: judging similar circles": "Discriminazione e generalizzazione: giudicare cerchi simili",
        "You skipped the task.": "Hai saltato il compito.",
        "You ended the task early. This run has no complete test curve.": "Hai interrotto il compito prima della fine. Per questa partecipazione non c’è una curva di test completa.",
        "The run was interrupted: the page was in the background, another window was in front, or the window size or zoom changed. Its curve is not part of the class results; your values describe this run only.": "Il compito è stato interrotto: la pagina era in secondo piano, un’altra finestra era in primo piano oppure sono cambiati la dimensione della finestra o lo zoom. La tua curva non entra nei risultati del gruppo; i tuoi valori descrivono solo questa partecipazione.",
        "This run follows an earlier start on this device (a repeated learning experience). It is counted apart and is not part of the class results.": "Su questo dispositivo il compito era già stato avviato, quindi l’apprendimento si è ripetuto. Questa partecipazione viene contata a parte e non entra nei risultati del gruppo.",
        // the contingencies and the names, after the test
        "In the learning phase only two sizes appeared. For you the small circle (40 px) was always followed by the star, 16 of 16 times; the large circle (130 px) never, 0 of 16 times.": "Nella fase di apprendimento sono comparse solo due dimensioni. Per te, dopo il cerchio piccolo (40 px) è sempre arrivata la stella, 16 volte su 16; dopo il cerchio grande (130 px) mai, 0 volte su 16.",
        "In the learning phase only two sizes appeared. For you the large circle (130 px) was always followed by the star, 16 of 16 times; the small circle (40 px) never, 0 of 16 times.": "Nella fase di apprendimento sono comparse solo due dimensioni. Per te, dopo il cerchio grande (130 px) è sempre arrivata la stella, 16 volte su 16; dopo il cerchio piccolo (40 px) mai, 0 volte su 16.",
        // a skipped or early-ended run: the planned design, not what it showed
        "In the full learning phase only two sizes appear. For your run the star was planned after the small circle (40 px) every time, 16 of 16 times, and after the large circle (130 px) never, 0 of 16 times.": "Nella fase di apprendimento completa compaiono solo due dimensioni. Nella tua partecipazione la stella era prevista ogni volta dopo il cerchio piccolo (40 px), 16 volte su 16, e mai dopo il cerchio grande (130 px), 0 volte su 16.",
        "In the full learning phase only two sizes appear. For your run the star was planned after the large circle (130 px) every time, 16 of 16 times, and after the small circle (40 px) never, 0 of 16 times.": "Nella fase di apprendimento completa compaiono solo due dimensioni. Nella tua partecipazione la stella era prevista ogni volta dopo il cerchio grande (130 px), 16 volte su 16, e mai dopo il cerchio piccolo (40 px), 0 volte su 16.",
        "The circle followed by the star is called CS+, the other one CS−. Telling the two apart is discrimination. In the test five new sizes in between were added; carrying an expectation over to similar sizes is generalization. The new sizes had no set probability of a star: there is no right or wrong answer for them.": "Il cerchio seguito dalla stella si chiama CS+, l’altro CS−. Distinguere i due è la discriminazione. Nel test sono state aggiunte cinque nuove dimensioni intermedie; trasferire un’aspettativa a dimensioni simili è la generalizzazione. Le nuove dimensioni non avevano una probabilità di stella stabilita: per loro non c’è una risposta giusta o sbagliata.",
        "Learning criterion (last 8 learning trials)": "Criterio di apprendimento (ultime 8 prove di apprendimento)",
        "Reached.": "Raggiunto.",
        "Not reached.": "Non raggiunto.",
        // the specification's sentence
        "The learning status cannot be determined because ratings are missing.": "Non si può stabilire se l’apprendimento è riuscito, perché mancano delle stime.",
        "No complete learning phase.": "Fase di apprendimento incompleta.",
        "After the circle with the star: ": "Dopo il cerchio con la stella: ",
        " · after the other one: ": " · dopo l’altro: ",
        "The criterion: at least 3 ratings after each trained circle, after the circle with the star on average at least 70 %, after the other one at most 30 %.": "Il criterio: almeno 3 stime dopo ciascuno dei due cerchi della fase di apprendimento, in media almeno 70% dopo il cerchio con la stella e al massimo 30% dopo l’altro.",
        "Your expectations in the test": "Le tue aspettative nel test",
        "Your expectation of a star per distance": "La tua aspettativa di una stella per distanza",
        "Distance from your circle with the star (0) to the other trained circle (6); below it the circle's outer diameter in px. Open squares: the two trained sizes.": "Distanza dal tuo cerchio con la stella (0) all’altro cerchio della fase di apprendimento (6); sotto, il diametro esterno del cerchio in px. Quadrati vuoti: le due dimensioni della fase di apprendimento.",
        // the specification's sentence
        "The curve needs at least three ratings per circle size.": "Per la curva servono almeno tre stime per ogni dimensione del cerchio.",
        "No complete test.": "Test incompleto.",
        "Near minus far new sizes": "Vicine meno lontane",
        "points": "punti",
        "distances 1, 2 minus 4, 5": "distanze 1, 2 meno 4, 5",
        "Near new sizes (1, 2)": "Nuove dimensioni vicine (1, 2)",
        "Far new sizes (4, 5)": "Nuove dimensioni lontane (4, 5)",
        "No choice in time": "Nessuna scelta in tempo",
        "learning phase ": "fase di apprendimento ",
        " · test ": " · test ",
        "These values describe this one run. They are not a diagnosis or a grade.": "Questi valori descrivono solo questa partecipazione. Non sono una diagnosi né un voto."
    })
} satisfies TaskRuntimeCopyEntry
