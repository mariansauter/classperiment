import { PRIVACY_AS_OF, RESEARCH_CLAUSE_FROM } from "../privacyDates"
import type { PrivacyContent } from "./types"

export const content: PrivacyContent = {
    eyebrow: "Datenschutz",
    title: "Datenschutzerklärung",
    subtitle: `Diese Seite beschreibt den aktuellen technischen Ist-Stand von Classperiment zum ${PRIVACY_AS_OF.de}.`,
    updatedLabel: "Letzte Aktualisierung",
    updatedValue: PRIVACY_AS_OF.de,
    controllerLabel: "Verantwortlicher",
    controllerLines: [
        "Dr. Marian Sauter",
        "Albert-Einstein-Allee 43",
        "89081 Ulm",
        "marian.sauter@uni-ulm.de",
        "+49 (0)731 50 31155"
    ],
    hostingLabel: "Hosting",
    hostingValue: "Der Dienst wird seit September 2026 auf einem virtuellen Server der netcup GmbH (Karlsruhe, Deutschland) in einem deutschen Rechenzentrum betrieben; zuvor lief er auf bwCloud (Landeshochschul-Cloud Baden-Württemberg).",
    rightsContactLabel: "Datenschutzkontakt",
    rightsContactValue: "Bitte nutzen Sie für datenschutzbezogene Anliegen die oben genannten Kontaktdaten des Verantwortlichen.",
    sections: [
        {
            title: "1. Überblick",
            paragraphs: [
                "Classperiment ist eine browserbasierte Lehranwendung für kurze Unterrichtsexperimente. Studierende können über einen Sitzungscode an einer Unterrichtssitzung teilnehmen, eine Aufgabe auf dem eigenen Gerät bearbeiten, eine lokale Ergebnisseite ansehen und optional eine pseudonyme Ergebniszusammenfassung an das Instructor-Dashboard übermitteln.",
                "Diese Datenschutzerklärung bildet den aktuellen technischen Stand der Anwendung ab. Sie ist bewusst so formuliert, dass sie die derzeitige Funktionsweise einschließlich browserseitiger Speicherung, optionaler Summary-Übermittlung und Live-Aktualisierung für Lehrende beschreibt."
            ]
        },
        {
            title: "2. Verantwortlicher",
            paragraphs: [
                "Verantwortlicher für die auf dieser Seite beschriebene Verarbeitung ist derzeit Dr. Marian Sauter unter den oben genannten Kontaktdaten.",
                "Dass der Dienst bei netcup gehostet wird, klärt die Verantwortlichenrolle für sich genommen nicht. Hosting betrifft die technische Infrastruktur; Verantwortlicher ist die Person oder Stelle, die über Zwecke und Mittel der Verarbeitung entscheidet. Deshalb wird persönlich Dr. Marian Sauter als Verantwortlicher benannt."
            ]
        },
        {
            title: "3. Welche Daten beim Aufruf der Website verarbeitet werden",
            paragraphs: [
                "Beim Aufruf dieser Website werden technisch notwendige Verbindungsdaten verarbeitet. Je nach Webserver-, Reverse-Proxy- und Serverkonfiguration können dazu insbesondere IP-Adresse, Datum und Uhrzeit des Zugriffs, angeforderte URL, Browser- und Protokollinformationen, Referrer-Informationen sowie Server-Logdaten gehören.",
                "Diese Daten werden verarbeitet, um die Website auszuliefern, den Dienst stabil zu betreiben und Missbrauch oder Angriffe abzuwehren. Webserver-Logs werden täglich rotiert und nach 14 Tagen gelöscht; Anwendungs-Logs liegen im System-Journal, das auf 200 MB begrenzt ist und die ältesten Einträge überschreibt (siehe Abschnitt 14). Die Anwendungs-Logs nennen Zeitpunkt und Art eines Vorgangs, den Sitzungscode und bei einer Abgabe die ersten acht Zeichen der Client-ID, aber keine Ergebnisse. Das Journal ist nach Größe begrenzt, nicht nach Zeit; derzeit reicht es etwa drei Wochen zurück.",
                "Der Betreiber führt zusätzlich eine anonyme, aggregierte Nutzungsstatistik mit einem Datensatz pro Unterrichtssitzung. Er enthält: die Zeitpunkte von Anlage, Start und Ende der Sitzung, auf die Minute gekürzt; Zählwerte (beigetretene, gestartete und abgeschlossene Studierende sowie von der Auswertung ausgeschlossene Abgaben); die Aufgabe, ihre Version und die Zahl der Übungsdurchgänge; die App-Version; die Sprache der Lehrenden-Oberfläche; ein grobes Länderkennzeichen der Lehrperson und die Zahl der Beitritte je Land der Studierenden; ob das Klassenergebnis veröffentlicht wurde; ab 5 Personen mit auswertbarem Ergebnis die Klassenwerte der Sitzung: die Einstellungen der Aufgabe, das zentrale Ergebnis der ganzen Klasse mit Unsicherheitsbereich sowie Mittelwert, Streuung und Personenzahl je Bedingung, wobei Werte, hinter denen weniger als 5 Personen stehen, nicht aufgenommen werden; ab 10 Personen bei Aufgaben in Erprobung außerdem die Angabe, ob das zentrale Ergebnis in der erwarteten Richtung lag. Das Land wird im Moment der Erstellung bzw. des Beitritts aus der Netzwerkadresse abgeleitet; die Adresse wird dabei weder gespeichert noch protokolliert. Beim Anlegen einer Sitzung bildet der Server aus der Adresse außerdem einen Hashwert, um die Zahl noch nicht gestarteter Sitzungen je Netz zu begrenzen; er wird nur im Arbeitsspeicher gehalten und weder gespeichert noch protokolliert. Die Datensätze enthalten keine Sitzungscodes, keine Gerätekennungen und keine personenbezogenen Einzeldaten und sind ausschließlich dem Betreiber zugänglich (Rechtsgrundlage: berechtigtes Interesse an der Auswertung und Berichterstattung zur Nutzung des Dienstes und an seiner wissenschaftlichen Auswertung, Art. 6 Abs. 1 lit. f DSGVO).",
                `Klassenwerte aus Sitzungen mit mindestens 5 Studierenden mit auswertbarem Ergebnis kann der Betreiber in anonymisierter Form wissenschaftlich auswerten und in Fachveröffentlichungen verwenden, auch wenn die Lehrperson die Sitzung nicht veröffentlicht hat. Verwendet werden dafür nur zusammenfassende Klassenwerte: Aufgabe, Version und Einstellungen, Monat, Land, Personenzahl sowie Mittelwerte und Streuungen je Bedingung. Einzelergebnisse, Sitzungscodes und Institutionsnamen gehören nie dazu. In Veröffentlichungen erscheinen diese Werte nur zusammengefasst über mehrere Klassen; eine einzelne Klasse mit weniger als 10 Personen wird nicht gesondert gezeigt. Das gilt für Sitzungen, die ab dem ${RESEARCH_CLAUSE_FROM.de} angelegt werden.`,
                "Zur Nutzungsanalyse betreibt der Betreiber auf demselben Server eine selbst gehostete Instanz der Open-Source-Software Umami (stats.classperiment.com). Erfasst werden Seitenaufrufe und wenige technische Ereignisse an Phasengrenzen (zum Beispiel: Einwilligung erteilt, Übung abgeschlossen, Aufgabe abgeschlossen, Summary übermittelt, Aufgabe im Aufgabenkatalog gestartet, Sitzung durch Lehrende angelegt oder gestartet, Feedback abgesendet, Klassenergebnis veröffentlicht, CSV-Datei oder eigenes Ergebnis heruntergeladen, Link für eine Partnersitzung geöffnet, News-Karte geöffnet, Video gestartet oder bis zum Ende abgespielt). Ein Ereignis enthält höchstens den Namen der Aufgabe, die Feedback-Kategorie oder den Namen des Videos und die Sprache. Erfasst werden sie jeweils mit dem Seitenpfad und dem Seitentitel ohne Sitzungscodes und ohne Query-Parameter (nur Kampagnen-Kennzeichen wie utm_source und ref aus Links in eigenen Ankündigungen des Betreibers bleiben erhalten), der verweisenden Seite, der Sprache, Browser- und Gerätetyp, der Bildschirmgröße sowie Land, Region und Stadt, abgeleitet aus der IP-Adresse. Umami setzt keine Cookies und speichert nichts im Browser; Besuche werden über einen Hash aus IP-Adresse und Browser-Signatur gezählt, der zu Beginn jedes Kalendermonats wechselt. Innerhalb eines Monats lässt sich ein Gerät damit wiedererkennen, über den Monat hinaus nicht; die IP-Adresse selbst wird nicht gespeichert. Browser mit aktivierter Do-Not-Track-Einstellung werden nicht gezählt. Analysedaten enthalten nie Aufgabenergebnisse, Antworten auf die optionalen Fragen, Sitzungscodes oder Namen (Rechtsgrundlage: berechtigtes Interesse, die Nutzung des Dienstes zu verstehen und darüber zu berichten, Art. 6 Abs. 1 lit. f DSGVO).",
                "Die Startseite und die Seiten für Lehrende (/teach und /tutorials) enthalten Videos: einen kurzen Überblick und Tutorials. Videodateien, Vorschaubilder, Untertitel und Kapitelmarken werden vom eigenen Server des Betreibers ausgeliefert und mit dem im Browser eingebauten Videoplayer abgespielt; es ist kein Player und keine Videoplattform eines Drittanbieters eingebunden, sodass beim Abspielen eines Videos keine Daten an Dritte übermittelt werden. Beim Abruf dieser Dateien fallen dieselben Verbindungsdaten an wie bei jedem anderen Aufruf dieser Website (siehe die ersten beiden Absätze dieses Abschnitts)."
            ]
        },
        {
            title: "4. Cookies und browserseitige Speicherung",
            paragraphs: [
                "Die Anwendung verwendet derzeit ein technisch notwendiges Sprach-Cookie mit dem Namen cognimize_locale, um die ausgewählte Sprache zu speichern.",
                "Zusätzlich speichert die Anwendung Statusdaten lokal im Browser. Diese lokale Speicherung umfasst derzeit eine pseudonyme Client-ID, den aktuellen Sitzungscode, den Status der Teilnahmeeinwilligung, die Einstellung zur Summary-Übermittlung, ein optionales selbst gewähltes Anzeige-Pseudonym (verbleibt ausschließlich auf dem Gerät und wird nie übermittelt), gegebenenfalls die freiwilligen Antworten auf die optionalen Fragen (bleiben auf dem Gerät gespeichert, um sie in einer späteren Sitzung vorzubelegen), die aktuelle Aufgabenkonfiguration, lokale Ergebnisdaten und gegebenenfalls eine zwischengespeicherte Summary für einen späteren erneuten Übermittlungsversuch. Hinzu kommen ausgeblendete Hinweise, die zugewiesene Fassung der Aufgabe, nach einer angenommenen Summary gegebenenfalls der Abschluss-Link und, falls das Teilen beendet wurde und der Server das Löschen noch nicht bestätigt hat, eine Markierung dafür. Im Speicher des Browser-Tabs liegt außerdem der Zwischenstand einer laufenden Aufgabe, bei drei Aufgaben einschließlich bereits gegebener Antworten; er endet mit dem Tab.",
                "Bei einzelnen Aufgaben speichert der Browser außerdem je Sitzung eine Markierung, dass die Aufgabe auf diesem Gerät bereits begonnen wurde. Sie dient ausschließlich dazu, einen wiederholten Durchgang zu erkennen, enthält keine Antworten (nur die Aufgabe, den Sitzungscode und den aktuellen Durchlauf der Sitzung, beim Testdurchlauf der Lehrperson einen Testvermerk, sowie den Zeitpunkt des Setzens) und wird mit den Website-Daten entfernt; Markierungen, die älter als sieben Tage sind, werden beim Setzen einer neuen Markierung gelöscht. Bei einigen Aufgaben, deren Material nicht zweimal gesehen werden soll (derzeit sechs, darunter „Aussagen beurteilen“), bezieht sich die Markierung statt auf die Sitzung auf die Fassung des Materials. Sie gilt auch außerhalb einer Unterrichtssitzung, also auch im Aufgabenkatalog, und verfällt nach einem Jahr. Ob das Gerät das Material schon kannte, geht in die Summary ein (Abschnitt 7).",
                "Bei Lehrenden speichert der Browser zusätzlich den sitzungsbezogenen Instruktor-Schlüssel (erforderlich für die Sitzungssteuerung), Aufgabe und Erstellungszeit dieser Sitzung (für die Liste der Sitzungen auf diesem Gerät) und nach einer Veröffentlichung ein Verwaltungs-Token (erforderlich, um das veröffentlichte Aggregat zu aktualisieren oder zurückzuziehen) zusammen mit Land, Einrichtung und Bezeichnung dieser Veröffentlichung, für die Liste der eigenen Veröffentlichungen auf diesem Gerät."
            ],
            bullets: [
                "Sprachpräferenz-Cookie: cognimize_locale",
                "Lokaler Browser-Speicher für Sitzungsfortsetzung und Aufgabenergebnisse",
                "Lokale Retry-Speicherung für optionale Summary-Übermittlung",
                "Nutzungsanalyse (Umami): keine Cookies, keine Browser-Speicherung"
            ]
        },
        {
            title: "5. Teilnahme an einer Unterrichtssitzung",
            paragraphs: [
                "Studierende treten einer Unterrichtssitzung bei, indem sie einen Sitzungscode aus sechs Zeichen eingeben oder über einen Link bzw. QR-Code öffnen. Wenn ein Sitzungscode geprüft wird, verarbeitet der Server diesen Code und gibt, sofern die Sitzung existiert, die aktuelle Aufgabenkonfiguration und den Sitzungsstatus zurück.",
                "Nach bestätigter Teilnahmeeinwilligung meldet das Gerät den Beitritt an den Server (Sitzungscode und pseudonyme Client-ID), unabhängig von der Einstellung zur Summary-Übermittlung; jedes Gerät wird je Sitzung nur einmal gezählt. Die Client-ID wird beim ersten Besuch im Browser zufällig erzeugt und ist für alle Sitzungen dieses Browsers dieselbe, bis die Website-Daten gelöscht werden. Ist die Summary-Übermittlung aktiviert, wird beim Start der Aufgabe ebenso der Beginn gemeldet. Der Server führt daraus die Zähler „beigetreten“ und „gestartet“ für das Dashboard und hält die Client-IDs dafür bis zum Zurücksetzen oder zur Entfernung der Sitzung vor (siehe Abschnitt 14). Bei einer Aufgabe in mehreren Fassungen (zufällige Zuweisung zu einer Fassung oder ausgeglichene Reihenfolge des Materials) fragt das Gerät beim Start der Aufgabe seine Fassung beim Server ab, unabhängig von der Einstellung zur Summary-Übermittlung; der Server hält die zugewiesene Fassung mit der Client-ID für dieselbe Zeit vor, damit das Gerät nach einem Neuladen dieselbe Fassung behält. Die Meldungen von Beitritt und Beginn enthalten außerdem die Geräteklasse (Laptop/PC, Smartphone, Tablet oder unbekannt), abgeleitet aus der Gerätebeschreibung des Browsers, der Zahl der Berührungspunkte und der Bildschirmgröße; der Server hält sie mit der Client-ID für dieselbe Zeit vor, damit die Lehrperson die Klassenergebnisse gemeinsam oder nach Geräteklasse ansehen kann.",
                "Der Dienst verlangt derzeit von Studierenden keine Kontoerstellung und keine Angabe von Namen oder E-Mail-Adressen für die Teilnahme."
            ]
        },
        {
            title: "6. Lokale Aufgabendurchführung und lokale Ergebnisdaten",
            paragraphs: [
                "Die eigentliche experimentelle Aufgabe wird derzeit überwiegend im Browser der studierenden Person ausgeführt. Trial-basierte Ergebnisdaten werden lokal auf dem Gerät gespeichert und auf der lokalen Ergebnisseite erneut angezeigt, wenn die Sitzung auf demselben Gerät fortgesetzt wird. Sie verlassen das Gerät nur als Teil der Summary nach Abschnitt 7.",
                "Die aktuelle Implementierung ist damit datensparsam, aber rechtlich nicht vollständig anonym, weil weiterhin browserseitige Kennungen, Verbindungsdaten und technische Metadaten beteiligt sind."
            ]
        },
        {
            title: "7. Optionale Summary-Übermittlung an das Instructor-Dashboard",
            paragraphs: [
                "Nach Abschluss der Aufgabe kann die Anwendung eine Ergebniszusammenfassung an den Server übermitteln, damit Klassenaggregate berechnet werden können. Diese Übermittlung kann im aktuellen Stand insbesondere Sitzungscode, pseudonyme Client-ID, Aufgabenname und -version, eine Summary-ID, die Ergebnisse der Aufgabe (siehe nächster Absatz), Qualitätsindikatoren, User-Agent-Informationen, Viewport-Breite und -Höhe, die Geräteklasse sowie einen Zeitstempel enthalten.",
                "Wie ausführlich die Summary ist, hängt von der Aufgabe ab. Immer enthält sie die Kennwerte der Person, zum Beispiel mittlere Reaktionszeiten und Trefferquoten. Bei vielen Aufgaben enthält sie zusätzlich den Verlauf in verdichteter Form: je Durchgang den gezeigten Reiz als Kurzcode, die gegebene Antwort, ob sie richtig war, und die Reaktionszeit. Bei Aufgaben mit einzelnen Urteilen oder Entscheidungen enthält sie diese Antworten selbst, zum Beispiel Schätzungen, einen eingegebenen Preis oder gewählte Optionen. Frei eingetippte Wörter werden nicht im Wortlaut übermittelt. Der vollständige lokale Datensatz der Aufgabe bleibt auf dem Gerät.",
                "Bei einzelnen Aufgaben enthält die Summary zusätzlich die Antwort auf eine kurze Frage am Ende der Aufgabe (zum Beispiel, in welchem Teil des Bildschirms der Zielreiz nach Einschätzung der studierenden Person am häufigsten erschien, ob das zutraf und wie sicher sie sich war), Anzeige- und Eingabe-Messwerte wie die gezeichnete Reizgröße, das Bildwiederholintervall des Bildschirms und ob mit der Tastatur oder mit den Schaltflächen auf dem Bildschirm geantwortet wurde, sowie ob die Aufgabe auf dem Gerät zuvor schon begonnen oder abgeschlossen worden war (erkannt über die Markierung im Browser-Speicher nach Abschnitt 4).",
                "Die übermittelte Summary wird verwendet, um Klassenaggregate und präsentationstaugliche Instructor-Ansichten zu berechnen. Lehrende mit dem Instruktor-Schlüssel der Sitzung sehen darin auch die Kennwerte einzelner Abgaben ohne Namen und können sie als CSV-Datei exportieren: eine Zeile je Abgabe mit fortlaufendem Pseudonym (P001, P002, …), Zeitstempel, Summary-Kennwerten, Qualitätsindikatoren, Geräteklasse, der Sprache der Seite und des Aufgabenmaterials sowie Aufgabe, Version und Einstellungen der Sitzung, ohne Client-ID, User Agent und demografische Antworten. Die CSV-Datei enthält die Summary vollständig, also auch den Verlauf je Durchgang und einzelne Antworten, wo die Aufgabe sie übermittelt. Bei einigen Aufgaben gehören dazu Angaben zur Anzeige: Fenstergröße, Pixeldichte und Zoomstufe.",
                "Hat die Lehrperson für eine Sitzung die optionalen demografischen Fragen aktiviert, kann die Summary zusätzlich die freiwilligen Antworten enthalten (Altersgruppe sowie ob die Unterrichtssprache die Erstsprache ist). Diese Fragen können immer übersprungen werden; die Antworten verlassen die Live-Sitzung ausschließlich als anonyme Gruppenzahlen.",
                "Das Teilen lässt sich auf der Ergebnisseite jederzeit beenden. Der Server löscht dann die Summary dieses Geräts aus der Sitzung; sie zählt nicht mehr im Klassenergebnis und steht in keiner danach exportierten CSV-Datei. Dass das Gerät beigetreten ist und die Aufgabe begonnen hat, bleibt als Zähler erhalten (Abschnitt 5). Eine CSV-Datei, die die Lehrperson vorher exportiert hat, und ein vorher veröffentlichtes Klassenaggregat ändern sich dadurch nicht. Ist die Sitzung bereits entfernt (Abschnitt 14), ist auch die Summary schon gelöscht.",
                "Für eine Sitzung kann die Lehrperson einen Abschluss-Link hinterlegen (zum Beispiel für eine bezahlte Online-Studie). Die Ergebnisseite zeigt dann eine Schaltfläche zu einer externen Website, sobald der Server die Summary der studierenden Person angenommen hat. Wer ihr folgt, gelangt auf diese Website, die Daten nach ihrer eigenen Datenschutzerklärung verarbeitet. Classperiment hängt nichts an den Link an und übermittelt dieser Website nichts über die studierende Person; zudem wird der Browser angewiesen, die Adresse der Ergebnisseite nicht weiterzugeben (kein Referrer). Dasselbe gilt für einen Feedback-Link, den die Lehrperson für ihre Sitzung hinterlegen kann und den die Ergebnisseite dann anzeigt."
            ],
            bullets: [
                "Sitzungscode",
                "Pseudonyme Client-ID",
                "Aufgabenname und Aufgabenversion",
                "Kennwerte der Aufgabe, bei vielen Aufgaben der Verlauf je Durchgang oder die einzelnen Antworten, sowie Qualitätsindikatoren",
                "Bei einzelnen Aufgaben: Antwort auf eine kurze Abschlussfrage, Anzeige- und Eingabe-Messwerte sowie frühere Starts der Aufgabe auf diesem Gerät",
                "User Agent",
                "Viewport-Breite und Viewport-Höhe",
                "Geräteklasse (Laptop/PC, Smartphone, Tablet oder unbekannt), abgeleitet aus der Gerätebeschreibung des Browsers, der Zahl der Berührungspunkte und der Bildschirmgröße",
                "Zeitstempel der Übermittlung",
                "Freiwillige demografische Antworten (Altersgruppe, Erstsprache) — nur wenn die Lehrperson diese optionalen Fragen aktiviert hat"
            ]
        },
        {
            title: "8. Veröffentlichung von Klassenaggregaten (Global Highscore)",
            paragraphs: [
                "Das Klassenaggregat einer Sitzung kann auf einer öffentlichen Vergleichsseite erscheinen. Dafür gibt es zwei Wege. Erstens: Beim Anlegen einer Sitzung ist die Option „Klassenergebnis anonym veröffentlichen“ vorausgewählt, und die Lehrperson kann sie dort oder später im Dashboard abwählen. Bleibt sie eingeschaltet, veröffentlicht der Server das Aggregat, sobald die Lehrperson die Sitzung beendet, sonst beim Ablauf der Sitzung. Voraussetzung ist, dass mindestens 10 Studierende ein auswertbares Ergebnis geteilt haben und eine automatische Prüfung keine Auffälligkeiten in den Daten findet. Ein solcher Eintrag steht unter „Anonyme Klasse“, nennt keine Institution und keine Sitzungsbezeichnung, zeigt als Zeitpunkt nur den Monat und enthält keine demografischen Zahlen; das Land stammt aus dem Länderkennzeichen der Lehrperson (Abschnitt 3); kam weniger als die Hälfte der Klasse aus diesem Land oder lässt es sich nicht bestimmen, steht dort stattdessen „International“. Zweitens: Lehrende können das Aggregat ausdrücklich selbst veröffentlichen und dabei Land, Institution und eine Sitzungsbezeichnung angeben.",
                "Ein veröffentlichter Eintrag enthält den Aufgabennamen und die Version der Aufgabe, das Land, den Zeitpunkt der Veröffentlichung, die Teilnehmendenzahl, die Einstellungen der Aufgabe in dieser Sitzung, aggregierte Klassenstatistiken mit dem Hauptwert der Klasse und gegebenenfalls die Verknüpfung mit einer Partnersitzung, bei ausdrücklicher Veröffentlichung außerdem den Institutionsnamen und eine optionale Sitzungsbezeichnung. Mittelwerte, Anteile und Differenzen, hinter denen weniger als 5 Personen stehen, werden nicht aufgenommen. Er enthält niemals Einzelergebnisse, Client-IDs oder andere Daten einzelner Studierender.",
                "Eine Veröffentlichung erfordert mindestens 10 teilnehmende Studierende pro Sitzung, damit veröffentlichte Aggregate nicht auf einzelne Personen zurückführbar sind; die Teilnehmendenzahl wird bei jedem veröffentlichten Eintrag mit angezeigt. Veröffentlichte Einträge werden in einer Datenbank auf dem Server in Deutschland gespeichert und bleiben öffentlich sichtbar, bis die veröffentlichende Lehrperson sie zurückzieht oder der Betreiber sie entfernt. Einen automatisch entstandenen Eintrag kann die Lehrperson im Dashboard der Sitzung zurückziehen oder um ihre Institution ergänzen, nach dem Ablauf der Sitzung über den Link, den das Dashboard dafür anzeigt.",
                "Hat die Lehrperson die optionalen demografischen Fragen aktiviert, kann ein veröffentlichter Eintrag zusätzlich anonyme Gruppenzahlen je Altersgruppe und je Sprachantwort enthalten — niemals Einzelantworten. Die Zahlen zu einer Frage werden nur aufgenommen, wenn mindestens 10 Studierende sie tatsächlich beantwortet haben; „Keine Angabe“ zählt nicht als Antwort und wird nicht veröffentlicht. Eine Altersgruppe, die weniger als 3 Studierende gewählt haben, wird mit der benachbarten Altersgruppe zusammengefasst, und die Sprachfrage entfällt, wenn eine ihrer Antworten von weniger als 3 Studierenden gewählt wurde. Unterhalb dieser Schwellen verbleiben die Zahlen in der Live-Sitzung und werden nicht veröffentlicht."
            ]
        },
        {
            title: "9. Instructor-Dashboard und Echtzeit-Aktualisierung",
            paragraphs: [
                "Das Instructor-Dashboard zeigt Sitzungsstatus, Teilnehmendenzahl, aggregierte Kennwerte, Präsentationsplots und diagnostische Hinweise. Live-Aktualisierungen des Dashboards werden im aktuellen technischen Stand über eine WebSocket-Verbindung bereitgestellt.",
                "Zu diesem Zweck verarbeitet der Server Sitzungsmetadaten und Dashboard-Abonnementdaten und sendet Aggregate-Aktualisierungen an verbundene Instructor-Clients.",
                "Kursergebnisse im Dashboard, einschließlich der Werte einzelner Teilnehmender, werden nur an ein Dashboard übermittelt, das den Instruktor-Schlüssel der Sitzung besitzt: das Gerät, das die Sitzung erstellt hat, oder eines, auf dem der Backup-Code eingegeben wurde. Ein Gerät, das nur den Sitzungscode kennt, erhält den Sitzungsstatus und die Zähler (beigetreten, gestartet, fertig). Sobald die Lehrperson die Ergebnisse freigegeben hat, erhält ein solches Gerät außerdem für die Ansicht „Du und deine Klasse“ auf der Ergebnisseite die Anzahl der geteilten Ergebnisse und, ab 5 gewerteten Ergebnissen, den Klassenmedian sowie die Verteilung in Wertebereichen (Anzahl je Bereich). Die Bereiche beginnen und enden bei glatten Zahlen, nicht beim kleinsten und größten Wert der Klasse. Bei Aufgaben mit mehreren Fassungen oder Untergruppen kommen je Gruppe die Personenzahl und, ab 5 Personen in der Gruppe, Mittelwert oder Anteil sowie Differenzen zwischen Gruppen hinzu. Welcher Wert zu welcher Person gehört, geht daraus nicht hervor. Bei ungerader Anzahl ist der Median aber der Wert einer nicht benannten Person, und kommt nach der Freigabe ein einzelnes Ergebnis hinzu, lässt sich sein Wert aus der Veränderung eingrenzen."
            ]
        },
        {
            title: "10. Feedback-Formular und Semester-Update",
            paragraphs: [
                "Die Anwendung bietet ein freiwilliges Feedback-Formular, erreichbar über die Fußzeile jeder Seite, die Ergebnisseite und das Instructor-Dashboard, um Probleme zu melden, Verbesserungen vorzuschlagen oder sonstige Hinweise zu geben. Niemand muss es nutzen; die Teilnahme an einer Unterrichtssitzung hängt nicht davon ab.",
                "Beim Absenden eines Eintrags speichert der Server die gewählte Kategorie (Fehler, Idee, Sonstiges), den eingegebenen Text, die optionale E-Mail-Adresse, den Pfad der Seite, von der aus das Formular geöffnet wurde (Sitzungscodes werden vor dem Absenden durch einen Platzhalter ersetzt, Query-Parameter werden nicht übermittelt), die Sprache der Oberfläche, die App-Version, den Browser (User Agent), die Größe des Browserfensters und ob es sich um ein Touch-Gerät handelt. Eine IP-Adresse und ein Sitzungscode werden mit dem Eintrag nicht gespeichert. Zur Begrenzung von Missbrauch zählt der Server Übermittlungen je Client für 10 Minuten anhand eines Hashwerts, der nur im Arbeitsspeicher gehalten und weder gespeichert noch protokolliert wird.",
                "Die Einträge dienen der Verbesserung des Dienstes und, sofern eine E-Mail-Adresse angegeben wurde, der Beantwortung der Rückmeldung. Die E-Mail-Adresse wird ausschließlich zu diesem Zweck erfragt und für nichts anderes verwendet.",
                "Rechtsgrundlage ist das berechtigte Interesse am Betrieb und an der Verbesserung des Dienstes, Art. 6 Abs. 1 lit. f DSGVO. Für die optionale E-Mail-Adresse ist die Rechtsgrundlage die Einwilligung (Art. 6 Abs. 1 lit. a DSGVO), die durch die Eingabe der Adresse erteilt wird und jederzeit mit Wirkung für die Zukunft über die oben genannten Kontaktdaten des Verantwortlichen widerrufen werden kann.",
                "Einträge werden aufbewahrt, bis der Betreiber sie bearbeitet hat und löscht, längstens 24 Monate nach dem Absenden. Über einen neuen Eintrag kann der Betreiber per Push-Benachrichtigung (derzeit über den Dienst ntfy.sh) informiert werden. Diese Benachrichtigung enthält ausschließlich die Kategorie des Eintrags — niemals den Text und niemals die E-Mail-Adresse —, sodass über diesen Weg keine personenbezogenen Daten den Server verlassen. Das Formular setzt keine Cookies und speichert nichts im Browser.",
                "Wer das Semester-Update erhalten möchte, schickt dem Betreiber dazu eine E-Mail; der Link auf der News-Seite öffnet nur das eigene E-Mail-Programm, auf der Website selbst wird dabei nichts eingegeben oder gespeichert. Der Betreiber verwendet die Absenderadresse ausschließlich, um das Semester-Update zu verschicken: eine kurze E-Mail vor jedem Semesterstart, also zweimal im Jahr. Rechtsgrundlage ist die Einwilligung (Art. 6 Abs. 1 lit. a DSGVO). Sie lässt sich jederzeit mit einer formlosen E-Mail an den Betreiber widerrufen; die Adresse wird dann nicht mehr verwendet und die Anforderung gelöscht."
            ]
        },
        {
            title: "11. Zwecke der Verarbeitung",
            bullets: [
                "Bereitstellung der Website und sicherer Betrieb",
                "Ermöglichung von Unterrichtssitzungen und Auslieferung von Aufgaben",
                "Durchführung browserbasierter Experimente auf dem Endgerät der Teilnehmenden",
                "Optionale Übermittlung von Summary-Daten an das Instructor-Dashboard",
                "Anzeige von Live-Klassenaggregaten und Diagnostik",
                "Veröffentlichung anonymer Klassenaggregate auf der Vergleichsseite",
                "Wissenschaftliche Auswertung anonymer Klassenwerte",
                "Wiederherstellung lokaler Sitzungszustände nach Unterbrechungen",
                "Erkennung von Fehlern, Missbrauch und Integritätsproblemen",
                "Entgegennahme freiwilliger Rückmeldungen und, sofern eine E-Mail-Adresse angegeben wurde, deren Beantwortung"
            ]
        },
        {
            title: "12. Rechtsgrundlagen",
            paragraphs: [
                "Soweit technisch notwendige Daten verarbeitet werden, um die Website bereitzustellen und abzusichern, stützt sich die Verarbeitung derzeit auf Art. 6 Abs. 1 lit. f DSGVO oder, sofern ein öffentlich-rechtlicher Hochschulkontext einschlägig ist, möglicherweise auf Art. 6 Abs. 1 lit. e DSGVO.",
                "Die Speicherung technisch notwendiger Informationen auf dem Endgerät oder der Zugriff auf solche Informationen soll derzeit auf die Regeln für notwendige Speicher- und Zugriffsvorgänge, insbesondere § 25 Abs. 2 Nr. 2 TDDDG, gestützt werden, soweit einschlägig.",
                "Soweit die Summary-Übermittlung als optionale Auswahl für Teilnehmende angeboten wird, geht dieser Entwurf derzeit von Art. 6 Abs. 1 lit. a DSGVO als Rechtsgrundlage für diese optionale Übermittlung aus.",
                "Das Auswahlkästchen für das Teilen wird auf dem Einwilligungsbildschirm derzeit vorausgewählt angezeigt. Es ist direkt auf diesem Bildschirm sichtbar und kann vor dem Fortfahren mit einem einzigen Antippen abgewählt werden; das Teilen kann außerdem später auf der Ergebnisseite eingeschaltet oder beendet werden; beim Beenden löscht der Server die Summary dieses Geräts (Abschnitt 7). Die Teilnahmeeinwilligung selbst ist ein separates Kästchen, das niemals vorausgewählt ist und stets aktiv angehakt werden muss.",
                "Ob ein vorausgewähltes Teilen-Kästchen die Einwilligungsanforderungen des Art. 6 Abs. 1 lit. a DSGVO erfüllt (vgl. EuGH C-673/17, Planet49), ist derzeit Gegenstand einer externen rechtlichen Prüfung. Dieser Abschnitt wird nach Abschluss der Prüfung aktualisiert."
            ]
        },
        {
            title: "13. Empfänger",
            paragraphs: [
                "Je nach Deployment können Empfänger der Daten der Verantwortliche, technische Administratorinnen und Administratoren, an dem Betrieb beteiligte Hosting-Infrastruktur sowie Lehrende sein, die Klassenaggregate und die pseudonymen Summaries ihrer eigenen Sitzung ansehen oder exportieren.",
                "Der Dienst verwendet keine Werbe-Tracker und keine externen Marketing-Analytics. Die Nutzungsanalyse läuft selbst gehostet auf dem Server des Betreibers (siehe Abschnitt 3). Von den Analysedaten verlassen nur Tagessummen den Server, in der nächtlichen Zusammenfassung an den Betreiber (nächster Absatz).",
                "Der Betreiber lässt sich jede Nacht eine Zusammenfassung des Vortags über den Messenger-Dienst Telegram auf sein eigenes Konto schicken. Sie enthält Zählwerte des Dienstes (zum Beispiel Sitzungen und Teilnehmende), die Besucherzahlen der Nutzungsanalyse als Tagessummen mit dem häufigsten Land, die Namen von Aufgaben in Erprobung mit ihren Zählwerten und für jede neue Veröffentlichung die Aufgabe, die Teilnehmendenzahl und die Kennung des Eintrags. Sie enthält keine Ergebnisse einzelner Personen, keine Sitzungscodes, keinen Feedback-Text, keine E-Mail-Adressen und nichts, was Lehrende eingetippt haben, also weder Einrichtung noch Sitzungsbezeichnung. Der Server bewahrt den Text jeder dieser Zusammenfassungen außerdem in einer Protokolldatei auf; ältere Zusammenfassungen nennen dort bei neuen Veröffentlichungen noch Einrichtung und Sitzungsbezeichnung. Über einen neuen Feedback-Eintrag informiert außerdem eine Push-Benachrichtigung über den Dienst ntfy.sh, die nur die Kategorie nennt (Abschnitt 10)."
            ]
        },
        {
            title: "14. Speicherdauer",
            paragraphs: [
                "Lokale Browserdaten bleiben auf dem Gerät, bis sie überschrieben, verworfen oder durch die nutzende Person bzw. Browsereinstellungen gelöscht werden.",
                "Serverseitige Daten laufender Sitzungen (Sitzungsmetadaten, Instruktor-Schlüssel, die Client-IDs der beigetretenen und gestarteten Geräte mit zugewiesener Fassung und Geräteklasse, übermittelte Summaries einschließlich wiederholter Abgaben und gegebenenfalls der freiwilligen demografischen Antworten sowie die Datensätze der Nutzungsstatistik dieser Sitzungen) werden im Arbeitsspeicher des Servers gehalten und regelmäßig als Snapshot auf dem Datenträger des Servers gesichert, damit Sitzungen einen Serverneustart überstehen können. Der Snapshot enthält dieselben Daten wie der Live-Sitzungszustand und unterliegt derselben Speicherdauer. Sitzungen werden automatisiert entfernt: beendete Sitzungen etwa 12 Stunden nach dem Beenden, Sitzungen im Warteraum (nie gestartet oder zurückgesetzt und nicht erneut gestartet) etwa 36 Stunden nach dem Anlegen und nicht beendete laufende Sitzungen etwa 24 Stunden nach dem Start. Lehrende können eine Sitzung auch vorher zurücksetzen oder löschen. Vor einem Software-Update kann der Betreiber eine Kopie des Snapshots auf dem Server ablegen; eine solche Kopie wird nach etwa 36 Stunden gelöscht.",
                "Veröffentlichte Klassenaggregate (siehe Abschnitt 8) werden dauerhaft gespeichert. Sie werden in einer Datenbank auf dem Server gehalten, enthalten keine Daten auf Einzelpersonenebene und sind durch tägliche Sicherungen abgedeckt. Ein zurückgezogener Eintrag wird nicht mehr angezeigt oder ausgeliefert; er bleibt in der Datenbank, bis der Betreiber ihn löscht. Die Datensätze der Nutzungsstatistik (siehe Abschnitt 3) werden ebenfalls dauerhaft gespeichert; sie enthalten keine Daten auf Einzelpersonenebene.",
                "Feedback-Einträge (siehe Abschnitt 10) werden vom Betreiber nach der Bearbeitung gelöscht, spätestens 24 Monate nach dem Absenden, und sind bis dahin Teil der täglichen Datenbanksicherung.",
                "Die Datenbank der Anwendung wird jede Nacht gesichert. Die Sicherungen werden 14 Tage aufbewahrt: auf dem Server und verschlüsselt auf einem Speichersystem der Hetzner Online GmbH (Gunzenhausen, Deutschland) in einem deutschen Rechenzentrum. Den Schlüssel zum Lesen hat nur der Betreiber. Vor einem Software-Update legt der Betreiber zusätzlich einen Abzug der Datenbank auf dem Server ab. Für diese Abzüge gilt die Frist von 14 Tagen derzeit nicht: Sie bleiben auf dem Server, bis der Betreiber sie löscht. Ein veröffentlichtes Klassenaggregat oder ein Feedback-Eintrag, den der Betreiber löscht, kann deshalb noch bis zu 14 Tage in einer Sicherung und darüber hinaus in einem solchen Abzug enthalten sein. Daten laufender Sitzungen sind nicht Teil dieser Sicherungen.",
                "Webserver-Logs (IP-Adresse, Zeitpunkt, aufgerufene URL, Browser-Informationen) werden täglich rotiert und nach 14 Tagen gelöscht. Anwendungs-Logs im System-Journal sind auf 200 MB begrenzt; ältere Einträge werden automatisch überschrieben. Die Anwendungs-Logs nennen Zeitpunkt und Art eines Vorgangs, den Sitzungscode und bei einer Abgabe die ersten acht Zeichen der Client-ID, aber keine Ergebnisse. Das Journal ist nach Größe begrenzt, nicht nach Zeit; derzeit reicht es etwa drei Wochen zurück.",
                "Daten der Nutzungsanalyse (siehe Abschnitt 3) werden ohne zeitliche Begrenzung aufbewahrt. Gespeichert ist je Besuch ein Datensatz mit einer Kennung, die aus dem monatlich wechselnden Hash nach Abschnitt 3 gebildet wird, sowie mit Land, Region und Stadt; IP-Adressen werden nicht gespeichert. Die Daten werden jede Nacht auf dem Server gesichert und die Sicherungen 14 Tage aufbewahrt; zu Hetzner werden sie nicht übertragen."
            ]
        },
        {
            title: "15. Internationale Datenübermittlungen",
            paragraphs: [
                "Die Anwendung wird auf netcup-Infrastruktur in Deutschland betrieben; verschlüsselte Sicherungskopien der Datenbank liegen bei Hetzner in Deutschland. Zwei Benachrichtigungen an den Betreiber laufen über Dienste, deren Server außerhalb der Europäischen Union stehen können: die nächtliche Zusammenfassung über Telegram und die Feedback-Benachrichtigung über ntfy.sh (Abschnitt 13). Beide enthalten keine Daten von Studierenden und keine Inhalte von Feedback-Einträgen. Eine weitere Übermittlung in Drittstaaten ist nicht vorgesehen."
            ]
        },
        {
            title: "16. Ihre Rechte",
            paragraphs: [
                "Ihnen stehen nach Maßgabe der gesetzlichen Voraussetzungen die Rechte aus der DSGVO zu. Dazu gehören insbesondere das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung, Widerspruch, Widerruf einer erteilten Einwilligung mit Wirkung für die Zukunft, Datenübertragbarkeit soweit einschlägig sowie das Recht auf Beschwerde bei einer Aufsichtsbehörde. Die Einwilligung in das Teilen der Summary lässt sich direkt auf der Ergebnisseite widerrufen (Abschnitt 7).",
                "Da der Dienst derzeit überwiegend mit pseudonymen technischen Kennungen und nicht mit namentlichen Benutzerkonten arbeitet, können zusätzliche Angaben erforderlich sein, um eine Anfrage einer bestimmten Sitzung oder Summary zuzuordnen."
            ]
        },
        {
            title: "17. Änderungen dieser Datenschutzerklärung",
            paragraphs: [
                "Diese Datenschutzerklärung kann aktualisiert werden, wenn sich technische Implementierung, Hosting-Setup, Sicherheitsarchitektur oder rechtliche Bewertung ändern. Maßgeblich ist jeweils die auf dieser Seite veröffentlichte Fassung."
            ]
        }
    ]
}
