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
  /* Planungsbogen: Material und mögliche Schwierigkeiten je Map */
  const STUFF_STD = ['Map, mit 100 % gedruckt', 'Lineal', 'iPad oder Computer', 'Stift'];
  const RISKS_STD = ['Strecken richtig messen', 'Links und rechts verwechseln', 'Überspielen klappt nicht', 'Evo verlässt das Blatt'];
  const PLAN = {
    4: { stuff: STUFF_STD, risks: RISKS_STD },
    5: { stuff: ['Map, mit 100 % gedruckt', 'Lineal', 'iPad oder Computer', 'Ideen für Tanzfiguren'],
         risks: ['Tanzfiguren verschieben den Weg', 'Links und rechts verwechseln', 'Zu viele Blöcke – ich verliere den Überblick', 'Evo verlässt das Blatt'] },
    6: { stuff: ['Map, mit 100 % gedruckt', 'iPad oder Computer', 'Stift zum Zählen der Punkte'],
         risks: ['Punkte falsch gezählt', 'Links und rechts verwechseln', 'Mehr als 10 Schritte in einem Block', 'Evo kommt nicht genau an'] },
    7: { stuff: ['Map, mit 100 % gedruckt', 'Lineal', 'iPad oder Computer', 'Stift'],
         risks: ['Strecken richtig messen', 'Halt an Bücherei oder Ampel vergessen', 'Farbe oder Wartezeit falsch', 'Evo verlässt die Straße'] },
    8: { stuff: ['Map, mit 100 % gedruckt', 'Lineal', 'iPad oder Computer'],
         risks: ['Schleife falsch aufgebaut', 'Drehrichtung auf der Treppe vertauscht', 'Stufen zu lang oder zu kurz', 'Licht- und Klangblöcke an der falschen Stelle'] },
    9: { stuff: ['Map, mit 100 % gedruckt', 'iPad oder Computer', 'Evo kalibriert'],
         risks: ['Evo erkennt den roten Zaun nicht', 'Evo fährt über den Zaun', 'Evo bleibt in einer Ecke hängen', 'Bedingung »Untergrundfarbe« falsch eingestellt'] },
    10: { stuff: ['Map, mit 100 % gedruckt', 'iPad oder Computer', 'Evo kalibriert', 'meine Hand als Steuerung'],
          risks: ['Sensor reagiert nicht auf die Hand', 'Evo berührt eine Pylone', 'Evo erkennt die Garage nicht', 'Schleife endet nicht'] },
    11: { stuff: ['Map, mit 100 % gedruckt', 'Lineal', 'iPad oder Computer', 'Stift'],
          risks: ['Fehler nicht gefunden', 'Strecke falsch nachgemessen', 'Drehrichtung falsch gelesen', 'Neuen Fehler eingebaut'] },
    12: { stuff: ['Map, mit 100 % gedruckt', 'iPad oder Computer', 'Evo kalibriert', 'Stoppuhr zum Vergleich'],
          risks: ['Evo verliert die Linie in Kurven', 'An einer Kreuzung falsch abgebogen', 'Timer startet zu früh oder gar nicht', 'Zu schnell eingestellt'] }
  };
  /* Concept-Map »Mein Vorwissen«: Thema in der Mitte und Begriffe-Vorrat je Map
     (Praxistipp »Vorwissen mit Concept-Maps aktivieren«, ZIB-Themenheft SRL 2023) */
  const BEGR_STD = ['move', 'rotate', 'Strecke', 'Zentimeter', 'Lineal', 'links', 'rechts', 'Startkreis', 'Programm', 'überspielen'];
  const VW = {
    0: { thema: 'Evo und OzoBlockly', begriffe: ['Evo', 'OzoBlockly', 'Block', 'Programm', 'Stufe', 'überspielen', 'Sensor', 'Licht', 'Ton', 'Map'] },
    4: { thema: 'Evo fährt um den Block', begriffe: BEGR_STD },
    5: { thema: 'Evo tanzt um den Block', begriffe: ['move', 'rotate', 'Licht', 'Farbe', 'Ton', 'Tanzfigur', 'Reihenfolge', 'Strecke', 'links', 'rechts'] },
    6: { thema: 'Evo fährt auf der Straße', begriffe: ['move', 'rotate', 'Punkte zählen', 'Schritt', 'Straße', 'links', 'rechts', 'Ziel', 'Programm'] },
    7: { thema: 'Evo fährt zum Training', begriffe: ['move', 'rotate', 'warten', 'Ampel', 'Farbe', 'Halt', 'Bücherei', 'Zeit', 'Sekunde'] },
    8: { thema: 'Evo klettert aufs Dach', begriffe: ['Schleife', 'wiederholen', 'Treppe', 'Stufe', 'move', 'rotate', 'Licht', 'Ton', 'Muster'] },
    9: { thema: 'Evo bleibt im Gehege', begriffe: ['Sensor', 'Untergrundfarbe', 'wenn – dann', 'Zaun', 'rot', 'kalibrieren', 'umdrehen', 'Schleife', 'für immer'] },
    10: { thema: 'Evo fährt um die Pylonen', begriffe: ['Abstandssensor', 'Hand', 'Hindernis', 'Garage', 'wenn – dann', 'Schleife', 'ausweichen', 'kalibrieren'] },
    11: { thema: 'Fehler im Programm finden', begriffe: ['Fehler', 'testen', 'nachmessen', 'vergleichen', 'Drehrichtung', 'Strecke', 'Schritt für Schritt', 'verbessern'] },
    12: { thema: 'Evo fährt die Rennstrecke', begriffe: ['Linie folgen', 'Kreuzung', 'abbiegen', 'Geschwindigkeit', 'Timer', 'Stoppuhr', 'Kurve', 'kalibrieren'] }
  };
  const KEY = (window.LSX && LSX.KEY) || 'inf-rg-5-6:lernstand';
  window.SRLD = {
    CARDS, KEY,
    /* Lernstand aus dem Browser-Speicher lesen */
    load() {
      try { const t = localStorage.getItem(KEY); if (t) { const o = JSON.parse(t); if (o && o.app === 'ozobot-lernkarten') return o; } } catch (e) {}
      return { app: 'ozobot-lernkarten', version: 1, cards: {}, srl: { cards: {} } };
    },
    mapCards: () => CARDS.filter(c => c.n >= 4),
    title: n => (CARDS.find(c => c.n === +n) || {}).title || ('Karte ' + n),
    plan: n => PLAN[n] || { stuff: STUFF_STD, risks: RISKS_STD },
    vw: n => VW[n] || VW[0],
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
        vorher: { gefuehl: e.gefuehl || 0, lust: e.lust || 0, schwer: e.schwierigkeit || 0, abl: (em.ablenkung || []).map(i => this.ABL[i]).filter(Boolean), fokus: em.fokus || '' },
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
