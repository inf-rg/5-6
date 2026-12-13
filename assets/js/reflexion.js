/* =====================================================================
   RF – Reflexion im Team (Programmier-Roadmap M14)
   ---------------------------------------------------------------------
   Nach jeder Map-Karte (4–12) reflektiert jede Person auf ihrem eigenen
   Gerät: erst »Allein« (Beteiligung mit Folgefrage, eigenes Verstehen,
   Strategie, Frage der Karte), dann »Im Team« nach dem Gespräch mit der
   Partnerin oder dem Partner (Skalenwerte vergleichen, Rollen, Ergänzung
   der Erklärung, Frage der Karte, eine Vereinbarung).
   Pflichtfragen stehen in PFLICHT (vorerst keine); ob die Reflexion vor
   »Auswertung fertig« abgeschlossen sein muss, regelt VOR_AUSWERTUNG. Die Vereinbarung
   erscheint in »Mein Lernprozess« der nächsten Karte.
   Fragen und Texte: SRLD.REFLEXION und SRLD.LERNPFAD[n].reflexion (srl-daten.js).

   Kurzfassung (Skala, eine Folgefrage, Vereinbarung) schaltet die Lehrkraft
   auf dem Gerät ein, indem sie eine Karte einmal mit ?reflexion=kurz öffnet
   (?reflexion=voll schaltet zurück). Die Einstellung bleibt auch nach
   »Sichern & abmelden« erhalten.

   Daten im Lernstand:
     srl.cards[n].reflexion = {
       individuum: { beteiligung, folge: [..], verstehen, unklar, strategie: [..], wieder, karte },
       team: { partner, partnerWert, abweichung, rollen: { rolle: 'ich'|'partner'|'beide' }, gewechselt,
               naechste, ergaenzung, karte, vereinbarung },
       kurz, fertig, fertigAm, am }
     partner = zuletzt eingetragener Name der Partnerin oder des Partners (Vorschlag für die nächste Karte)
   Kartenspezifisch (M17, SRLD.LERNPFAD[n].extra, Texte in SRLD.EXTRA), alles in individuum:
     Karte 7:  vorhersage: { sek, vorTest, am }, beobachtet   – Pflicht in der vollen Fassung
     Karte 8:  loesungen: [{ vor: [k], schleife: [k], mal, nach: [k] }, …]   – Blöcke als Index in EXTRA.loesungen.bloecke
     Karte 11: fehlerarten: [k]
   Zeitbedarf (M18): reflexion.dauer = Sekunden, in denen die Reflexion offen war (je Öffnen höchstens 30 Minuten)
   Klassisches Skript (kein Modul), braucht srl-daten.js.
   ===================================================================== */
(function (root) {
'use strict';
const $ = id => document.getElementById(id);
const esc = t => String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const R = () => SRLD.REFLEXION;
const MIN = 3;                                   /* Mindestlänge für Freitexte */
const ROLLE_WER = [['ich', 'ich'], ['partner', 'Partner/in'], ['beide', 'beide']];
const GEWECHSELT = [['ja', 'ja'], ['teils', 'teils'], ['nein', 'nein']];
const WIEDER = [['ja', 'ja'], ['vielleicht', 'vielleicht'], ['nein', 'nein']];

/* ---------- Einstellung Kurzfassung (Lehrkraft, je Gerät) ---------- */
const SET_KEY = 'inf-rg-5-6.einstellung:reflexion';
try {
  const m = /[?&]reflexion=(kurz|voll)\b/.exec(location.search);
  if (m) localStorage.setItem(SET_KEY, m[1]);
} catch (e) {}
const kurzModus = () => { try { return localStorage.getItem(SET_KEY) === 'kurz'; } catch (e) { return false; } };

/* ---------- Daten ---------- */
function daten(LS, n) {
  LS.srl = LS.srl || { cards: {} }; LS.srl.cards = LS.srl.cards || {};
  const c = LS.srl.cards[n] || (LS.srl.cards[n] = {});
  const r = c.reflexion || (c.reflexion = {});
  r.individuum = r.individuum || {}; r.team = r.team || {};
  const i = r.individuum, t = r.team;
  i.folge = i.folge || []; i.strategie = i.strategie || []; t.rollen = t.rollen || {};
  if (!t.partner && LS.partner) t.partner = LS.partner;
  return r;
}
const voll = s => (s || '').trim().length >= MIN;
/* Was fehlt noch? Liste kurzer Satzteile für die Fehlermeldung */
const extra = n => (SRLD.pfad(n) || {}).extra || '';
/* Pflichtfragen (Entscheidung 13.12.2026: vorerst keine). Schlüssel siehe fehlt():
   beteiligung, folge, verstehen, strategie, vorhersage, beobachtet, partner, partnerWert, rollen, vereinbarung */
const PFLICHT = [];
/* Muss die Reflexion vor »Auswertung fertig« abgeschlossen sein? (vorerst nein) */
const VOR_AUSWERTUNG = false;
function fehlt(r, n) {
  const i = r.individuum, t = r.team, kurz = r.kurz, m = [];
  const p = (k, text) => { if (PFLICHT.includes(k)) m.push(text); };
  if (!i.beteiligung) p('beteiligung', 'wie du dich eingebracht hast');
  else if (!(i.folge || []).some(voll)) p('folge', 'eine Antwort auf die Frage zu deiner Beteiligung');
  if (!kurz) {
    if (!voll(i.verstehen)) p('verstehen', 'deine Erklärung des neuen Begriffs');
    if (!(i.strategie || []).length) p('strategie', 'welche Strategie dir geholfen hat');
    if (extra(n) === 'vorhersage') {
      if (!i.vorhersage || i.vorhersage.sek == null) p('vorhersage', 'deine Vorhersage der Wartezeit');
      if (i.beobachtet == null) p('beobachtet', 'wie lange Evo wirklich gewartet hat');
    }
    if (!voll(t.partner)) p('partner', 'den Namen deiner Partnerin oder deines Partners');
    if (!t.partnerWert) p('partnerWert', 'die Einschätzung deiner Partnerin oder deines Partners');
    if (!Object.keys(t.rollen || {}).length) p('rollen', 'wer welche Rolle hatte');
  }
  if (!voll(t.vereinbarung)) p('vereinbarung', 'eure Vereinbarung');
  return m;
}
function status(LS, n) {
  const r = daten(LS, n), f = fehlt(r, n);
  return { r, fehlend: f, fertig: !!r.fertig && !f.length };
}
/* Vereinbarung aus der letzten Karte vor n */
function vereinbarungAlt(LS, n) {
  const c = (LS.srl && LS.srl.cards) || {};
  let best = null;
  Object.keys(c).map(Number).filter(k => k < n && c[k].reflexion && c[k].reflexion.team && voll(c[k].reflexion.team.vereinbarung))
    .forEach(k => { if (best === null || k > best) best = k; });
  return best === null ? null : { n: best, t: c[best].reflexion.team.vereinbarung.trim() };
}
/* Neue Begriffe der Karte als Wörter */
const neueWoerter = n => ((SRLD.pfad(n) || {}).begriffe || []).map(id => (SRLD.begriff(id) || { wort: id }).wort);

/* ---------- Aussehen ---------- */
const CSS = `
.rf-ov{position:absolute;left:0;right:0;top:58px;bottom:0;z-index:72;background:rgba(13,22,34,.6);display:grid;place-items:center;font-family:Nunito,sans-serif;color:#14233a}
.rf-sheet{position:relative;width:960px;height:686px;background:#fff;border-radius:8px;box-shadow:0 16px 40px rgba(0,0,0,.5);display:grid;grid-template-rows:62px 1fr 58px;overflow:hidden}
.rf-hdr{display:flex;align-items:center;gap:12px;padding:0 14px 0 10px;background:#12355b;color:#fff}
.rf-hdr img{width:46px;height:46px;background:#fff;border-radius:6px}
.rf-hdr .t{display:flex;flex-direction:column;line-height:1.15;min-width:0;flex:1}
.rf-hdr b{font:900 21px Nunito,sans-serif}
.rf-hdr small{font:700 13.5px Nunito,sans-serif;color:#cfe3f3;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.rf-tabs{display:flex;gap:6px;flex:none}
.rf-tabs button{height:38px;border:2px solid #7fc4ea;border-radius:10px;background:transparent;color:#cfe3f3;font:800 14.5px Nunito,sans-serif;padding:0 12px;cursor:pointer}
.rf-tabs button.on{background:#ffc928;border-color:#ffc928;color:#12355b}
.rf-tabs button.ok::after{content:" ✓";color:#2f9e55}
.rf-tabs button.on.ok::after{color:#12355b}
.rf-x{flex:none;height:40px;border:0;border-radius:11px;padding:0 14px;background:#fff;color:#12355b;font:900 15px Nunito,sans-serif;cursor:pointer}
.rf-body{display:grid;grid-template-columns:1fr 1fr;gap:0;overflow:hidden;min-height:0}
.rf-col{padding:10px 16px 10px;display:flex;flex-direction:column;gap:7px;overflow-y:auto;-webkit-overflow-scrolling:touch;min-height:0}
.rf-col+.rf-col{border-left:2px solid #e3e9f0}
.rf-col>*{flex:none}
.rf-col h3{margin:2px 0 0;font:900 16px Nunito,sans-serif;color:#12355b}
.rf-q{font:800 14px/1.3 Nunito,sans-serif;color:#33465c}
.rf-q small{display:block;font-weight:700;font-size:12.5px;color:#5b6f86}
.rf-skala{display:flex;flex-direction:column;gap:4px}
.rf-skala button{display:flex;align-items:center;gap:8px;width:100%;text-align:left;border:2px solid #c9d5e2;border-radius:10px;background:#fff;padding:4px 8px;font:800 13.5px/1.2 Nunito,sans-serif;color:#12355b;cursor:pointer}
.rf-skala button i{font-style:normal;width:26px;height:26px;border-radius:50%;background:#eef3f8;display:grid;place-items:center;flex:none;font-weight:900}
.rf-skala button.on{border-color:#12355b;background:#e7f1fb}
.rf-skala button.on i{background:#12355b;color:#fff}
.rf-skala.klein{flex-direction:row}
.rf-skala.klein button{width:44px;justify-content:center;padding:4px}
.rf-chips{display:flex;flex-wrap:wrap;gap:5px}
.rf-chips button,.rf-seg button{border:2px solid #12355b;border-radius:10px;background:#fff;padding:4px 10px;font:800 13.5px Nunito,sans-serif;color:#12355b;cursor:pointer}
.rf-chips button.on,.rf-seg button.on{background:#12355b;color:#fff}
.rf-seg{display:inline-flex;gap:4px;flex-wrap:wrap}
.rf-seg button{padding:3px 9px;font-size:13px}
.rf-rolle{display:flex;align-items:center;gap:8px;font:800 13.5px Nunito,sans-serif;color:#33465c}
.rf-rolle>span:first-child{width:118px;flex:none}
.rf-rolle .rf-seg{flex:none;flex-wrap:nowrap}
.rf-seg button{white-space:nowrap}
.rf-col textarea,.rf-col input[type=text]{width:100%;border:2px solid #c9d5e2;border-radius:10px;padding:5px 8px;font:700 14px/1.3 Nunito,sans-serif;color:#14233a;resize:none;background:#fbfcfe}
.rf-col textarea:focus,.rf-col input[type=text]:focus{outline:none;border-color:#f58220;background:#fff}
.rf-hinweis{font:700 12.5px/1.3 Nunito,sans-serif;color:#1d4d3a;background:#e8f3ee;border-radius:8px;padding:5px 8px}
.rf-vgl{font:800 13.5px/1.3 Nunito,sans-serif;border-radius:8px;padding:5px 8px;background:#eef3f8;color:#12355b}
.rf-vgl.anders{background:#fff3e0;color:#8a4a0b}
.rf-ft{display:flex;align-items:center;gap:10px;padding:0 14px;border-top:2px solid #12355b;background:#fff}
.rf-ft .err{flex:1;min-width:0;font:800 13px/1.25 Nunito,sans-serif;color:#b3261e;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}
.rf-ft .info{flex:1;min-width:0;font:700 13px/1.25 Nunito,sans-serif;color:#5b6f86}
.rf-ft .go{flex:none;height:42px;border:0;border-radius:12px;padding:0 18px;background:#f58220;color:#fff;font:900 16px Nunito,sans-serif;cursor:pointer;box-shadow:0 3px 0 #c45f0c}
.rf-ft .go.zurueck{background:#fff;color:#12355b;border:2px solid #12355b;box-shadow:none}
/* »Super! …« steht schon im Hinweis zur Auswertung: doppelte Meldung ausblenden, damit das Schild nicht überläuft */
#extra:has(.awhint) #fb{display:none}
/* Kartenspezifisch (M17) */
.rf-step{display:inline-flex;align-items:center;gap:6px}
.rf-step button{width:38px;height:34px;border:2px solid #12355b;border-radius:10px;background:#fff;color:#12355b;font:900 18px Nunito,sans-serif;cursor:pointer}
.rf-step output{min-width:64px;text-align:center;font:900 17px Nunito,sans-serif;color:#12355b}
.rf-lsg{border:2px solid #c9d5e2;border-radius:10px;padding:6px 8px;display:flex;flex-direction:column;gap:5px}
.rf-teil{display:flex;align-items:flex-start;gap:6px;border:2px dashed transparent;border-radius:8px;padding:3px 4px;cursor:pointer}
.rf-teil.on{border-color:#f58220;background:#fff8f0}
.rf-teil>span{flex:none;width:104px;font:800 12.5px/1.2 Nunito,sans-serif;color:#5b6f86;padding-top:4px}
.rf-teil .seq{flex:1;display:flex;flex-wrap:wrap;gap:4px;min-height:28px}
.rf-teil .seq em{font-style:normal;font:700 12px Nunito,sans-serif;color:#9aabbd;padding-top:5px}
.rf-blk{border:0;border-radius:7px;padding:3px 7px;font:700 12px/1.2 Menlo,Consolas,monospace;color:#3d2b00;background:#ffc76e;cursor:pointer}
.rf-blk.lp{background:#a8d672}.rf-blk.li{background:#f6a5c0}.rf-blk.so{background:#b9a3e3}
.rf-pal{display:flex;flex-wrap:wrap;gap:4px}
.rf-pal .rf-blk::before{content:"+ "}
.rf-teil .seq .rf-blk::after{content:" ×";opacity:.6}
#extra .rfvh{display:flex;gap:6px;align-items:center;margin-top:6px;white-space:nowrap;font:800 13px/1.2 Nunito,sans-serif;color:#12355b;background:#e7f1fb;border-radius:9px;padding:3px 4px 3px 8px}
#extra .rfvh span{flex:1}
#extra .rfvh button{flex:none;height:26px;border:2px solid #12355b;border-radius:10px;background:#fff;color:#12355b;font:800 13px Nunito,sans-serif;padding:0 9px;cursor:pointer}
.rf-mini{position:relative;width:520px;background:#fff;border-radius:8px;box-shadow:0 16px 40px rgba(0,0,0,.5);overflow:hidden}
.rf-mini .rf-hdr{height:56px}
.rf-mini .in{padding:14px 18px;display:flex;flex-direction:column;gap:10px;align-items:flex-start}
.rf-mini .rf-ft{height:56px}
/* Zeile im Schritt »Auswerten« */
.rf-row{display:flex;align-items:center;gap:8px;border:2px solid #f58220;border-radius:12px;padding:4px 8px;background:#fff8f0;flex:none}
.rf-row.ok{border-color:#2f9e55;background:#eef8f1}
.rf-row img{width:34px;height:34px;flex:none}
.rf-row .tx{flex:1;font:700 13px/1.25 Nunito,sans-serif;color:#33465c}
.rf-row .tx b{color:#12355b}
.rf-row .rf-open{flex:none;height:34px;border:2px solid #12355b;border-radius:12px;background:#fff;cursor:pointer;font:800 13.5px Nunito,sans-serif;color:#12355b;padding:0 10px}
/* Hinweis im Testschritt */
#extra .rfhint{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:5px;font:800 12.5px/1.2 Nunito,sans-serif;color:#5b3a00;background:#fff3cd;border-radius:9px;padding:3px 8px}
`;
function css() { if ($('rfCss')) return; const s = document.createElement('style'); s.id = 'rfCss'; s.textContent = CSS; document.head.appendChild(s); }

/* ---------- Bearbeiten (Overlay) ---------- */
let ov = null;
/* opts: { ls: () => LS, n, save(), close(), assets } */
function open(opts) {
  css(); close(true);
  const LS = () => opts.ls(), n = opts.n, Q = R(), pf = SRLD.pfad(n) || {}, kf = pf.reflexion || {};
  let seite = opts.seite || 0;
  const r0 = daten(LS(), n);
  if (!r0.fertig) r0.kurz = kurzModus();     /* Umfang wird beim Bearbeiten festgelegt, nach »fertig« bleibt er */
  ov = document.createElement('div'); ov.className = 'rf-ov'; ov.id = 'rfOv';
  ov.innerHTML = `<div class="rf-sheet" role="dialog" aria-label="Reflexion im Team">
    <div class="rf-hdr"><img src="${opts.assets || '../assets/srl/'}reagieren.svg" alt=""><div class="t"><b>Reflexion</b><small>Karte ${n} – »${esc(SRLD.title(n))}«${r0.kurz ? ' · Kurzfassung' : ''}</small></div>
      <div class="rf-tabs" id="rfTabs"><button type="button" data-s="0">1 Allein</button><button type="button" data-s="1">2 Im Team</button></div>
      <button type="button" class="rf-x" id="rfX" aria-label="Schließen">Später ×</button></div>
    <div class="rf-body" id="rfBody"></div>
    <div class="rf-ft" id="rfFt"></div>
  </div>`;
  ($('stage') || document.body).appendChild(ov);
  const save = () => { daten(LS(), n).am = new Date().toISOString(); try { opts.save && opts.save(); } catch (e) {} };

  const skala = (wert, attr, klein) => `<div class="rf-skala${klein ? ' klein' : ''}">` + Q.individuum.beteiligung.skala.map((l, k) =>
    `<button type="button" ${attr}="${k + 1}" class="${wert === k + 1 ? 'on' : ''}" title="${esc(l)}"><i>${k + 1}</i>${klein ? '' : esc(l)}</button>`).join('') + '</div>';
  const seg = (opts2, wert, attr) => '<span class="rf-seg">' + opts2.map(([v, l]) => `<button type="button" ${attr}="${v}" class="${wert === v ? 'on' : ''}">${esc(l)}</button>`).join('') + '</span>';
  const feld = (id, wert, ph, rows) => `<textarea id="${id}" rows="${rows || 2}" maxlength="300" placeholder="${esc(ph || '')}">${esc(wert || '')}</textarea>`;
  const stepper = (wert, attr) => `<span class="rf-step"><button type="button" ${attr}="-1" aria-label="weniger">−</button><output>${wert == null ? '–' : wert + ' s'}</output><button type="button" ${attr}="1" aria-label="mehr">+</button></span>`;
  const EX = SRLD.EXTRA || {}, ext = extra(n);
  let lsgTab = 0, teil = 'schleife';
  const blkKlasse = k => k <= 2 ? '' : k <= 4 ? 'li' : 'so';
  /* Kartenspezifischer Teil auf der Seite »Allein« (M17) */
  function extraAllein(r) {
    const i = r.individuum;
    if (ext === 'vorhersage') {
      const v = i.vorhersage || {}, E = EX.vorhersage;
      let h = `<h3>Vorhersage und Test</h3><div class="rf-q">${esc(E.frage)}<small>${v.sek == null ? 'Noch keine Vorhersage. Trag sie jetzt ein (dann gilt sie als nachträglich).' : v.vorTest ? 'Vor dem Test festgehalten ✓' : 'Nach dem Test eingetragen.'}</small></div>`
        + stepper(v.sek, 'data-vh') + `<div class="rf-q">${esc(E.beobachtet)}</div>` + stepper(i.beobachtet, 'data-bo');
      if (v.sek != null && i.beobachtet != null) {
        const d = i.beobachtet - v.sek;
        h += `<div class="rf-vgl${d ? ' anders' : ''}">Vorhersage ${v.sek} s · beobachtet ${i.beobachtet} s – ${d ? 'um ' + Math.abs(d) + ' s ' + (d > 0 ? 'zu wenig' : 'zu viel') + ' vorhergesagt.' : 'genau getroffen!'}</div>`;
      }
      return h;
    }
    if (ext === 'loesungen') {
      const E = EX.loesungen, L = i.loesungen || (i.loesungen = [{}, {}]), l = L[lsgTab] || (L[lsgTab] = {});
      const seq = t => (l[t] || []).length ? (l[t] || []).map((k, j) => `<button type="button" class="rf-blk ${blkKlasse(k)}" data-rm="${t}:${j}" title="entfernen">${esc(E.bloecke[k])}</button>`).join('') : '<em>leer – tippe hier, dann unten einen Block</em>';
      return `<h3>Unsere zwei Lösungen</h3><div class="rf-q">Haltet beide richtigen Lösungen fest. Tippe einen Teil an und dann die Blöcke.<small>Antippen eines Blocks im Programm entfernt ihn.</small></div>`
        + `<span class="rf-seg">${[0, 1].map(k => `<button type="button" data-lsg="${k}" class="${lsgTab === k ? 'on' : ''}">Lösung ${k + 1}${SRLD.loesungText((L[k] || {})) ? ' ✓' : ''}</button>`).join('')}</span>`
        + `<div class="rf-lsg">`
        + ['vor', 'schleife', 'nach'].map(t => `<div class="rf-teil${teil === t ? ' on' : ''}" data-teil="${t}"><span>${esc(E.teile[t])}${t === 'schleife' ? '<br>repeat ' + (l.mal || 2) + ' ×' : ''}</span><div class="seq">${seq(t)}</div></div>`).join('')
        + `<div class="rf-q">Wie oft wiederholt die Schleife? <span class="rf-step"><button type="button" data-mal="-1">−</button><output>${l.mal || 2} ×</output><button type="button" data-mal="1">+</button></span></div>`
        + `<div class="rf-pal">${E.bloecke.map((b, k) => `<button type="button" class="rf-blk ${blkKlasse(k)}" data-blk="${k}">${esc(b)}</button>`).join('')}</div></div>`;
    }
    if (ext === 'fehlerarten') {
      const fa = i.fehlerarten || [];
      return `<h3>Welche Fehler waren es?</h3><div class="rf-q">Benenne die Fehlerarten, die ihr gefunden habt.</div><div class="rf-chips">`
        + (EX.fehlerarten || []).map((f, k) => `<button type="button" data-fa="${k}" class="${fa.includes(k) ? 'on' : ''}">${esc(f)}</button>`).join('') + '</div>'
        + (root.ZF ? `<div class="rf-hinweis">Zusatz »Mehr Fehler«: ${ZF.geloest(LS(), n)} von ${ZF.AUFGABEN.length} gelöst.</div>` : '');
    }
    return '';
  }

  function seiteAllein(r) {
    const i = r.individuum, B = Q.individuum.beteiligung, fr = i.beteiligung ? B.folge[i.beteiligung] : [];
    const frN = r.kurz ? fr.slice(0, 1) : fr;
    const woerter = neueWoerter(n);
    let l = `<h3>Wie haben wir uns eingebracht?</h3><div class="rf-q">${esc(B.frage)}<small>Erst allein ausfüllen, ohne Austausch. ${esc(Q.sprache)}</small></div>` + skala(i.beteiligung, 'data-bet');
    if (frN.length) l += frN.map((q, k) => `<div class="rf-q">${esc(q)}</div>` + feld('rf_folge' + k, i.folge[k], k ? 'Beim nächsten Mal …' : 'Ich …')).join('');
    let rr = '';
    if (!r.kurz) {
      rr += `<h3>Mein Verstehen</h3><div class="rf-q">Erkläre ${woerter.length > 1 ? 'einen neuen Begriff dieser Karte' : 'den neuen Begriff'} (${esc(woerter.join(', '))}) in eigenen Worten, ohne auf die Map zu schauen.</div>`
        + feld('rf_verstehen', i.verstehen, (woerter[0] || 'Der Begriff') + ' bedeutet …', 3)
        + `<div class="rf-q">${esc(Q.individuum.verstehen[1])}</div>` + feld('rf_unklar', i.unklar, 'Unklar ist mir noch …', 1)
        + `<h3>Meine Strategie</h3><div class="rf-q">${esc(Q.individuum.strategie.frage)}</div><div class="rf-chips">`
        + Q.individuum.strategie.optionen.map((s, k) => `<button type="button" data-str="${k}" class="${i.strategie.includes(k) ? 'on' : ''}">${esc(s)}</button>`).join('') + '</div>'
        + `<div class="rf-q">${esc(Q.individuum.strategie.wieder)} ${seg(WIEDER, i.wieder, 'data-wieder')}</div>`
        + extraAllein(r)
        + (kf.individuum ? `<h3>Frage zu dieser Karte</h3><div class="rf-q">${esc(kf.individuum)}</div>` + feld('rf_karteI', i.karte, '', 2) : '');
    } else rr = `<div class="rf-hinweis">Kurzfassung: Heute genügen die Skala, eine Folgefrage und eure Vereinbarung im Teil »Im Team«.</div>`;
    return `<div class="rf-col">${l}</div><div class="rf-col">${rr}</div>`;
  }
  /* Karte 12 fragt nach der Entwicklung seit Karte 4: bisherige Beteiligung und Vereinbarungen zeigen */
  function verlauf() {
    if (n !== 12 || !SRLD.reflexion) return '';
    const rs = SRLD.mapCards().filter(c => c.n < n).map(c => [c.n, SRLD.reflexion(LS(), c.n)]).filter(([, x]) => x.vorhanden);
    if (!rs.length) return '';
    return '<div class="rf-hinweis"><b>Bisher:</b> Beteiligung ' + rs.map(([k, x]) => `K${k}: ${x.bet || '–'}`).join(' · ')
      + rs.filter(([, x]) => x.vereinbarung).map(([k, x]) => `<br>K${k}: ${esc(x.vereinbarung)}`).join('') + '</div>';
  }
  function seiteTeam(r) {
    const i = r.individuum, t = r.team, T = Q.team;
    let l = `<h3>Mit wem habt ihr gearbeitet?</h3><input type="text" id="rf_partner" maxlength="40" placeholder="Name meiner Partnerin oder meines Partners" value="${esc(t.partner || '')}">`;
    if (!r.kurz) {
      l += `<h3>Einschätzungen vergleichen</h3><div class="rf-q">${esc(T.vergleichen.split('. ')[0])}. Wie hat dein Partner oder deine Partnerin die Beteiligung eingeschätzt? (aus ihrer oder seiner Sicht)</div>` + skala(t.partnerWert, 'data-pw', true);
      if (i.beteiligung && t.partnerWert) {
        /* Passen die Werte zusammen? Aus Sicht der anderen Person ist 1 ↔ 5, 2 ↔ 4, 3 ↔ 3 gleich */
        const passt = i.beteiligung + t.partnerWert === 6;
        l += `<div class="rf-vgl${passt ? '' : ' anders'}">Ich: ${i.beteiligung} · Partner/in: ${t.partnerWert} – ${passt ? 'eure Einschätzungen passen zusammen.' : 'eure Einschätzungen passen nicht ganz zusammen.'}</div>`
          + (passt ? '' : '<div class="rf-q">Woran liegt das?</div>' + feld('rf_abw', t.abweichung, 'Das liegt daran, dass …', 1));
      }
      l += `<h3>Rollen</h3><div class="rf-q">${esc(T.rollen.frage)}</div>`
        + T.rollen.optionen.map((ro, k) => `<div class="rf-rolle"><span>${esc(ro)}</span>${seg(ROLLE_WER, t.rollen[k], 'data-rolle' + k)}</div>`).join('')
        + `<div class="rf-q">${esc(T.rollen.wechsel)} ${seg(GEWECHSELT, t.gewechselt, 'data-gew')}</div>`
        + `<div class="rf-q">${esc(T.rollen.naechstes)}</div>` + feld('rf_naechste', t.naechste, 'Beim nächsten Mal übernehme ich …', 1);
    }
    let rr = '';
    if (!r.kurz) {
      rr += `<h3>Erklärung ergänzen</h3><div class="rf-hinweis">${esc(T.partner)}</div>`
        + (voll(i.verstehen) ? `<div class="rf-q"><small>Meine Erklärung:</small>${esc(i.verstehen)}</div>` : '')
        + feld('rf_ergaenzung', t.ergaenzung, 'Ergänzung oder Korrektur: …', 2)
        + (kf.team ? `<h3>Frage zu dieser Karte</h3><div class="rf-q">${esc(kf.team)}</div>` + verlauf() + feld('rf_karteT', t.karte, '', 2) : '');
    }
    rr += `<h3>Unsere Vereinbarung</h3><div class="rf-q">${esc(T.vereinbarung)}<small>Sie erscheint in der nächsten Karte wieder.</small></div>` + feld('rf_vereinb', t.vereinbarung, 'Wir achten darauf, dass …', 2)
      + `<div class="rf-hinweis">${esc(Q.regel)}</div>`;
    return `<div class="rf-col">${l}</div><div class="rf-col">${rr}</div>`;
  }
  function render(fokus) {
    const s = status(LS(), n), r = s.r, body = $('rfBody'), st = body.querySelector('.rf-col') ? [...body.querySelectorAll('.rf-col')].map(c => c.scrollTop) : null;
    body.innerHTML = seite ? seiteTeam(r) : seiteAllein(r);
    if (st && fokus !== 'neu') body.querySelectorAll('.rf-col').forEach((c, k) => { c.scrollTop = st[k] || 0; });
    const allein = fehlt(Object.assign({}, r, { team: Object.assign({}, r.team, { vereinbarung: 'xxx', partner: 'xxx', partnerWert: 1, rollen: { 0: 'ich' } }) }), n).length === 0;
    $('rfTabs').querySelectorAll('button').forEach(b => { b.classList.toggle('on', +b.dataset.s === seite); b.classList.toggle('ok', +b.dataset.s ? s.fertig : allein); });
    $('rfFt').innerHTML = seite
      ? `<button type="button" class="go zurueck" data-s="0">‹ Allein</button><div class="err" id="rfErr"></div><button type="button" class="go" id="rfGo">Reflexion fertig ✓</button>`
      : `<div class="info">${s.fertig ? 'Fertig ✓ – du kannst noch etwas ändern.' : 'Fülle diesen Teil allein aus. Dann sprecht ihr im Team.'}</div><button type="button" class="go" data-s="1">Weiter: Im Team ›</button>`;
  }
  ov.addEventListener('click', ev => {
    const r = daten(LS(), n), i = r.individuum, t = r.team; let b;
    if (ev.target.closest('#rfX')) { close(); return; }
    if (b = ev.target.closest('[data-s]')) { seite = +b.dataset.s; render('neu'); return; }
    if (b = ev.target.closest('[data-bet]')) { const v = +b.dataset.bet; if (i.beteiligung !== v) { i.beteiligung = v; i.folge = []; } save(); render(); return; }
    if (b = ev.target.closest('[data-pw]')) { t.partnerWert = +b.dataset.pw; save(); render(); return; }
    if (b = ev.target.closest('[data-str]')) { const k = +b.dataset.str, j = i.strategie.indexOf(k); if (j < 0) i.strategie.push(k); else i.strategie.splice(j, 1); save(); render(); return; }
    if (b = ev.target.closest('[data-wieder]')) { i.wieder = i.wieder === b.dataset.wieder ? '' : b.dataset.wieder; save(); render(); return; }
    if (b = ev.target.closest('[data-vh]')) { const v = i.vorhersage || (i.vorhersage = { sek: null, vorTest: false }); v.sek = Math.max(0, Math.min(EX.vorhersage.max, (v.sek == null ? 0 : v.sek) + +b.dataset.vh)); v.am = v.am || new Date().toISOString(); save(); render(); return; }
    if (b = ev.target.closest('[data-bo]')) { i.beobachtet = Math.max(0, Math.min(EX.vorhersage.max, (i.beobachtet == null ? 0 : i.beobachtet) + +b.dataset.bo)); save(); render(); return; }
    if (b = ev.target.closest('[data-lsg]')) { lsgTab = +b.dataset.lsg; teil = 'schleife'; render(); return; }
    if (b = ev.target.closest('[data-rm]')) { const [t, j] = b.dataset.rm.split(':'), l = i.loesungen[lsgTab]; l[t].splice(+j, 1); save(); render(); return; }
    if (b = ev.target.closest('[data-teil]')) { teil = b.dataset.teil; render(); return; }
    if (b = ev.target.closest('[data-blk]')) { const L = i.loesungen || (i.loesungen = [{}, {}]), l = L[lsgTab] || (L[lsgTab] = {}); (l[teil] = l[teil] || []).push(+b.dataset.blk); if (l[teil].length > 12) l[teil].shift(); save(); render(); return; }
    if (b = ev.target.closest('[data-mal]')) { const l = (i.loesungen || (i.loesungen = [{}, {}]))[lsgTab]; l.mal = Math.max(2, Math.min(20, (l.mal || 2) + +b.dataset.mal)); save(); render(); return; }
    if (b = ev.target.closest('[data-fa]')) { const fa = i.fehlerarten || (i.fehlerarten = []), k = +b.dataset.fa, j = fa.indexOf(k); if (j < 0) fa.push(k); else fa.splice(j, 1); save(); render(); return; }
    if (b = ev.target.closest('[data-gew]')) { t.gewechselt = t.gewechselt === b.dataset.gew ? '' : b.dataset.gew; save(); render(); return; }
    for (let k = 0; k < 4; k++) if (b = ev.target.closest('[data-rolle' + k + ']')) { const v = b.getAttribute('data-rolle' + k); if (t.rollen[k] === v) delete t.rollen[k]; else t.rollen[k] = v; save(); render(); return; }
    if (ev.target.closest('#rfGo')) {
      const f = fehlt(r, n), e = $('rfErr');
      if (f.length) { e.textContent = 'Trag noch ein: ' + f.join(', ') + '.'; return; }
      r.fertig = true; r.fertigAm = r.fertigAm || new Date().toISOString(); save(); close(); return;
    }
  });
  ov.addEventListener('input', ev => {
    const r = daten(LS(), n), i = r.individuum, t = r.team, el = ev.target, id = el.id, v = el.value;
    const m = /^rf_folge(\d)$/.exec(id);
    if (m) i.folge[+m[1]] = v;
    else if (id === 'rf_verstehen') i.verstehen = v; else if (id === 'rf_unklar') i.unklar = v; else if (id === 'rf_karteI') i.karte = v;
    else if (id === 'rf_partner') { t.partner = v; LS().partner = v.trim(); }
    else if (id === 'rf_abw') t.abweichung = v; else if (id === 'rf_naechste') t.naechste = v;
    else if (id === 'rf_ergaenzung') t.ergaenzung = v; else if (id === 'rf_karteT') t.karte = v; else if (id === 'rf_vereinb') t.vereinbarung = v;
    else return;
    save(); const e = $('rfErr'); if (e) e.textContent = '';
  });
  ov._close = () => { try { opts.close && opts.close(); } catch (e) {} };
  /* Zeitbedarf (M18): offene Zeit aufsummieren, je Öffnen höchstens 30 Minuten */
  const t0 = Date.now();
  ov._zeit = () => { const r = daten(LS(), n); r.dauer = (r.dauer || 0) + Math.min(1800, Math.round((Date.now() - t0) / 1000)); save(); };
  render('neu');
}
function close(still) { const o = $('rfOv'); if (!o) return; const f = o._close; try { o._zeit && o._zeit(); } catch (e) {} o.remove(); ov = null; if (!still && f) f(); }
document.addEventListener('keydown', e => { if (e.key === 'Escape' && $('rfOv')) close(); });

/* ---------- Einbindung in den Map-Karten 4–12 ----------
   Die Karte ruft nach »const THIS« auf:
     const rf = RF.karte({ n: THIS, ls: () => LS, save, rerender });
   und hängt rf.aw() an awRender, rf.check(ok) an awCheck, rf.lp() an lpRender und rf.test() an renderChecks. */
function karte(o) {
  css(); const n = o.n, oo = Object.assign({ assets: '../assets/srl/' }, o);
  const oeffnen = seite => open({ ls: o.ls, n, save: o.save, assets: oo.assets, close: o.rerender, seite });
  /* Kurzfassung: dann ohne Vorhersage (nach »fertig« gilt der gespeicherte Umfang) */
  const r0kurz = () => { const r = daten(o.ls(), n); return r.fertig ? !!r.kurz : kurzModus(); };
  /* Karte 7: kleine Abfrage der Vorhersage im Testschritt */
  function vorhersageDialog() {
    const E = SRLD.EXTRA.vorhersage, i = daten(o.ls(), n).individuum, LSo = o.ls();
    const tests = ((LSo.cards && LSo.cards[n] && LSo.cards[n].data && LSo.cards[n].data.checks) || []).some(Boolean);
    let sek = i.vorhersage && i.vorhersage.sek != null ? i.vorhersage.sek : 0;
    const d = document.createElement('div'); d.className = 'rf-ov'; d.id = 'rfVh';
    const zeichne = () => { d.innerHTML = `<div class="rf-mini" role="dialog" aria-label="Vorhersage">
      <div class="rf-hdr"><img src="${oo.assets}reagieren.svg" alt=""><div class="t"><b>Vorhersage</b><small>Karte ${n} – jede Person für sich</small></div><button type="button" class="rf-x" data-vx>Abbrechen</button></div>
      <div class="in"><div class="rf-q">${esc(E.frage)}<small>Rechne mit den Haltepunkten auf der Map. Schreibt eure Vorhersagen getrennt auf, bevor ihr testet.</small></div>
      <span class="rf-step"><button type="button" data-d="-1" aria-label="weniger">−</button><output>${sek} s</output><button type="button" data-d="1" aria-label="mehr">+</button></span>
      ${tests ? '<div class="rf-hinweis">Ihr habt schon getestet. Die Vorhersage gilt dann als nachträglich.</div>' : ''}</div>
      <div class="rf-ft"><div class="info">Nach dem Test vergleichst du sie in der Reflexion.</div><button type="button" class="go" data-ok>Festhalten ✓</button></div></div>`; };
    zeichne(); ($('stage') || document.body).appendChild(d);
    d.addEventListener('click', ev => { let b;
      if (ev.target.closest('[data-vx]')) { d.remove(); return; }
      if (b = ev.target.closest('[data-d]')) { sek = Math.max(0, Math.min(E.max, sek + +b.dataset.d)); zeichne(); return; }
      if (ev.target.closest('[data-ok]')) {
        const alt = i.vorhersage || {};
        i.vorhersage = { sek, vorTest: !tests || (!!alt.vorTest && alt.sek === sek), am: new Date().toISOString() };
        try { o.save && o.save(); } catch (e) {} d.remove(); const x = $('extra'); if (x) { const v = x.querySelector('.rfvh'); if (v) v.remove(); } this_test(); }
    });
  }
  let this_test = () => {};
  const api = {
    /* Zeile »Reflexion« im Schritt »Auswerten«, über der Fehlermeldung */
    aw() {
      const vor = $('aw_err'); if (!vor) return;
      let r = $('aw_rf');
      if (!r) { r = document.createElement('div'); r.id = 'aw_rf'; r.className = 'rf-row'; const box = $('aw_pflicht'); if (box) box.appendChild(r); else vor.parentNode.insertBefore(r, vor);
        r.addEventListener('click', ev => { if (ev.target.closest('.rf-open')) oeffnen(0); }); }
      const s = status(o.ls(), n);
      r.classList.toggle('ok', s.fertig);
      r.innerHTML = `<img src="${oo.assets}reagieren.svg" alt=""><span class="tx"><b>Reflexion:</b> ${s.fertig ? 'fertig ✓' : 'erst allein, dann im Team'}</span><button type="button" class="rf-open">${s.fertig ? 'Ansehen' : 'Reflektieren'} ›</button>`;
    },
    /* Pflicht vor »Auswertung fertig« nur mit VOR_AUSWERTUNG */
    check(ok) {
      const s = status(o.ls(), n); if (s.fertig || !VOR_AUSWERTUNG) return ok;
      const e = $('aw_err'), t = 'Mach noch die Reflexion fertig.';
      if (e) { e.textContent = ok ? t : e.textContent.replace(/\.$/, '') + '. ' + t; e.classList.add('on'); }
      return false;
    },
    /* Vereinbarung aus der letzten Karte in »Mein Lernprozess«: im selben Kasten wie der Vorsatz,
       damit die Mitte nicht höher wird */
    lp() {
      const el = $('lp_vors'); if (!el) return;
      const v = vereinbarungAlt(o.ls(), n); if (!v) return;
      const sp = el.querySelector('span'), t = `<b>Unsere Vereinbarung:</b> ${esc(v.t)}`;
      if (sp && !el.hidden) {             /* je eine Zeile für Vorsatz und Vereinbarung */
        const zeile = h => `<span style="display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${h}</span>`;
        sp.style.display = 'block'; sp.style.webkitLineClamp = 'unset';
        sp.innerHTML = zeile(sp.innerHTML) + zeile(t); el.title = sp.textContent;
      }
      else { el.innerHTML = `<img src="${oo.assets}reagieren.svg" alt=""><span>${t}</span>`; el.title = v.t; }
      el.hidden = false;
    },
    /* Hinweis »Rollen wechseln« im Testschritt; Karte 7 zusätzlich die Vorhersage vor dem Test (M17) */
    test() {
      const x = $('extra'); if (!x) return;
      const go = x.querySelector('.awgo');
      if (extra(n) === 'vorhersage' && !r0kurz()) {
        let v = x.querySelector('.rfvh');
        if (!v) { v = document.createElement('div'); v.className = 'rfvh'; x.insertBefore(v, x.firstChild);   /* erst vorhersagen, dann abhaken */
          v.addEventListener('click', ev => { if (ev.target.closest('button')) vorhersageDialog(); }); }
        const vh = daten(o.ls(), n).individuum.vorhersage;
        v.innerHTML = vh && vh.sek != null ? `<span>⏱ Vorhersage: ${vh.sek} s ✓</span><button type="button">ändern</button>`
          : `<span>⏱ Wartezeit?</span><button type="button">Erst vorhersagen ›</button>`;
        v.title = SRLD.EXTRA.vorhersage.frage;
      }
      if (x.querySelector('.rfhint')) return;
      const h = document.createElement('div');
      h.className = 'rfhint'; h.textContent = '↻ Nach jedem Test Rollen tauschen!'; h.title = R().regel;
      if (go) x.insertBefore(h, go); else x.appendChild(h);
    }
  };
  this_test = () => api.test();
  return api;
}

root.RF = { karte, open, status, fehlt, daten, vereinbarungAlt, kurzModus, PFLICHT };
})(window);
