import type { FeatureRequestOverlay } from "./types"

export const overlay: FeatureRequestOverlay = {
    areas: {
        memory: {
            label: "Memoria"
        },
        language: {
            label: "Linguaggio"
        },
        learning: {
            label: "Apprendimento e condizionamento"
        },
        decision: {
            label: "Giudizio e presa di decisione",
            note: "Molti di questi effetti confrontano due gruppi che vedono versioni diverse di un problema; richiedono il disegno tra soggetti indicato sotto «Funzioni della piattaforma»."
        },
        emotion: {
            label: "Emozione e motivazione",
            note: "Per lo più paradigmi cognitivi con stimoli emotivi; le immagini richiedono un set di stimoli con licenza o realizzato in proprio, e diversi set di immagini emotive sono pubblicati con licenze Creative Commons."
        },
        social: {
            label: "Cognizione sociale"
        },
        attention: {
            label: "Attenzione e controllo cognitivo"
        },
        perception: {
            label: "Percezione, cognizione spaziale e neuropsicologia"
        },
        platform: {
            label: "Funzioni della piattaforma"
        }
    },
    entries: {
        serial_position: {
            title: "Curva di posizione seriale (rievocazione libera)",
            description: "Si presenta una lista di parole, che va poi rievocata in qualsiasi ordine; la rievocazione in base alla posizione nella lista mostra l’effetto di priorità e l’effetto di recenza."
        },
        sperling_partial_report: {
            title: "Resoconto parziale di Sperling (memoria iconica)",
            description: "Una matrice di lettere compare per un istante, poi un segnale indica una riga; il resoconto parziale mostra che era disponibile più di quanto lasci pensare il resoconto totale.",
            buildNote: "Realizzato come confronto tra due ritardi del segnale: una matrice di 3 × 4 lettere per circa 50 ms, una freccia visiva che indica la riga subito o dopo 1 secondo, e il gruppo confronta le lettere riportate nella posizione giusta. Il resoconto totale e i segnali sonori sono ancora da realizzare."
        },
        drm_false_memory: {
            title: "Liste di parole di Roediger–McDermott (falsi ricordi)",
            description: "Si imparano liste di parole associate; nel test di riconoscimento molte persone sono sicure di aver visto la parola critica, che non è mai stata mostrata.",
            buildNote: "Realizzato con quattro liste tematiche tedesche create da noi: ogni persona ne studia due, e il gruppo confronta le parole tematiche mai mostrate la cui lista è stata studiata con quelle la cui lista non è stata studiata."
        },
        schema_scene_memory: {
            title: "Memoria delle scene guidata dagli schemi",
            description: "Dopo un breve sguardo a una scena (un ufficio, una cucina), si ricordano oggetti coerenti con lo schema anche quando non c’erano.",
            buildNote: "Realizzato con due immagini di uffici create da noi: ogni persona ne vede una per 30 s, e il gruppo confronta i falsi riconoscimenti di oggetti tipici di un ufficio e di oggetti insoliti, entrambi assenti dalla scena."
        },
        emotional_memory: {
            title: "Memoria emotiva (riconoscimento di liste di parole)",
            description: "Si ricordano parole emotive e neutre di una stessa lista appresa.",
            buildNote: "Realizzato come rievocazione libera immediata anziché come riconoscimento: 36 parole (12 moderatamente legate alla minaccia, 12 nomi di attrezzi legati tra loro, 12 parole neutre senza legami tra loro), un compito con cifre di 30 s e 90 s per scrivere le parole; il gruppo confronta la quota rievocata per ciascuna categoria di parole, con le due categorie neutre come controllo per il legame tra le parole. Un vantaggio delle parole emotive non è garantito; il riconoscimento e un intervallo di ritenzione più lungo restano da realizzare."
        },
        color_continuous_report: {
            title: "Resoconto continuo del colore (precisione della memoria di lavoro)",
            description: "Si tengono a mente dei colori e li si sceglie di nuovo su una ruota dei colori, come complemento alla rilevazione di cambiamenti.",
            buildNote: "Realizzato con due o sei colori: il gruppo confronta la deviazione media sulla ruota dei colori con i due carichi di memoria, con un profilo degli errori in intervalli di 30 gradi; non si stimano né un tasso di risposte a caso né la capacità."
        },
        metamemory_font_size: {
            title: "Illusione metamnestica (effetto della dimensione del carattere)",
            description: "Le parole stampate in grande ricevono spesso giudizi di apprendimento più alti; se vengano anche ricordate meglio è meno chiaro.",
            buildNote: "Realizzato con 24 parole tedesche, una valutazione dopo ogni parola e una rievocazione libera; il gruppo confronta entrambe le differenze."
        },
        proactive_retroactive_interference: {
            title: "Interferenza proattiva e retroattiva",
            description: "Due liste di coppie di parole hanno in comune le parole indizio (A–B, poi A–C).",
            buildNote: "Realizzato in una versione breve con liste miste: due liste di 15 coppie mostrate una volta (4 s ciascuna), poi 20 risposte scritte alle parole indizio, prima sulla prima lista, poi sulla seconda; dieci parole indizio compaiono in entrambe le liste con seconde parole diverse, dieci in una sola lista come confronto. Il gruppo confronta la quota ricordata: l’interferenza retroattiva (prima lista) è l’effetto principale atteso, ma spesso servono circa 30 persone perché emerga chiaramente; l’interferenza proattiva (seconda lista) è spesso piccola nella rievocazione immediata. Nessuno dei due effetti è garantito."
        },
        retrieval_induced_forgetting: {
            title: "Oblio indotto dal recupero",
            description: "Si imparano coppie categoria–parola, metà delle parole di metà delle categorie viene recuperata tre volte, e un test finale con indizi confronta le parole non esercitate delle categorie esercitate con parole equivalenti delle categorie non esercitate (sul modello di Anderson, Bjork & Bjork, 1994).",
            buildNote: "Una versione breve per l’aula con 24 coppie, una pausa di 30 secondi e indizi formati da categoria e lettera iniziale; spesso un solo gruppo non basta a distinguere l’effetto da zero."
        },
        semantic_priming_lexical_decision: {
            title: "Priming semantico in un compito di decisione lessicale",
            description: "Parola o non parola? Un prime collegato (medico → infermiere) accelera la decisione (Neely, 1977). Gli stimoli potrebbero provenire dal progetto SPAML."
        },
        color_word_contingency: {
            title: "Apprendimento di contingenze colore-parola",
            description: "Chi partecipa classifica il colore della scritta di parole neutre; ogni parola compare per lo più in un colore, e le risposte agli abbinamenti frequenti diventano più rapide (Schmidt et al., 2007).",
            buildNote: "Una breve domanda finale chiede se qualcuno se n’è accorto."
        },
        valence_contingency: {
            title: "Apprendimento di contingenze di valenza",
            description: "Stringhe di lettere prive di significato annunciano per lo più parole piacevoli o per lo più spiacevoli; le risposte alle combinazioni frequenti possono diventare più rapide (Schmidt & De Houwer, 2012).",
            buildNote: "Realizzato come compito di tempi di reazione con quattro stringhe di lettere e sei parole create da noi (in tedesco o in inglese secondo la lingua del dispositivo): 144 prove in tre blocchi; il valore principale è il tempo in più nelle combinazioni rare dei blocchi 2 e 3, gli errori sono su un asse a parte, e quattro domande sono codificate secondo la valenza che ogni stringa annunciava davvero (la correzione del 2019). Un cambiamento nella valutazione delle stringhe di lettere non viene misurato (non è stato replicato da Gast, Richter & Ruszpel, 2020); il condizionamento valutativo è un compito a sé."
        },
        evaluative_conditioning: {
            title: "Condizionamento valutativo",
            description: "Stimoli neutri abbinati a stimoli graditi o sgraditi cambiano la propria valutazione.",
            buildNote: "Realizzato con sei nomi inventati e dodici parole tedesche create da noi: i nomi vengono valutati prima e dopo 48 abbinamenti visibili nome-parola (due nomi con parole piacevoli, due con parole spiacevoli, due con parole neutre, bilanciati nel gruppo), poi le parole e sei domande sugli abbinamenti; il gruppo vede la variazione dei nomi abbinati a parole piacevoli meno quella dei nomi abbinati a parole spiacevoli, tre relazioni prima/dopo e un controllo delle parole."
        },
        classical_conditioning: {
            title: "Condizionamento classico",
            description: "Una dimostrazione di acquisizione ed estinzione con uno stimolo condizionato e uno incondizionato, per quanto lo permette un telefono.",
            buildNote: "Realizzato solo come apprendimento esplicito delle aspettative: due forme create da noi annunciano una stella disegnata con frequenze diverse (in 12 prove su 16 contro 4 su 16), poi la stella non compare più dopo nessuna delle due; in ogni prova chi partecipa stima la probabilità della stella, e il gruppo vede le due curve di aspettativa su sei segmenti e la differenza finale CS+ − CS−. Le risposte corporee non vengono misurate: il condizionamento fisiologico, la valutazione dell’esito, i test di inibizione e un gruppo con un esito davvero non contingente restano da realizzare (il condizionamento fisiologico non è previsto: richiede una misura corporea)."
        },
        operant_conditioning: {
            title: "Condizionamento operante",
            description: "Una dimostrazione di come i programmi di rinforzo modellano la frequenza di risposta.",
            buildNote: "Realizzato con due programmi fissi, simboli creati da noi e punti di gioco: un rapporto fisso (un punto ogni 8 pressioni) e un intervallo fisso (un punto per la prima pressione dopo almeno 6 s), ciascuno due volte in quattro turni da 75 s; il gruppo vede la frequenza delle pressioni per regola, la prima e la seconda esperienza e le pressioni per segmento di 15 s, ogni persona le proprie curve cumulative. I punti sono conseguenze programmate, non rinforzi dimostrati, e le forme classiche delle curve non sono garantite; i programmi variabili (VR/VI) restano da realizzare come variante separata."
        },
        habituation_generalisation: {
            title: "Abituazione, sensibilizzazione, discriminazione e generalizzazione",
            description: "I fenomeni di apprendimento di base del secondo corso introduttivo di psicologia generale.",
            buildNote: "Realizzati: discriminazione e generalizzazione, con un cerchio piccolo e uno grande, uno sempre seguito da una stella e l’altro mai, poi valutazioni dell’aspettativa per cinque nuove grandezze intermedie; il gruppo vede il gradiente di generalizzazione. Abituazione e sensibilizzazione sono arrivate nella v0.19.5 come compito a sé, con una misura comportamentale della risposta e condizioni di confronto (vedi la richiesta separata)."
        },
        serial_reaction_time: {
            title: "Compito di tempi di reazione seriali (apprendimento implicito di sequenze)",
            description: "Le risposte a una sequenza di posizioni che si ripete diventano più rapide che a una sequenza casuale: memoria procedurale senza consapevolezza della sequenza.",
            buildNote: "Nel catalogo fin dalla prima versione come «Compito di tempi di reazione seriali», uno dei compiti di base."
        },
        weather_prediction: {
            title: "Apprendimento probabilistico di categorie (compito di previsione del tempo)",
            description: "Carte indizio predicono pioggia o sole con una certa probabilità; con il feedback la scelta della categoria più frequente può aumentare.",
            buildNote: "Realizzato come previsione del tempo con quattro simboli e una tabella di 14 combinazioni creati da noi: 112 previsioni con feedback in quattro blocchi; il gruppo vede la scelta della categoria più frequente per blocco, con una linea per persona, e a parte le previsioni corrette rispetto al tempo effettivo. Possono contribuire regole consapevoli; il compito non isola la memoria implicita."
        },
        iowa_gambling: {
            title: "Iowa Gambling Task",
            description: "Scelte tra mazzi di carte con diverse strutture di vincite e perdite; uno spostamento verso i mazzi favorevoli può indicare apprendimento dal feedback.",
            buildNote: "Realizzato come «Quattro mazzi», un nostro adattamento didattico a punti: 100 scelte libere tra quattro mazzi neutri, con programmi propri in cicli di dieci estrazioni (due tipi sfavorevoli e due favorevoli, perdite frequenti e rare); il gruppo vede la quota di scelte favorevoli per blocchi di 20, con una linea per persona, e le scelte per tipo di mazzo. Niente materiale IGT2, niente norme né punteggio clinico; un aumento è plausibile ma non garantito."
        },
        risky_lotteries: {
            title: "Lotterie rischiose: avversione al rischio ed effetto riflesso",
            description: "Scelte tra un importo sicuro e una scommessa con lo stesso valore atteso (in 50, 75 o 90 casi su 100), per vincite immaginate e per gli stessi importi come perdite (sul modello di Kahneman & Tversky, 1979).",
            buildNote: "Molte persone scelgono più spesso l’importo sicuro per le vincite e la scommessa per le perdite; un singolo gruppo lo mostra come differenza, non sempre come maggioranza. Avversione alle perdite, probabilità piccole e denaro reale non sono inclusi."
        },
        multi_attribute_mouselab: {
            title: "Decisioni multiattributo con ricerca di informazioni (MouseLab)",
            description: "Opzioni con diversi attributi nascosti dietro caselle coperte che si aprono una alla volta.",
            buildNote: "Realizzato come quattro scelte tra camere in un appartamento condiviso, ciascuna con quattro informazioni coperte (affitto, tempo di percorrenza, metratura, luce), che si aprono con un tocco o un clic: due volte tra due camere e due volte tra cinque. Il gruppo vede quanta parte delle informazioni è stata aperta con due e con cinque camere e in quale direzione è andata la ricerca (l’indice di ricerca di Payne accanto al suo valore per un ordine casuale)."
        },
        availability: {
            title: "Euristica della disponibilità",
            description: "I giudizi di frequenza seguono la facilità con cui vengono in mente degli esempi.",
            buildNote: "Realizzato come facilità di recupero (sul modello di Schwarz et al., 1991, in versione breve): ogni persona ricorda tre o otto situazioni quotidiane proprie, assegnate a caso, e poi valuta sé stessa e quanto è stato facile ricordarle; non è una stima di quanto spesso accadono gli eventi."
        },
        representativeness: {
            title: "Euristica della rappresentatività",
            description: "I giudizi di probabilità seguono la somiglianza con uno stereotipo anziché i tassi di base (per esempio il problema di Linda).",
            buildNote: "Realizzato con due casi di congiunzione e due casi di tasso di base, con assegnazione casuale alle quote 30 o 70 su 100."
        },
        anchoring: {
            title: "Ancoraggio",
            description: "Un numero arbitrario sposta verso di sé le stime numeriche successive.",
            buildNote: "Realizzato come quattro domande di stima con assegnazione casuale ad ancore basse o alte."
        },
        illusory_truth: {
            title: "Effetto di verità illusoria",
            description: "Le affermazioni già viste vengono ritenute vere con più probabilità di quelle nuove.",
            buildNote: "Realizzato con 24 affermazioni tedesche di astronomia: 12 vengono prima valutate per interesse, poi tutte e 24 per veridicità; il gruppo confronta le affermazioni false ripetute e nuove, quelle vere a parte, e dopo la presentazione dei risultati verifica i fatti."
        },
        mere_exposure: {
            title: "Effetto di mera esposizione",
            description: "Gli stimoli mostrati ripetutamente piacciono di più di quelli nuovi.",
            buildNote: "Realizzato con dodici forme astratte create da noi: ogni persona ne vede quattro otto volte, quattro due volte e quattro mai, poi le valuta tutte e dodici; tre rotazioni del materiale bilanciano quali forme ricevono quale frequenza, e il gruppo confronta il gradimento dopo otto presentazioni e senza presentazioni precedenti."
        },
        assumed_similarity: {
            title: "Somiglianza presunta",
            description: "Le persone ritengono che gli altri condividano i loro atteggiamenti e le loro preferenze più di quanto accada davvero.",
            buildNote: "Realizzato come effetto del falso consenso con quattro domande su preferenze quotidiane: dopo ogni propria scelta tra l’opzione A e l’opzione B, ogni persona stima la quota di A nel proprio corso; il gruppo confronta, per ciascuna domanda, le stime di chi ha scelto A e di chi ha scelto B, con la quota osservata come linea."
        },
        framing_loss_aversion: {
            title: "Framing e avversione alle perdite (problema della malattia asiatica)",
            description: "Le stesse opzioni descritte come guadagni o come perdite portano a scelte diverse.",
            buildNote: "Realizzato come framing di una scelta rischiosa, con assegnazione casuale alla formulazione come guadagno o come perdita; l’avversione alle perdite resta un modulo successivo."
        },
        endowment: {
            title: "Effetto dotazione",
            description: "Chi possiede un oggetto chiede per cederlo più di quanto altri siano disposti a pagare.",
            buildNote: "Realizzato come valutazioni ipotetiche nel browser: ogni persona immagina di vendere o di comprare lo stesso quaderno, e il gruppo confronta i prezzi mediani, contando ogni tipo di risposta per ruolo. La modalità con oggetti reali (tenere o scambiare quaderni e penne regalati davvero) e una misura separata del gradimento legato alla sola proprietà (mere ownership) restano moduli successivi."
        },
        temporal_discounting: {
            title: "Sconto temporale",
            description: "Scelte tra una ricompensa più piccola subito e una più grande in seguito; la curva di sconto del gruppo."
        },
        expected_value_paradoxes: {
            title: "Paradossi del valore atteso e scelte intransitive",
            description: "Problemi di scelta in cui le preferenze violano il principio aspettativa × valore o sono intransitive (per esempio il paradosso di Allais).",
            buildNote: "Realizzato come due compiti separati: «Due scelte», il paradosso di Allais con una domanda di comprensione e due scelte ipotetiche tra lotterie (il gruppo vede le 3 × 3 combinazioni di risposta, lo schema classico A e D accanto al cambio inverso B e C, e una spiegazione sugli stessi 100 casi prima dei valori attesi in denaro), e «Scelte ripetute a coppie», la variante separata sull’intransitività sul modello di Tversky (1969)."
        },
        transitive_reasoning: {
            title: "Ragionamento transitivo",
            description: "Inferenze su relazioni ordinate (A è più alto di B, B è più alto di C); l’effetto della distanza simbolica nei tempi di reazione.",
            buildNote: "Realizzato come inferenza transitiva con sei nomi inventati: solo le coppie adiacenti vengono apprese con feedback fino a un criterio di apprendimento, poi si verificano senza feedback le coppie interne mai addestrate; il gruppo vede l’accuratezza sulle coppie interne per gruppo di criterio, la distanza di rango e un confronto dei tempi."
        },
        wason_selection: {
            title: "Compito di selezione di Wason",
            description: "Quattro carte e una regola: quali carte bisogna girare per verificare la regola?",
            buildNote: "Realizzato come due problemi in ordine fisso: prima la classica regola delle vocali del compito di selezione (Wason, 1966), qui con le carte E, K, 4 e 7 diffuse nei manuali, poi una regola sulle bevande con la stessa forma se-allora sul modello di Griggs e Cox (1982) («se una persona beve birra, deve avere almeno 18 anni»). Una domanda finale chiede se il compito era già noto. Il gruppo vede la quota di chi ha scelto esattamente le due carte necessarie, quali carte sono state scelte e la differenza tra le due regole, anche suddivisa in base a quella risposta. Una risposta non conta per il gruppo se durante il problema la pagina è rimasta nascosta per 5 s o più. Il compito è affidabile finché chi partecipa non lo ha ancora incontrato in un corso."
        },
        emotional_stroop: {
            title: "Compito di Stroop emotivo",
            description: "Indicare il colore della scritta di parole negative e neutre.",
            buildNote: "Realizzato solo con parole, come compito di Stroop emotivo con quattro riquadri di colore: 96 risposte di colore in quattro blocchi, ogni blocco con un set di sei parole create da noi e non normate (due set di parole negative o legate alla minaccia, due di oggetti neutri), in un ordine dei blocchi bilanciato; i dispositivi in tedesco ricevono le parole tedesche, gli altri un insieme di parole inglesi con la stessa struttura. Il gruppo vede i tempi di risposta per le due categorie di parole, con una linea per persona, e la loro differenza, che in una breve sessione in aula può essere piccola o mancare. Le versioni volto-parola e con immagini restano da realizzare."
        },
        emotional_dot_probe: {
            title: "Compito dot-probe emotivo",
            description: "Un segnale (probe) compare dove si trovava uno stimolo emotivo o neutro; la differenza nei tempi di reazione viene interpretata come bias attentivo.",
            buildNote: "Realizzato come «Due parole e un punto», una dimostrazione di metodo con coppie di parole: una parola negativa e una neutra della stessa lunghezza, poi un punto al posto di una delle due, 96 prove in due blocchi; il gruppo confronta i tempi di risposta, le differenze individuali e i valori dei due blocchi tra loro, perché è noto che questi punteggi di differenza sono poco affidabili. Nessuna diagnosi e nessuna garanzia di un effetto; le versioni con immagini e con volti sono ancora da realizzare."
        },
        emotional_attentional_blink: {
            title: "Attentional blink con stimoli emotivi",
            description: "Un attentional blink in cui il secondo bersaglio è emotivo o neutro.",
            buildNote: "Realizzato in versione con parole, «Due parole evidenziate»: un flusso rapido di 18 parole con due bersagli luminosi, il secondo una parola emotiva negativa o neutra 3 o 8 posizioni dopo il primo, ciascuno scelto poi tra quattro opzioni; il gruppo confronta la seconda parola nelle prove con la prima corretta, negativa meno neutra, a entrambe le distanze. Liste di parole tedesche e inglesi create da noi e non normate; resta aperto se compaia un vantaggio emotivo e se cambi con la distanza. Una versione con immagini e un distrattore emotivo (emotion-induced blindness) sono ancora da realizzare."
        },
        emotional_visual_search: {
            title: "Ricerca visiva con volti emotivi",
            description: "Cercare un volto tra altri volti.",
            buildNote: "Realizzato come «C’è il volto?» con tre simboli schematici di volti disegnati da noi: un bersaglio dall’aspetto amichevole o arrabbiato tra volti neutri, 4 o 8 volti, bersaglio presente o assente; il gruppo confronta i tempi di ricerca dei due simboli. I simboli differiscono per la curvatura della bocca e la direzione delle sopracciglia, quindi la direzione di un’eventuale differenza è un’osservazione su questo disegno, non un vantaggio generale della minaccia o della cordialità. Una versione con fotografie di volti (diritti chiariti, identità e caratteristiche dell’immagine bilanciate) è ancora da realizzare."
        },
        approach_avoidance: {
            title: "Compito di approccio–evitamento",
            description: "Avvicinare a sé o allontanare stimoli positivi e negativi.",
            buildNote: "Realizzato in versione con parole, con tasti o tocchi: le parole positive e negative si avvicinano (diventano più grandi) o si allontanano (diventano più piccole) secondo una regola che cambia tra due sezioni; il gruppo confronta la velocità con le due regole. È un adattamento per lo schermo senza immagini e senza joystick: lo zoom sostituisce il movimento di tirare o spingere, e una differenza tra le regole non è garantita. Una versione con immagini o con joystick resta da realizzare."
        },
        affective_priming: {
            title: "Priming affettivo (valutativo)",
            description: "Due stimoli valutativi in successione, parole o immagini; il secondo viene classificato come positivo o negativo più rapidamente quando il primo aveva la stessa valenza.",
            buildNote: "Realizzato con parole: un set fisso di parole tedesche, con l’assegnazione dei tasti bilanciata nel gruppo."
        },
        iat: {
            title: "Test di associazione implicita (IAT)",
            description: "Classificazione con categorie combinate (Greenwald et al., 1998); la differenza nei tempi di reazione tra i due abbinamenti è l’effetto IAT.",
            buildNote: "Realizzato con fiori e insetti: la procedura standard in sette sezioni con un set fisso di parole tedesche, il punteggio D con correzione degli errori, ordine iniziale e lati bilanciati nel gruppo."
        },
        affect_misattribution: {
            title: "Affect Misattribution Procedure (AMP)",
            description: "Un’immagine mostrata brevemente è seguita da un simbolo neutro, da giudicare piacevole o spiacevole; la valenza dell’immagine colora il giudizio (Payne et al., 2005).",
            buildNote: "Realizzato con 24 foto OASIS, un quadrato grigio come prime neutro e 68 simboli astratti creati da noi: 60 giudizi, e per il gruppo le quote di giudizi piacevoli dopo prime positivi, grigi e negativi."
        },
        oddball: {
            title: "Compito oddball",
            description: "Un bersaglio raro tra stimoli standard frequenti; le risposte all’evento raro sono di solito più lente e più spesso sbagliate.",
            buildNote: "Realizzato come versione comportamentale a due scelte con due forme, un quadrato e un rombo, ciascuna con il proprio tasto; in ogni parte una forma è rara, nella seconda parte l’altra, così la stessa forma viene confrontata quando è rara e quando è frequente. Niente EEG (niente P300); l’apparente allungamento degli stimoli rari (effetto oddball temporale) non è realizzato."
        },
        response_priming: {
            title: "Response priming con frecce",
            description: "Una piccola freccia compare per un istante prima di una grande freccia bersaglio. Alla freccia grande si risponde più rapidamente dopo una freccia piccola che punta nella stessa direzione che dopo una che punta nella direzione opposta, spesso anche quando un motivo di linee rende la freccia piccola difficile da vedere.",
            buildNote: "Realizzato con doppie frecce e motivi di linee creati da Classperiment: frecce piccole visibili, frecce mascherate con la freccia grande che compare insieme al motivo e, in via esplorativa, dopo il motivo, dove la differenza può invertirsi (effetto di compatibilità negativa); una breve parte di identificazione mostra quanto erano visibili le frecce piccole."
        },
        prior_entry: {
            title: "Prior entry (giudizi di ordine temporale vs simultaneità)",
            description: "Due forme compaiono quasi insieme, una delle due in un riquadro segnalato brevemente poco prima; quella segnalata tende a sembrare la prima.",
            buildNote: "Misurato con le stesse schermate in due modi: quale forma è comparsa per prima (giudizio di ordine temporale) e se sono comparse nello stesso momento (giudizio di simultaneità); i due metodi possono dare stime diverse dello spostamento. Solo visivo; la segnalazione non predice l’ordine."
        },
        inattentional_blindness: {
            title: "Cecità da disattenzione",
            description: "Mentre si conta quante volte le forme in movimento di un colore toccano il bordo di un’area, molte persone non notano un oggetto inatteso ben visibile.",
            buildNote: "Realizzato con forme in movimento create da noi, sul modello della schermata di Most et al. (2001): metà del gruppo conta le forme di un colore, l’altra metà quelle dell’altro colore, e il risultato del gruppo confronta quante persone di ciascuna metà hanno notato l’oggetto."
        },
        change_blindness: {
            title: "Cecità al cambiamento (paradigma flicker)",
            description: "Una scena si alterna con una versione modificata (un oggetto scompare e ricompare), con o senza una breve schermata grigia vuota tra le due; con la schermata vuota, trovare il cambiamento richiede di solito molti secondi, mentre senza il cambiamento salta subito all’occhio.",
            buildNote: "Realizzato con dodici scene disegnate da noi; i cambiamenti di oggetti centrali e di dettagli marginali vengono confrontati in modo descrittivo."
        },
        psychological_refractory_period: {
            title: "Periodo refrattario psicologico (PRP)",
            description: "Due compiti in rapida successione (una forma, poi una freccia, ciascuna con una mano diversa); più breve è l’intervallo tra i due, più lenta è la risposta al secondo: il collo di bottiglia centrale nel doppio compito.",
            buildNote: "Realizzato con due compiti visivi; una versione con suoni non è realizzata."
        },
        posner_central_arrow: {
            title: "Paradigma di Posner con freccia centrale (attenzione endogena)",
            description: "Il paradigma di Posner con una freccia centrale al posto del lampo periferico, per mostrare gli spostamenti volontari (endogeni) dell’attenzione accanto a quelli riflessi.",
            buildNote: "Realizzato come impostazione del paradigma di Posner («Tipo di cue»: «Centrale (freccia)»): la croce diventa una freccia che resta fino alla risposta, 64 prove, nessuna neutra, e le istruzioni spiegano la regola. Il lampo periferico resta l’impostazione predefinita; le sessioni con la freccia non entrano nelle classifiche e non vengono confrontate con quelle con il lampo."
        },
        snarc: {
            title: "Effetto SNARC",
            description: "Giudizi di parità su cifre con un tasto a sinistra e uno a destra: rispetto all’altro lato, ai numeri piccoli si risponde più rapidamente a sinistra e ai numeri grandi più rapidamente a destra, come se i numeri fossero disposti su una linea numerica mentale.",
            buildNote: "Realizzato con le cifre 1–9 (senza il 5): 160 giudizi in due metà con i lati invertiti (tasti F e J, oppure i due pollici sul telefono), la pendenza SNARC per persona e come media del gruppo. Dominanza manuale e direzione di lettura non vengono chieste."
        },
        redundant_target: {
            title: "Effetto del bersaglio ridondante",
            description: "Reazioni semplici a un punto o a due punti insieme; ai due punti si risponde un po’ più rapidamente.",
            buildNote: "Nel catalogo come «Reazione ai punti»."
        },
        gabor_psychophysics: {
            title: "Pattern di Gabor (soglie di contrasto e di orientamento)",
            description: "Una procedura psicofisica a scala con pattern di Gabor: la soglia di detezione o di discriminazione del gruppo.",
            buildNote: "Realizzato con livelli di contrasto fissi: sei contrasti nominali dell’immagine dall’1 al 32%, 60 pattern brevi inclinati a sinistra o a destra, e la curva del gruppo delle risposte corrette con le linee al 50% e al 75%. La soglia di orientamento (piccoli angoli con un contrasto ben visibile) e una procedura a scala adattiva sono ancora da realizzare."
        },
        visual_masking: {
            title: "Mascheramento visivo",
            description: "Un bersaglio seguito da una maschera a intervalli variabili; il riconoscimento in funzione dell’intervallo.",
            buildNote: "Realizzato come mascheramento retroattivo con maschera di pattern: una T mostrata brevemente in quattro orientamenti, una maschera di linee generata dal programma nello stesso punto 0, 50 o 150 ms dopo la fine della T, e una condizione di controllo senza maschera; il gruppo confronta le identificazioni corrette. Il mascheramento proattivo e il metacontrasto sono ancora da realizzare."
        },
        line_bisection: {
            title: "Bisezione di linee (pseudoneglect)",
            description: "Segnare il centro di linee orizzontali su un touchscreen; le persone sane sbagliano leggermente verso sinistra.",
            buildNote: "Realizzato come «Segna il centro»: 24 linee di tre lunghezze in due posizioni su un’area fissa, segnate con un clic o un tocco (mouse, touchpad, penna o dito), con il pulsante per iniziare che si alterna tra sinistra e destra; il gruppo vede la deviazione con segno di ogni persona, in percentuale della lunghezza della linea, attorno alla linea dello zero, la media del gruppo, le tre lunghezze e l’imprecisione assoluta. Una versione da tastiera (un cursore con un proprio punto di partenza) è ancora da realizzare."
        },
        cancellation_task: {
            title: "Compito di cancellazione",
            description: "Trovare tutti i bersagli tra i distrattori, toccandoli anziché barrandoli; percorso di ricerca e omissioni come nei test per il neglect.",
            buildNote: "Realizzato come «Barra i cerchi»: due griglie create da noi con 60 cerchi simili agli anelli di Landolt (20 aperti in alto come bersagli), ogni bersaglio e ogni segno toccato o cliccato una volta, con i ritorni contati a parte; il gruppo vede le quote di bersagli trovati, le omissioni a sinistra e a destra, il primo lato di ricerca e una mappa delle celle, e ogni persona il proprio percorso di selezione numerato (non un percorso dello sguardo). Nessun foglio clinico e nessuna norma. Il Sensitive Neglect Test (Reinhart, Leonhard & Kerkhoff, 2016), una variante più difficile che mette alla prova anche studenti universitari, non ne fa parte."
        },
        rotation_error_by_angle: {
            title: "Rotazione mentale: tasso di errore per angolo",
            description: "I compiti di rotazione riportano il tempo di reazione mediano per angolo e la pendenza; anche il tasso di errore dovrebbe essere riportato per angolo.",
            buildNote: "Ora entrambi i compiti di rotazione mostrano gli errori per angolo nella pagina dei risultati, come grafico sotto la curva dei TR nella dashboard e nella vista per il proiettore, e per persona nel CSV."
        },
        between_subjects: {
            title: "Disegni tra soggetti (between-subjects)",
            description: "Assegnazione casuale di chi partecipa a una sessione a due o più versioni di un compito, con il confronto tra i gruppi nella dashboard.",
            buildNote: "Usata per la prima volta dal compito sul framing; il server bilancia anche le versioni del materiale e gli ordini degli altri nuovi compiti."
        },
        digit_span_two_per_length: {
            title: "Span di cifre: due sequenze per lunghezza",
            description: "Un’opzione per presentare due volte ogni lunghezza di sequenza, come nella procedura standard del test di span di cifre."
        },
        results_by_device: {
            title: "Risultati complessivi o per dispositivo",
            description: "La dashboard mostra i risultati del gruppo complessivi o separati per portatile/desktop e telefono, a partire da cinque partecipazioni valutabili per tipo di dispositivo."
        },
        laptop_large_view: {
            title: "Più spazio per i compiti sui portatili",
            description: "Istruzioni, area del compito e risultati sfruttano la larghezza dello schermo di un portatile.",
            buildNote: "Le dimensioni degli stimoli, le distanze e i tempi di un compito restano fissi: definiscono l’esperimento, quindi non vengono adattati alla finestra."
        },
        habituation_sensitisation: {
            title: "Abituazione e sensibilizzazione",
            description: "La parte ancora aperta della richiesta sui fenomeni di apprendimento di base, realizzata come misura comportamentale senza strumenti: quanto una forma irrilevante per il compito, al bordo dello schermo, rallenta la risposta a una piccola freccia al centro.",
            buildNote: "La parte 1 ripete la stessa forma (il gruppo vede la riduzione del rallentamento, che può contenere anche un vantaggio temporale), la parte 2 presenta una forma nuova in posizioni nuove (specificità dello stimolo), la parte 3 confronta un’area innocua grande con una piccola prima della forma nota (in via esplorativa; il compito non può distinguere la disabituazione dalla sensibilizzazione). Niente misure fisiologiche, niente suoni, nessuno stimolo di sobbalzo, né recupero spontaneo o abituazione a lungo termine."
        }
    }
}
