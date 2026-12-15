/* =====================================================================
   CM – Meine Concept Map (Programmier-Roadmap M9/M10)
   ---------------------------------------------------------------------
   Die Lernenden bauen ihr eigenes Begriffsnetz: In »Mein Lernprozess«
   markieren sie, welche Begriffe sie für die Map brauchen (Vorwissen),
   in »Auswerten« bauen sie die neuen Begriffe der Karte ein und
   verbinden sie mit bekannten. Die Begriffe stehen in srl-daten.js.
   Daten im Lernstand:
     srl.conceptmap = { knoten: { id: {x, y} }, kanten: [{von, nach, wort}], am }
     srl.cards[n].conceptmap = { brauche: [id, …] }
   Aus der ZIB-Arbeitskopie (Vorwissen.html, Praxistipp »Vorwissen mit Concept-Maps aktivieren«) übernommen (M19):
     srl.conceptmap.eigene = { id: { wort, frage: true|false, karte, am } }   – eigene Begriffe und offene Fragen
     (ids beginnen mit »e_«; sie liegen wie die festen Begriffe unter knoten und können verbunden werden)
     Vorwissen-Dialog mit drei Schritten (Sammeln · Verbinden · Offene Fragen), »Als Bild speichern« (PNG) in jedem Modus.
   Klassisches Skript (kein Modul), braucht srl-daten.js.
   In den Map-Karten 4–12 hängt es sich selbst ein (siehe unten).
   ===================================================================== */
(function (root) {
'use strict';
const W = 720, H = 540, MITTE = 'programm';
/* Zeichenfläche (Welt) größer als der Startausschnitt: rundherum je eine halbe Breite/Höhe Platz, erreichbar über den Zoom */
const WX0 = -W / 2, WY0 = -H / 2, WW = 2 * W, WH = 2 * H;
const ZOOM_MIN_B = W * 0.4, ZOOM_MAX_B = WW;      /* kleinster und größter Ausschnitt (Breite) */
let EIG = {};                                   /* eigene Begriffe und offene Fragen des geladenen Lernstands */
const eigen = id => /^e_/.test(id) ? EIG[id] || null : null;
const $ = id => document.getElementById(id);
const esc = t => String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

/* ---------- Daten ---------- */
function daten(LS) {
  LS.srl = LS.srl || { cards: {} }; LS.srl.cards = LS.srl.cards || {};
  const c = LS.srl.conceptmap || (LS.srl.conceptmap = { knoten: {}, kanten: [] });
  c.knoten = c.knoten || {}; c.kanten = c.kanten || []; c.eigene = c.eigene || {}; EIG = c.eigene;
  if (!c.knoten[MITTE]) c.knoten[MITTE] = { x: W / 2, y: H / 2 };
  return c;
}
function kartenDaten(LS, n) {
  daten(LS);
  const c = LS.srl.cards[n] || (LS.srl.cards[n] = {});
  const m = c.conceptmap || (c.conceptmap = { brauche: [] });
  m.brauche = m.brauche || []; return m;
}
const begriffe = bis => SRLD.BEGRIFFE.filter(b => b.karte <= bis || b.id === MITTE);
const neueBegriffe = n => ((SRLD.pfad(n) || {}).begriffe || []).filter(id => id !== MITTE);
const wort = id => { const e = eigen(id); return e ? e.wort : (SRLD.begriff(id) || { wort: id }).wort; };
/* Stand einer Karte: welche neuen Begriffe sind noch nicht eingebaut (platziert und verbunden)? */
function status(LS, n) {
  const c = (LS.srl && LS.srl.conceptmap) || { knoten: {}, kanten: [] };
  const neu = neueBegriffe(n);
  const fehlend = neu.filter(id => !(c.knoten || {})[id] || !(c.kanten || []).some(k => k.von === id || k.nach === id));
  return { neu, fehlend, fertig: !fehlend.length };
}

/* ---------- Zeichnen ---------- */
const kat = id => eigen(id) ? (eigen(id).frage ? 'offene Frage' : 'eigener Begriff') : (SRLD.begriff(id) || {}).kat || '';
/* Blockname unter dem Begriff (M15/M18): erster Block des Begriffs, gekürzt; sonst die Kategorie im Editor */
const blockKurz = id => { const bl = SRLD.bloecke && !eigen(id) ? SRLD.bloecke(id) : []; if (!bl.length) return '';
  return bl[0].text.split(/ …| \+ | to next/)[0].replace(/:$/, '').trim(); };
const unter = id => blockKurz(id) || kat(id);
/* ausführlich für die Infozeile: alle Blöcke mit Stufe */
const blockInfo = id => { const bl = SRLD.bloecke && !eigen(id) ? SRLD.bloecke(id) : [], k = kat(id);
  return bl.length ? 'Im Editor' + (k ? ' (' + k + ')' : '') + ': ' + bl.map(x => '»' + x.text + '«' + (x.stufe ? ' ab Stufe ' + x.stufe : '')).join(', ') : ''; };
/* Kasten in der Ablage, wenn ein Begriff ausgewählt ist */
const blockKasten = id => { const bl = SRLD.bloecke && !eigen(id) ? SRLD.bloecke(id) : [], k = kat(id); if (!bl.length) return '';
  return `<div class="blockinfo"><b>${esc(wort(id))} im Editor</b>${k ? `<small>Kategorie ${esc(k)}</small>` : ''}`
    + bl.map(x => `<code>${esc(x.text)}</code>${x.stufe ? `<small>ab Stufe ${x.stufe}</small>` : ''}`).join('') + '</div>'; };
/* Farbe des Asts (SRLD.ASTE); ohne Ast dunkelblau */
const EIGEN_FARBE = '#6b4fa0', FRAGE_FARBE = '#6b7480';
const astFarbe = id => { const e = eigen(id); if (e) return e.frage ? FRAGE_FARBE : EIGEN_FARBE; return ((SRLD.ast && SRLD.ast(id)) || {}).farbe || '#12355b'; };
const NEU_FILL = '#fff3b0', NEU_STROKE = '#c99a00';      /* neue Begriffe gelb hervorgehoben (Konzept) */
const TIPP = '#e0a800';                                   /* vorgeschlagene Vorwissen-Knoten */
const bw = id => Math.max(84, Math.round(Math.max(...zeilen(id).map(z => z.length)) * 9.6) + 28, Math.round(unter(id).length * 6.6) + 22);
const bh = id => (unter(id) ? 48 : 36) + (zeilen(id).length - 1) * 20;
const kurz = (t, m) => t.length > m ? t.slice(0, m - 1) + '…' : t;
/* Zeilen eines Knotens: feste Begriffe einzeilig, eigene Begriffe und Fragen bis zu zwei Zeilen à 22 Zeichen */
function zeilen(id) {
  const e = eigen(id), t = (e && e.frage ? '? ' : '') + wort(id);
  if (!e || t.length <= 22) return [t];
  const w = t.split(' '); let a = '';
  while (w.length && (a + ' ' + w[0]).trim().length <= 22) a = (a + ' ' + w.shift()).trim();
  if (!a) a = w.shift().slice(0, 21) + '-';
  return [a, kurz(w.join(' '), 22)].filter(Boolean);
}
function randpunkt(a, b) {           /* Punkt auf dem Rand von Knoten b auf der Linie a → b */
  const dx = b.x - a.x, dy = b.y - a.y, hw = b.w / 2 + 3, hh = b.h / 2 + 3;
  if (!dx && !dy) return { x: b.x, y: b.y };
  const s = Math.min(dx ? hw / Math.abs(dx) : 1e9, dy ? hh / Math.abs(dy) : 1e9);
  return { x: b.x - dx * s, y: b.y - dy * s };
}
/* o: { bis, markiert:[ids], neu:[ids], sel, selKante, nurSvg, view:{x,y,w,h} (Zoom-Ausschnitt), fit } */
function svg(LS, o) {
  const c = daten(LS), bis = o.bis || 12;
  const ok = new Set(begriffe(bis).map(b => b.id).concat(Object.keys(c.eigene || {})));
  const K = {};
  Object.keys(c.knoten).filter(id => ok.has(id)).forEach(id => { K[id] = { x: c.knoten[id].x, y: c.knoten[id].y, w: bw(id), h: bh(id) }; });
  let vb = o.view ? `${o.view.x.toFixed(1)} ${o.view.y.toFixed(1)} ${o.view.w.toFixed(1)} ${o.view.h.toFixed(1)}` : `0 0 ${W} ${H}`;
  if (o.fit && Object.keys(K).length) {    /* Druck: Ausschnitt auf die Begriffe zuschneiden */
    const v = Object.values(K), x0 = Math.min(...v.map(k => k.x - k.w / 2)) - 16, x1 = Math.max(...v.map(k => k.x + k.w / 2)) + 16;
    const y0 = Math.min(...v.map(k => k.y - k.h / 2)) - 16, y1 = Math.max(...v.map(k => k.y + k.h / 2)) + 16;
    vb = `${x0.toFixed(0)} ${y0.toFixed(0)} ${(x1 - x0).toFixed(0)} ${(y1 - y0).toFixed(0)}`;
  }
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" class="cm-svg" role="img" aria-label="Meine Concept Map">`
    + '<defs><marker id="cmPfeil" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#12355b"/></marker>'
    + '<marker id="cmPfeilSel" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#f58220"/></marker></defs>';
  c.kanten.forEach((k, i) => {
    const a = K[k.von], b = K[k.nach]; if (!a || !b) return;
    const p = randpunkt(b, a), q = randpunkt(a, b), mx = (p.x + q.x) / 2, my = (p.y + q.y) / 2, sel = o.selKante === i;
    const col = sel ? '#f58220' : '#12355b';
    s += `<g class="cm-kante" data-e="${i}"><line x1="${p.x.toFixed(1)}" y1="${p.y.toFixed(1)}" x2="${q.x.toFixed(1)}" y2="${q.y.toFixed(1)}" stroke="transparent" stroke-width="18"/>`
      + `<line x1="${p.x.toFixed(1)}" y1="${p.y.toFixed(1)}" x2="${q.x.toFixed(1)}" y2="${q.y.toFixed(1)}" stroke="${col}" stroke-width="${sel ? 3 : 2}" marker-end="url(#${sel ? 'cmPfeilSel' : 'cmPfeil'})"/>`
      + `<text x="${mx.toFixed(1)}" y="${(my + 4).toFixed(1)}" text-anchor="middle" font-family="Nunito,sans-serif" font-size="13" font-weight="800" fill="${col}" stroke="#fff" stroke-width="5" paint-order="stroke">${esc(k.wort)}</text></g>`;
  });
  Object.keys(K).forEach(id => {
    const k = K[id], mitte = id === MITTE, mark = (o.markiert || []).includes(id), neu = (o.neu || []).includes(id), sel = o.sel === id;
    const tipp = !mark && (o.tipp || []).includes(id);
    const fr = (eigen(id) || {}).frage;
    const fill = mitte ? '#12355b' : mark ? '#ffe58a' : neu ? NEU_FILL : fr ? '#f1f3f6' : '#fff';
    const stroke = sel ? '#f58220' : neu ? NEU_STROKE : tipp ? TIPP : astFarbe(id);
    s += `<g class="cm-knoten" data-id="${id}" transform="translate(${k.x.toFixed(1)} ${k.y.toFixed(1)})">`
      + `<rect x="${-k.w / 2}" y="${-k.h / 2}" width="${k.w}" height="${k.h}" rx="12" fill="${fill}" stroke="${stroke}" stroke-width="${sel ? 4 : neu || tipp ? 3 : 2.5}"${(neu || tipp || fr) && !sel ? ' stroke-dasharray="6 4"' : ''}/>`
      + zeilen(id).map((z, i, a) => `<text y="${(unter(id) ? -2 : 6) - (a.length - 1) * 10 + i * 20}" text-anchor="middle" font-family="Nunito,sans-serif" font-size="17" font-weight="900" fill="${mitte ? '#fff' : '#12355b'}">${mark && !i ? '★ ' : ''}${esc(z)}</text>`).join('')
      + (unter(id) ? `<text y="${15 + (zeilen(id).length - 1) * 10}" text-anchor="middle" font-family="${blockKurz(id) ? 'Menlo,Consolas,monospace' : 'Nunito,sans-serif'}" font-size="11.5" font-weight="700" fill="#5b6f86">${esc(unter(id))}</text>` : '')
      + '</g>';
  });
  return s + '</svg>';
}

/* ---------- Aussehen ---------- */
const CSS = `
.cm-ov{position:absolute;left:0;right:0;top:58px;bottom:0;z-index:72;background:rgba(13,22,34,.6);display:grid;place-items:center;font-family:Nunito,sans-serif;color:#14233a}
.cm-sheet{position:relative;width:960px;height:686px;background:#fff;border-radius:8px;box-shadow:0 16px 40px rgba(0,0,0,.5);display:grid;grid-template-columns:200px 1fr;grid-template-rows:62px 1fr 58px;overflow:hidden}
.cm-hdr{grid-column:1/3;display:flex;align-items:center;gap:12px;padding:0 14px 0 10px;background:#12355b;color:#fff}
.cm-hdr img{width:46px;height:46px;background:#fff;border-radius:6px}
.cm-hdr .t{display:flex;flex-direction:column;line-height:1.15;min-width:0}
.cm-hdr b{font:900 21px Nunito,sans-serif}
.cm-hdr small{font:700 13.5px Nunito,sans-serif;color:#cfe3f3;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.cm-hdr .x{margin-left:auto;flex:none;height:40px;border:0;border-radius:11px;padding:0 18px;background:#f58220;color:#fff;font:900 16px Nunito,sans-serif;cursor:pointer;box-shadow:0 3px 0 #c45f0c}
.cm-ablage{background:#eef3f8;border-right:2px solid #12355b;padding:10px 10px;display:flex;flex-direction:column;gap:6px;overflow-x:hidden;overflow-y:auto;-webkit-overflow-scrolling:touch}
.cm-ablage h4{margin:0;font:900 15px Nunito,sans-serif;color:#12355b}
.cm-ablage p{margin:0;font:700 12.5px/1.3 Nunito,sans-serif;color:#5b6f86}
.cm-ablage .cm-chips{display:flex!important;flex-direction:row!important;flex-wrap:wrap;gap:5px}
.cm-ablage .cm-chips button{width:auto!important;margin:0;border:2px solid #12355b;background:#fff;border-radius:10px;padding:5px 9px;font:800 14px Nunito,sans-serif;color:#12355b;cursor:pointer}
.cm-ablage .cm-chips button.neu{border-color:#c99a00!important;border-style:dashed;background:#fff3b0}
.cm-ablage .cm-chips button.neu::after{content:" neu";font-size:11px;color:#8a6a00}
.cm-ablage .cm-chips button.tipp{border-color:#e0a800!important;border-style:dashed;background:#fffbe6}
.cm-ablage .cm-chips button.tipp::before{content:"☆ ";color:#b07d00}
.cm-ablage .cm-chips.woerter button.eigen{border-style:dashed}
.cm-ablage .leitfrage{background:#fff8d6;border-left:4px solid #ffc928;border-radius:8px;padding:5px 7px;font:800 12.5px/1.3 Nunito,sans-serif;color:#33465c}
.cm-ablage .leitfrage b{display:block;color:#12355b;font-size:11.5px;text-transform:uppercase;letter-spacing:.4px}
.cm-ablage .leitfrage small{display:block;margin-top:3px;font-weight:700;color:#7a5a00}
.cm-ablage .eigen-wort{display:flex;gap:4px;margin-top:4px}
.cm-ablage .eigen-wort input{flex:1;min-width:0;border:2px solid #c9d5e2;border-radius:9px;padding:4px 7px;font:700 13.5px Nunito,sans-serif;color:#14233a}
.cm-ablage .eigen-wort input:focus{outline:none;border-color:#f58220}
.cm-ablage .eigen-wort button{flex:none;border:0;border-radius:9px;background:#f58220;color:#fff;font:900 14px Nunito,sans-serif;padding:0 10px;cursor:pointer}
.cm-ablage .aeste{margin-top:auto;padding-top:6px;display:flex;flex-wrap:wrap;gap:3px 8px;font:700 11.5px Nunito,sans-serif;color:#5b6f86}
.cm-ablage .aeste i{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:3px;vertical-align:-1px}
.cm-ablage .cm-chips.woerter button{border-color:#f58220;color:#a4500b}
.cm-ablage .cm-chips.woerter button.weg{border-color:#a33;color:#a33}
.cm-ablage .leer{font:700 13px Nunito,sans-serif;color:#2f7a4b}
.cm-ablage .schritte{display:flex;flex-direction:column;gap:3px}
.cm-ablage .schritte>div{display:flex;gap:6px;align-items:flex-start;font:700 11.5px/1.25 Nunito,sans-serif;color:#5b6f86}
.cm-ablage .schritte i{flex:none;width:20px;height:20px;border-radius:50%;background:#fff;border:2px solid #12355b;display:grid;place-items:center;font:900 11px Nunito,sans-serif;font-style:normal;color:#12355b}
.cm-ablage .schritte b{display:block;font-size:12.5px;color:#12355b}
.cm-ablage .schritte .ok i{background:#2f9e55;border-color:#2f9e55;color:#fff}
.cm-ablage .eigen-knoepfe{display:flex;gap:5px}
.cm-ablage .eigen-knoepfe button{flex:1;border:2px solid #6b4fa0;border-radius:9px;background:#fff;color:#6b4fa0;font:800 13px Nunito,sans-serif;padding:4px 6px;cursor:pointer}
.cm-ablage .eigen-knoepfe button[data-eigenknoten=frage]{border-color:#6b7480;color:#4d5560;border-style:dashed}
.cm-ft .tool.bild{flex:none}
.cm-flaeche{position:relative;background:#fbfcfe;touch-action:none;overflow:hidden}
.cm-flaeche .cm-svg{width:100%;height:100%;display:block;touch-action:none;-webkit-user-select:none;user-select:none}
.cm-knoten,.cm-kante{cursor:pointer}
.cm-zoom{position:absolute;right:8px;top:8px;display:flex;flex-direction:column;gap:5px;z-index:2}
.cm-zoom button{width:40px;height:40px;border:2px solid #12355b;border-radius:10px;background:rgba(255,255,255,.92);color:#12355b;font:900 20px/1 Nunito,sans-serif;cursor:pointer;padding:0;display:grid;place-items:center}
.cm-zoom button.fit{font-size:11px;font-weight:900;line-height:1.05}
.cm-zoom .pz{font:800 11px Nunito,sans-serif;color:#5b6f86;text-align:center;background:rgba(255,255,255,.85);border-radius:6px}
.cm-ablage .blockinfo{border:2px solid #12355b;border-radius:10px;background:#eef3f8;padding:6px 8px;margin-bottom:8px;font:700 12.5px/1.3 Nunito,sans-serif;color:#33465c}
.cm-ablage .blockinfo b{display:block;color:#12355b;font-size:13.5px}
.cm-ablage .blockinfo small{display:block;font-size:11.5px;color:#5b6f86}
.cm-ablage .blockinfo code{display:block;margin-top:4px;font:700 12px/1.25 Menlo,Consolas,monospace;color:#12355b;background:#fff;border-radius:6px;padding:2px 5px;word-break:break-word}
.cm-ft{grid-column:1/3;display:flex;align-items:center;gap:8px;padding:0 12px;border-top:2px solid #12355b;background:#fff}
.cm-ft .tool{height:38px;border:2px solid #12355b;border-radius:10px;background:#fff;color:#12355b;font:800 14px Nunito,sans-serif;padding:0 12px;cursor:pointer}
.cm-ft .tool.on{background:#12355b;color:#fff}
.cm-ft .info{flex:1;min-width:0;display:flex;align-items:center;gap:6px;flex-wrap:nowrap;overflow:hidden;font:700 14px Nunito,sans-serif;color:#33465c}
.cm-ft .info button{height:34px;border:2px solid #f58220;border-radius:17px;background:#fff;color:#a4500b;font:800 13.5px Nunito,sans-serif;padding:0 10px;cursor:pointer;white-space:nowrap}
.cm-ft .info button.weg{border-color:#a33;color:#a33}
.cm-ft .stand{flex:none;font:800 13.5px Nunito,sans-serif;color:#2f7a4b}
.cm-ft .stand.offen{color:#a4500b}
/* Einbindung in »Mein Lernprozess« und »Auswerten« */
#lp .cycle,.cycle{opacity:1!important}
.cycle>span{opacity:.55}
.cycle .cm-open,.cm-row .cm-open{border:2px solid #12355b;border-radius:12px;background:#fff;cursor:pointer;font:800 12px/1.1 Nunito,sans-serif;color:#12355b;display:flex;flex-direction:column;align-items:center;gap:2px;padding:3px 4px;width:33%}
.cycle .cm-open img{width:34px;height:34px}
.cycle .cm-open em{font-style:normal;font-size:11px;color:#2f7a4b}
.cm-row{display:flex;align-items:center;gap:8px;border:2px solid #f58220;border-radius:12px;padding:4px 8px;background:#fff8f0;flex:none}
.cm-row.ok{border-color:#2f9e55;background:#eef8f1}
.cm-row img{width:34px;height:34px;flex:none}
.cm-row .tx{flex:1;font:700 13px/1.25 Nunito,sans-serif;color:#33465c}
.cm-row .tx b{color:#12355b}
.cm-row .cm-open{width:auto!important;flex:none;flex-direction:row!important;height:34px;padding:0 10px!important;font-size:13.5px!important}
`;
function css() { if ($('cmCss')) return; const s = document.createElement('style'); s.id = 'cmCss'; s.textContent = CSS; document.head.appendChild(s); }

/* ---------- Als Bild speichern (PNG, ohne Hervorhebungen) ---------- */
function bildSpeichern(LS, bis, n) {
  const t = svg(LS, { bis, fit: true }).replace('<svg ', '<svg width="1440" height="1080" ');
  const vb = /viewBox="([\d.\- ]+)"/.exec(t)[1].split(' ').map(Number), f = 2;
  const sv = t.replace(/width="1440" height="1080"/, `width="${Math.round(vb[2] * f)}" height="${Math.round(vb[3] * f)}"`);
  const img = new Image();
  img.onload = () => {
    const cv = document.createElement('canvas'); cv.width = Math.round(vb[2] * f); cv.height = Math.round(vb[3] * f);
    const g = cv.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height); g.drawImage(img, 0, 0);
    const a = document.createElement('a'); a.download = 'meine-concept-map' + (n ? '-karte-' + n : '') + '.png';
    try { a.href = cv.toDataURL('image/png'); document.body.appendChild(a); a.click(); a.remove(); } catch (e) {}
  };
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(sv);
}
/* ---------- Bearbeiten (Overlay) ---------- */
let ov = null;
/* opts: { ls: () => LS, n, modus: 'vorwissen'|'neu'|'ansehen', save(), close(), assets: '../assets/srl/' } */
function open(opts) {
  css(); close(true);
  const LS = () => opts.ls(), n = opts.n || 12, modus = opts.modus || 'ansehen';
  const bis = modus === 'vorwissen' ? n - 1 : n;
  const neu = modus === 'ansehen' ? [] : neueBegriffe(n);
  let tool = modus === 'vorwissen' ? 'markieren' : 'verbinden', sel = null, selKante = null, offen = null, drag = null;
  const pfad = SRLD.pfad(n) || {};
  /* Leitfrage der Karte (Konzept): Planen im Vorwissen-Dialog, Auswerten beim Einbauen */
  const leitfrage = modus === 'vorwissen' ? (pfad.leitfrage || {}).planen : modus === 'neu' ? (pfad.leitfrage || {}).auswerten : '';
  const tipps = modus === 'vorwissen' ? (pfad.vorwissen || []) : [];
  const titel = modus === 'vorwissen' ? `Welche Begriffe brauchst du für Karte ${n}?`
    : modus === 'neu' ? `Neu in Karte ${n}: ${neu.map(wort).join(', ')}` : 'So wächst deine Karte mit jeder Map.';
  const hilfe = modus === 'vorwissen' ? 'Tippe die Begriffe an, die du für diese Map brauchst. Sie bekommen einen Stern.'
    : 'Tippe einen Begriff an, dann einen zweiten: So verbindest du sie. Zum Verschieben ziehen.';
  ov = document.createElement('div'); ov.className = 'cm-ov'; ov.id = 'cmOv';
  ov.innerHTML = `<div class="cm-sheet" role="dialog" aria-label="Meine Concept Map">
    <div class="cm-hdr"><img src="${opts.assets || '../assets/srl/'}strategie.svg" alt=""><div class="t"><b>Meine Concept Map</b><small>${esc(titel)}${pfad.kann && modus === 'neu' ? ' · ' + esc(pfad.kann) : ''}</small></div><button type="button" class="x" id="cmX">Fertig ✓</button></div>
    <div class="cm-ablage" id="cmAblage"></div>
    <div class="cm-flaeche" id="cmFlaeche"></div>
    <div class="cm-ft">${modus === 'vorwissen' ? '<button type="button" class="tool" data-tool="markieren">★ Markieren</button>' : ''}<button type="button" class="tool" data-tool="verbinden">↔ Verbinden</button><div class="info" id="cmInfo"></div><span class="stand" id="cmStand"></span><button type="button" class="tool bild" data-png title="Die Karte als Bild (PNG) speichern">📷 Als Bild</button></div>
  </div>`;
  ($('stage') || document.body).appendChild(ov);
  const save = () => { const c = daten(LS()); c.am = new Date().toISOString(); try { opts.save && opts.save(); } catch (e) {} };
  const markiert = () => modus === 'vorwissen' ? kartenDaten(LS(), n).brauche : [];
  function freierPlatz(neuId) {      /* freier Platz im Raster, möglichst nah an »Programm« */
    const c = daten(LS()), m = c.knoten[MITTE], ids = Object.keys(c.knoten), slots = [];
    for (let x = WX0 + 90; x <= WX0 + WW - 90; x += 135) for (let y = WY0 + 40; y <= WY0 + WH - 40; y += 66) slots.push({ x, y });
    const stoesst = (p, id) => Math.abs(c.knoten[id].x - p.x) < (bw(id) + bw(neuId)) / 2 + 14 && Math.abs(c.knoten[id].y - p.y) < (bh(id) + bh(neuId)) / 2 + 12;
    /* Startplatz nach Ast: Bewegung oben links, Ausgabe oben rechts, Steuerung unten rechts, Fehler finden unten links */
    const ANKER = { bewegung: [-1, -1], ausgabe: [1, -1], steuerung: [1, 1], fehler: [-1, 1] };
    const ak = ANKER[(SRLD.begriff(neuId) || {}).ast];
    const z = ak ? { x: m.x + ak[0] * 170, y: m.y + ak[1] * 130 } : m;
    slots.sort((p, q) => Math.hypot(p.x - z.x, (p.y - z.y) * 1.6) - Math.hypot(q.x - z.x, (q.y - z.y) * 1.6));
    return slots.find(p => !ids.some(id => stoesst(p, id))) || slots.reduce((best, p) => { const n = ids.filter(id => stoesst(p, id)).length; return !best || n < best.n ? { x: p.x, y: p.y, n } : best; }, null);
  }
  /* ----- Zoom: Ausschnitt der Zeichenfläche (Knöpfe + − Alles, Zwei-Finger-Zoom, Mausrad, leere Fläche ziehen) ----- */
  let view = null, pan = null;
  const zeiger = new Map();
  function einpassen(nurWennNoetig) {
    const c = daten(LS()), ok = new Set(begriffe(bis).map(b => b.id).concat(Object.keys(c.eigene || {})));
    const ids = Object.keys(c.knoten).filter(id => ok.has(id));
    let x0 = 0, y0 = 0, x1 = W, y1 = H;          /* mindestens der Startausschnitt */
    ids.forEach(id => { const k = c.knoten[id]; x0 = Math.min(x0, k.x - bw(id) / 2 - 20); x1 = Math.max(x1, k.x + bw(id) / 2 + 20); y0 = Math.min(y0, k.y - bh(id) / 2 - 20); y1 = Math.max(y1, k.y + bh(id) / 2 + 20); });
    if (nurWennNoetig && view && x0 >= view.x && y0 >= view.y && x1 <= view.x + view.w && y1 <= view.y + view.h) return;
    let w = x1 - x0, h = y1 - y0; const r = W / H;
    if (w / h > r) { const nh = w / r; y0 -= (nh - h) / 2; h = nh; } else { const nw = h * r; x0 -= (nw - w) / 2; w = nw; }
    view = { x: x0, y: y0, w, h };
  }
  function zoom(f, cx, cy) {
    const w = Math.max(ZOOM_MIN_B, Math.min(ZOOM_MAX_B, view.w * f)), k = w / view.w;
    if (cx === undefined) { cx = view.x + view.w / 2; cy = view.y + view.h / 2; }
    view = { x: cx - (cx - view.x) * k, y: cy - (cy - view.y) * k, w, h: view.h * k };
    begrenzen(); setzeView();
  }
  function begrenzen() {        /* Ausschnitt nicht weiter als die Welt (plus Rand) verschieben */
    const m = 40;
    view.x = Math.max(WX0 - m, Math.min(WX0 + WW + m - view.w, view.x));
    view.y = Math.max(WY0 - m, Math.min(WY0 + WH + m - view.h, view.y));
  }
  function setzeView() {
    const s = ov && ov.querySelector('.cm-svg'); if (s) s.setAttribute('viewBox', `${view.x.toFixed(1)} ${view.y.toFixed(1)} ${view.w.toFixed(1)} ${view.h.toFixed(1)}`);
    const p = ov && ov.querySelector('.cm-zoom .pz'); if (p) p.textContent = Math.round(100 * W / view.w) + ' %';
  }
  function zeichneSvg() {
    if (!view) einpassen();
    const fl = $('cmFlaeche'), h = svg(LS(), { bis, markiert: markiert(), neu, tipp: tipps, sel, selKante, view }), alt = fl.querySelector('.cm-svg');
    if (alt) alt.outerHTML = h; else fl.insertAdjacentHTML('afterbegin', h);
    if (!fl.querySelector('.cm-zoom')) fl.insertAdjacentHTML('beforeend', '<div class="cm-zoom" role="group" aria-label="Zoom"><button type="button" data-zoom="in" aria-label="Vergrößern" title="Vergrößern">+</button><button type="button" data-zoom="out" aria-label="Verkleinern" title="Verkleinern">−</button><button type="button" class="fit" data-zoom="fit" aria-label="Alles zeigen" title="Alles zeigen">alles</button><span class="pz"></span></div>');
    setzeView();
  }
  function render() {
    const c = daten(LS()), alle = begriffe(bis), frei = alle.filter(b => !c.knoten[b.id]);
    /* Wortauswahl für eine Verbindung: in der Ablage, weil die Fußzeile für alle Wörter zu schmal ist */
    const V = SRLD.VERBINDUNGEN, kante = selKante !== null && c.kanten[selKante];
    /* eigene Wörter, die schon an einer Linie stehen, bleiben zur Auswahl */
    const eigene = [...new Set(c.kanten.map(x => x.wort).filter(w => w && !V.includes(w)))];
    const woerter = (attr, k) => '<div class="cm-chips woerter">' + V.map(w => `<button type="button" ${attr}="${esc(w)}">${esc(w)}</button>`).join('')
      + eigene.map(w => `<button type="button" class="eigen" ${attr}="${esc(w)}">${esc(w)}</button>`).join('')
      + (k ? '<button type="button" class="weg" data-weg="kante">Löschen</button>' : '') + '</div>'
      + `<div class="eigen-wort"><input type="text" id="cmEigen" maxlength="24" placeholder="eigenes Wort …" aria-label="Eigenes Wort für die Verbindung" autocomplete="off"><button type="button" data-eigen="${k ? 'neu' : 'wort'}" aria-label="Eigenes Wort übernehmen">✓</button></div>`;
    /* Vorwissen in drei Schritten (nach dem Praxistipp »Vorwissen mit Concept-Maps aktivieren«, ZIB-Themenheft) */
    const schritte = () => { if (modus !== 'vorwissen') return '';
      const m = markiert(), eig = Object.keys(c.eigene).filter(id => c.eigene[id].karte === n);
      const st = [['Sammeln', 'Markiere mindestens 3 Begriffe, die du brauchst.', m.length + eig.filter(id => !c.eigene[id].frage && c.knoten[id]).length >= 3],
        ['Verbinden', 'Verbinde einen markierten Begriff mit einem anderen.', c.kanten.some(k => m.includes(k.von) || m.includes(k.nach) || eig.includes(k.von) || eig.includes(k.nach))],
        ['Offene Fragen', 'Was weißt du noch nicht? Schreib eine Frage auf.', eig.some(id => c.eigene[id].frage)]];
      return '<div class="schritte">' + st.map((x, i) => `<div class="${x[2] ? 'ok' : ''}"><i>${x[2] ? '✓' : i + 1}</i><span><b>${x[0]}</b>${esc(x[1])}</span></div>`).join('') + '</div>'; };
    const eigenesFeld = () => modus === 'neu' ? '' : `<h4>Eigenes</h4><div class="eigen-wort"><input type="text" id="cmNeu" maxlength="40" placeholder="${modus === 'vorwissen' ? 'Begriff oder Frage …' : 'eigener Begriff …'}" aria-label="Eigener Begriff oder offene Frage" autocomplete="off"></div>`
      + `<div class="eigen-knoepfe"><button type="button" data-eigenknoten="begriff">＋ Begriff</button>${modus === 'vorwissen' ? '<button type="button" data-eigenknoten="frage">? Frage</button>' : ''}</div>`;
    const leit = leitfrage ? `<div class="leitfrage"><b>Leitfrage</b>${esc(leitfrage)}${modus === 'vorwissen' && tipps.length ? '<small>☆ und gelb gestrichelt: Begriffe, die dir hier oft helfen.</small>' : ''}</div>` : '';
    const aeste = SRLD.ASTE ? '<div class="aeste">' + Object.keys(SRLD.ASTE).filter(a => a !== 'zentrum').map(a => `<span><i style="background:${SRLD.ASTE[a].farbe}"></i>${esc(SRLD.ASTE[a].name)}</span>`).join('') + '</div>' : '';
    /* beim Auswerten: offene Fragen aus dem Vorwissen dieser Karte wieder zeigen */
    const fragen = modus === 'neu' ? Object.keys(c.eigene).filter(id => c.eigene[id].frage && c.eigene[id].karte === n) : [];
    const fragenBox = fragen.length ? `<div class="leitfrage"><b>Deine offenen Fragen</b>${fragen.map(id => '? ' + esc(c.eigene[id].wort)).join('<br>')}<small>Kannst du sie jetzt beantworten? Verbinde die Frage mit dem passenden Begriff.</small></div>` : '';
    if (offen) $('cmAblage').innerHTML = `<h4>Verbindung</h4><p><b>${esc(wort(offen.von))} → ${esc(wort(offen.nach))}</b><br>Welches Wort passt an die Linie?</p>` + woerter('data-wort');
    else if (kante) $('cmAblage').innerHTML = `<h4>Verbindung ändern</h4><p><b>${esc(wort(kante.von))} → ${esc(wort(kante.nach))}</b><br>jetzt: ${esc(kante.wort)}</p>` + woerter('data-neuwort', true);
    else $('cmAblage').innerHTML = (sel ? blockKasten(sel) : '') + leit + fragenBox + schritte() + '<h4>Ablage</h4><p>Tippe einen Begriff an, dann liegt er auf deiner Karte.</p>'
      + (frei.length ? '<div class="cm-chips">' + frei.map(b => `<button type="button" data-add="${b.id}" title="${esc(blockInfo(b.id))}" class="${neu.includes(b.id) ? 'neu' : tipps.includes(b.id) ? 'tipp' : ''}" style="border-color:${astFarbe(b.id)}">${esc(b.wort)}</button>`).join('') + '</div>' : '<div class="leer">Alle Begriffe liegen auf deiner Karte. ✓</div>')
      + eigenesFeld() + aeste;
    zeichneSvg();
    ov.querySelectorAll('.tool').forEach(b => b.classList.toggle('on', b.dataset.tool === tool));
    let info = esc(modus === 'vorwissen' && tool === 'verbinden' ? 'Tippe einen Begriff an, dann einen zweiten: So verbindest du sie. Zum Verschieben ziehen.' : hilfe);
    if (offen) info = `<b>${esc(wort(offen.von))} → ${esc(wort(offen.nach))}:</b> Wähle links ein Wort für die Verbindung.`;
    else if (kante) info = 'Wähle links ein neues Wort oder lösche die Verbindung.';
    else if (sel) info = `<b>${esc(wort(sel))}</b>: Tippe jetzt den zweiten Begriff an.` + (sel !== MITTE ? ` <button type="button" class="weg" data-weg="knoten">${eigen(sel) ? 'Löschen' : 'In die Ablage'}</button>` : '');
    $('cmInfo').innerHTML = info;
    const st = $('cmStand');
    if (modus === 'neu') { const s = status(LS(), n); st.className = 'stand' + (s.fertig ? '' : ' offen'); st.textContent = s.fertig ? 'Neue Begriffe eingebaut ✓' : 'Noch einbauen: ' + s.fehlend.map(wort).join(', '); }
    else if (modus === 'vorwissen') { const m = markiert().length; st.className = 'stand'; st.textContent = m ? `${m} Begriff${m > 1 ? 'e' : ''} markiert` : ''; }
    else { st.className = 'stand'; st.textContent = `${Object.keys(c.knoten).length} Begriffe · ${c.kanten.length} Verbindungen`; }
  }
  function antippen(id) {
    const c = daten(LS());
    if (tool === 'markieren') { const m = markiert(), j = m.indexOf(id); if (j < 0) m.push(id); else m.splice(j, 1); save(); render(); return; }
    selKante = null;
    if (!sel || sel === id) { sel = sel === id ? null : id; render(); return; }
    if (c.kanten.some(k => (k.von === sel && k.nach === id) || (k.von === id && k.nach === sel))) { sel = id; render(); return; }
    offen = { von: sel, nach: id }; sel = null; render();
  }
  const pt = ev => { const s = ov.querySelector('.cm-svg'), p = s.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY; return p.matrixTransform(s.getScreenCTM().inverse()); };
  const fl = $('cmFlaeche');
  const pinch = () => { const [a, b] = [...zeiger.values()]; return { d: Math.hypot(a.x - b.x, a.y - b.y), x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; };
  const welt = (x, y) => pt({ clientX: x, clientY: y });
  fl.addEventListener('pointerdown', ev => {
    if (ev.target.closest('.cm-zoom')) return;
    zeiger.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
    try { fl.setPointerCapture(ev.pointerId); } catch (x) {}
    if (zeiger.size === 2) { drag = null; pan = Object.assign({ pinch: true, moved: true }, pinch()); ev.preventDefault(); return; }
    if (zeiger.size > 2) return;
    const g = ev.target.closest('.cm-knoten'), e = ev.target.closest('.cm-kante');
    if (g) { const p = pt(ev), k = daten(LS()).knoten[g.dataset.id]; drag = { id: g.dataset.id, dx: k.x - p.x, dy: k.y - p.y, x0: ev.clientX, y0: ev.clientY, moved: false }; ev.preventDefault(); return; }
    if (e) { offen = null; sel = null; selKante = +e.dataset.e; render(); return; }
    pan = { x: ev.clientX, y: ev.clientY, x0: ev.clientX, y0: ev.clientY, moved: false }; ev.preventDefault();
  });
  fl.addEventListener('pointermove', ev => {
    if (zeiger.has(ev.pointerId)) zeiger.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
    if (pan && pan.pinch && zeiger.size >= 2) {          /* zwei Finger: zoomen und verschieben */
      const q = pinch(), m0 = welt(pan.x, pan.y);
      if (pan.d > 0 && q.d > 0) { const k = pan.d / q.d; zoom(k, m0.x, m0.y); }
      const m1 = welt(q.x, q.y), m2 = welt(pan.x, pan.y); view.x -= m1.x - m2.x; view.y -= m1.y - m2.y; begrenzen(); setzeView();
      Object.assign(pan, q); return;
    }
    if (pan && !pan.pinch) {                              /* leere Fläche ziehen: Ausschnitt verschieben */
      if (!pan.moved && Math.hypot(ev.clientX - pan.x0, ev.clientY - pan.y0) < 7) return;
      pan.moved = true; const a = welt(pan.x, pan.y), b = welt(ev.clientX, ev.clientY);
      view.x -= b.x - a.x; view.y -= b.y - a.y; begrenzen(); setzeView(); pan.x = ev.clientX; pan.y = ev.clientY; return;
    }
    if (!drag) return;
    if (!drag.moved && Math.hypot(ev.clientX - drag.x0, ev.clientY - drag.y0) < 7) return;
    drag.moved = true; const p = pt(ev), k = daten(LS()).knoten[drag.id];
    k.x = Math.round(Math.max(WX0 + bw(drag.id) / 2 + 4, Math.min(WX0 + WW - bw(drag.id) / 2 - 4, p.x + drag.dx)));
    k.y = Math.round(Math.max(WY0 + bh(drag.id) / 2 + 4, Math.min(WY0 + WH - bh(drag.id) / 2 - 4, p.y + drag.dy)));
    zeichneSvg();
  });
  const ende = ev => {
    zeiger.delete(ev.pointerId);
    if (pan) { const p = pan; if (p.pinch) { if (zeiger.size < 2) pan = null; return; } pan = null;
      if (!p.moved && (sel || selKante !== null || offen)) { sel = null; selKante = null; offen = null; render(); } return; }
    if (!drag) return; const d = drag; drag = null; if (d.moved) save(); else antippen(d.id); if (d.moved) render(); };
  fl.addEventListener('pointerup', ende); fl.addEventListener('pointercancel', ende);
  fl.addEventListener('wheel', ev => { ev.preventDefault(); const p = pt(ev); zoom(ev.deltaY > 0 ? 1.15 : 1 / 1.15, p.x, p.y); }, { passive: false });
  ov.addEventListener('click', ev => {
    const c = daten(LS()); let b;
    if ((ev.target === ov && !opts.fest) || ev.target.closest('#cmX')) { close(); return; }
    if (b = ev.target.closest('[data-zoom]')) { const z = b.dataset.zoom; if (z === 'fit') { einpassen(); setzeView(); } else zoom(z === 'in' ? 1 / 1.3 : 1.3); return; }
    if (b = ev.target.closest('[data-tool]')) { tool = b.dataset.tool; sel = null; offen = null; selKante = null; render(); return; }
    if (b = ev.target.closest('[data-add]')) { const id = b.dataset.add; c.knoten[id] = freierPlatz(id); if (tool === 'verbinden' && neu.includes(id)) sel = id; save(); einpassen(true); render(); return; }
    if (b = ev.target.closest('[data-eigen]')) {
      const w = (($('cmEigen') || {}).value || '').replace(/\s+/g, ' ').trim().slice(0, 24); if (!w) { const i = $('cmEigen'); if (i) i.focus(); return; }
      if (b.dataset.eigen === 'wort' && offen) c.kanten.push({ von: offen.von, nach: offen.nach, wort: w });
      else if (b.dataset.eigen === 'neu' && c.kanten[selKante]) c.kanten[selKante].wort = w;
      offen = null; selKante = null; save(); render(); return; }
    if (b = ev.target.closest('[data-wort]')) { if (offen) c.kanten.push({ von: offen.von, nach: offen.nach, wort: b.dataset.wort }); offen = null; save(); render(); return; }
    if (b = ev.target.closest('[data-neuwort]')) { if (c.kanten[selKante]) c.kanten[selKante].wort = b.dataset.neuwort; selKante = null; save(); render(); return; }
    if (b = ev.target.closest('[data-weg="kante"]')) { c.kanten.splice(selKante, 1); selKante = null; save(); render(); return; }
    if (b = ev.target.closest('[data-png]')) { bildSpeichern(LS(), bis, n); return; }
    if (b = ev.target.closest('[data-eigenknoten]')) {
      const i = $('cmNeu'), w = ((i || {}).value || '').replace(/\s+/g, ' ').trim().slice(0, 40); if (!w) { if (i) i.focus(); return; }
      const frage = b.dataset.eigenknoten === 'frage', id = 'e_' + Date.now().toString(36);
      c.eigene[id] = { wort: frage ? w.replace(/\?+$/, '') + '' : w, frage, karte: n, am: new Date().toISOString() }; EIG = c.eigene;
      c.knoten[id] = freierPlatz(id); sel = frage ? null : id; save(); einpassen(true); render(); return; }
    if (b = ev.target.closest('[data-weg="knoten"]')) { const id = sel; delete c.knoten[id]; if (eigen(id)) delete c.eigene[id]; c.kanten = c.kanten.filter(k => k.von !== id && k.nach !== id); sel = null; save(); render(); return; }
  });
  ov.addEventListener('keydown', ev => { if (ev.key === 'Enter' && ev.target.id === 'cmNeu') { ev.preventDefault(); const b = ov.querySelector('[data-eigenknoten]'); if (b) b.click(); return; }
    if (ev.key === 'Enter' && ev.target.id === 'cmEigen') { ev.preventDefault(); const b = ov.querySelector('[data-eigen]'); if (b) b.click(); } });
  ov._fest = !!opts.fest;
  ov._close = () => { try { opts.close && opts.close(); } catch (e) {} };
  render();
}
function close(still) { const o = $('cmOv'); if (!o) return; const f = o._close; o.remove(); ov = null; if (!still && f) f(); }
document.addEventListener('keydown', e => { if (e.key === 'Escape' && $('cmOv') && !$('cmOv')._fest) close(); });
/* Menüeintrag »Meine Concept Map«: in einer Map-Karte öffnet sich das Fenster direkt, sonst die Seite karten/Concept-Map.html */
let ctx = null;
document.addEventListener('click', ev => {
  const a = ev.target.closest && ev.target.closest('a[data-cm]'); if (!a || !ctx) return;
  ev.preventDefault(); ev.stopPropagation();
  const m = $('cards'), b = $('burger'); if (m) m.classList.remove('open'); if (b) b.classList.remove('open');
  open({ ls: ctx.ls, n: ctx.n(), modus: 'ansehen', save: ctx.save, assets: ctx.assets, close: ctx.rerender });
}, true);

/* ---------- Einbindung: »Mein Lernprozess« (Vorwissen) ---------- */
/* o: { ls, n: () => Kartennummer, save, rerender, assets, root: '#lp' } */
function zyklusKnopf(o) {
  const cy = document.querySelector((o.root || '') + ' .cycle'); if (!cy) return;
  cy.removeAttribute('aria-hidden');
  const n = o.n(), m = kartenDaten(o.ls(), n).brauche.length;
  let b = cy.querySelector('.cm-open');
  if (!b) { const sp = cy.querySelector('span'); b = document.createElement('button'); b.type = 'button'; b.className = 'cm-open'; if (sp) sp.replaceWith(b); else cy.prepend(b);
    b.onclick = () => open({ ls: o.ls, n: o.n(), modus: 'vorwissen', save: o.save, assets: o.assets, close: o.rerender }); }
  b.innerHTML = `<img src="${o.assets || '../assets/srl/'}strategie.svg" alt="">Concept Map: Was brauche ich?${m ? `<em>★ ${m} markiert</em>` : ''}`;
}
/* ---------- Einbindung: »Auswerten« (neue Begriffe einbauen) ---------- */
function auswertZeile(o) {
  const vor = $('aw_err'); if (!vor) return;
  let r = $('aw_cm');
  if (!r) { r = document.createElement('div'); r.id = 'aw_cm'; r.className = 'cm-row'; const box = $('aw_pflicht'); if (box) box.appendChild(r); else vor.parentNode.insertBefore(r, vor);
    r.addEventListener('click', ev => { if (ev.target.closest('.cm-open')) open({ ls: o.ls, n: o.n(), modus: 'neu', save: o.save, assets: o.assets, close: o.rerender }); }); }
  const n = o.n(), s = status(o.ls(), n);
  r.classList.toggle('ok', s.fertig);
  r.innerHTML = `<img src="${o.assets || '../assets/srl/'}strategie.svg" alt=""><span class="tx"><b>Concept Map:</b> ${s.fertig ? 'Neue Begriffe eingebaut ✓' : 'Bau ein: ' + esc(s.neu.map(wort).join(', '))}</span><button type="button" class="cm-open">${s.fertig ? 'Ansehen' : 'Einbauen'} ›</button>`;
}

/* Einbindung in den Map-Karten 4–12. Die Karte ruft nach »const THIS« auf:
     const cm = CM.karte({ n: THIS, ls: () => LS, save, rerender });
   und hängt cm.lp() an lpRender, cm.aw() an awRender und cm.check(ok) an awCheck. */
function karte(o) {
  css(); const n = o.n, oo = Object.assign({ assets: '../assets/srl/' }, o, { n: () => n });
  ctx = oo;
  return {
    lp() { zyklusKnopf(Object.assign({ root: '#lp' }, oo)); },
    aw() { auswertZeile(oo); },
    check(ok) {
      const s = status(o.ls(), n); if (s.fertig) return ok;
      const e = $('aw_err'), t = 'Bau noch ' + s.fehlend.map(wort).join(', ') + ' in deine Concept Map ein.';
      if (e) { e.textContent = ok ? t : e.textContent.replace(/\.$/, '') + '. ' + t; e.classList.add('on'); }
      return false;
    }
  };
}

root.CM = { karte, open, close, svg, status, daten, kartenDaten, zyklusKnopf, auswertZeile, neueBegriffe, wort, css };
})(window);
