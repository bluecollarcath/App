'use strict';
// ================= ENTITIES =================
const GUNS = {
  rev: { name: '.38 Revolver', cap: 6, dmg: 34, rate: 0.3, spread: 0.03, range: 420, pellets: 1, reload: 1.7, snd: 'rev', ammo: 'r38' },
  sg: { name: 'Remington 870', cap: 5, dmg: 15, rate: 0.75, spread: 0.12, range: 170, pellets: 8, reload: 2.4, snd: 'sg', ammo: 'shells' },
  pistol: { dmg: 11, rate: 0.75, spread: 0.06, range: 300, pellets: 1, snd: 'rev' },
  rifle: { dmg: 16, rate: 1.2, spread: 0.04, range: 450, pellets: 1, snd: 'rifle' },
  lisleRifle: { dmg: 30, rate: 2.6, spread: 0.01, range: 600, pellets: 1, snd: 'rifle' },
  lisleRev: { dmg: 19, rate: 0.8, spread: 0.04, range: 220, pellets: 1, snd: 'rev' },
  allyRifle: { dmg: 30, rate: 1.1, spread: 0.035, range: 450, pellets: 1, snd: 'rifle' },
};

const P = {};
function resetPlayer() {
  Object.assign(P, {
    x: 1500, y: 1700, r: 3.4, a: 0, hp: 100, maxhp: 100, stamina: 100, alive: true, walk: 0,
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
  return Object.assign({ x: 0, y: 0, r: 3.4, a: 0, hp: 60, maxhp: 60, alive: true, kind: 'npc', faction: 'neutral', walk: 0, cool: rand(0.5, 1.5), state: 'idle', t: 0, stuck: 0 }, o);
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
    e = makeEnt(Object.assign({ id: 'lisle', ...NPCDEF.lisle, hp: 300, maxhp: 300, r: 3.8, speed: 19, gun: 'lisleRifle', armed: true }, o));
  } else if (type === 'wes') {
    e = makeEnt(Object.assign({ id: 'wes', ...NPCDEF.wes, hp: 90, maxhp: 90, speed: 24, gun: 'pistol', armed: true }, o));
  } else {
    const look = pick([{ body: '#3a3a3a', hat: '#2a2a2a' }, { body: '#6a3a2a', hat: '#d8c8a8' }, { body: '#2a3a4a', hair: '#111' }, { body: '#5a5a3a', hat: '#3a3028' }]);
    e = makeEnt(Object.assign({ ...look, skin: pick(['#b07a50', '#c08860', '#d0a080']), pants: '#2a2a2a', hp: 60, maxhp: 60, speed: 24, gun: Math.random() < 0.35 ? 'rifle' : 'pistol', armed: true, name: 'Gunman' }, o));
  }
  Object.assign(e, { type, kind: 'enemy', faction: 'hostile', x, y, alert: o && o.alert ? 1 : 0, lastX: x, lastY: y, strafe: Math.random() < 0.5 ? 1 : -1, pref: type === 'lisle' ? 160 : rand(80, 140) });
  ents.push(e); return e;
}
function addAlly(id, x, y) {
  const e = addNPC(id, x, y, { kind: 'ally', faction: 'player', gun: 'allyRifle', armed: true, invuln: false, hp: 160, maxhp: 160, speed: 24, pref: 120 });
  return e;
}

// ---------- shooting ----------
function shotTargets(shooterFaction) {
  const list = [];
  if (shooterFaction === 'hostile') {
    if (P.alive) list.push(P.inTruck ? { ref: P, x: TRUCK.x, y: TRUCK.y, r: 8 } : { ref: P, x: P.x, y: P.y, r: P.r });
    for (const e of ents) if (e.alive && e.faction === 'player') list.push({ ref: e, x: e.x, y: e.y, r: e.r + 1.6 });
  } else {
    for (const e of ents) if (e.alive && (e.faction === 'hostile' || (shooterFaction === 'me' && e.kind !== 'ally' && !e.hidden))) list.push({ ref: e, x: e.x, y: e.y, r: e.r + 1.6 });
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
  const mx = shooter.x + Math.cos(a) * 5, my = shooter.y + Math.sin(a) * 5;
  const targets = shotTargets(faction);
  const moving = shooter === P && (Input.down('w') || Input.down('a') || Input.down('s') || Input.down('d'));
  for (let i = 0; i < gun.pellets; i++) {
    const aa = a + (Math.random() - 0.5) * 2 * gun.spread * (moving ? 1.6 : 1) * (shooter === P && P.aimDown ? 0.55 : 1);
    const res = castShot(shooter.x, shooter.y, aa, gun.range, targets, shooter);
    res.t = Math.max(res.t, 5);
    tracers.push({ x1: mx, y1: my, x2: res.x, y2: res.y, t: 0.07, c: faction === 'hostile' ? '255,200,140' : '255,240,200' });
    if (res.hit) {
      const fall = clamp(1.25 - res.t / gun.range, 0.4, 1);
      damage(res.hit, gun.dmg * fall, shooter, aa);
    } else if (res.t < gun.range - 1) {
      for (let k = 0; k < 3; k++) parts.push({ x: res.x, y: res.y, vx: rand(-20, 20), vy: rand(-20, 20), t: 0.4, max: 0.4, c: '200,180,150', s: 2, z: 5 });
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
    if (e.kind === 'enemy' && de < 380 && faction !== 'hostile') { e.alert = 1; e.lastX = shooter.x; e.lastY = shooter.y; }
    if ((e.kind === 'civ' || e.kind === 'animal') && de < 320) { e.scared = 6; e.fromX = shooter.x; e.fromY = shooter.y; }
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
    G.items.push({ id: 'drop' + Math.random(), kind: Math.random() < 0.6 ? 'r38' : 'shells', amt: e.gun === 'rifle' ? 4 : 6, x: e.x + rand(-4, 4), y: e.y + rand(-4, 4), tmp: true });
  }
  if (e.onDeath) e.onDeath(e);
}
function bleed(x, y, a, n) {
  for (let i = 0; i < n * 4; i++) { const aa = (a || 0) + rand(-0.6, 0.6), s = rand(10, 40); parts.push({ x, y, vx: Math.cos(aa) * s, vy: Math.sin(aa) * s, t: 0.35, max: 0.35, c: '120,12,10', s: 2.5, blood: true }); }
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
  if (bIn && bIn !== bT) { const mid = doorPos(bIn, 0); return dist(e.x, e.y, mid.x, mid.y) < 14 ? doorPos(bIn, 14) : doorPos(bIn, -9); }
  if (!bIn && bT) { const mid = doorPos(bT, 0); return dist(e.x, e.y, mid.x, mid.y) < 14 ? doorPos(bT, -12) : doorPos(bT, 12); }
  return null;
}
function walkTo(e, tx, ty, speed, dt) {
  const d = dist(e.x, e.y, tx, ty);
  if (d < 2) { e.moving = false; return true; }
  const nav = navPoint(e, tx, ty);
  let a = nav ? angTo(e.x, e.y, nav.x, nav.y) : angTo(e.x, e.y, tx, ty);
  if (e.detour > 0) { e.detour -= dt; a += e.detourDir * 1.3; }
  const ox = e.x, oy = e.y;
  moveBody(e, Math.cos(a) * speed * dt, Math.sin(a) * speed * dt);
  const moved = dist(ox, oy, e.x, e.y);
  if (moved < speed * dt * 0.3) { e.stuck += dt; if (e.stuck > 0.4) { e.detour = 0.9; e.detourDir = Math.random() < 0.5 ? 1 : -1; e.stuck = 0; } } else e.stuck = 0;
  e.moving = true; e.walk += dt * speed * 0.42; e.face = a;
  return false;
}
function sightRange(e) {
  const dark = darkness(G.time);
  let r = lerp(300, 110, dark);
  if (P.flashlight || P.inTruck) r = Math.max(r, 250);
  r *= 1 - (G.storm || 0) * 0.5;
  if (e.id === 'lisle') r *= 1.4;
  return r;
}
function updateEnemy(e, dt) {
  e.cool -= dt; e.losT = (e.losT || 0) - dt;
  if (e.surrendered) { e.moving = false; return; }
  const f = nearestFoe(e);
  if (!f) { e.moving = false; return; }
  if (e.losT <= 0) { e.losT = 0.2; e.sees = f.d < (f.ref === P ? sightRange(e) : 260) && los(e.x, e.y, f.x, f.y); }
  if (e.sees) { e.alert = 1; e.lastX = f.x; e.lastY = f.y; e.lost = 0; }
  // Lisle always knows roughly
  if (e.id === 'lisle' && !e.sees) { e.alert = 1; e.lastX = f.x + Math.sin(G.clock * 0.3) * 60; e.lastY = f.y + Math.cos(G.clock * 0.3) * 60; }
  if (e.retreat) {
    const a = angTo(P.x, P.y, e.x, e.y);
    walkTo(e, e.x + Math.cos(a) * 80, e.y + Math.sin(a) * 80, e.speed, dt);
    e.a = e.face;
    if (dist(e.x, e.y, P.x, P.y) > 480) { e.alive = false; ents = ents.filter(o => o !== e); G.heat = 20; G.lisleCD = 150; say('He\'s gone. For now.', 3); }
    return;
  }
  if (!e.alert) {
    if (!e.wx || dist(e.x, e.y, e.wx, e.wy) < 8) { e.wx = (e.hx || e.x) + rand(-50, 50); e.wy = (e.hy || e.y) + rand(-50, 50); e.wait = rand(1, 4); }
    if (e.wait > 0) { e.wait -= dt; e.moving = false; } else walkTo(e, e.wx, e.wy, e.speed * 0.4, dt);
    e.a = e.face != null ? e.face : e.a;
    return;
  }
  if (e.sees) {
    const aim = angTo(e.x, e.y, f.x, f.y);
    e.a += angDiff(e.a, aim) * Math.min(1, dt * 8);
    let gunKey = e.gun;
    if (e.id === 'lisle') gunKey = f.d < 110 ? 'lisleRev' : 'lisleRifle';
    e.gunNow = gunKey;
    const pref = e.id === 'lisle' ? (gunKey === 'lisleRev' ? 60 : 180) : e.pref;
    let mx = 0, my = 0;
    if (f.d > pref + 25) { mx = Math.cos(aim); my = Math.sin(aim); }
    else if (f.d < pref - 40 && e.id !== 'lisle') { mx = -Math.cos(aim); my = -Math.sin(aim); }
    if (e.id !== 'lisle') { mx += Math.cos(aim + Math.PI / 2) * e.strafe * 0.7; my += Math.sin(aim + Math.PI / 2) * e.strafe * 0.7; }
    if (Math.random() < dt * 0.4) e.strafe *= -1;
    const l = Math.hypot(mx, my);
    if (l > 0.1) { const ox = e.x, oy = e.y; moveBody(e, mx / l * e.speed * dt, my / l * e.speed * dt); e.moving = dist(ox, oy, e.x, e.y) > 0.2; if (e.moving) e.walk += dt * e.speed * 0.42; else e.strafe *= -1; } else e.moving = false;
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
  if (f && f.d < 420 && los(e.x, e.y, f.x, f.y)) {
    const aim = angTo(e.x, e.y, f.x, f.y);
    e.a += angDiff(e.a, aim) * Math.min(1, dt * 6);
    if (e.cool <= 0 && Math.abs(angDiff(e.a, aim)) < 0.15) { fire(e, e.a, e.gun, 'ally'); e.cool = GUNS[e.gun].rate * rand(0.9, 1.6); }
    e.moving = false;
  } else {
    if (dist(e.x, e.y, P.x, P.y) > 30 && !P.inTruck) { walkTo(e, P.x, P.y, e.speed, dt); e.a = e.face; } else e.moving = false;
  }
}
function updateNPC(e, dt) {
  if (e.follow && !e.hidden) {
    if (P.inTruck) { if (dist(e.x, e.y, TRUCK.x, TRUCK.y) < 50) { e.inTruck = true; e.hidden = true; } else walkTo(e, TRUCK.x, TRUCK.y, 36, dt); }
    else if (dist(e.x, e.y, P.x, P.y) > 14) { walkTo(e, P.x, P.y, dist(e.x, e.y, P.x, P.y) > 60 ? 40 : 26, dt); e.a = e.face; }
    else { e.moving = false; e.a = angTo(e.x, e.y, P.x, P.y); }
    return;
  }
  if (e.hidden) return;
  if (e.goto) { if (walkTo(e, e.goto.x, e.goto.y, e.goto.s || 24, dt)) { const cb = e.goto.cb; e.goto = null; cb && cb(e); } e.a = e.face; return; }
  if (e.kind === 'civ' || e.kind === 'animal') {
    if (e.scared > 0) {
      e.scared -= dt;
      const a = angTo(e.fromX, e.fromY, e.x, e.y);
      walkTo(e, e.x + Math.cos(a) * 40, e.y + Math.sin(a) * 40, e.kind === 'animal' ? 60 : 36, dt); e.a = e.face; return;
    }
    if (e.kind === 'animal' && dist(e.x, e.y, P.x, P.y) < 50) { e.scared = 2; e.fromX = P.x; e.fromY = P.y; return; }
    if (!e.wx || dist(e.x, e.y, e.wx, e.wy) < 8) { e.wx = e.hx + rand(-90, 90); e.wy = e.hy + rand(-30, 30); e.wait = rand(2, 7); }
    if (e.wait > 0) { e.wait -= dt; e.moving = false; } else { walkTo(e, e.wx, e.wy, e.kind === 'animal' ? 14 : 9, dt); e.a = e.face; }
    return;
  }
  e.moving = false;
  if (dist(e.x, e.y, P.x, P.y) < 30 && !P.inTruck) e.a += angDiff(e.a, angTo(e.x, e.y, P.x, P.y)) * Math.min(1, dt * 4);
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
    if (Math.abs(TRUCK.v) > 50 && P.inTruck && !e.hidden && dist(e.x, e.y, TRUCK.x, TRUCK.y) < 11 + e.r) {
      if (!e.invuln) { damage(e, Math.abs(TRUCK.v) * 0.9, P, TRUCK.a); TRUCK.v *= 0.7; Sfx.thud(); }
      const a = angTo(TRUCK.x, TRUCK.y, e.x, e.y); moveBody(e, Math.cos(a) * 8, Math.sin(a) * 8);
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
  let sp = run ? 44 : 25; if (P.bandT > 0) sp *= 0.35; if (P.reloadT > 0) sp *= 0.8;
  if (moving) { const yw = R3.CAM.yaw, fx = Math.cos(yw), fy = Math.sin(yw), wx = fx * -my - fy * mx, wy = fy * -my + fx * mx, wl = Math.hypot(wx, wy) || 1; moveBody(P, wx / wl * sp * dt, wy / wl * sp * dt); P.walk += dt * sp * 0.42; }
  P.moving = moving;
  P.stamina = clamp(P.stamina + (run ? -28 : 16) * dt, 0, 100);
  P.a = playerAim();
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
    const max = onRoad ? 165 : 105;
    if (T.fuel <= 0) { if (thr && !G.fuelWarned) { say('Engine coughs and dies. Out of gas.', 3); G.fuelWarned = true; } }
    else if (thr > 0) T.v += (T.v < 0 ? 260 : 70) * dt;
    else if (thr < 0) T.v -= (T.v > 0 ? 240 : 60) * dt;
    T.v = clamp(T.v, -50, max + 10);
    if (T.v > max) T.v -= 120 * dt;
    T.v *= 1 - (onRoad ? 0.35 : 0.9) * dt * (thr ? 0.4 : 1);
    if (Math.abs(T.v) < 3 && !thr) T.v = 0;
    T.steer = lerp(T.steer, st, Math.min(1, dt * 8));
    T.a += T.steer * dt * 1.9 * clamp(T.v / 45, -1, 1);
    T.fuel = Math.max(0, T.fuel - Math.abs(T.v) * dt * 0.0019 - (thr ? 0.004 * dt : 0));
    if (!onRoad && Math.abs(T.v) > 25 && Math.random() < 0.8) {
      const bx = T.x - Math.cos(T.a) * 12, by = T.y - Math.sin(T.a) * 12;
      parts.push({ x: bx + rand(-4, 4), y: by + rand(-4, 4), vx: rand(-8, 8), vy: rand(-8, 8), t: 1.6, max: 1.6, c: '190,160,120', s: rand(6, 12), dust: true, z: 2 });
    }
    if (Input.hit('e') && Math.abs(T.v) < 22) exitTruck();
  } else {
    T.v *= 1 - 3 * dt; if (Math.abs(T.v) < 2) T.v = 0;
  }
  if (T.v !== 0) {
    const dx = Math.cos(T.a) * T.v * dt, dy = Math.sin(T.a) * T.v * dt;
    const ox = T.x, oy = T.y;
    T.x += dx; T.y += dy;
    let blocked = false;
    for (const k of [-8, 0, 8]) {
      const px = T.x + Math.cos(T.a) * k, py = T.y + Math.sin(T.a) * k;
      const p = resolve(px, py, 5.5, { noProps: false });
      if (p.hit || inWater(px, py, 5.5)) { blocked = true; break; }
    }
    if (blocked) {
      T.x = ox; T.y = oy;
      if (Math.abs(T.v) > 45) { Sfx.thud(); G.shake = Math.max(G.shake, 8); if (P.inTruck) damage(P, Math.abs(T.v) * 0.06, null, 0); }
      T.v *= -0.25;
    }
    T.x = clamp(T.x, 30, WORLD.W - 30); T.y = clamp(T.y, 30, WORLD.H - 30);
  }
}
function enterTruck() {
  Input.pressed.e = false;
  P.inTruck = true; P.flashlight = false;
  for (const e of ents) if (e.follow && dist(e.x, e.y, TRUCK.x, TRUCK.y) < 70) { e.inTruck = true; e.hidden = true; }
  Sfx.tone(120, 0.15, 0.2, 'sawtooth');
}
function exitTruck() {
  const T = TRUCK;
  for (const s of [1, -1]) {
    const x = T.x + Math.cos(T.a + s * Math.PI / 2) * 10, y = T.y + Math.sin(T.a + s * Math.PI / 2) * 10;
    const p = resolve(x, y, 3.4);
    if (!p.hit && !inWater(x, y, 3.4)) {
      P.x = x; P.y = y; P.inTruck = false; Input.pressed.e = false;
      for (const e of ents) if (e.inTruck) { e.inTruck = false; e.hidden = false; e.x = T.x + Math.cos(T.a - s * Math.PI / 2) * 10; e.y = T.y + Math.sin(T.a - s * Math.PI / 2) * 10; const q = resolve(e.x, e.y, 3.4); e.x = q.x; e.y = q.y; }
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

