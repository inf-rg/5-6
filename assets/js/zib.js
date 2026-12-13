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
       strategie: id, vorschlag: id|null (aus der letzten Karte), wenn: { risikoIndex: 'dann …' },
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

const ab = (n, was) => n >= AB[was];
const liste = n => (JE_KARTE[n] || JE_KARTE[4]);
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
const lesen = (LS, n) => ((LS && LS.srl && LS.srl.cards && LS.srl.cards[n]) || {}).zib || null;
/* Vorschlag aus der letzten ausgewerteten Karte vor n: { n, id, wahl } */
function vorschlag(LS, n) {
  const c = (LS.srl && LS.srl.cards) || {};
  const ks = Object.keys(c).map(Number).filter(k => k < n && c[k].zib && c[k].zib.regulation && c[k].zib.strategie).sort((a, b) => b - a);
  if (!ks.length) return null;
  const z = c[ks[0]].zib, r = z.regulation;
  const id = r.wahl === 'tauschen' ? r.neu : z.strategie;
  return id && strat(id) ? { n: ks[0], id, wahl: r.wahl, wie: r.wie || '' } : null;
}
const planDaten = (LS, n) => (((LS.cards || {})[n] || {}).data || {}).plan || {};
/* Was fehlt in »Auswerten«? (Regulation ist Pflicht, sobald eine Strategie gewählt war) */
function fehlt(LS, n) {
  const z = lesen(LS, n) || {}, m = [];
  if (!z.strategie) return m;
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
function auszug(LS, n) {
  const z = lesen(LS, n); if (!z) return null;
  const st = statistik(z), r = z.regulation || {}, a = z.attribution || {};
  const risks = SRLD.plan(n).risks;
  return {
    strategie: z.strategie ? strat(z.strategie).t : '', vorschlag: z.vorschlag ? (strat(z.vorschlag) || {}).t || '' : '',
    wenn: Object.keys(z.wenn || {}).filter(k => voll(z.wenn[k])).map(k => ({ wenn: risks[k] || '', dann: z.wenn[k].trim() })),
    wozu: (z.wozu || []).map(k => WOZU[k]).filter(Boolean),
    laeufe: (z.laeufe || []).map((x, i) => ({ nr: i + 1, erg: (ERG[x.erg] || {}).t || '', aendere: (x.aendere || []).map(k => (AENDERE[k] || {}).t).filter(Boolean), text: x.text || '' })),
    statistik: st,
    halbzeit: z.halbzeit ? { wert: HALBZEIT[z.halbzeit.wert] || '', tun: HALBZEIT_TUN[z.halbzeit.tun] || '' } : null,
    fragen: z.fragen ? FRAGEN.map(f => ({ f: f[1], a: (z.fragen[f[0]] || '').trim() })).filter(x => x.a) : [],
    attribution: (a.gruppen || []).map(k => ATTR_FLACH.find(x => x.k === k)).filter(Boolean).map(x => x.g + ': ' + x.t), weil: (a.weil || '').trim(),
    regulation: r.wahl ? (r.wahl === 'tauschen' ? 'tauschen gegen »' + ((strat(r.neu) || {}).t || '…') + '«' : r.wahl === 'anpassen' ? 'anpassen: ' + (r.wie || '').trim() : 'behalten') : ''
  };
}

/* ---------- Aussehen ---------- */
const CSS = `
.zb{border:2px solid #c9d5e2;border-radius:12px;padding:6px 8px;margin:4px 0 2px;background:#fbfcfe}
.zb>b{display:block;font:900 15px Nunito,sans-serif;color:#12355b}
.zb small{display:block;font:700 12.5px/1.3 Nunito,sans-serif;color:#5b6f86}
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

/* ---------- Einbindung in eine Map-Karte ---------- */
function karte(o) {
  css();
  const n = o.n, A = o.assets || '../assets/srl/';
  const LS = () => o.ls(), Z = () => daten(LS(), n);
  const save = () => { try { o.save && o.save(); } catch (e) {} };
  if (!JE_KARTE[n]) return { plan() {}, planCheck: ok => ok, lp() {}, test() {}, aw() {}, check: ok => ok };

  /* Vorschlag aus der letzten Karte übernehmen (einmal, solange noch nichts gewählt ist) */
  function vorwahl() {
    const z = Z(); if (z.strategie || z.vorschlag !== undefined) return;
    const v = vorschlag(LS(), n);
    z.vorschlag = v && liste(n).includes(v.id) ? v.id : null;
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
    const vsText = v ? (z.vorschlag ? `Aus Karte ${v.n}: Du wolltest »${esc(strat(v.id).t)}« ${v.wahl === 'tauschen' ? 'ausprobieren' : 'weiter nutzen'}.${v.wie ? ' ' + esc(v.wie) : ''}`
      : `Aus Karte ${v.n}: »${esc(strat(v.id).t)}« passt hier nicht so gut. Such dir eine neue Strategie aus.`) : '';
    s.innerHTML = `<b>Wie gehst du vor? Wähle eine Strategie.</b>${vsText ? `<div class="zb-vs">${vsText}</div>` : ''}
      <div class="zb-str">${liste(n).map(id => `<button type="button" data-zs="${id}" class="${z.strategie === id ? 'on' : ''}${z.vorschlag === id ? ' vs' : ''}">${esc(strat(id).t)}</button>`).join('')}</div>
      ${z.strategie ? `<div class="zb-erk">${esc(strat(z.strategie).e)}</div>` : ''}<div class="err" id="zb_eStr">Wähle eine Strategie.</div>`;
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
    const z = Z(); if (z.strategie) return ok;
    const e = $('zb_eStr'); if (e) { e.classList.add('on'); e.scrollIntoView && e.scrollIntoView({ block: 'nearest' }); }
    return false;
  }
  function planKlick(ev) {
    const b = ev.target.closest('[data-zs]'); if (!b) return;
    const z = Z(); z.strategie = b.dataset.zs; z.strategieAm = jetzt(); save(); plan(); rand();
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
    w.innerHTML = `<div class="q">Wo gibt es so etwas wirklich?</div>${chips(WOZU.map((t, k) => ({ t, k })), z.wozu, 'data-zwz')}`;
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
    if (!z.strategie || !p.fertig) { if (r) r.remove(); return; }
    if (!r) {
      r = document.createElement('div'); r.id = 'zb_rand'; ed.appendChild(r);
      r.addEventListener('click', ev => {
        if (ev.target.closest('.zb-sk')) { const e = r.querySelector('.zb-erkl'); if (e) e.remove(); else { const d = document.createElement('div'); d.className = 'zb-erkl'; d.textContent = strat(Z().strategie).e; r.appendChild(d); } return; }
        if (ev.target.closest('.zb-tp')) protokoll();
      });
    }
    const l = z.laeufe.length;
    r.innerHTML = `<button type="button" class="zb-sk" title="${esc(strat(z.strategie).e)}"><span>Meine Strategie: ${esc(strat(z.strategie).t)}</span><small>antippen: Was heißt das?</small></button>` +
      (ab(n, 'protokoll') ? `<button type="button" class="zb-tp">📝 Testprotokoll ›<small>${l ? l + (l === 1 ? ' Lauf' : ' Läufe') + ' notiert' : 'nach jedem Test eintragen'}</small></button>` : '');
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
    const z = Z(); if (!z.strategie) return;
    const body = document.querySelector('#aw .side.mot .body'); if (!body) return;
    let r = body.querySelector('.zb-row');
    if (!r) { r = document.createElement('div'); r.className = 'zb-row'; body.appendChild(r); r.addEventListener('click', ev => { if (ev.target.closest('button')) reflexion(); }); }
    const ok = !fehlt(LS(), n).length;
    r.classList.toggle('ok', ok);
    r.innerHTML = `<img src="${A}strategie.svg" alt=""><span class="tx"><b>Meine Strategie:</b> ${ok ? 'ausgewertet ✓' : 'Hat sie geholfen?'}</span><button type="button">${ok ? 'Ansehen' : 'Auswerten'} ›</button>`;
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
      if (ab(n, 'protokoll')) h += `<div class="zb-stat">${st.laeufe ? `Testprotokoll: ${st.laeufe} ${st.laeufe === 1 ? 'Lauf' : 'Läufe'}${st.okBei ? `, geschafft nach ${st.okBei}` : ', noch nicht ganz geschafft'}${st.haeufig ? ` · am häufigsten: ${esc(st.haeufig)} (${st.haeufigN}×)` : ''}` : 'Im Testprotokoll steht noch kein Lauf.'}${z.halbzeit ? ` · Halbzeit: ${esc(HALBZEIT[z.halbzeit.wert])}` : ''}</div>`;
      if (ab(n, 'attribution')) {
        h += `<div class="zb-q">Woran lag es vor allem, dass es so gelaufen ist?<small>Du kannst mehrere antippen. Anstrengung und Strategie kannst du selbst ändern.</small></div>
          <div class="zb-grp">${ATTR.map((g, gi) => `<div class="${g.selbst ? 'selbst' : ''}"><h4>${esc(g.g)}${g.selbst ? ' <small>· selbst änderbar</small>' : ''}</h4>${g.t.map((t, i) => { const k = gi * 10 + i; return `<button type="button" data-zat="${k}" class="${a.gruppen.includes(k) ? 'on' : ''}">${esc(t)}</button>`; }).join('')}</div>`).join('')}</div>
          <input type="text" maxlength="140" id="zb_weil" placeholder="Das habe ich mir selbst erarbeitet, weil … (freiwillig)" value="${esc(a.weil || '')}">`;
      }
      h += `<div class="zb-q">Deine Strategie war: »${esc(strat(z.strategie).t)}«. Was machst du damit bei der nächsten Karte?</div>
        ${chips(Object.keys(REG).map(k => ({ k, t: REG[k] })), r.wahl ? [r.wahl] : [], 'data-zrg')}`;
      if (r.wahl === 'anpassen') h += `<input type="text" maxlength="120" id="zb_wie" placeholder="Ich passe sie so an: …" value="${esc(r.wie || '')}">`;
      if (r.wahl === 'tauschen') {
        const alle = Object.keys(STRATEGIEN).filter(id => id !== z.strategie);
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
  setTimeout(rand, 0);
  return { plan, planCheck, lp, test, aw, check, rand };
}

root.ZB = { karte, daten, lesen, auszug, statistik, fehlt, vorschlag, STRATEGIEN, JE_KARTE, AB };
})(window);
