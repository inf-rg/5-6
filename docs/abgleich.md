# Abgleich: Karten, Editor-Stufen und Blocknamen (M18)

Stand: 06.12.2026. Grundlage sind die Befehls-Dateien der Stufen 1–5, die als Daten in
`karten/Karte-1_Stufen-umschalten.html` (`<script id="ozodata">`) liegen, das Konzept
»Voraussetzungen und Concept-Map-Stichworte Ozobot Evo« und die Karten selbst.
Die Ordner `Befehle\Stufe 1–5` auf der Festplatte wurden nicht direkt geöffnet. Wenn sich dort
etwas geändert hat, muss dieser Abgleich mit den neuen Dateien wiederholt werden.

## Editor-Stufen je Karte

Die Karte nennt die Stufe im Schritt »Programmieren«, der Editor-Knopf öffnet sie (`mode=…`).
Geprüft ist, ob alle Blöcke, die die Aufgabe braucht, in dieser Stufe vorhanden sind.

| Karte | Stufe (Karte, Link) | gebraucht | in der Stufe vorhanden | Ergebnis |
|---|---|---|---|---|
| 4 Mein Block | 2 | move forward, rotate | ja | passt; leichter: Stufe 1 (Bild-Blöcke) |
| 5 Karnevalsfahrt | 2 | move, rotate, zigzag/skate/spin, set top light color, play | ja | passt |
| 6 Mein Block mit Straße | 2 | move forward … steps, rotate | ja | passt; Zusatz: Stufe 4 (move distance mm, rotate angle deg) |
| 7 Zum Training | 2 | move, rotate, wait … second(s), set top light color, play happy | ja | passt |
| 8 Aufs Dach | 2 | repeat … times, move, rotate, set top light color, play happy | ja | passt |
| 9 Bleib im Gehege | 3 | repeat forever, if surface color is … do, move backward, rotate | ja | passt |
| 10 Pylonen-Parcours | 4 (Map: 3 und 4) | Hand: object in front (Stufe 3) oder read proximity sensor (Stufe 4); Ausstieg: break out of loop (Stufe 3) oder repeat while/until (Stufe 4); Garage: if surface color is black (Stufe 3) bzw. get surface color (Stufe 4); say color | ja | passt; mit Stufe 3 geht es auch (repeat forever + break) |
| 11 Fehlersuche | 2 | move forward … steps, rotate, set top light color | ja | passt |
| 12 Rennstrecke | 5 | set timer value / get timer value (nur Stufe 5), follow line to next intersection, pick direction, say number, Lichteffekt »police car lights« | ja | passt; der Timer gibt es erst ab Stufe 5 |

## Blocknamen der Begriffe

Eingetragen in `assets/js/srl-daten.js` (`BEGRIFFE[].bloecke`, Stufe in Klammern).
Die Concept Map zeigt den ersten Block unter dem Begriff und alle Blöcke im Kasten »… im Editor«,
wenn ein Begriff angetippt ist.

| Begriff | Block (ab Stufe) | Bemerkung |
|---|---|---|
| Kalibrieren | – | kein Block: Kalibrieren gehört zum Überspielen (Karte 3, »FLASHING«). Das Konzept nennt »calibrate«. |
| Strecke, Schritte | move forward … steps (2), move distance: mm (4) | In Stufe 2 heißt der Block »move forward distance … step(s) speed …«. |
| rückwärts | move backward … steps (2) | Bestätigt (06.12.2026): »forward/backward« ist ein Auswahlfeld im Block »move« (move forward/backward, distance, speed). Stufe 1 hat eigene Rückwärts-Bilder. |
| Drehung | rotate left / right (2), rotate angle: deg (4) | In Stufe 2 »rotate slight left« mit Auswahlfeld. |
| Licht | set top light color (2) | |
| Klang | play happy … (2) | Das Konzept nennt »play sound«; im Editor heißt der Block »play« mit Auswahl (happy, sad, …). |
| Sprache | say color … (2) | auch »say number«, »say direction«. Das Konzept nennt »say«. |
| Warten | wait … second(s) (2) | Kategorie »Timing« (in Stufe 1 »Wait«). |
| Schleife | repeat … times (2), repeat forever (2) | Das Konzept nennt »repeat«. |
| Wiederhole, bis … | repeat forever + break out of loop (3), repeat while / until (4) | Das Konzept nennt »repeat until«. Im Editor zeigt der Block »repeat while«; »until« ist vermutlich das Auswahlfeld (wie in Blockly). Bitte am Editor prüfen. |
| Bedingung | if surface color is … (3), if … do (4) | In Stufe 3 steckt die Bedingung im Block (Kategorie »Logic«). |
| Farbsensor | if surface color is … (3), get surface color (4) | Kategorie »Logic« (nicht »Sensors«). |
| Abstandssensor | object in front … if (3), read proximity sensor (4) | Kategorie »Sensors«. |
| Linie folgen | follow line to next intersection (3) | Das Konzept nennt »follow line«. |
| Kreuzung | pick direction: … (3) | auch »if there is way … do«. |
| Timer | set timer value (5), get timer value (s) (5) | Das Konzept nennt »timer«. Nur in Stufe 5. |

## Karten 1–3 und 5

Zu diesen Karten lag im Konzept kein Material vor. Abgleich der Karten mit dem Lernpfad:

| Karte | Lernpfad (Begriffe, Stufe) | in der Karte | Ergebnis |
|---|---|---|---|
| 1 Stufen umschalten | Block, Stufe, Editor; Stufe 1–5 | alle Stufen mit ihren Kategorien, Suchaufgabe, Test | passt |
| 2 Programm zusammenklicken | Programm, Befehl; Stufe 2 | Stufe 2: move forward, set top light color, rotate | passt; Licht kommt hier schon vor, als Begriff aber erst in Karte 5 |
| 3 Programm überspielen | Überspielen, Kalibrieren; Stufe 2 | FLASHING, Kalibrieren, Laden, Starten, Bluetooth | passt |
| 5 Karnevalsfahrt | Licht, Klang; Stufe 2 | Tanz (zigzag, skate, spin), Lichteffekte, Töne | passt; die Tanzblöcke sind keine eigenen Begriffe |

Offen bleibt der Abgleich mit den gedruckten Arbeitskarten 1–3 und 5, falls es sie gibt.

## Zeitbedarf der Reflexion

Die Reflexion speichert, wie lange sie offen war (`srl.cards[n].reflexion.dauer`, Sekunden, je Öffnen
höchstens 30 Minuten). Die Lehrkraft-Ansicht zeigt im Reiter »Zusammenarbeit« die mittlere Zeit je Map
(Zeile »⏱ Zeit«) und in der Tabelle der Map die Zeit jeder Person. Das Konzept rechnet mit 5–10 Minuten.
Gemessen wird in der Erprobung (M12): Lernstände einsammeln und in der Lehrkraft-Ansicht laden.
