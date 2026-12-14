/* Gemeinsame Daten für die SRL-Seiten (Druckansicht, Lehrkraft-Ansicht und Map-Karten).
   Klassische Script-Datei (kein Modul), damit sie auch unter file:// funktioniert. */
(function () {
  const CARDS = [
    { n: 1, title: 'Stufen umschalten', url: 'Karte-1_Stufen-umschalten.html' },
    { n: 2, title: 'Programm zusammenklicken', url: 'Karte-2_Programm-zusammenklicken.html' },
    { n: 3, title: 'Programm auf Evo überspielen', url: 'Karte-3_Programm-ueberspielen.html' },
    { n: 4, title: 'Erste Map: Mein Block', url: 'Karte-4_Erste-Map.html' },
    { n: 5, title: 'Karnevalsfahrt um den Block', url: 'Karte-5_Karnevalsfahrt.html' },
    { n: 6, title: 'Mein Block mit Straße', url: 'Karte-6_Mein-Block-Strasse.html' },
    { n: 7, title: 'Zum Training', url: 'Karte-7_Zum-Training.html' },
    { n: 8, title: 'Aufs Dach', url: 'Karte-8_Aufs-Dach.html' },
    { n: 9, title: 'Bleib im Gehege', url: 'Karte-9_Bleib-im-Gehege.html' },
    { n: 10, title: 'Pylonen-Parcours', url: 'Karte-10_Pylonen-Parcours.html' },
    { n: 11, title: 'Fehlersuche', url: 'Karte-11_Fehlersuche.html' },
    { n: 12, title: 'Rennstrecke', url: 'Karte-12_Rennstrecke.html' }
  ];
  const STUFF_STD = ['Map, mit 100 % gedruckt', 'Lineal', 'iPad oder Computer', 'Stift'];
  const RISKS_STD = ['Strecken richtig messen', 'Links und rechts verwechseln', 'Überspielen klappt nicht', 'Evo verlässt das Blatt'];
  /* Planungsbogen: Material und mögliche Schwierigkeiten je Map.
     Neue Schwierigkeiten nur hinten anhängen: Der Lernstand speichert die Auswahl als Index.
     Ab M17 ergänzt um die Stolpersteine aus dem Konzept »Voraussetzungen und Concept-Map-Stichworte«. */
  const PLAN = {
    4: { stuff: STUFF_STD, risks: RISKS_STD.concat(['Den Winkel der Drehung falsch geschätzt', 'Nicht kalibriert – Evo weicht ab']) },
    5: { stuff: ['Map, mit 100 % gedruckt', 'Lineal', 'iPad oder Computer', 'Ideen für Tanzfiguren'],
         risks: ['Tanzfiguren verschieben den Weg', 'Links und rechts verwechseln', 'Zu viele Blöcke – ich verliere den Überblick', 'Evo verlässt das Blatt'] },
    6: { stuff: ['Map, mit 100 % gedruckt', 'iPad oder Computer', 'Stift zum Zählen der Punkte'],
         risks: ['Punkte falsch gezählt', 'Links und rechts verwechseln', 'Mehr als 10 Schritte in einem Block', 'Evo kommt nicht genau an',
                 'Map nicht mit 100 % gedruckt – die Schritte passen nicht'] },
    7: { stuff: ['Map, mit 100 % gedruckt', 'Lineal', 'iPad oder Computer', 'Stift'],
         risks: ['Strecken richtig messen', 'Halt an Bücherei oder Ampel vergessen', 'Farbe oder Wartezeit falsch', 'Evo verlässt die Straße',
                 'Warten, Licht und Klang in der falschen Reihenfolge', 'Ich denke, Evo sieht die Ampel selbst (er wartet nur)'] },
    8: { stuff: ['Map, mit 100 % gedruckt', 'Lineal', 'iPad oder Computer'],
         risks: ['Schleife falsch aufgebaut', 'Drehrichtung auf der Treppe vertauscht', 'Stufen zu lang oder zu kurz', 'Licht- und Klangblöcke an der falschen Stelle',
                 'Das Muster der Treppe falsch erkannt', 'Licht und Klang in der Schleife statt danach'] },
    9: { stuff: ['Map, mit 100 % gedruckt', 'iPad oder Computer', 'Evo kalibriert'],
         risks: ['Evo erkennt den roten Zaun nicht', 'Evo fährt über den Zaun', 'Evo bleibt in einer Ecke hängen', 'Bedingung »Untergrundfarbe« falsch eingestellt',
                 'Die Bedingung steht außerhalb der Schleife', 'Nicht kalibriert – Evo erkennt die Farbe unsicher'] },
    10: { stuff: ['Map, mit 100 % gedruckt', 'iPad oder Computer', 'Evo kalibriert', 'meine Hand als Steuerung'],
          risks: ['Sensor reagiert nicht auf die Hand', 'Evo berührt eine Pylone', 'Evo erkennt die Garage nicht', 'Schleife endet nicht',
                  'Zwei Sensoren gleichzeitig – ich verliere den Überblick'] },
    11: { stuff: ['Map, mit 100 % gedruckt', 'Lineal', 'iPad oder Computer', 'Stift'],
          risks: ['Fehler nicht gefunden', 'Strecke falsch nachgemessen', 'Drehrichtung falsch gelesen', 'Neuen Fehler eingebaut',
                  'Mehrere Dinge auf einmal geändert'] },
    12: { stuff: ['Map, mit 100 % gedruckt', 'iPad oder Computer', 'Evo kalibriert', 'Stoppuhr zum Vergleich'],
          risks: ['Evo verliert die Linie in Kurven', 'An einer Kreuzung falsch abgebogen', 'Timer startet zu früh oder gar nicht', 'Zu schnell eingestellt',
                  'Startsignal (rot, grün) und Zeitmessung vermischt', 'Fehler aus Karte 11 treten wieder auf'] }
  };
  /* Lernpfad (Programmier-Roadmap M8): Abschnitt, Editor-Stufe, neue Begriffe und Kann-Satz je Karte.
     Ab M13 für die Map-Karten 4–12 zusätzlich nach dem Konzept »Voraussetzungen und Concept-Map-Stichworte«:
       vorwissen  – vorgeschlagene Vorwissen-Knoten (Begriffs-ids) für den Planungsschritt
       leitfrage  – { planen, auswerten }: Leitfrage im Vorwissen- bzw. Auswerte-Dialog der Concept Map
       reflexion  – { individuum, team }: Zusatzfrage dieser Karte zu den festen Rahmenfragen (REFLEXION) */
  const ABSCHNITTE = { A: 'Einführung', B: 'Sequenz', C: 'Schleife', D: 'Sensoren', E: 'Fehler finden', F: 'Abschluss' };
  const LERNPFAD = {
    1: { abschnitt: 'A', stufe: '1–5', begriffe: ['block', 'stufe'], kann: 'Ich finde einen Block in der richtigen Stufe.' },
    2: { abschnitt: 'A', stufe: '2', begriffe: ['programm', 'befehl'], kann: 'Ich baue ein Programm aus mehreren Blöcken.' },
    3: { abschnitt: 'A', stufe: '2', begriffe: ['ueberspielen', 'kalibrieren'], kann: 'Ich spiele ein Programm auf meinen Evo.' },
    4: { abschnitt: 'B', stufe: '2', begriffe: ['reihenfolge', 'strecke', 'drehung'], kann: 'Ich plane eine Strecke und messe sie in mm.',
         vorwissen: ['programm', 'befehl', 'block', 'ueberspielen', 'kalibrieren'],
         leitfrage: { planen: 'Welche Begriffe aus den Einführungskarten helfen dir, einen Weg um den Block zu planen?',
                      auswerten: 'Wo hängt »Reihenfolge« in deiner Map? Mit welchem Begriff verbindest du es?' },
         reflexion: { individuum: 'Welchen Vorschlag von mir hat das Team übernommen, welchen nicht? Wie wurde das entschieden?',
                      team: 'Wie haben wir die Strecken geschätzt und gemessen? Wer hat was gemacht, und wie haben wir die Werte verglichen?' } },
    5: { abschnitt: 'B', stufe: '2', begriffe: ['licht', 'klang'], kann: 'Ich kombiniere Fahren, Licht und Klang.',
         vorwissen: ['reihenfolge', 'block', 'strecke'],
         leitfrage: { planen: 'Was weißt du schon über Reihenfolge, Strecke und Drehung? Welche Blöcke brauchst du für Licht und Klang?',
                      auswerten: 'Wie hängen Licht und Klang mit dem Fahren zusammen?' },
         reflexion: { individuum: 'Welche Idee für Licht oder Klang war meine? Erkläre, warum sie zur Fahrt passt.',
                      team: 'Wie haben wir uns auf eine Idee geeinigt, wenn wir verschiedene hatten?' } },
    6: { abschnitt: 'B', stufe: '2', begriffe: ['schritte'], kann: 'Ich rechne eine Strecke in Schritte um.',
         vorwissen: ['strecke', 'mm', 'reihenfolge', 'drehung'],
         leitfrage: { planen: 'Wie viele Zentimeter ist ein Schritt? Was weißt du schon über Strecken?',
                      auswerten: 'Wie verbindest du »Schritte« mit »Strecke«? Welches Wort schreibst du an die Linie?' },
         reflexion: { individuum: 'Erkläre den Rechenweg von Strecke zu Schritten so, dass dein Partner oder deine Partnerin ihn nachmachen kann.',
                      team: 'Wer hat gerechnet und wer kontrolliert? Haben wir die Rollen getauscht? Was hat die Kontrolle gebracht?' } },
    7: { abschnitt: 'B', stufe: '2', begriffe: ['warten'], kann: 'Ich lasse Evo an der richtigen Stelle anhalten.', extra: 'vorhersage',
         vorwissen: ['schritte', 'strecke', 'licht', 'klang', 'reihenfolge'],
         leitfrage: { planen: 'Was musst du tun, damit Evo an der richtigen Stelle anhält? Was weißt du schon über Sekunden?',
                      auswerten: 'Was passiert mit der Bewegung, wenn Evo wartet? Mit welchem Begriff verbindest du »Warten«?' },
         /* Die Vorhersage selbst steht vor dem Test im Testschritt (EXTRA.vorhersage) */
         reflexion: { individuum: 'Stimmte deine Vorhersage? Woran lag es, wenn nicht?',
                      team: 'Haben wir die Vorhersagen vor dem Test getrennt notiert und danach verglichen? Was haben wir daraus gelernt?' } },
    8: { abschnitt: 'C', stufe: '2', begriffe: ['schleife'], kann: 'Ich fasse gleiche Schritte in einer Schleife zusammen.', extra: 'loesungen',
         vorwissen: ['reihenfolge', 'strecke', 'drehung', 'schritte'],
         leitfrage: { planen: 'Welche Schritte wiederholen sich auf der Treppe? Welche Begriffe brauchst du dafür?',
                      auswerten: 'Was wiederholt die Schleife? Mit welchem Begriff verbindest du sie?' },
         reflexion: { individuum: 'Welche der beiden richtigen Lösungen finde ich tragfähiger, wenn die Treppe doppelt so hoch wäre? Begründe.',
                      team: 'Haben wir bewusst nach der zweiten Lösung gesucht? Wie haben wir beide Lösungen gemeinsam bewertet?' } },
    9: { abschnitt: 'D', stufe: '3', begriffe: ['bedingung', 'farbsensor'], kann: 'Ich lasse Evo auf die Untergrundfarbe reagieren.',
         vorwissen: ['schleife', 'reihenfolge', 'drehung'],
         leitfrage: { planen: 'Was soll Evo tun, wenn er den roten Zaun sieht? Welche Begriffe gehören zu »wenn … dann«?',
                      auswerten: 'Was prüft die Bedingung? Wie hängt sie mit dem Farbsensor zusammen?' },
         reflexion: { individuum: 'Formuliere die Regel in »Wenn … dann …« in eigenen Worten. Habe ich sie meinem Partner oder meiner Partnerin erklärt oder nur vorgemacht?',
                      team: 'Wer hat getestet, wer beobachtet? Haben wir Beobachtungen aufgeschrieben, bevor wir etwas geändert haben?' } },
    10: { abschnitt: 'D', stufe: '3–4', begriffe: ['abstandssensor', 'wiederholebis'], kann: 'Ich steuere Evo mit meiner Hand.',
          vorwissen: ['schleife', 'bedingung', 'farbsensor'],
          leitfrage: { planen: 'Woran erkennt Evo deine Hand und woran die Garage? Welche Begriffe helfen dir?',
                       auswerten: 'Wann endet die Wiederholung? Wie hängen Abstandssensor und Farbsensor mit der Schleife zusammen?' },
          reflexion: { individuum: 'Welche Aufgabe (Hand führen, Evo beobachten, Programm ändern) habe ich übernommen? Habe ich auch eine andere ausprobiert?',
                       team: 'Wie sind wir damit umgegangen, wenn eine Pylone berührt wurde und wir von vorn beginnen mussten? Was hat uns geholfen?' } },
    11: { abschnitt: 'E', stufe: '2', begriffe: ['fehler'], kann: 'Ich finde und behebe Fehler Block für Block.', extra: 'fehlerarten',
          vorwissen: ['reihenfolge', 'strecke', 'schritte', 'drehung', 'licht'],
          leitfrage: { planen: 'Wie gehst du vor, um einen Fehler zu finden? Welche Begriffe aus den Karten davor helfen dir?',
                       auswerten: 'Wo lag dein Fehler? Wie hast du ihn gefunden? Wo hängt »Fehler« in deiner Map?' },
          reflexion: { individuum: 'Welchen Fehler habe ich selbst gefunden, und woran habe ich ihn erkannt?',
                       team: 'Haben wir erst einzeln gesucht und dann verglichen? Hat das gegenüber gemeinsamem Suchen etwas verbessert?' } },
    12: { abschnitt: 'F', stufe: '5', begriffe: ['linie', 'kreuzung', 'timer'], kann: 'Ich verbinde alles in einem eigenen Programm.',
          vorwissen: ['schleife', 'bedingung', 'farbsensor', 'warten', 'licht', 'fehler'],
          leitfrage: { planen: 'Welche Begriffe aus allen Karten brauchst du für die Rennstrecke? Markiere sie in deiner Map.',
                       auswerten: 'Welche Verbindung war für dich neu? Welche ist noch offen und wird dein nächstes Ziel?' },
          reflexion: { individuum: 'Welche Verbindung in meiner Map war neu? Wie hat mir mein Partner oder meine Partnerin geholfen, sie zu verstehen?',
                       team: 'Wie hat sich unsere Zusammenarbeit seit Karte 4 verändert? Was behalten wir bei, was machen wir nächstes Mal anders?' } }
  };
  /* Äste der Concept Map (Konzept Abschnitt 2): Programm in der Mitte, vier Äste.
     farbe ist ein Vorschlag für die Darstellung (Programmier-Roadmap M15). */
  const ASTE = {
    zentrum: { name: 'Programm', farbe: '#12355b' },
    bewegung: { name: 'Bewegung', farbe: '#2f7fc1' },
    ausgabe: { name: 'Ausgabe', farbe: '#c2410c' },
    steuerung: { name: 'Steuerung', farbe: '#2f9e55' },
    fehler: { name: 'Fehler finden', farbe: '#8e44ad' }
  };
  /* Begriffe der Concept Map
     karte – ab dieser Karte liegt der Begriff in der Ablage
     kat   – Kategorie im Editor (englisch wie in OzoBlockly)
     ast   – Ast der Concept Map (ASTE)
     bloecke – Blöcke im Editor (Programmier-Roadmap M18): abgeglichen mit den Befehls-Dateien der Stufen 1–5,
               die als Daten in Karte 1 (#ozodata) liegen. Kurzform des Blocktexts, »…« steht für ein Auswahlfeld
               oder eine Zahl; in Klammern die Stufe, ab der es den Block gibt.
     Pflicht-Begriffe einer Karte stehen in LERNPFAD[n].begriffe; die übrigen sind ergänzende Begriffe. */
  const BEGRIFFE = [
    { id: 'programm', wort: 'Programm', karte: 2, kat: '', ast: 'zentrum' },
    { id: 'block', wort: 'Block', karte: 1, kat: '', ast: 'zentrum' },
    { id: 'stufe', wort: 'Stufe', karte: 1, kat: '', ast: 'zentrum' },
    { id: 'editor', wort: 'Editor', karte: 1, kat: '', ast: 'zentrum' },
    { id: 'befehl', wort: 'Befehl', karte: 2, kat: '', ast: 'zentrum' },
    { id: 'ueberspielen', wort: 'Überspielen', karte: 3, kat: '', ast: 'zentrum' },
    { id: 'kalibrieren', wort: 'Kalibrieren', karte: 3, kat: '', ast: 'zentrum', bloecke: [] },
    { id: 'reihenfolge', wort: 'Reihenfolge', karte: 4, kat: '', ast: 'steuerung' },
    { id: 'strecke', wort: 'Strecke', karte: 4, kat: 'Movement', ast: 'bewegung', bloecke: ['move forward … steps (2)', 'move distance: mm (4)'] },
    { id: 'mm', wort: 'mm', karte: 4, kat: '', ast: 'bewegung' },
    { id: 'drehung', wort: 'Drehung', karte: 4, kat: 'Movement', ast: 'bewegung', bloecke: ['rotate left / right (2)', 'rotate angle: deg (4)'] },
    { id: 'licht', wort: 'Licht', karte: 5, kat: 'Light Effects', ast: 'ausgabe', bloecke: ['set top light color (2)'] },
    { id: 'klang', wort: 'Klang', karte: 5, kat: 'Sounds', ast: 'ausgabe', bloecke: ['play happy … (2)'] },
    { id: 'schritte', wort: 'Schritte', karte: 6, kat: 'Movement', ast: 'bewegung', bloecke: ['move forward … steps (2)'] },
    { id: 'warten', wort: 'Warten', karte: 7, kat: 'Timing', ast: 'ausgabe', bloecke: ['wait … second(s) (2)'] },
    { id: 'sekunden', wort: 'Sekunden', karte: 7, kat: '', ast: 'ausgabe' },
    { id: 'schleife', wort: 'Schleife', karte: 8, kat: 'Loops', ast: 'steuerung', bloecke: ['repeat … times (2)', 'repeat forever (2)'] },
    { id: 'wiederholung', wort: 'Wiederholung', karte: 8, kat: '', ast: 'steuerung' },
    { id: 'bedingung', wort: 'Bedingung', karte: 9, kat: 'Logic', ast: 'steuerung', bloecke: ['if surface color is … (3)', 'if … do (4)'] },
    { id: 'sensor', wort: 'Sensor', karte: 9, kat: '', ast: 'steuerung' },
    { id: 'farbsensor', wort: 'Farbsensor', karte: 9, kat: 'Logic', ast: 'steuerung', bloecke: ['if surface color is … (3)', 'get surface color (4)'] },
    { id: 'rueckwaerts', wort: 'rückwärts', karte: 9, kat: 'Movement', ast: 'bewegung', bloecke: ['move backward … steps (2)'] },  /* im Block »move« die Auswahl »backward« (am Editor bestätigt) */
    { id: 'abstandssensor', wort: 'Abstandssensor', karte: 10, kat: 'Sensors', ast: 'steuerung', bloecke: ['object in front … if (3)', 'read proximity sensor (4)'] },
    { id: 'wiederholebis', wort: 'Wiederhole, bis …', karte: 10, kat: 'Loops', ast: 'steuerung', bloecke: ['repeat forever + break out of loop (3)', 'repeat while / until (4)'] },  /* »until« ist eine Auswahl im Block »repeat« (am Editor bestätigt) */
    { id: 'sprache', wort: 'Sprache', karte: 10, kat: 'Sounds', ast: 'ausgabe', bloecke: ['say color … (2)'] },
    { id: 'fehler', wort: 'Fehler finden', karte: 11, kat: '', ast: 'fehler' },
    { id: 'testen', wort: 'testen', karte: 11, kat: '', ast: 'fehler' },
    { id: 'beobachten', wort: 'beobachten', karte: 11, kat: '', ast: 'fehler' },
    { id: 'verbessern', wort: 'verbessern', karte: 11, kat: '', ast: 'fehler' },
    { id: 'linie', wort: 'Linie folgen', karte: 12, kat: 'Line Navigation', ast: 'bewegung', bloecke: ['follow line to next intersection (3)'] },
    { id: 'kreuzung', wort: 'Kreuzung', karte: 12, kat: 'Line Navigation', ast: 'bewegung', bloecke: ['pick direction: … (3)'] },
    { id: 'timer', wort: 'Timer', karte: 12, kat: 'Timing', ast: 'steuerung', bloecke: ['set timer value (5)', 'get timer value (s) (5)'] }
  ];
  /* Beschriftungen für Verbindungen (feste Auswahl, damit keine Tastatur nötig ist), nach dem Konzept.
     Verbindungen, die noch ein älteres Wort tragen (»gehört zu«, »hilft bei«), bleiben im Lernstand
     und werden weiter angezeigt; zur Auswahl stehen nur noch diese Wörter. */
  /* Kartenspezifische Teile der Reflexion (Programmier-Roadmap M17), Schlüssel LERNPFAD[n].extra:
       vorhersage  – Karte 7: Gesamtwartezeit vor dem Test vorhersagen, danach mit der Beobachtung vergleichen
       loesungen   – Karte 8: beide richtigen Lösungen festhalten (vor der Schleife, Schleife × n, danach)
       fehlerarten – Karte 11: gefundene Fehlerarten benennen */
  const EXTRA = {
    vorhersage: { frage: 'Wie lange wartet Evo insgesamt? Sage es vorher, bevor ihr testet.', beobachtet: 'Wie lange hat Evo beim Test wirklich gewartet?', max: 30 },
    loesungen: { bloecke: ['move forward', 'rotate left', 'rotate right', 'set top light color blue', 'set top light color green', 'play happy'],
                 teile: { vor: 'vor der Schleife', schleife: 'in der Schleife', nach: 'nach der Schleife' } },
    fehlerarten: ['falsche Zahl (Strecke)', 'falsche Drehrichtung', 'falsche Reihenfolge', 'Block an der falschen Stelle', 'Block fehlt', 'Block zu viel']
  };
  const VERBINDUNGEN = ['braucht', 'besteht aus', 'wiederholt', 'prüft', 'misst', 'steuert', 'ersetzt', 'ergänzt', 'liegt in', 'führt zu', 'endet, wenn'];
  /* Reflexion im Team: feste Rahmenfragen, auf jedem Formular gleich (Konzept Abschnitt 3).
     Jede Person füllt ihren Lernstand auf dem eigenen Gerät aus: erst »Individuum« allein,
     dann »Team« im Gespräch mit der Partnerin oder dem Partner. Dazu kommt die Zusatzfrage
     der Karte (LERNPFAD[n].reflexion). Umsetzung als Baustein: Programmier-Roadmap M14. */
  const REFLEXION = {
    regel: 'Wechselt nach jedem Test die Rollen: Ozobot bedienen, Map lesen, messen, notieren.',
    sprache: 'Eine geringe Beteiligung oder eine offene Frage ist ein Anlass zum Lernen, kein Vorwurf.',
    individuum: {
      beteiligung: {
        frage: 'Wie haben wir uns bei dieser Karte eingebracht?',
        skala: ['ich viel weniger als mein Partner oder meine Partnerin', 'ich etwas weniger', 'gleichberechtigt', 'ich etwas mehr', 'ich viel mehr'],
        /* Folgefrage je Skalenwert 1–5 */
        folge: {
          1: ['Was hat mich gebremst?', 'Was kann ich beim nächsten Mal tun, um mich mehr einzubringen?'],
          2: ['Was hat mich gebremst?', 'Was kann ich beim nächsten Mal tun, um mich mehr einzubringen?'],
          3: ['Woran habe ich gemerkt, dass es gleichberechtigt war?', 'Was wollen wir beibehalten?'],
          4: ['Was kann ich beim nächsten Mal tun, um meine Partnerin oder meinen Partner mehr einzubeziehen?'],
          5: ['Was kann ich beim nächsten Mal tun, um meine Partnerin oder meinen Partner mehr einzubeziehen?']
        }
      },
      verstehen: ['Erkläre den neuen Begriff dieser Karte in eigenen Worten, ohne auf die Map zu schauen.', 'Was ist mir noch unklar?'],
      strategie: {
        frage: 'Welche Strategie hat mir geholfen?',
        optionen: ['vorhersagen', 'Schritt für Schritt testen', 'Map ansehen'],
        wieder: 'Würde ich sie wieder nutzen?'
      }
    },
    team: {
      vergleichen: 'Legt eure Skalenwerte nebeneinander. Stimmen sie überein? Wenn nicht, woran liegt das?',
      rollen: {
        frage: 'Wer hat den Ozobot bedient, die Map gelesen, gemessen, notiert?',
        optionen: ['Ozobot bedient', 'Map gelesen', 'gemessen', 'notiert'],
        wechsel: 'Habt ihr gewechselt?',
        naechstes: 'Wer übernimmt beim nächsten Mal welche Rolle?'
      },
      vereinbarung: 'Auf welche eine Sache wollen wir bei der nächsten Karte in der Zusammenarbeit achten?',
      partner: 'Deine Partnerin oder dein Partner ergänzt oder korrigiert deine Erklärung.'
    },
    /* Kurzfassung bei knapper Zeit: Skala, eine Folgefrage, Vereinbarung */
    kurz: ['beteiligung', 'folge', 'vereinbarung']
  };
  const KEY = (window.LSX && LSX.KEY) || 'inf-rg-5-6:lernstand';
  window.SRLD = {
    CARDS, KEY, ABSCHNITTE, LERNPFAD, BEGRIFFE, VERBINDUNGEN, ASTE, REFLEXION, EXTRA,
    pfad: n => LERNPFAD[n] || null,
    begriff: id => BEGRIFFE.find(b => b.id === id) || null,
    ast: id => ASTE[(BEGRIFFE.find(b => b.id === id) || {}).ast] || null,
    /* Blöcke eines Begriffs als [{ text, stufe }] (Stufe aus der Klammer am Ende) */
    bloecke: id => ((BEGRIFFE.find(b => b.id === id) || {}).bloecke || []).map(t => { const m = /^(.*) \((\d)\)$/.exec(t); return m ? { text: m[1], stufe: +m[2] } : { text: t, stufe: 0 }; }),
    /* Lernstand aus dem Browser-Speicher lesen */
    load() {
      try { const t = localStorage.getItem(KEY); if (t) { const o = JSON.parse(t); if (o && o.app === 'ozobot-lernkarten') return o; } } catch (e) {}
      return { app: 'ozobot-lernkarten', version: 1, cards: {}, srl: { cards: {} } };
    },
    mapCards: () => CARDS.filter(c => c.n >= 4),
    title: n => (CARDS.find(c => c.n === +n) || {}).title || ('Karte ' + n),
    plan: n => PLAN[n] || { stuff: STUFF_STD, risks: RISKS_STD },
    FACES: ['ganz schlecht', 'eher schlecht', 'geht so', 'eher gut', 'richtig gut'],
    ABL: ['Evo macht nicht, was ich will', 'Es ist laut', 'Ich komme nicht weiter', 'Jemand stört mich', 'Ich bin müde', 'Ich bin nicht abgelenkt.', 'Ich bin konzentriert.', 'Ich bin fit.', 'Ich fühle mich ok. Nichts Besonderes heute.'],
    ABL_POS: [5, 6, 7], ABL_NEU: [8],
    KRIT: ['individuell', 'in Teilziele einteilbar', 'realistisch', 'nicht zu leicht'],
    LUST: ['gar keine', 'wenig', 'geht so', 'Lust', 'große Lust'],
    SCHWER: ['sehr leicht', 'leicht', 'mittel', 'schwer', 'sehr schwer'],
    ERLEBT: ['Evo machte nicht, was ich wollte', 'Ich kam nicht weiter', 'Ich wurde gestört', 'Ich bin stolz.', 'Es hat Spaß gemacht.', 'Ich war konzentriert.'],
    ERLEBT_NEG: [0, 1, 2],
    STARS: ['gar nicht zufrieden', 'wenig zufrieden', 'geht so', 'zufrieden', 'sehr zufrieden'],
    ERG: { ja: 'erreicht', teils: 'teilweise', nein: 'nicht erreicht' },
    GEKLAPPT: { ja: 'Ja, fast alles', teils: 'Teilweise', nein: 'Eher nicht' },
    VERBESSERT: { deutlich: 'Ja, deutlich', etwas: 'Ja, etwas', kaum: 'Kaum', nein: 'Nein' },
    WIE: ['Ich setze mir genauere Ziele.', 'Ich zerlege Aufgaben in Teilziele.', 'Ich plane besser.', 'Ich schätze die Zeit besser ein.', 'Ich teste genauer.', 'Ich finde Fehler schneller.', 'Ich programmiere sicherer.', 'Ich gebe nicht so schnell auf.', 'Ich lasse mich weniger ablenken.'],
    esc: t => String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'),
    /* Auszug der Reflexion im Team einer Map-Karte (für Druck, Lehrkraft-Ansicht, Gesamtauswertung) */
    reflexion(LS, n) {
      const r = (LS.srl && LS.srl.cards && LS.srl.cards[n] && LS.srl.cards[n].reflexion) || null;
      if (!r) return { vorhanden: false, fertig: false };
      const i = r.individuum || {}, t = r.team || {}, Q = REFLEXION, kf = (LERNPFAD[n] || {}).reflexion || {};
      const fr = i.beteiligung ? Q.individuum.beteiligung.folge[i.beteiligung] : [];
      const tx = v => (v || '').trim();
      return {
        vorhanden: true, fertig: !!r.fertig, am: r.fertigAm || null, kurz: !!r.kurz,
        bet: i.beteiligung || 0, betText: i.beteiligung ? Q.individuum.beteiligung.skala[i.beteiligung - 1] : '',
        folge: fr.map((q, k) => ({ q, a: tx((i.folge || [])[k]) })).filter(x => x.a),
        verstehen: tx(i.verstehen), unklar: tx(i.unklar),
        strategie: (i.strategie || []).map(k => Q.individuum.strategie.optionen[k]).filter(Boolean), wieder: i.wieder || '',
        karteI: { q: kf.individuum || '', a: tx(i.karte) },
        partner: tx(t.partner), partnerWert: t.partnerWert || 0,
        passt: i.beteiligung && t.partnerWert ? i.beteiligung + t.partnerWert === 6 : null, abweichung: tx(t.abweichung),
        rollen: Q.team.rollen.optionen.map((ro, k) => ({ rolle: ro, wer: (t.rollen || {})[k] || '' })).filter(x => x.wer),
        gewechselt: t.gewechselt || '', naechste: tx(t.naechste), ergaenzung: tx(t.ergaenzung),
        karteT: { q: kf.team || '', a: tx(t.karte) }, vereinbarung: tx(t.vereinbarung),
        /* M17: kartenspezifische Teile, M18: Zeitbedarf in Sekunden */
        vorhersage: i.vorhersage && i.vorhersage.sek != null ? { sek: i.vorhersage.sek, vorTest: !!i.vorhersage.vorTest } : null,
        beobachtet: i.beobachtet != null ? i.beobachtet : null,
        loesungen: (i.loesungen || []).map(l => this.loesungText(l)).filter(Boolean),
        fehlerarten: (i.fehlerarten || []).map(k => EXTRA.fehlerarten[k]).filter(Boolean),
        dauer: r.dauer || 0,
        zusatz: (() => { const z = (LS.srl.cards[n] || {}).zusatz; return z ? { geloest: Object.values(z).filter(x => x && x.ok).length, versucht: Object.keys(z).length } : null; })()
      };
    },
    WER: { ich: 'ich', partner: 'Partner/in', beide: 'beide' },
    /* Lösung aus Karte 8 als Text: »move forward, repeat 3 × [ … ], play happy« */
    loesungText(l) {
      if (!l) return '';
      const B = EXTRA.loesungen.bloecke, w = a => (a || []).map(k => B[k]).filter(Boolean);
      const vor = w(l.vor), sch = w(l.schleife), nach = w(l.nach);
      if (!vor.length && !sch.length && !nach.length) return '';
      return vor.concat(sch.length ? ['repeat ' + (l.mal || 2) + ' × [ ' + sch.join(', ') + ' ]'] : [], nach).join(', ');
    },
    /* Auszug aller SRL-Angaben einer Map-Karte aus einem Lernstand */
    karte(LS, n) {
      const s = (LS.srl && LS.srl.cards && LS.srl.cards[n]) || {};
      const c = (LS.cards && LS.cards[n]) || {};
      const p = (c.data && c.data.plan) || {};
      const z = s.ziel || {}, e = s.einschaetzung || {}, a = s.auswertung || {}, em = s.emotionen || {};
      const pl = this.plan(n), evo = LS.evo || 'mein Evo';
      const matList = ['Evo (' + evo + ')'].concat(pl.stuff);
      const tz = (z.teilziele || []).map((t, i) => ({ t: (t || '').trim(), i })).filter(x => x.t);
      return {
        n, title: this.title(n), done: !!c.done,
        ziel: (z.text || '').trim(), teilziele: tz, kriterien: (z.kriterien || []).map(i => this.KRIT[i]).filter(Boolean),
        vorher: { gefuehl: e.gefuehl || 0, lust: e.lust || 0, schwer: e.schwierigkeit || 0, abl: (em.ablenkung || []).map(i => this.ABL[i]).filter(Boolean).concat((em.eigene || []).map(x => x.t)), fokus: em.fokus || '' },
        plan: { material: (p.material || []).map(i => matList[i]).filter(Boolean), minuten: p.minuten || 0, risiken: (p.risiken || []).map(i => pl.risks[i]).filter(Boolean), gegen: p.gegenmittel || '', fertig: !!p.fertig },
        aw: {
          fertig: !!a.fertig, am: a.fertigAm || null, erg: a.ergebnis || {}, gefuehl: a.gefuehl || 0, sterne: a.sterne || 0, schwer: a.schwierigkeit || 0,
          minuten: a.minuten || 0, erlebt: (a.erlebt || []).map(i => this.ERLEBT[i]).filter(Boolean), erlebtNeg: (a.erlebt || []).some(i => this.ERLEBT_NEG.includes(i)),
          hilfe: a.hilfe || '', ursachen: (a.ursachen || []).map(i => i === 99 ? 'Alles hat geklappt.' : pl.risks[i]).filter(Boolean), ursacheText: a.ursacheText || '',
          vorsatz: (a.vorsatz || '').trim(), gelungen: (a.gelungen || '').trim()
        },
        checks: (c.data && c.data.checks) || []
      };
    }
  };
})();
