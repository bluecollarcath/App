'use strict';
// ---------- math & helpers ----------
const TAU = Math.PI * 2;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const dist = (ax, ay, bx, by) => Math.hypot(bx - ax, by - ay);
const angTo = (ax, ay, bx, by) => Math.atan2(by - ay, bx - ax);
const smooth = t => t * t * (3 - 2 * t);
const rand = (a, b) => a + Math.random() * (b - a);
const pick = arr => arr[Math.floor(Math.random() * arr.length)];
function angDiff(a, b) { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; }
function fmtMoney(n) { return '$' + Math.round(n).toLocaleString('en-US'); }
function hash2(x, y, s) {
  let h = (x * 374761393 + y * 668265263 + (s || 0) * 1442695041) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}
function mulberry32(a) {
  return function () {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
const Noise = {
  n2(x, y) {
    const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy;
    const u = smooth(fx), v = smooth(fy);
    const a = hash2(ix, iy, 3), b = hash2(ix + 1, iy, 3), c = hash2(ix, iy + 1, 3), d = hash2(ix + 1, iy + 1, 3);
    return lerp(lerp(a, b, u), lerp(c, d, u), v);
  },
  fbm(x, y, o) {
    o = o || 4; let s = 0, a = 0.5, f = 1, n = 0;
    for (let i = 0; i < o; i++) { s += a * this.n2(x * f, y * f); n += a; a *= 0.5; f *= 2; }
    return s / n;
  }
};
function hexToRgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
function shade(h, k) { const [r, g, b] = hexToRgb(h); k = k == null ? 0.7 : k; return `rgb(${r * k | 0},${g * k | 0},${b * k | 0})`; }

// ---------- input ----------
const Input = {
  keys: {}, pressed: {}, mouse: { x: 0, y: 0, dx: 0, dy: 0, down: false, clicked: false },
  locked: false, lockFailed: false, wantLock: () => false, canvas: null,
  // Pointer lock may only be asked for from a click; a refusal (sandboxed frame, user said no) falls back to free mouse movement.
  lock() {
    const c = this.canvas; if (!c || this.locked || !c.requestPointerLock) { if (c && !c.requestPointerLock) this.lockFailed = true; return; }
    try { const r = c.requestPointerLock(); if (r && r.catch) r.catch(() => { this.lockFailed = true; }); } catch (e) { this.lockFailed = true; }
  },
  unlock() { try { if (document.pointerLockElement) document.exitPointerLock(); } catch (e) { } },
  init(canvas) {
    this.canvas = canvas;
    document.addEventListener('pointerlockchange', () => { this.locked = document.pointerLockElement === canvas; });
    document.addEventListener('pointerlockerror', () => { this.lockFailed = true; });
    addEventListener('keydown', e => {
      const k = e.key.toLowerCase();
      if (!this.keys[k]) this.pressed[k] = true;
      this.keys[k] = true;
      if (['tab', ' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) e.preventDefault();
    });
    addEventListener('keyup', e => { this.keys[e.key.toLowerCase()] = false; });
    addEventListener('mousemove', e => {
      this.mouse.x = e.clientX; this.mouse.y = e.clientY;
      const mx = e.movementX || 0, my = e.movementY || 0;
      if (Math.abs(mx) < 300 && Math.abs(my) < 300) { this.mouse.dx += mx; this.mouse.dy += my; }
    });
    canvas.addEventListener('mousedown', e => {
      if (e.button === 2) { this.mouse.right = true; return; }
      if (e.button !== 0) return;
      if (!this.locked && !this.lockFailed && this.wantLock()) { this.lock(); return; }
      this.mouse.down = true; this.mouse.clicked = true;
    });
    addEventListener('mouseup', e => { if (e.button === 0) this.mouse.down = false; if (e.button === 2) this.mouse.right = false; });
    addEventListener('blur', () => { this.keys = {}; this.mouse.down = false; this.mouse.right = false; });
    canvas.addEventListener('contextmenu', e => e.preventDefault());
  },
  down(k) { return !!this.keys[k]; },
  hit(k) { return !!this.pressed[k]; },
  endFrame() { this.pressed = {}; this.mouse.clicked = false; this.mouse.dx = 0; this.mouse.dy = 0; }
};
