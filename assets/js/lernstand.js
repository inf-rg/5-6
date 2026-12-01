/* Lernstand-Speicher der OzoBlockly-Lernkarten (gemeinsam für alle Seiten).
   - Eigener Präfix für den Speicherschlüssel, weil sich alle Projekte unter inf-rg.github.io
     denselben Browser-Speicher teilen. Alte Schlüssel werden einmalig übernommen.
   - »Sichern & abmelden« für geteilte iPads: erst Datei sichern, dann Lernstand vom Gerät löschen.
   - Kurzer Datenschutzhinweis im Menü.
   Klassisches Skript, keine Module. */
(function () {
  'use strict';
  var P = 'inf-rg-5-6:';
  var KEY = P + 'lernstand', TEMPO = P + 'tempo';
  var OLD = { 'ozobot-lernstand': KEY, 'ozobot-lernkarten:tempo': TEMPO };

  /* Einmalige Übernahme der alten Schlüssel */
  try {
    Object.keys(OLD).forEach(function (o) {
      var v = localStorage.getItem(o);
      if (v === null) return;
      if (localStorage.getItem(OLD[o]) === null) localStorage.setItem(OLD[o], v);
      localStorage.removeItem(o);
    });
  } catch (e) {}

  function clearAll() {
    try {
      var del = [];
      for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (k && k.indexOf(P) === 0) del.push(k); }
      del.forEach(function (k) { localStorage.removeItem(k); });
    } catch (e) {}
  }

  /* CSS für die Zusätze im Menü (#cards) */
  var css = '#cards{max-height:calc(100vh - 64px);overflow-y:auto;overscroll-behavior:contain}'
    + '#cards a{padding-top:5px!important;padding-bottom:5px!important}'
    + '#cards .lsreset{display:inline-block;vertical-align:middle}'
    + '#cards .lsout{float:right;margin:2px 4px 0;min-height:32px;padding:0 12px;border:2px solid #12355b;border-radius:9px;background:#fff;color:#12355b;font:800 13.5px Nunito,sans-serif;cursor:pointer}'
    + '#cards .lsout.armed{background:#a33;border-color:#a33;color:#fff}'
    + '#cards .lsdsg{clear:both;margin:6px 8px 2px;padding-top:6px;border-top:1px solid #e3e9f0;font:700 11.5px/1.35 Nunito,sans-serif;color:#5b6f86}'
    + '#cards .lsdsg a{display:inline!important;padding:0!important;color:#12355b;text-decoration:underline;font-weight:800;font-size:11.5px!important}';
  try { var st = document.createElement('style'); st.textContent = css; (document.head || document.documentElement).appendChild(st); } catch (e) {}

  var armed = false, timer = 0;
  function footer(prefix) {
    return '<button type="button" id="lsOut" class="lsout' + (armed ? ' armed' : '') + '">' + (armed ? 'Jetzt abmelden' : 'Sichern &amp; abmelden') + '</button>'
      + '<div class="lsdsg">&#128274; Dein Lernstand bleibt nur auf diesem Gerät und wird nirgendwohin geschickt. <a href="' + (prefix || '') + 'datenschutz.html" target="_top">Datenschutz</a></div>';
  }
  /* Erster Tipp: Datei sichern. Zweiter Tipp (innerhalb von 60 s): löschen und zur Startseite. */
  function logout(save, render, home) {
    if (!armed) {
      armed = true; clearTimeout(timer); timer = setTimeout(function () { armed = false; }, 60000);
      try { save(); } catch (e) {}
      render('Lernstand als Datei gesichert. Prüfe, ob die Datei da ist. Tippe dann auf „Jetzt abmelden“. Danach ist dein Lernstand nicht mehr auf diesem Gerät.');
      return;
    }
    armed = false; clearTimeout(timer);
    LSX.off = true; clearAll();
    location.replace((home || 'index.html') + '?abgemeldet');
  }
  window.LSX = { KEY: KEY, TEMPO: TEMPO, PREFIX: P, clearAll: clearAll, footer: footer, logout: logout, off: false,
    disarm: function () { armed = false; clearTimeout(timer); } };
})();
