'use strict';
// ================= GAME STATE =================
const G = {
  state: 'title', stage: 'wake', flags: {}, time: 19.3, day: 1, heat: 0, lisleCD: 60, lore: {}, taken: {}, journal: [],
  kills: 0, innocents: 0, items: [], timers: [], shake: 0, zoom: 1, clock: 0, finale: null, objOverride: null,
  storm: 0, stormTarget: 0, stormT: 420, radioT: 12, radio: null, objFlash: 0, msg: null, msgQ: [], bus: null, paused: false, showMap: false,
};
G.stageIdx = () => STAGE_ORDER.indexOf(G.stage);
const cam = { x: 1500, y: 1700 };
let W = 0, H = 0, DPR = 1, canvas, ctx, glc, grainCvs = [], vignette = null, mapImg = null;
const $ = id => document.getElementById(id);

function near(loc, r) { return dist(P.x, P.y, loc.x, loc.y) < r; }
function later(t, fn) { G.timers.push({ t, fn }); }
function say(text, dur) { G.msgQ.push({ text, dur: dur || 3.5 }); if (!G.msg) nextMsg(); }
function nextMsg() { const m = G.msgQ.shift(); G.msg = m ? { ...m, t: 0 } : null; }
function addHeat(n) { G.heat = clamp(G.heat + n, 0, 140); }
function addJournal(title, text) { G.journal.push({ title, text, day: G.day, time: G.time }); }
function darkness(t) {
  if (t < 5 || t >= 21) return 0.84;
  if (t < 7) return lerp(0.84, 0, smooth((t - 5) / 2));
  if (t < 18) return 0;
  return lerp(0, 0.84, smooth((t - 18) / 3));
}
function lisleThreat() {
  const l = ents.find(e => e.id === 'lisle' && e.alive);
  if (l) return clamp(1.1 - dist(l.x, l.y, P.x, P.y) / 450, 0.15, 1);
  return G.heat > 85 && G.stageIdx() >= 3 ? 0.1 : 0;
}
function pay(amount) {
  if (P.wallet >= amount) { P.wallet -= amount; return true; }
  if (P.cash >= 100) {
    P.cash -= 100; P.wallet += 100 - amount; addHeat(14);
    say(`You pay with a hundred-dollar bill. They hold it up to the light a long time. People will remember that.`, 4);
    return true;
  }
  say(`You can't afford it.`, 2); return false;
}

// ================= STAGE CONTROL =================
function setStage(id) {
  G.stage = id; G.objOverride = null; G.objFlash = 4;
  const s = STAGES[id];
  stageNPCs(id);
  if (s && s.enter) s.enter();
  if (id !== 'end') checkpointSave();
}
function stageNPCs(id) {
  const f = G.flags, put = (n, x, y, o) => { removeEnt(n); return addNPC(n, x, y, o); };
  if (id === 'motel') put('ines', BLD.room6.x + 27, BLD.room6.y + 30, { a: -Math.PI / 2 });
  if (id === 'diner') put('pruitt', BLD.diner.x + 30, BLD.diner.y + 84, { a: 0 });
  if (id === 'decision') {
    put('pruitt', BLD.sheriff.x + 45, BLD.sheriff.y + 36, { a: Math.PI / 2 });
    removeEnt('wes'); removeEnt('nora');
    if (f.wesFate === 'arrested') put('wes', BLD.sheriff.x + 160, BLD.sheriff.y + 96, { surrendered: true, a: Math.PI });
  }
}
function talk(id, cb) { Dlg.start(id, cb); }
function card(id, cb) { Card.start(CARDS[id], cb); }

function populate() {
  ents = [];
  const s = G.stage, f = G.flags, idx = G.stageIdx();
  addNPC('kael', BLD.store.x + 80, BLD.store.y + 34, { a: Math.PI / 2 });
  addNPC('dutch', BLD.bar.x + 60, BLD.bar.y + 34, { a: Math.PI / 2 });
  addNPC('ruby', BLD.fillup.x + 40, BLD.fillup.y + 36, { a: -Math.PI / 2 });
  addNPC('anselmo', BLD.church.x + 60, BLD.church.y + 140, { a: -Math.PI / 2 });
  addNPC('clerk', BLD.moteloffice.x + 45, BLD.moteloffice.y + 50, { a: -Math.PI / 2 });
  addNPC('ortega', BLD.sheriff.x + 120, BLD.sheriff.y + 50, { a: Math.PI / 2 });
  if (!f.hollisterDead) addNPC('hollister', BLD.hollister.x - 26, BLD.hollister.y + 40, { a: Math.PI });
  if (idx <= STAGE_ORDER.indexOf('diner')) addNPC('nora', BLD.diner.x + 85, BLD.diner.y + 36, { a: Math.PI / 2 });
  if (s === 'bus') { const n = addNPC('nora', P.x + 10, P.y + 4); n.follow = true; }
  if (s === 'diner' || (s === 'bus' && !f.ambush)) addNPC('pruitt', BLD.diner.x + 30, BLD.diner.y + 84, { a: 0 });
  else if (s !== 'finale' || G.finale !== 'law') addNPC('pruitt', BLD.sheriff.x + 45, BLD.sheriff.y + 36, { a: Math.PI / 2 });
  if (idx >= 3 && idx <= STAGE_ORDER.indexOf('decision')) addNPC('ines', BLD.room6.x + 27, BLD.room6.y + 30, { a: -Math.PI / 2 });
  if (s === 'river' || (s === 'finale' && G.finale === 'river')) { const n = addNPC('ines', P.x + 10, P.y); n.follow = s === 'river'; }
  if (f.wesFate === 'arrested' && idx >= STAGE_ORDER.indexOf('decision')) addNPC('wes', BLD.sheriff.x + 160, BLD.sheriff.y + 96, { surrendered: true, a: Math.PI });
  const spots = [[3760, 2960], [4050, 2955], [4300, 3050], [4520, 2955], [4700, 3060], [4900, 2955], [4150, 3055]];
  spots.forEach((p, i) => { const t = TOWNSFOLK[i % TOWNSFOLK.length]; const e = makeEnt({ ...t, pants: '#3a3a3a', x: p[0], y: p[1], hx: p[0], hy: p[1], kind: 'civ', hp: 40, maxhp: 40, name: 'Townsperson' }); ents.push(e); });
  [[5150, 7560], [5250, 7700], [5080, 7740]].forEach((p, i) => { const t = TOWNSFOLK[(i + 2) % 6]; ents.push(makeEnt({ ...t, pants: '#4a3a2a', x: p[0], y: p[1], hx: p[0], hy: p[1], kind: 'civ', hp: 40, name: 'Villager', es: true })); });
  const rr = mulberry32(42);
  for (let i = 0; i < 16; i++) {
    const x = 400 + rr() * 7200, y = 400 + rr() * 6500;
    if (resolve(x, y, 3).hit || inWater(x, y, 3)) continue;
    ents.push(makeEnt({ x, y, hx: x, hy: y, kind: 'animal', r: 2.4, hp: 10, body: '#9a7a5a', name: 'jackrabbit', rabbit: true }));
  }
  // items
  G.items = [];
  for (const l of LORE) if (!G.lore[l.id]) G.items.push({ ...l, kind: 'lore' });
  for (const p of PICKUPS) if (!G.taken[p.id]) G.items.push({ ...p });
}
const PICKUPS = [
  { id: 'shotgun', x: 1565, y: 1770, kind: 'shotgun' },
  { id: 'r38home', x: 1462, y: 1818, kind: 'r38', amt: 12 },
  { id: 'band1', x: 1532, y: 1812, kind: 'band', amt: 2 },
  { id: 'r38mine', x: 1245, y: 5935, kind: 'r38', amt: 18 },
  { id: 'shellsH', x: 3160, y: 4600, kind: 'shells', amt: 10 },
  { id: 'bandC', x: 5040, y: 7820, kind: 'band', amt: 2 },
  { id: 'r38S', x: 3990, y: 2830, kind: 'r38', amt: 12 },
];
const ITEMNAME = { shotgun: `your father's Remington 870`, r38: '.38 rounds', shells: '12-gauge shells', band: 'gauze and tape' };
function takeItem(it) {
  if (it.kind === 'lore') { G.lore[it.id] = 1; showNote(it.title, it.text); }
  else {
    if (it.kind === 'shotgun') { P.hasShotgun = true; P.mag.sg = 5; P.ammo.shells += 5; switchWeapon('sg'); say(`Your father's Remington. [2] or [Q] to switch weapons.`, 4); }
    if (it.kind === 'r38') { P.ammo.r38 += it.amt; say(`+${it.amt} .38 rounds`, 1.5); }
    if (it.kind === 'shells') { P.ammo.shells += it.amt; say(`+${it.amt} shells`, 1.5); }
    if (it.kind === 'band') { P.bandages += it.amt; say(`+${it.amt} bandages. [H] to use.`, 2); }
    if (!it.tmp) G.taken[it.id] = 1;
    Sfx.tone(700, 0.06, 0.12);
  }
  G.items = G.items.filter(i => i !== it);
}

function talkTo(e) {
  const s = G.stage, f = G.flags;
  const line = t => say(`${e.name}: "${t}"`, 4);
  switch (e.id) {
    case 'nora':
      if (s === 'diner') return talk('nora1', () => { card('later', () => { G.time = 21.2; e.follow = true; e.x = LOCS.diner.x + 8; e.y = LOCS.diner.y + 10; P.x = LOCS.diner.x - 8; P.y = LOCS.diner.y + 10; setStage('bus'); }); });
      if (s === 'bus') return line(f.ambush ? `Daddy, get down!` : `Bus stop's by the pumps. Come on.`);
      return line(pick([`Go on, Daddy. I got tables.`, `You want pie, it's peach. You don't want pie, the door's right there.`]));
    case 'ines':
      if (s === 'motel') return talk('ines1', () => { addHeat(15); addJournal('Inés', 'The survivor is Inés Ferrer. Her father Tomás kept the Garza books for 22 years; they hold him in Santa Lucía across the river. The men named in the ledger hired a killer of their own — Lisle, "the Accountant" — to close the book. Everyone in it. Everyone who has read it.'); card('pruitt', () => setStage('diner')); });
      if (s === 'decision') return talk('river_confirm', () => { if (f.choice === 'river') { e.follow = true; setStage('river'); } });
      if (s === 'river') return line(`Paso Viejo. South. Please.`);
      return line(pick([`Go. Your daughter.`, `Every hour he's in the book is an hour.`, `I can't stay here forever, Cal.`]));
    case 'pruitt':
      if ((s === 'diner' || s === 'bus') && !f.talkedPruitt) return talk('pruitt1');
      if (s === 'decision') return talk('law_confirm', () => { if (f.choice === 'law') startFinale('law'); });
      if (s === 'finale') return line(`Keep your head down, son.`);
      return line(pick([`Go home, Cal.`, `I'm too old for this, and I'm still the youngest one gets up at five.`, `Hot one.`]));
    case 'kael': return talk('shop');
    case 'dutch': return talk('bar');
    case 'ruby':
      if (G.stageIdx() >= 3 && !f.rubyTalked) return talk('ruby1');
      return line(pick([`Pumps are self-serve, hon. Leave the money on the counter.`, `Hot enough to fry spit.`]));
    case 'anselmo': return talk('priest');
    case 'hollister': return talk('hollister1');
    case 'clerk': return talk('clerk');
    case 'ortega': return line(G.stageIdx() >= 3 ? pick([`Sheriff's been sittin' with that coffee all day.`, `Wes ain't answered his radio since Monday.`]) : `Mornin', Mr. Rennick.`);
    case 'wes':
      if (s === 'bus' && e.surrendered && !f.wesDone && ents.filter(o => o.alive && o.type === 'gunman').length === 0) {
        return talk('wes', () => {
          f.wesDone = 1; G.objOverride = null;
          if (f.wesFate === 'killed') { Sfx.shot('rev', 0); e.invuln = false; kill(e, null, angTo(P.x, P.y, e.x, e.y)); }
          else if (f.wesFate === 'fled') { e.surrendered = false; e.goto = { x: 2600, y: 3010, s: 30, cb: () => removeEnt('wes') }; }
          later(2.5, startBus);
        });
      }
      if (e.surrendered) return line(s === 'bus' ? `Don't. Please.` : `Leave the light off, Cal.`);
      return;
    case 'ybarra': case 'tomas': case 'guard': case 'guard2': return line(pick([`...`, `Despacio, señor.`]));
  }
  if (e.kind === 'civ') return say(`${e.es ? pick(['"Buenas."', '"Hace calor, ¿eh?"', '"Nadie vio nada, señor."']) : pick(['"Hot one."', '"Hear about that plane?"', '"Hope it rains."', '"Mornin\'."', '"Sheriff\'s been out on the flats all day."', '"Wind\'s comin\' up."'])}`, 3);
  if (e.kind === 'ally') return line(`Watch the east end.`);
}

function getInteractables() {
  const L = [];
  if (!P.inTruck && dist(P.x, P.y, TRUCK.x, TRUCK.y) < 18) L.push({ x: TRUCK.x, y: TRUCK.y, r: 18, label: 'Drive the truck', act: enterTruck });
  for (const e of ents) {
    if (!e.alive || e.hidden || e.follow && G.stage !== 'decision') continue;
    if (e.kind === 'npc' || e.kind === 'civ' || e.kind === 'ally' || (e.id === 'wes' && e.surrendered)) L.push({ x: e.x, y: e.y, r: 16, label: 'Talk to ' + (e.name || 'stranger'), act: () => talkTo(e) });
  }
  for (const it of G.items) if (!it.cond || it.cond()) L.push({ x: it.x, y: it.y, r: 12, label: it.kind === 'lore' ? 'Examine: ' + it.title : 'Take ' + ITEMNAME[it.kind], act: () => takeItem(it) });
  if (G.stage === 'smoke') L.push({ x: 6600, y: 1300, r: 40, label: 'Search the wreck', act: () => talk('wreck', () => { if (G.flags.walkedAway) ending('walked'); else setStage('home'); }) });
  if (G.stage === 'decision') L.push({ x: LOCS.burn.x, y: LOCS.burn.y, r: 14, label: 'The burn barrel', act: () => talk('burn', () => { if (G.flags.choice === 'ash') startFinale('ash'); }) });
  if (dist(TRUCK.x, TRUCK.y, 3762, 3070) < 60 && TRUCK.fuel < 97) {
    const cost = Math.max(2, Math.ceil((100 - TRUCK.fuel) * 0.18));
    L.push({ x: 3762, y: 3070, r: 34, label: `Fill the tank — $${cost}`, act: () => { if (pay(cost)) { TRUCK.fuel = 100; G.fuelWarned = false; say('Full tank. Gas is a dollar twenty a gallon and climbing.', 3); } } });
  }
  return L;
}

// ================= SAVE / LOAD =================
function snapshot() {
  return JSON.parse(JSON.stringify({
    v: 1, stage: G.stage, flags: G.flags, time: G.time, day: G.day, heat: G.heat, lore: G.lore, taken: G.taken, journal: G.journal,
    kills: G.kills, innocents: G.innocents, finale: G.finale,
    P: { x: P.x, y: P.y, hp: P.hp, mag: P.mag, ammo: P.ammo, hasShotgun: P.hasShotgun, bandages: P.bandages, wallet: P.wallet, cash: P.cash, weapon: P.weapon, inTruck: P.inTruck },
    T: { x: TRUCK.x, y: TRUCK.y, a: TRUCK.a, fuel: TRUCK.fuel }
  }));
}
function checkpointSave() {
  G.checkpoint = snapshot();
  try { localStorage.setItem('caliche_save', JSON.stringify(G.checkpoint)); } catch (e) { }
}
function readSave() {
  try { const s = localStorage.getItem('caliche_save'); if (s) return JSON.parse(s); } catch (e) { }
  const h = window.claude && window.claude.hot && window.claude.hot.data;
  return h && h.save ? h.save : null;
}
function loadState(s) {
  resetPlayer(); resetTruck();
  Object.assign(G, { stage: s.stage, flags: { ...s.flags }, time: s.time, day: s.day, heat: Math.min(s.heat, 60), lore: { ...s.lore }, taken: { ...s.taken }, journal: [...s.journal], kills: s.kills, innocents: s.innocents, finale: null, objOverride: null, timers: [], bus: null, msg: null, msgQ: [], lisleCD: 60, storm: 0, stormTarget: 0 });
  Object.assign(P, s.P); P.mag = { ...s.P.mag }; P.ammo = { ...s.P.ammo }; P.hp = Math.max(P.hp, 60); P.alive = true;
  Object.assign(TRUCK, s.T, { v: 0 });
  if (P.inTruck) { P.x = TRUCK.x; P.y = TRUCK.y; }
  tracers = []; parts = []; flashes = [];
  populate();
  if (s.stage === 'finale' && s.finale) { G.flags.lisleDead = 0; G.flags.lisleTalked = 0; startFinale(s.finale); }
  G.checkpoint = s;
  R3.CAM.yaw = P.inTruck ? TRUCK.a : P.a; R3.CAM.pitch = 0.16;
  G.state = 'play';
}
function newGame() {
  resetPlayer(); resetTruck();
  Object.assign(G, { stage: 'wake', flags: {}, time: 6.1, day: 1, heat: 0, lisleCD: 60, lore: {}, taken: {}, journal: [], kills: 0, innocents: 0, finale: null, objOverride: null, timers: [], bus: null, msg: null, msgQ: [], storm: 0, stormTarget: 0, stormT: 500 });
  ents = []; decals = []; tracers = []; parts = [];
  P.x = 1515; P.y = 1800; P.a = Math.PI / 2;
  populate();
  R3.CAM.yaw = P.a; R3.CAM.pitch = 0.16;
  addJournal('Morning', 'Another day. Check the windmill, then go see about the Ochoa well contract.');
  card('prologue', () => {
    G.state = 'play'; setStage('wake');
    say('WASD to walk. Mouse to look, click to shoot, right-click to aim close. Shift to run.', 6);
    say('The windmill is up the slope, north of the house.', 4);
  });
}
function playerDie() {
  if (!P.alive) return;
  P.alive = false; P.hp = 0;
  const d = { x: P.x, y: P.y, a: P.a, dead: true, deadT: 0, body: P.body, skin: P.skin, hat: P.hat, pants: P.pants, kind: 'corpse', alive: false, r: 3.4 };
  if (!P.inTruck) ents.push(d);
  later(2.2, () => {
    if (G.finale) ending('paid');
    else card('dead', () => { if (G.checkpoint) loadState(G.checkpoint); else newGame(); });
  });
}

// ================= DIALOG & CARDS (DOM) =================
const Dlg = {
  active: false,
  start(id, cb) {
    const d = DLG[id]; if (!d) { cb && cb(); return; }
    this.d = d; this.cb = cb; this.active = true; Input.unlock(); $('dlg').style.display = 'block'; this.go('a');
  },
  go(k) {
    if (k == null) return this.close();
    const n = this.d[k]; if (!n) return this.close();
    this.node = n; if (n.f) n.f();
    this.q = n.dyn ? n.dyn() : [{ w: n.w, t: n.t }]; this.qi = 0; this.show();
  },
  show() {
    const l = this.q[this.qi]; this.full = l.t; this.shown = 0;
    $('dwho').textContent = l.w || ''; $('dwho').style.display = l.w ? 'block' : 'none';
    $('dtxt').className = l.w ? '' : 'narr'; $('dtxt').textContent = ''; $('dch').innerHTML = ''; $('dhint').style.opacity = 0;
  },
  last() { return this.qi >= this.q.length - 1; },
  update(dt) {
    if (this.shown < this.full.length) {
      this.shown = Math.min(this.full.length, this.shown + dt * 62);
      $('dtxt').textContent = this.full.slice(0, Math.floor(this.shown));
      if (this.shown >= this.full.length) this.done();
    }
    if (Input.hit(' ') || Input.hit('enter') || Input.hit('e') || Input.mouse.clicked) this.advance();
    const ch = this.vis || [];
    for (let i = 0; i < ch.length; i++) if (Input.hit(String(i + 1))) { this.choose(i); break; }
  },
  done() {
    $('dtxt').textContent = this.full;
    const n = this.node;
    if (this.last() && n.c) {
      this.vis = n.c.filter(c => !c.if || c.if());
      $('dch').innerHTML = '';
      this.vis.forEach((c, i) => {
        const b = document.createElement('button');
        b.textContent = `${i + 1}. ${typeof c.t === 'function' ? c.t() : c.t}`;
        b.onclick = e => { e.stopPropagation(); this.choose(i); };
        $('dch').appendChild(b);
      });
    } else { this.vis = []; $('dhint').style.opacity = 1; }
  },
  advance() {
    if (this.shown < this.full.length) { this.shown = this.full.length; this.done(); return; }
    if (!this.last()) { this.qi++; this.show(); return; }
    if (this.node.c && this.vis && this.vis.length) return;
    this.go(this.node.n);
  },
  choose(i) {
    if (this.shown < this.full.length) return;
    const c = this.vis[i]; if (!c) return;
    Sfx.tone(440, 0.04, 0.06);
    if (c.f) c.f();
    this.go(c.n);
  },
  close() { $('dlg').style.display = 'none'; this.active = false; this.vis = []; const cb = this.cb; this.cb = null; cb && cb(); }
};
const Card = {
  active: false,
  start(pages, cb) { Input.unlock(); this.pages = pages; this.i = 0; this.cb = cb; this.active = true; $('card').style.display = 'flex'; this.show(); },
  show() { this.full = this.pages[this.i]; this.shown = 0; $('ctxt').textContent = ''; $('chint').style.opacity = 0; $('ctxt').classList.toggle('big', this.full.length < 60); },
  update(dt) {
    if (this.shown < this.full.length) { this.shown = Math.min(this.full.length, this.shown + dt * 75); $('ctxt').textContent = this.full.slice(0, Math.floor(this.shown)); if (this.shown >= this.full.length) $('chint').style.opacity = 1; }
    if (Input.hit(' ') || Input.hit('enter') || Input.mouse.clicked || Input.hit('e')) {
      if (this.shown < this.full.length) { this.shown = this.full.length; $('ctxt').textContent = this.full; $('chint').style.opacity = 1; }
      else if (this.i < this.pages.length - 1) { this.i++; this.show(); }
      else { this.active = false; $('card').style.display = 'none'; const cb = this.cb; this.cb = null; cb && cb(); }
    }
    if (Input.hit('escape')) { this.active = false; $('card').style.display = 'none'; const cb = this.cb; this.cb = null; cb && cb(); }
  }
};
function showNote(title, text) {
  G.paused = true; Input.unlock(); $('note').style.display = 'flex'; $('ntitle').textContent = title; $('ntxt').textContent = text;
}
function closeNote() { $('note').style.display = 'none'; G.paused = false; }
function showEnding(title, paras, kind) {
  $('ending').style.display = 'flex';
  $('etitle').textContent = title;
  $('etxt').innerHTML = '';
  paras.forEach(p => { const el = document.createElement('p'); el.textContent = p; $('etxt').appendChild(el); });
  const found = ['walked', 'law', 'river', 'ash'].filter(k => { try { return localStorage.getItem('caliche_ended_' + k); } catch (e) { return false; } }).length;
  $('estats').textContent = `Day ${G.day}. Men killed: ${G.kills}. Innocents: ${G.innocents}. Things found: ${Object.keys(G.lore).length} of ${LORE.length}. Endings seen: ${found} of 4.`;
  $('eretry').style.display = G.checkpoint && kind !== 'walked' ? 'inline-block' : 'none';
  $('eretry').textContent = kind === 'paid' ? 'Try again' : 'Back to the last choice';
}
function openJournal() {
  G.paused = true; Input.unlock(); $('journal').style.display = 'flex';
  const obj = G.objOverride || (STAGES[G.stage] && STAGES[G.stage].obj) || '';
  const lore = LORE.filter(l => G.lore[l.id]);
  $('jbody').innerHTML = `<h3>Now</h3><p class="obj"></p><h3>What's happened</h3><div id="jent"></div><h3>Things found (${lore.length} of ${LORE.length})</h3><div id="jlore"></div>`;
  $('jbody').querySelector('.obj').textContent = obj;
  const je = $('jent'); G.journal.slice().reverse().forEach(j => { const d = document.createElement('div'); d.className = 'je'; d.innerHTML = '<b></b><span></span>'; d.querySelector('b').textContent = `Day ${j.day} — ${j.title}`; d.querySelector('span').textContent = j.text; je.appendChild(d); });
  const jl = $('jlore'); if (!lore.length) jl.textContent = 'Nothing yet. Look around. Things glint.';
  lore.forEach(l => { const d = document.createElement('div'); d.className = 'je'; d.innerHTML = '<b></b><span></span>'; d.querySelector('b').textContent = l.title; d.querySelector('span').textContent = l.text; jl.appendChild(d); });
}
function closeAll() { ['journal', 'pause', 'note'].forEach(i => $(i).style.display = 'none'); G.paused = false; G.showMap = false; }

// ================= UPDATE =================
function update(dt) {
  G.clock += dt;
  if (Card.active) { Card.update(dt); return; }
  if (Dlg.active) { Dlg.update(dt); return; }
  if (G.state !== 'play') return;
  if (Input.hit('escape')) { if (G.paused || G.showMap) closeAll(); else { G.paused = true; Input.unlock(); $('pause').style.display = 'flex'; } return; }
  if ($('note').style.display === 'flex') { if (Input.hit(' ') || Input.hit('e') || Input.hit('enter')) closeNote(); return; }
  if (Input.hit('j') || Input.hit('tab')) { if ($('journal').style.display === 'flex') closeAll(); else if (!G.paused) openJournal(); return; }
  if (Input.hit('m')) { G.showMap = !G.showMap; G.paused = G.showMap; return; }
  if (!G.paused) look(dt);
  if (G.paused) return;
  G.time += dt / 40; if (G.time >= 24) { G.time -= 24; G.day++; }
  for (const t of G.timers) t.t -= dt;
  const due = G.timers.filter(t => t.t <= 0); G.timers = G.timers.filter(t => t.t > 0); due.forEach(t => t.fn());
  updatePlayer(dt); updateTruck(dt); updateEnts(dt); updateFx(dt); updateBus(dt);
  // heat & the hunter
  if (G.stage === 'decision' || G.stage === 'river') G.heat += dt * 0.45; else G.heat -= dt * 0.3;
  G.heat = clamp(G.heat, 0, 140); G.lisleCD -= dt;
  if (G.stageIdx() >= 3 && !G.finale && G.lisleCD <= 0 && G.heat >= 100 && !getEnt('lisle') && !(G.stage === 'bus' && G.flags.ambush) && !G.flags.atBridge) spawnHunter();
  // weather
  G.stormT -= dt;
  if (G.stormT <= 0) { if (G.stormTarget) { G.stormTarget = 0; G.stormT = rand(400, 800); } else { G.stormTarget = 1; G.stormT = rand(50, 100); say('Wind coming up off the flats. Dust storm.', 3); } }
  G.storm = lerp(G.storm, G.stormTarget, dt * 0.25);
  // radio
  if (P.inTruck) { G.radioT -= dt; if (G.radioT <= 0) { G.radio = { text: radioLine(), t: 0 }; G.radioT = rand(28, 45); } } else G.radio = null;
  if (G.radio) { G.radio.t += dt; if (G.radio.t > 9) G.radio = null; }
  // messages
  if (G.msg) { G.msg.t += dt; if (G.msg.t > G.msg.dur) nextMsg(); }
  G.objFlash = Math.max(0, G.objFlash - dt);
  const st = STAGES[G.stage]; if (st && st.update) st.update(dt);
  // interaction
  G.prompt = null;
  if (P.alive && !P.inTruck) {
    let best = null, bd = 1e9;
    for (const it of getInteractables()) { const d = dist(P.x, P.y, it.x, it.y); if (d < it.r && d < bd) { bd = d; best = it; } }
    G.prompt = best;
    if (best && Input.hit('e')) best.act();
  } else if (P.inTruck) G.prompt = Math.abs(TRUCK.v) < 22 ? { label: 'Get out' } : null;
  G.shake = Math.max(0, G.shake - dt * 30);
  Sfx.update(dt);
}
function look(dt) {
  const C = R3.CAM, m = Input.mouse, free = Input.locked || Input.lockFailed;
  const sens = 0.0023 * (P.aimDown ? 0.6 : 1);
  let dx = free ? m.dx : 0, dy = free ? m.dy : 0;
  if (Input.down('arrowleft')) dx -= 900 * dt; if (Input.down('arrowright')) dx += 900 * dt;
  if (Input.down('arrowup')) dy -= 500 * dt; if (Input.down('arrowdown')) dy += 500 * dt;
  if (dx || dy) { C.yaw += dx * sens; C.pitch = clamp(C.pitch + dy * sens, -0.55, 0.9); C.lastLook = G.clock; }
  P.aimDown = Input.mouse.right && !P.inTruck;
  C.dist = lerp(C.dist, P.aimDown ? 13 : 24, Math.min(1, dt * 8));
}
function spawnHunter() {
  for (let i = 0; i < 20; i++) {
    const a = rand(0, TAU), d = rand(380, 450), x = P.x + Math.cos(a) * d, y = P.y + Math.sin(a) * d;
    if (x < 50 || y < 50 || x > WORLD.W - 50 || y > WORLD.H - 50) continue;
    if (resolve(x, y, 4).hit || inWater(x, y, 4) || buildingAt(x, y)) continue;
    addEnemy('lisle', x, y, { alert: 1 });
    say('You feel it before you see him. Someone out there, walking toward you. Not hurrying.', 5);
    G.lisleCD = 999;
    return;
  }
}
const RADIO = {
  a: [`KXRS 1380, Fort Stockton. High today a hundred and four. No rain in sight, and none in mind.`, `"...friends, the Lord does not give us more than we can carry. But brothers and sisters, some days He comes awful close." — Brother Elam's Hour`, `Feeder steers down another two dollars at the Pecos auction. Ain't that a song.`, `"That was an old one, folks, from back when they still wrote songs about trains."`],
  b: [`The Sheriff's Office asks anyone with information on a small aircraft found on the salt flats east of Cuervo to call...`, `A body was recovered from a bar ditch on Highway 90 this morning. Identity withheld pending notification.`, `"...and the wages of sin is death, friends, but the Lord keeps a payment plan." — Brother Elam's Hour`, `Wind advisory for the Big Bend country this afternoon. Secure your loose things.`],
  c: [`Lyle Hollister, sixty-eight, a rancher well known in Arroyo Seco County, was found dead at his home last evening. Sheriff Pruitt declined to comment.`, `"Every debt will be called, friends. Every one. The only question is whether you know you owe it." — Brother Elam's Hour`, `Customs at Paso Viejo reports the crossing open, with delays.`, `Static. Then a man reading cattle prices in Spanish, very slowly, like a prayer.`]
};
function radioLine() { const i = G.stageIdx(); return pick(i <= 2 ? RADIO.a : i <= 5 ? RADIO.b : RADIO.c); }

// ================= RENDER =================
function resize() {
  DPR = Math.min(window.devicePixelRatio || 1, 1.5);
  W = innerWidth; H = innerHeight;
  canvas.width = W * DPR | 0; canvas.height = H * DPR | 0;
  R3.resize(W, H);
  vignette = document.createElement('canvas'); vignette.width = W; vignette.height = H;
  const v = vignette.getContext('2d'), g = v.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.3, W / 2, H / 2, Math.max(W, H) * 0.72);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.6, 'rgba(6,3,0,.25)'); g.addColorStop(1, 'rgba(4,2,0,.85)'); v.fillStyle = g; v.fillRect(0, 0, W, H);
}
function makeGrain() {
  for (let k = 0; k < 4; k++) {
    const c = document.createElement('canvas'); c.width = c.height = 160;
    const g = c.getContext('2d'), d = g.createImageData(160, 160);
    for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 34; }
    g.putImageData(d, 0, 0); grainCvs.push(c);
  }
}
// Where the crosshair points: march the camera ray through the world, then aim the gun from the player at that spot.
function aimPoint() {
  const C = R3.CAM, cam = R3.camera, dir = new THREE.Vector3(0, 0, -1).applyQuaternion(cam.quaternion);
  const ox = cam.position.x, oh = cam.position.y, oz = cam.position.z;
  const far = 520, ws = wallsNear(ox, oz, ox + dir.x * far, oz + dir.z * far);
  const tg = [];
  for (const e of ents) if (e.alive && !e.hidden && dist(e.x, e.y, ox, oz) < far + 20) tg.push(e);
  for (let t = 4; t < far; t += 2) {
    const x = ox + dir.x * t, z = oz + dir.z * t, h = oh + dir.y * t, gh = groundH(x, z);
    if (h < gh) return { x, y: z, h: gh, t };
    if (h < gh + WALL_H + 2 && solidPt(x, z, ws) && dist(x, z, P.x, P.y) > 6) return { x, y: z, h, t };
    for (const e of tg) if (h < gh + 10 && dist(x, z, e.x, e.y) < e.r + 0.6) return { x, y: z, h, t, ent: e };
  }
  return { x: ox + dir.x * far, y: oz + dir.z * far, h: oh + dir.y * far, t: far };
}
function playerAim() {
  if (!R3.ready) return P.a;
  const p = aimPoint(); G.aimPt = p;
  if (dist(P.x, P.y, p.x, p.y) < 7) return R3.CAM.yaw;
  return angTo(P.x, P.y, p.x, p.y);
}
function render() {
  if (R3.ready) R3.frame(G.frameDt || 0.016);
  const c = ctx;
  c.setTransform(DPR, 0, 0, DPR, 0, 0);
  c.clearRect(0, 0, W, H);
  if (G.state === 'title') return;
  // dust storm wash
  const s = G.storm || 0;
  if (s > 0.05) {
    c.fillStyle = `rgba(120,86,52,${s * 0.32})`; c.fillRect(0, 0, W, H);
    c.strokeStyle = `rgba(200,170,130,${s * 0.25})`; c.lineWidth = 1;
    for (let i = 0; i < 90 * s; i++) { const x = (Math.random() * (W + 200)) - 100, y = Math.random() * H; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 40 + Math.random() * 60, y + 6); c.stroke(); }
  }
  c.drawImage(vignette, 0, 0);
  const thr = lisleThreat();
  if (thr > 0.2) { c.fillStyle = `rgba(0,0,0,${(thr - 0.2) * 0.4 * (0.8 + 0.2 * Math.sin(G.clock * 3))})`; c.fillRect(0, 0, W, H); }
  if (P.hurtT > 0 || P.hp < 35) { const a = Math.max(P.hurtT * 1.4, P.hp < 35 ? (35 - P.hp) / 60 * (0.7 + 0.3 * Math.sin(G.clock * 5)) : 0); const g = c.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.3, W / 2, H / 2, Math.max(W, H) * 0.7); g.addColorStop(0, 'rgba(120,0,0,0)'); g.addColorStop(1, `rgba(120,0,0,${a})`); c.fillStyle = g; c.fillRect(0, 0, W, H); }
  const gr = grainCvs[(G.clock * 24 | 0) % grainCvs.length];
  c.globalAlpha = 0.6; c.fillStyle = c.createPattern(gr, 'repeat'); c.save(); c.translate(Math.random() * 160, Math.random() * 160); c.fillRect(-160, -160, W + 320, H + 320); c.restore(); c.globalAlpha = 1;
  // letterbox: always a thin cinematic bar, thicker in conversation
  const lb = Dlg.active || Card.active ? 1 : 0.35; G.lb = lerp(G.lb || 0, lb, 0.1);
  { const h = H * 0.085 * G.lb; c.fillStyle = '#000'; c.fillRect(0, 0, W, h); c.fillRect(0, H - h, W, h); }
  if (G.state === 'play' && !Dlg.active && !Card.active) { drawHUD(c); if (G.showMap) drawMap(c); }
  if (G.state === 'play' && !Dlg.active && !Card.active && !G.paused && !G.showMap && !Input.locked && !P.inTruck && Input.lockFailed !== true && G.clock - (G.lockHintT || -9) > 0) {
    c.textAlign = 'center'; c.font = 'italic 13px Georgia, serif'; c.fillStyle = 'rgba(240,228,204,.55)'; c.fillText('Click to take the mouse', W / 2, 22 + H * 0.085 * G.lb);
  }
}
function fmtTime(t) { const h = Math.floor(t), m = Math.floor((t - h) * 60), hh = ((h + 11) % 12) + 1; return `${hh}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`; }
function currentTargets() {
  const st = STAGES[G.stage]; if (!st) return [];
  if (st.targetsDyn) { const d = st.targetsDyn(); if (d) return d; }
  return st.targets ? st.targets() : [];
}
function drawHUD(c) {
  c.textBaseline = 'alphabetic';
  // top-left: time & objective
  c.font = '13px Georgia, serif'; c.textAlign = 'left';
  c.fillStyle = 'rgba(232,220,196,.75)'; c.fillText(`Day ${G.day}  ·  ${fmtTime(G.time)}`, 22, 30);
  const obj = G.objOverride || (STAGES[G.stage] && STAGES[G.stage].obj) || '';
  c.font = `italic ${G.objFlash > 0 ? 18 : 16}px Georgia, serif`;
  c.fillStyle = G.objFlash > 0 ? `rgba(255,232,190,${0.75 + 0.25 * Math.sin(G.clock * 6)})` : 'rgba(240,228,204,.92)';
  wrapText(c, obj, 22, 54, Math.min(470, W - 260), 21, true);
  // bottom-left: health/weapon
  const bx = 22, by = H - 66;
  c.fillStyle = 'rgba(0,0,0,.45)'; c.fillRect(bx, by, 190, 9);
  c.fillStyle = '#9a1e16'; c.fillRect(bx, by, 190 * clamp(P.hp / P.maxhp, 0, 1), 9);
  c.fillStyle = 'rgba(0,0,0,.45)'; c.fillRect(bx, by + 13, 190, 3);
  c.fillStyle = 'rgba(232,220,196,.6)'; c.fillRect(bx, by + 13, 190 * P.stamina / 100, 3);
  const gun = GUNS[P.weapon];
  c.font = '14px Georgia, serif'; c.fillStyle = 'rgba(240,228,204,.92)';
  c.fillText(`${gun.name}   ${P.reloadT > 0 ? 'reloading…' : P.mag[P.weapon] + ' / ' + P.ammo[gun.ammo]}`, bx, by + 36);
  c.font = '12px Georgia, serif'; c.fillStyle = 'rgba(232,220,196,.6)';
  c.fillText(`Bandages ${P.bandages}  ·  [F] light ${P.flashlight ? 'on' : 'off'}  ·  [J] journal  ·  [M] map`, bx, by + 54);
  if (P.bandT > 0) { c.fillStyle = 'rgba(240,228,204,.9)'; c.fillText('Binding the wound…', bx, by - 10); }
  // bottom-right: money & heat
  c.textAlign = 'right'; c.font = '13px Georgia, serif'; c.fillStyle = 'rgba(240,228,204,.85)';
  c.fillText(`Wallet ${fmtMoney(P.wallet)}${P.cash ? '   ·   Case ' + fmtMoney(P.cash) : ''}`, W - 22, H - 46);
  if (G.stageIdx() >= 3) {
    const h = G.heat, txt = getEnt('lisle') ? 'He is here.' : h > 85 ? 'Someone is asking about you.' : h > 50 ? 'People are talking.' : 'Quiet.';
    c.font = 'italic 13px Georgia, serif'; c.fillStyle = getEnt('lisle') ? `rgba(220,90,70,${0.7 + 0.3 * Math.sin(G.clock * 4)})` : h > 85 ? 'rgba(230,160,110,.9)' : 'rgba(232,220,196,.6)';
    c.fillText(txt, W - 22, H - 26);
  }
  // truck gauges
  if (P.inTruck) {
    c.textAlign = 'right'; c.font = '22px Georgia, serif'; c.fillStyle = 'rgba(240,228,204,.92)';
    c.fillText(`${Math.round(Math.abs(TRUCK.v) * 0.45)} mph`, W - 22, H - 92);
    c.fillStyle = 'rgba(0,0,0,.45)'; c.fillRect(W - 142, H - 82, 120, 6);
    c.fillStyle = TRUCK.fuel < 20 ? '#c8402a' : '#c8a640'; c.fillRect(W - 142, H - 82, 120 * TRUCK.fuel / 100, 6);
    c.font = '11px Georgia, serif'; c.fillStyle = 'rgba(232,220,196,.6)'; c.fillText('fuel', W - 148, H - 76);
  }
  // radio
  if (G.radio) { c.textAlign = 'left'; c.font = 'italic 13px Georgia, serif'; c.fillStyle = `rgba(230,190,120,${Math.min(1, G.radio.t, 9 - G.radio.t)})`; wrapText(c, '♪ ' + G.radio.text, 22, H - 116, 440, 17); }
  // waypoint arrows
  for (const t of currentTargets()) drawMarker(c, t);
  drawMinimap(c);
  // prompt
  if (G.prompt) { c.textAlign = 'center'; c.font = '15px Georgia, serif'; const s = `[E]  ${G.prompt.label}`, w = c.measureText(s).width; c.fillStyle = 'rgba(0,0,0,.55)'; c.fillRect(W / 2 - w / 2 - 12, H - 150, w + 24, 28); c.fillStyle = '#f0e4cc'; c.fillText(s, W / 2, H - 131); }
  // narration
  if (G.msg) { const a = Math.min(1, G.msg.t * 3, (G.msg.dur - G.msg.t) * 2); c.textAlign = 'center'; c.font = 'italic 18px Georgia, serif'; c.fillStyle = `rgba(0,0,0,${0.5 * a})`; const lines = wrapLines(c, G.msg.text, Math.min(760, W - 60)); const lh = 25, top = H - 200 - lines.length * lh; c.fillRect(W / 2 - Math.min(800, W - 40) / 2, top - 20, Math.min(800, W - 40), lines.length * lh + 16); c.fillStyle = `rgba(245,234,212,${a})`; lines.forEach((l, i) => c.fillText(l, W / 2, top + i * lh)); }
  // crosshair (screen centre; the shot leaves the gun toward whatever is under it)
  if (!P.inTruck && P.alive) {
    const x = W / 2, y = H / 2, sp = 4 + GUNS[P.weapon].spread * 120 * (P.aimDown ? 0.6 : 1), hit = G.aimPt && G.aimPt.ent && G.aimPt.ent.kind !== 'animal';
    c.strokeStyle = hit ? 'rgba(230,140,110,.9)' : 'rgba(240,228,204,.75)'; c.lineWidth = 1.5; c.beginPath();
    c.moveTo(x - sp - 7, y); c.lineTo(x - sp, y); c.moveTo(x + sp, y); c.lineTo(x + sp + 7, y); c.moveTo(x, y - sp - 7); c.lineTo(x, y - sp); c.moveTo(x, y + sp); c.lineTo(x, y + sp + 7); c.stroke();
    c.fillStyle = c.strokeStyle; c.fillRect(x - 1, y - 1, 2, 2);
  }
}
function drawMarker(c, t) {
  const s = R3.project(t.x, groundH(t.x, t.y) + 12, t.y), m = 46;
  if (s.behind) { s.x = W - s.x; s.y = H + 400; }
  const d = dist(P.x, P.y, t.x, t.y), miles = d * 0.22 / 1609;
  const ds = d * 0.22 < 300 ? `${Math.round(d * 0.22)} m` : `${(d * 0.22 / 1609).toFixed(1)} mi`;
  c.font = '12px Georgia, serif'; c.textAlign = 'center';
  if (s.x > m && s.x < W - m && s.y > m && s.y < H - m) {
    if (d < 25) return;
    const bob = Math.sin(G.clock * 3) * 3;
    c.fillStyle = 'rgba(240,210,150,.9)'; c.beginPath(); c.moveTo(s.x, s.y - 24 + bob); c.lineTo(s.x - 6, s.y - 34 + bob); c.lineTo(s.x + 6, s.y - 34 + bob); c.fill();
    if (t.label) { c.fillStyle = 'rgba(240,228,204,.85)'; c.fillText(t.label, s.x, s.y - 40 + bob); }
    return;
  }
  const a = Math.atan2(s.y - H / 2, s.x - W / 2);
  const ex = clamp(W / 2 + Math.cos(a) * W, m, W - m), ey = clamp(H / 2 + Math.sin(a) * H, m + 60, H - m - 40);
  c.save(); c.translate(ex, ey); c.rotate(a); c.fillStyle = 'rgba(240,210,150,.9)'; c.beginPath(); c.moveTo(12, 0); c.lineTo(-6, -8); c.lineTo(-2, 0); c.lineTo(-6, 8); c.fill(); c.restore();
  c.fillStyle = 'rgba(240,228,204,.85)'; c.fillText((t.label ? t.label + ' · ' : '') + ds, ex - Math.cos(a) * 26, ey - Math.sin(a) * 22 + 4);
}
function drawMinimap(c) {
  const R = Math.min(78, W * 0.08), cx = W - R - 22, cy = R + 22 + H * 0.03, sc = 0.11;
  c.save(); c.beginPath(); c.arc(cx, cy, R, 0, TAU); c.clip();
  c.fillStyle = 'rgba(40,30,20,.78)'; c.fillRect(cx - R, cy - R, R * 2, R * 2);
  const tx = x => cx + (x - P.x) * sc, ty = y => cy + (y - P.y) * sc;
  c.fillStyle = 'rgba(200,200,190,.12)'; c.beginPath(); c.arc(tx(6600), ty(1300), 1250 * sc, 0, TAU); c.fill();
  c.fillStyle = 'rgba(120,70,40,.7)'; for (const m of MESAS) { c.beginPath(); c.arc(tx(m[0]), ty(m[1]), m[2] * sc, 0, TAU); c.fill(); }
  c.strokeStyle = 'rgba(80,110,100,.9)'; c.lineWidth = 3; c.beginPath(); for (let x = P.x - 1600; x < P.x + 1600; x += 40) c.lineTo(tx(x), ty(riverY(x))); c.stroke();
  for (const r of ROADS) { c.strokeStyle = r.type === 'asphalt' ? 'rgba(220,210,190,.7)' : 'rgba(200,170,130,.45)'; c.lineWidth = r.type === 'asphalt' ? 2 : 1.2; c.beginPath(); r.pts.forEach((p, i) => i ? c.lineTo(tx(p[0]), ty(p[1])) : c.moveTo(tx(p[0]), ty(p[1]))); c.stroke(); }
  c.fillStyle = 'rgba(232,220,196,.8)'; for (const b of BUILDINGS) c.fillRect(tx(b.x), ty(b.y), Math.max(2, b.w * sc), Math.max(2, b.h * sc));
  if (!P.inTruck) { c.fillStyle = '#6a8aaa'; c.fillRect(tx(TRUCK.x) - 2, ty(TRUCK.y) - 2, 4, 4); }
  c.restore();
  for (const t of currentTargets()) {
    let x = tx(t.x) - cx, y = ty(t.y) - cy; const l = Math.hypot(x, y); if (l > R - 5) { x = x / l * (R - 5); y = y / l * (R - 5); }
    c.fillStyle = '#f0d296'; c.beginPath(); c.arc(cx + x, cy + y, 3.5, 0, TAU); c.fill();
  }
  c.save(); c.translate(cx, cy); c.rotate(P.inTruck ? TRUCK.a : P.a); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(6, 0); c.lineTo(-4, -4); c.lineTo(-4, 4); c.fill(); c.restore();
  c.strokeStyle = 'rgba(232,220,196,.5)'; c.lineWidth = 1.5; c.beginPath(); c.arc(cx, cy, R, 0, TAU); c.stroke();
  c.fillStyle = 'rgba(232,220,196,.7)'; c.font = '10px Georgia'; c.textAlign = 'center'; c.fillText('N', cx, cy - R + 11);
}
function buildMapImg() {
  const S = 220, cv = document.createElement('canvas'); cv.width = cv.height = S;
  const g = cv.getContext('2d'), d = g.createImageData(S, S), k = WORLD.W / S;
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const [r, gg, b] = groundRGB(i * k, j * k), o = (j * S + i) * 4; d.data[o] = r * 0.8; d.data[o + 1] = gg * 0.8; d.data[o + 2] = b * 0.75; d.data[o + 3] = 255; }
  g.putImageData(d, 0, 0); mapImg = cv;
}
function drawMap(c) {
  if (!mapImg) buildMapImg();
  c.fillStyle = 'rgba(10,7,5,.85)'; c.fillRect(0, 0, W, H);
  const S = Math.min(W, H) * 0.86, ox = (W - S) / 2, oy = (H - S) / 2, k = S / WORLD.W;
  c.save(); c.beginPath(); c.rect(ox, oy, S, S); c.clip(); c.imageSmoothingEnabled = true; c.drawImage(mapImg, ox, oy, S, S);
  const tx = x => ox + x * k, ty = y => oy + y * k;
  c.fillStyle = 'rgba(110,60,35,.85)'; for (const m of MESAS) { c.beginPath(); c.arc(tx(m[0]), ty(m[1]), m[2] * k, 0, TAU); c.fill(); }
  c.strokeStyle = '#4b6a5c'; c.lineWidth = Math.max(2, 80 * k); c.beginPath(); for (let x = 0; x <= WORLD.W; x += 50) c.lineTo(tx(x), ty(riverY(x))); c.stroke();
  for (const r of ROADS) { c.strokeStyle = r.type === 'asphalt' ? '#3a3632' : '#8a6c4c'; c.lineWidth = r.type === 'asphalt' ? 3 : 1.8; c.beginPath(); r.pts.forEach((p, i) => i ? c.lineTo(tx(p[0]), ty(p[1])) : c.moveTo(tx(p[0]), ty(p[1]))); c.stroke(); }
  c.fillStyle = '#e8dcc4'; for (const b of BUILDINGS) c.fillRect(tx(b.x), ty(b.y), Math.max(2, b.w * k), Math.max(2, b.h * k));
  c.font = '13px Georgia, serif'; c.textAlign = 'center';
  for (const k2 of ['home', 'crash', 'town', 'motel', 'hollister', 'mine', 'bridge', 'santalucia']) { const l = LOCS[k2]; c.fillStyle = 'rgba(0,0,0,.6)'; c.fillText(l.name, tx(l.x) + 1, ty(l.y) - 9); c.fillStyle = '#f0e4cc'; c.fillText(l.name, tx(l.x), ty(l.y) - 10); }
  c.fillStyle = 'rgba(240,228,204,.55)'; c.font = 'italic 12px Georgia'; c.fillText('MÉXICO', tx(6800), ty(7700)); c.fillText('Rio Grande', tx(3000), ty(riverY(3000)) + 22);
  for (const t of currentTargets()) { c.fillStyle = '#f0d296'; c.beginPath(); c.arc(tx(t.x), ty(t.y), 6 + Math.sin(G.clock * 4) * 2, 0, TAU); c.fill(); }
  c.fillStyle = '#6a8aaa'; c.fillRect(tx(TRUCK.x) - 3, ty(TRUCK.y) - 3, 6, 6);
  c.save(); c.translate(tx(P.x), ty(P.y)); c.rotate(P.inTruck ? TRUCK.a : P.a); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(9, 0); c.lineTo(-6, -6); c.lineTo(-6, 6); c.fill(); c.restore();
  c.restore();
  c.strokeStyle = 'rgba(232,220,196,.4)'; c.strokeRect(ox, oy, S, S);
  c.fillStyle = '#e8dcc4'; c.font = '18px Georgia, serif'; c.textAlign = 'left'; c.fillText('ARROYO SECO COUNTY', ox, oy - 12);
  c.textAlign = 'right'; c.font = 'italic 13px Georgia'; c.fillText('[M] close', ox + S, oy - 12);
}
function wrapLines(c, text, maxW) {
  const out = [];
  for (const para of String(text).split('\n')) { let line = ''; for (const w of para.split(' ')) { const t = line ? line + ' ' + w : w; if (c.measureText(t).width > maxW && line) { out.push(line); line = w; } else line = t; } out.push(line); }
  return out;
}
function wrapText(c, text, x, y, maxW, lh, shadow) {
  wrapLines(c, text, maxW).forEach((l, i) => { if (shadow) { const f = c.fillStyle; c.fillStyle = 'rgba(0,0,0,.6)'; c.fillText(l, x + 1, y + i * lh + 1); c.fillStyle = f; } c.fillText(l, x, y + i * lh); });
}

// ================= BOOT =================
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now; G.frameDt = dt;
  try { update(dt); if (G.state === 'title') { R3.CAM.yaw += dt * 0.03; R3.CAM.pitch = 0.05; } render(); } catch (err) { console.error(err); }
  Input.endFrame();
  requestAnimationFrame(frame);
}
function boot() {
  canvas = $('hud'); ctx = canvas.getContext('2d'); glc = $('game');
  resetPlayer(); resetTruck();
  P.x = 1515; P.y = 1800; P.a = Math.PI / 2;
  try { R3.init(glc); } catch (err) { console.error(err); $('nogl').style.display = 'flex'; }
  Input.init(glc); resize(); makeGrain();
  Input.wantLock = () => G.state === 'play' && !Dlg.active && !Card.active && !G.paused && !G.showMap;
  addEventListener('resize', resize);
  const save = readSave();
  $('bcont').style.display = save ? 'block' : 'none';
  $('bnew').onclick = () => { Sfx.init(); Sfx.resume(); $('title').style.display = 'none'; try { localStorage.removeItem('caliche_save'); } catch (e) { } newGame(); };
  $('bcont').onclick = () => { const s = readSave(); if (!s) return; Sfx.init(); Sfx.resume(); $('title').style.display = 'none'; loadState(s); say(`Day ${G.day}. ${STAGES[G.stage].obj}`, 4); };
  $('presume').onclick = closeAll;
  $('pjournal').onclick = () => { closeAll(); openJournal(); };
  $('pquit').onclick = () => { checkpointSave(); closeAll(); G.state = 'title'; $('title').style.display = 'flex'; $('bcont').style.display = 'block'; };
  $('jclose').onclick = closeAll;
  $('nclose').onclick = closeNote;
  $('eretry').onclick = () => { $('ending').style.display = 'none'; if (G.checkpoint) loadState(G.checkpoint); };
  $('etitlebtn').onclick = () => { $('ending').style.display = 'none'; G.state = 'title'; $('title').style.display = 'flex'; $('bcont').style.display = readSave() ? 'block' : 'none'; };
  addEventListener('pointerdown', () => { Sfx.init(); Sfx.resume(); });
  if (window.claude && window.claude.hot && window.claude.hot.snapshot) window.claude.hot.snapshot(() => ({ save: G.checkpoint || readSave() }));
  window.__G = G;
  requestAnimationFrame(frame);
}
addEventListener('DOMContentLoaded', boot);
