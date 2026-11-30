/* =====================================================================
   EvoSim – Ozobot-Evo-Objekt für Lernkarten und Simulationen
   ---------------------------------------------------------------------
   Ohne externe Bibliotheken. Einheiten: Millimeter, Sekunden, Grad.

   Modellkoordinaten (Roboter):  x = rechts, y = oben, z = vorn
   Mittelpunkt des Roboters auf dem Boden = (0,0,0), Radachse bei z = 0.

   Weltkoordinaten (Simulation, Draufsicht wie Canvas):
   x = rechts, y = unten, heading 0° = nach oben, positiv = im Uhrzeigersinn.

   Inhalt
     EvoSim.SPEC        Maße, Bauteile, Sensoren, LEDs (mit Quellenangaben)
     EvoSim.Model       3D-Geometrie (Dreiecke) inkl. LED-Farben
     EvoSim.View3D      Canvas-Renderer: Orbit-Kamera, Beschriftungen, Sensorbereiche
     EvoSim.World       Spielfeld (Papier mit Linien) + Hindernisse
     EvoSim.Bot         Fahrphysik, Sensoren lesen, OzoBlockly-nahe Befehle
     EvoSim.drawTop     Draufsicht eines Bots auf ein 2D-Canvas
   ===================================================================== */
(function (root) {
'use strict';

/* ---------------- Datenblatt ---------------- */
const SPEC = {
  size: { width: 33, length: 33.5, height: 32 },   // ca. 33,5 x 33 mm (Händlerangabe), Höhe ca. 1,25 in
  wheelRadius: 5.2, wheelTrack: 28,                // Modellannahme
  stepMm: 10,                                       // 1 step = 10 mm (OzoBlockly-Auswahlfeld)
  speeds: { slow: 15, medium: 30, fast: 45, 'very fast': 85 }, // mm/s – Modellannahme
  lineFollowSpeed: 30,                              // Voreinstellung im Block »set line-following speed«
  proximityRange: 40,                               // mm – Modellannahme
  // 12 Farben der Farbauswahl in OzoBlockly (Reihenfolge wie im Farbfeld)
  colors: {
    white: '#ffffff', yellow: '#ffff00', violet: '#8000ff', cyan: '#00ffff', lightgreen: '#80ff00', orange: '#ff8000',
    magenta: '#ff00ff', lightblue: '#0080ff', green: '#00ff00', red: '#ff0000', pink: '#ff0080', blue: '#0000ff'
  },
  colorNamesDe: {
    white: 'weiß', yellow: 'gelb', violet: 'violett', cyan: 'türkis', lightgreen: 'hellgrün', orange: 'orange',
    magenta: 'magenta', lightblue: 'hellblau', green: 'grün', red: 'rot', pink: 'rosa', blue: 'blau', black: 'schwarz'
  }
};
/* Bauteile mit Lage im Modell. dir = Blick-/Wirkrichtung (für Beschriftung und Sensorbereich). */
const PARTS = [
  { id: 'proxFL', type: 'proximity', de: 'Näherungssensor vorn links', en: 'proximity sensor left front', pos: [-7.5, 6.5, 16.1], dir: [-0.26, 0, 0.97] },
  { id: 'proxFR', type: 'proximity', de: 'Näherungssensor vorn rechts', en: 'proximity sensor right front', pos: [7.5, 6.5, 16.1], dir: [0.26, 0, 0.97] },
  { id: 'proxRL', type: 'proximity', de: 'Näherungssensor hinten links', en: 'proximity sensor left rear', pos: [-7.5, 6.5, -16.1], dir: [-0.26, 0, -0.97] },
  { id: 'proxRR', type: 'proximity', de: 'Näherungssensor hinten rechts', en: 'proximity sensor right rear', pos: [7.5, 6.5, -16.1], dir: [0.26, 0, -0.97] },
  { id: 'line', type: 'line', de: 'Liniensensoren (Reihe)', en: 'line sensors', pos: [0, 0.2, 8.5], dir: [0, -1, 0] },
  { id: 'color', type: 'color', de: 'Farbsensor', en: 'color sensor', pos: [0, 0.2, 2.5], dir: [0, -1, 0] },
  { id: 'ledTop', type: 'led', de: 'LED oben', en: 'top LED', pos: [0, 21.3, 0], dir: [0, 1, 0] },
  { id: 'ledFront', type: 'led', de: '5 LEDs vorn', en: 'front LEDs', pos: [0, 14.2, 15.7], dir: [0, 0.2, 1] },
  { id: 'speaker', type: 'part', de: 'Lautsprecher', en: 'speaker', pos: [0, 6.5, 16.4], dir: [0, 0, 1] },
  { id: 'power', type: 'part', de: 'Ein-/Aus-Taste', en: 'power button', pos: [-16.3, 9.5, 3], dir: [-1, 0, 0] },
  { id: 'usb', type: 'part', de: 'Ladebuchse (Micro-USB)', en: 'charging port', pos: [0, 3, -16.4], dir: [0, 0, -1] },
  { id: 'cpu', type: 'part', de: 'Mikroprozessor', en: 'microprocessor', pos: [-2.5, 21, -2], dir: [0, 1, 0] },
  { id: 'antenna', type: 'part', de: 'Bluetooth-Antenne', en: 'antenna', pos: [0, 21.2, 9], dir: [0, 1, 0.3] },
  { id: 'wheelL', type: 'part', de: 'Rad links (mit Motor)', en: 'wheel / motor', pos: [-14.2, 5.2, 0], dir: [-1, 0, 0] },
  { id: 'wheelR', type: 'part', de: 'Rad rechts (mit Motor)', en: 'wheel / motor', pos: [14.2, 5.2, 0], dir: [1, 0, 0] },
  { id: 'shell', type: 'part', de: 'Hülle (Polycarbonat)', en: 'polycarbonate shell', pos: [6, 29, 6], dir: [0.4, 0.8, 0.4] }
];
/* Liniensensoren: Reihe quer zur Fahrtrichtung, vor der Radachse (Anzahl nach Foto der Unterseite: 7) */
const LINE_SENSORS = [-6, -4, -2, 0, 2, 4, 6].map(x => [x, 8.5]);
const COLOR_SENSOR = [0, 2.5];
const FRONT_LED_X = [-8, -4, 0, 4, 8];

/* ---------------- Vektor-Hilfen ---------------- */
const V = {
  add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]],
  sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  mul: (a, s) => [a[0] * s, a[1] * s, a[2] * s],
  dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  norm: a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
};
const hex2rgb = h => { h = h.replace('#', ''); if (h.length === 3) h = h.split('').map(c => c + c).join(''); return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]; };
const D2R = Math.PI / 180;

/* ---------------- Geometrie ---------------- */
// Superellipse ("Squircle"): typische Grundform des Evo von oben
function squircle(t, hx, hz, n) {
  const c = Math.cos(t), s = Math.sin(t);
  return [hx * Math.sign(c) * Math.pow(Math.abs(c), 2 / n), hz * Math.sign(s) * Math.pow(Math.abs(s), 2 / n)];
}
class Builder {
  constructor() { this.tris = []; this.parts = {}; }
  part(id, color, opt = {}) {
    const p = this.parts[id] || (this.parts[id] = { id, color: hex2rgb(color), alpha: opt.alpha ?? 1, emissive: !!opt.emissive, glow: !!opt.glow, visible: true, group: opt.group || id, bias: opt.bias || 0 });
    return p;
  }
  tri(part, a, b, c) { this.tris.push({ a, b, c, part }); }
  quad(part, a, b, c, d) { this.tri(part, a, b, c); this.tri(part, a, c, d); }
  // Ringe verbinden (Ring = Liste gleich vieler Punkte, gegen den Uhrzeigersinn von oben gesehen)
  rings(part, rings, capBottom, capTop) {
    for (let r = 0; r < rings.length - 1; r++) {
      const A = rings[r], B = rings[r + 1], n = A.length;
      for (let i = 0; i < n; i++) { const j = (i + 1) % n; this.quad(part, A[i], A[j], B[j], B[i]); }
    }
    const cen = R => R.reduce((s, p) => V.add(s, p), [0, 0, 0]).map(v => v / R.length);
    if (capBottom) { const R = rings[0], c = cen(R); for (let i = 0; i < R.length; i++) this.tri(part, c, R[(i + 1) % R.length], R[i]); }
    if (capTop) { const R = rings[rings.length - 1], c = cen(R); for (let i = 0; i < R.length; i++) this.tri(part, c, R[i], R[(i + 1) % R.length]); }
  }
  // Quader (Mittelpunkt, Halbmaße), optional um y gedreht
  box(part, c, h, rotY = 0) {
    const cs = Math.cos(rotY), sn = Math.sin(rotY);
    const P = (x, y, z) => [c[0] + x * cs + z * sn, c[1] + y, c[2] - x * sn + z * cs];
    const [x, y, z] = h;
    const v = [P(-x, -y, -z), P(x, -y, -z), P(x, y, -z), P(-x, y, -z), P(-x, -y, z), P(x, -y, z), P(x, y, z), P(-x, y, z)];
    const f = [[4, 5, 6, 7], [1, 0, 3, 2], [0, 4, 7, 3], [5, 1, 2, 6], [7, 6, 2, 3], [0, 1, 5, 4]];
    f.forEach(q => this.quad(part, v[q[0]], v[q[1]], v[q[2]], v[q[3]]));
  }
  // Zylinder entlang Achse ax ('x' oder 'z' oder 'y'), Mittelpunkt c
  cyl(part, c, r, len, ax = 'x', seg = 24, capPart) {
    const ring = off => { const R = []; for (let i = 0; i < seg; i++) { const t = i / seg * 2 * Math.PI, a = Math.cos(t) * r, b = Math.sin(t) * r;
      R.push(ax === 'x' ? [c[0] + off, c[1] + a, c[2] + b] : ax === 'z' ? [c[0] + a, c[1] + b, c[2] + off] : [c[0] + a, c[1] + off, c[2] + b]); } return R; };
    const A = ring(-len / 2), B = ring(len / 2), n = seg;
    const flip = ax === 'x' || ax === 'z';
    for (let i = 0; i < n; i++) { const j = (i + 1) % n; flip ? this.quad(part, A[j], A[i], B[i], B[j]) : this.quad(part, A[i], A[j], B[j], B[i]); }
    const cp = capPart || part, cA = ax === 'x' ? [c[0] - len / 2, c[1], c[2]] : ax === 'z' ? [c[0], c[1], c[2] - len / 2] : [c[0], c[1] - len / 2, c[2]];
    const cB = ax === 'x' ? [c[0] + len / 2, c[1], c[2]] : ax === 'z' ? [c[0], c[1], c[2] + len / 2] : [c[0], c[1] + len / 2, c[2]];
    for (let i = 0; i < n; i++) { const j = (i + 1) % n;
      if (flip) { this.tri(cp, cA, A[i], A[j]); this.tri(cp, cB, B[j], B[i]); } else { this.tri(cp, cA, A[j], A[i]); this.tri(cp, cB, B[i], B[j]); } }
  }
  // flache Scheibe in Richtung n (n = Normale), für Linsen, Knöpfe
  disc(part, c, r, n, seg = 16) {
    n = V.norm(n); const u = V.norm(Math.abs(n[1]) > 0.9 ? V.cross(n, [1, 0, 0]) : V.cross(n, [0, 1, 0])), w = V.cross(n, u);
    for (let i = 0; i < seg; i++) { const t1 = i / seg * 2 * Math.PI, t2 = (i + 1) / seg * 2 * Math.PI;
      const p1 = V.add(c, V.add(V.mul(u, Math.cos(t1) * r), V.mul(w, Math.sin(t1) * r))), p2 = V.add(c, V.add(V.mul(u, Math.cos(t2) * r), V.mul(w, Math.sin(t2) * r)));
      this.tri(part, c, p2, p1); this.tri(part, c, p1, p2); }
  }
}
// Punkt auf der Außenfläche des Unterteils in Richtung (x,z) – für Bauteile an der Wand
function wallPoint(x, y, front, inset = 0) {
  const hx = 16.5 - inset, hz = 16.75 - inset, n = 4;
  // finde t so, dass squircle-x ≈ x auf Vorder-/Rückseite
  let best = null;
  for (let i = 0; i <= 400; i++) { const t = (front ? 0 : Math.PI) + (i / 400) * Math.PI; const p = squircle(t, hx, hz, n);
    if ((front && p[1] > 0) || (!front && p[1] < 0)) { const d = Math.abs(p[0] - x); if (!best || d < best.d) best = { d, p }; } }
  return [best.p[0], y, best.p[1]];
}

function buildModel() {
  const B = new Builder(), N = 56, n0 = 4;
  const shell = B.part('shell', '#dfe9f2', { alpha: 0.26, group: 'shell' });
  const inner = B.part('inner', '#e2e5e8', { group: 'inner' });
  const innerDark = B.part('innerDark', '#9aa1a8', { group: 'inner' });
  const bottom = B.part('bottom', '#1c1d20', { group: 'inner' });
  const pcb = B.part('pcb', '#eef0ec', { group: 'inner' });
  const chip = B.part('chip', '#202226', { group: 'inner', bias: 0.3 });
  const gold = B.part('gold', '#c9a24a', { group: 'inner', bias: 0.3 });
  const tire = B.part('tire', '#16171a', { group: 'wheels' });
  const hub = B.part('hub', '#f1f2f4', { group: 'wheels', bias: 1.5 });
  const sensorHousing = B.part('sensorHousing', '#f3f4f6', { group: 'inner' });
  const lens = B.part('lens', '#0d0f12', { group: 'sensors', bias: 1.5 });
  const lineSens = B.part('lineSens', '#2b2e33', { group: 'sensors', bias: 1.5 });
  const colorSens = B.part('colorSens', '#e9d36b', { group: 'sensors', bias: 1.5 });
  const mesh = B.part('mesh', '#3a3d42', { group: 'inner', bias: 1.5 });
  const button = B.part('button', '#cfd6dd', { alpha: 0.9, group: 'inner' });
  const usb = B.part('usb', '#2c2f34', { group: 'inner', bias: 1.5 });
  const antenna = B.part('antenna', '#ffffff', { group: 'inner', bias: 0.3 });
  const ledTop = B.part('ledTop', '#222222', { emissive: true, glow: true, group: 'leds', bias: 0.4 });
  const ledF = FRONT_LED_X.map((x, i) => B.part('ledFront' + i, '#222222', { emissive: true, glow: true, group: 'leds', bias: 1 }));

  /* Hülle: Unterteil (Squircle) + Kuppel */
  const ring = (y, s, n) => { const R = []; for (let i = 0; i < N; i++) { const p = squircle(i / N * 2 * Math.PI, 16.5 * s, 16.75 * s, n); R.push([p[0], y, p[1]]); } return R; };
  const R = [ring(0.8, 0.93, n0), ring(2.2, 1, n0), ring(15, 1, n0)];
  for (let k = 1; k <= 10; k++) { const ph = k / 10 * Math.PI / 2, s = Math.cos(ph) * (k === 10 ? 0.0001 : 1); R.push(ring(15 + 17 * Math.sin(ph), Math.max(s, 0.0001), n0 - 2 * Math.sin(ph))); }
  B.rings(shell, R, false, false);

  /* Bodenplatte (schwarz) */
  const bp = []; for (let i = 0; i < N; i++) { const p = squircle(i / N * 2 * Math.PI, 11.4, 15.4, n0); bp.push([p[0], 0.9, p[1]]); }
  B.rings(bottom, [bp.map(p => [p[0], 0.5, p[2]]), bp], false, false);
  { const c = [0, 0.5, 0]; const low = bp.map(p => [p[0], 0.5, p[2]]); for (let i = 0; i < N; i++) { B.tri(bottom, c, low[i], low[(i + 1) % N]); B.tri(bottom, c, low[(i + 1) % N], low[i]); } }
  /* Innenleben: hellgrauer Rahmen + Platine */
  const ir = (y, s) => { const Q = []; for (let i = 0; i < N; i++) { const p = squircle(i / N * 2 * Math.PI, 12.2 * s, 13.2 * s, 3.2); Q.push([p[0], y, p[1]]); } return Q; };
  B.rings(inner, [ir(1, 1), ir(13.5, 1), ir(18.8, 0.92)], false, true);
  B.cyl(pcb, [0, 19.6, 0], 13, 1.2, 'y', 40);
  B.box(chip, [-2.5, 20.45, -2], [2.6, 0.35, 2.6]);
  B.box(chip, [4.2, 20.4, -5.5], [1.7, 0.3, 1.2]);
  B.box(chip, [5.5, 20.4, 3], [1.4, 0.3, 1.4]);
  B.box(chip, [-6, 20.4, 5], [1, 0.3, 2]);
  for (let i = 0; i < 9; i++) { const a = (-150 + i * 12) * D2R; B.box(gold, [Math.sin(a) * 11, 20.3, Math.cos(a) * 11], [0.5, 0.15, 0.5]); }
  for (let i = 0; i < 6; i++) B.box(gold, [-5 + i * 2, 20.3, -9], [0.45, 0.15, 0.45]);
  B.box(antenna, [0, 20.7, 9], [1.4, 0.5, 0.7]);
  B.box(ledTop, [0, 20.7, 0.8], [0.9, 0.4, 0.9]);

  /* Räder (Reifen schwarz, Felge weiß) */
  [-1, 1].forEach(s => { B.cyl(tire, [s * 13.4, 5.2, 0], 5.2, 3.2, 'x', 28, tire); B.disc(hub, [s * 15.05, 5.2, 0], 3.1, [s, 0, 0], 20); });

  /* Vorder- und Rückseite: Näherungssensoren (je 2 Linsen übereinander), Lautsprecher, LEDs, USB */
  [[-7.5, true], [7.5, true], [-7.5, false], [7.5, false]].forEach(([x, front]) => {
    const p = wallPoint(x, 6.5, front, 0.9), nz = front ? 1 : -1;
    const rot = Math.atan2(p[0] / 16.5 * 0.6, 1) * (front ? 1 : -1);
    B.box(sensorHousing, [p[0], 6.5, p[2] - nz * 1.2], [2.9, 3.4, 1.4], rot);
    const dir = V.norm([Math.sin(rot) * nz, 0, Math.cos(rot) * nz]);
    [8.3, 4.7].forEach(y => B.disc(lens, [p[0] + dir[0] * 1.6, y, p[2] - nz * 1.2 + dir[2] * 1.6], 1.15, dir));
  });
  { const p = wallPoint(0, 6.5, true, 1.2); B.box(mesh, [0, 6.5, p[2] - 0.6], [2.8, 2.6, 0.6]); }
  FRONT_LED_X.forEach((x, i) => { const p = wallPoint(x, 14.2, true, 1.3); const rot = Math.atan2(x / 16.5 * 0.7, 1); B.box(ledF[i], [p[0], 14.2, p[2]], [0.9, 0.55, 0.45], rot); });
  { const p = wallPoint(0, 3, false, 1.0); B.box(usb, [0, 3, p[2] + 0.4], [3.6, 1.2, 0.6]); }
  /* Ein-/Aus-Taste links */
  B.cyl(button, [-15.9, 9.5, 3], 2.3, 1.2, 'x', 18);

  /* Unterseite: Liniensensoren und Farbsensor */
  LINE_SENSORS.forEach(([x, z]) => B.box(lineSens, [x, 0.42, z], [0.6, 0.06, 1.5]));
  B.box(colorSens, [COLOR_SENSOR[0], 0.42, COLOR_SENSOR[1]], [1, 0.06, 1]);

  return { tris: B.tris, parts: B.parts };
}

class Model {
  constructor() { const m = buildModel(); this.tris = m.tris; this.parts = m.parts; this.wheelAngle = [0, 0]; this.setTopLight('#000000'); this.setFrontLights('#000000'); }
  // LEDs: '#rrggbb' oder Farbname (OzoBlockly) oder null/'off'
  static col(c) { if (!c || c === 'off') return '#000000'; return SPEC.colors[c] || c; }
  setTopLight(c) { this._led(this.parts.ledTop, c); this.top = Model.col(c); }
  setFrontLights(c) { const a = Array.isArray(c) ? c : FRONT_LED_X.map(() => c); a.forEach((x, i) => this._led(this.parts['ledFront' + i], x)); this.front = a.map(Model.col); }
  _led(p, c) { const h = Model.col(c), rgb = hex2rgb(h); p.lit = h !== '#000000'; p.color = p.lit ? rgb : [70, 72, 76]; p.glowRgb = rgb; }
  show(group, on) { Object.values(this.parts).forEach(p => { if (p.group === group) p.visible = on; }); }
  setShellAlpha(a) { this.parts.shell.alpha = a; this.parts.shell.visible = a > 0; }
}

/* ---------------- 3D-Ansicht ---------------- */
const VIEWS = { front: [0, 8], back: [180, 8], left: [-90, 8], right: [90, 8], top: [180, 89], bottom: [0, -89], iso: [35, 28] };
class View3D {
  constructor(canvas, model, opt = {}) {
    this.cv = canvas; this.ctx = canvas.getContext('2d'); this.model = model;
    this.yaw = 35; this.pitch = 25; this.dist = 110; this.target = [0, 14, 0];
    this.labels = opt.labels ?? true; this.ranges = opt.ranges ?? false; this.highlight = null;
    this.bg = opt.bg ?? null; this.floor = opt.floor ?? true; this.floorColor = opt.floorColor || '#e2c99c'; this.floorCenter = opt.floorCenter || [0, 0]; this.floorRadius = opt.floorRadius || 58; this.grid = opt.grid || false; this.pose = null; this.f = 1.9; this.lang = opt.lang || 'de';
    this._anim = null; this._bindInput(opt.interactive !== false);
  }
  setView(name, ms = 600) { const v = typeof name === 'string' ? VIEWS[name] : name; this.animateTo(v[0], v[1], ms); }
  animateTo(yaw, pitch, ms = 600) {
    const y0 = this.yaw, p0 = this.pitch; let dy = ((yaw - y0) % 360 + 540) % 360 - 180; const t0 = performance.now();
    this._anim = () => { const k = Math.min(1, (performance.now() - t0) / ms), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      this.yaw = y0 + dy * e; this.pitch = p0 + (pitch - p0) * e; if (k >= 1) this._anim = null; };
  }
  focusPart(id) { const p = PARTS.find(q => q.id === id); if (!p) return; this.highlight = id;
    const d = p.dir; const yaw = Math.atan2(d[0], d[2]) / D2R, pitch = Math.asin(Math.max(-1, Math.min(1, d[1]))) / D2R;
    this.animateTo(Math.abs(d[1]) > 0.9 ? this.yaw : yaw, Math.max(-85, Math.min(85, pitch * 0.9 + (Math.abs(d[1]) > 0.9 ? 0 : 12))));
  }
  _bindInput(on) {
    if (!on) return; let drag = null, pinch = null;
    const cv = this.cv; cv.style.touchAction = 'none';
    cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); drag = { x: e.clientX, y: e.clientY, yaw: this.yaw, pitch: this.pitch }; this._anim = null; });
    cv.addEventListener('pointermove', e => { if (!drag) return; const k = 300 / cv.clientWidth;
      this.yaw = drag.yaw - (e.clientX - drag.x) * k; this.pitch = Math.max(-89, Math.min(89, drag.pitch + (e.clientY - drag.y) * k)); });
    const up = () => drag = null; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    cv.addEventListener('wheel', e => { e.preventDefault(); this.dist = Math.max(60, Math.min(220, this.dist * (1 + e.deltaY * 0.001))); }, { passive: false });
  }
  camera() {
    const yw = this.yaw * D2R, pt = this.pitch * D2R;
    const cam = V.add(this.target, V.mul([Math.cos(pt) * Math.sin(yw), Math.sin(pt), Math.cos(pt) * Math.cos(yw)], this.dist));
    const fwd = V.norm(V.sub(this.target, cam)); let right = V.cross([0, 1, 0], fwd); /* Modell: x = rechts des Evo bei Blick nach +z */
    if (Math.hypot(...right) < 1e-6) right = [-1, 0, 0]; right = V.norm(right); const up = V.cross(fwd, right);
    return { cam, fwd, right, up };
  }
  // Lage des Roboters in der Szene: pose = {x, z, rot} (mm, Grad um die Hochachse; rot 0 = vorn zeigt nach +z)
  tf(p) { const q = this.pose; if (!q) return p; const r = (q.rot || 0) * D2R, c = Math.cos(r), s = Math.sin(r); return [p[0] * c + p[2] * s + q.x, p[1], -p[0] * s + p[2] * c + q.z]; }
  screenOf(p) { const W = this.cv.clientWidth, H = this.cv.clientHeight; return this.project(this.tf(p), this.camera(), W, H, Math.min(W, H) * this.f); }
  project(p, C, W, H, f) { const d = V.sub(p, C.cam), z = V.dot(d, C.fwd); return [W / 2 + f * V.dot(d, C.right) / z, H / 2 - f * V.dot(d, C.up) / z, z]; }
  render() {
    if (this._anim) this._anim();
    const cv = this.cv, dpr = window.devicePixelRatio || 1, W = cv.clientWidth, H = cv.clientHeight;
    if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
    const g = this.ctx; g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
    if (this.bg) { g.fillStyle = this.bg; g.fillRect(0, 0, W, H); }
    const C = this.camera(), f = Math.min(W, H) * this.f, light = V.norm(V.add(V.mul(C.right, -0.4), V.add(V.mul(C.up, 0.7), V.mul(C.fwd, -0.6))));
    const P = p => this.project(p, C, W, H, f);
    // Boden (Tischfläche), weich auslaufend – hebt sich farblich von der Hülle ab
    if (this.floor && this.pitch > -2) { const fc = hex2rgb(this.floorColor);
      const [fx, fz] = this.floorCenter, FR = this.floorRadius;
      for (let k = 6; k >= 0; k--) { const r = FR + k * 5, s = []; for (let i = 0; i < 64; i++) { const t = i / 64 * 2 * Math.PI; s.push(P([fx + Math.cos(t) * r, 0, fz + Math.sin(t) * r])); }
        if (s.some(q => q[2] <= 1)) continue;
        g.beginPath(); s.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.closePath();
        g.fillStyle = `rgba(${fc[0]},${fc[1]},${fc[2]},${k ? 0.16 : 1})`; g.fill(); }
      if (this.grid) { g.strokeStyle = 'rgba(90,60,20,.22)'; g.lineWidth = 1; const st = this.grid;
        for (let v = -FR; v <= FR; v += st) { const h = Math.sqrt(Math.max(0, FR * FR - v * v));
          [[[fx + v, 0, fz - h], [fx + v, 0, fz + h]], [[fx - h, 0, fz + v], [fx + h, 0, fz + v]]].forEach(([a, b]) => { const A = P(a), B = P(b); if (A[2] > 1 && B[2] > 1) { g.beginPath(); g.moveTo(A[0], A[1]); g.lineTo(B[0], B[1]); g.stroke(); } }); } }
      if (this.marks) this.marks.forEach(m => { const A = P(m.a), B = P(m.b); g.strokeStyle = m.color || 'rgba(18,53,91,.8)'; g.lineWidth = m.width || 2; g.setLineDash(m.dash || []); g.beginPath(); g.moveTo(A[0], A[1]); g.lineTo(B[0], B[1]); g.stroke(); g.setLineDash([]); }); }
    // Bodenschatten
    if (this.floor && this.pitch > -2) { const s = []; for (let i = 0; i < 40; i++) { const q = squircle(i / 40 * 2 * Math.PI, 19, 19, 4); s.push(P(this.tf([q[0], 0, q[1]]))); }
      g.beginPath(); s.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.closePath(); g.fillStyle = 'rgba(70,45,10,.28)'; g.fill(); }
    // Dreiecke transformieren, Rückseiten weglassen, nach Tiefe sortieren
    const list = [];
    for (const t of this.model.tris) {
      const p = t.part; if (!p.visible) continue;
      const ta = this.tf(t.a), tb = this.tf(t.b), tc = this.tf(t.c);
      const nrm = V.cross(V.sub(tb, ta), V.sub(tc, ta)); const cen = V.mul(V.add(V.add(ta, tb), tc), 1 / 3);
      if (V.dot(nrm, V.sub(C.cam, cen)) <= 0) continue;
      const a = P(ta), b = P(tb), c = P(tc); if (a[2] <= 1 || b[2] <= 1 || c[2] <= 1) continue;
      let col = p.color;
      if (!p.emissive || !p.lit) { const nn = V.norm(nrm), lam = Math.max(0, V.dot(nn, light)); const k = 0.5 + 0.55 * lam;
        col = [Math.min(255, col[0] * k), Math.min(255, col[1] * k), Math.min(255, col[2] * k)]; }
      list.push({ a, b, c, z: (a[2] + b[2] + c[2]) / 3 - p.bias, col, alpha: p.alpha, hl: this.highlight && (p.id === this.highlight || p.group === this.highlight) });
    }
    list.sort((p, q) => q.z - p.z);
    for (const t of list) {
      g.beginPath(); g.moveTo(t.a[0], t.a[1]); g.lineTo(t.b[0], t.b[1]); g.lineTo(t.c[0], t.c[1]); g.closePath();
      const c = `rgba(${t.col[0] | 0},${t.col[1] | 0},${t.col[2] | 0},${t.alpha})`; g.fillStyle = c; g.fill();
      if (t.alpha >= 1) { g.strokeStyle = c; g.lineWidth = 0.6; g.stroke(); }
    }
    // LED-Leuchten
    Object.values(this.model.parts).forEach(p => { if (!p.glow || !p.lit || !p.visible) return;
      const ldir = p.id === 'ledTop' ? [0, 1, 0] : [0, 0.15, 1]; const ld = this.pose ? (() => { const r = (this.pose.rot || 0) * D2R; return [ldir[0] * Math.cos(r) + ldir[2] * Math.sin(r), ldir[1], -ldir[0] * Math.sin(r) + ldir[2] * Math.cos(r)]; })() : ldir;
      if (V.dot(ld, V.norm(V.sub(C.cam, this.tf([0, 14, 0])))) < 0.1 || this.pitch < -25) return;
      const pos = p.id === 'ledTop' ? [0, 21, 0.8] : (() => { const i = +p.id.slice(-1); const w = wallPoint(FRONT_LED_X[i], 14.2, true, 0.6); return w; })();
      const s = P(this.tf(pos)), r = (p.id === 'ledTop' ? 26 : 14) * f / s[2] / 8; const [R, G, Bc] = p.glowRgb;
      const gr = g.createRadialGradient(s[0], s[1], 0, s[0], s[1], r); gr.addColorStop(0, `rgba(${R},${G},${Bc},.85)`); gr.addColorStop(1, `rgba(${R},${G},${Bc},0)`);
      g.globalCompositeOperation = 'lighter'; g.fillStyle = gr; g.beginPath(); g.arc(s[0], s[1], r, 0, 7); g.fill(); g.globalCompositeOperation = 'source-over'; });
    // Sensorbereiche
    if (this.ranges) this._ranges(g, C, P);
    if (this.labels) this._labels(g, C, P, W, H);
  }
  _ranges(g, C, P) {
    PARTS.filter(p => p.type === 'proximity').forEach(p => {
      const o = p.pos, d = V.norm(p.dir), side = V.norm(V.cross(d, [0, 1, 0])), L = SPEC.proximityRange, sp = Math.tan(20 * D2R) * L;
      const tip = (a, b) => V.add(o, V.add(V.mul(d, L), V.add(V.mul(side, a * sp), [0, b * sp * 0.6, 0])));
      const q = [P(o), P(tip(-1, 0)), P(tip(0, 1)), P(tip(1, 0)), P(tip(0, -1))];
      g.fillStyle = 'rgba(255,140,40,.16)'; g.strokeStyle = 'rgba(255,140,40,.7)'; g.lineWidth = 1;
      for (let i = 1; i <= 4; i++) { const j = i % 4 + 1; g.beginPath(); g.moveTo(q[0][0], q[0][1]); g.lineTo(q[i][0], q[i][1]); g.lineTo(q[j][0], q[j][1]); g.closePath(); g.fill(); g.stroke(); }
    });
    // Abtastpunkte unten
    LINE_SENSORS.forEach(([x, z]) => { const s = P([x, -0.1, z]); g.fillStyle = 'rgba(0,200,255,.9)'; g.beginPath(); g.arc(s[0], s[1], 3, 0, 7); g.fill(); });
    { const s = P([COLOR_SENSOR[0], -0.1, COLOR_SENSOR[1]]); g.strokeStyle = 'rgba(255,220,0,.95)'; g.lineWidth = 2; g.beginPath(); g.arc(s[0], s[1], 5, 0, 7); g.stroke(); }
  }
  _labels(g, C, P, W, H) {
    const items = [];
    for (const p of PARTS) {
      const s = P(p.pos), facing = V.dot(V.norm(p.dir), V.norm(V.sub(C.cam, p.pos)));
      if (facing < -0.05 && p.id !== this.highlight) continue;
      items.push({ p, s, facing });
    }
    g.font = '600 12px system-ui, sans-serif'; g.textBaseline = 'middle';
    // Beschriftungen nach außen schieben, dann vertikal entzerren
    const cx = W / 2, cy = H / 2;
    items.forEach(it => { const dx = it.s[0] - cx, dy = it.s[1] - cy, side = dx < 0 ? -1 : 1;
      it.side = side; it.lx = side < 0 ? 12 : W - 12; it.ly = it.s[1] + dy * 0.15; it.text = this.lang === 'en' ? it.p.en : it.p.de; it.w = g.measureText(it.text).width + 16; });
    [-1, 1].forEach(side => { const col = items.filter(i => i.side === side).sort((a, b) => a.ly - b.ly); let last = -1e9;
      col.forEach(i => { i.ly = Math.max(i.ly, last + 24); last = i.ly; });
      const over = last - (H - 14); if (over > 0) col.forEach(i => i.ly -= over); });
    items.forEach(({ p, s, side, lx, ly, text, w, facing }) => {
      const hl = this.highlight === p.id, dim = facing < 0.15 && !hl;
      const x0 = side < 0 ? lx : lx - w; g.globalAlpha = dim ? 0.45 : 1;
      g.strokeStyle = hl ? '#ffb000' : 'rgba(20,35,58,.75)'; g.lineWidth = hl ? 2 : 1.2;
      g.beginPath(); g.moveTo(s[0], s[1]); g.lineTo(side < 0 ? x0 + w : x0, ly); g.stroke();
      g.fillStyle = hl ? '#ffb000' : '#14233a'; g.beginPath(); g.arc(s[0], s[1], 2.6, 0, 7); g.fill();
      g.fillStyle = hl ? '#ffc928' : 'rgba(255,255,255,.94)'; g.strokeStyle = 'rgba(20,35,58,.25)'; g.lineWidth = 1;
      const r = 9; g.beginPath(); g.roundRect ? g.roundRect(x0, ly - 11, w, 22, r) : g.rect(x0, ly - 11, w, 22); g.fill(); g.stroke();
      g.fillStyle = '#14233a'; g.fillText(text, x0 + 8, ly + 0.5); g.globalAlpha = 1;
    });
  }
}

/* ---------------- Welt (Spielfeld) ---------------- */
class World {
  // width/height in mm; paper = Canvas, auf das mit Weltkoordinaten (1 px = 1/res mm) gemalt wird
  constructor(width, height, res = 2) {
    this.w = width; this.h = height; this.res = res; this.obstacles = [];
    this.paper = document.createElement('canvas'); this.paper.width = width * res; this.paper.height = height * res;
    this.pg = this.paper.getContext('2d', { willReadFrequently: true }); this.pg.scale(res, res);
    this.pg.fillStyle = '#ffffff'; this.pg.fillRect(0, 0, width, height); this._data = null;
  }
  draw(fn) { fn(this.pg); this._data = null; }              // z. B. world.draw(g => { g.lineWidth = 5; ... })
  line(points, color = '#000000', width = 5) { this.draw(g => { g.strokeStyle = color; g.lineWidth = width; g.lineCap = g.lineJoin = 'round'; g.beginPath(); points.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); }); }
  addObstacle(o) { this.obstacles.push(o); return o; }       // {type:'circle',x,y,r} oder {type:'rect',x,y,w,h}
  pixel(x, y) { if (!this._data) this._data = this.pg.getImageData(0, 0, this.paper.width, this.paper.height).data;
    const px = Math.round(x * this.res), py = Math.round(y * this.res); if (px < 0 || py < 0 || px >= this.paper.width || py >= this.paper.height) return [255, 255, 255];
    const i = (py * this.paper.width + px) * 4, d = this._data; return [d[i], d[i + 1], d[i + 2]]; }
  // Farbe als Name: 'white', 'black' oder eine der 12 OzoBlockly-Farben
  colorAt(x, y) { const c = this.pixel(x, y); return World.classify(c); }
  static classify(c) {
    const mx = Math.max(...c), mn = Math.min(...c);
    if (mx < 70) return 'black'; if (mn > 200) return 'white';
    let best = 'white', bd = 1e9; for (const [n, h] of Object.entries(SPEC.colors)) { if (n === 'white') continue; const r = hex2rgb(h), d = (r[0] - c[0]) ** 2 + (r[1] - c[1]) ** 2 + (r[2] - c[2]) ** 2; if (d < bd) { bd = d; best = n; } }
    return best;
  }
  // Abstand vom Punkt in Richtung (dx,dy) bis zum nächsten Hindernis oder Rand (null = nichts in Reichweite)
  ray(x, y, dx, dy, max) {
    let best = null; const hit = t => { if (t >= 0 && t <= max && (best === null || t < best)) best = t; };
    for (const o of this.obstacles) {
      if (o.type === 'circle') { const fx = x - o.x, fy = y - o.y, b = fx * dx + fy * dy, c = fx * fx + fy * fy - o.r * o.r, D = b * b - c; if (D >= 0) hit(-b - Math.sqrt(D)); }
      else { const t = []; [[o.x, 'x'], [o.x + o.w, 'x'], [o.y, 'y'], [o.y + o.h, 'y']].forEach(([v, ax]) => {
        const s = ax === 'x' ? (dx ? (v - x) / dx : -1) : (dy ? (v - y) / dy : -1); if (s < 0) return; const px = x + dx * s, py = y + dy * s;
        if (px >= o.x - 1e-6 && px <= o.x + o.w + 1e-6 && py >= o.y - 1e-6 && py <= o.y + o.h + 1e-6) hit(s); }); }
    }
    return best;
  }
}

/* ---------------- Bot (Fahrphysik, Sensoren, Befehle) ---------------- */
class Bot {
  constructor(world, opt = {}) {
    this.world = world; this.x = opt.x ?? 100; this.y = opt.y ?? 100; this.heading = opt.heading ?? 0;
    this.vl = 0; this.vr = 0; this.top = '#000000'; this.front = FRONT_LED_X.map(() => '#000000');
    this.queue = Promise.resolve(); this._task = null; this.model = opt.model || null; this.lineSpeed = SPEC.lineFollowSpeed;
  }
  /* --- Koordinaten --- */
  toWorld(mx, mz) { const h = this.heading * D2R, c = Math.cos(h), s = Math.sin(h); return [this.x + mx * c + mz * s, this.y + mx * s - mz * c]; }
  dirWorld(dx, dz) { const h = this.heading * D2R, c = Math.cos(h), s = Math.sin(h); return [dx * c + dz * s, dx * s - dz * c]; }
  /* --- Sensoren --- */
  readLineSensors() { return LINE_SENSORS.map(([mx, mz]) => { let dark = 0; [[0, 0], [-0.6, 0], [0.6, 0]].forEach(([ox, oz]) => { const p = this.toWorld(mx + ox, mz + oz), c = this.world.pixel(p[0], p[1]); dark += 1 - (c[0] + c[1] + c[2]) / 765; }); return +(dark / 3).toFixed(2); }); }
  surfaceColor() { const p = this.toWorld(COLOR_SENSOR[0], COLOR_SENSOR[1]); return this.world.colorAt(p[0], p[1]); }
  lineColor() { const v = this.readLineSensors(), i = v.indexOf(Math.max(...v)); if (v[i] < 0.3) return null; const p = this.toWorld(LINE_SENSORS[i][0], LINE_SENSORS[i][1]); return this.world.colorAt(p[0], p[1]); }
  // Näherungssensor: 'left front' | 'right front' | 'left rear' | 'right rear' → 0 (frei) … 100 (berührt) – Modellannahme
  readProximity(which) {
    const id = { 'left front': 'proxFL', 'right front': 'proxFR', 'left rear': 'proxRL', 'right rear': 'proxRR' }[which] || which;
    const s = PARTS.find(p => p.id === id), o = this.toWorld(s.pos[0], s.pos[2]); let d = null;
    [-12, 0, 12].forEach(a => { const ca = Math.cos(a * D2R), sa = Math.sin(a * D2R), dx = s.dir[0] * ca + s.dir[2] * sa, dz = -s.dir[0] * sa + s.dir[2] * ca;
      const w = this.dirWorld(dx, dz), t = this.world.ray(o[0], o[1], w[0], w[1], SPEC.proximityRange); if (t !== null && (d === null || t < d)) d = t; });
    return d === null ? 0 : Math.round((1 - d / SPEC.proximityRange) * 100);
  }
  objectInFront(th = 10) { return Math.max(this.readProximity('left front'), this.readProximity('right front')) > th; }
  objectBehind(th = 10) { return Math.max(this.readProximity('left rear'), this.readProximity('right rear')) > th; }
  sensors() { return { line: this.readLineSensors(), surface: this.surfaceColor(), lineColor: this.lineColor(),
    proximity: { 'left front': this.readProximity('left front'), 'right front': this.readProximity('right front'), 'left rear': this.readProximity('left rear'), 'right rear': this.readProximity('right rear') } }; }
  /* --- Lichter --- */
  setTopLight(c) { this.top = Model.col(c); if (this.model) this.model.setTopLight(c); }
  setFrontLights(c) { const a = Array.isArray(c) ? c : FRONT_LED_X.map(() => c); this.front = a.map(Model.col); if (this.model) this.model.setFrontLights(a); }
  /* --- Physik: in jedem Frame aufrufen --- */
  update(dt) {
    if (this._task) this._task(dt);
    const v = (this.vl + this.vr) / 2, w = (this.vl - this.vr) / SPEC.wheelTrack;
    this.heading = (this.heading + w * dt / D2R + 360) % 360;
    const f = this.dirWorld(0, 1); this.x += f[0] * v * dt; this.y += f[1] * v * dt;
    if (this.model) { this.model.wheelAngle[0] += this.vl * dt / SPEC.wheelRadius; this.model.wheelAngle[1] += this.vr * dt / SPEC.wheelRadius; }
  }
  /* --- Befehle (geben Promises zurück, werden nacheinander ausgeführt) --- */
  _run(fn) { this.queue = this.queue.then(() => new Promise(res => fn(res))); return this.queue; }
  speed(s) { return typeof s === 'number' ? s : SPEC.speeds[s || 'medium']; }
  move(mm, speed = 'medium') { return this._run(done => { const v = this.speed(speed) * Math.sign(mm); let left = Math.abs(mm);
    this._task = dt => { const step = Math.abs(v) * dt; left -= step; if (left <= 0) { this.vl = this.vr = 0; this._task = null; done(); } else { this.vl = this.vr = v; } }; }); }
  moveSteps(n, dir = 'forward', speed = 'medium') { return this.move(n * SPEC.stepMm * (dir === 'backward' ? -1 : 1), speed); }
  rotate(deg, speed = 'medium') { return this._run(done => { const v = this.speed(speed), sg = Math.sign(deg); let left = Math.abs(deg) * D2R * SPEC.wheelTrack / 2;
    this._task = dt => { left -= v * dt; if (left <= 0) { this.vl = this.vr = 0; this._task = null; done(); } else { this.vl = v * sg; this.vr = -v * sg; } }; }); }
  wait(s) { return this._run(done => { let t = s; this._task = dt => { t -= dt; this.vl = this.vr = 0; if (t <= 0) { this._task = null; done(); } }; }); }
  // Linie folgen bis Kreuzung/Linienende (vereinfachter Regler über die Liniensensoren)
  followLine(maxMm = 2000, opt = {}) { return this._run(done => { let travelled = 0, lost = 0;
    this._task = dt => { if (opt.stopIf && opt.stopIf(this)) { this.vl = this.vr = 0; this._task = null; done('stopped'); return; }
      const v = this.readLineSensors(), sum = v.reduce((a, b) => a + b, 0);
      if (sum < 0.5) { lost += dt; if (lost > 0.15) { this.vl = this.vr = 0; this._task = null; done('line end'); return; } }
      else lost = 0;
      const err = sum > 0.5 ? v.reduce((a, b, i) => a + b * LINE_SENSORS[i][0], 0) / sum : 0;
      const wide = !opt.ignoreIntersections && v.filter(x => x > 0.5).length >= 6;
      if (wide && travelled > 15) { this.vl = this.vr = 0; this._task = null; done('intersection'); return; }
      const sp = this.lineSpeed, k = 7; this.vl = sp + k * err; this.vr = sp - k * err; travelled += sp * dt;
      const lc = this.lineColor(); if (lc && lc !== 'white') this.setTopLight(lc === 'black' ? '#00c8c8' : lc);
      if (travelled > maxMm) { this.vl = this.vr = 0; this._task = null; done('max'); } }; }); }
  stop() { this._task = null; this.vl = this.vr = 0; this.queue = Promise.resolve(); }
}

/* ---------------- Draufsicht (2D) ---------------- */
function drawTop(g, bot, opt = {}) {
  const s = opt.scale || 1, showSensors = opt.sensors !== false;
  g.save(); g.translate(bot.x * s, bot.y * s); g.rotate(bot.heading * D2R); g.scale(s, s);
  // Modell: +z (vorn) zeigt im Canvas nach oben → Punkt (mx, mz) = (mx, -mz)
  const path = (hx, hz, n) => { g.beginPath(); for (let i = 0; i <= 64; i++) { const p = squircle(i / 64 * 2 * Math.PI, hx, hz, n); i ? g.lineTo(p[0], -p[1]) : g.moveTo(p[0], -p[1]); } g.closePath(); };
  if (showSensors && opt.ranges) { PARTS.filter(p => p.type === 'proximity').forEach(p => { const L = SPEC.proximityRange, a = Math.atan2(p.dir[0], p.dir[2]);
    g.save(); g.translate(p.pos[0], -p.pos[2]); g.rotate(a); g.fillStyle = 'rgba(255,140,40,.13)'; g.strokeStyle = 'rgba(255,140,40,.55)'; g.lineWidth = 0.5;
    g.beginPath(); g.moveTo(0, 0); g.lineTo(-Math.tan(20 * D2R) * L, -L); g.lineTo(Math.tan(20 * D2R) * L, -L); g.closePath(); g.fill(); g.stroke(); g.restore(); }); }
  g.fillStyle = 'rgba(0,0,0,.15)'; path(17.5, 17.8, 4); g.fill();
  g.fillStyle = '#1e2024'; [-1, 1].forEach(sg => g.fillRect(sg * 13.4 - 1.6, -5.2, 3.2, 10.4));
  g.fillStyle = 'rgba(214,226,238,.85)'; g.strokeStyle = '#7d8a99'; g.lineWidth = 0.6; path(16.5, 16.75, 4); g.fill(); g.stroke();
  g.fillStyle = '#eef0ec'; g.beginPath(); g.arc(0, 0, 13, 0, 7); g.fill(); g.strokeStyle = '#c8ccd0'; g.stroke();
  // vorne: LEDs
  FRONT_LED_X.forEach((x, i) => { const w = wallPoint(x, 14, true, 1.3); g.fillStyle = bot.front[i] !== '#000000' ? bot.front[i] : '#5a5e64'; g.fillRect(w[0] - 1, -w[2] - 0.6, 2, 1.2); });
  // Näherungssensoren
  g.fillStyle = '#f3f4f6'; g.strokeStyle = '#8a96a3'; g.lineWidth = 0.4;
  [[-7.5, 1], [7.5, 1], [-7.5, -1], [7.5, -1]].forEach(([x, sg]) => { g.fillRect(x - 2.9, -sg * 15.2 - 1.2, 5.8, 2.4); g.strokeRect(x - 2.9, -sg * 15.2 - 1.2, 5.8, 2.4); });
  // obere LED
  if (bot.top !== '#000000') { const gr = g.createRadialGradient(0, -0.8, 0, 0, -0.8, 9); gr.addColorStop(0, bot.top); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.beginPath(); g.arc(0, -0.8, 9, 0, 7); g.fill(); }
  g.fillStyle = bot.top !== '#000000' ? bot.top : '#4a4e54'; g.fillRect(-1, -1.8, 2, 2);
  // Abtastpunkte (Unterseite)
  if (showSensors) { LINE_SENSORS.forEach(([x, z]) => { g.fillStyle = 'rgba(0,170,230,.9)'; g.beginPath(); g.arc(x, -z, 0.7, 0, 7); g.fill(); });
    g.strokeStyle = 'rgba(230,180,0,.95)'; g.lineWidth = 0.5; g.beginPath(); g.arc(COLOR_SENSOR[0], -COLOR_SENSOR[1], 1.2, 0, 7); g.stroke(); }
  // Richtungsmarke
  g.fillStyle = '#12355b'; g.beginPath(); g.moveTo(0, -11.5); g.lineTo(-2.2, -8); g.lineTo(2.2, -8); g.closePath(); g.fill();
  g.restore();
}

root.EvoSim = { SPEC, PARTS, LINE_SENSORS, COLOR_SENSOR, FRONT_LED_X, Model, View3D, World, Bot, drawTop, VIEWS, squircle };
})(typeof window !== 'undefined' ? window : globalThis);
