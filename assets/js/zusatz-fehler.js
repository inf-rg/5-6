/* =====================================================================
   ZF – Zusatz »Mehr Fehler« für Karte 11 Fehlersuche (Programmier-Roadmap M17)
   ---------------------------------------------------------------------
   Karte 11 prüft auf der Map nur Zahlen und Drehrichtung (Abschnitt B).
   Als Wiederholung vor dem Abschluss kommen hier Fehler aus den Abschnitten
   C (Schleife) und D (Bedingung, Sensoren) dazu – ohne Evo, Block für Block
   am Bildschirm: Zeile mit dem Fehler antippen (oder »Es fehlt ein Block«),
   Fehlerart wählen, prüfen.
   Die Programme sind ähnlich wie in den Karten 8–10, aber keine Lösungen der Maps.
   Blocktexte wie im Editor (Stufe 2–3, siehe SRLD.BEGRIFFE[].bloecke).
   Daten im Lernstand: srl.cards[11].zusatz = { k: { zeile, art, ok, am } }
     zeile: Index der Zeile oder -1 für »Es fehlt ein Block«, art: Index in SRLD.EXTRA.fehlerarten
   Klassisches Skript (kein Modul), braucht srl-daten.js und reflexion.js (für das Aussehen).
   ===================================================================== */
(function (root) {
'use strict';
const $ = id => document.getElementById(id);
const esc = t => String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const FEHLT = -1;
/* p: Programmzeilen [Einrückung, Text]; zeilen: richtige Antworten; art: richtige Fehlerart (Index in SRLD.EXTRA.fehlerarten) */
const AUFGABEN = [
  { titel: 'Treppe mit Schleife', wie: 'wie in Karte 8',
    ziel: 'Evo fährt die Treppe hoch und leuchtet dabei blau. Erst oben leuchtet er grün und jubelt.',
    p: [[0, 'set top light color blue'], [0, 'repeat 3 times'], [1, 'move forward 3 steps'], [1, 'rotate right'], [1, 'move forward 3 steps'],
        [1, 'rotate left'], [1, 'set top light color green'], [1, 'play happy']],
    zeilen: [6, 7], art: 3,
    erkl: 'Grün und der Jubel stehen in der Schleife. Dann leuchtet Evo schon nach der ersten Stufe grün. Die beiden Blöcke gehören nach die Schleife.' },
  { titel: 'Gehege mit Bedingung', wie: 'wie in Karte 9',
    ziel: 'Evo fährt immer weiter. Sieht er Rot, fährt er ein Stück zurück und dreht sich.',
    p: [[0, 'repeat forever'], [1, 'move forward 1 step'], [0, 'if surface color is red do'], [1, 'move backward 2 steps'], [1, 'rotate right']],
    zeilen: [2], art: 3,
    erkl: 'Die Bedingung steht nach der Schleife. Weil die Schleife nie endet, prüft Evo die Farbe nie. Die Bedingung gehört in die Schleife.' },
  { titel: 'Parcours mit Ausstieg', wie: 'wie in Karte 10',
    ziel: 'Evo weicht der Hand aus. In der schwarzen Garage hört er auf und sagt »black«.',
    p: [[0, 'repeat forever'], [1, 'if object in front do'], [2, 'rotate right'], [1, 'move forward 1 step'], [0, 'say color black']],
    zeilen: [FEHLT], art: 4,
    erkl: 'Es fehlt der Ausstieg: In die Schleife gehört »if surface color is black do« mit »break out of loop«. Sonst endet die Wiederholung nie und Evo sagt nichts.' }
];
const CSS = `
.zf-body{display:grid;grid-template-columns:1fr 1fr;min-height:0;overflow:hidden}
.zf-prog{margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:4px}
.zf-prog button{width:100%;text-align:left;border:2px solid #c9d5e2;border-radius:8px;background:#fff;padding:5px 8px;font:700 14px/1.2 Menlo,Consolas,monospace;color:#12355b;cursor:pointer}
.zf-prog button.on{border-color:#f58220;background:#fff3e0}
.zf-prog button.ok{border-color:#2f9e55;background:#e3f5e9}
.zf-fehlt{margin-top:4px;border:2px dashed #12355b;border-radius:8px;background:#fff;padding:5px 8px;font:800 13.5px Nunito,sans-serif;color:#12355b;cursor:pointer}
.zf-fehlt.on{border-color:#f58220;background:#fff3e0}
.zf-ziel{font:700 13.5px/1.3 Nunito,sans-serif;color:#33465c;background:#eef3f8;border-radius:8px;padding:5px 8px}
.zf-erg{font:800 13.5px/1.3 Nunito,sans-serif;border-radius:8px;padding:6px 8px}
.zf-erg.ok{background:#e3f5e9;color:#1d6b38}.zf-erg.nein{background:#fff3e0;color:#8a4a0b}
#extra .zfrow{display:flex;gap:6px;align-items:center;margin-top:6px;white-space:nowrap;font:800 13px/1.2 Nunito,sans-serif;color:#12355b;background:#f2ecfa;border-radius:9px;padding:3px 4px 3px 8px}
#extra .zfrow span{flex:1;overflow:hidden;text-overflow:ellipsis}
#extra .zfrow button{flex:none;height:26px;border:2px solid #8e44ad;border-radius:10px;background:#fff;color:#5b2a75;font:800 13px Nunito,sans-serif;padding:0 9px;cursor:pointer}
`;
function css() { if ($('zfCss')) return; const s = document.createElement('style'); s.id = 'zfCss'; s.textContent = CSS; document.head.appendChild(s); }
function daten(LS, n) {
  LS.srl = LS.srl || { cards: {} }; LS.srl.cards = LS.srl.cards || {};
  const c = LS.srl.cards[n] || (LS.srl.cards[n] = {});
  return c.zusatz || (c.zusatz = {});
}
const geloest = (LS, n) => AUFGABEN.filter((a, k) => (daten(LS, n)[k] || {}).ok).length;

function open(o) {
  css(); const n = o.n, A = SRLD.EXTRA.fehlerarten;
  let k = 0, wahl = { zeile: null, art: null }, gezeigt = false;
  const d = document.createElement('div'); d.className = 'rf-ov'; d.id = 'zfOv';
  const laden = () => { const z = daten(o.ls(), n)[k]; wahl = z ? { zeile: z.zeile, art: z.art } : { zeile: null, art: null }; gezeigt = !!z; };
  function zeichne() {
    const a = AUFGABEN[k], z = daten(o.ls(), n)[k], ok = gezeigt && z && z.ok;
    const zeilen = a.p.map(([e, t], j) => `<li><button type="button" data-z="${j}" class="${wahl.zeile === j ? (ok ? 'ok' : 'on') : ''}" style="padding-left:${8 + e * 22}px">${esc(t)}</button></li>`).join('');
    d.innerHTML = `<div class="rf-sheet" role="dialog" aria-label="Mehr Fehler">
      <div class="rf-hdr"><img src="${o.assets || '../assets/srl/'}ueberpruefen.svg" alt=""><div class="t"><b>Zusatz: Mehr Fehler</b><small>Schleife und Bedingung – Block für Block prüfen, ohne Evo</small></div>
        <div class="rf-tabs">${AUFGABEN.map((x, j) => `<button type="button" data-k="${j}" class="${j === k ? 'on' : ''}${(daten(o.ls(), n)[j] || {}).ok ? ' ok' : ''}">Fehler ${j + 1}</button>`).join('')}</div>
        <button type="button" class="rf-x" data-x>Schließen ×</button></div>
      <div class="zf-body">
        <div class="rf-col"><h3>${esc(a.titel)} <small style="font-weight:700;color:#5b6f86">(${esc(a.wie)})</small></h3>
          <div class="zf-ziel"><b>So soll es sein:</b> ${esc(a.ziel)}</div>
          <div class="rf-q">Tippe die Zeile an, in der der Fehler steckt.<small>Die Zahlen stimmen. Es geht um den Aufbau.</small></div>
          <ol class="zf-prog">${zeilen}</ol>
          <button type="button" class="zf-fehlt${wahl.zeile === FEHLT ? ' on' : ''}" data-z="${FEHLT}">Keine Zeile ist falsch – es fehlt ein Block</button></div>
        <div class="rf-col"><h3>Welche Fehlerart ist das?</h3><div class="rf-chips">${A.map((t, j) => `<button type="button" data-a="${j}" class="${wahl.art === j ? 'on' : ''}">${esc(t)}</button>`).join('')}</div>
          ${gezeigt && z ? `<div class="zf-erg ${z.ok ? 'ok' : 'nein'}">${z.ok ? 'Richtig! ' + esc(a.erkl) : 'Noch nicht. ' + (a.zeilen.includes(z.zeile) ? 'Die Stelle stimmt, aber die Fehlerart nicht.' : 'Schau noch einmal Block für Block: Was macht Evo bei jeder Zeile?')}</div>` : ''}
          <div class="rf-hinweis">Tipp: Lies das Programm laut vor und zeige mit dem Finger auf jeden Block. Was macht Evo jetzt?</div></div>
      </div>
      <div class="rf-ft"><div class="err" id="zfErr"></div><div class="info">${geloest(o.ls(), n)} von ${AUFGABEN.length} gelöst</div>
        ${k < AUFGABEN.length - 1 && ok ? `<button type="button" class="go zurueck" data-k="${k + 1}">Nächster Fehler ›</button>` : ''}<button type="button" class="go" data-pruef>Prüfen ✓</button></div></div>`;
  }
  laden(); zeichne(); ($('stage') || document.body).appendChild(d);
  d.addEventListener('click', ev => { let b;
    if (ev.target.closest('[data-x]')) { d.remove(); try { o.close && o.close(); } catch (e) {} return; }
    if (b = ev.target.closest('[data-k]')) { k = +b.dataset.k; laden(); zeichne(); return; }
    if (b = ev.target.closest('[data-z]')) { wahl.zeile = +b.dataset.z; gezeigt = false; zeichne(); return; }
    if (b = ev.target.closest('[data-a]')) { wahl.art = +b.dataset.a; gezeigt = false; zeichne(); return; }
    if (ev.target.closest('[data-pruef]')) {
      if (wahl.zeile === null || wahl.art === null) { $('zfErr').textContent = wahl.zeile === null ? 'Tippe zuerst die Zeile mit dem Fehler an.' : 'Wähle noch die Fehlerart.'; return; }
      const a = AUFGABEN[k], alt = daten(o.ls(), n)[k];
      daten(o.ls(), n)[k] = { zeile: wahl.zeile, art: wahl.art, ok: a.zeilen.includes(wahl.zeile) && a.art === wahl.art, versuche: ((alt && alt.versuche) || 0) + 1, am: new Date().toISOString() };
      gezeigt = true; try { o.save && o.save(); } catch (e) {} zeichne();
    }
  });
}

/* Einbindung in Karte 11: const zf = ZF.karte({ n: THIS, ls: () => LS, save }); zf.test() an renderChecks hängen */
function karte(o) {
  css();
  return {
    test() {
      const x = $('extra'); if (!x) return;
      let r = x.querySelector('.zfrow');
      if (!r) { r = document.createElement('div'); r.className = 'zfrow'; const go = x.querySelector('.awhint') || x.querySelector('.awgo');
        if (go) x.insertBefore(r, go); else x.appendChild(r);
        r.addEventListener('click', ev => { if (ev.target.closest('button')) open(Object.assign({}, o, { close: () => { const q = x.querySelector('.zfrow'); if (q) q.remove(); this.test(); } })); }); }
      const g = geloest(o.ls(), o.n);
      r.innerHTML = `<span title="Fehler mit Schleife und Bedingung">Zusatz: Mehr Fehler${g ? ' ' + g + '/' + AUFGABEN.length + (g === AUFGABEN.length ? ' ✓' : '') : ''}</span><button type="button">${g ? 'Weiter' : 'Los'} ›</button>`;
    }
  };
}
root.ZF = { AUFGABEN, open, karte, geloest, daten };
})(window);
