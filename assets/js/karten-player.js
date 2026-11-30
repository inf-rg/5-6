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
    w.innerHTML = phase === 'ende' ? `Weiter zur nächsten Karte ${ICON.play}` : `Weiter ${ICON.play}`;
  }
}
function go(i, play = true) {
  const S = steps();
  idx = Math.max(0, Math.min(S.length - 1, i));
  const s = S[idx], k = kindOf(s);
  const t = cfg.bump(); runTok = t;
  $('stn').textContent = `Schritt ${idx + 1} von ${S.length}`; $('sth').textContent = s.h; $('stx').textContent = s.x;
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
  try { const v = parseFloat(localStorage.getItem('ozobot-lernkarten:tempo')); const T = TEMPI.find(x => x[0] === v); if (T) tempo = T[0]; } catch (e) {}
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
    tb.onclick = () => { const i = TEMPI.findIndex(x => x[0] === tempo); tempo = TEMPI[(i + 1) % TEMPI.length][0]; try { localStorage.setItem('ozobot-lernkarten:tempo', tempo); } catch (e) {} showT(); };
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
    if (e.key === ' ') { e.preventDefault(); togglePlay(); }
    else if (e.key === 'ArrowRight') { if (started) go(idx + 1); }
    else if (e.key === 'ArrowLeft') { if (started) go(idx - 1); }
  });
  setPlaying(false); $('stage') && $('stage').classList.add('kp-paused');
  return KP;
};
KP.go = (i, play) => go(i, play);
KP.solved = solved;
KP.done = () => { if (idx >= steps().length - 1) { phase = 'ende'; ui(); } };
KP.showStart = showStart;
Object.defineProperty(KP, 'idx', { get: () => idx });
root.KP = KP;
})(window);
