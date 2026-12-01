# Ozobot-Lernkarten × Selbstreguliertes Lernen (SRL) – Konzept und Roadmap

Stand: 30.11.2026 · Grundlage: „SRL am Rhein-Gymnasium – Konzept kompakt“, „Methodenblatt Phasierung“ (beide vorrangig), DigitUS „SRL mit digitalen Medien“ (ergänzend)

---

## Teil A – Was sich durch GitHub ändert

Das pädagogische Konzept bleibt gleich: Rahmen um die Einheit (Ziele setzen/planen → realisieren → reflektieren) plus Plakat-Zyklus in den Karten (Ziel setzen → Strategie anwenden → Überprüfen → Reagieren). Geändert wird die **Technik und der Umgang mit Daten und Rechten**:

| Thema | Vorher (nur lokal) | Jetzt (GitHub + GitHub Pages) | Folge für das Konzept |
|---|---|---|---|
| **Öffentlichkeit** | Dateien nur im Schul-OneDrive | Repository und Seite öffentlich | Nur eigene Inhalte. Kein Material aus dem urheberrechtlich geschützten Lehrgang. Plakatsymbole und Reflexionsbogen der Schule nur mit Freigabe, sonst eigene Symbole und eigene Formulierungen. Aus dem DigitUS-Papier nur Ideen übernehmen, keine Folieninhalte und keine Logos. |
| **Schülerdaten** | JSON-Datei auf dem Gerät | Pages ist rein statisch, es gibt keinen Server | Lernstand bleibt **ausschließlich** auf dem Gerät (Browser-Speicher + JSON-Datei). Nichts wird hochgeladen. Abgabe läuft über schulische Wege (z. B. Teams). Datensparsam: Vorname oder Kürzel, keine Klassenlisten. Ein Datenschutzhinweis steht in der Oberfläche. |
| **Browser-Speicher** | `file://`, von Gerät zu Gerät unterschiedlich | Ein gemeinsamer Ursprung `<konto>.github.io` für **alle** Repos des Kontos | Alle Schlüssel mit Präfix versehen (`rg-ozobot-srl:`), damit nichts mit anderen Projekten kollidiert. Vorteil: Alle Karten teilen automatisch einen Lernstand. |
| **iPad / Safari** | lokale HTML-Dateien auf dem iPad schwierig | Aufruf per URL, das ist ideal | Safari löscht Browser-Speicher einer Website nach etwa 7 Tagen ohne Besuch. Die **JSON-Datei bleibt deshalb die verbindliche Sicherung**. Am Ende der Stunde gibt es einen „Sichern“-Hinweis. Optional als Web-App auf dem Home-Bildschirm (Meilenstein 7). |
| **Geteilte iPads** | – | Mehrere Lernende nacheinander am selben Gerät möglich | Funktion „Sichern & abmelden“: JSON exportieren und den Speicher leeren. Beim Start: „Weiterarbeiten / Lernstand laden / neu beginnen“. |
| **Pfade** | relativ | Projektseite liegt unter `/<repo>/` | Weiterhin **nur relative Pfade**, keine Pfade, die mit `/` beginnen. |
| **Datendateien** | `.json` per `fetch` geht unter `file://` nicht | Unter Pages ginge es | Damit beides funktioniert (Pages **und** lokal aus dem OneDrive-Ordner): klassische `<script>`-Dateien, Daten als `.js` (`window.RG = …`), kein Build-Schritt, keine ES-Module. `evo-sim.js` ist bereits so aufgebaut. |
| **Lösungen** | nur Lehrkraft | Quelltext für alle lesbar | Gestufte Hilfen und Lösungswege sind sichtbar. Das passt zur SRL-Logik der Selbstkontrolle. Bewertete Aufgaben mit geheimen Lösungen gehören **nicht** in das Repo. |
| **Versionen** | Dateistände im OneDrive | Git-Historie | Lernstand-Schema mit `version` und Migration. Caching wird über Versionsparameter `?v=` gesteuert. |
| **Medien** | Screenshots und Video im OneDrive | müssen ins Repo | Nur eigene oder freigegebene Bilder. Bei Screenshots der Ozobot-Software die Rechte prüfen. Den eigenen Nachbau des Editors bevorzugen. Dateigrößen klein halten. |

---

## Teil B – Zielarchitektur

### Ordnerstruktur (Repository = Ordner `Lernkarten`)

```
/
├─ index.html                  Startseite „Mein Lernprozess“ (Phase: Ziele setzen / planen)
├─ reflexion.html              Abschluss (Phase: Lernen reflektieren)
├─ lehrkraft.html              Auswertung mehrerer JSON-Dateien (alles nur lokal im Browser)
├─ karten/
│   └─ 01-stufen-umschalten.html, 02-…           (Phase: Lernen realisieren)
├─ assets/
│   ├─ js/  evo-sim.js · srl-store.js · srl-ui.js · kartenmenue.js
│   ├─ css/ karten.css · srl.css
│   └─ icons/srl/ ziel.svg · strategie.svg · ueberpruefen.svg · reagieren.svg
├─ daten/
│   ├─ karten.js               Liste aller Karten (einzige Quelle für Menü, Ziele, Kann-Sätze)
│   ├─ einheit-*.js            Problemfrage, Teilziele, Kriterien, Reflexionsfragen je Einheit
│   └─ bloecke-stufe-*.js      aus Werkzeuge/bloecke_daten.json erzeugt
├─ docs/  ROADMAP.md · schema.md · rechte.md
├─ tests/ (Node, ohne Abhängigkeiten)
├─ README.md · LICENSE · .nojekyll
```

### Module

- **`srl-store.js`**: Lernstand lesen/schreiben (`localStorage` mit Präfix, automatische Sicherung), JSON-Export/-Import, Migration von Version 1 (heutige Lernstand-Datei) auf Version 2, Protokoll `SRL.log(typ, daten)`, „Sichern & abmelden“.
- **`srl-ui.js` / `srl.css`**: Phasenleiste (4 Plakatsymbole) in der Titelleiste, Dialoge *Vorhersage*, *Überprüfen* (Checkliste), *Reagieren* (Fehlerstrategien), *Hilfeleiter* (Tipp 1 → Tipp 2 → Lösungsweg), Sichern-Erinnerung. Gestaltung passend zum Karten-Layout (dunkel, große Schrift, keine Scrollbalken, verdeckt keine Menüs).
- **`kartenmenue.js`**: Das Hamburger-Menü wird aus `daten/karten.js` erzeugt. Bestehende Markierungen bleiben (grüner Haken / Arbeitssymbol), neu ist eine Markierung „als Ziel gewählt“. Dazu kommen Einträge für Start- und Reflexionsseite.

### Schnittstelle für Karten (so wenig Eingriff wie möglich)

```js
// in einer Karte, am Aufgaben-Schritt:
SRL.karte({ id: 1, titel: 'Stufen umschalten' });          // einmal pro Karte
SRL.aufgabe({
  id: '1.a',
  vorhersage: { frage: 'Was wird Evo tun?', optionen: [...] },     // optional
  kriterien: ['Startblock vorhanden', 'Reihenfolge stimmt', 'in der Simulation getestet'],
  hilfen: ['Tipp 1 …', 'Tipp 2 …', 'Lösungsweg …'],
  pruefen: () => true | false                                   // vorhandene Prüfung der Karte
}).then(ergebnis => weiter());   // nach Erfolg geht es wie bisher automatisch zum nächsten Schritt
```

### Lernstand-Schema Version 2 (Entwurf)

```json
{
  "version": 2,
  "lernende": { "kuerzel": "", "evo": "Ozobot07" },
  "einheit": {
    "id": "lieferroboter",
    "ziele": [{ "karte": 1, "geschaetztMin": 15 }],
    "vorsatzVorher": "",
    "start": "ISO-Zeit"
  },
  "karten": {
    "1": { "status": "offen|aktiv|erledigt", "start": "", "ende": "", "aktivMin": 0,
           "aufgaben": { "1.a": { "versuche": 2, "hilfen": 1, "vorhersage": "richtig|falsch|–",
                                  "strategien": ["block-fuer-block"] } } }
  },
  "reflexion": { "kriterien": {}, "prozess": {}, "zielscheibe": null, "vorsatz": "" },
  "protokoll": [ ["ISO-Zeit", "typ", {}] ]
}
```

Grundregeln: Felder dürfen ergänzt werden, aber nicht umgedeutet. Bei jeder Änderung am Schema wird `version` erhöht und eine Migration geschrieben. Das Protokoll wird auf etwa 500 Einträge begrenzt.

---

## Teil C – Roadmap

Jeder Meilenstein ist für sich lauffähig und wird auf iPad (Safari) und PC (Edge) getestet, jeweils über Pages **und** lokal per `file://`.

### M0 – Repository-Grundlage
- Repository anlegen, Pages aktivieren (Branch `main`, Stammordner), `.nojekyll`, README.
- Lizenz festlegen (Vorschlag: Code MIT, Inhalte CC BY-SA 4.0).
- `docs/rechte.md`: Liste aller Medien und Symbole mit Herkunft und Freigabestatus.
- Vorhandene Karte 1 und `evo-sim.js` in die neue Struktur übernehmen, alle Pfade relativ.
- **Fertig, wenn:** Karte 1 über die Pages-URL und lokal identisch läuft.

### M1 – Datenkern `srl-store.js`
- Speichern/Laden mit Präfix, automatische Sicherung, Export/Import als JSON-Datei (iPad: Download in „Dateien“, Laden per Dateiauswahl).
- Schema Version 2 und Migration der heutigen Lernstand-Datei.
- „Sichern & abmelden“ sowie Startdialog (Weiterarbeiten / Laden / Neu).
- `tests/store.test.js` (Node): Migration, Präfix-Isolation, Export → Import ergibt denselben Stand.
- **Fertig, wenn:** Alte Lernstand-Dateien laden fehlerfrei, die Tests laufen grün.

### M2 – SRL-Bausteine `srl-ui.js`
- Phasenleiste mit 4 Symbolen (zunächst eigene SVG-Platzhalter, bei Freigabe Originalsymbole).
- Dialoge Vorhersage, Überprüfen, Reagieren, Hilfeleiter. Die Fehlerstrategien kommen aus einer Liste, die sich je Einheit erweitern lässt.
- Sprachregel: Rückmeldungen ermutigend und ohne „falsch“-Stempel (DigitUS: nicht bedrohliches, erfolgsorientiertes Feedback).
- **Fertig, wenn:** Eine Demo-Seite zeigt alle Dialoge im 4:3-Format ohne Scrollbalken.

### M3 – Pilot in Karte 1
- `SRL.karte` / `SRL.aufgabe` an den Aufgaben-Schritten einbauen. Auto-Button, Play, Zurück und Wiederholen verhalten sich unverändert.
- Messwerte landen im Lernstand (Zeit, Versuche, Hilfen, Vorhersage).
- **Fertig, wenn:** Ein Durchlauf von Karte 1 ergibt einen vollständigen Lernstand nach Schema v2. Erprobung in einer Lerngruppe.

### M4 – Startseite „Mein Lernprozess“
- Problemfrage der Einheit (aus `daten/einheit-*.js`).
- Ziele wählen (Kann-Sätze aus `daten/karten.js`) → To-do-Liste, Zeitschätzung je Ziel, Material (Evo-Nummer Ozobot01–18).
- Vorsatz aus der letzten Reflexion anzeigen, dazu die Leitfragen des Methodenblatts („Was ist genau eure Aufgabe? Was braucht ihr? Welche Schritte? Was habt ihr aus ähnlichen Aufgaben gelernt?“).
- Kartenmenü um „Ziel“-Markierung, Start- und Reflexionsseite erweitern.

### M5 – Reflexionsseite
- Kriterienbogen zum Lernprodukt, mit Sprung zur Nachbesserung in der passenden Karte.
- Reflexionsbogen zum Lernprozess. Fragen aus dem Schulbogen, wenn er freigegeben ist, sonst eigene Formulierungen.
- Geplante gegen gebrauchte Zeit, genutzte Hilfen, Zielscheibe, Vorsatz fürs nächste Mal.
- Druckansicht / PDF (A4) für Schulplaner oder Abgabe.

### M6 – Lehrkraft-Ansicht `lehrkraft.html`
- Mehrere JSON-Dateien per Dateiauswahl laden, die Verarbeitung findet nur im Browser statt.
- Übersicht: Zielscheibe und Punktabfrage der Lerngruppe, Karten mit vielen Hilfen oder Versuchen (Hinweis für den Unterricht), Zeitschätzung gegen tatsächliche Zeit.
- Kein Speichern, kein Upload. Ein Hinweis darauf steht auf der Seite.

### M7 – Offline und Qualitätssicherung
- Optional Web-App (Manifest + Service Worker) für schwaches Schul-WLAN und Home-Bildschirm. Unter `file://` wird das einfach ignoriert.
- GitHub Actions: Prüfung auf absolute Pfade und tote Links, Tests aus `tests/`.
- Checkliste für jede neue Karte: Eintrag in `karten.js`, Kann-Sätze, Kriterien, Hilfen, Rechte-Eintrag.

### Danach – fortlaufend
- Weitere Karten nach Schema (Menüpunkte und Blöcke weiterhin aus den Dateien in `Befehle/Stufe 1–5`).
- Weitere Einheiten als `daten/einheit-*.js`, jeweils mit eigener Problemfrage.

---

## Offene Entscheidungen (vor M0 klären)

1. **Rechte Schulmaterial:** Dürfen Plakatsymbole und Reflexionsbogen („Selfie 2 go“) öffentlich verwendet werden? → beim SRL-Team anfragen
2. **Lizenz** des Repositorys (Vorschlag oben)
3. **iPads:** persönlich oder geteilt? Das bestimmt, wie wichtig „Sichern & abmelden“ ist
4. **Abgabeweg** der JSON-Dateien an die Lehrkraft (z. B. Teams-Aufgabe)
5. **Repository-Konto:** privates Konto oder Schul-Organisation (wegen des gemeinsamen Browser-Speichers und der URL)

---

## Teil D – Umsetzung in den Map-Karten (Stand: Prototyp)

Jede Map-Aufgabe folgt den drei Phasen des Methodenblatts:

1. **Ziele setzen & planen** (vor dem Programmieren): Planungsbogen mit zwei Seiten
   - Aufgabe in eigenen Worten · Erkennungszeichen für „geschafft“ (= spätere Kriterien) · Material (Evo-Nummer aus der Willkommenskarte) · Zuversicht 1–5
   - To-do-Liste (Zuerst / Dann / Zum Schluss) · geschätzte Zeit · mögliche Schwierigkeiten und Gegenmittel
2. **Programmieren & testen**: wie bisher (Editor-Knopf, Selbstkontrolle)
3. **Auswerten**: folgt – Vergleich mit den eigenen Erkennungszeichen, geplanter und gebrauchter Zeit, Vorsatz fürs nächste Mal

Alle Eingaben werden sofort im Lernstand gespeichert (`cards[n].data.plan`) und mit »Lernstand speichern« als JSON-Datei gesichert.
Prototyp: Karte 4, Schritt »Plane dein Vorgehen«.

### Überfachlich: Emotionen und Motivation steuern (nach dem SRL-Poster)

In jeder Karte stehen in der Titelleiste die beiden Poster-Symbole (Masken, Arm). Ein Tipp hält die Karte an und öffnet die Poster-Seite:
- **Meine Emotionen steuern** (rot): Aufmerksamkeitssteuerung und Situationsauswahl mit den Poster-Texten, dazu »Was lenkt dich ab?«, »Worauf lenkst du jetzt deine Aufmerksamkeit?«, »Was machst du beim nächsten Mal vorher anders?«
- **Meine Motivation steuern** (blau): »Aufgabe uninteressant?« und »Aufgabe zu schwer?« mit den Fragen 1–3 des Posters zum Beantworten; Frage 4 »Nach der Aufgabe – überprüfen« wird freigeschaltet, wenn die Karte erledigt ist.

Antworten: `srl.cards[n].emotionen` / `srl.cards[n].motivation` im Lernstand. Symbole: `assets/srl/` (aus dem Poster des Rhein-Gymnasiums).

### Karte »Mein Lernprozess« (zentral, vor jeder Map)


**Einbindung (Stand 30.11.2026):** In jeder Map-Karte (4–12) ist »Mein Lernprozess« ein eigener Schritt direkt nach der Aufgabenstellung, gefolgt vom Planungsbogen (»Plane dein Vorgehen«). Ablauf: Map → Aufgabe → Mein Lernprozess → Plan → Start → Programmieren → Testen. Negative Aussagen nur solche, die vor dem Arbeiten zutreffen; der Tipp »Aufmerksamkeitssteuerung« öffnet als Flyover, danach T-Knopf. Teilziele: ein Feld, weitere über »+«. Sind Ziel und Plan ausgefüllt, erscheint in der Titelleiste der Knopf »Mein Plan« zurück zu diesen Formularen.

**Auswertung (Stand 01.12.2026, nach DigitUS: Selbstreflexionsphase):** Schritt 8 »Auswerten« in jeder Map-Karte, Aufbau wie »Mein Lernprozess«. Mitte: *Überprüfen* (Ziel und Teilziele ja/teils/nein, Selbsttest, geplante vs. gebrauchte Zeit, Ursachen mit Markierung der im Plan vorhergesehenen Schwierigkeiten) und *Reagieren* (Vorsatz für das nächste Mal – erscheint in der nächsten Map-Karte in »Mein Lernprozess«). Links Gefühl jetzt vs. vorher und Erleben beim Arbeiten (negative Aussagen mit Flyover/T-Knopf), rechts Zufriedenheit (Sterne), Schwierigkeit jetzt vs. vorher, »Was ist mir gut gelungen?«. Im Testschritt Hinweis auf die Auswertung und Knopf »Zur Auswertung«. Die Karte gilt erst nach der Auswertung als erledigt.
Aufbau wie das Poster: In der Mitte **Mein Lernprozess** mit »Ziel setzen« (Ziel, drei Teilziele, Selbstcheck an den Poster-Kriterien individuell · in Teilziele einteilbar · realistisch · nicht zu leicht; die weiteren Stationen Lernstrategie, Überprüfen, Reagieren sind als Ausblick zu sehen). Links begleitend **Meine Emotionen steuern** (Gefühl in fünf Stufen, Ablenkungen und positive Aussagen; je nach Antwort Aufmerksamkeitssteuerung oder Situationsauswahl), rechts **Meine Motivation steuern** (Lust und Schwierigkeit 1–5; bei wenig Lust Poster-Frage »Aufgabe uninteressant?«, bei großer Schwierigkeit »Aufgabe zu schwer?« mit Verweis auf die Teilziele).
Erreichbar über das Kartenmenü und über den Knopf oben auf jeder Map-Karte. Daten: `srl.cards[n].ziel`, `.einschaetzung`, `.emotionen`, `.motivation` – dieselben Felder wie die Poster-Seiten in den Karten.



### Gesamtauswertung (Stand 01.12.2026)
`karten/Gesamtauswertung.html`, erreichbar über das Menü und nach Karte 12 (»Zur Gesamtauswertung«). Links: Überblick über alle Map-Ziele (erreicht/teilweise/nicht, Teilziele, Sterne, Schwierigkeit vorher → danach, Vorsätze) mit Sterne-Verlauf. Rechts: Gesamteinschätzung – Hat alles geklappt? Habe ich mich verbessert? Wie? Was nehme ich mir für die Zukunft vor? Gespeichert unter `srl.gesamt`.
