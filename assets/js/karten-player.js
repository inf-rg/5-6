/* =====================================================================
   KP – gemeinsame Steuerung der Ozobot-Lernkarten („Player“)
   ---------------------------------------------------------------------
   Bedienkonzept (Mischform):
     • Jeder Schritt hat eine Art:
         film     – Animation läuft, danach Lesezeit, dann automatisch weiter
         halt     – Animation läuft, danach wartet die Karte auf »Weiter«
         aufgabe  – wartet, bis die Aufgabe gelöst ist (Karte ruft solved())
       Ohne Angabe: task:true → aufgabe, sonst film.
     • Titelleiste: Zurück · Wiederholen · Pause/Abspielen · Vor · Tempo
     • Start erst nach »Los geht's« (Startfenster über der Arbeitsfläche)
     • Echte Pause: eine gemeinsame Uhr (KP.now, KP.wait, KP.every) hält an,
       CSS-Animationen und der Mauszeiger frieren ein.
   Einbinden: <script src="../assets/js/karten-player.js"></script> im <head>,
   in der Karte dann KP.init({...}) – siehe unten.
   ===================================================================== */
(function (root) {
'use strict';

/* ---------- Uhr ---------- */
let vt = 0, last = performance.now(), playing = false, tempo = 1;
const waits = new Set(), timers = new Map();
let timerId = 0, frameHooks = [];
function tick(now) {
  const dt = Math.min(250, now - last); last = now;
  if (playing) vt += dt * tempo;
  for (const w of [...waits]) {
    if (w.valid && !w.valid()) { waits.delete(w); w.rej('abbruch'); }
    else if (vt >= w.at) { waits.delete(w); w.res(); }
  }
  for (const [id, t] of timers) { while (vt >= t.next) { t.next += t.ms; try { t.fn(); } catch (e) {} if (!timers.has(id)) break; } }
  frameHooks.forEach(f => { try { f(); } catch (e) {} });
  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);
const KP = {
  now: () => vt,
  /* wartet ms (Kartenzeit); bricht ab, sobald valid() false liefert */
  wait(ms, valid) { return new Promise((res, rej) => waits.add({ at: vt + ms, valid, res, rej })); },
  every(ms, fn) { const id = ++timerId; timers.set(id, { ms, fn, next: vt + ms }); return id; },
  clear(id) { timers.delete(id); },
  get playing() { return playing; }
};

/* ---------- Aussehen ---------- */
const CSS = `
.nav{display:flex;gap:6px;margin-left:6px}
.nav button{height:34px;min-width:34px;border:0;border-radius:9px;font:900 14px Nunito,sans-serif;cursor:pointer;background:#7fc4ea;color:#12355b;padding:0 8px;display:inline-flex;align-items:center;justify-content:center}
.nav button:disabled{background:#8a9099;color:#c9ced5;opacity:1;cursor:default}
.nav button:focus-visible{outline:3px solid #ffc928;outline-offset:2px}
.nav #kpPlay{background:#f58220;color:#fff;width:44px}
.nav #kpTempo{min-width:46px;font-size:13px}
.kp-read{position:absolute;left:14px;right:14px;bottom:7px;height:5px;border-radius:3px;background:#e3e9f0;overflow:hidden;opacity:0;transition:opacity .3s}
.kp-read.on{opacity:1}
.kp-read i{display:block;height:100%;width:0;background:#7fc4ea;border-radius:3px}
.kp-weiter{display:none;margin:14px 0 4px;align-items:center;justify-content:center;gap:8px;width:100%;height:46px;border:0;border-radius:11px;background:#f58220;color:#fff;font:900 18px Nunito,sans-serif;cursor:pointer;box-shadow:0 3px 0 #c45f0c}
.kp-weiter.on{display:flex;animation:kpW 1.4s ease-in-out infinite}
@keyframes kpW{50%{box-shadow:0 3px 0 #c45f0c,0 0 0 6px rgba(245,130,32,.25)}}
.kp-start{position:absolute;inset:0;z-index:45;display:grid;place-items:center;background:rgba(13,22,34,.55)}
.kp-start .box{width:440px;background:#fffdf6;border:3px solid #12355b;border-radius:16px;padding:24px 26px 20px;text-align:center;box-shadow:0 14px 34px rgba(0,0,0,.45);font-family:Nunito,sans-serif;color:#14233a}
.kp-start .tag{display:inline-block;background:#ffc928;color:#12355b;font-weight:900;font-size:14px;border-radius:12px;padding:3px 12px}
.kp-start h2{margin:10px 0 6px;font-size:28px;font-weight:900;color:#12355b;line-height:1.15}
.kp-start p{margin:0 0 18px;font-size:16px;font-weight:700;color:#5b6f86}
.kp-start .go{display:inline-flex;align-items:center;gap:10px;height:58px;padding:0 30px;border:0;border-radius:14px;background:#f58220;color:#fff;font:900 24px Nunito,sans-serif;cursor:pointer;box-shadow:0 4px 0 #c45f0c}
.kp-start .go:focus-visible{outline:3px solid #ffc928;outline-offset:3px}
.kp-start .alt{display:block;margin:14px auto 0;border:0;background:none;color:#12355b;font:800 14px Nunito,sans-serif;text-decoration:underline;cursor:pointer}
#cards a{padding:5px 10px!important;font-size:14.5px!important}
#cards a .n,#cards a .st{width:24px!important;height:24px!important}
.kp-paused *,.kp-paused *::before,.kp-paused *::after{animation-play-state:paused!important}
.kp-paused .kp-start *,.kp-paused .kp-weiter{animation-play-state:running!important}

/* ---------- SRL-Poster: Emotionen und Motivation steuern (Symbolik wie auf dem Poster) ---------- */
.kp-srlbtns{display:flex;gap:6px;margin-right:2px}
.kp-srlbtns button{height:38px;border-radius:19px;border:2px solid rgba(255,255,255,.75);padding:0 12px 0 0;background:#e3b81f;cursor:pointer;display:flex;align-items:center;gap:4px;font:900 14px Nunito,sans-serif;color:#12355b;white-space:nowrap}
.kp-srlbtns button[hidden],.kp-ph[hidden]{display:none}
.kp-ph{display:flex;border:2px solid rgba(255,255,255,.75);border-radius:19px;overflow:hidden;height:38px;flex:none}
.kp-ph button{height:34px!important;border:0!important;border-radius:0!important;padding:0 9px 0 3px!important;background:#fff3cd!important;font:900 13px Nunito,sans-serif!important;gap:2px!important}
.kp-ph button+button{border-left:2px solid #c9a227!important}
.kp-ph button img{width:28px!important;height:28px!important}
.kp-ph button.on{background:#e3b81f!important}
.top h1{min-width:0;overflow:hidden;text-overflow:ellipsis}
.kp-mitph #dots{display:none!important}
.kp-srlbtns button img{width:34px;height:34px;display:block}
.kp-srlbtns button:focus-visible{outline:3px solid #ffc928;outline-offset:2px}
.kp-srl{position:absolute;left:0;right:0;top:58px;bottom:0;z-index:70;background:rgba(13,22,34,.6);display:grid;place-items:center}
.kp-srl .sheet{position:relative;width:930px;height:672px;background:#fff;border-radius:6px;box-shadow:0 16px 40px rgba(0,0,0,.5);display:flex;flex-direction:column;font-family:Calibri,Carlito,Nunito,sans-serif;color:#111}
.kp-srl .hdr{display:flex;align-items:center;gap:14px;color:#fff;padding:0 18px 0 92px;height:52px;font:700 28px Calibri,Carlito,Nunito,sans-serif;border-radius:6px 6px 0 0}
.kp-srl .ico{position:absolute;left:14px;top:-22px;width:70px;height:70px;border-radius:50%;box-shadow:0 3px 8px rgba(0,0,0,.35)}
.kp-srl .hdr .x{margin-left:auto;height:36px;border:0;border-radius:18px;padding:0 16px 0 12px;background:rgba(255,255,255,.18);color:#fff;font:800 15px Nunito,sans-serif;cursor:pointer;display:flex;align-items:center;gap:8px}
.kp-srl .cols{flex:1;display:grid;grid-template-columns:1fr 1fr;border-top:0;min-height:0}
.kp-srl .col{padding:12px 16px 12px;border-right:1px solid #222;display:flex;flex-direction:column;gap:7px;overflow:hidden}
.kp-srl .col:last-child{border-right:0}
.kp-srl .col h4{margin:0;font:700 19px Calibri,Carlito,Nunito,sans-serif;text-transform:uppercase;letter-spacing:.2px}
.kp-srl .col .lead{font-size:16.5px;line-height:1.3}
.kp-srl .col .lead u{text-decoration-thickness:2px}
.kp-srl .q{font:700 15.5px/1.25 Calibri,Carlito,Nunito,sans-serif;display:flex;gap:6px}
.kp-srl .q span{flex:none;width:18px}
.kp-srl textarea{width:100%;box-sizing:border-box;border:1.5px solid #9aa7b6;border-radius:7px;padding:5px 8px;font:600 15px Nunito,sans-serif;resize:none;background:rgba(255,255,255,.9);-webkit-user-select:text;user-select:text}
.kp-srl textarea:disabled{background:rgba(255,255,255,.45);color:#888}
.kp-srl .chips{display:flex;flex-wrap:wrap;gap:5px}
.kp-srl .chips button{border:1.5px solid #9aa7b6;background:#fff;border-radius:16px;padding:4px 10px;font:700 13.5px Nunito,sans-serif;cursor:pointer}
.kp-srl .chips button.on{background:#fde2e1;border-color:#943634;color:#6e1f1d}
.kp-srl .chips button.pos{border-color:#7fbf95}
.kp-srl .chips button.pos.on{background:#e3f5e9;border-color:#2f9e55;color:#1d6b38}
.kp-srl .after{margin-top:auto;border-top:1px dashed #7a8899;padding-top:6px}
.kp-srl .after b{font:700 15.5px Calibri,Carlito,Nunito,sans-serif;text-decoration:underline}
.kp-srl .ft{height:30px;display:flex;align-items:center;padding:0 16px;font:700 13px Nunito,sans-serif;color:#2f7a4b;border-top:1px solid #ddd}
.kp-srl.emo .hdr{background:#943634}.kp-srl.emo .col{background:#f2dcdb}
.kp-srl.mot .hdr{background:#215968}.kp-srl.mot .col{background:#dce6f2}
`;
const ICON = {
  back: '<svg width="16" height="14" viewBox="0 0 16 14"><rect x="0" y="0" width="3" height="14" rx="1" fill="currentColor"/><path d="M15 0L4 7l11 7z" fill="currentColor"/></svg>',
  fwd: '<svg width="16" height="14" viewBox="0 0 16 14"><path d="M1 0l11 7-11 7z" fill="currentColor"/><rect x="13" y="0" width="3" height="14" rx="1" fill="currentColor"/></svg>',
  play: '<svg width="13" height="15" viewBox="0 0 12 14"><path d="M0 0l12 7-12 7z" fill="currentColor"/></svg>',
  pause: '<svg width="12" height="14" viewBox="0 0 12 14"><rect x="0" y="0" width="4" height="14" rx="1" fill="currentColor"/><rect x="8" y="0" width="4" height="14" rx="1" fill="currentColor"/></svg>',
  again: '↻'
};
const TEMPI = [[1, '1×', 'normal'], [0.7, '0,7×', 'langsam'], [1.4, '1,4×', 'schnell']];

/* ---------- Ablauf ---------- */
let cfg = null, idx = 0, started = false, shownStatic = false, phase = 'idle', readFrom = 0, readMs = 0, runTok = 0;
const $ = id => document.getElementById(id);
const kindOf = s => s.kind || (s.task ? 'aufgabe' : 'film');
const steps = () => cfg.steps();
function readTime(s) { return 2500 + (s.x || '').length * 45; }      /* Lesezeit in ms (Kartenzeit) */

function setPlaying(on) {
  if (on === playing) { ui(); return; }
  playing = on;
  const stage = $('stage'); if (stage) stage.classList.toggle('kp-paused', !on);
  /* Mauszeiger mitten in der Bewegung einfrieren bzw. weiterlaufen lassen */
  const cur = $('cur');
  if (cur) {
    if (!on) { const cs = getComputedStyle(cur); cur._kp = [cur.style.left, cur.style.top]; cur.style.transition = 'none'; cur.style.left = cs.left; cur.style.top = cs.top; }
    else if (cur._kp) { void cur.offsetWidth; cur.style.transition = ''; cur.style.left = cur._kp[0]; cur.style.top = cur._kp[1]; cur._kp = null; }
  }
  ui();
}
function ui() {
  const S = steps(), last = S.length - 1, pp = $('kpPlay');
  if (pp) { const showPause = playing && started && phase !== 'ende'; pp.innerHTML = showPause ? ICON.pause : ICON.play; pp.setAttribute('aria-label', showPause ? 'Pause' : 'Abspielen'); }
  if ($('kpPrev')) $('kpPrev').disabled = idx === 0;
  if ($('kpNext')) $('kpNext').disabled = idx >= last;
  const d = $('dots');
  if (d) {
    if (d.children.length !== S.length) d.innerHTML = S.map((_, i) => `<button data-s="${i}" aria-label="Schritt ${i + 1}"></button>`).join('');
    [...d.children].forEach((b, k) => { b.classList.toggle('on', k === idx); b.classList.toggle('done', k < idx); });
  }
  const w = $('kpWeiter');
  if (w) {
    const nextUrl = cfg.nextCard && cfg.nextCard();
    const show = started && ((phase === 'halt') || (phase === 'ende' && nextUrl));
    w.classList.toggle('on', !!show);
    w.innerHTML = phase === 'ende' ? `${cfg.nextLabel||'Weiter zur nächsten Karte'} ${ICON.play}` : `Weiter ${ICON.play}`;
  }
}
function go(i, play = true) {
  const S = steps();
  idx = Math.max(0, Math.min(S.length - 1, i));
  const s = S[idx], k = kindOf(s);
  const t = cfg.bump(); runTok = t;
  $('stn').textContent = `Schritt ${idx + 1} von ${S.length}`; srlRefresh(); $('sth').textContent = s.h; $('stx').textContent = s.x;
  const ex = $('extra'); if (ex) ex.innerHTML = '';
  readMs = 0; $('kpRead') && $('kpRead').classList.remove('on');
  phase = k === 'aufgabe' ? 'aufgabe' : 'run';
  cfg.enter && cfg.enter(idx);
  if (!started || !play) {                       /* nur anzeigen (Startzustand) */
    shownStatic = true; const pr = s.run(t); pr && pr.catch && pr.catch(() => {});
    if (k !== 'aufgabe') { cfg.bump(); cfg.onStatic && cfg.onStatic(); }
    if (started) setPlaying(false); else ui();
    return;
  }
  shownStatic = false; setPlaying(true);
  const pr = Promise.resolve(s.run(t));
  pr.then(async () => {
    if (t !== runTok) return;
    if (k === 'aufgabe') return;
    if (k === 'halt') { phase = 'halt'; ui(); return; }
    if (idx >= steps().length - 1) { phase = 'ende'; ui(); return; }   /* Uhr läuft weiter, damit Schlussbilder lebendig bleiben */
    /* Lesezeit, mit Balken auf dem Schild */
    phase = 'lesen'; readMs = readTime(s); readFrom = vt; $('kpRead') && $('kpRead').classList.add('on');
    await KP.wait(readMs, () => t === runTok);
    $('kpRead') && $('kpRead').classList.remove('on'); readMs = 0;
    go(idx + 1);
  }).catch(() => {});
  ui();
}
function solved() {
  const t = runTok;
  KP.wait(3000, () => t === runTok).then(() => {
    if (idx < steps().length - 1) go(idx + 1);
    else { phase = 'ende'; ui(); }      /* letzte Aufgabe gelöst: Knopf »Weiter zur nächsten Karte« */
  }).catch(() => {});
}
function weiter() {
  if (phase === 'ende') { const u = cfg.nextCard && cfg.nextCard(); if (u) { try { window.top.location.href = u; } catch (e) { location.href = u; } } return; }
  go(idx + 1);
}
function start(fromIdx) {
  started = true; $('kpStart') && $('kpStart').remove();
  const s = steps()[fromIdx];
  if (shownStatic && fromIdx === idx && kindOf(s) === 'aufgabe') { shownStatic = false; phase = 'aufgabe'; setPlaying(true); return; }
  go(fromIdx, true);
}
function togglePlay() {
  if (!started) { start(idx); return; }
  if (phase === 'ende' || shownStatic) { go(idx, true); return; }
  setPlaying(!playing);
}

/* ---------- Aufbau ---------- */
function showStart() {
  const ed = $('ed'); if (!ed) return;
  const tag = (document.querySelector('.top .tag') || {}).textContent || '';
  const title = (document.querySelector('.top h1') || {}).textContent || '';
  const n = steps().length, resumeAt = idx;
  const el = document.createElement('div'); el.className = 'kp-start'; el.id = 'kpStart';
  el.innerHTML = `<div class="box"><span class="tag">${tag}</span><h2>${title}</h2>` +
    `<p>${resumeAt > 0 ? `Du warst zuletzt bei Schritt ${resumeAt + 1}.` : 'Die Karte zeigt dir alles Schritt für Schritt. Mit ' + '❚❚ oben kannst du jederzeit anhalten.'}</p>` +
    `<button type="button" class="go" id="kpGo">${resumeAt > 0 ? 'Weitermachen' : "Los geht's"} ${ICON.play}</button>` +
    (resumeAt > 0 ? '<button type="button" class="alt" id="kpFresh">Von vorn beginnen</button>' : '') + '</div>';
  ed.appendChild(el);
  $('kpGo').onclick = () => start(idx);
  if ($('kpFresh')) $('kpFresh').onclick = () => { idx = 0; start(0); };
  setTimeout(() => { try { $('kpGo') && $('kpGo').focus({ preventScroll: true }); } catch (e) {} }, 50);
}
KP.init = function (c) {
  cfg = c;
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  try { const v = parseFloat(localStorage.getItem((window.LSX?LSX.TEMPO:'ozobot-lernkarten:tempo'))); const T = TEMPI.find(x => x[0] === v); if (T) tempo = T[0]; } catch (e) {}
  const nav = document.querySelector('.top .nav');
  if (nav) {
    nav.innerHTML = `<button id="kpPrev" aria-label="Schritt zurück">${ICON.back}</button>` +
      `<button id="kpAgain" aria-label="Schritt wiederholen">${ICON.again}</button>` +
      `<button id="kpPlay" aria-label="Abspielen">${ICON.play}</button>` +
      `<button id="kpNext" aria-label="Schritt vor">${ICON.fwd}</button>` +
      `<button id="kpTempo" aria-label="Tempo"></button>`;
    $('kpPrev').onclick = () => { if (!started) { started = true; $('kpStart') && $('kpStart').remove(); } go(idx - 1); };
    $('kpNext').onclick = () => { if (!started) { started = true; $('kpStart') && $('kpStart').remove(); } go(idx + 1); };
    $('kpAgain').onclick = () => { if (!started) { start(idx); return; } go(idx); };
    $('kpPlay').onclick = togglePlay;
    const tb = $('kpTempo'), showT = () => { const T = TEMPI.find(x => x[0] === tempo) || TEMPI[0]; tb.textContent = T[1]; tb.title = 'Tempo: ' + T[2]; };
    tb.onclick = () => { const i = TEMPI.findIndex(x => x[0] === tempo); tempo = TEMPI[(i + 1) % TEMPI.length][0]; try { localStorage.setItem((window.LSX?LSX.TEMPO:'ozobot-lernkarten:tempo'), tempo); } catch (e) {} showT(); };
    showT();
  }
  const d = $('dots'); if (d) d.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (!started) { started = true; $('kpStart') && $('kpStart').remove(); } go(+b.dataset.s); };
  const board = document.querySelector('.board');
  if (board) {
    const w = document.createElement('button'); w.type = 'button'; w.className = 'kp-weiter'; w.id = 'kpWeiter'; w.onclick = weiter; board.appendChild(w);
    const r = document.createElement('div'); r.className = 'kp-read'; r.id = 'kpRead'; r.innerHTML = '<i></i>'; board.appendChild(r);
  }
  frameHooks.push(() => { const r = $('kpRead'); if (r && readMs) r.firstChild.style.width = Math.min(100, (vt - readFrom) / readMs * 100).toFixed(1) + '%'; });
  document.addEventListener('keydown', e => {
    if (e.target.closest && e.target.closest('input,textarea,select')) return;
    if (e.key === ' ') { if ($('kpSrl')) return; e.preventDefault(); togglePlay(); }
    else if (e.key === 'ArrowRight') { if (started) go(idx + 1); }
    else if (e.key === 'ArrowLeft') { if (started) go(idx - 1); }
  });
  srlButtons();
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && $('kpSrl')) srlClose(); });
  setPlaying(false); $('stage') && $('stage').classList.add('kp-paused');
  return KP;
};

/* ---------- SRL-Poster: Emotionen und Motivation steuern ---------- */
const POSTER = {
  emo: { titel: 'Meine Emotionen steuern', icon: 'emotionen',
    a: { h: 'Aufmerksam&shy;keitssteuerung', lead: 'Ich lenke meine Aufmerksamkeit <u><b>während ich etwas tue</b></u> nicht auf die Dinge, die mich ärgern / ablenken, sondern <b>auf etwas Anderes oder Positives.</b>' },
    b: { h: 'Situationsauswahl', lead: 'Ich überlege <u><b>bevor eine Situation eintritt</b></u>, wie ich sie positiv für mich verändern kann, z.B. durch Erfahrungen, die ich bereits gemacht habe.' } },
  mot: { titel: 'Meine Motivation steuern', icon: 'motivation',
    a: { h: 'Aufgabe uninteressant?', q: ['Wie fühle ich mich, wenn ich die Aufgabe erfolgreich erledigt habe?', 'Was könnte ich nach der Lösung der Aufgabe besser? Was wüsste ich Neues?', 'Welche weiteren Vorteile hätte es für mich, wenn ich die Aufgabe löse?'] },
    b: { h: 'Aufgabe zu schwer?', q: ['Was genau macht die Aufgabe für mich so schwer?', 'Kann ich die Aufgabe in Teilaufgaben zerlegen?', 'Welche weiteren Vorteile hätte es für mich, wenn ich die Aufgabe löse?'] },
    nach: 'Habe ich mich genug motiviert oder wie geht es beim nächsten Mal besser?' }
};
const ABLENKUNG = ['Evo macht nicht, was ich will', 'Es ist laut', 'Ich komme nicht weiter', 'Jemand stört mich', 'Ich bin müde', 'Ich bin nicht abgelenkt.', 'Ich bin konzentriert.'];
const POSITIV = [5, 6];   /* positive Aussagen schließen die Ablenkungen aus und umgekehrt */
const srlBase = () => (cfg.assets || '../assets/srl/');
function srlData() {
  const LS = cfg.ls && cfg.ls(); if (!LS) return null;
  const n = cfg.no ? cfg.no() : 0; LS.srl = LS.srl || { cards: {} }; LS.srl.cards = LS.srl.cards || {};
  return LS.srl.cards[n] || (LS.srl.cards[n] = { emotionen: { ablenkung: [], fokus: '', vorher: '' }, motivation: { uninteressant: ['', '', ''], schwer: ['', '', ''], nachher: '' } });
}
const escH = t => String(t || '').replace(/&/g, '&amp;').replace(/</g, '&lt;');
let srlWasPlaying = false;
function srlOpen(kind) {
  const old = $('kpSrl'); if (old) old.remove();
  srlWasPlaying = playing && started; if (srlWasPlaying) setPlaying(false);
  const d = srlData() || { emotionen: { ablenkung: [], fokus: '', vorher: '' }, motivation: { uninteressant: ['', '', ''], schwer: ['', '', ''], nachher: '' } };
  const P = POSTER[kind], el = document.createElement('div');
  el.className = 'kp-srl ' + kind; el.id = 'kpSrl';
  const back = `<button type="button" class="x" id="kpSrlX"><svg width="22" height="16" viewBox="0 0 22 16"><path d="M2 14c2-8 8-11 15-10" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path d="M14 0l7 4-6 6z" fill="#fff"/></svg>Zurück zu meinem Lernprozess</button>`;
  let body = '';
  if (kind === 'emo') {
    const e = d.emotionen;
    body = `<div class="col"><h4>${P.a.h}</h4><div class="lead">${P.a.lead}</div>
      <div class="q">Gibt es etwas, was dich ablenkt oder ärgert?</div>
      <div class="chips" data-k="ablenkung">${ABLENKUNG.map((t, i) => `<button type="button" data-i="${i}" class="${e.ablenkung.includes(i) ? 'on' : ''}${POSITIV.includes(i) ? ' pos' : ''}">${t}</button>`).join('')}</div>
      <div class="q">Worauf lenkst du jetzt deine Aufmerksamkeit?</div><textarea data-f="fokus" rows="3" maxlength="300" placeholder="Ich denke jetzt an …">${escH(e.fokus)}</textarea></div>
     <div class="col"><h4>${P.b.h}</h4><div class="lead">${P.b.lead}</div>
      <div class="q">Was machst du beim nächsten Mal schon vorher anders?</div><textarea data-f="vorher" rows="4" maxlength="300" placeholder="Beim nächsten Mal …">${escH(e.vorher)}</textarea></div>`;
  } else {
    const m = d.motivation, done = cfg.done ? cfg.done() : false;
    const col = (k, part) => `<div class="col"><h4>${part.h}</h4>${part.q.map((q, i) => `<div class="q"><span>${i + 1}.</span>${q}</div><textarea data-g="${k}" data-i="${i}" rows="2" maxlength="300">${escH(m[k][i])}</textarea>`).join('')}
      <div class="after"><b>Nach der Aufgabe – überprüfen:</b><div class="q"><span>4.</span>${POSTER.mot.nach}</div>
      <textarea data-f="nachher" rows="2" maxlength="300" ${done ? '' : 'disabled placeholder="Das beantwortest du, wenn du mit der Karte fertig bist."'}>${escH(m.nachher)}</textarea></div></div>`;
    body = col('uninteressant', P.a) + col('schwer', P.b);
  }
  el.innerHTML = `<div class="sheet"><img class="ico" src="${srlBase()}${P.icon}.svg" alt=""><div class="hdr">${P.titel}${back}</div><div class="cols">${body}</div><div class="ft" id="kpSrlSaved">Deine Antworten werden in deinem Lernstand gespeichert.</div></div>`;
  ($('stage') || document.body).appendChild(el);
  const saved = () => { cfg.save && cfg.save(); const f = $('kpSrlSaved'); if (f) f.textContent = 'Gespeichert ✓ ' + new Date().toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' }); srlMarks(); };
  el.addEventListener('input', ev => { const t = ev.target, D = srlData(); if (!D) return;
    if (t.dataset.g) D.motivation[t.dataset.g][+t.dataset.i] = t.value;
    else if (t.dataset.f === 'nachher') { D.motivation.nachher = t.value; el.querySelectorAll('textarea[data-f="nachher"]').forEach(x => { if (x !== t) x.value = t.value; }); }
    else if (t.dataset.f) D.emotionen[t.dataset.f] = t.value;
    saved(); });
  el.addEventListener('click', ev => {
    if (ev.target === el || ev.target.closest('#kpSrlX')) { srlClose(); return; }
    const c = ev.target.closest('.chips button'); if (!c) return; const D = srlData(); if (!D) return;
    const a = D.emotionen.ablenkung, i = +c.dataset.i, j = a.indexOf(i);
    if (j < 0) { const pos = POSITIV.includes(i); for (let k = a.length - 1; k >= 0; k--) if (POSITIV.includes(a[k]) !== pos) a.splice(k, 1); a.push(i); } else a.splice(j, 1);
    c.parentNode.querySelectorAll('button').forEach(b => b.classList.toggle('on', a.includes(+b.dataset.i))); saved(); });
}
function srlClose() { const el = $('kpSrl'); if (el) el.remove(); if (srlWasPlaying) setPlaying(true); srlWasPlaying = false; }
function srlMarks() { srlRefresh(); }
/* Knopf »Mein Lernprozess & Plan«: erscheint erst, wenn die Karte meldet, dass beide Formulare ausgefüllt sind */
/* Sobald der Plan steht (und in fertigen Maps immer): drei Schritte des Lernprozesses direkt anwählbar */
function phasen() {
  const S = steps(), lp = S.findIndex(x => x.lp), aw = S.findIndex(x => x.aw);
  const test = S.findIndex((x, i) => i > lp && x.task && !x.plan && !x.aw);
  return lp < 0 || aw < 0 || test < 0 ? null : [lp, test, aw];
}
function srlRefresh() {
  const b = $('kpLP'), g = $('kpPh'); if (!b) return;
  const on = !!(cfg.srlShow && cfg.srlShow()), P = on && g ? phasen() : null;
  b.hidden = !on || !!P; if (g) g.hidden = !P; document.body.classList.toggle('kp-mitph', !!P);
  if (P) g.querySelectorAll('button').forEach((x, k) => { const a = P[k], z = k < 2 ? P[k + 1] : Infinity; const cur = idx >= a && idx < z; x.classList.toggle('on', cur); x.setAttribute('aria-current', cur ? 'step' : 'false'); });
}
function srlButtons() {
  const top = document.querySelector('.top'), dots = $('dots'); if (!top || $('kpLP') || !cfg.srlShow) return;
  const w = document.createElement('div'); w.className = 'kp-srlbtns';
  w.innerHTML = `<button type="button" id="kpLP" hidden aria-label="Zurück zu Mein Lernprozess und Plan" title="Mein Lernprozess &amp; Plan"><img src="${srlBase()}ziel.svg" alt=""><span>Mein Plan</span></button>` +
    `<div class="kp-ph" id="kpPh" hidden role="group" aria-label="Schritte des Lernprozesses">${[['ziel', 'Planen', 'Ziele setzen und planen'], ['ueberpruefen', 'Testen', 'Programmieren und testen'], ['reagieren', 'Auswerten', 'Auswerten']].map(([i, t, l], k) => `<button type="button" data-ph="${k}" title="${l}"><img src="${srlBase()}${i}.svg" alt=""><span>${t}</span></button>`).join('')}</div>`;
  top.insertBefore(w, dots || top.querySelector('.nav'));
  $('kpLP').onclick = () => cfg.srlGo && cfg.srlGo();
  $('kpPh').onclick = ev => { const b = ev.target.closest('[data-ph]'), P = phasen(); if (b && P) go(P[+b.dataset.ph]); };
  setTimeout(srlRefresh, 400);
}
KP.srlRefresh = srlRefresh;
KP.srlOpen = srlOpen;
KP.go = (i, play) => go(i, play);
KP.solved = solved;
KP.done = () => { if (idx >= steps().length - 1) { phase = 'ende'; ui(); } };
KP.showStart = showStart;
Object.defineProperty(KP, 'idx', { get: () => idx });
root.KP = KP;
})(window);
