'use strict';
// All sound is synthesized: wind, engine, gunfire, a sparse guitar, a heartbeat.
const Sfx = {
  ctx: null, master: null, nextPluck: 4, nextHowl: 30, beatT: 0,
  init() {
    if (this.ctx) return;
    const C = window.AudioContext || window.webkitAudioContext;
    if (!C) return;
    try { this.ctx = new C(); } catch (e) { return; }
    const ctx = this.ctx;
    this.master = ctx.createGain(); this.master.gain.value = 0.7; this.master.connect(ctx.destination);
    const len = ctx.sampleRate * 2, buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    this.noise = buf;
    // wind
    const n = ctx.createBufferSource(); n.buffer = buf; n.loop = true;
    const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 380; f.Q.value = 0.7;
    const g = ctx.createGain(); g.gain.value = 0.04;
    n.connect(f); f.connect(g); g.connect(this.master); n.start();
    this.wind = { f, g };
    // engine
    const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = 38;
    const o2 = ctx.createOscillator(); o2.type = 'square'; o2.frequency.value = 19;
    const of = ctx.createBiquadFilter(); of.type = 'lowpass'; of.frequency.value = 260;
    const og = ctx.createGain(); og.gain.value = 0;
    o.connect(of); o2.connect(of); of.connect(og); og.connect(this.master); o.start(); o2.start();
    this.engine = { o, o2, g: og };
    // low drone
    const dr = ctx.createOscillator(); dr.type = 'sine'; dr.frequency.value = 55;
    const dr2 = ctx.createOscillator(); dr2.type = 'sine'; dr2.frequency.value = 55.4;
    const dg = ctx.createGain(); dg.gain.value = 0.0;
    dr.connect(dg); dr2.connect(dg); dg.connect(this.master); dr.start(); dr2.start();
    this.drone = dg;
  },
  resume() { if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume().catch(() => {}); },
  env(node, t0, a, peak, dec) {
    node.gain.setValueAtTime(0.0001, t0);
    node.gain.exponentialRampToValueAtTime(peak, t0 + a);
    node.gain.exponentialRampToValueAtTime(0.0001, t0 + a + dec);
  },
  shot(kind, d) {
    if (!this.ctx) return;
    const ctx = this.ctx, t = ctx.currentTime;
    const vol = clamp(1 - (d || 0) / 1600, 0.05, 1);
    const src = ctx.createBufferSource(); src.buffer = this.noise;
    const f = ctx.createBiquadFilter(); f.type = 'lowpass';
    f.frequency.value = kind === 'sg' ? 1800 : kind === 'rifle' ? 3200 : 2400;
    const g = ctx.createGain();
    src.connect(f); f.connect(g); g.connect(this.master);
    this.env(g, t, 0.003, 0.9 * vol, kind === 'sg' ? 0.55 : kind === 'rifle' ? 0.9 : 0.4);
    src.start(t, Math.random()); src.stop(t + 1.2);
    const o = ctx.createOscillator(); o.type = 'sine';
    o.frequency.setValueAtTime(kind === 'sg' ? 90 : 120, t); o.frequency.exponentialRampToValueAtTime(30, t + 0.25);
    const og = ctx.createGain(); o.connect(og); og.connect(this.master);
    this.env(og, t, 0.002, 0.8 * vol, 0.3); o.start(t); o.stop(t + 0.4);
  },
  click() { this.tone(900, 0.03, 0.15, 'square'); },
  tone(freq, dur, vol, type) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime, o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = type || 'sine'; o.frequency.value = freq; o.connect(g); g.connect(this.master);
    this.env(g, t, 0.005, vol, dur); o.start(t); o.stop(t + dur + 0.05);
  },
  thud() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime, o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.frequency.setValueAtTime(70, t); o.frequency.exponentialRampToValueAtTime(25, t + 0.2);
    o.connect(g); g.connect(this.master); this.env(g, t, 0.005, 0.7, 0.25); o.start(t); o.stop(t + 0.3);
  },
  pluck(freq, vol) {
    if (!this.ctx) return;
    const ctx = this.ctx, sr = ctx.sampleRate, n = Math.floor(sr * 3), b = ctx.createBuffer(1, n, sr), d = b.getChannelData(0);
    const p = Math.max(2, Math.floor(sr / freq)), ring = new Float32Array(p);
    for (let i = 0; i < p; i++) ring[i] = Math.random() * 2 - 1;
    let idx = 0;
    for (let i = 0; i < n; i++) {
      const nx = (idx + 1) % p; const v = ring[idx];
      ring[idx] = 0.497 * (v + ring[nx]); d[i] = v; idx = nx;
    }
    const s = ctx.createBufferSource(); s.buffer = b;
    const g = ctx.createGain(); g.gain.value = vol || 0.12;
    const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 2200;
    s.connect(f); f.connect(g); g.connect(this.master); s.start();
  },
  howl() {
    if (!this.ctx) return;
    const ctx = this.ctx, t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'triangle';
    o.frequency.setValueAtTime(500, t); o.frequency.linearRampToValueAtTime(900, t + 0.6);
    o.frequency.linearRampToValueAtTime(820, t + 1.4); o.frequency.linearRampToValueAtTime(560, t + 2.0);
    o.connect(g); g.connect(this.master);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.03, t + 0.4); g.gain.linearRampToValueAtTime(0.0001, t + 2.1);
    o.start(t); o.stop(t + 2.2);
  },
  heartbeat(v) {
    if (!this.ctx) return;
    const ctx = this.ctx, t = ctx.currentTime;
    [0, 0.22].forEach((dt, i) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.value = i ? 48 : 58; o.connect(g); g.connect(this.master);
      this.env(g, t + dt, 0.01, 0.5 * v, 0.18); o.start(t + dt); o.stop(t + dt + 0.25);
    });
  },
  // E minor pentatonic-ish, low register
  scale: [82.4, 98, 110, 123.5, 146.8, 164.8, 196, 220, 246.9],
  update(dt) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const storm = G.storm || 0;
    const night = darkness(G.time);
    this.wind.g.gain.setTargetAtTime(0.03 + storm * 0.16 + 0.015 * Math.sin(t * 0.3), t, 0.5);
    this.wind.f.frequency.setTargetAtTime(300 + 200 * Math.sin(t * 0.17) + storm * 300, t, 0.5);
    const playing = G.state === 'play';
    const inT = playing && P.inTruck;
    const sp = Math.abs(TRUCK.v);
    this.engine.g.gain.setTargetAtTime(inT ? 0.05 + sp / 380 * 0.06 : 0, t, 0.15);
    this.engine.o.frequency.setTargetAtTime(36 + sp * 0.22, t, 0.1);
    this.engine.o2.frequency.setTargetAtTime(18 + sp * 0.11, t, 0.1);
    const threat = playing ? lisleThreat() : 0;
    this.drone.gain.setTargetAtTime(0.012 + night * 0.02 + threat * 0.05, t, 1.5);
    if (!playing) return;
    this.nextPluck -= dt;
    if (this.nextPluck <= 0) {
      const n = 1 + (Math.random() * 3 | 0);
      for (let i = 0; i < n; i++) setTimeout(() => this.pluck(pick(this.scale), 0.09), i * rand(280, 600));
      this.nextPluck = rand(6, 14) * (threat > 0.3 ? 0.6 : 1);
    }
    if (night > 0.6) { this.nextHowl -= dt; if (this.nextHowl <= 0) { this.howl(); this.nextHowl = rand(40, 90); } }
    if (threat > 0.15) {
      this.beatT -= dt;
      if (this.beatT <= 0) { this.heartbeat(threat); this.beatT = lerp(1.3, 0.55, threat); }
    }
  }
};
