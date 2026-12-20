'use strict';
// ================= WORLD: Arroyo Seco County, Texas =================
const WORLD = { W: 8000, H: 8000 };
const BRIDGE_X = 5200;
function riverY(x) { return 7250 + Math.sin(x / 600) * 70 + Math.sin(x / 170 + 1) * 18; }
function inWater(x, y, r) {
  const ry = riverY(x);
  if (Math.abs(y - ry) < 42 + (r || 0) * 0.3) return Math.abs(x - BRIDGE_X) > 32 - (r || 0);
  return false;
}

const ROADS = [
  { name: 'Hwy 90', type: 'asphalt', w: 58, pts: [[-100, 2990], [1200, 3002], [2000, 3000], [3000, 2994], [3800, 3000], [5200, 3000], [6200, 3008], [7200, 3000], [8100, 2990]] },
  { type: 'dirt', w: 30, pts: [[1520, 1880], [1560, 2300], [1800, 2700], [2000, 2985]] },
  { name: 'FM 2627', type: 'asphalt', w: 46, pts: [[4400, 3020], [4500, 3600], [4700, 4300], [4900, 5200], [5100, 6300], [5200, 6950], [5200, 7480], [5180, 7820]] },
  { type: 'dirt', w: 28, pts: [[2000, 3015], [1900, 3700], [1600, 4500], [1400, 5300], [1330, 5900]] },
  { type: 'dirt', w: 26, pts: [[1600, 4500], [2300, 4600], [2880, 4620]] },
  { type: 'dirt', w: 24, pts: [[6250, 2985], [6400, 2400], [6480, 1900]] },
];
const ROAD_SEGS = [];
ROADS.forEach(r => { for (let i = 0; i < r.pts.length - 1; i++) ROAD_SEGS.push({ a: r.pts[i], b: r.pts[i + 1], w: r.w, type: r.type }); });
function segDist(px, py, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy;
  let t = l ? ((px - ax) * dx + (py - ay) * dy) / l : 0; t = clamp(t, 0, 1);
  return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
}
function roadAt(x, y) {
  for (const s of ROAD_SEGS) if (segDist(x, y, s.a[0], s.a[1], s.b[0], s.b[1]) < s.w / 2 + 4) return s.type;
  if (Math.abs(x - BRIDGE_X) < 34 && Math.abs(y - riverY(x)) < 60) return 'asphalt';
  return null;
}
function distRoad(x, y) { let m = 1e9; for (const s of ROAD_SEGS) m = Math.min(m, segDist(x, y, s.a[0], s.a[1], s.b[0], s.b[1]) - s.w / 2); return m; }

const MESAS = [[800, 800, 260], [3000, 1200, 320], [2600, 2050, 170], [5600, 2000, 220], [7400, 2200, 300], [3600, 5600, 350],
  [6300, 5400, 280], [7200, 6400, 260], [2300, 6800, 300], [600, 4000, 240], [7500, 800, 250], [3400, 3900, 180], [5850, 4200, 150],
  [4000, 1700, 200], [900, 2700, 170], [6900, 4700, 190], [2800, 5500, 200], [7700, 3600, 200], [500, 6800, 260], [4100, 6600, 220]];
function mesaR(m, a) { return m[2] * (0.86 + 0.14 * Noise.n2(Math.cos(a) * 2 + m[0], Math.sin(a) * 2 + m[1]) + 0.05 * Math.sin(a * 7 + m[0])); }

// ---- buildings ----
const BUILDINGS = [
  { id: 'home', x: 1440, y: 1740, w: 150, h: 100, door: 's', roof: '#6b5a48', floor: '#5d4a38', label: 'Rennick Place', lit: 1 },
  { id: 'shed', x: 1630, y: 1760, w: 70, h: 60, door: 'w', roof: '#7a6a55', floor: '#4a3a2a' },
  { id: 'sheriff', x: 3940, y: 2790, w: 190, h: 130, door: 's', roof: '#5d5648', floor: '#6a6255', label: "SHERIFF", lit: 1 },
  { id: 'diner', x: 4190, y: 2800, w: 170, h: 115, door: 's', roof: '#8a4a3a', floor: '#a89a80', label: "ROSA'S", lit: 1 },
  { id: 'store', x: 4420, y: 2795, w: 160, h: 120, door: 's', roof: '#6a6a5a', floor: '#7a6a50', label: 'KAEL GEN. STORE', lit: 1 },
  { id: 'bar', x: 4640, y: 2805, w: 160, h: 110, door: 's', roof: '#3e3a34', floor: '#4a3426', label: 'THE LAST DROP', lit: 1 },
  { id: 'church', x: 4290, y: 3100, w: 120, h: 180, door: 'n', roof: '#c8bca6', floor: '#8a7a62', label: 'OUR LADY', lit: 1, cross: 1 },
  { id: 'fillup', x: 3690, y: 3110, w: 120, h: 80, door: 'n', roof: '#a03a2a', floor: '#7a7060', label: 'FILL-UP', lit: 1 },
  { id: 'house1', x: 4560, y: 3110, w: 100, h: 80, door: 'n', roof: '#7a6040', floor: '#5a4a3a', lit: 1 },
  { id: 'house2', x: 4720, y: 3130, w: 110, h: 80, door: 'n', roof: '#5a6a6a', floor: '#5a4a3a' },
  { id: 'pruitt', x: 4920, y: 3110, w: 120, h: 90, door: 'n', roof: '#6a5040', floor: '#5a4a3a', lit: 1 },
  { id: 'house3', x: 3480, y: 2800, w: 100, h: 80, door: 's', roof: '#6a5a4a', floor: '#5a4a3a' },
  { id: 'moteloffice', x: 6420, y: 3090, w: 90, h: 80, door: 'n', roof: '#2f6464', floor: '#8a7a6a', label: 'STARLITE', lit: 1 },
  { id: 'hollister', x: 2900, y: 4560, w: 160, h: 110, door: 'w', roof: '#5a4a3a', floor: '#4a3a2a', label: 'HOLLISTER', lit: 1 },
  { id: 'barn', x: 3110, y: 4520, w: 140, h: 160, door: 'w', roof: '#7a3a2a', floor: '#4a3a2a' },
  { id: 'mine1', x: 1200, y: 5900, w: 90, h: 70, door: 'e', roof: '#4a4038', floor: '#3a3028' },
  { id: 'mine2', x: 1440, y: 5960, w: 70, h: 60, door: 'w', roof: '#4a4038', floor: '#3a3028' },
  { id: 'customs', x: 5250, y: 6990, w: 60, h: 50, door: 'w', roof: '#5a5a5a', floor: '#6a6a6a', lit: 1 },
  { id: 'cantina', x: 4980, y: 7600, w: 130, h: 100, door: 'e', roof: '#b08060', floor: '#7a5a40', label: 'CANTINA', lit: 1 },
  { id: 'adobe1', x: 5300, y: 7560, w: 100, h: 80, door: 'w', roof: '#b89070', floor: '#7a5a40', lit: 1 },
  { id: 'adobe2', x: 5280, y: 7720, w: 110, h: 90, door: 'w', roof: '#a88060', floor: '#7a5a40' },
  { id: 'chapel', x: 5030, y: 7780, w: 80, h: 110, door: 'n', roof: '#d8c8b0', floor: '#8a7a62', cross: 1 },
];
for (let i = 0; i < 6; i++) BUILDINGS.push({ id: 'room' + (i + 1), x: 6080 + i * 54, y: 3090, w: 54, h: 90, door: 'n', roof: '#2f6464', floor: '#7a6e60', lit: i === 5 || i === 1 ? 1 : 0, room: i + 1 });
const BLD = {}; BUILDINGS.forEach(b => BLD[b.id] = b);

const WALLS = [];
(function buildWalls() {
  const T = 8, g = 36;
  for (const b of BUILDINGS) {
    const sides = { n: [b.x, b.y, b.w, T], s: [b.x, b.y + b.h - T, b.w, T], w: [b.x, b.y, T, b.h], e: [b.x + b.w - T, b.y, T, b.h] };
    for (const k in sides) {
      const [x, y, w, h] = sides[k];
      if (k !== b.door) { WALLS.push({ x, y, w, h, b }); continue; }
      if (k === 'n' || k === 's') { const p = (w - g) / 2; WALLS.push({ x, y, w: p, h, b }, { x: x + p + g, y, w: p, h, b }); }
      else { const p = (h - g) / 2; WALLS.push({ x, y, w, h: p, b }, { x, y: y + p + g, w, h: p, b }); }
    }
  }
})();
function doorPos(b, out) {
  out = out == null ? 22 : out;
  const cx = b.x + b.w / 2, cy = b.y + b.h / 2;
  return b.door === 'n' ? { x: cx, y: b.y - out } : b.door === 's' ? { x: cx, y: b.y + b.h + out } : b.door === 'w' ? { x: b.x - out, y: cy } : { x: b.x + b.w + out, y: cy };
}
function inside(b, x, y, m) { m = m || 0; return x > b.x + m && x < b.x + b.w - m && y > b.y + m && y < b.y + b.h - m; }
function buildingAt(x, y) { for (const b of BUILDINGS) if (inside(b, x, y)) return b; return null; }

// interior furniture: [dx, dy, w, h, color]
const FURN = {
  home: [[10, 10, 40, 26, '#7a6a5a'], [100, 12, 36, 20, '#3a3a3a'], [60, 50, 30, 22, '#6a4a2a'], [12, 60, 30, 26, '#8a6a4a']],
  diner: [[10, 14, 150, 14, '#6a3a2a'], [14, 70, 30, 24, '#8a2a2a'], [62, 70, 30, 24, '#8a2a2a'], [112, 70, 30, 24, '#8a2a2a']],
  store: [[14, 12, 130, 10, '#5a4a3a'], [14, 40, 10, 50, '#5a4a3a'], [60, 40, 10, 50, '#5a4a3a'], [104, 40, 10, 50, '#5a4a3a']],
  bar: [[10, 12, 100, 14, '#4a2a1a'], [30, 60, 20, 20, '#5a3a2a'], [90, 60, 20, 20, '#5a3a2a'], [130, 14, 20, 30, '#7a5a3a']],
  sheriff: [[20, 20, 50, 26, '#5a4a3a'], [100, 20, 40, 22, '#5a4a3a'], [140, 70, 40, 50, '#2a2a2a']],
  church: [[20, 120, 80, 12, '#c8b890'], [18, 30, 34, 8, '#5a3a2a'], [68, 30, 34, 8, '#5a3a2a'], [18, 50, 34, 8, '#5a3a2a'], [68, 50, 34, 8, '#5a3a2a'], [18, 70, 34, 8, '#5a3a2a'], [68, 70, 34, 8, '#5a3a2a'], [18, 90, 34, 8, '#5a3a2a'], [68, 90, 34, 8, '#5a3a2a']],
  fillup: [[14, 50, 60, 12, '#6a5a4a'], [86, 14, 20, 40, '#4a6a6a']],
  cantina: [[14, 10, 12, 80, '#5a3a2a'], [60, 30, 20, 20, '#6a4a2a'], [60, 66, 20, 20, '#6a4a2a']],
  hollister: [[14, 14, 40, 26, '#5a4a3a'], [100, 60, 40, 30, '#6a4a2a']],
};
for (let i = 1; i <= 6; i++) FURN['room' + i] = [[10, 40, 34, 40, '#b8aa90'], [12, 42, 30, 10, '#e8e0d0']];

// ---- static objects with collision ----
const STATICS = [
  { id: 'windmill', x: 1680, y: 1560, r: 12 },
  { id: 'tank', x: 1750, y: 1615, r: 40 },
  { id: 'wreck', x: 6600, y: 1300, r: 46 },
  { id: 'pump1', x: 3735, y: 3070, r: 9 }, { id: 'pump2', x: 3790, y: 3070, r: 9 },
  { id: 'barrel', x: 1615, y: 1885, r: 9 },
  { id: 'headframe', x: 1330, y: 5840, r: 20 },
];
const LAMPS = [];
for (let x = 3600; x <= 5100; x += 230) LAMPS.push({ x, y: (x / 230 | 0) % 2 ? 2955 : 3045 });
LAMPS.push({ x: 6260, y: 3050 }, { x: 6480, y: 3050 }, { x: 5180, y: 7120 }, { x: 5220, y: 7400 });
const GRAVES = [];
for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) GRAVES.push({ x: 4300 + i * 30 + (j % 2) * 8, y: 3310 + j * 28 });

const LOCS = {
  home: { x: 1515, y: 1870, name: 'Rennick Place' },
  windmill: { x: 1690, y: 1580, name: 'Windmill' },
  crash: { x: 6600, y: 1300, name: 'Salt Flats' },
  town: { x: 4350, y: 2960, name: 'Cuervo' },
  motel: { x: 6250, y: 3060, name: 'Starlite Motor Court' },
  busstop: { x: 3850, y: 3050, name: 'Bus Stop' },
  hollister: { x: 2950, y: 4620, name: 'Hollister Ranch' },
  mine: { x: 1330, y: 5900, name: 'Esperanza Mine' },
  bridge: { x: 5200, y: 7110, name: 'Paso Viejo Bridge' },
  santalucia: { x: 5150, y: 7660, name: 'Santa Lucía, Mex.' },
};
LOCS.room6 = doorPos(BLD.room6); LOCS.diner = doorPos(BLD.diner); LOCS.sheriff = doorPos(BLD.sheriff);
LOCS.burn = { x: 1615, y: 1885 };

// ---- procedural props per cell ----
const CELL = 90;
const propCache = new Map();
const NO_PROP = [[1515, 1800, 230], [6600, 1300, 220], [4350, 3000, 900], [6300, 3080, 330], [3000, 4600, 260], [1330, 5930, 220], [5150, 7650, 330], [5200, 7050, 120]];
function biome(x, y) {
  const n = Noise.fbm(x / 900, y / 900, 3);
  const salt = clamp(1 - dist(x, y, 6600, 1300) / 1250 + (n - 0.5) * 0.5, 0, 1);
  return { n, salt };
}
function propsInCell(cx, cy) {
  const key = cx + ',' + cy;
  let p = propCache.get(key);
  if (p) return p;
  p = [];
  const r = mulberry32((cx * 92821) ^ (cy * 68917) ^ 1983);
  const count = r() < 0.55 ? 1 : r() < 0.5 ? 2 : 0;
  for (let i = 0; i < count; i++) {
    const x = cx * CELL + r() * CELL, y = cy * CELL + r() * CELL;
    if (x < 30 || y < 30 || x > WORLD.W - 30 || y > WORLD.H - 30) continue;
    if (distRoad(x, y) < 26) continue;
    if (Math.abs(y - riverY(x)) < 60) continue;
    let bad = false;
    for (const z of NO_PROP) if (dist(x, y, z[0], z[1]) < z[2]) { bad = true; break; }
    if (bad) continue;
    for (const b of BUILDINGS) if (x > b.x - 40 && x < b.x + b.w + 40 && y > b.y - 40 && y < b.y + b.h + 40) { bad = true; break; }
    if (bad) continue;
    for (const m of MESAS) if (dist(x, y, m[0], m[1]) < m[2] + 20) { bad = true; break; }
    if (bad) continue;
    const bi = biome(x, y), q = r();
    const nearRiver = Math.abs(y - riverY(x)) < 260;
    let type;
    if (bi.salt > 0.5) { if (q < 0.15) type = 'rock'; else continue; }
    else if (nearRiver) type = q < 0.5 ? 'reed' : q < 0.8 ? 'mesquite' : 'creosote';
    else type = q < 0.42 ? 'creosote' : q < 0.55 ? 'yucca' : q < 0.67 ? 'pear' : q < 0.75 ? 'ocotillo' : q < 0.88 ? 'rock' : q < 0.95 ? 'mesquite' : 'skull';
    const pr = { x, y, type, s: 0.7 + r() * 0.7, seed: r() * 1000 | 0 };
    if (type === 'rock') { pr.r = 8 + 10 * pr.s; pr.col = true; }
    if (type === 'pear' || type === 'yucca') { pr.r = 7 * pr.s; pr.col = true; }
    p.push(pr);
  }
  propCache.set(key, p);
  if (propCache.size > 6000) propCache.delete(propCache.keys().next().value);
  return p;
}

// ---- collision ----
function pushRect(p, r, w) {
  const cx = clamp(p.x, w.x, w.x + w.w), cy = clamp(p.y, w.y, w.y + w.h);
  let dx = p.x - cx, dy = p.y - cy; const d2 = dx * dx + dy * dy;
  if (d2 >= r * r) return false;
  if (d2 === 0) {
    const l = p.x - w.x, rr = w.x + w.w - p.x, t = p.y - w.y, bb = w.y + w.h - p.y, m = Math.min(l, rr, t, bb);
    if (m === l) p.x = w.x - r; else if (m === rr) p.x = w.x + w.w + r; else if (m === t) p.y = w.y - r; else p.y = w.y + w.h + r;
    return true;
  }
  const d = Math.sqrt(d2); p.x = cx + dx / d * r; p.y = cy + dy / d * r; return true;
}
function pushCircle(p, r, x, y, rr) {
  const dx = p.x - x, dy = p.y - y, d = Math.hypot(dx, dy), m = r + rr;
  if (d >= m || d === 0) return false;
  p.x = x + dx / d * m; p.y = y + dy / d * m; return true;
}
function resolve(x, y, r, opts) {
  const p = { x, y }; let hit = false;
  for (const w of WALLS) if (x > w.x - r - 2 && x < w.x + w.w + r + 2 && y > w.y - r - 2 && y < w.y + w.h + r + 2) hit = pushRect(p, r, w) || hit;
  for (const m of MESAS) { const a = Math.atan2(p.y - m[1], p.x - m[0]); hit = pushCircle(p, r, m[0], m[1], mesaR(m, a) * 0.92) || hit; }
  for (const s of STATICS) hit = pushCircle(p, r, s.x, s.y, s.r) || hit;
  if (!(opts && opts.noProps)) {
    const cx0 = Math.floor((p.x - 40) / CELL), cx1 = Math.floor((p.x + 40) / CELL), cy0 = Math.floor((p.y - 40) / CELL), cy1 = Math.floor((p.y + 40) / CELL);
    for (let cx = cx0; cx <= cx1; cx++) for (let cy = cy0; cy <= cy1; cy++) for (const pr of propsInCell(cx, cy)) if (pr.col) hit = pushCircle(p, r, pr.x, pr.y, pr.r) || hit;
  }
  p.hit = hit; return p;
}
function moveBody(e, dx, dy, r, opts) {
  r = r || e.r;
  let p = resolve(e.x + dx, e.y + dy, r, opts);
  if (inWater(p.x, p.y, r)) {
    p = resolve(e.x + dx, e.y, r, opts);
    if (inWater(p.x, p.y, r)) { p = resolve(e.x, e.y + dy, r, opts); if (inWater(p.x, p.y, r)) p = { x: e.x, y: e.y, hit: true }; }
    p.hit = true;
  }
  e.x = clamp(p.x, 20, WORLD.W - 20); e.y = clamp(p.y, 20, WORLD.H - 20);
  return p.hit;
}
function solidPt(x, y, ws) {
  for (const w of ws) if (x >= w.x && x <= w.x + w.w && y >= w.y && y <= w.y + w.h) return true;
  for (const m of MESAS) { const dx = x - m[0], dy = y - m[1]; if (dx * dx + dy * dy < (m[2] * 0.85) ** 2) return true; }
  return false;
}
function wallsNear(x0, y0, x1, y1) {
  const a = Math.min(x0, x1) - 10, b = Math.max(x0, x1) + 10, c = Math.min(y0, y1) - 10, d = Math.max(y0, y1) + 10;
  return WALLS.filter(w => w.x + w.w > a && w.x < b && w.y + w.h > c && w.y < d);
}
function los(x0, y0, x1, y1) {
  const ws = wallsNear(x0, y0, x1, y1), d = dist(x0, y0, x1, y1), n = Math.ceil(d / 10);
  for (let i = 1; i < n; i++) { const t = i / n; if (solidPt(lerp(x0, x1, t), lerp(y0, y1, t), ws)) return false; }
  return true;
}

// ---- ground chunks ----
const CHUNK = 400, chunkCache = new Map();
function groundRGB(x, y) {
  const n = Noise.fbm(x / 900, y / 900, 4), m = Noise.fbm(x / 130 + 50, y / 130, 3);
  const bi = clamp(1 - dist(x, y, 6600, 1300) / 1250 + (n - 0.5) * 0.5, 0, 1);
  const salt = smooth(clamp(bi * 1.5, 0, 1));
  let r = 182 + (n - 0.5) * 70 + (m - 0.5) * 34, g = 146 + (n - 0.5) * 60 + (m - 0.5) * 28, b = 102 + (n - 0.5) * 40 + (m - 0.5) * 20;
  const scrub = clamp((n - 0.56) * 4, 0, 1);
  r = lerp(r, 140, scrub * 0.5); g = lerp(g, 128, scrub * 0.5); b = lerp(b, 84, scrub * 0.5);
  const red = clamp((Noise.fbm(x / 2000 + 9, y / 2000, 2) - 0.55) * 4, 0, 1);
  r = lerp(r, 176, red * 0.5); g = lerp(g, 112, red * 0.5); b = lerp(b, 78, red * 0.5);
  r = lerp(r, 226 + (m - 0.5) * 20, salt); g = lerp(g, 220 + (m - 0.5) * 20, salt); b = lerp(b, 204 + (m - 0.5) * 20, salt);
  const rv = clamp(1 - Math.abs(y - riverY(x)) / 300, 0, 1);
  r = lerp(r, 120, rv * 0.45); g = lerp(g, 122, rv * 0.45); b = lerp(b, 80, rv * 0.45);
  return [r, g, b];
}
function getChunk(cx, cy) {
  const key = cx + ',' + cy;
  let c = chunkCache.get(key);
  if (c) { chunkCache.delete(key); chunkCache.set(key, c); return c; }
  c = document.createElement('canvas'); c.width = CHUNK; c.height = CHUNK;
  const g = c.getContext('2d'), ox = cx * CHUNK, oy = cy * CHUNK;
  const R = 64, small = document.createElement('canvas'); small.width = R; small.height = R;
  const sg = small.getContext('2d'), img = sg.createImageData(R, R), sc = CHUNK / R;
  for (let j = 0; j < R; j++) for (let i = 0; i < R; i++) {
    const [r, gg, b] = groundRGB(ox + i * sc, oy + j * sc), k = (j * R + i) * 4;
    img.data[k] = r; img.data[k + 1] = gg; img.data[k + 2] = b; img.data[k + 3] = 255;
  }
  sg.putImageData(img, 0, 0);
  g.imageSmoothingEnabled = true; g.drawImage(small, 0, 0, CHUNK + sc, CHUNK + sc);
  const rnd = mulberry32(cx * 7919 + cy * 104729);
  for (let i = 0; i < 260; i++) {
    const x = rnd() * CHUNK, y = rnd() * CHUNK, v = rnd();
    g.fillStyle = v < 0.5 ? 'rgba(90,70,50,.18)' : 'rgba(255,240,220,.14)';
    g.fillRect(x, y, 1 + rnd() * 2.5, 1 + rnd() * 2);
  }
  // salt-flat cracks
  if (dist(ox + 200, oy + 200, 6600, 1300) < 1400) {
    g.strokeStyle = 'rgba(150,140,120,.25)'; g.lineWidth = 1;
    for (let i = 0; i < 40; i++) { let x = rnd() * CHUNK, y = rnd() * CHUNK; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 4; k++) { x += rnd() * 40 - 20; y += rnd() * 40 - 20; g.lineTo(x, y); } g.stroke(); }
  }
  g.save(); g.translate(-ox, -oy);
  // river
  if (oy + CHUNK > 7050 && oy < 7450) {
    g.fillStyle = '#6a6a48'; g.beginPath();
    for (let x = ox - 20; x <= ox + CHUNK + 20; x += 10) g.lineTo(x, riverY(x) - 58);
    for (let x = ox + CHUNK + 20; x >= ox - 20; x -= 10) g.lineTo(x, riverY(x) + 58);
    g.fill();
    g.fillStyle = '#4b5a4c'; g.beginPath();
    for (let x = ox - 20; x <= ox + CHUNK + 20; x += 10) g.lineTo(x, riverY(x) - 42);
    for (let x = ox + CHUNK + 20; x >= ox - 20; x -= 10) g.lineTo(x, riverY(x) + 42);
    g.fill();
    g.strokeStyle = 'rgba(200,210,190,.12)';
    for (let k = 0; k < 6; k++) { g.beginPath(); const yy = -30 + k * 12; for (let x = ox; x <= ox + CHUNK; x += 10) g.lineTo(x, riverY(x) + yy + Math.sin(x / 30 + k) * 3); g.stroke(); }
  }
  // roads
  for (const r of ROADS) {
    g.lineCap = 'round'; g.lineJoin = 'round';
    g.strokeStyle = r.type === 'asphalt' ? 'rgba(120,100,80,.5)' : 'rgba(150,120,90,.35)'; g.lineWidth = r.w + 14; poly(g, r.pts); g.stroke();
    g.strokeStyle = r.type === 'asphalt' ? '#4a4642' : '#a88c6a'; g.lineWidth = r.w; poly(g, r.pts); g.stroke();
    if (r.type === 'asphalt') {
      g.strokeStyle = 'rgba(30,30,30,.25)'; g.lineWidth = r.w * 0.5; poly(g, r.pts); g.stroke();
      g.strokeStyle = '#c8a640'; g.lineWidth = 2; g.setLineDash([26, 22]); poly(g, r.pts); g.stroke(); g.setLineDash([]);
    } else {
      g.strokeStyle = 'rgba(110,85,60,.45)'; g.lineWidth = 5;
      g.save(); g.setLineDash([2, 0]);
      const off = r.w * 0.22;
      offsetPoly(g, r.pts, off); g.stroke(); offsetPoly(g, r.pts, -off); g.stroke(); g.restore();
    }
  }
  // parking lots
  g.fillStyle = 'rgba(70,66,60,.85)';
  g.fillRect(3660, 3030, 190, 70); g.fillRect(6060, 3030, 470, 55);
  // graveyard
  g.fillStyle = 'rgba(120,110,80,.4)'; g.fillRect(4280, 3295, 140, 95);
  // mesas
  for (const m of MESAS) {
    if (m[0] + m[2] + 60 < ox || m[0] - m[2] - 60 > ox + CHUNK || m[1] + m[2] + 60 < oy || m[1] - m[2] - 60 > oy + CHUNK) continue;
    drawMesa(g, m);
  }
  // props
  const c0x = Math.floor((ox - 40) / CELL), c1x = Math.floor((ox + CHUNK + 40) / CELL), c0y = Math.floor((oy - 40) / CELL), c1y = Math.floor((oy + CHUNK + 40) / CELL);
  for (let y = c0y; y <= c1y; y++) for (let x = c0x; x <= c1x; x++) for (const p of propsInCell(x, y)) drawProp(g, p);
  g.restore();
  chunkCache.set(key, c);
  if (chunkCache.size > 90) chunkCache.delete(chunkCache.keys().next().value);
  return c;
}
function poly(g, pts) { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); }
function offsetPoly(g, pts, o) {
  g.beginPath();
  for (let i = 0; i < pts.length; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
    const ang = Math.atan2(b[1] - a[1], b[0] - a[0]) + Math.PI / 2;
    const x = pts[i][0] + Math.cos(ang) * o, y = pts[i][1] + Math.sin(ang) * o;
    i ? g.lineTo(x, y) : g.moveTo(x, y);
  }
}
function drawMesa(g, m) {
  const layers = [[1.08, 'rgba(40,25,15,.35)', 18], [1, '#7a4a32', 0], [0.86, '#8e5a3c', 0], [0.7, '#a36a46', 0], [0.5, '#b07a52', 0]];
  for (const [k, col, off] of layers) {
    g.fillStyle = col; g.beginPath();
    for (let i = 0; i <= 48; i++) { const a = i / 48 * TAU, r = mesaR(m, a) * k; g.lineTo(m[0] + Math.cos(a) * r + off, m[1] + Math.sin(a) * r + off); }
    g.fill();
  }
  const rnd = mulberry32(m[0] * 13 + m[1]);
  g.strokeStyle = 'rgba(60,30,20,.35)'; g.lineWidth = 2;
  for (let i = 0; i < 18; i++) { const a = rnd() * TAU, r0 = mesaR(m, a) * (0.5 + rnd() * 0.3); g.beginPath(); g.moveTo(m[0] + Math.cos(a) * r0, m[1] + Math.sin(a) * r0); g.lineTo(m[0] + Math.cos(a) * mesaR(m, a), m[1] + Math.sin(a) * mesaR(m, a)); g.stroke(); }
}
function drawProp(g, p) {
  const { x, y, s } = p, r = mulberry32(p.seed + 7);
  switch (p.type) {
    case 'creosote': {
      g.fillStyle = 'rgba(40,30,20,.22)'; g.beginPath(); g.ellipse(x + 5, y + 5, 13 * s, 10 * s, 0, 0, TAU); g.fill();
      for (let i = 0; i < 7; i++) { g.fillStyle = i % 2 ? '#5d6a3a' : '#6e7a44'; g.beginPath(); g.arc(x + (r() - 0.5) * 16 * s, y + (r() - 0.5) * 14 * s, (4 + r() * 4) * s, 0, TAU); g.fill(); }
      break;
    }
    case 'mesquite': {
      g.fillStyle = 'rgba(40,30,20,.25)'; g.beginPath(); g.ellipse(x + 8, y + 8, 24 * s, 18 * s, 0, 0, TAU); g.fill();
      for (let i = 0; i < 10; i++) { g.fillStyle = i % 3 ? '#5a6634' : '#4a5528'; g.beginPath(); g.arc(x + (r() - 0.5) * 30 * s, y + (r() - 0.5) * 26 * s, (6 + r() * 5) * s, 0, TAU); g.fill(); }
      break;
    }
    case 'yucca': {
      g.strokeStyle = '#7a8a52'; g.lineWidth = 2;
      for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + r(); g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 12 * s, y + Math.sin(a) * 12 * s); g.stroke(); }
      g.fillStyle = '#5a6a3a'; g.beginPath(); g.arc(x, y, 3 * s, 0, TAU); g.fill();
      break;
    }
    case 'pear': {
      g.fillStyle = 'rgba(40,30,20,.2)'; g.beginPath(); g.ellipse(x + 4, y + 4, 11 * s, 8 * s, 0, 0, TAU); g.fill();
      for (let i = 0; i < 5; i++) { g.fillStyle = i % 2 ? '#6a8a4a' : '#5a7a40'; g.beginPath(); g.ellipse(x + (r() - 0.5) * 14 * s, y + (r() - 0.5) * 12 * s, 6 * s, 4.5 * s, r() * 3, 0, TAU); g.fill(); }
      g.fillStyle = '#a03a4a'; g.fillRect(x + 3, y - 4, 2, 2);
      break;
    }
    case 'ocotillo': {
      g.strokeStyle = '#4a4a2a'; g.lineWidth = 1.5;
      for (let i = 0; i < 9; i++) { const a = r() * TAU; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 18 * s, y + Math.sin(a) * 18 * s); g.stroke(); }
      g.fillStyle = '#b8402a'; g.fillRect(x + 6, y - 9, 2, 2);
      break;
    }
    case 'rock': {
      g.fillStyle = 'rgba(30,20,10,.3)'; g.beginPath(); g.ellipse(x + 5, y + 5, p.r, p.r * 0.8, 0, 0, TAU); g.fill();
      g.fillStyle = '#8a7a6a'; g.beginPath();
      for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, rr = p.r * (0.75 + r() * 0.3); g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
      g.fill(); g.fillStyle = 'rgba(255,255,240,.18)'; g.beginPath(); g.arc(x - p.r * 0.3, y - p.r * 0.3, p.r * 0.4, 0, TAU); g.fill();
      break;
    }
    case 'reed': {
      g.strokeStyle = '#7a8a4a'; g.lineWidth = 1.2;
      for (let i = 0; i < 14; i++) { const xx = x + (r() - 0.5) * 20; g.beginPath(); g.moveTo(xx, y + 6); g.lineTo(xx + (r() - 0.5) * 8, y - 10 * s); g.stroke(); }
      break;
    }
    case 'skull': {
      g.fillStyle = '#e8e0d0'; g.beginPath(); g.ellipse(x, y, 5, 4, 0.3, 0, TAU); g.fill();
      g.strokeStyle = '#d8d0c0'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x - 5, y - 2); g.quadraticCurveTo(x - 12, y - 8, x - 8, y - 12); g.moveTo(x + 5, y - 2); g.quadraticCurveTo(x + 12, y - 8, x + 8, y - 12); g.stroke();
      break;
    }
  }
}
