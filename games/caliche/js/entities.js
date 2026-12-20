'use strict';
// ================= ENTITIES =================
const GUNS = {
  rev: { name: '.38 Revolver', cap: 6, dmg: 34, rate: 0.3, spread: 0.03, range: 720, pellets: 1, reload: 1.7, snd: 'rev', ammo: 'r38' },
  sg: { name: 'Remington 870', cap: 5, dmg: 15, rate: 0.75, spread: 0.12, range: 380, pellets: 8, reload: 2.4, snd: 'sg', ammo: 'shells' },
  pistol: { dmg: 11, rate: 0.75, spread: 0.08, range: 620, pellets: 1, snd: 'rev' },
  rifle: { dmg: 16, rate: 1.2, spread: 0.05, range: 900, pellets: 1, snd: 'rifle' },
  lisleRifle: { dmg: 30, rate: 2.6, spread: 0.012, range: 1150, pellets: 1, snd: 'rifle' },
  lisleRev: { dmg: 19, rate: 0.8, spread: 0.045, range: 520, pellets: 1, snd: 'rev' },
  allyRifle: { dmg: 30, rate: 1.1, spread: 0.04, range: 900, pellets: 1, snd: 'rifle' },
};

const P = {};
function resetPlayer() {
  Object.assign(P, {
    x: 1500, y: 1700, r: 10, a: 0, hp: 100, maxhp: 100, stamina: 100, alive: true, walk: 0,
    weapon: 'rev', mag: { rev: 6, sg: 0 }, ammo: { r38: 18, shells: 0 }, hasShotgun: false,
    cool: 0, reloadT: 0, bandages: 2, bandT: 0, flashlight: false, inTruck: false, wallet: 86, cash: 0,
    hurtT: 0, lastHurt: 99, body: '#6a5a40', skin: '#d4a27a', hat: '#8a7458', pants: '#3a3a44', name: 'Cal'
  });
}
const TRUCK = { x: 1600, y: 1960, a: Math.PI / 2, v: 0, fuel: 82, steer: 0 };
function resetTruck() { Object.assign(TRUCK, { x: 1600, y: 1960, a: Math.PI / 2, v: 0, fuel: 82, steer: 0 }); }

let ents = [];           // npcs, enemies, animals
let tracers = [], parts = [], decals = [], flashes = [];

const NPCDEF = {
  nora: { name: 'Nora', body: '#b05a4a', skin: '#e0b896', hair: '#6a3a1a', pants: '#3a3a4a' },
  pruitt: { name: 'Sheriff Pruitt', body: '#a89a70', skin: '#d8a880', hat: '#d8ccb0', pants: '#4a4030' },
  wes: { name: 'Wes Pruitt', body: '#a89a70', skin: '#e0b090', hat: '#8a7a5a', pants: '#4a4030' },
  ines: { name: 'Inés', body: '#e8e0d0', skin: '#c8946a', hair: '#1a1210', pants: '#3a3040' },
  lisle: { name: 'Lisle', body: '#5e6064', skin: '#d8c0a8', hair: '#2a2420', pants: '#4a4c50' },
  ruby: { name: 'Ruby', body: '#d8a0a0', skin: '#e8c0a0', hair: '#c89a50', pants: '#3a3a4a' },
  kael: { name: 'Mr. Kael', body: '#e0dccc', skin: '#d8b090', hair: '#888', pants: '#2a2a2a' },
  dutch: { name: 'Dutch', body: '#5a3a2a', skin: '#c89070', hair: '#333', pants: '#2a2a2a' },
  anselmo: { name: 'Father Anselmo', body: '#1a1a1a', skin: '#b88a60', hair: '#ccc', pants: '#1a1a1a' },
  hollister: { name: 'Lyle Hollister', body: '#7a6a50', skin: '#d0a080', hat: '#5a4a3a', pants: '#3a3428' },
  ortega: { name: 'Deputy Ortega', body: '#a89a70', skin: '#b88660', hat: '#d8ccb0', pants: '#4a4030' },
  ybarra: { name: 'Ybarra', body: '#2a2a2a', skin: '#b08060', hair: '#111', pants: '#222' },
  tomas: { name: 'Tomás Ferrer', body: '#d8d0c0', skin: '#c09070', hair: '#aaa', pants: '#444' },
  clerk: { name: 'Motel clerk', body: '#4a7a8a', skin: '#e0b090', hair: '#7a4a2a', pants: '#333' },
};
const TOWNSFOLK = [
  { body: '#7a8a9a', skin: '#d8a880', hat: '#9a8a6a' }, { body: '#c8b070', skin: '#c08860', hair: '#222' },
  { body: '#8a5a5a', skin: '#e0b896', hair: '#8a6a3a' }, { body: '#5a6a4a', skin: '#b07a50', hat: '#4a3a2a' },
  { body: '#9a9aa0', skin: '#d8b090', hair: '#555' }, { body: '#a07040', skin: '#c89070', hat: '#c8b898' },
];

function makeEnt(o) {
  return Object.assign({ x: 0, y: 0, r: 10, a: 0, hp: 60, maxhp: 60, alive: true, kind: 'npc', faction: 'neutral', walk: 0, cool: rand(0.5, 1.5), state: 'idle', t: 0, stuck: 0 }, o);
}
function addNPC(id, x, y, o) {
  const d = NPCDEF[id] || {};
  const e = makeEnt(Object.assign({ id, x, y, hx: x, hy: y, kind: 'npc', invuln: true, ...d }, o || {}));
  ents.push(e); return e;
}
function getEnt(id) { return ents.find(e => e.id === id && e.alive); }
function removeEnt(id) { ents = ents.filter(e => e.id !== id); }
function addEnemy(type, x, y, o) {
  let e;
  if (type === 'lisle') {
    e = makeEnt(Object.assign({ id: 'lisle', ...NPCDEF.lisle, hp: 300, maxhp: 300, r: 11, speed: 72, gun: 'lisleRifle', armed: true }, o));
  } else if (type === 'wes') {
    e = makeEnt(Object.assign({ id: 'wes', ...NPCDEF.wes, hp: 90, maxhp: 90, speed: 105, gun: 'pistol', armed: true }, o));
  } else {
    const look = pick([{ body: '#3a3a3a', hat: '#2a2a2a' }, { body: '#6a3a2a', hat: '#d8c8a8' }, { body: '#2a3a4a', hair: '#111' }, { body: '#5a5a3a', hat: '#3a3028' }]);
    e = makeEnt(Object.assign({ ...look, skin: pick(['#b07a50', '#c08860', '#d0a080']), pants: '#2a2a2a', hp: 60, maxhp: 60, speed: 110, gun: Math.random() < 0.35 ? 'rifle' : 'pistol', armed: true, name: 'Gunman' }, o));
  }
  Object.assign(e, { type, kind: 'enemy', faction: 'hostile', x, y, alert: o && o.alert ? 1 : 0, lastX: x, lastY: y, strafe: Math.random() < 0.5 ? 1 : -1, pref: type === 'lisle' ? 320 : rand(200, 320) });
  ents.push(e); return e;
}
function addAlly(id, x, y) {
  const e = addNPC(id, x, y, { kind: 'ally', faction: 'player', gun: 'allyRifle', armed: true, invuln: false, hp: 160, maxhp: 160, speed: 100, pref: 260 });
  return e;
}

// ---------- shooting ----------
function shotTargets(shooterFaction) {
  const list = [];
  if (shooterFaction === 'hostile') {
    if (P.alive) list.push(P.inTruck ? { ref: P, x: TRUCK.x, y: TRUCK.y, r: 22 } : { ref: P, x: P.x, y: P.y, r: P.r });
    for (const e of ents) if (e.alive && e.faction === 'player') list.push({ ref: e, x: e.x, y: e.y, r: e.r });
  } else {
    for (const e of ents) if (e.alive && (e.faction === 'hostile' || (shooterFaction === 'me' && e.kind !== 'ally' && !e.hidden))) list.push({ ref: e, x: e.x, y: e.y, r: e.r + 1 });
  }
  return list;
}
function castShot(x, y, a, range, targets, ignore) {
  const dx = Math.cos(a), dy = Math.sin(a), ws = wallsNear(x, y, x + dx * range, y + dy * range);
  let wallT = range;
  for (let t = 4; t < range; t += 6) {
    const px = x + dx * t, py = y + dy * t;
    if (solidPt(px, py, ws)) { wallT = t; break; }
    if ((t | 0) % 24 < 6) {
      const cx = Math.floor(px / CELL), cy = Math.floor(py / CELL); let hitRock = false;
      for (const pr of propsInCell(cx, cy)) if (pr.type === 'rock' && dist(px, py, pr.x, pr.y) < pr.r) { hitRock = true; break; }
      if (hitRock) { wallT = t; break; }
    }
  }
  let best = null, bt = wallT;
  for (const tg of targets) {
    if (tg.ref === ignore) continue;
    const ex = tg.x - x, ey = tg.y - y, proj = ex * dx + ey * dy;
    if (proj < 0 || proj > bt) continue;
    if (ex * ex + ey * ey - proj * proj < tg.r * tg.r) { bt = proj; best = tg.ref; }
  }
  return { t: bt, hit: best, x: x + dx * bt, y: y + dy * bt };
}
function fire(shooter, a, gunKey, faction) {
  const gun = GUNS[gunKey];
  const mx = shooter.x + Math.cos(a) * 16, my = shooter.y + Math.sin(a) * 16;
  const targets = shotTargets(faction);
  const moving = shooter === P && (Input.down('w') || Input.down('a') || Input.down('s') || Input.down('d'));
  for (let i = 0; i < gun.pellets; i++) {
    const aa = a + (Math.random() - 0.5) * 2 * gun.spread * (moving ? 1.6 : 1);
    const res = castShot(shooter.x, shooter.y, aa, gun.range, targets, shooter);
    res.t = Math.max(res.t, 16);
    tracers.push({ x1: mx, y1: my, x2: res.x, y2: res.y, t: 0.07, c: faction === 'hostile' ? '255,200,140' : '255,240,200' });
    if (res.hit) {
      const fall = clamp(1.25 - res.t / gun.range, 0.4, 1);
      damage(res.hit, gun.dmg * fall, shooter, aa);
    } else if (res.t < gun.range - 1) {
      for (let k = 0; k < 3; k++) parts.push({ x: res.x, y: res.y, vx: rand(-60, 60), vy: rand(-60, 60), t: 0.4, max: 0.4, c: '200,180,150', s: 2 });
    }
  }
  flashes.push({ x: mx, y: my, t: 0.06 });
  const d = dist(shooter.x, shooter.y, P.x, P.y);
  Sfx.shot(gun.snd, d);
  if (shooter === P) { G.shake = Math.max(G.shake, gunKey === 'sg' ? 7 : 4); }
  // noise alerts & panic
  for (const e of ents) {
    if (!e.alive) continue;
    const de = dist(e.x, e.y, shooter.x, shooter.y);
    if (e.kind === 'enemy' && de < 700 && faction !== 'hostile') { e.alert = 1; e.lastX = shooter.x; e.lastY = shooter.y; }
    if ((e.kind === 'civ' || e.kind === 'animal') && de < 600) { e.scared = 6; e.fromX = shooter.x; e.fromY = shooter.y; }
  }
  if (faction === 'me') {
    const inTown = dist(P.x, P.y, LOCS.town.x, LOCS.town.y) < 1000;
    addHeat(inTown ? 5 : 2);
  }
}
function damage(e, amt, src, a) {
  if (e === P) {
    if (P.inTruck) amt *= 0.45;
    if (G.god) amt = 0;
    P.hp -= amt; P.hurtT = 0.35; P.lastHurt = 0; G.shake = Math.max(G.shake, 6);
    bleed(P.x, P.y, a, 2);
    if (P.hp <= 0) playerDie();
    return;
  }
  if (e.invuln || !e.alive) return;
  e.hp -= amt; e.hurtT = 0.2; e.alert = 1;
  if (src) { e.lastX = src.x; e.lastY = src.y; }
  bleed(e.x, e.y, a, 2);
  if (e.id === 'wes' && !e.surrendered && e.hp <= 40) { e.hp = 40; e.surrendered = true; e.faction = 'neutral'; e.armed = false; say('Wes drops his pistol. "Stop! Cal—stop. I quit. I quit."', 4); return; }
  if (e.id === 'lisle' && !G.finale && e.hp <= e.maxhp * 0.5) { e.hp = e.maxhp * 0.5; if (!e.retreat) { e.retreat = true; say('He takes the hit without a sound. Then he turns and walks away. Not running.', 5); } return; }
  if (e.hp <= 0) kill(e, src, a);
}
function kill(e, src, a) {
  e.alive = false; e.dead = true; e.deadT = 0; e.a = a != null ? a : e.a;
  decals.push({ x: e.x + Math.cos(e.a) * 10, y: e.y + Math.sin(e.a) * 10, r: rand(14, 22), c: '90,10,8', al: 0.75 });
  if (src === P) {
    if (e.kind === 'enemy') { G.kills++; addHeat(8); }
    if (e.kind === 'civ') { G.innocents++; addHeat(45); say(pick(['He wasn\'t in any book.', 'That one had no part in it. None.', 'Somebody will set a plate for her tonight.']), 4); }
    if (e.kind === 'animal') addHeat(0);
  }
  if (e.kind === 'enemy' && e.id !== 'lisle') {
    G.items.push({ id: 'drop' + Math.random(), kind: Math.random() < 0.6 ? 'r38' : 'shells', amt: e.gun === 'rifle' ? 4 : 6, x: e.x + rand(-10, 10), y: e.y + rand(-10, 10), tmp: true });
  }
  if (e.onDeath) e.onDeath(e);
}
function bleed(x, y, a, n) {
  for (let i = 0; i < n * 4; i++) { const aa = (a || 0) + rand(-0.6, 0.6), s = rand(40, 160); parts.push({ x, y, vx: Math.cos(aa) * s, vy: Math.sin(aa) * s, t: 0.35, max: 0.35, c: '120,12,10', s: 2.5, blood: true }); }
  decals.push({ x: x + Math.cos(a || 0) * rand(8, 24), y: y + Math.sin(a || 0) * rand(8, 24), r: rand(3, 8), c: '100,12,10', al: 0.7 });
  if (decals.length > 400) decals.splice(0, decals.length - 400);
}

// ---------- AI ----------
function nearestFoe(e) {
  let best = null, bd = 1e9;
  const cand = e.faction === 'hostile'
    ? [P.alive ? (P.inTruck ? { x: TRUCK.x, y: TRUCK.y, ref: P } : { x: P.x, y: P.y, ref: P }) : null, ...ents.filter(o => o.alive && o.faction === 'player').map(o => ({ x: o.x, y: o.y, ref: o }))]
    : ents.filter(o => o.alive && o.faction === 'hostile').map(o => ({ x: o.x, y: o.y, ref: o }));
  for (const c of cand) { if (!c) continue; const d = dist(e.x, e.y, c.x, c.y); if (d < bd) { bd = d; best = c; } }
  return best ? { ...best, d: bd } : null;
}
function navPoint(e, tx, ty) {
  const bIn = buildingAt(e.x, e.y), bT = buildingAt(tx, ty);
  if (bIn && bIn !== bT) { const mid = doorPos(bIn, 0); return dist(e.x, e.y, mid.x, mid.y) < 30 ? doorPos(bIn, 34) : doorPos(bIn, -18); }
  if (!bIn && bT) { const mid = doorPos(bT, 0); return dist(e.x, e.y, mid.x, mid.y) < 30 ? doorPos(bT, -22) : doorPos(bT, 30); }
  return null;
}
function walkTo(e, tx, ty, speed, dt) {
  const d = dist(e.x, e.y, tx, ty);
  if (d < 4) { e.moving = false; return true; }
  const nav = navPoint(e, tx, ty);
  let a = nav ? angTo(e.x, e.y, nav.x, nav.y) : angTo(e.x, e.y, tx, ty);
  if (e.detour > 0) { e.detour -= dt; a += e.detourDir * 1.3; }
  const ox = e.x, oy = e.y;
  moveBody(e, Math.cos(a) * speed * dt, Math.sin(a) * speed * dt);
  const moved = dist(ox, oy, e.x, e.y);
  if (moved < speed * dt * 0.3) { e.stuck += dt; if (e.stuck > 0.4) { e.detour = 0.9; e.detourDir = Math.random() < 0.5 ? 1 : -1; e.stuck = 0; } } else e.stuck = 0;
  e.moving = true; e.walk += dt * speed * 0.12; e.face = a;
  return false;
}
function sightRange(e) {
  const dark = darkness(G.time);
  let r = lerp(560, 230, dark);
  if (P.flashlight || P.inTruck) r = Math.max(r, 480);
  r *= 1 - (G.storm || 0) * 0.5;
  if (e.id === 'lisle') r *= 1.4;
  return r;
}
function updateEnemy(e, dt) {
  e.cool -= dt; e.losT = (e.losT || 0) - dt;
  if (e.surrendered) { e.moving = false; return; }
  const f = nearestFoe(e);
  if (!f) { e.moving = false; return; }
  if (e.losT <= 0) { e.losT = 0.2; e.sees = f.d < (f.ref === P ? sightRange(e) : 500) && los(e.x, e.y, f.x, f.y); }
  if (e.sees) { e.alert = 1; e.lastX = f.x; e.lastY = f.y; e.lost = 0; }
  // Lisle always knows roughly
  if (e.id === 'lisle' && !e.sees) { e.alert = 1; e.lastX = f.x + Math.sin(G.clock * 0.3) * 60; e.lastY = f.y + Math.cos(G.clock * 0.3) * 60; }
  if (e.retreat) {
    const a = angTo(P.x, P.y, e.x, e.y);
    walkTo(e, e.x + Math.cos(a) * 200, e.y + Math.sin(a) * 200, e.speed, dt);
    e.a = e.face;
    if (dist(e.x, e.y, P.x, P.y) > 950) { e.alive = false; ents = ents.filter(o => o !== e); G.heat = 20; G.lisleCD = 150; say('He\'s gone. For now.', 3); }
    return;
  }
  if (!e.alert) {
    if (!e.wx || dist(e.x, e.y, e.wx, e.wy) < 8) { e.wx = (e.hx || e.x) + rand(-120, 120); e.wy = (e.hy || e.y) + rand(-120, 120); e.wait = rand(1, 4); }
    if (e.wait > 0) { e.wait -= dt; e.moving = false; } else walkTo(e, e.wx, e.wy, e.speed * 0.4, dt);
    e.a = e.face != null ? e.face : e.a;
    return;
  }
  if (e.sees) {
    const aim = angTo(e.x, e.y, f.x, f.y);
    e.a += angDiff(e.a, aim) * Math.min(1, dt * 8);
    let gunKey = e.gun;
    if (e.id === 'lisle') gunKey = f.d < 260 ? 'lisleRev' : 'lisleRifle';
    const pref = e.id === 'lisle' ? (gunKey === 'lisleRev' ? 160 : 380) : e.pref;
    let mx = 0, my = 0;
    if (f.d > pref + 60) { mx = Math.cos(aim); my = Math.sin(aim); }
    else if (f.d < pref - 90 && e.id !== 'lisle') { mx = -Math.cos(aim); my = -Math.sin(aim); }
    if (e.id !== 'lisle') { mx += Math.cos(aim + Math.PI / 2) * e.strafe * 0.7; my += Math.sin(aim + Math.PI / 2) * e.strafe * 0.7; }
    if (Math.random() < dt * 0.4) e.strafe *= -1;
    const l = Math.hypot(mx, my);
    if (l > 0.1) { const ox = e.x, oy = e.y; moveBody(e, mx / l * e.speed * dt, my / l * e.speed * dt); e.moving = dist(ox, oy, e.x, e.y) > 0.2; if (e.moving) e.walk += dt * e.speed * 0.12; else e.strafe *= -1; } else e.moving = false;
    // Lisle telegraphs the rifle with a glint
    if (gunKey === 'lisleRifle') {
      if (e.cool <= 0 && !e.glint) { e.glint = 0.75; }
      if (e.glint) { e.glint -= dt; if (e.glint <= 0) { e.glint = 0; fire(e, e.a, gunKey, 'hostile'); e.cool = GUNS[gunKey].rate; } }
    } else if (e.cool <= 0 && Math.abs(angDiff(e.a, aim)) < 0.2) {
      fire(e, e.a, gunKey, e.faction === 'player' ? 'ally' : 'hostile');
      e.cool = GUNS[gunKey].rate * rand(0.8, 1.5);
    }
  } else {
    e.lost = (e.lost || 0) + dt;
    walkTo(e, e.lastX, e.lastY, e.speed * 0.8, dt);
    e.a = e.face != null ? e.face : e.a;
    if (e.lost > 12 && e.id !== 'lisle' && e.kind === 'enemy') { e.alert = 0; e.hx = e.x; e.hy = e.y; }
  }
}
function updateAlly(e, dt) {
  e.cool -= dt;
  const f = nearestFoe(e);
  if (f && f.d < 800 && los(e.x, e.y, f.x, f.y)) {
    const aim = angTo(e.x, e.y, f.x, f.y);
    e.a += angDiff(e.a, aim) * Math.min(1, dt * 6);
    if (e.cool <= 0 && Math.abs(angDiff(e.a, aim)) < 0.15) { fire(e, e.a, e.gun, 'ally'); e.cool = GUNS[e.gun].rate * rand(0.9, 1.6); }
    e.moving = false;
  } else {
    if (dist(e.x, e.y, P.x, P.y) > 120 && !P.inTruck) { walkTo(e, P.x, P.y, e.speed, dt); e.a = e.face; } else e.moving = false;
  }
}
function updateNPC(e, dt) {
  if (e.follow && !e.hidden) {
    if (P.inTruck) { if (dist(e.x, e.y, TRUCK.x, TRUCK.y) < 160) { e.inTruck = true; e.hidden = true; } else walkTo(e, TRUCK.x, TRUCK.y, 150, dt); }
    else if (dist(e.x, e.y, P.x, P.y) > 60) { walkTo(e, P.x, P.y, dist(e.x, e.y, P.x, P.y) > 200 ? 175 : 120, dt); e.a = e.face; }
    else { e.moving = false; e.a = angTo(e.x, e.y, P.x, P.y); }
    return;
  }
  if (e.hidden) return;
  if (e.goto) { if (walkTo(e, e.goto.x, e.goto.y, e.goto.s || 90, dt)) { const cb = e.goto.cb; e.goto = null; cb && cb(e); } e.a = e.face; return; }
  if (e.kind === 'civ' || e.kind === 'animal') {
    if (e.scared > 0) {
      e.scared -= dt;
      const a = angTo(e.fromX, e.fromY, e.x, e.y);
      walkTo(e, e.x + Math.cos(a) * 100, e.y + Math.sin(a) * 100, e.kind === 'animal' ? 260 : 170, dt); e.a = e.face; return;
    }
    if (e.kind === 'animal' && dist(e.x, e.y, P.x, P.y) < 120) { e.scared = 2; e.fromX = P.x; e.fromY = P.y; return; }
    if (!e.wx || dist(e.x, e.y, e.wx, e.wy) < 8) { e.wx = e.hx + rand(-180, 180); e.wy = e.hy + rand(-60, 60); e.wait = rand(2, 7); }
    if (e.wait > 0) { e.wait -= dt; e.moving = false; } else { walkTo(e, e.wx, e.wy, e.kind === 'animal' ? 50 : 45, dt); e.a = e.face; }
    return;
  }
  e.moving = false;
  if (dist(e.x, e.y, P.x, P.y) < 120 && !P.inTruck) e.a += angDiff(e.a, angTo(e.x, e.y, P.x, P.y)) * Math.min(1, dt * 4);
}
function updateEnts(dt) {
  for (const e of ents) {
    if (e.dead) { e.deadT += dt; continue; }
    if (!e.alive) continue;
    e.hurtT = Math.max(0, (e.hurtT || 0) - dt);
    if (e.kind === 'enemy') updateEnemy(e, dt);
    else if (e.kind === 'ally') updateAlly(e, dt);
    else updateNPC(e, dt);
    // truck strikes
    if (Math.abs(TRUCK.v) > 130 && P.inTruck && !e.hidden && dist(e.x, e.y, TRUCK.x, TRUCK.y) < 26 + e.r) {
      if (!e.invuln) { damage(e, Math.abs(TRUCK.v) * 0.35, P, TRUCK.a); TRUCK.v *= 0.7; Sfx.thud(); }
      const a = angTo(TRUCK.x, TRUCK.y, e.x, e.y); moveBody(e, Math.cos(a) * 20, Math.sin(a) * 20);
    }
  }
  if (ents.length > 120) ents = ents.filter(e => !e.dead || e.deadT < 300);
}

// ---------- player ----------
function updatePlayer(dt) {
  if (!P.alive) return;
  P.cool -= dt; P.hurtT = Math.max(0, P.hurtT - dt); P.lastHurt += dt;
  if (P.lastHurt > 10 && P.hp < 40) P.hp = Math.min(40, P.hp + dt * 2);
  if (P.inTruck) { P.x = TRUCK.x; P.y = TRUCK.y; return; }
  let mx = (Input.down('d') ? 1 : 0) - (Input.down('a') ? 1 : 0), my = (Input.down('s') ? 1 : 0) - (Input.down('w') ? 1 : 0);
  const l = Math.hypot(mx, my), moving = l > 0;
  const run = Input.down('shift') && P.stamina > 5 && moving && P.bandT <= 0;
  let sp = run ? 195 : 118; if (P.bandT > 0) sp *= 0.35; if (P.reloadT > 0) sp *= 0.8;
  if (moving) { moveBody(P, mx / l * sp * dt, my / l * sp * dt); P.walk += dt * sp * 0.11; }
  P.moving = moving;
  P.stamina = clamp(P.stamina + (run ? -28 : 16) * dt, 0, 100);
  const m = screenToWorld(Input.mouse.x, Input.mouse.y);
  P.a = angTo(P.x, P.y, m.x, m.y);
  // reload
  const gun = GUNS[P.weapon];
  if (P.reloadT > 0) {
    P.reloadT -= dt;
    if (P.reloadT <= 0) { const need = gun.cap - P.mag[P.weapon], got = Math.min(need, P.ammo[gun.ammo]); P.mag[P.weapon] += got; P.ammo[gun.ammo] -= got; Sfx.tone(300, 0.05, 0.15, 'square'); }
  }
  if (Input.hit('r') && P.reloadT <= 0 && P.mag[P.weapon] < gun.cap && P.ammo[gun.ammo] > 0) { P.reloadT = gun.reload; Sfx.tone(500, 0.04, 0.1, 'square'); }
  if (Input.hit('1')) switchWeapon('rev');
  if (Input.hit('2') && P.hasShotgun) switchWeapon('sg');
  if (Input.hit('q') && P.hasShotgun) switchWeapon(P.weapon === 'rev' ? 'sg' : 'rev');
  if (Input.mouse.clicked && P.cool <= 0 && P.reloadT <= 0 && P.bandT <= 0) {
    if (P.mag[P.weapon] > 0) { P.mag[P.weapon]--; fire(P, P.a, P.weapon, 'me'); P.cool = gun.rate; }
    else { Sfx.click(); P.cool = 0.25; if (P.ammo[gun.ammo] > 0) P.reloadT = gun.reload; else say('Empty.', 1.5); }
  }
  if (Input.hit('f')) { P.flashlight = !P.flashlight; Sfx.tone(1200, 0.02, 0.08, 'square'); }
  if (Input.hit('h') && P.bandages > 0 && P.hp < P.maxhp && P.bandT <= 0) { P.bandT = 2.2; }
  if (P.bandT > 0) { P.bandT -= dt; if (P.bandT <= 0) { P.bandages--; P.hp = Math.min(P.maxhp, P.hp + 45); say('You bind it tight. It\'ll hold.', 2); } }
}
function switchWeapon(w) { if (P.weapon !== w) { P.weapon = w; P.reloadT = 0; P.cool = 0.3; Sfx.tone(200, 0.05, 0.12, 'square'); } }

// ---------- truck ----------
function updateTruck(dt) {
  const T = TRUCK;
  if (P.inTruck && P.alive) {
    const thr = (Input.down('w') ? 1 : 0) - (Input.down('s') ? 1 : 0);
    const st = (Input.down('d') ? 1 : 0) - (Input.down('a') ? 1 : 0);
    const onRoad = !!roadAt(T.x, T.y);
    const max = onRoad ? 400 : 270;
    if (T.fuel <= 0) { if (thr && !G.fuelWarned) { say('Engine coughs and dies. Out of gas.', 3); G.fuelWarned = true; } }
    else if (thr > 0) T.v += (T.v < 0 ? 700 : 300) * dt;
    else if (thr < 0) T.v -= (T.v > 0 ? 650 : 220) * dt;
    T.v = clamp(T.v, -130, max + 20);
    if (T.v > max) T.v -= 300 * dt;
    T.v *= 1 - (onRoad ? 0.35 : 0.9) * dt * (thr ? 0.4 : 1);
    if (Math.abs(T.v) < 3 && !thr) T.v = 0;
    T.steer = lerp(T.steer, st, Math.min(1, dt * 8));
    T.a += T.steer * dt * 2.3 * clamp(T.v / 140, -1, 1);
    T.fuel = Math.max(0, T.fuel - Math.abs(T.v) * dt * 0.0016 - (thr ? 0.004 * dt : 0));
    if (!onRoad && Math.abs(T.v) > 60 && Math.random() < 0.7) {
      const bx = T.x - Math.cos(T.a) * 28, by = T.y - Math.sin(T.a) * 28;
      parts.push({ x: bx + rand(-8, 8), y: by + rand(-8, 8), vx: rand(-20, 20), vy: rand(-20, 20), t: 1.3, max: 1.3, c: '190,160,120', s: rand(6, 12), dust: true });
    }
    if (Input.hit('e') && Math.abs(T.v) < 60) exitTruck();
  } else {
    T.v *= 1 - 3 * dt; if (Math.abs(T.v) < 2) T.v = 0;
  }
  if (T.v !== 0) {
    const dx = Math.cos(T.a) * T.v * dt, dy = Math.sin(T.a) * T.v * dt;
    const ox = T.x, oy = T.y;
    T.x += dx; T.y += dy;
    let blocked = false;
    for (const k of [-17, 0, 17]) {
      const px = T.x + Math.cos(T.a) * k, py = T.y + Math.sin(T.a) * k;
      const p = resolve(px, py, 14, { noProps: false });
      if (p.hit || inWater(px, py, 14)) { blocked = true; break; }
    }
    if (blocked) {
      T.x = ox; T.y = oy;
      if (Math.abs(T.v) > 120) { Sfx.thud(); G.shake = Math.max(G.shake, 8); if (P.inTruck) damage(P, Math.abs(T.v) * 0.02, null, 0); }
      T.v *= -0.25;
    }
    T.x = clamp(T.x, 30, WORLD.W - 30); T.y = clamp(T.y, 30, WORLD.H - 30);
  }
}
function enterTruck() {
  P.inTruck = true; P.flashlight = false;
  for (const e of ents) if (e.follow && dist(e.x, e.y, TRUCK.x, TRUCK.y) < 220) { e.inTruck = true; e.hidden = true; }
  Sfx.tone(120, 0.15, 0.2, 'sawtooth');
}
function exitTruck() {
  const T = TRUCK;
  for (const s of [1, -1]) {
    const x = T.x + Math.cos(T.a + s * Math.PI / 2) * 30, y = T.y + Math.sin(T.a + s * Math.PI / 2) * 30;
    const p = resolve(x, y, 10);
    if (!p.hit && !inWater(x, y, 10)) {
      P.x = x; P.y = y; P.inTruck = false;
      for (const e of ents) if (e.inTruck) { e.inTruck = false; e.hidden = false; e.x = T.x + Math.cos(T.a - s * Math.PI / 2) * 30; e.y = T.y + Math.sin(T.a - s * Math.PI / 2) * 30; const q = resolve(e.x, e.y, 10); e.x = q.x; e.y = q.y; }
      return;
    }
  }
  say('No room to get out here.', 1.5);
}

// ---------- particles ----------
function updateFx(dt) {
  for (const t of tracers) t.t -= dt; tracers = tracers.filter(t => t.t > 0);
  for (const f of flashes) f.t -= dt; flashes = flashes.filter(f => f.t > 0);
  for (const p of parts) {
    p.t -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 1 - 2 * dt; p.vy *= 1 - 2 * dt;
    if (p.rise) p.vy -= p.rise * dt;
    if (p.blood && p.t <= 0) decals.push({ x: p.x, y: p.y, r: rand(1.5, 3), c: '100,12,10', al: 0.6 });
  }
  parts = parts.filter(p => p.t > 0);
  if (parts.length > 900) parts.splice(0, parts.length - 900);
}

// ---------- drawing ----------
function drawPerson(c, e) {
  if (e.hidden) return;
  c.save(); c.translate(e.x, e.y);
  if (e.dead) {
    c.rotate(e.a);
    c.fillStyle = e.body; c.beginPath(); c.ellipse(4, 0, 15, 7, 0, 0, TAU); c.fill();
    c.fillStyle = e.pants || '#333'; c.fillRect(-16, -5, 10, 4); c.fillRect(-16, 1, 10, 4);
    c.fillStyle = e.skin; c.beginPath(); c.arc(17, 0, 5, 0, TAU); c.fill();
    if (e.hat) { c.fillStyle = e.hat; c.beginPath(); c.ellipse(28, 6, 9, 7, 0.5, 0, TAU); c.fill(); }
    c.restore(); return;
  }
  c.fillStyle = 'rgba(0,0,0,.28)'; c.beginPath(); c.ellipse(4, 5, 12, 9, 0, 0, TAU); c.fill();
  if (e.glint > 0) { c.fillStyle = `rgba(255,255,230,${0.5 + 0.5 * Math.sin(G.clock * 40)})`; c.beginPath(); c.arc(Math.cos(e.a) * 22, Math.sin(e.a) * 22, 4, 0, TAU); c.fill(); }
  c.rotate(e.a);
  const sw = e.moving ? Math.sin(e.walk) * 5 : 0;
  c.fillStyle = e.pants || '#333';
  if (e.surrendered) { c.fillRect(-10, -6, 8, 5); c.fillRect(-10, 2, 8, 5); }
  else { c.fillRect(-3 + sw, -6, 8, 4); c.fillRect(-3 - sw, 2, 8, 4); }
  c.fillStyle = e.hurtT > 0 ? '#c84a3a' : e.body; c.beginPath(); c.ellipse(0, 0, 7, 11, 0, 0, TAU); c.fill();
  if (e.armed || e === P) {
    const gk = e === P ? P.weapon : e.gun;
    const long = gk === 'sg' || gk === 'rifle' || gk === 'allyRifle' || (e.id === 'lisle');
    c.fillStyle = '#1a1a1a'; c.fillRect(6, 2, long ? 22 : 13, 3);
    c.fillStyle = e.skin; c.beginPath(); c.arc(8, 3.5, 3, 0, TAU); c.fill();
    if (long) { c.beginPath(); c.arc(14, -1, 2.6, 0, TAU); c.fill(); }
  } else if (e.surrendered) {
    c.fillStyle = e.skin; c.beginPath(); c.arc(0, -10, 3, 0, TAU); c.arc(0, 10, 3, 0, TAU); c.fill();
  }
  c.fillStyle = e.skin; c.beginPath(); c.arc(0, 0, 5.5, 0, TAU); c.fill();
  if (e.hat) {
    c.fillStyle = e.hat; c.beginPath(); c.ellipse(0, 0, 10.5, 9.5, 0, 0, TAU); c.fill();
    c.fillStyle = shade(e.hat, 0.78); c.beginPath(); c.ellipse(0.5, 0, 5.5, 4.5, 0, 0, TAU); c.fill();
  } else if (e.hair) { c.fillStyle = e.hair; c.beginPath(); c.arc(-1, 0, 5.6, Math.PI * 0.5, Math.PI * 1.5); c.fill(); }
  c.restore();
}
function drawTruck(c, T) {
  c.save(); c.translate(T.x, T.y); c.rotate(T.a);
  c.fillStyle = 'rgba(0,0,0,.32)'; c.beginPath(); c.roundRect ? c.roundRect(-26, -11, 60, 30, 6) : c.rect(-26, -11, 60, 30); c.fill();
  c.fillStyle = '#1a1a1a'; [[-21, -15], [-21, 12], [14, -15], [14, 12]].forEach(([x, y]) => c.fillRect(x, y, 11, 4));
  c.fillStyle = '#3d5a78'; c.beginPath(); c.roundRect ? c.roundRect(-30, -13, 60, 26, 4) : c.rect(-30, -13, 60, 26); c.fill();
  c.fillStyle = '#2e465e'; c.fillRect(-29, -11, 26, 22);
  c.fillStyle = '#263a4e'; c.fillRect(-26, -8, 20, 16);
  c.fillStyle = '#5a7a9a'; c.fillRect(-2, -11, 15, 22);
  c.fillStyle = '#9ab0c0'; c.fillRect(12, -10, 5, 20);
  c.fillStyle = '#34506c'; c.fillRect(17, -12, 12, 24);
  c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 1; c.beginPath(); c.moveTo(18, 0); c.lineTo(29, 0); c.stroke();
  c.fillStyle = '#c8c0a0'; c.fillRect(28, -11, 3, 5); c.fillRect(28, 6, 3, 5);
  c.fillStyle = '#7a2a20'; c.fillRect(-31, -11, 2, 4); c.fillRect(-31, 7, 2, 4);
  c.fillStyle = 'rgba(160,120,80,.25)'; c.fillRect(-30, -13, 60, 26);
  c.restore();
}
