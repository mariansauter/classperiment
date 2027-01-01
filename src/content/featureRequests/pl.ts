import type { FeatureRequestOverlay } from "./types"

export const overlay: FeatureRequestOverlay = {
    areas: {
        memory: {
            label: "Pamięć"
        },
        language: {
            label: "Język"
        },
        learning: {
            label: "Uczenie się i warunkowanie"
        },
        decision: {
            label: "Osądy i podejmowanie decyzji",
            note: "Wiele z tych efektów bada się, porównując dwie podgrupy, które widzą różne wersje tego samego problemu. Potrzebny jest do tego schemat międzygrupowy, opisany w części „Funkcje platformy”."
        },
        emotion: {
            label: "Emocje i motywacja",
            note: "Głównie paradygmaty poznawcze z bodźcami emocjonalnymi. Do zadań z obrazami potrzebny jest zestaw bodźców z licencją albo przygotowany samodzielnie, a kilka zbiorów obrazów emocjonalnych jest dostępnych na licencjach Creative Commons."
        },
        social: {
            label: "Poznanie społeczne"
        },
        attention: {
            label: "Uwaga i kontrola poznawcza"
        },
        perception: {
            label: "Percepcja, poznanie przestrzenne i neuropsychologia"
        },
        platform: {
            label: "Funkcje platformy"
        }
    },
    entries: {
        serial_position: {
            title: "Krzywa pozycji na liście (swobodne odtwarzanie)",
            description: "Na ekranie pojawia się lista słów, którą potem odtwarza się w dowolnej kolejności. Odtwarzanie w zależności od pozycji na liście pokazuje efekt pierwszeństwa i efekt świeżości."
        },
        sperling_partial_report: {
            title: "Odtwarzanie częściowe Sperlinga (pamięć ikoniczna)",
            description: "Na chwilę pojawia się układ liter, a potem wskazówka określa jeden rząd. Odtwarzanie częściowe (partial report) pokazuje, że dostępnych było więcej liter, niż wynikałoby z odtwarzania całościowego.",
            buildNote: "Zrealizowane jako porównanie dwóch opóźnień wskazówki: układ liter 3 × 4 przez ok. 50 ms, strzałka wskazująca rząd od razu albo po 1 sekundzie. Grupa porównuje liczbę liter podanych na właściwej pozycji. Jeszcze niezrealizowane: odtwarzanie całościowe i wskazówki dźwiękowe."
        },
        drm_false_memory: {
            title: "Listy słów Roedigera i McDermott (fałszywe wspomnienia)",
            description: "Zadanie polega na uczeniu się list skojarzonych ze sobą słów. W teście rozpoznawania wiele osób ma pewność, że widziało słowo krytyczne, którego nigdy nie pokazano.",
            buildNote: "Zrealizowane z czterema własnymi niemieckimi listami tematycznymi: każda osoba uczy się dwóch, a grupa porównuje niepokazane słowa tematyczne u osób, które widziały daną listę, i u osób, które jej nie widziały."
        },
        schema_scene_memory: {
            title: "Pamięć sceny oparta na schemacie",
            description: "Po krótkim obejrzeniu sceny (biuro, kuchnia) przedmioty pasujące do schematu są pamiętane także wtedy, gdy ich tam nie było.",
            buildNote: "Zrealizowane z dwoma własnymi obrazami biura: każda osoba ogląda jeden z nich przez 30 s, a grupa porównuje fałszywe rozpoznania nieobecnych przedmiotów typowych dla biura i nieobecnych przedmiotów nietypowych."
        },
        emotional_memory: {
            title: "Pamięć emocjonalna (rozpoznawanie słów z listy)",
            description: "Zapamiętywanie słów emocjonalnych i neutralnych z jednej wyuczonej listy.",
            buildNote: "Zrealizowane jako natychmiastowe swobodne odtwarzanie zamiast rozpoznawania: 36 słów (12 umiarkowanie związanych z zagrożeniem, 12 powiązanych ze sobą nazw narzędzi, 12 niepowiązanych słów neutralnych), 30-sekundowe zadanie z cyframi i 90 s na wpisanie słów. Grupa porównuje odsetek odtworzonych słów każdego rodzaju, a dwa zestawy neutralne służą jako kontrola powiązania słów. Przewaga słów emocjonalnych nie jest obiecana. Jeszcze niezrealizowane: rozpoznawanie i dłuższe odroczenie."
        },
        color_continuous_report: {
            title: "Ciągłe odtwarzanie koloru (precyzja pamięci roboczej)",
            description: "Kolory trzeba utrzymać w pamięci i odnaleźć na kole barw. Zadanie uzupełnia wykrywanie zmian.",
            buildNote: "Zrealizowane z dwoma lub sześcioma kolorami: grupa porównuje średnie odchylenie na kole barw przy obu obciążeniach pamięci, z rozkładem błędów w przedziałach po 30 stopni. Odsetek zgadywania i pojemność nie są szacowane."
        },
        metamemory_font_size: {
            title: "Iluzja metapamięci (efekt wielkości czcionki)",
            description: "W sądach o uczeniu się słowa napisane dużą czcionką często dostają wyższe oceny. Mniej jasne jest, czy są też lepiej pamiętane.",
            buildNote: "Zrealizowane z 24 niemieckimi słowami, oceną po każdym słowie i jednym swobodnym odtwarzaniem. Grupa porównuje obie różnice."
        },
        proactive_retroactive_interference: {
            title: "Interferencja proaktywna i retroaktywna",
            description: "Dwie listy par słów mają wspólne słowa-wskazówki (A–B, potem A–C).",
            buildNote: "Zrealizowane jako krótka wersja z listami mieszanymi: dwie listy po 15 par, pokazane raz (po 4 s na parę), potem 20 słów-wskazówek, na które odpowiada się, wpisując słowo, najpierw z pierwszej listy, potem z drugiej. Dziesięć słów-wskazówek występuje na obu listach z różnymi drugimi słowami, a dziesięć tylko na jednej liście, do porównania. Grupa porównuje odsetek zapamiętanych słów. Interferencja retroaktywna (pierwsza lista) to spodziewany główny efekt, ale często potrzeba około 30 osób, żeby było ją wyraźnie widać. Interferencja proaktywna (druga lista) przy natychmiastowym odtwarzaniu jest często mała. Żaden z tych efektów nie jest obiecany."
        },
        retrieval_induced_forgetting: {
            title: "Zapominanie wywołane przypominaniem",
            description: "Najpierw uczenie się par kategoria–słowo, potem trzykrotne przypominanie sobie połowy słów z połowy kategorii. Końcowy test ze wskazówkami porównuje niećwiczone słowa z kategorii ćwiczonych z dobranymi słowami z kategorii niećwiczonych (na podstawie: Anderson, Bjork i Bjork, 1994).",
            buildNote: "Krótka wersja na zajęcia: 24 pary, 30 sekund przerwy i wskazówki złożone z kategorii i pierwszej litery. W jednej grupie często nie da się odróżnić efektu od zera."
        },
        semantic_priming_lexical_decision: {
            title: "Torowanie semantyczne w zadaniu decyzji leksykalnej",
            description: "Słowo czy pseudosłowo? Powiązane słowo torujące (lekarz → pielęgniarka) przyspiesza decyzję (Neely, 1977). Bodźce mogłyby pochodzić z projektu SPAML."
        },
        color_word_contingency: {
            title: "Uczenie się kontyngencji kolor–słowo",
            description: "Zadanie polega na określaniu koloru czcionki neutralnych słów. Każde słowo pojawia się przeważnie w jednym kolorze, a reakcje na częste połączenia stają się szybsze (Schmidt i in., 2007).",
            buildNote: "Krótkie pytanie na końcu sprawdza, czy ktoś zauważył tę zależność."
        },
        valence_contingency: {
            title: "Uczenie się kontyngencji walencji",
            description: "Ciągi liter bez znaczenia zapowiadają przeważnie słowa przyjemne albo przeważnie nieprzyjemne. Odpowiedzi na częste połączenia mogą stać się szybsze (Schmidt i De Houwer, 2012).",
            buildNote: "Zrealizowane jako zadanie na czas reakcji z czterema własnymi ciągami liter i sześcioma własnymi słowami (niemieckimi lub angielskimi, zależnie od języka urządzenia): 144 próby w trzech blokach. Główna wartość to dodatkowy czas przy rzadkich połączeniach w blokach 2 i 3, błędy mają osobną oś, a cztery pytania są kodowane według walencji, którą dany ciąg rzeczywiście zapowiadał (poprawka z 2019 roku). Zmiana oceny samych ciągów liter nie jest mierzona (nie udało się jej zreplikować: Gast, Richter i Ruszpel, 2020). Warunkowanie ewaluatywne to osobne zadanie."
        },
        evaluative_conditioning: {
            title: "Warunkowanie ewaluatywne",
            description: "Ocena neutralnych bodźców zmienia się, gdy łączy się je w pary z lubianymi lub nielubianymi.",
            buildNote: "Zrealizowane z sześcioma wymyślonymi nazwami i dwunastoma własnymi niemieckimi słowami: nazwy są oceniane przed 48 widocznymi połączeniami nazwy ze słowem i po nich (dwie nazwy ze słowami przyjemnymi, dwie z nieprzyjemnymi, dwie z neutralnymi, przydział zrównoważony w grupie). Potem następuje ocena słów i sześć pytań o pary. Grupa widzi zmianę oceny nazw łączonych ze słowami przyjemnymi minus nieprzyjemnymi, trzy linie przed–po i kontrolę słów."
        },
        classical_conditioning: {
            title: "Warunkowanie klasyczne",
            description: "Demonstracja nabywania i wygaszania z bodźcem warunkowym i bezwarunkowym, na ile pozwala na to telefon.",
            buildNote: "Zrealizowane wyłącznie jako jawne uczenie się oczekiwań: dwa własne kształty zapowiadają narysowaną gwiazdę z różną częstością (w 12 z 16 prób i w 4 z 16 prób), a potem gwiazda nie pojawia się po żadnym z nich. W każdej próbie ocenia się prawdopodobieństwo gwiazdy, a grupa widzi obie krzywe oczekiwań w sześciu etapach i końcową różnicę CS+ − CS−. Reakcje ciała nie są mierzone. Jeszcze niezrealizowane: warunkowanie fizjologiczne, ocena zdarzenia, testy hamowania i podgrupa, w której zdarzenie naprawdę nie zależy od kształtu (warunkowanie fizjologiczne nie jest planowane, bo wymaga pomiaru reakcji ciała)."
        },
        operant_conditioning: {
            title: "Warunkowanie sprawcze",
            description: "Demonstracja, jak rozkłady wzmocnień kształtują tempo reagowania.",
            buildNote: "Zrealizowane jako dwa stałe rozkłady z własnymi symbolami i punktami w grze: stałe proporcje (punkt za każde 8. naciśnięcie) i stałe odstępy czasu (punkt za pierwsze naciśnięcie po co najmniej 6 s), każdy dwa razy w czterech rundach po 75 s. Grupa widzi tempo naciskania dla każdej reguły, pierwsze i drugie zetknięcie z regułą oraz liczbę naciśnięć w odcinkach po 15 s, a każda osoba swoje krzywe skumulowane. Punkty to zaprogramowane konsekwencje, a nie potwierdzone wzmocnienia, i klasyczny kształt krzywych nie jest gwarantowany. Rozkłady zmienne (VR/VI) pozostają osobnym wariantem do zrealizowania."
        },
        habituation_generalisation: {
            title: "Habituacja, sensytyzacja, różnicowanie i generalizacja",
            description: "Podstawowe zjawiska uczenia się z drugiego kursu wprowadzającego.",
            buildNote: "Zrealizowane: różnicowanie i generalizacja z małym i dużym kołem. Po jednym zawsze pojawia się gwiazda, po drugim nigdy, a potem ocenia się oczekiwanie dla pięciu nowych, pośrednich wielkości. Grupa widzi gradient generalizacji. Habituacja i sensytyzacja doszły w v0.19.5 jako osobne zadanie z miarą behawioralną i warunkami porównawczymi (zobacz osobne życzenie)."
        },
        serial_reaction_time: {
            title: "Zadanie seryjnego czasu reakcji (utajone uczenie się sekwencji)",
            description: "Reakcje na powtarzającą się sekwencję pozycji stają się szybsze niż na losową: pamięć umiejętności bez świadomości sekwencji.",
            buildNote: "W katalogu od pierwszej wersji jako „Zadanie seryjnego czasu reakcji”, jedno z zadań podstawowych."
        },
        weather_prediction: {
            title: "Probabilistyczne uczenie się kategorii (zadanie z prognozą pogody)",
            description: "Karty ze wskazówkami zapowiadają deszcz lub słońce z pewnym prawdopodobieństwem. Dzięki informacji zwrotnej odsetek wyborów częstszej kategorii może rosnąć.",
            buildNote: "Zrealizowane jako prognoza pogody z czterema własnymi symbolami i własną tabelą 14 kombinacji: 112 przewidywań z informacją zwrotną w czterech blokach. Grupa widzi, jak często w każdym bloku wybierano częstszą kategorię, z linią dla każdej osoby, i osobno trafne przewidywania rzeczywistej pogody. Świadome reguły mogą mieć udział w wyniku: zadanie nie wyodrębnia pamięci utajonej."
        },
        iowa_gambling: {
            title: "Iowa Gambling Task",
            description: "Wybory między taliami kart o różnej strukturze zysków i strat. Przesunięcie w stronę korzystnych talii może świadczyć o uczeniu się na podstawie informacji zwrotnej.",
            buildNote: "Zrealizowane jako „Cztery talie”, własna dydaktyczna adaptacja na punkty: 100 swobodnych wyborów spośród czterech neutralnych talii z własnymi rozkładami punktów w cyklach po dziesięć kart (dwa typy niekorzystne i dwa korzystne, straty częste i rzadkie). Grupa widzi odsetek korzystnych wyborów w blokach po 20, z linią dla każdej osoby, i wybory według typu talii. Bez materiałów, norm i klinicznej analizy IGT2. Wzrost jest prawdopodobny, ale nie gwarantowany."
        },
        risky_lotteries: {
            title: "Ryzykowne loterie: awersja do ryzyka i efekt odbicia",
            description: "Wybory między pewną kwotą a loterią o tej samej wartości oczekiwanej (w 50, 75 lub 90 na 100 przypadków), dla wyobrażonych zysków i tych samych kwot jako strat (na podstawie: Kahneman i Tversky, 1979).",
            buildNote: "Wiele osób przy zyskach częściej wybiera pewną kwotę, a przy stratach częściej loterię. W jednej grupie widać to jako różnicę, nie zawsze jako większość. Awersja do strat, małe prawdopodobieństwa i prawdziwe pieniądze nie są uwzględnione."
        },
        multi_attribute_mouselab: {
            title: "Decyzje wieloatrybutowe z wyszukiwaniem informacji (Mouselab)",
            description: "Opcje z kilkoma atrybutami ukrytymi za polami, które odsłania się po jednym.",
            buildNote: "Zrealizowane jako cztery wybory pokoju we wspólnym mieszkaniu: dwa razy spośród dwóch i dwa razy spośród pięciu pokoi. Każdy pokój ma cztery zakryte informacje (czynsz, dojazd, wielkość, światło), które odsłania się naciśnięciem. Grupa widzi, jaką część informacji odsłonięto przy dwóch i przy pięciu pokojach i w jakim kierunku przebiegało wyszukiwanie (wskaźnik wyszukiwania Payne’a obok jego wartości dla kolejności losowej)."
        },
        availability: {
            title: "Heurystyka dostępności",
            description: "Oceny częstości zależą od tego, jak łatwo przychodzą na myśl przykłady.",
            buildNote: "Zrealizowane jako łatwość przypominania (na podstawie: Schwarz i in., 1991, w krótkiej wersji): każda osoba przypomina sobie trzy lub osiem własnych codziennych sytuacji (liczba przydzielona losowo), a potem ocenia siebie i łatwość przypominania. Nie jest to szacowanie, jak często coś się zdarza."
        },
        representativeness: {
            title: "Heurystyka reprezentatywności",
            description: "Oceny prawdopodobieństwa zależą od podobieństwa do stereotypu, a nie od częstości bazowych (na przykład problem Lindy).",
            buildNote: "Zrealizowane jako dwa przypadki z koniunkcją i dwa z częstością bazową, z losowym przydziałem proporcji 30 lub 70 na 100."
        },
        anchoring: {
            title: "Zakotwiczenie",
            description: "Arbitralnie podana liczba przesuwa późniejsze oszacowania w swoją stronę.",
            buildNote: "Zrealizowane jako cztery pytania o oszacowanie z losowym przydziałem niskiej lub wysokiej kotwicy."
        },
        illusory_truth: {
            title: "Efekt iluzji prawdy",
            description: "Stwierdzenia widziane wcześniej częściej uznaje się za prawdziwe niż nowe.",
            buildNote: "Zrealizowane z 24 niemieckimi stwierdzeniami o astronomii: najpierw ocenia się 12 z nich pod względem tego, czy są interesujące, a potem wszystkie 24 pod względem prawdziwości. Grupa porównuje powtórzone i nowe stwierdzenia fałszywe, prawdziwe osobno, a po pokazaniu wyników sprawdza fakty."
        },
        mere_exposure: {
            title: "Efekt samej ekspozycji",
            description: "Bodźce pokazane wielokrotnie podobają się bardziej niż nowe.",
            buildNote: "Zrealizowane z dwunastoma własnymi abstrakcyjnymi kształtami: każda osoba widzi cztery z nich po osiem razy, cztery po dwa razy, a czterech wcale, i potem ocenia wszystkie. Trzy rotacje materiału równoważą przydział kształtów do częstości pokazywania, a grupa porównuje oceny podobania się kształtów pokazanych osiem razy i niepokazanych wcześniej."
        },
        assumed_similarity: {
            title: "Zakładane podobieństwo",
            description: "Ludzie zakładają, że inni podzielają ich postawy i upodobania w większym stopniu, niż jest naprawdę.",
            buildNote: "Zrealizowane jako efekt fałszywej powszechności (false consensus effect) z czterema codziennymi pytaniami o upodobania: po każdym własnym wyborze między opcją A i opcją B szacuje się odsetek wyborów A w swojej grupie. Grupa porównuje dla każdego pytania oszacowania osób, które wybrały A, i osób, które wybrały B, a rzeczywisty odsetek jest pokazany jako linia."
        },
        framing_loss_aversion: {
            title: "Ramowanie i awersja do strat (problem choroby azjatyckiej)",
            description: "Te same opcje opisane jako zyski albo jako straty prowadzą do różnych wyborów.",
            buildNote: "Zrealizowane jako ramowanie w wyborze ryzykownym z losowym przydziałem wersji „zyski” lub „straty”. Sama awersja do strat pozostaje modułem na później."
        },
        endowment: {
            title: "Efekt posiadania",
            description: "Kto ma jakiś przedmiot, żąda za niego więcej, niż inni chcą zapłacić.",
            buildNote: "Zrealizowane jako hipotetyczne wyceny w przeglądarce: każda osoba wyobraża sobie, że sprzedaje albo kupuje ten sam notes, a grupa porównuje mediany cen, z liczbą odpowiedzi każdego rodzaju w obu rolach. Na później pozostają: tryb z prawdziwymi przedmiotami (zatrzymanie lub zamiana notesów i długopisów naprawdę otrzymanych w prezencie) i osobna miara podobania się dla efektu samego posiadania (mere ownership)."
        },
        temporal_discounting: {
            title: "Dyskontowanie odroczonych nagród",
            description: "Wybory między mniejszą nagrodą teraz a większą później; krzywa dyskontowania dla grupy."
        },
        expected_value_paradoxes: {
            title: "Paradoksy wartości oczekiwanej i wybory nieprzechodnie",
            description: "Problemy decyzyjne, w których preferencje naruszają zasadę oczekiwanie × wartość lub są nieprzechodnie (na przykład paradoks Allais).",
            buildNote: "Zrealizowane jako dwa osobne zadania. „Dwa wybory” to paradoks Allais z jednym pytaniem sprawdzającym zrozumienie i dwoma hipotetycznymi wyborami loterii (grupa widzi 3 × 3 kombinacje odpowiedzi, klasyczny wzorzec A i D obok odwrotnej zmiany B i C oraz omówienie na tych samych 100 przypadkach, a dopiero potem oczekiwane wartości pieniężne). „Powtarzane wybory w parach” to osobny wariant dotyczący nieprzechodniości (na podstawie: Tversky, 1969)."
        },
        transitive_reasoning: {
            title: "Wnioskowanie przechodnie",
            description: "Wnioskowanie o relacjach porządku (A jest wyższe niż B, B jest wyższe niż C); efekt dystansu symbolicznego w czasach reakcji.",
            buildNote: "Zrealizowane jako wnioskowanie przechodnie z sześcioma wymyślonymi nazwami: z informacją zwrotną ćwiczy się tylko sąsiednie pary, aż do osiągnięcia kryterium uczenia się, a potem bez informacji zwrotnej sprawdza się niećwiczone pary wewnętrzne. Grupa widzi poprawność dla par wewnętrznych w podgrupach według kryterium, odległość w kolejności i porównanie czasów."
        },
        wason_selection: {
            title: "Zadanie selekcyjne Wasona",
            description: "Cztery karty i reguła: które karty trzeba odwrócić, żeby sprawdzić regułę?",
            buildNote: "Zrealizowane jako dwa problemy w stałej kolejności: najpierw klasyczna reguła z samogłoską (Wason, 1966), tutaj ze znanymi z podręczników kartami E, K, 4 i 7, a potem reguła z napojami o tej samej formie „jeśli…, to…”, na podstawie pracy: Griggs i Cox (1982) („jeśli osoba pije piwo, to musi mieć co najmniej 18 lat”). Pytanie na końcu dotyczy tego, czy zadanie było już znane. Grupa widzi odsetek osób, które wybrały dokładnie dwie potrzebne karty, wybierane karty i różnicę między regułami, także w podziale według odpowiedzi na to pytanie. Odpowiedź nie wchodzi do wyniku grupy, jeśli podczas rozwiązywania strona była w tle przez 5 s lub dłużej. Wynik jest wiarygodny, dopóki grupa nie zna tego zadania z innych zajęć."
        },
        emotional_stroop: {
            title: "Emocjonalne zadanie Stroopa",
            description: "Nazywanie koloru czcionki słów negatywnych i neutralnych.",
            buildNote: "Zrealizowane tylko ze słowami, jako emocjonalne zadanie Stroopa z czterema polami kolorów: 96 odpowiedzi w czterech blokach, w każdym bloku jeden zestaw sześciu własnych słów bez danych normatywnych (dwa zestawy słów negatywnych lub związanych z zagrożeniem, dwa z nazwami neutralnych przedmiotów), w zrównoważonej kolejności bloków. Na urządzeniach z językiem niemieckim pojawiają się słowa niemieckie, na pozostałych angielskie o tej samej strukturze. Grupa widzi czasy reakcji dla obu rodzajów słów, z linią dla każdej osoby, i różnicę między nimi, która w krótkiej rundzie na zajęciach może być mała lub może jej nie być. Jeszcze niezrealizowane: wersja z twarzami i słowami oraz wersja z obrazami."
        },
        emotional_dot_probe: {
            title: "Emocjonalne zadanie dot-probe",
            description: "Bodziec docelowy pojawia się w miejscu, w którym był bodziec emocjonalny albo neutralny. Różnicę czasów reakcji odczytuje się jako tendencyjność uwagi.",
            buildNote: "Zrealizowane jako „Dwa słowa i kropka”, demonstracja metody z parami słów: słowo negatywne i neutralne tej samej długości, a potem kropka w miejscu jednego z nich, 96 prób w dwóch blokach. Grupa porównuje czasy reakcji, różnice u poszczególnych osób i wartości z obu bloków, bo takie wskaźniki różnicowe są znane z niskiej rzetelności. Zadanie nie daje diagnozy i nie obiecuje efektu. Jeszcze niezrealizowane: wersje z obrazami i z twarzami."
        },
        emotional_attentional_blink: {
            title: "Mrugnięcie uwagowe z bodźcami emocjonalnymi",
            description: "Mrugnięcie uwagowe, w którym drugi cel jest emocjonalny albo neutralny.",
            buildNote: "Zrealizowane w wersji ze słowami, jako „Dwa wyróżnione słowa”: szybki ciąg 18 słów z dwoma jasnymi słowami docelowymi. Drugie, negatywne emocjonalnie lub neutralne, pojawia się 3 lub 8 pozycji po pierwszym. Potem każde z nich wybiera się spośród czterech możliwości. Grupa porównuje poprawność drugiego słowa przy poprawnie podanym pierwszym (negatywne minus neutralne) dla obu odstępów. Własne niemieckie i angielskie listy słów, bez danych normatywnych. Czy widać przewagę słów emocjonalnych i czy zmienia się ona z odstępem, pozostaje pytaniem otwartym. Jeszcze niezrealizowane: wersja z obrazami i emocjonalny dystraktor (emotion-induced blindness)."
        },
        emotional_visual_search: {
            title: "Przeszukiwanie wzrokowe z twarzami emocjonalnymi",
            description: "Szukanie jednej twarzy wśród innych twarzy.",
            buildNote: "Zrealizowane jako „Czy jest ta twarz?” z trzema własnymi schematycznymi rysunkami twarzy: cel o wyglądzie przyjaznym albo gniewnym wśród twarzy neutralnych, 4 lub 8 twarzy, cel jest albo go nie ma. Grupa porównuje czasy szukania obu rysunków. Rysunki różnią się wygięciem ust i kierunkiem brwi, więc kierunek różnicy dotyczy tylko tych rysunków i nie świadczy o ogólnej przewadze zagrożenia ani przyjazności. Jeszcze niezrealizowane: wersja ze zdjęciami twarzy (z wyjaśnionymi prawami, doborem osób i wyrównanymi cechami obrazu)."
        },
        approach_avoidance: {
            title: "Zadanie dążenie–unikanie",
            description: "Przybliżanie lub odsuwanie bodźców pozytywnych i negatywnych.",
            buildNote: "Zrealizowane w wersji ze słowami, z odpowiedziami klawiszami lub dotykiem: słowa pozytywne i negatywne przybliża się (rosną) albo odsuwa (maleją) według reguły, która zmienia się między dwoma etapami. Grupa porównuje szybkość przy obu regułach. To adaptacja ekranowa bez obrazów i bez joysticka: powiększanie i zmniejszanie zastępują ruch przyciągania i odpychania, a różnica między regułami nie jest obiecana. Jeszcze niezrealizowane: wersja z obrazami lub z joystickiem."
        },
        affective_priming: {
            title: "Torowanie afektywne (ewaluatywne)",
            description: "Dwa bodźce o pozytywnej lub negatywnej walencji, jeden po drugim: słowa lub obrazy. Drugi jest szybciej klasyfikowany jako pozytywny lub negatywny, gdy pierwszy miał tę samą walencję.",
            buildNote: "Zrealizowane ze słowami: stały zestaw niemieckich słów, przypisanie klawiszy zrównoważone w grupie."
        },
        iat: {
            title: "Test Utajonych Skojarzeń (IAT)",
            description: "Sortowanie z połączonymi kategoriami (Greenwald i in., 1998). Różnica czasów reakcji między dwoma połączeniami to efekt IAT.",
            buildNote: "Zrealizowane z kwiatami i owadami: standardowa procedura w siedmiu etapach ze stałym zestawem niemieckich słów, wskaźnik D z poprawką na błędy, kolejność początkowa i strony zrównoważone w grupie."
        },
        affect_misattribution: {
            title: "Procedura błędnej atrybucji afektu (AMP)",
            description: "Po krótko pokazanym obrazie pojawia się neutralny znak, który ocenia się jako przyjemny lub nieprzyjemny. Walencja obrazu wpływa na tę ocenę (Payne i in., 2005).",
            buildNote: "Zrealizowane z 24 zdjęciami z bazy OASIS, szarym kwadratem jako neutralnym bodźcem torującym i 68 własnymi abstrakcyjnymi znakami: 60 ocen, a grupa widzi odsetki ocen „przyjemny” po pozytywnych, szarych i negatywnych bodźcach torujących."
        },
        oddball: {
            title: "Zadanie oddball",
            description: "Rzadki bodziec docelowy wśród częstych bodźców standardowych. Reakcje na rzadkie zdarzenie są zwykle wolniejsze i częściej błędne.",
            buildNote: "Zrealizowane w wersji behawioralnej z wyborem spośród dwóch możliwości: dwa kształty, kwadrat i romb, każdy z własnym klawiszem. W każdej części jeden kształt jest rzadki, w drugiej części ten drugi, więc ten sam kształt porównuje się jako rzadki i jako częsty. Bez EEG (bez P300). Pozorne wydłużenie rzadkich bodźców (czasowy efekt oddball) nie jest zrealizowane."
        },
        response_priming: {
            title: "Torowanie reakcji strzałkami",
            description: "Tuż przed dużą strzałką docelową na krótko pojawia się mała strzałka. Odpowiedź na dużą strzałkę jest szybsza, gdy mała wskazuje w tę samą stronę, niż gdy wskazuje w przeciwną, często nawet wtedy, gdy wzór z linii sprawia, że małą strzałkę trudno zobaczyć.",
            buildNote: "Zrealizowane z własnymi podwójnymi strzałkami i wzorami z linii: małe strzałki widoczne i maskowane. Przy maskowanych duża strzałka pojawia się razem ze wzorem albo, eksploracyjnie, dopiero po nim, a wtedy różnica może się odwrócić (negatywny efekt zgodności). Krótka część z rozpoznawaniem pokazuje, na ile widoczne były małe strzałki."
        },
        prior_entry: {
            title: "Prior entry (oceny kolejności i równoczesności)",
            description: "Dwa kształty pojawiają się prawie jednocześnie, jeden z nich w ramce, która tuż wcześniej została na chwilę wyróżniona. Ten w wyróżnionej ramce zwykle wydaje się pojawiać pierwszy.",
            buildNote: "Mierzone dwoma sposobami na tych samych obrazach: który kształt pojawił się pierwszy (ocena kolejności) i czy oba pojawiły się jednocześnie (ocena równoczesności). Oba sposoby mogą dać różne oszacowania przesunięcia. Tylko bodźce wzrokowe; wyróżnienie nie zapowiada kolejności."
        },
        inattentional_blindness: {
            title: "Ślepota pozauwagowa",
            description: "Podczas liczenia, ile razy poruszające się kształty jednego koloru dotykają brzegu pola, wiele osób nie zauważa niespodziewanego, dobrze widocznego obiektu.",
            buildNote: "Zrealizowane z własnymi poruszającymi się kształtami, na podstawie układu z pracy: Most i in. (2001). Połowa grupy liczy odbicia kształtów jednego koloru, druga połowa odbicia kształtów drugiego, a potem porównuje się, ile osób w każdej podgrupie zauważyło obiekt."
        },
        change_blindness: {
            title: "Ślepota na zmiany (paradygmat migotania)",
            description: "Scena pojawia się na przemian ze zmienioną wersją (jeden obiekt znika i pojawia się znowu), z krótkim szarym pustym ekranem pomiędzy nimi lub bez niego. Z pustym ekranem znalezienie zmiany trwa zwykle wiele sekund, bez niego zmiana od razu rzuca się w oczy.",
            buildNote: "Zrealizowane z dwunastoma własnymi rysunkami scen. Zmiany obiektów centralnych i drugorzędnych szczegółów są porównywane opisowo."
        },
        psychological_refractory_period: {
            title: "Psychologiczny okres refrakcji (PRP)",
            description: "Dwa zadania w krótkim odstępie (kształt, a potem strzałka, na każde odpowiada się inną ręką). Im krótszy odstęp między nimi, tym wolniejsza odpowiedź w drugim: centralne wąskie gardło przy wykonywaniu dwóch zadań naraz.",
            buildNote: "Zrealizowane z dwoma zadaniami wzrokowymi. Wersja z dźwiękiem nie jest zrealizowana."
        },
        posner_central_arrow: {
            title: "Zadanie Posnera ze strzałką centralną (uwaga endogenna)",
            description: "Zadanie Posnera z centralną strzałką zamiast peryferycznego błysku, żeby obok odruchowego przesuwania uwagi pokazać dowolne (endogenne).",
            buildNote: "Zrealizowane jako ustawienie zadania Posnera (rodzaj wskazówki: centralna (strzałka)): krzyżyk zmienia się w strzałkę, która jest widoczna aż do odpowiedzi, 64 próby bez neutralnych, a instrukcja podaje regułę. Ustawieniem domyślnym pozostaje peryferyczny błysk. Sesje ze strzałką nie wchodzą do rankingu i nie są porównywane z sesjami z błyskiem."
        },
        snarc: {
            title: "Efekt SNARC",
            description: "Ocena parzystości cyfr lewym i prawym klawiszem: w porównaniu z drugą stroną odpowiedzi na małe liczby są szybsze po lewej, a na duże po prawej, jakby liczby leżały na umysłowej osi liczbowej.",
            buildNote: "Zrealizowane z cyframi 1–9 (bez 5): 160 ocen w dwóch połowach z zamianą stron (klawisze F i J albo dwa kciuki na telefonie), nachylenie SNARC dla każdej osoby i jako średnia grupy. Zadanie nie pyta o ręczność ani o kierunek czytania."
        },
        redundant_target: {
            title: "Efekt redundantnego celu (redundant target effect)",
            description: "Proste reakcje na jedną kropkę lub na dwie kropki naraz. Na dwie kropki reaguje się trochę szybciej.",
            buildNote: "W katalogu jako „Reagowanie na kropki”."
        },
        gabor_psychophysics: {
            title: "Bodźce Gabora (progi kontrastu i orientacji)",
            description: "Psychofizyczna procedura schodkowa z bodźcami Gabora: próg wykrywania lub rozróżniania w grupie.",
            buildNote: "Zrealizowane ze stałymi poziomami kontrastu: sześć nominalnych kontrastów obrazu od 1 do 32%, 60 krótko pokazanych wzorów pochylonych w lewo lub w prawo i krzywa poprawnych odpowiedzi grupy z liniami 50% i 75%. Jeszcze niezrealizowane: próg orientacji (małe kąty przy dobrze widocznym kontraście) i adaptacyjna procedura schodkowa."
        },
        visual_masking: {
            title: "Maskowanie wzrokowe",
            description: "Po bodźcu docelowym, z różnym opóźnieniem, pojawia się maska. Wynik pokazuje, jak rozpoznawanie zależy od tego opóźnienia.",
            buildNote: "Zrealizowane jako maskowanie wsteczne wzorem: krótko pokazana litera T zwrócona w jednym z czterech kierunków, własna maska z linii w tym samym miejscu 0, 50 lub 150 ms po zniknięciu T i warunek kontrolny bez maski. Grupa porównuje poprawne rozpoznania. Jeszcze niezrealizowane: maskowanie w przód i metakontrast."
        },
        line_bisection: {
            title: "Bisekcja linii (pseudozaniedbywanie, ang. pseudoneglect)",
            description: "Zaznaczanie środka poziomych linii na ekranie dotykowym. Osoby zdrowe zaznaczają go nieco za daleko w lewo.",
            buildNote: "Zrealizowane jako „Zaznacz środek”: 24 linie o trzech długościach w dwóch położeniach na stałym polu, zaznaczane jednym kliknięciem lub dotknięciem (mysz, touchpad, rysik lub palec), z przyciskiem startu na przemian po lewej i po prawej. Grupa widzi odchylenie każdej osoby ze znakiem, w % długości linii, wokół linii zerowej, średnią grupy, trzy długości i bezwzględną niedokładność. Jeszcze niezrealizowane: wersja na klawiaturę (suwak z własnym punktem początkowym)."
        },
        cancellation_task: {
            title: "Zadanie skreślania",
            description: "Trzeba znaleźć wszystkie cele wśród dystraktorów i je nacisnąć, a nie przekreślić. Widać ścieżkę przeszukiwania i pominięcia, jak w testach zaniedbywania stronnego.",
            buildNote: "Zrealizowane jako „Skreśl kółka”: dwa własne pola po 60 kółek podobnych do pierścieni Landolta (cele to 20 kółek otwartych u góry). Każdy cel i każde skreślenie to jedno naciśnięcie, a powroty są liczone osobno. Grupa widzi odsetki trafień, pominięcia po lewej i po prawej, stronę, od której zaczęło się szukanie, i mapę pól, a każda osoba własną ponumerowaną ścieżkę wyborów (nie jest to ścieżka ruchów oczu). To nie jest arkusz kliniczny i nie ma norm. Sensitive Neglect Test (Reinhart, Leonhard i Kerkhoff, 2016), trudniejszy wariant, który jest wyzwaniem także dla studentów i studentek, nie wchodzi w skład zadania."
        },
        rotation_error_by_angle: {
            title: "Rotacja mentalna: odsetek błędów dla każdego kąta",
            description: "Zadania z rotacją podają medianę czasu reakcji dla każdego kąta i nachylenie. Dla każdego kąta powinny podawać także odsetek błędów.",
            buildNote: "Oba zadania z rotacją pokazują teraz błędy dla każdego kąta: na stronie z wynikiem, jako wykres pod krzywą RT w panelu sesji i na ekranie w sali oraz dla każdej osoby w pliku CSV."
        },
        between_subjects: {
            title: "Schematy międzygrupowe",
            description: "Losowy przydział osób z jednej sesji do dwóch lub więcej wersji zadania, z porównaniem podgrup w panelu sesji.",
            buildNote: "Po raz pierwszy użyte w zadaniu z ramowaniem. Serwer równoważy też wersje materiału i kolejności w innych nowych zadaniach."
        },
        digit_span_two_per_length: {
            title: "Zakres pamięci cyfr: dwa ciągi każdej długości",
            description: "Opcja pokazywania każdej długości ciągu dwa razy, jak w standardowej procedurze testu zakresu pamięci cyfr."
        },
        results_by_device: {
            title: "Wyniki łącznie lub według urządzenia",
            description: "Panel sesji pokazuje wyniki grupy łącznie albo osobno dla laptopów i komputerów stacjonarnych oraz dla telefonów, gdy dla danego rodzaju urządzeń jest co najmniej pięć podejść nadających się do analizy."
        },
        laptop_large_view: {
            title: "Więcej miejsca dla zadań na laptopach",
            description: "Instrukcja, pole zadania i wyniki wykorzystują szerokość ekranu laptopa.",
            buildNote: "Wielkości bodźców, odległości i czasy w zadaniu pozostają stałe. To one określają eksperyment, dlatego nie zmieniają się razem z rozmiarem okna."
        },
        habituation_sensitisation: {
            title: "Habituacja i sensytyzacja",
            description: "Pozostała część życzenia dotyczącego podstawowych zjawisk uczenia się, zrealizowana jako miara behawioralna bez aparatury: jak bardzo kształt na brzegu ekranu, nieistotny dla zadania, spowalnia odpowiedź na małą strzałkę na środku.",
            buildNote: "Część 1 powtarza ten sam kształt (grupa widzi, jak maleje spowolnienie, co może częściowo wynikać też z lepszego wyczucia czasu). Część 2 wprowadza nowy kształt w nowych miejscach (specyficzność bodźca). Część 3 porównuje dużą i małą, nieszkodliwą plamę przed znanym już kształtem (eksploracyjnie; zadanie nie pozwala oddzielić dyshabituacji od sensytyzacji). Bez miar fizjologicznych, bez dźwięków, bez bodźca wywołującego przestrach, a także bez samorzutnego odnowienia reakcji i habituacji długotrwałej."
        }
    }
}
