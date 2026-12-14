/* =====================================================================
   ZB – SRL nach dem ZIB-Themenheft (Roadmap M19–M21, docs/IDEEN-ZIB.md)
   ---------------------------------------------------------------------
   Grundlage: Lesperance, Holzmeier, Munk, Holzberger (2023): Selbstreguliertes
   Lernen fördern. Wissenschaft macht Schule, Bd. 6, Waxmann (CC BY-NC-SA 4.0).
   Drei Phasen nach Zimmerman: Planung – Handlung – Reflexion.
   Übernommen werden nur Ideen (mit Quellenangabe in docs/rechte.md), keine Abbildungen.

   Planung   (Schritt »Plane dein Vorgehen«):  Strategie wählen, Wenn-dann-Plan, Identifikation
   Handlung  (Programmieren, Testen):           Strategie am Rand (Selbstinstruktion), Testprotokoll,
                                               Halbzeit-Check, metakognitive Fragen nach dem 2. Lauf
   Reflexion (Schritt »Auswerten«):            Daten aus dem Testprotokoll, Attribution, Regulation
                                               (Strategie behalten · anpassen · tauschen) → Vorschlag
                                               für die Strategie der nächsten Karte

   Neue Elemente kommen schrittweise (AB): Strategie und Wenn-dann ab Karte 4, Testprotokoll ab 5,
   Halbzeit-Check und Fragen ab 6, Attribution ab 7.

   Daten im Lernstand:
     srl.cards[n].zib = {
       strategien: [id] (Mehrfachauswahl, seit 14.12.2026), strategie: erste davon (für ältere Lernstände),
       vorschlag: [id] (aus der letzten Karte; ältere Lernstände: id|null), wenn: { risikoIndex: 'dann …' },
       wozu: [k],                                                   – Identifikation
       laeufe: [{ erg: k, aendere: [k], text, am }],                – Testprotokoll
       halbzeit: { wert: 'ja'|'knapp'|'nein', tun: k, am },
       fragen: { beobachtet, bedeutet, idee, am },                  – metakognitive Fragen
       attribution: { gruppen: [k], weil, am },
       regulation: { wahl: 'behalten'|'anpassen'|'tauschen', neu: id, wie, am },
       fertig, fertigAm }
   Einbindung in eine Map-Karte (nach den Einbindungen von CM und RF):
     ZB.karte({ n, ls, save, rerender }) → { plan(), planCheck(ok), lp(), test(), aw(), check(ok) }
   Klassisches Skript (kein Modul), braucht srl-daten.js.
   ===================================================================== */
(function (root) {
'use strict';
const $ = id => document.getElementById(id);
const esc = t => String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const voll = s => (s || '').trim().length >= 3;
const jetzt = () => new Date().toISOString();

/* ---------- Inhalte ---------- */
const AB = { strategie: 4, wenn: 4, wozu: 4, protokoll: 5, halbzeit: 6, fragen: 6, attribution: 7 };
const STRATEGIEN = {
  messen:     { t: 'Erst messen, dann programmieren', e: 'Miss oder zähle die Strecken auf der Map und schreib sie daneben. Erst dann klickst du die Blöcke zusammen.' },
  zerlegen:   { t: 'Weg in Teilstrecken zerlegen', e: 'Programmiere ein Stück, teste es, dann das nächste Stück. Jede Teilstrecke ist ein Teilziel.' },
  skizzieren: { t: 'Programm zuerst auf Papier skizzieren', e: 'Schreib die Blöcke der Reihe nach auf einen Zettel, bevor du sie im Editor baust.' },
  frueher:    { t: 'Mit einem Programm aus einer früheren Karte anfangen', e: 'Nimm ein Programm, das schon geklappt hat, und ändere es für die neue Map.' },
  eine:       { t: 'Immer nur eine Sache ändern', e: 'Ändere nach jedem Test nur eine Zahl oder einen Block. Dann weißt du, was gewirkt hat.' },
  vorhersagen:{ t: 'Vorher sagen, was Evo tun wird', e: 'Sag vor jedem Test laut, was Evo gleich macht. Vergleiche danach mit dem, was er wirklich tut.' },
  muster:     { t: 'Muster suchen', e: 'Was wiederholt sich auf der Map? Genau das kommt in die Schleife.' },
  einzeln:    { t: 'Sensor zuerst einzeln testen', e: 'Teste erst nur die Bedingung mit dem Sensor. Wenn sie klappt, baust du den Rest dazu.' }
};
const JE_KARTE = {
  4: ['messen', 'zerlegen', 'skizzieren', 'eine'],
  5: ['frueher', 'zerlegen', 'skizzieren', 'eine'],
  6: ['messen', 'zerlegen', 'frueher', 'skizzieren'],
  7: ['messen', 'zerlegen', 'vorhersagen', 'frueher'],
  8: ['muster', 'zerlegen', 'frueher', 'vorhersagen'],
  9: ['einzeln', 'muster', 'vorhersagen', 'eine'],
  10: ['einzeln', 'zerlegen', 'muster', 'eine'],
  11: ['eine', 'vorhersagen', 'zerlegen', 'skizzieren'],
  12: ['frueher', 'einzeln', 'zerlegen', 'eine']
};
/* Identifikation: Wo gibt es so etwas wirklich? (Index wird gespeichert – nur hinten anhängen) */
const WOZU = ['Staubsauger-Roboter', 'Rasenmäher-Roboter', 'Liefer-Roboter', 'Lager-Roboter', 'Fahrschule', 'Selbstfahrendes Auto', 'Ampel', 'Spielzeug'];
/* Testprotokoll: Was hat Evo gemacht? / Was ändere ich?  ab = erst ab dieser Karte anbieten */
const ERG = [
  { t: 'alles richtig', ok: true }, { t: 'zu kurz' }, { t: 'zu weit' }, { t: 'falsch abgebogen' }, { t: 'vom Blatt / von der Linie' },
  { t: 'Licht oder Ton falsch', ab: 5 }, { t: 'Sensor reagiert nicht', ab: 9 }, { t: 'etwas anderes' }
];
const AENDERE = [
  { t: 'eine Zahl' }, { t: 'die Richtung' }, { t: 'die Reihenfolge' }, { t: 'Block dazu' }, { t: 'Block weg' },
  { t: 'die Schleife', ab: 8 }, { t: 'die Bedingung', ab: 9 }, { t: 'nichts, nochmal testen' }
];
const HALBZEIT = { ja: 'ja', knapp: 'knapp', nein: 'nein' };
const HALBZEIT_TUN = ['ein Teilziel streichen', 'Strategie wechseln', 'Hilfe holen: Partner, dann Lehrkraft', 'einfach weitermachen'];
const FRAGEN = [
  ['beobachtet', 'Was habe ich beobachtet?', 'Evo hat …'],
  ['bedeutet', 'Was bedeutet das für mein Programm?', 'Das heißt, …'],
  ['idee', 'Welche Idee habe ich jetzt?', 'Ich probiere …']
];
/* Attribution: drei Gruppen, die ersten beiden kann man selbst ändern */
const ATTR = [
  { g: 'Anstrengung', selbst: true, t: ['Ich habe mich richtig angestrengt.', 'Ich habe mich zu wenig angestrengt.'] },
  { g: 'Strategie', selbst: true, t: ['Meine Strategie hat gepasst.', 'Meine Strategie hat nicht gepasst.'] },
  { g: 'Material und Umstände', selbst: false, t: ['Evo, Map oder Gerät haben Probleme gemacht.', 'Die Zeit war zu knapp.', 'Ich wurde gestört.'] }
];
const ATTR_FLACH = ATTR.reduce((a, g, gi) => a.concat(g.t.map((t, i) => ({ k: gi * 10 + i, t, g: g.g, selbst: g.selbst }))), []);
const REG = { behalten: 'behalten', anpassen: 'anpassen', tauschen: 'tauschen' };
/* Hilfe holen als Strategie (M20): drei Stufen, nur so weit wie nötig. Die Hinweise verraten keine Lösung. */
const HILFE = [
  { t: 'Partner fragen', e: 'Frag deine Partnerin oder deinen Partner:', q: ['Was hast du bei Evo beobachtet?', 'Welchen Block würdest du dir zuerst ansehen?', 'Wie würdest du die Aufgabe in Teile zerlegen?'] },
  { t: 'Hinweiskarte', e: 'Ein Tipp für diese Map. Lies ihn und probiere dann selbst weiter.' },
  { t: 'Lehrkraft', e: 'Heb die Hand. Sag der Lehrkraft, was du schon probiert hast und was Evo dann gemacht hat.' }
];
const HINWEIS = {
  4: 'Fahre den Weg zuerst mit dem Finger ab und zähle die Ecken. An jeder Ecke braucht Evo eine Drehung. Miss dann die Strecke bis zur nächsten Ecke.',
  5: 'Baue zuerst nur den Weg um den Block, wie in Karte 4. Tanz, Licht und Töne kommen danach dazu. Setze sie an Stellen, an denen sie den Weg nicht verschieben.',
  6: 'Zähle die Punkte zwischen zwei Kreuzungen. Prüfe nach jeder Drehung: Schaut Evo jetzt in die Richtung, in die er weiterfahren soll?',
  7: 'Zerlege den Weg in Abschnitte: bis zur Bücherei, bis zur Ampel, bis zur Sporthalle. Evo sieht die Ampel nicht. Er wartet nur so lange, wie du es ihm sagst.',
  8: 'Schau dir eine einzige Stufe der Treppe genau an. Welche Befehle braucht sie? Wie viele Stufen gibt es? Daraus baust du die Schleife.',
  9: 'Evo soll immer weiterfahren. Was muss er dabei immer wieder prüfen? Überlege, was innen in der Schleife stehen muss.',
  10: 'Teste zuerst nur den Sensor: Reagiert Evo, wenn deine Hand vor ihm ist? Überlege dann: Woran merkt Evo, dass er in der Garage ist?',
  11: 'Vergleiche das Programm Block für Block mit der Map. Ändere immer nur eine Sache und teste dann.',
  12: 'Teste die Teile einzeln: erst das Startsignal, dann die Fahrt auf der Linie, dann die Zeitmessung. Prüfe auch die Fehler aus Karte 11.'
};

const ab = (n, was) => n >= AB[was];
const liste = n => (JE_KARTE[n] || JE_KARTE[4]);
/* Ab welcher Map ist eine Strategie eingeführt? (erste Karte in JE_KARTE; z. B. Muster suchen = Schleife erst ab Karte 8) */
const SEIT = {}; Object.keys(JE_KARTE).map(Number).sort((a, b) => a - b).forEach(k => JE_KARTE[k].forEach(id => { if (!SEIT[id]) SEIT[id] = k; }));
const bekannt = bis => Object.keys(STRATEGIEN).filter(id => (SEIT[id] || 4) <= bis);
const strat = id => STRATEGIEN[id] || null;
const ergListe = n => ERG.map((x, k) => Object.assign({ k }, x)).filter(x => !x.ab || n >= x.ab);
const aendListe = n => AENDERE.map((x, k) => Object.assign({ k }, x)).filter(x => !x.ab || n >= x.ab);

/* ---------- Daten ---------- */
function daten(LS, n) {
  LS.srl = LS.srl || { cards: {} }; LS.srl.cards = LS.srl.cards || {};
  const c = LS.srl.cards[n] = LS.srl.cards[n] || {};
  const z = c.zib = c.zib || {};
  z.wenn = z.wenn || {}; z.wozu = z.wozu || []; z.laeufe = z.laeufe || [];
  return z;
}
/* gewählte Strategien (ältere Lernstände haben nur strategie) */
const arr = x => Array.isArray(x) ? x : (x ? [x] : []);
const ids = z => (z && Array.isArray(z.strategien) ? z.strategien : arr(z && z.strategie)).filter(id => strat(id));
const namen = l => l.map(id => '»' + strat(id).t + '«').join(' und ');
const lesen = (LS, n) => ((LS && LS.srl && LS.srl.cards && LS.srl.cards[n]) || {}).zib || null;
/* Vorschlag aus der letzten ausgewerteten Karte vor n: { n, id, wahl } */
function vorschlag(LS, n) {
  const c = (LS.srl && LS.srl.cards) || {};
  const ks = Object.keys(c).map(Number).filter(k => k < n && c[k].zib && c[k].zib.regulation && ids(c[k].zib).length).sort((a, b) => b - a);
  if (!ks.length) return null;
  const z = c[ks[0]].zib, r = z.regulation;
  const l = (r.wahl === 'tauschen' ? arr(r.neu) : ids(z)).filter(id => strat(id));
  return l.length ? { n: ks[0], id: l[0], ids: l, wahl: r.wahl, wie: r.wie || '' } : null;
}
const planDaten = (LS, n) => (((LS.cards || {})[n] || {}).data || {}).plan || {};
/* Was fehlt in »Auswerten«? (Regulation ist Pflicht, sobald eine Strategie gewählt war) */
function fehlt(LS, n) {
  const z = lesen(LS, n) || {}, m = [];
  if (!ids(z).length) return m;
  const r = z.regulation || {};
  if (!r.wahl) m.push('ob du deine Strategie behältst, anpasst oder tauschst');
  else if (r.wahl === 'tauschen' && !r.neu) m.push('gegen welche Strategie du tauschst');
  else if (r.wahl === 'anpassen' && !voll(r.wie)) m.push('wie du deine Strategie anpasst');
  if (ab(n, 'attribution') && !((z.attribution || {}).gruppen || []).length) m.push('woran es vor allem lag');
  return m;
}
/* Testprotokoll zusammengefasst */
function statistik(z) {
  const l = (z && z.laeufe) || [];
  const fehler = {}; l.forEach(x => { if (x.erg != null && !(ERG[x.erg] || {}).ok) fehler[x.erg] = (fehler[x.erg] || 0) + 1; });
  const top = Object.keys(fehler).sort((a, b) => fehler[b] - fehler[a])[0];
  const okBei = l.findIndex(x => (ERG[x.erg] || {}).ok);
  return { laeufe: l.length, okBei: okBei < 0 ? 0 : okBei + 1, haeufig: top != null ? ERG[top].t : '', haeufigN: top != null ? fehler[top] : 0 };
}
/* Auszug für Druck, Lehrkraft-Ansicht und Gesamtauswertung */
/* Rückmeldung der Lehrkraft zu einer Karte (kommt über lehrkraft.html in die JSON-Datei) */
function feedback(LS, n) { const f = (((LS.srl || {}).cards || {})[n] || {}).feedback; return f && voll(f.text) ? { text: f.text.trim(), am: f.am || null, gelesen: !!f.gelesen } : null; }
function auszug(LS, n) {
  const z = lesen(LS, n); if (!z) return null;
  const st = statistik(z), r = z.regulation || {}, a = z.attribution || {};
  const risks = SRLD.plan(n).risks;
  return {
    strategien: ids(z).map(id => strat(id).t), strategie: ids(z).map(id => strat(id).t).join(', '),
    vorschlag: arr(z.vorschlag).filter(id => strat(id)).map(id => strat(id).t).join(', '),
    wenn: Object.keys(z.wenn || {}).filter(k => voll(z.wenn[k])).map(k => ({ wenn: risks[k] || '', dann: z.wenn[k].trim() })),
    wozu: (z.wozu || []).map(k => WOZU[k]).filter(Boolean).concat(z.wozuEigen || []),
    laeufe: (z.laeufe || []).map((x, i) => ({ nr: i + 1, erg: (ERG[x.erg] || {}).t || '', aendere: (x.aendere || []).map(k => (AENDERE[k] || {}).t).filter(Boolean), text: x.text || '' })),
    statistik: st,
    halbzeit: z.halbzeit ? { wert: HALBZEIT[z.halbzeit.wert] || '', tun: HALBZEIT_TUN[z.halbzeit.tun] || '' } : null,
    fragen: z.fragen ? FRAGEN.map(f => ({ f: f[1], a: (z.fragen[f[0]] || '').trim() })).filter(x => x.a) : [],
    attribution: (a.gruppen || []).map(k => ATTR_FLACH.find(x => x.k === k)).filter(Boolean).map(x => x.g + ': ' + x.t), weil: (a.weil || '').trim(),
    hilfe: (z.hilfe || []).map(h => (HILFE[h.stufe] || {}).t).filter(Boolean),
    teilzieleOk: (z.teilziele || []).length,
    feedback: feedback(LS, n),
    regulation: r.wahl ? (r.wahl === 'tauschen' ? 'tauschen gegen »' + ((strat(r.neu) || {}).t || '…') + '«' : r.wahl === 'anpassen' ? 'anpassen: ' + (r.wie || '').trim() : 'behalten') : ''
  };
}

/* ---------- Aussehen ---------- */
const CSS = `
.zb{border:2px solid #c9d5e2;border-radius:12px;padding:6px 8px;margin:4px 0 2px;background:#fbfcfe}
.zb>b{display:block;font:900 15px Nunito,sans-serif;color:#12355b}
.zb small{display:block;font:700 12.5px/1.3 Nunito,sans-serif;color:#5b6f86}
.zb-alle{float:right;font:800 12.5px Nunito,sans-serif;color:#2f6fb3;text-decoration:underline}
.zb-eig{border:2px solid #12355b!important;background:#12355b!important;color:#fff!important;border-radius:14px;padding:2px 8px;font:800 12.5px Nunito,sans-serif;cursor:pointer}
.zb-eig i{font-style:normal;opacity:.75;margin-left:2px}
.zb-eig.neg{background:#c0392b!important;border-color:#c0392b!important}.zb-eig.pos{background:#2f9e55!important;border-color:#2f9e55!important}.zb-eig.neu{background:#2f6fb3!important;border-color:#2f6fb3!important}
.zb-een{display:flex;flex-wrap:nowrap;align-items:center;gap:4px;margin-top:3px;width:100%}
.zb-een .zb-eo{border:1.5px dashed #9aa7b6;background:#fff;border-radius:7px;padding:2px 9px;font:800 12.5px Nunito,sans-serif;color:#12355b;cursor:pointer}
.zb-een input{flex:1 1 auto;min-width:0;border:1.5px solid #9aa7b6;border-radius:7px;padding:3px 7px;font:600 13px Nunito,sans-serif;-webkit-user-select:text;user-select:text}
.zb-ef{display:flex;gap:3px;flex:none}.zb-ef button{border:0;border-radius:7px;color:#fff;font:800 12px Nunito,sans-serif;padding:4px 7px;cursor:pointer}
.zb-ef .f-neg{background:#c0392b}.zb-ef .f-pos{background:#2f9e55}.zb-ef .f-neu{background:#2f6fb3}.zb-ef .f-ok{background:#12355b}
.zb-een .zb-ex{border:0;background:none;font:900 18px Nunito,sans-serif;color:#5b6f86;cursor:pointer;padding:0 2px}
.zb-vs{font:800 12.5px/1.3 Nunito,sans-serif;color:#1d4d3a;background:#e8f3ee;border-radius:8px;padding:3px 7px;margin:4px 0}
.zb-str{display:grid;grid-template-columns:1fr 1fr;gap:5px;margin-top:5px}
.zb-str button{text-align:left;border:2px solid #12355b;border-radius:10px;background:#fff;padding:4px 8px;font:800 13px/1.2 Nunito,sans-serif;color:#12355b;cursor:pointer;min-height:40px}
.zb-str button.on{background:#12355b;color:#fff}
.zb-str button.vs:not(.on){border-style:dashed;background:#eef8f1}
.zb-erk{font:700 13px/1.3 Nunito,sans-serif;color:#33465c;margin-top:5px}
.zb-wd{display:flex;flex-direction:column;gap:5px;margin-top:5px}
.zb-wd label{display:block;font:800 13px/1.25 Nunito,sans-serif;color:#33465c}
.zb-wd label i{font-style:normal;color:#943634}
.zb-wd input{width:100%;box-sizing:border-box;margin-top:2px;border:2px solid #c9d5e2;border-radius:9px;padding:4px 8px;font:700 13.5px Nunito,sans-serif;background:#fff}
.zb-wd input:focus{outline:none;border-color:#f58220}
.zb-chips{display:flex;flex-wrap:wrap;gap:4px;margin-top:4px}
.zb-chips button{border:2px solid #12355b;border-radius:10px;background:#fff;padding:2px 8px;font:800 12.5px Nunito,sans-serif;color:#12355b;cursor:pointer}
.zb-chips button.on{background:#12355b;color:#fff}
.zb .err{display:none;color:#b3261e;font:800 12.5px Nunito,sans-serif;margin-top:3px}
.zb .err.on{display:block}
/* Identifikation in »Mein Lernprozess« (rechte Spalte) */
#lp .zb-wozu .q{margin:0}
#lp .zb-wozu .zb-chips button{border-color:#215968;color:#215968;font-size:12px;padding:1px 7px}
#lp .zb-wozu .zb-chips button.on{background:#215968;color:#fff}
/* Handlung: Strategie und Testprotokoll als Leiste über der Map (frei von Knöpfen und Hinweisschild) */
#zb_rand{position:absolute;left:24px;top:9px;width:576px;height:44px;display:flex;gap:8px;z-index:3;font-family:Nunito,sans-serif}
#zb_rand .zb-sk{flex:1;min-width:0;border:0;border-radius:10px;background:#fff3cd;color:#5b3a00;text-align:left;padding:3px 10px;font:800 13px/1.2 Nunito,sans-serif;cursor:pointer;box-shadow:0 2px 0 #c9a227;overflow:hidden}
#zb_rand .zb-sk span{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#zb_rand .zb-sk small{display:block;font:700 11.5px Nunito,sans-serif;color:#8a6a1a}
#zb_rand .zb-tp{flex:none;width:190px;border:0;border-radius:10px;background:#7fc4ea;color:#12355b;text-align:left;padding:3px 10px;font:900 13.5px/1.2 Nunito,sans-serif;cursor:pointer;box-shadow:0 3px 0 #4f93b9}
#zb_rand .zb-tp small{display:block;font:700 11.5px Nunito,sans-serif}
#zb_rand .zb-erkl{position:absolute;left:0;top:50px;width:370px;background:#fff;border-radius:10px;padding:7px 10px;font:700 13px/1.3 Nunito,sans-serif;color:#33465c;box-shadow:0 6px 16px rgba(0,0,0,.35)}
#zb_rand .zb-hf{flex:none;width:74px;border:0;border-radius:10px;background:#f6a5c0;color:#5a1030;padding:3px 6px;font:900 13px/1.15 Nunito,sans-serif;cursor:pointer;box-shadow:0 3px 0 #c76d8f}
#zb_rand .zb-hf small{display:block;font:700 11px Nunito,sans-serif}
/* Teilziel-Leiste unter der Map */
#zb_teil{position:absolute;left:24px;top:478px;width:576px;height:34px;display:flex;gap:5px;align-items:center;z-index:3;font-family:Nunito,sans-serif;overflow:hidden}
#zb_teil>b{flex:none;font:900 12.5px Nunito,sans-serif;color:#cfe3f3}
#zb_teil button{flex:0 1 auto;min-width:0;max-width:170px;height:30px;border:2px solid #7fc4ea;border-radius:15px;background:rgba(255,255,255,.08);color:#e6f2fb;padding:0 9px;font:800 12px Nunito,sans-serif;cursor:pointer;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#zb_teil button.on{background:#2f9e55;border-color:#2f9e55;color:#fff}
#zb_teil button.on::before{content:"✓ "}
/* Hilfe */
.zb-stufen{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.zb-stufen>div{border:2px solid #c9d5e2;border-radius:12px;padding:8px 10px;display:flex;flex-direction:column;gap:6px;font:700 13.5px/1.35 Nunito,sans-serif;color:#33465c;min-height:190px}
.zb-stufen>div.zu{opacity:.45}
.zb-stufen>div.auf{border-color:#12355b;background:#f4fafe}
.zb-stufen h4{margin:0;font:900 15px Nunito,sans-serif;color:#12355b}
.zb-stufen h4 i{font-style:normal;display:inline-grid;place-items:center;width:24px;height:24px;border-radius:50%;background:#12355b;color:#fff;font-size:13px;margin-right:6px}
.zb-stufen ul{margin:0;padding-left:18px}
.zb-stufen button{margin-top:auto;border:2px solid #12355b;border-radius:10px;background:#fff;color:#12355b;font:800 13px Nunito,sans-serif;padding:5px 8px;cursor:pointer}
.zb-stufen .tipp{background:#fff8d6;border-left:4px solid #ffc928;border-radius:8px;padding:6px 8px;color:#33465c}
/* Rückmeldung der Lehrkraft */
.zb-fb{border-left:5px solid #6b4fa0;background:#f5f1fb;border-radius:8px;padding:8px 10px;font:700 14.5px/1.4 Nunito,sans-serif;color:#2c1f45;white-space:pre-wrap}
.zb-fb small{display:block;font:800 12px Nunito,sans-serif;color:#6b4fa0;margin-bottom:3px;white-space:normal}
/* Lerntagebuch */
.zb-tb{border-collapse:collapse;width:100%;font:700 12.5px/1.25 Nunito,sans-serif;color:#33465c;table-layout:fixed}
.zb-tb th{background:#eef3f8;color:#12355b;font:900 12px/1.2 Nunito,sans-serif;text-align:left;padding:4px 6px;border-bottom:2px solid #12355b}
.zb-tb th small{font-weight:700;color:#5b6f86}
.zb-tb td{padding:4px 6px;border-bottom:1px solid #e3e9f0;vertical-align:top}
.zb-tb td small{display:block;font-size:11px;color:#5b6f86}
.zb-tb td b{font:900 15px Nunito,sans-serif;color:#12355b}
.zb-tb td.f{font-size:17px;white-space:nowrap}
.zb-tb th:nth-child(1){width:84px}.zb-tb th:nth-child(4){width:120px}.zb-tb th:nth-child(5){width:86px}.zb-tb th:nth-child(6){width:82px}
.zb-tbz{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.zb-tb small.e-ja{color:#237a41;font-weight:900}.zb-tb small.e-teils{color:#8a6a00;font-weight:900}.zb-tb small.e-nein{color:#b3261e;font-weight:900}
.zb-tb.dicht td{padding:2px 5px}.zb-tb.dicht td:first-child small{display:none}.zb-tb.dicht .zb-tbz.k1{-webkit-line-clamp:1}.zb-tb.dicht td small.hf{display:inline;margin-left:4px}.zb-tb.dicht .zb-bar{margin:2px 0 1px}
.zb-bar{display:block;height:8px;background:#eef3f8;border-radius:4px;overflow:hidden;margin:3px 0 2px}.zb-bar i{display:block;height:100%}
/* Dialoge */
.zb-ov{position:absolute;left:0;right:0;top:58px;bottom:0;z-index:72;background:rgba(13,22,34,.6);display:grid;place-items:center;font-family:Nunito,sans-serif;color:#14233a}
.zb-dlg{position:relative;width:720px;max-height:660px;background:#fff;border-radius:8px;box-shadow:0 16px 40px rgba(0,0,0,.5);display:flex;flex-direction:column;overflow:hidden}
.zb-dlg.klein{width:520px}
.zb-hdr{display:flex;align-items:center;gap:12px;padding:0 14px 0 10px;height:58px;flex:none;background:#12355b;color:#fff}
.zb-hdr img{width:44px;height:44px;background:#fff;border-radius:6px}
.zb-hdr .t{display:flex;flex-direction:column;line-height:1.15;flex:1;min-width:0}
.zb-hdr b{font:900 20px Nunito,sans-serif}
.zb-hdr small{font:700 13px Nunito,sans-serif;color:#cfe3f3}
.zb-x{flex:none;height:38px;border:0;border-radius:11px;padding:0 14px;background:#fff;color:#12355b;font:900 15px Nunito,sans-serif;cursor:pointer}
.zb-in{padding:10px 16px;display:flex;flex-direction:column;gap:8px;overflow-y:auto;-webkit-overflow-scrolling:touch;min-height:0}
.zb-in>*{flex:none}
.zb-q{font:800 14px/1.3 Nunito,sans-serif;color:#33465c}
.zb-q small{display:block;font-weight:700;font-size:12.5px;color:#5b6f86}
.zb-in .zb-chips button{font-size:13.5px;padding:4px 10px}
.zb-in input[type=text]{width:100%;box-sizing:border-box;border:2px solid #c9d5e2;border-radius:10px;padding:5px 8px;font:700 14px Nunito,sans-serif;background:#fbfcfe}
.zb-in input[type=text]:focus{outline:none;border-color:#f58220;background:#fff}
.zb-lauf{display:flex;gap:8px;align-items:baseline;font:700 13px/1.3 Nunito,sans-serif;color:#33465c;border-bottom:1px solid #e3e9f0;padding:3px 0}
.zb-lauf b{flex:none;width:52px;color:#12355b}
.zb-lauf .ok{color:#237a41;font-weight:900}
.zb-lauf button{margin-left:auto;flex:none;border:0;background:none;color:#8a9bb0;font:900 14px Nunito,sans-serif;cursor:pointer}
.zb-neu{border:2px dashed #7fc4ea;border-radius:12px;padding:8px 10px;display:flex;flex-direction:column;gap:6px;background:#f4fafe}
.zb-stat{font:800 13.5px/1.3 Nunito,sans-serif;color:#12355b;background:#eef3f8;border-radius:8px;padding:5px 8px}
.zb-hinweis{font:700 12.5px/1.3 Nunito,sans-serif;color:#1d4d3a;background:#e8f3ee;border-radius:8px;padding:5px 8px}
.zb-grp{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.zb-grp>div{border:2px solid #c9d5e2;border-radius:10px;padding:5px 7px;display:flex;flex-direction:column;gap:4px}
.zb-grp>div.selbst{border-color:#7fc4ea;background:#f4fafe}
.zb-grp h4{margin:0;font:900 13.5px Nunito,sans-serif;color:#12355b}
.zb-grp h4 small{display:inline;font-size:11.5px;color:#2f7a4a}
.zb-grp button{text-align:left;border:2px solid #12355b;border-radius:9px;background:#fff;padding:3px 7px;font:800 12.5px/1.2 Nunito,sans-serif;color:#12355b;cursor:pointer}
.zb-grp button.on{background:#12355b;color:#fff}
.zb-ft{display:flex;align-items:center;gap:10px;padding:0 14px;height:56px;flex:none;border-top:2px solid #12355b}
.zb-ft .err{flex:1;min-width:0;font:800 13px/1.25 Nunito,sans-serif;color:#b3261e}
.zb-ft .info{flex:1;min-width:0;font:700 13px/1.25 Nunito,sans-serif;color:#5b6f86}
.zb-ft .go{flex:none;height:42px;border:0;border-radius:12px;padding:0 18px;background:#f58220;color:#fff;font:900 16px Nunito,sans-serif;cursor:pointer;box-shadow:0 3px 0 #c45f0c}
.zb-dlg .zb-in{flex:1 1 auto}
.zb-ft .go{width:auto!important;margin:0!important;position:static!important}
.zb-ft>div{display:block!important;position:static!important;width:auto!important}
.zb-ft .go.zwei{background:#fff;color:#12355b;border:2px solid #12355b;box-shadow:none}
/* Zeile in »Auswerten« (rechte Spalte, unten) */
#aw .zb-row{display:flex;align-items:center;gap:8px;border:2px solid #f58220;border-radius:12px;padding:4px 8px;background:#fff8f0;margin-top:auto}
#aw .zb-row.ok{border-color:#2f9e55;background:#eef8f1}
#aw .zb-row img{width:32px;height:32px;flex:none}
#aw .zb-row .tx{flex:1;font:700 12.5px/1.25 Nunito,sans-serif;color:#33465c;min-width:0}
#aw .zb-row .tx b{color:#12355b}
#aw .zb-row button{flex:none;height:34px;border:2px solid #12355b;border-radius:12px;background:#fff;cursor:pointer;font:800 13px Nunito,sans-serif;color:#12355b;padding:0 9px}
`;
function css() { if ($('zbCss')) return; const s = document.createElement('style'); s.id = 'zbCss'; s.textContent = CSS; document.head.appendChild(s); }
const chips = (list, sel, attr) => `<div class="zb-chips">${list.map(x => `<button type="button" ${attr}="${x.k}" class="${sel.includes(x.k) ? 'on' : ''}">${esc(x.t)}</button>`).join('')}</div>`;

/* ---------- Eigene Begriffe (Emotionen in »Mein Lernprozess«, »Wo gibt es so etwas wirklich?«) ----------
   Ein eigener Begriff ist gewählt, solange er da ist; Antippen entfernt ihn.
   Emotionen: emotionen.eigene = [{ t, f: 'neg'|'pos'|'neu' }] (rot, grün, blau), erscheinen in der passenden Gruppe. */
const FARBEN = [['neg', 'rot'], ['pos', 'grün'], ['neu', 'blau']];
function eigenZeile(offen, ph, farben) {
  return offen
    ? `<input type="text" maxlength="40" placeholder="${ph}"><span class="zb-ef">${farben ? FARBEN.map(([k, t]) => `<button type="button" data-zef="${k}" class="f-${k}">${t}</button>`).join('') : '<button type="button" data-zef="ok" class="f-ok">OK</button>'}</span><button type="button" class="zb-ex" data-zex aria-label="Abbrechen">×</button>`
    : `<button type="button" class="zb-eo" data-zeo>+ eigener Begriff</button>`;
}
/* Klicks und Enter in einer Eigen-Zeile; ziel() liefert die Liste, neu(text, farbe) legt an */
function eigenEreignisse(box, o) {
  if (box._zbE) { box._zbE = o; return; }
  box._zbE = o;
  box.addEventListener('click', ev => {
    const b = ev.target.closest('[data-zee],[data-zeo],[data-zex],[data-zef]'); if (!b || !box.contains(b)) return;
    ev.stopPropagation(); const O = box._zbE;
    if (b.dataset.zee !== undefined) { O.liste().splice(+b.dataset.zee, 1); O.save(); O.zeichne(); return; }
    if (b.dataset.zeo !== undefined) { box._zbOffen = true; O.zeichne(); const i = box.querySelector('.zb-een input'); if (i) i.focus(); return; }
    if (b.dataset.zex !== undefined) { box._zbOffen = false; O.zeichne(); return; }
    const inp = box.querySelector('.zb-een input'), t = inp ? inp.value.trim() : '';
    if (!t) { if (inp) inp.focus(); return; }
    O.liste().push(O.neu(t, b.dataset.zef)); box._zbOffen = false; O.save(); O.zeichne();
  });
  box.addEventListener('keydown', ev => { if (ev.key === 'Enter' && ev.target.closest('.zb-een input')) { ev.preventDefault(); const k = box.querySelector('.zb-een [data-zef]'); if (k && !box._zbE.farben) k.click(); } });
  box.addEventListener('input', ev => { if (ev.target.closest('.zb-een')) ev.stopPropagation(); }, true);
}
function eigeneEmo(box, e, save) {
  if (!box || !e) return; css(); e.eigene = e.eigene || [];
  const zeichne = () => {
    box.querySelectorAll('.zb-ee').forEach(x => x.remove());
    e.eigene.forEach((x, i) => { const g = box.querySelector('.egrp.' + x.f) || box.querySelector('.egrp.neu') || box; const b = document.createElement('button');
      b.type = 'button'; b.className = 'zb-ee zb-eig on ' + x.f; b.dataset.zee = i; b.title = 'Antippen zum Entfernen'; b.innerHTML = esc(x.t) + ' <i>×</i>'; g.appendChild(b); });
    const z = document.createElement('div'); z.className = 'zb-ee zb-een'; z.innerHTML = eigenZeile(box._zbOffen, 'Mein Gefühl …', true); box.appendChild(z);
  };
  eigenEreignisse(box, { liste: () => e.eigene, neu: (t, f) => ({ t, f: FARBEN.some(x => x[0] === f) ? f : 'neu' }), save, zeichne, farben: true });
  zeichne();
}
const eigeneText = e => ((e && e.eigene) || []).map(x => x.t);

/* ---------- Dialog-Grundgerüst ---------- */
function dialog(o) {
  const d = document.createElement('div'); d.className = 'zb-ov';
  d.innerHTML = `<div class="zb-dlg${o.klein ? ' klein' : ''}" role="dialog" aria-label="${esc(o.titel)}">
    <div class="zb-hdr"><img src="${o.assets}${o.icon}" alt=""><div class="t"><b>${esc(o.titel)}</b><small>${esc(o.unter || '')}</small></div><button type="button" class="zb-x" data-zx>${o.x || 'Schließen'}</button></div>
    <div class="zb-in"></div><div class="zb-ft"></div></div>`;
  ($('stage') || document.body).appendChild(d);
  const api = { el: d, in: d.querySelector('.zb-in'), ft: d.querySelector('.zb-ft'), zu() { d.remove(); o.zu && o.zu(); } };
  d.addEventListener('click', ev => { if (ev.target.closest('[data-zx]')) api.zu(); });
  return api;
}

/* ---------- Lerntagebuch (Gesamtauswertung): je Karte Ziel, Strategie, Läufe, Zeit, Gefühl, Erkenntnis ---------- */
const TB_ANTWORT = { ja: 'Ja, deutlich', etwas: 'Ja, etwas', noch: 'Noch nicht' };
const FACE = ['', '😟', '🙁', '😐', '🙂', '😄'];
function tagebuchZeilen(LS) {
  return SRLD.mapCards().map(c => {
    const k = SRLD.karte(LS, c.n), z = auszug(LS, c.n), r = SRLD.reflexion ? SRLD.reflexion(LS, c.n) : {};
    if (!k.ziel && !(z && z.strategie)) return null;
    const zr = lesen(LS, c.n) || {};
    const erk = ((zr.fragen || {}).idee || '').trim() || (r.verstehen || '').trim() || k.aw.gelungen || '';
    return { n: c.n, title: c.title, ziel: k.ziel, erg: k.aw.fertig ? (k.aw.erg.ziel || '') : '', strategie: z ? z.strategie : '', regulation: z ? z.regulation : '',
      laeufe: z ? z.statistik.laeufe : 0, okBei: z ? z.statistik.okBei : 0, hilfe: z ? z.hilfe.length : 0,
      plan: k.plan.minuten || 0, gebraucht: k.aw.fertig ? (k.aw.minuten || k.plan.minuten || 0) : 0,
      vorher: k.vorher.gefuehl || 0, nachher: k.aw.gefuehl || 0, erkenntnis: erk, vorsatz: k.aw.vorsatz };
  }).filter(Boolean);
}
function tagebuch(o) {
  css(); const LS = o.ls(), A = o.assets || '../assets/srl/';
  LS.srl = LS.srl || { cards: {} }; const G = LS.srl.gesamt = LS.srl.gesamt || {}; const T = G.tagebuch = G.tagebuch || { antwort: '', woran: '' };
  const save = () => { T.am = jetzt(); try { o.save && o.save(); } catch (e) {} };
  const D = dialog({ titel: 'Mein Lerntagebuch', unter: 'Was ist in jeder Map passiert? Lerne ich jetzt erfolgreicher als früher?', icon: 'reagieren.svg', assets: A });
  D.el.querySelector('.zb-dlg').style.cssText = 'width:960px;height:686px;max-height:none';
  const Z = tagebuchZeilen(LS), ERGT = { ja: '✓ erreicht', teils: '~ teilweise', nein: '✗ nicht' };
  const maxL = Math.max(3, ...Z.map(x => x.okBei || x.laeufe));
  const zeichne = () => {
    D.in.innerHTML = (Z.length ? `<table class="zb-tb${Z.length > 6 ? ' dicht' : ''}"><tr><th>Map</th><th>Mein Ziel</th><th>Strategie</th><th>Läufe bis zum Ziel</th><th>Zeit<br><small>geplant → gebraucht</small></th><th>Gefühl<br><small>vorher → nachher</small></th><th>Was ich gelernt habe</th></tr>` +
      Z.map(x => `<tr><td title="${esc(x.title)}"><b>${x.n}</b><small>${esc(x.title)}</small></td><td title="${esc(x.ziel)}"><span class="zb-tbz k1">${esc(x.ziel || '–')}</span>${x.erg ? `<small class="e-${x.erg}">${ERGT[x.erg]}</small>` : ''}</td>` +
        `<td><span class="zb-tbz k1">${esc(x.strategie || '–')}</span>${x.regulation ? `<small>→ ${esc(x.regulation)}</small>` : ''}</td>` +
        `<td>${x.laeufe ? `<span class="zb-bar"><i style="width:${Math.round(100 * (x.okBei || x.laeufe) / maxL)}%;background:${x.okBei ? '#2f9e55' : '#c99a00'}"></i></span>${x.okBei ? x.okBei + ' von ' + x.laeufe : x.laeufe + ', nicht geschafft'}` : '–'}${x.hilfe ? `<small class="hf">Hilfe: ${x.hilfe}×</small>` : ''}</td>` +
        `<td>${x.plan ? x.plan + ' → ' + (x.gebraucht || '…') + ' min' : '–'}</td><td class="f">${FACE[x.vorher] || '–'} → ${FACE[x.nachher] || '…'}</td>` +
        `<td title="${esc(x.erkenntnis)}"><span class="zb-tbz">${esc(x.erkenntnis || x.vorsatz || '–')}</span></td></tr>`).join('') + '</table>'
      : '<div class="zb-hinweis">Noch keine Map ausgewertet. Das Lerntagebuch füllt sich mit jeder Map-Karte.</div>') +
      `<div class="zb-q">Lerne ich jetzt erfolgreicher als früher?<small>Schau auf die Läufe bis zum Ziel, die Zeit und deine Strategien.</small></div>${chips(Object.keys(TB_ANTWORT).map(k => ({ k, t: TB_ANTWORT[k] })), T.antwort ? [T.antwort] : [], 'data-ztb')}
      <input type="text" id="zb_woran" maxlength="200" placeholder="Ich merke das daran, dass …" value="${esc(T.woran || '')}">`;
    D.ft.innerHTML = `<div class="info">Wird automatisch gespeichert. Gedruckt in der Gesamtauswertung.</div><button type="button" class="go" data-zx>Fertig ✓</button>`;
  };
  zeichne();
  D.el.addEventListener('click', ev => { const b = ev.target.closest('[data-ztb]'); if (b) { T.antwort = b.dataset.ztb; save(); zeichne(); } });
  D.el.addEventListener('input', ev => { if (ev.target.id === 'zb_woran') { T.woran = ev.target.value; save(); } });
}

/* ---------- Einbindung in eine Map-Karte ---------- */
function karte(o) {
  css();
  const n = o.n, A = o.assets || '../assets/srl/';
  const LS = () => o.ls(), Z = () => daten(LS(), n);
  const save = () => { try { o.save && o.save(); } catch (e) {} };
  if (!JE_KARTE[n]) return { plan() {}, planCheck: ok => ok, lp() {}, test() {}, aw() {}, check: ok => ok };

  /* Vorschlag aus der letzten Karte übernehmen (einmal, solange noch nichts gewählt ist) */
  function vorwahl() {
    const z = Z(); if (ids(z).length || z.vorschlag !== undefined) return;
    const v = vorschlag(LS(), n);
    z.vorschlag = v ? v.ids.filter(id => liste(n).includes(id)) : [];
  }

  /* Vorschlag aus dem Strategietraining (karten/Strategien.html), nur wenn es noch keine frühere Karte gibt */
  function trainingVs() {
    const t = (LS().srl || {}).strategietraining || {}, k = t.karte4;
    if (!k || !liste(n).includes(k)) return '';
    return `Aus dem Strategietraining: Du wolltest »${esc(strat(k).t)}« ausprobieren.`;
  }
  /* ===== Planung: Strategie wählen und Wenn-dann-Plan im Planungsbogen ===== */
  function plan() {
    const box = document.querySelector('#plan .pscroll'); if (!box) return;
    vorwahl(); const z = Z(), p = planDaten(LS(), n), risks = SRLD.plan(n).risks;
    let s = box.querySelector('.zb-strat');
    if (!s) {
      s = document.createElement('div'); s.className = 'zb zb-strat';
      const qs = box.querySelectorAll('.q'), riskQ = Array.prototype.find.call(qs, q => /schwierig/i.test(q.textContent));
      box.insertBefore(s, riskQ || null);
    }
    const v = vorschlag(LS(), n);
    const vs = arr(z.vorschlag), gew = ids(z);
    const vsText = v ? (vs.length ? `Aus Karte ${v.n}: Du wolltest ${esc(namen(vs))} ${v.wahl === 'tauschen' ? 'ausprobieren' : 'weiter nutzen'}.${v.wie ? ' ' + esc(v.wie) : ''}`
      : `Aus Karte ${v.n}: ${esc(namen(v.ids))} ${v.ids.length > 1 ? 'passen' : 'passt'} hier nicht so gut. Such dir eine neue Strategie aus.`) : trainingVs();
    s.innerHTML = `<b>Wie gehst du vor? Wähle eine oder mehrere Strategien.<a class="zb-alle" href="Strategien.html" target="_top">Alle Strategien ›</a></b>${vsText ? `<div class="zb-vs">${vsText}</div>` : ''}
      <div class="zb-str">${liste(n).map(id => `<button type="button" data-zs="${id}" aria-pressed="${gew.includes(id)}" class="${gew.includes(id) ? 'on' : ''}${vs.includes(id) ? ' vs' : ''}">${esc(strat(id).t)}</button>`).join('')}</div>
      ${gew.map(id => `<div class="zb-erk">${gew.length > 1 ? `<b>${esc(strat(id).t)}:</b> ` : ''}${esc(strat(id).e)}</div>`).join('')}<div class="err" id="zb_eStr">Wähle mindestens eine Strategie.</div>`;
    /* Wenn-dann-Plan statt freiem Feld »Und was machst du dann?« */
    const ta = $('pGegen');
    if (ta && ab(n, 'wenn')) {
      const q = ta.closest('.q');
      const sel = (p.risiken || []).slice(0, 3);
      let w = box.querySelector('.zb-wenn');
      if (!w) { w = document.createElement('div'); w.className = 'zb zb-wenn'; q.parentNode.insertBefore(w, q); }
      w.innerHTML = `<b>Wenn …, dann …</b>` + (sel.length
        ? `<small>Was machst du, wenn es schwierig wird? Ergänze die Sätze.</small><div class="zb-wd">${sel.map(i => `<label>Wenn <i>${esc((risks[i] || '').replace(/\.$/, ''))}</i>, dann …<input type="text" maxlength="120" data-zw="${i}" value="${esc(z.wenn[i] || '')}" placeholder="dann …"></label>`).join('')}</div>`
        : `<small>Tippe oben an, was schwierig werden könnte. Dann planst du hier, was du dann machst.</small>`);
      /* altes Freitextfeld nur zeigen, wenn dort schon etwas steht */
      q.style.display = (ta.value || '').trim() ? '' : 'none';
      if (q.style.display !== 'none') { const bq = q.querySelector('b'); if (bq) bq.textContent = 'Sonst noch:'; }
    }
  }
  function planCheck(ok) {
    const z = Z(); if (ids(z).length) return ok;
    const e = $('zb_eStr'); if (e) { e.classList.add('on'); e.scrollIntoView && e.scrollIntoView({ block: 'nearest' }); }
    return false;
  }
  function planKlick(ev) {
    const b = ev.target.closest('[data-zs]'); if (!b) return;
    const z = Z(), l = ids(z).slice(), id = b.dataset.zs, i = l.indexOf(id);
    if (i < 0) l.push(id); else l.splice(i, 1);
    z.strategien = l; z.strategie = l[0] || ''; z.strategieAm = jetzt(); save(); plan(); rand();
  }
  function planEingabe(ev) {
    const t = ev.target; if (!t.dataset || t.dataset.zw === undefined) return;
    ev.stopPropagation(); Z().wenn[t.dataset.zw] = t.value; save();
  }
  /* Wenn sich die Auswahl der Schwierigkeiten ändert, die Sätze neu aufbauen */
  function planChip(ev) { if (ev.target.closest('.chips button')) setTimeout(plan, 0); }

  /* ===== Identifikation in »Mein Lernprozess«, rechte Spalte ===== */
  function lp() {
    if (!ab(n, 'wozu')) return;
    const body = document.querySelector('#lp .side.mot .body'); if (!body) return;
    let w = body.querySelector('.zb-wozu');
    if (!w) { w = document.createElement('div'); w.className = 'zb-wozu'; body.insertBefore(w, $('lp_motQ')); }
    const z = Z();
    z.wozuEigen = z.wozuEigen || [];
    const zeichne = () => {
      w.innerHTML = `<div class="q">Wo gibt es so etwas wirklich?</div>${chips(WOZU.map((t, k) => ({ t, k })), z.wozu, 'data-zwz')}`;
      const c = w.querySelector('.zb-chips');
      c.insertAdjacentHTML('beforeend', z.wozuEigen.map((t, i) => `<button type="button" class="zb-eig on" data-zee="${i}" title="Antippen zum Entfernen">${esc(t)} <i>×</i></button>`).join('') +
        `<div class="zb-een">${eigenZeile(w._zbOffen, 'Wo noch? …', false)}</div>`);
    };
    eigenEreignisse(w, { liste: () => Z().wozuEigen, neu: t => t, save, zeichne, farben: false });
    zeichne();
    /* eigene Emotionen links */
    const lpd = (LS().srl.cards[n] || {}).emotionen;
    if (lpd) eigeneEmo($('lp_ablenkung'), lpd, save);
  }
  function lpKlick(ev) {
    const b = ev.target.closest('[data-zwz]'); if (!b) return;
    const z = Z(), k = +b.dataset.zwz, i = z.wozu.indexOf(k);
    if (i < 0) z.wozu.push(k); else z.wozu.splice(i, 1);
    save(); lp();
  }

  /* ===== Handlung: Strategie am Rand und Testprotokoll ===== */
  function rand() {
    const ed = $('ed'); if (!ed) return;
    const z = Z(), p = planDaten(LS(), n);
    let r = $('zb_rand');
    if (!ids(z).length || !p.fertig) { if (r) r.remove(); return; }
    if (!r) {
      r = document.createElement('div'); r.id = 'zb_rand'; ed.appendChild(r);
      r.addEventListener('click', ev => {
        if (ev.target.closest('.zb-sk')) { const e = r.querySelector('.zb-erkl'); if (e) e.remove(); else { const d = document.createElement('div'); d.className = 'zb-erkl'; d.innerHTML = ids(Z()).map(id => (ids(Z()).length > 1 ? '<b>' + esc(strat(id).t) + ':</b> ' : '') + esc(strat(id).e)).join('<br>'); r.appendChild(d); } return; }
        if (ev.target.closest('.zb-tp')) protokoll();
        if (ev.target.closest('.zb-hf')) hilfe();
      });
    }
    const l = z.laeufe.length;
    const gl = ids(z);
    r.innerHTML = `<button type="button" class="zb-sk" title="${esc(gl.map(id => strat(id).e).join(' '))}"><span>${gl.length > 1 ? 'Meine Strategien' : 'Meine Strategie'}: ${esc(gl.map(id => strat(id).t).join(' + '))}</span><small>antippen: Was heißt das?</small></button>` +
      (ab(n, 'protokoll') ? `<button type="button" class="zb-tp">📝 Testprotokoll ›<small>${l ? l + (l === 1 ? ' Lauf' : ' Läufe') + ' notiert' : 'nach jedem Test eintragen'}</small></button>` : '') +
      `<button type="button" class="zb-hf" title="Hilfe holen: erst Partner, dann Hinweiskarte, dann Lehrkraft">Hilfe ›<small>${(z.hilfe || []).length ? 'Stufe ' + (Math.max(...z.hilfe.map(h => h.stufe)) + 1) : '3 Stufen'}</small></button>`;
    teilLeiste();
  }
  /* Teilziel-Leiste unter der Map: die Teilziele aus »Mein Lernprozess« zum Abhaken (Selbstbeobachtung) */
  function teilLeiste() {
    const ed = $('ed'); if (!ed) return;
    const zl = ((LS().srl.cards[n] || {}).ziel || {}), tz = (zl.teilziele || []).map((t, i) => ({ t: (t || '').trim(), i })).filter(x => x.t);
    let t = $('zb_teil');
    if (!tz.length || !planDaten(LS(), n).fertig) { if (t) t.remove(); return; }
    if (!t) {
      t = document.createElement('div'); t.id = 'zb_teil'; ed.appendChild(t);
      t.addEventListener('click', ev => { const b = ev.target.closest('[data-zt]'); if (!b) return;
        const z = Z(), k = +b.dataset.zt; z.teilziele = z.teilziele || []; const i = z.teilziele.indexOf(k);
        if (i < 0) z.teilziele.push(k); else z.teilziele.splice(i, 1); save(); teilLeiste(); });
    }
    const ok = Z().teilziele || [];
    t.innerHTML = '<b>Teilziele:</b>' + tz.map(x => `<button type="button" data-zt="${x.i}" class="${ok.includes(x.i) ? 'on' : ''}" title="${esc(x.t)}">${x.i + 1}. ${esc(x.t)}</button>`).join('');
  }

  /* ===== Hilfe holen: Partner → Hinweiskarte → Lehrkraft ===== */
  function hilfe() {
    const z = Z(); z.hilfe = z.hilfe || [];
    let stufe = z.hilfe.length ? Math.max(...z.hilfe.map(h => h.stufe)) : -1;
    const D = dialog({ titel: 'Hilfe holen', unter: 'Erst selbst überlegen, dann Schritt für Schritt Hilfe holen.', icon: 'strategie.svg', assets: A, zu: () => rand() });
    const zeichne = () => {
      D.in.innerHTML = `<div class="zb-hinweis">Hilfe holen ist eine Strategie. Nimm nur so viel Hilfe, wie du brauchst. Die nächste Stufe öffnet sich, wenn die vorige nicht gereicht hat.</div><div class="zb-stufen">` +
        HILFE.map((h, i) => {
          const auf = i <= stufe, naechste = i === stufe + 1;
          let inhalt = `<div>${esc(h.e)}</div>`;
          if (i === 0) inhalt += `<ul>${h.q.map(q => `<li>${esc(q)}</li>`).join('')}</ul>`;
          if (i === 1 && auf) inhalt += `<div class="tipp">${esc(HINWEIS[n] || 'Lies die Aufgabe noch einmal und zerlege sie in kleine Teile.')}</div>`;
          return `<div class="${auf ? 'auf' : naechste ? '' : 'zu'}"><h4><i>${i + 1}</i>${esc(h.t)}</h4>${auf || i === 0 ? inhalt : '<div>Erst, wenn Stufe ' + i + ' nicht gereicht hat.</div>'}${naechste ? `<button type="button" data-zhs="${i}">${i === 0 ? 'Ich frage meinen Partner' : i === 1 ? 'Hinweiskarte aufdecken' : 'Ich hole die Lehrkraft'}</button>` : auf ? '<div style="margin-top:auto;color:#237a41;font-weight:900">✓ genutzt</div>' : ''}</div>`;
        }).join('') + '</div>';
      D.ft.innerHTML = `<div class="info">Was du genutzt hast, siehst du beim Auswerten.</div><button type="button" class="go" data-zx>Weiter probieren ›</button>`;
    };
    zeichne();
    D.el.addEventListener('click', ev => { const b = ev.target.closest('[data-zhs]'); if (!b) return;
      stufe = +b.dataset.zhs; z.hilfe.push({ stufe, am: jetzt() }); save(); zeichne(); });
  }

  /* ===== Rückmeldung der Lehrkraft: einmal anzeigen, wenn sie neu ist ===== */
  function rueckmeldung() {
    const c = (LS().srl && LS().srl.cards) || {};
    const neu = Object.keys(c).map(Number).filter(k => feedback(LS(), k) && !feedback(LS(), k).gelesen).sort((a, b) => a - b);
    if (!neu.length) return;
    /* erst, wenn der Startdialog der Karte (»Weitermachen«) und andere Fenster zu sind */
    const st = $('kpStart');
    if (document.querySelector('.zb-ov,.rf-ov,.cm-ov') || (st && st.offsetParent)) { setTimeout(rueckmeldung, 700); return; }
    const D = dialog({ titel: 'Rückmeldung deiner Lehrkraft', unter: neu.map(k => 'Karte ' + k).join(', '), icon: 'reagieren.svg', assets: A, klein: true, x: 'Später' });
    D.in.innerHTML = neu.map(k => { const f = feedback(LS(), k); return `<div class="zb-fb"><small>Karte ${k} – ${esc(SRLD.title(k))}${f.am ? ' · ' + new Date(f.am).toLocaleDateString('de-DE') : ''}</small>${esc(f.text)}</div>`; }).join('');
    D.ft.innerHTML = `<div class="info">Du findest sie auch beim Auswerten der Karte.</div><button type="button" class="go" data-zgel>Gelesen ✓</button>`;
    D.el.addEventListener('click', ev => { if (!ev.target.closest('[data-zgel]')) return; neu.forEach(k => { c[k].feedback.gelesen = true; }); save(); D.zu(); });
  }
  function test() { rand(); }

  function protokoll() {
    const z = Z(); let neu = { erg: null, aendere: [], text: '' };
    const D = dialog({ titel: 'Testprotokoll', unter: `Karte ${n} – nach jedem Testlauf ein Eintrag`, icon: 'ueberpruefen.svg', assets: A, zu: () => { rand(); } });
    const zeichne = () => {
      const st = statistik(z);
      D.in.innerHTML = (z.laeufe.length ? `<div class="zb-q">Bisher</div><div>${z.laeufe.map((x, i) => { const e = ERG[x.erg] || {};
          return `<div class="zb-lauf"><b>Lauf ${i + 1}</b><span class="${e.ok ? 'ok' : ''}">${esc(e.t || '')}</span>${(x.aendere || []).length ? `<span>→ ${esc(x.aendere.map(k => (AENDERE[k] || {}).t).join(', '))}</span>` : ''}${x.text ? `<span>· ${esc(x.text)}</span>` : ''}<button type="button" data-zdel="${i}" title="Eintrag löschen" aria-label="Eintrag löschen">✕</button></div>`; }).join('')}</div>
          ${st.okBei ? `<div class="zb-hinweis">Geschafft nach ${st.okBei} ${st.okBei === 1 ? 'Lauf' : 'Läufen'}!</div>` : ''}` : '<div class="zb-hinweis">Noch kein Lauf. Teste dein Programm und trag ein, was Evo gemacht hat.</div>') +
        `<div class="zb-neu"><div class="zb-q">Lauf ${z.laeufe.length + 1}: Was hat Evo gemacht?</div>${chips(ergListe(n), neu.erg == null ? [] : [neu.erg], 'data-zer')}
         ${neu.erg != null && !(ERG[neu.erg] || {}).ok ? `<div class="zb-q">Was änderst du jetzt?</div>${chips(aendListe(n), neu.aendere, 'data-zae')}
         <input type="text" maxlength="100" id="zb_lt" placeholder="Genauer (freiwillig): z. B. move 12 statt 10" value="${esc(neu.text)}">` : ''}</div>`;
      D.ft.innerHTML = `<div class="info">Die Liste hilft dir beim Auswerten.</div><button type="button" class="go" data-zok ${neu.erg == null ? 'disabled style="opacity:.5"' : ''}>Lauf eintragen ✓</button>`;
    };
    zeichne();
    D.el.addEventListener('input', ev => { if (ev.target.id === 'zb_lt') neu.text = ev.target.value; });
    D.el.addEventListener('click', ev => { let b;
      if (b = ev.target.closest('[data-zer]')) { neu.erg = +b.dataset.zer; zeichne(); return; }
      if (b = ev.target.closest('[data-zae]')) { const k = +b.dataset.zae, i = neu.aendere.indexOf(k); if (i < 0) neu.aendere.push(k); else neu.aendere.splice(i, 1); zeichne(); return; }
      if (b = ev.target.closest('[data-zdel]')) { z.laeufe.splice(+b.dataset.zdel, 1); save(); zeichne(); return; }
      if (ev.target.closest('[data-zok]') && neu.erg != null) {
        z.laeufe.push({ erg: neu.erg, aendere: (ERG[neu.erg] || {}).ok ? [] : neu.aendere.slice(), text: neu.text.trim(), am: jetzt() });
        save(); neu = { erg: null, aendere: [], text: '' }; zeichne();
        /* nach dem 2. Lauf einmal die metakognitiven Fragen, sonst ggf. der Halbzeit-Check */
        if (ab(n, 'fragen') && z.laeufe.length === 2 && !z.fragen && !(ERG[z.laeufe[1].erg] || {}).ok) { D.zu(); fragen(); return; }
        if (halbzeitFaellig()) { D.zu(); halbzeit(); return; }
      }
    });
  }

  /* Halbzeit-Check: einmal, wenn seit »Plan fertig« die Hälfte der geplanten Zeit vorbei ist */
  function halbzeitFaellig() {
    const z = Z(), p = planDaten(LS(), n);
    if (!ab(n, 'halbzeit') || z.halbzeit || !p.fertigAm || !p.minuten) return false;
    if (z.laeufe.some(x => (ERG[x.erg] || {}).ok)) return false;
    return (Date.now() - new Date(p.fertigAm).getTime()) / 60000 >= p.minuten / 2;
  }
  function halbzeit() {
    const z = Z(), p = planDaten(LS(), n); let h = { wert: null, tun: null };
    const D = dialog({ titel: 'Halbzeit', unter: `Die Hälfte deiner geplanten ${p.minuten} Minuten ist vorbei.`, icon: 'ueberpruefen.svg', assets: A, klein: true, x: 'Später', zu: () => rand() });
    const zeichne = () => {
      D.in.innerHTML = `<div class="zb-q">Liegst du im Plan?</div>${chips(Object.keys(HALBZEIT).map(k => ({ k, t: HALBZEIT[k] })), h.wert ? [h.wert] : [], 'data-zhw')}` +
        (h.wert && h.wert !== 'ja' ? `<div class="zb-q">Was machst du jetzt?</div>${chips(HALBZEIT_TUN.map((t, k) => ({ t, k })), h.tun == null ? [] : [h.tun], 'data-zht')}` : '');
      D.ft.innerHTML = `<div class="info"></div><button type="button" class="go" data-zok>Weiter ✓</button>`;
    };
    zeichne();
    D.el.addEventListener('click', ev => { let b;
      if (b = ev.target.closest('[data-zhw]')) { h.wert = b.dataset.zhw; zeichne(); return; }
      if (b = ev.target.closest('[data-zht]')) { h.tun = +b.dataset.zht; zeichne(); return; }
      if (ev.target.closest('[data-zok]') && h.wert) { z.halbzeit = { wert: h.wert, tun: h.wert === 'ja' ? null : h.tun, am: jetzt() }; save(); D.zu(); }
    });
  }
  /* Metakognitive Fragen (Peters & Kitsantas 2010 nach dem Themenheft): höchstens einmal je Karte */
  function fragen() {
    const z = Z(); const f = { beobachtet: '', bedeutet: '', idee: '' };
    const D = dialog({ titel: 'Kurz nachdenken', unter: 'Der zweite Lauf hat noch nicht geklappt. Drei kurze Fragen.', icon: 'reagieren.svg', assets: A, klein: true, x: 'Später', zu: () => rand() });
    D.in.innerHTML = FRAGEN.map(q => `<div class="zb-q">${esc(q[1])}</div><input type="text" maxlength="120" data-zf="${q[0]}" placeholder="${esc(q[2])}">`).join('');
    D.ft.innerHTML = `<div class="err"></div><button type="button" class="go" data-zok>Weiter ✓</button>`;
    D.el.addEventListener('input', ev => { const k = ev.target.dataset && ev.target.dataset.zf; if (k) f[k] = ev.target.value; });
    D.el.addEventListener('click', ev => {
      if (!ev.target.closest('[data-zok]')) return;
      if (!FRAGEN.some(q => voll(f[q[0]]))) { D.ft.querySelector('.err').textContent = 'Beantworte mindestens eine Frage.'; return; }
      z.fragen = Object.assign({}, f, { am: jetzt() }); save(); D.zu();
    });
  }

  /* ===== Reflexion: Zeile in »Auswerten« (rechte Spalte) und Dialog ===== */
  function aw() {
    const z = Z(); if (!ids(z).length) return;
    const body = document.querySelector('#aw .side.mot .body'); if (!body) return;
    let r = body.querySelector('.zb-row');
    if (!r) { r = document.createElement('div'); r.className = 'zb-row'; body.appendChild(r); r.addEventListener('click', ev => { if (ev.target.closest('button')) reflexion(); }); }
    const ok = !fehlt(LS(), n).length;
    r.classList.toggle('ok', ok);
    r.innerHTML = `<img src="${A}strategie.svg" alt=""><span class="tx"><b>${ids(z).length > 1 ? 'Meine Strategien' : 'Meine Strategie'}:</b> ${ok ? 'ausgewertet ✓' : ids(z).length > 1 ? 'Haben sie geholfen?' : 'Hat sie geholfen?'}</span><button type="button">${ok ? 'Ansehen' : 'Auswerten'} ›</button>`;
  }
  function check(ok) {
    const f = fehlt(LS(), n); if (!f.length) return ok;
    const e = $('aw_err'), t = 'Werte noch deine Strategie aus.';
    if (e) { e.textContent = ok ? t : e.textContent.replace(/\.$/, '') + '. ' + t; e.classList.add('on'); }
    return false;
  }
  function reflexion() {
    const z = Z(); z.attribution = z.attribution || { gruppen: [], weil: '' }; z.regulation = z.regulation || {};
    const a = z.attribution, r = z.regulation, st = statistik(z);
    const D = dialog({ titel: 'Meine Strategie auswerten', unter: `Karte ${n} – ${SRLD.title(n)}`, icon: 'strategie.svg', assets: A, zu: () => o.rerender && o.rerender() });
    const zeichne = () => {
      const f = fehlt(LS(), n);
      let h = '';
      if (ab(n, 'protokoll')) h += `<div class="zb-stat">${st.laeufe ? `Testprotokoll: ${st.laeufe} ${st.laeufe === 1 ? 'Lauf' : 'Läufe'}${st.okBei ? `, geschafft nach ${st.okBei}` : ', noch nicht ganz geschafft'}${st.haeufig ? ` · am häufigsten: ${esc(st.haeufig)} (${st.haeufigN}×)` : ''}` : 'Im Testprotokoll steht noch kein Lauf.'}${z.halbzeit ? ` · Halbzeit: ${esc(HALBZEIT[z.halbzeit.wert])}` : ''}${(z.hilfe || []).length ? ` · Hilfe: ${esc([...new Set(z.hilfe.map(h => HILFE[h.stufe].t))].join(', '))}` : ''}</div>`;
      const fb = feedback(LS(), n); if (fb) h += `<div class="zb-fb"><small>Rückmeldung deiner Lehrkraft</small>${esc(fb.text)}</div>`;
      if (ab(n, 'attribution')) {
        h += `<div class="zb-q">Woran lag es vor allem, dass es so gelaufen ist?<small>Du kannst mehrere antippen. Anstrengung und Strategie kannst du selbst ändern.</small></div>
          <div class="zb-grp">${ATTR.map((g, gi) => `<div class="${g.selbst ? 'selbst' : ''}"><h4>${esc(g.g)}${g.selbst ? ' <small>· selbst änderbar</small>' : ''}</h4>${g.t.map((t, i) => { const k = gi * 10 + i; return `<button type="button" data-zat="${k}" class="${a.gruppen.includes(k) ? 'on' : ''}">${esc(t)}</button>`; }).join('')}</div>`).join('')}</div>
          <input type="text" maxlength="140" id="zb_weil" placeholder="Das habe ich mir selbst erarbeitet, weil … (freiwillig)" value="${esc(a.weil || '')}">`;
      }
      const gl = ids(z);
      h += `<div class="zb-q">${gl.length > 1 ? 'Deine Strategien waren' : 'Deine Strategie war'}: ${esc(namen(gl))}. Was machst du damit bei der nächsten Karte?</div>
        ${chips(Object.keys(REG).map(k => ({ k, t: REG[k] })), r.wahl ? [r.wahl] : [], 'data-zrg')}`;
      if (r.wahl === 'anpassen') h += `<input type="text" maxlength="120" id="zb_wie" placeholder="Ich passe sie so an: …" value="${esc(r.wie || '')}">`;
      if (r.wahl === 'tauschen') {
        const alle = bekannt(Math.min(12, n + 1)).filter(id => !gl.includes(id));   /* nur, was bis zur nächsten Map eingeführt ist */
        h += `<div class="zb-q">Gegen welche?</div>${chips(alle.map(id => ({ k: id, t: STRATEGIEN[id].t })), r.neu ? [r.neu] : [], 'data-zng')}`;
      }
      D.in.innerHTML = h;
      D.ft.innerHTML = `<div class="${f.length ? 'err' : 'info'}">${f.length ? 'Noch offen: ' + esc(f.join(', ')) + '.' : 'Deine Wahl erscheint als Vorschlag in der nächsten Karte.'}</div><button type="button" class="go" data-zok>Fertig ✓</button>`;
    };
    zeichne();
    D.el.addEventListener('input', ev => { const t = ev.target;
      if (t.id === 'zb_weil') { a.weil = t.value; save(); }
      else if (t.id === 'zb_wie') { r.wie = t.value; save(); const f = fehlt(LS(), n), e = D.ft.querySelector('div'); e.className = f.length ? 'err' : 'info'; e.textContent = f.length ? 'Noch offen: ' + f.join(', ') + '.' : 'Deine Wahl erscheint als Vorschlag in der nächsten Karte.'; }
    });
    D.el.addEventListener('click', ev => { let b;
      if (b = ev.target.closest('[data-zat]')) { const k = +b.dataset.zat, i = a.gruppen.indexOf(k); if (i < 0) a.gruppen.push(k); else a.gruppen.splice(i, 1); a.am = jetzt(); save(); zeichne(); return; }
      if (b = ev.target.closest('[data-zrg]')) { r.wahl = b.dataset.zrg; r.am = jetzt(); save(); zeichne(); return; }
      if (b = ev.target.closest('[data-zng]')) { r.neu = b.dataset.zng; save(); zeichne(); return; }
      if (ev.target.closest('[data-zok]')) { if (!fehlt(LS(), n).length) { z.fertig = true; z.fertigAm = z.fertigAm || jetzt(); save(); D.zu(); } else zeichne(); }
    });
  }

  /* Ereignisse einmal anmelden (die Bereiche werden von der Karte neu gezeichnet, die Container bleiben) */
  const pl = $('plan');
  if (pl) { pl.addEventListener('click', planKlick); pl.addEventListener('click', planChip); pl.addEventListener('input', planEingabe, true); }
  const lpEl = $('lp'); if (lpEl) lpEl.addEventListener('click', lpKlick);
  setTimeout(rand, 0); setTimeout(rueckmeldung, 1500);
  return { plan, planCheck, lp, test, aw, check, rand };
}

root.ZB = { eigeneEmo, eigeneText, SEIT, bekannt, karte, tagebuch, tagebuchZeilen, TB_ANTWORT, daten, lesen, auszug, statistik, fehlt, vorschlag, feedback, STRATEGIEN, JE_KARTE, AB, HILFE, HINWEIS };
})(window);
