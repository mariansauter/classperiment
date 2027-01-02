import type { FeatureRequestOverlay } from "./types"

export const overlay: FeatureRequestOverlay = {
    areas: {
        memory: {
            label: "Emlékezet"
        },
        language: {
            label: "Nyelv"
        },
        learning: {
            label: "Tanulás és kondicionálás"
        },
        decision: {
            label: "Ítéletalkotás és döntéshozatal",
            note: "E hatások közül sok két olyan csoport összehasonlításán alapul, amelyek egy probléma különböző változatait látják. Ehhez a személyek közötti elrendezés kell, amely a platform funkciói között szerepel."
        },
        emotion: {
            label: "Érzelem és motiváció",
            note: "Többnyire kognitív paradigmák érzelmi ingerekkel. A képekhez licencelt vagy saját készítésű ingeranyag kell; több érzelmi képkészlet Creative Commons-licenccel érhető el."
        },
        social: {
            label: "Társas megismerés"
        },
        attention: {
            label: "Figyelem és kognitív kontroll"
        },
        perception: {
            label: "Észlelés, téri megismerés és neuropszichológia"
        },
        platform: {
            label: "A platform funkciói"
        }
    },
    entries: {
        serial_position: {
            title: "Szeriális pozíciós görbe (szabad felidézés)",
            description: "Megjelenik egy szólista, amelyet utána tetszőleges sorrendben kell felidézni. A listabeli hely szerinti felidézés az elsőbbségi és az újdonsági hatást mutatja."
        },
        sperling_partial_report: {
            title: "Sperling-féle részleges beszámolás (ikonikus emlékezet)",
            description: "Egy betűmátrix egy pillanatra felvillan, majd egy jelzőinger kijelöli az egyik sort. A részleges beszámolás azt mutatja, hogy több betű volt elérhető, mint amennyire a teljes beszámolás utal.",
            buildNote: "A jelzőinger két késleltetésének összehasonlításaként készült el: 3 × 4-es betűmátrix körülbelül 50 ms-ig, majd egy sorra mutató nyíl azonnal vagy 1 másodperc után. A kurzus a jó helyen megadott betűk számát veti össze. A teljes beszámolás és a hangjelzés még hiányzik."
        },
        drm_false_memory: {
            title: "Roediger–McDermott-féle szólisták (hamis emlékek)",
            description: "A résztvevők egymáshoz kapcsolódó szavak listáit tanulják meg. A felismerési tesztben sokan biztosak benne, hogy látták a kritikus szót, pedig az nem szerepelt a listán.",
            buildNote: "Négy saját, német nyelvű tematikus listával készült el. Mindenki két listát tanul meg, a kurzus pedig összeveti, milyen gyakran ismerik fel tévesen a soha be nem mutatott témaszavakat a hozzájuk tartozó lista után és anélkül."
        },
        schema_scene_memory: {
            title: "Sémavezérelt jelenetemlékezet",
            description: "Ha rövid ideig nézünk egy jelenetet (egy irodát, egy konyhát), a sémába illő tárgyakra akkor is emlékszünk, ha nem is voltak ott.",
            buildNote: "Két saját irodaképpel készült el: mindenki az egyiket látja 30 másodpercig, a kurzus pedig a hiányzó, irodára jellemző tárgyak és a hiányzó szokatlan tárgyak téves felismerését veti össze."
        },
        emotional_memory: {
            title: "Érzelmi emlékezet (szólista felismerése)",
            description: "Egy megtanult lista érzelmi és semleges szavainak felidézése.",
            buildNote: "Felismerés helyett azonnali szabad felidézésként készült el: 36 szó (12 mérsékelten fenyegető szó, 12 összetartozó szerszámnév, 12 össze nem függő semleges szó), egy 30 másodperces számjegyes feladat, majd 90 másodperc a szavak beírására. A kurzus a felidézett szavak arányát veti össze szócsoportonként; a két semleges szócsoport a szavak közötti kapcsolat kontrollja. Nem ígérjük, hogy az érzelmi szavak előnyben lesznek. A felismerés és a hosszabb késleltetés még hiányzik."
        },
        color_continuous_report: {
            title: "Folytonos színfelidézés (a munkamemória pontossága)",
            description: "A résztvevők színeket jegyeznek meg, majd egy színkörön újra kiválasztják őket. A változásészlelési feladat kiegészítése.",
            buildNote: "Két vagy hat színnel készült el: a kurzus a színkörön mért átlagos eltérést veti össze a két emlékezeti terhelés mellett, 30 fokos sávokra bontott hibaprofillal. Találgatási arányt és kapacitást nem becslünk."
        },
        metamemory_font_size: {
            title: "Metamemória-illúzió (a betűméret hatása)",
            description: "A nagy betűvel írt szavak gyakran magasabb tanulási ítéletet kapnak. Az kevésbé világos, hogy jobban is emlékszünk-e rájuk.",
            buildNote: "24 német szóval készült el, minden szó után értékeléssel, a végén egy szabad felidézéssel. A kurzus mindkét különbséget összeveti."
        },
        proactive_retroactive_interference: {
            title: "Proaktív és retroaktív interferencia",
            description: "Két szópárlista közös hívószavakkal (A–B, majd A–C).",
            buildNote: "Rövid változatként készült el, kevert listákkal: két, egyenként 15 szópárból álló lista egyszer jelenik meg (páronként 4 másodpercig), majd 20 hívószóra kell beírni a választ, először az első, aztán a második lista alapján. Tíz hívószó mindkét listán szerepel, más-más második szóval, tíz pedig az összehasonlítás kedvéért csak az egyiken. A kurzus a felidézett szavak arányát veti össze. A várható fő hatás a retroaktív interferencia (első lista), de gyakran körülbelül 30 fő kell ahhoz, hogy világosan kirajzolódjon; a proaktív interferencia (második lista) azonnali felidézésnél gyakran kicsi. Egyik hatást sem ígérjük."
        },
        retrieval_induced_forgetting: {
            title: "Előhívás indukálta felejtés",
            description: "A résztvevők kategória–szó párokat tanulnak, majd a kategóriák felében a szavak felét háromszor előhívják. A hívószavas zárótesztben a gyakorolt kategóriák nem gyakorolt szavait vetjük össze a nem gyakorolt kategóriák hasonló szavaival (Anderson, Bjork és Bjork, 1994 nyomán).",
            buildNote: "Rövid tantermi változat 24 szópárral, 30 másodperces késleltetéssel, támpontként a kategóriával és a szó első betűjével. Egyetlen kurzus adataiban a hatás gyakran nem különíthető el a nullától."
        },
        semantic_priming_lexical_decision: {
            title: "Szemantikus előfeszítés lexikális döntési feladatban",
            description: "Szó vagy álszó? Egy jelentésben kapcsolódó előfeszítő szó (orvos → ápoló) gyorsítja a döntést (Neely, 1977). Az ingerek a SPAML-projektből származhatnának."
        },
        color_word_contingency: {
            title: "Szín–szó kontingencia tanulása",
            description: "A hallgatók semleges szavak betűszínét sorolják be. Minden szó többnyire ugyanabban a színben jelenik meg, és a gyakori párosításokra egyre gyorsabb a válasz (Schmidt és mtsai., 2007).",
            buildNote: "A végén egy rövid kérdésből kiderül, észrevette-e valaki az összefüggést."
        },
        valence_contingency: {
            title: "Valenciakontingencia tanulása",
            description: "Értelmetlen betűsorok többnyire kellemes vagy többnyire kellemetlen szavakat jeleznek előre. A gyakori kombinációkra gyorsabbá válhat a válasz (Schmidt és De Houwer, 2012).",
            buildNote: "Reakcióidő-feladatként készült el négy saját betűsorral és hat saját szóval (németül vagy angolul, az eszköz nyelvétől függően): 144 próba három blokkban. A fő mutató a ritka kombinációk többletideje a 2. és a 3. blokkban; a hibák külön tengelyen szerepelnek. Négy kérdés válaszait aszerint kódoljuk, hogy az adott betűsor ténylegesen milyen valenciát jelzett előre (a 2019-es helyesbítés). A feladat nem méri, változik-e maguknak a betűsoroknak az értékelése (ez Gast, Richter és Ruszpel 2020-as vizsgálatában nem ismétlődött meg); az evaluatív kondicionálás külön feladat."
        },
        evaluative_conditioning: {
            title: "Evaluatív kondicionálás",
            description: "Ha semleges ingereket kedvelt vagy nem kedvelt ingerekkel párosítunk, megváltozik a semleges ingerek értékelése.",
            buildNote: "Hat kitalált névvel és tizenkét saját német szóval készült el. A hallgatók 48 látható név–szó párosítás előtt és után értékelik a neveket (két név kellemes, két név kellemetlen, két név semleges szavakkal jár együtt, a kurzuson belül kiegyensúlyozva), majd a szavakat is, és hat kérdésre válaszolnak a párosításokról. A kurzus azt látja, mennyivel változott jobban a kellemes szavakkal párosított nevek értékelése, mint a kellemetlenekkel párosítottaké, továbbá három előtte–utána vonalat és a szavak ellenőrzését."
        },
        classical_conditioning: {
            title: "Klasszikus kondicionálás",
            description: "Az elsajátítás és a kioltás bemutatása feltételes és feltétlen ingerrel, amennyire ezt egy telefon megengedi.",
            buildNote: "Csak explicit elvárástanulásként készült el: két saját alakzat eltérő gyakorisággal jelez előre egy rajzolt csillagot (16 próbából 12, illetve 16 próbából 4 alkalommal), majd a csillag mindkettő után elmarad. A hallgatók minden próbában megbecsülik a csillag valószínűségét, a kurzus pedig a két elvárásgörbét látja hat szakaszon át, valamint a késői CS+ − CS− különbséget. Testi reakciókat a feladat nem mér. Még hiányzik a fiziológiai kondicionálás, a kimenetel értékelése, a gátlás vizsgálata és egy olyan csoport, amelyben a kimenetel valóban nem kontingens (a fiziológiai kondicionálást nem tervezzük, mert testi mérés kellene hozzá)."
        },
        operant_conditioning: {
            title: "Operáns kondicionálás",
            description: "Bemutató arról, hogyan alakítják a megerősítési tervek a válaszok gyakoriságát.",
            buildNote: "Két rögzített megerősítési tervvel készült el, saját szimbólumokkal és játékpontokkal: rögzített arány (pont minden 8. gombnyomásért) és rögzített intervallum (pont az első gombnyomásért legalább 6 másodperc elteltével), mindkettő kétszer, négy 75 másodperces fordulóban. A kurzus szabályonként látja a gombnyomások gyakoriságát, az első és a második alkalmat, valamint a gombnyomásokat 15 másodperces szakaszonként; a hallgatók a saját kumulatív görbéiket látják. A pontok programozott következmények, nem igazolt megerősítők, és a klasszikus görbeformák nem garantáltak. A változó tervek (VR/VI) külön változatként még hiányoznak."
        },
        habituation_generalisation: {
            title: "Habituáció, szenzitizáció, diszkrimináció és generalizáció",
            description: "A bevezető tárgy második félévének alapvető tanulási jelenségei.",
            buildNote: "Elkészült a diszkrimináció és a generalizáció egy kis és egy nagy körrel: az egyiket mindig csillag követi, a másikat soha, utána a hallgatók öt új, közbülső méretnél becsülik meg, mennyire várják a csillagot. A kurzus a generalizációs gradienst látja. A habituáció és a szenzitizáció később (v0.19.5) külön feladatként készült el, viselkedéses mutatóval és összehasonlító feltételekkel (lásd a külön kívánságot)."
        },
        serial_reaction_time: {
            title: "Szeriális reakcióidő-feladat (implicit sorozattanulás)",
            description: "A helyek ismétlődő sorozatára idővel gyorsabb lesz a válasz, mint egy véletlenszerűre: készségemlékezet a sorozat tudatos ismerete nélkül.",
            buildNote: "Az első kiadás óta szerepel a katalógusban Szeriális reakcióidő-feladat néven, az alapfeladatok egyike."
        },
        weather_prediction: {
            title: "Valószínűségi kategóriatanulás (időjárás-előrejelzési feladat)",
            description: "Jelzőkártyák bizonyos valószínűséggel esőt vagy napsütést jeleznek előre. Visszajelzés mellett nőhet a gyakoribb kategória választásának aránya.",
            buildNote: "Időjárás-előrejelzésként készült el négy saját szimbólummal és egy saját, 14 kombinációból álló táblázattal: 112 jóslat visszajelzéssel, négy blokkban. A kurzus blokkonként látja a gyakoribb kategória választási arányát, résztvevőnként egy vonallal, és külön a tényleges időjárással egyező jóslatokat. Tudatos szabályok is szerepet játszhatnak; a feladat nem különíti el az implicit emlékezetet."
        },
        iowa_gambling: {
            title: "Iowa szerencsejáték-feladat (Iowa Gambling Task)",
            description: "Választás különböző nyereség- és veszteségszerkezetű kártyapaklik között. Ha a választások a kedvező paklik felé tolódnak, az a visszajelzésből való tanulást mutathatja.",
            buildNote: "„Négy pakli” néven készült el, saját, pontokkal működő oktatási változatként: 100 szabad választás négy semleges pakli között, saját ponttervvel, tízhúzásos ciklusokban (két kedvezőtlen és két kedvező típus, gyakori és ritka veszteségekkel). A kurzus a kedvező választások arányát látja 20 választásos blokkonként, résztvevőnként egy vonallal, valamint a választásokat paklitípusonként. Nem tartalmaz IGT2-anyagot, normákat vagy klinikai kiértékelést. Az emelkedés észszerű várakozás, de nem garantált."
        },
        risky_lotteries: {
            title: "Kockázatos szerencsejátékok: kockázatkerülés és tükrözési hatás",
            description: "Választás egy biztos összeg és egy azonos várható értékű szerencsejáték között (100 esetből 50, 75 vagy 90), elképzelt nyereségekkel és ugyanekkora veszteségekkel (Kahneman és Tversky, 1979 nyomán).",
            buildNote: "Sokan nyereségnél gyakrabban választják a biztos összeget, veszteségnél pedig gyakrabban a szerencsejátékot. Egyetlen kurzusban ez különbségként jelenik meg, nem mindig többségként. A veszteségkerülés, a kis valószínűségek és a valódi pénz nem része a feladatnak."
        },
        multi_attribute_mouselab: {
            title: "Többszempontú döntések információkereséssel (Mouselab)",
            description: "Lehetőségek több tulajdonsággal, amelyeket mezők takarnak; a mezőket egyenként lehet felnyitni.",
            buildNote: "Négy választásként készült el közös lakásban kiadó szobák között, szobánként négy letakart adattal (bérleti díj, utazási idő, méret, világosság), amelyek koppintásra vagy kattintásra nyílnak fel: kétszer két, kétszer öt szoba közül kell választani. A kurzus azt látja, az adatok mekkora részét nyitották fel két és öt szobánál, és milyen irányban haladt a keresés (a Payne-féle keresési index a véletlen sorrendhez tartozó érték mellett)."
        },
        availability: {
            title: "Hozzáférhetőségi heurisztika",
            description: "A gyakoriság megítélése azt követi, milyen könnyen jutnak eszünkbe példák.",
            buildNote: "A felidézés könnyűségét vizsgáló feladatként készült el (Schwarz és mtsai., 1991 nyomán, rövidített változatban). A hallgatók véletlenszerű besorolás szerint három vagy nyolc saját hétköznapi helyzetet idéznek fel, majd értékelik önmagukat és azt, mennyire volt könnyű a felidézés. Azt nem becslik meg, milyen gyakran fordulnak elő események."
        },
        representativeness: {
            title: "Reprezentativitási heurisztika",
            description: "A valószínűség megítélése inkább a sztereotípiához való hasonlóságot követi, mint az alaparányokat (például a Linda-problémában).",
            buildNote: "Két konjunkciós és két alaparányos esettel készült el; véletlen besorolás dönti el, hogy az arány 100-ból 30 vagy 70."
        },
        anchoring: {
            title: "Lehorgonyzás",
            description: "Egy tetszőleges szám a saját irányába tolja el a későbbi számszerű becsléseket.",
            buildNote: "Négy becslési kérdéssel készült el, alacsony vagy magas horgonnyal, véletlen besorolás szerint."
        },
        illusory_truth: {
            title: "Illuzórikus igazsághatás",
            description: "A korábban már látott állításokat inkább tartjuk igaznak, mint az újakat.",
            buildNote: "24 német nyelvű csillagászati állítással készült el: a hallgatók először 12 állításról ítélik meg, mennyire érdekes, majd mind a 24-ről, mennyire igaz. A kurzus az ismételt és az új hamis állításokat veti össze, az igazakat külön, és az eredmények megmutatása után ellenőrzi a tényeket."
        },
        mere_exposure: {
            title: "A puszta kitettség hatása",
            description: "Az ismételten bemutatott ingerek jobban tetszenek, mint az újak.",
            buildNote: "Tizenkét saját absztrakt alakzattal készült el: minden résztvevő négyet nyolcszor, négyet kétszer, négyet pedig egyszer sem lát, majd mind a tizenkettőt értékeli. Az anyag három elosztása kiegyenlíti, melyik alakzat milyen gyakran jelenik meg. A kurzus a tetszést veti össze nyolc korábbi bemutatás után és korábbi bemutatás nélkül."
        },
        assumed_similarity: {
            title: "Feltételezett hasonlóság",
            description: "Az emberek azt feltételezik, hogy mások jobban osztják az attitűdjeiket és a preferenciáikat, mint ahogy ez valójában van.",
            buildNote: "A hamis konszenzus hatásaként készült el, négy hétköznapi kérdéssel arról, ki mit szeret jobban. A hallgatók minden kérdésnél választanak az „A” és a „B” lehetőség között, majd megbecsülik, a kurzusukban mekkora arányban választották az „A” lehetőséget. A kurzus kérdésenként veti össze az „A” és a „B” lehetőséget választók becsléseit; a tényleges arányt egy vonal mutatja."
        },
        framing_loss_aversion: {
            title: "Keretezés és veszteségkerülés (az „ázsiai betegség” problémája)",
            description: "Ugyanazok a lehetőségek más-más döntéshez vezetnek attól függően, hogy nyereségként vagy veszteségként írjuk le őket.",
            buildNote: "Kockázatos döntés keretezéseként készült el, véletlen besorolással a nyereségként vagy a veszteségként megfogalmazott változatba. Maga a veszteségkerülés egy későbbi modul témája marad."
        },
        endowment: {
            title: "Birtoklási hatás",
            description: "Aki birtokol egy tárgyat, többet kér érte, mint amennyit mások hajlandók fizetni.",
            buildNote: "Hipotetikus árítéletekkel készült el a böngészőben: minden hallgató azt képzeli el, hogy eladja vagy megveszi ugyanazt a jegyzetfüzetet. A kurzus a mediánárakat veti össze, és szerepenként minden választípust megszámol. A valódi tárgyakkal végzett változat (ténylegesen ajándékba kapott jegyzetfüzetek és tollak megtartása vagy elcserélése) és a puszta birtoklás tetszésre gyakorolt hatásának külön mérése későbbi modulokra marad."
        },
        temporal_discounting: {
            title: "Késleltetési diszkontálás",
            description: "Választás egy kisebb azonnali és egy nagyobb későbbi jutalom között; a kurzus diszkontálási görbéje."
        },
        expected_value_paradoxes: {
            title: "A várható érték paradoxonjai és intranzitív választások",
            description: "Döntési problémák, amelyekben a preferenciák megsértik a várakozás × érték elvét, vagy intranzitívak (például az Allais-paradoxon).",
            buildNote: "Két külön feladatként készült el. A „Két döntés” az Allais-paradoxon egy megértést ellenőrző kérdéssel és két hipotetikus választással szerencsejátékok között: a kurzus a 3 × 3 válaszkombinációt látja, a klasszikus A és D mintázatot a fordított B és C váltás mellett, majd a magyarázatot ugyanazon a 100 eseten, és csak ezután a pénzösszegek várható értékét. Az „Ismételt páros választások” az intranzitivitás külön változata Tversky (1969) nyomán."
        },
        transitive_reasoning: {
            title: "Tranzitív következtetés",
            description: "Következtetés rendezett viszonyokból („A” magasabb, mint „B”, „B” magasabb, mint „C”); a szimbolikus távolsági hatás a reakcióidőkben.",
            buildNote: "Hat kitalált névvel készült el: a hallgatók csak a szomszédos párokat tanulják meg visszajelzéssel, amíg el nem érik a tanulási kritériumot, majd visszajelzés nélkül a nem gyakorolt belső párokról döntenek. A kurzus a belső párok pontosságát látja a kritérium elérése szerinti csoportokban, továbbá a rangtávolságot és az idők összehasonlítását."
        },
        wason_selection: {
            title: "Wason-féle szelekciós feladat",
            description: "Négy kártya és egy szabály: melyik kártyákat kell megfordítani a szabály ellenőrzéséhez?",
            buildNote: "Két problémával készült el, rögzített sorrendben: először a szelekciós feladat klasszikus magánhangzó-szabálya (Wason, 1966), itt a tankönyvekben szokásos E, K, 4 és 7 kártyával, majd egy ugyanilyen „ha…, akkor…” formájú italszabály Griggs és Cox (1982) nyomán („ha valaki sört iszik, akkor legalább 18 évesnek kell lennie”). Egy záró kérdés arra vonatkozik, hogy a hallgató ismerte-e már a feladatot. A kurzus azt látja, mekkora arányban választották pontosan a két szükséges kártyát, mely kártyákat választották, és mekkora a két szabály közötti különbség, a záró kérdésre adott válasz szerint bontva is. A válasz nem számít bele a kurzus eredményébe, ha az oldal a probléma közben legalább 5 másodpercig nem volt látható. Az eredmény addig megbízható, amíg a hallgatók más kurzuson nem találkoztak a feladattal."
        },
        emotional_stroop: {
            title: "Érzelmi Stroop-feladat",
            description: "Negatív és semleges szavak betűszínének megnevezése.",
            buildNote: "Kizárólag szavakkal készült el, érzelmi Stroop-feladatként, négy színmezővel: 96 színválasz négy blokkban, blokkonként hat saját, nem normált szóval (két készlet negatív vagy fenyegető szavakkal, kettő semleges tárgyakkal), kiegyensúlyozott blokksorrendben. A német nyelvű eszközökön a német szavak jelennek meg, a többin egy ugyanilyen felépítésű angol készlet. A kurzus mindkét szócsoport reakcióidejét látja, résztvevőnként egy vonallal, és a kettő különbségét, amely egy rövid tantermi fordulóban kicsi lehet, vagy el is maradhat. Az arc–szó és a képes változat még hiányzik."
        },
        emotional_dot_probe: {
            title: "Érzelmi dot-probe feladat",
            description: "Egy pont jelenik meg egy érzelmi vagy egy semleges inger helyén; a reakcióidők különbségét figyelmi torzításként szokás értelmezni.",
            buildNote: "„Két szó és egy pont” néven készült el, módszertani bemutatóként, szópárokkal: egy negatív és egy ugyanolyan hosszú semleges szó, majd egy pont az egyikük helyén, 96 próba két blokkban. A kurzus a reakcióidőket, a személyenkénti különbségeket és a két blokk értékeit veti össze, mert az ilyen különbségértékekről tudjuk, hogy kevéssé megbízhatók. Nem diagnózis, és nem ígér hatást. A képekkel és az arcokkal végzett változat még hiányzik."
        },
        emotional_attentional_blink: {
            title: "Figyelmi pislogás érzelmi ingerekkel",
            description: "Figyelmi pislogás, amelyben a második célinger érzelmi vagy semleges.",
            buildNote: "Szavakkal készült el, „Két kiemelt szó” néven: 18 szó gyors sorozata két világos célszóval. A második célszó negatív érzelmi vagy semleges, és 3 vagy 8 hellyel az első után következik; a végén mindkettőt négy-négy lehetőség közül kell kiválasztani. A kurzus a második szó pontosságát veti össze azokban a próbákban, amelyekben az első szó helyes volt (negatív − semleges), mindkét lag esetén. A német és az angol szólista saját, nem normált. Nyitott kérdés, hogy megmutatkozik-e az érzelmi szavak előnye, és változik-e a laggal. A képes változat és az érzelmi elterelő inger (emotion-induced blindness) még hiányzik."
        },
        emotional_visual_search: {
            title: "Vizuális keresés érzelmi arcokkal",
            description: "Egy arc keresése más arcok között.",
            buildNote: "„Ott van az arc?” néven készült el, három saját rajzú sematikus arccal: egy barátságosnak vagy egy dühösnek ható célarc semleges arcok között, 4 vagy 8 arccal; a célarc vagy ott van, vagy nincs. A kurzus a két célarc keresési idejét veti össze. A két rajz a száj ívében és a szemöldök irányában különbözik, ezért a különbség iránya erről a rajzról szóló megfigyelés, nem a fenyegetés vagy a barátságosság általános előnye. A fényképes változat (tisztázott jogokkal, tisztázott személyazonossággal és összehangolt képi jellemzőkkel) még hiányzik."
        },
        approach_avoidance: {
            title: "Megközelítés–elkerülés feladat",
            description: "Pozitív és negatív ingerek közelebb hozása vagy eltávolítása.",
            buildNote: "Szavakkal készült el, billentyűkkel vagy koppintással: a pozitív és a negatív szavakat közelebb kell hozni (megnőnek) vagy el kell távolítani (összemennek), egy olyan szabály szerint, amely a két szakasz között megváltozik. A kurzus azt veti össze, melyik szabály mellett milyen gyors a válasz. Képernyőre írt változat, képek és joystick nélkül: a húzó vagy toló mozdulatot a nagyítás helyettesíti, és nem ígérjük, hogy a két szabály között különbség lesz. A képes vagy joystickos változat még hiányzik."
        },
        affective_priming: {
            title: "Affektív (evaluatív) előfeszítés",
            description: "Két értékelő jelentésű inger egymás után, szavak vagy képek. A másodikat gyorsabban soroljuk a pozitív vagy a negatív kategóriába, ha az elsőnek ugyanaz volt a valenciája.",
            buildNote: "Szavakkal készült el: rögzített német szókészlet, a válaszok kiosztása a kurzuson belül kiegyensúlyozott."
        },
        iat: {
            title: "Implicit Asszociációs Teszt",
            description: "Besorolás összevont kategóriákba (Greenwald és mtsai., 1998); a két párosítás reakcióidejének különbsége az IAT-hatás.",
            buildNote: "Virágokkal és rovarokkal készült el: a hét szakaszból álló szokásos eljárás rögzített német szókészlettel és hibakorrekcióval számolt D-értékkel; a kezdő sorrend és az oldalak a kurzuson belül kiegyensúlyozottak."
        },
        affect_misattribution: {
            title: "Affektív téves attribúciós eljárás",
            description: "Egy rövid ideig látható kép után semleges jel következik, amelyet kellemesnek vagy kellemetlennek kell ítélni. A kép valenciája befolyásolja az ítéletet (Payne és mtsai., 2005).",
            buildNote: "24 OASIS-fényképpel, semleges előfeszítő ingerként egy szürke négyzettel és 68 saját absztrakt jellel készült el: 60 ítélet, és a „kellemes” ítéletek aránya a kurzusban pozitív, szürke és negatív előfeszítő inger után."
        },
        oddball: {
            title: "Oddball-feladat",
            description: "Ritka célinger gyakori standard ingerek között. A ritka eseményre adott válaszok jellemzően lassabbak és gyakrabban hibásak.",
            buildNote: "Viselkedéses, kétválasztásos változatként készült el két alakzattal, egy négyzettel és egy rombusszal, amelyekhez külön billentyű tartozik. Az egyik részben az egyik, a másik részben a másik alakzat ritka, így ugyanazt az alakzatot hasonlítjuk össze ritkaként és gyakoriként. EEG nincs (P300 sincs); a ritka ingerek látszólagos meghosszabbodása (időbeli oddball-hatás) nem része a feladatnak."
        },
        response_priming: {
            title: "Válasz-előfeszítés nyilakkal",
            description: "Egy nagy célnyíl előtt egy kis nyíl villan fel. A nagy nyílra gyorsabb a válasz, ha a kis nyíl ugyanabba az irányba mutatott, mint ha az ellenkezőbe, gyakran még akkor is, ha egy vonalmintázat miatt a kis nyíl alig látható.",
            buildNote: "A Classperiment saját kettős nyilaival és vonalmintázataival készült el. A kis nyíl vagy jól látható, vagy maszkolt; maszkolásnál a nagy nyíl a mintázattal együtt vagy, feltáró jelleggel, utána jelenik meg, és ekkor a különbség megfordulhat (negatív kompatibilitási hatás). Egy rövid azonosítási rész mutatja, mennyire voltak láthatók a kis nyilak."
        },
        prior_entry: {
            title: "Prior entry (sorrendi és egyidejűségi ítéletek)",
            description: "Két alakzat szinte egyszerre jelenik meg, az egyik olyan keretben, amelyet közvetlenül előtte rövid ideig megjelöltünk. Általában a megjelölt tűnik elsőnek.",
            buildNote: "Ugyanazokkal az ábrákkal kétféleképpen mérve: melyik alakzat jelent meg előbb (sorrendi ítélet), és egyszerre jelent-e meg a kettő (egyidejűségi ítélet). A két módszer eltérő becslést adhat az eltolódásra. Csak vizuális ingerekkel működik; a jelölés nem jelzi előre a sorrendet."
        },
        inattentional_blindness: {
            title: "Figyelmetlenségi vakság",
            description: "Miközben azt számolják, hányszor érnek az egyik színű mozgó alakzatok egy mező széléhez, sokan nem veszik észre a jól látható váratlan tárgyat.",
            buildNote: "Saját mozgó alakzatokkal készült el, Most és mtsai. (2001) ábrája nyomán. A kurzus egyik fele az egyik, a másik fele a másik színű alakzatokat figyeli, a kurzus pedig azt veti össze, csoportonként hányan vették észre a tárgyat."
        },
        change_blindness: {
            title: "Változási vakság (villogtatásos eljárás)",
            description: "Egy jelenet és a módosított változata váltakozik (egy tárgy eltűnik, majd újra feltűnik), köztük egy rövid ideig látható, üres szürke képpel vagy anélkül. Az üres képpel jellemzően sok másodpercig tart megtalálni a változást, nélküle a változás azonnal szembetűnik.",
            buildNote: "Tizenkét saját rajzú jelenettel készült el; a központi tárgyak és a mellékes részletek változásait leíró módon hasonlítjuk össze."
        },
        psychological_refractory_period: {
            title: "Pszichológiai refrakter periódus (PRP)",
            description: "Két feladat gyorsan egymás után (egy alakzat, majd egy nyíl, mindkettőre külön kézzel kell válaszolni). Minél rövidebb a köztük eltelt idő, annál lassabb a válasz a másodikra: ez a kettős feladatvégzés központi szűk keresztmetszete.",
            buildNote: "Két vizuális feladattal készült el; hangokkal működő változat nincs."
        },
        posner_central_arrow: {
            title: "Posner-féle jelzéses feladat központi nyíllal (endogén figyelem)",
            description: "A Posner-féle jelzéses feladat a perifériás felvillanás helyett központi nyíllal, hogy a figyelem reflexes áthelyezése mellett az akaratlagos (endogén) is látható legyen.",
            buildNote: "A Posner-féle jelzéses feladat egyik beállításaként készült el („Jelzőinger típusa: Központi (nyíl)”). A kereszt nyíllá változik, amely a válaszig látható marad; 64 próba van, semleges jelzés nélkül, és a feladatleírás megadja a szabályt. Az alapértelmezett továbbra is a perifériás felvillanás. A nyíllal végzett munkamenetek nem szerepelnek a rangsorokban, és nem hasonlítjuk őket össze a felvillanással."
        },
        snarc: {
            title: "SNARC-hatás",
            description: "Paritásítélet számjegyekről egy bal és egy jobb oldali billentyűvel: a másik oldalhoz képest a kis számokra bal oldalon, a nagy számokra jobb oldalon gyorsabb a válasz, mintha a számok egy mentális számegyenesen helyezkednének el.",
            buildNote: "Az 1–9-es számjegyekkel készült el (az 5 nélkül): 160 ítélet két félben, felcserélt oldalakkal (F és J billentyű, telefonon a két hüvelykujj), a SNARC-hatás meredekségével résztvevőnként és kurzusátlagként. A kezességre és az olvasás irányára nem kérdezünk rá."
        },
        redundant_target: {
            title: "Redundáns célingerek hatása",
            description: "Egyszerű reakció egy pontra vagy egyszerre két pontra; két pontra valamivel gyorsabb a válasz.",
            buildNote: "A katalógusban Pontreakció-feladat néven szerepel."
        },
        gabor_psychophysics: {
            title: "Gábor-foltok (kontraszt- és orientációs küszöb)",
            description: "Pszichofizikai lépcsős eljárás Gábor-foltokkal: a kurzus észlelési vagy megkülönböztetési küszöbe.",
            buildNote: "Rögzített kontrasztszintekkel készült el: hat névleges képkontraszt 1 és 32% között, 60 rövid ideig látható, balra vagy jobbra dőlő mintázat, és a helyes válaszok görbéje a kurzusban, 50%-os és 75%-os vonallal. Az orientációs küszöb (kis szögek jól látható kontraszttal) és az adaptív lépcsős eljárás még hiányzik."
        },
        visual_masking: {
            title: "Vizuális maszkolás",
            description: "Egy célingert változó késleltetéssel maszk követ; a felismerés az eltelt idő függvényében.",
            buildNote: "Visszaható mintázatmaszkolásként készült el: egy rövid ideig látható T négyféle irányban, ugyanazon a helyen egy saját vonalmaszk 0, 50 vagy 150 ms-mal a T eltűnése után, valamint egy maszk nélküli kontrollfeltétel. A kurzus a helyes azonosítások arányát veti össze. Az előreható maszkolás és a metakontraszt még hiányzik."
        },
        line_bisection: {
            title: "Vonalfelezés (pszeudoneglekt)",
            description: "Vízszintes vonalak közepének megjelölése érintőképernyőn; az egészséges emberek kissé balra tévednek.",
            buildNote: "„Jelöld meg a közepét” néven készült el: 24 vonal háromféle hosszúságban, két helyen, egy rögzített mezőben. Mindegyiket egyetlen kattintással vagy koppintással kell megjelölni (egérrel, érintőpaddal, tollal vagy ujjal). A következő vonalat indító gomb felváltva bal és jobb oldalon jelenik meg. A kurzus minden résztvevő előjeles eltérését látja a vonalhossz százalékában a nullavonal körül, továbbá a kurzusátlagot, a három hosszúságot és az abszolút pontatlanságot. A billentyűzettel használható változat (csúszka saját kezdőponttal) még hiányzik."
        },
        cancellation_task: {
            title: "Áthúzásos feladat",
            description: "Az összes célinger megkeresése elterelő ingerek között, áthúzás helyett koppintással; keresési útvonal és kihagyott célingerek, mint a neglekttesztekben.",
            buildNote: "„Húzd át a köröket” néven készült el: két saját mező, mindkettőben 60 kör, amelyek a Landolt-gyűrűkre hasonlítanak (közülük 20 felül nyitott, ezek a célkörök). Minden célkört egyszer kell megjelölni, koppintással vagy kattintással; az ismételt jelöléseket külön számoljuk. A kurzus a találati arányokat, a bal és a jobb oldalon kihagyott célköröket, az elsőként keresett oldalt és egy cellatérképet látja, minden hallgató pedig a saját, számozott kiválasztási útvonalát (ez nem a szemmozgás útvonala). Nem klinikai tesztlap, és nincsenek hozzá normák. A Sensitive Neglect Test (Reinhart, Leonhard és Kerkhoff, 2016), egy nehezebb változat, amely a hallgatóknak is kihívást jelent, nem része a feladatnak."
        },
        rotation_error_by_angle: {
            title: "Mentális forgatás: hibaarány szögenként",
            description: "A forgatásos feladatok szögenként közlik a reakcióidők mediánját, továbbá a meredekséget; a hibaarány is szögenként jelenjen meg.",
            buildNote: "Mostantól mindkét forgatásos feladat szögenként mutatja a hibákat: az eredményoldalon, az irányítópulton és a kivetítőn a reakcióidő-görbe alatti ábrán, a CSV-fájlban pedig résztvevőnként."
        },
        between_subjects: {
            title: "Személyek közötti elrendezések",
            description: "Egy munkamenet hallgatóinak véletlen besorolása egy feladat két vagy több változatába, a csoportok összehasonlításával az irányítópulton.",
            buildNote: "Először a keretezési feladat használta. A szerver a többi új feladat anyagváltozatait és sorrendjeit is kiegyensúlyozza."
        },
        digit_span_two_per_length: {
            title: "Számterjedelem: hosszúságonként két számsor",
            description: "Beállítás, amellyel minden hosszúság kétszer szerepel, mint a számterjedelem-teszt szokásos eljárásában."
        },
        results_by_device: {
            title: "Eredmények együtt vagy eszköz szerint",
            description: "Az irányítópult a kurzus eredményeit együtt vagy eszköz szerint bontva mutatja (laptop és asztali gép, illetve okostelefon), ha eszközcsoportonként legalább öt kiértékelhető részvétel van."
        },
        laptop_large_view: {
            title: "Több hely a feladatoknak laptopon",
            description: "A feladatleírás, a feladatmező és az eredmények kihasználják a laptop képernyőjének szélességét.",
            buildNote: "Az ingerek mérete, távolsága és időzítése minden feladatban rögzített marad: ezek határozzák meg a kísérletet, ezért nem igazodnak az ablak méretéhez."
        },
        habituation_sensitisation: {
            title: "Habituáció és szenzitizáció",
            description: "Az alapvető tanulási jelenségekről szóló kívánság fennmaradó része, viselkedéses mutatóval, külön eszközök nélkül: mennyire lassítja egy, a feladat szempontjából lényegtelen alakzat a képernyő szélén a középen megjelenő kis nyílra adott választ.",
            buildNote: "Az 1. rész ugyanazt az alakzatot ismétli (a kurzus a lassulás csökkenését látja, amelyben az időzítés előnye is benne lehet), a 2. rész új alakzatot hoz új helyeken (ingerspecifikusság), a 3. rész pedig egy nagy és egy kicsi, ártalmatlan foltot hasonlít össze az ismert alakzat előtt (feltáró jelleggel; a feladat nem tudja szétválasztani a diszhabituációt és a szenzitizációt). Nincs benne fiziológiai mérés, hang, megriadást kiváltó inger, spontán felújulás vagy hosszú távú habituáció."
        }
    }
}
