'use strict';
// ================= 3D RENDERER (three.js r128) =================
// World logic stays in the 2D plane (x east, y south). In 3D: X = x, Z = y, Y = height.
// Scale: 1 unit ≈ 0.2 m. A man is ~9 units tall.

const WALL_H = 17;
const FLAT = [[1515, 1800, 260], [6600, 1300, 240], [4350, 3000, 950], [6300, 3080, 360], [3000, 4600, 280], [1330, 5930, 240], [5150, 7650, 360]];
function groundH(x, y) {
  if (Math.abs(x - BRIDGE_X) < 38 && Math.abs(y - riverY(x)) < 66) return 2.2;
  let h = (Noise.fbm(x / 700 + 11, y / 700 - 7, 3) - 0.5) * 80 + (Noise.n2(x / 160, y / 160) - 0.5) * 8;
  let m = smooth(clamp((distRoad(x, y) - 4) / 80, 0, 1));
  for (const z of FLAT) { const d = dist(x, y, z[0], z[1]); if (d < z[2] + 140) m = Math.min(m, smooth(clamp((d - z[2]) / 140, 0, 1))); }
  const sf = dist(x, y, 6600, 1300); if (sf < 1300) m *= smooth(clamp((sf - 500) / 800, 0, 1));
  let base = h * m;
  const dv = Math.abs(y - riverY(x));
  if (dv < 140) base = lerp(-10, base, smooth(clamp((dv - 40) / 100, 0, 1)));
  return base;
}

const R3 = {
  ready: false, chunks: new Map(), meshes: new Set(), itemSprites: new Map(), lightPool: [], tracerPool: [],
  CAM: { yaw: -Math.PI / 2, pitch: 0.16, dist: 24, cur: 24, x: 0, y: 0, z: 0, lastLook: 0 },
};
const MATS = {};
function mat(color, opts) {
  const k = color + JSON.stringify(opts || {});
  if (!MATS[k]) MATS[k] = new THREE.MeshLambertMaterial(Object.assign({ color }, opts || {}));
  return MATS[k];
}
let GEO;
class Merger {
  constructor() { this.p = []; this.n = []; this.c = []; }
  add(geo, m, color) {
    const pos = geo.attributes.position, nor = geo.attributes.normal, nm = new THREE.Matrix3().getNormalMatrix(m), v = new THREE.Vector3(), col = new THREE.Color(color);
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i).applyMatrix4(m); this.p.push(v.x, v.y, v.z);
      v.fromBufferAttribute(nor, i).applyMatrix3(nm).normalize(); this.n.push(v.x, v.y, v.z);
      this.c.push(col.r, col.g, col.b);
    }
  }
  geo(g, x, y, z, sx, sy, sz, color, rx, ry, rz) {
    const m = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx || 0, ry || 0, rz || 0)), new THREE.Vector3(sx, sy, sz));
    this.add(g, m, color);
  }
  box(x, y, z, sx, sy, sz, color, ry) { this.geo(GEO.box, x, y, z, sx, sy, sz, color, 0, ry || 0, 0); }
  beam(x1, y1, z1, x2, y2, z2, t, color) {
    const a = new THREE.Vector3(x1, y1, z1), b = new THREE.Vector3(x2, y2, z2), d = b.clone().sub(a), len = d.length();
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
    this.add(GEO.box, new THREE.Matrix4().compose(a.add(b).multiplyScalar(0.5), q, new THREE.Vector3(t, len, t)), color);
  }
  mesh(material) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    g.computeBoundingSphere();
    return new THREE.Mesh(g, material || VCOL());
  }
}
let _vcol; function VCOL() { return _vcol || (_vcol = new THREE.MeshLambertMaterial({ vertexColors: true })); }
function vary(hex, k) { const c = new THREE.Color(hex); c.offsetHSL(0, 0, k); return c.getHex(); }

// ---------- init ----------
R3.init = function (canvas) {
  GEO = {
    box: new THREE.BoxGeometry(1, 1, 1).toNonIndexed(), ico: new THREE.IcosahedronGeometry(1, 0), dod: new THREE.DodecahedronGeometry(1, 0),
    cyl: new THREE.CylinderGeometry(1, 1, 1, 10).toNonIndexed(), cyl6: new THREE.CylinderGeometry(1, 1, 1, 6).toNonIndexed(), cone: new THREE.ConeGeometry(1, 1, 6).toNonIndexed(),
    sph: new THREE.SphereGeometry(1, 10, 8).toNonIndexed(),
  };
  const r = this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.25));
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
  this.aniso = r.capabilities.getMaxAnisotropy();
  const s = this.scene = new THREE.Scene();
  s.fog = new THREE.FogExp2(0x806850, 0.0012);
  this.camera = new THREE.PerspectiveCamera(62, 1, 1, 9000);
  this.camera.rotation.order = 'YXZ';
  this.hemi = new THREE.HemisphereLight(0x8090a0, 0x3a2a1a, 0.6); s.add(this.hemi);
  this.amb = new THREE.AmbientLight(0x202024, 0.15); s.add(this.amb);
  const sun = this.sun = new THREE.DirectionalLight(0xffe8c8, 1.2);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  const sc = sun.shadow.camera; sc.left = -260; sc.right = 260; sc.top = 260; sc.bottom = -260; sc.near = 10; sc.far = 1600;
  sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.6;
  s.add(sun); s.add(sun.target);
  this.buildSky(); this.buildFar(); this.buildMesas(); this.buildRiver(); this.buildBuildings(); this.buildStatics(); this.buildPoles();
  // lights
  this.flash = new THREE.SpotLight(0xfff0d8, 0, 300, 0.36, 0.55, 1.2); s.add(this.flash); s.add(this.flash.target);
  this.heads = [0, 1].map(() => { const l = new THREE.SpotLight(0xfff2d0, 0, 480, 0.42, 0.5, 1.1); s.add(l); s.add(l.target); return l; });
  this.muzzle = new THREE.PointLight(0xffc070, 0, 140, 2); s.add(this.muzzle);
  for (let i = 0; i < 8; i++) { const l = new THREE.PointLight(0xffa860, 0, 130, 2); s.add(l); this.lightPool.push(l); }
  this.lightSrc = [];
  for (const l of LAMPS) this.lightSrc.push({ x: l.x, y: l.y, h: 27, k: 1.4, d: 150, town: l.y < 4000, lamp: true });
  for (const b of BUILDINGS) if (b.lit) { this.lightSrc.push({ x: b.x + b.w / 2, y: b.y + b.h / 2, h: 12, k: 1.3, d: Math.max(b.w, b.h) * 1.3, town: b.x > 3400 && b.x < 5200 && b.y < 3400 }); }
  this.lightSrc.push({ x: 5150, y: 7650, h: 6, k: 1.6, d: 170, fire: true });
  // particles
  this.partGeo = new THREE.BufferGeometry(); this.partPos = new Float32Array(3000 * 3); this.partCol = new Float32Array(3000 * 3);
  this.partGeo.setAttribute('position', new THREE.BufferAttribute(this.partPos, 3)); this.partGeo.setAttribute('color', new THREE.BufferAttribute(this.partCol, 3));
  const dot = this.dotTex();
  this.partPts = new THREE.Points(this.partGeo, new THREE.PointsMaterial({ size: 3.2, vertexColors: true, map: dot, transparent: true, depthWrite: false, opacity: 0.85 }));
  this.partPts.frustumCulled = false; s.add(this.partPts);
  this.smokeGeo = new THREE.BufferGeometry(); this.smokePos = new Float32Array(1200 * 3); this.smokeGeo.setAttribute('position', new THREE.BufferAttribute(this.smokePos, 3));
  this.smokePts = new THREE.Points(this.smokeGeo, new THREE.PointsMaterial({ size: 26, color: 0x2a2624, map: dot, transparent: true, depthWrite: false, opacity: 0.32 }));
  this.smokePts.frustumCulled = false; s.add(this.smokePts);
  // dust motes
  const mg = new THREE.BufferGeometry(); this.motes = new Float32Array(500 * 3);
  for (let i = 0; i < 500; i++) { this.motes[i * 3] = rand(-160, 160); this.motes[i * 3 + 1] = rand(0, 40); this.motes[i * 3 + 2] = rand(-160, 160); }
  mg.setAttribute('position', new THREE.BufferAttribute(this.motes, 3));
  this.motePts = new THREE.Points(mg, new THREE.PointsMaterial({ size: 0.9, color: 0xd8c8a8, map: dot, transparent: true, depthWrite: false, opacity: 0.5 }));
  this.motePts.frustumCulled = false; s.add(this.motePts);
  // tracers
  for (let i = 0; i < 30; i++) {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(6), 3));
    const l = new THREE.Line(g, new THREE.LineBasicMaterial({ color: 0xffe8b0, transparent: true, opacity: 0.8 })); l.frustumCulled = false; l.visible = false; s.add(l); this.tracerPool.push(l);
  }
  this.muzzleSpr = new THREE.Sprite(new THREE.SpriteMaterial({ map: dot, color: 0xffd090, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false })); this.muzzleSpr.scale.set(6, 6, 1); this.muzzleSpr.visible = false; s.add(this.muzzleSpr);
  this.glintSpr = new THREE.Sprite(new THREE.SpriteMaterial({ map: dot, color: 0xffffff, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false })); this.glintSpr.visible = false; s.add(this.glintSpr);
  this.truck = this.makeTruck(); s.add(this.truck);
  this.bus = this.makeBus(); this.bus.visible = false; s.add(this.bus);
  this.birds = []; for (let i = 0; i < 9; i++) { const b = this.makeBird(); b.visible = false; s.add(b); this.birds.push(b); }
  this.weeds = []; for (let i = 0; i < 5; i++) { const w = new THREE.Mesh(new THREE.IcosahedronGeometry(3.2, 1), new THREE.MeshBasicMaterial({ color: 0x4a3a26, wireframe: true })); w.userData = { x: 0, y: 0, v: 0, life: 0 }; s.add(w); this.weeds.push(w); }
  this.playerMesh = this.makePerson(P); s.add(this.playerMesh);
  this.ready = true;
};
R3.resize = function (w, h) { if (!this.ready) return; this.renderer.setSize(w, h, false); this.camera.aspect = w / h; this.camera.updateProjectionMatrix(); };
R3.dotTex = function () {
  const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d'), gr = g.createRadialGradient(16, 16, 0, 16, 16, 16);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.4, 'rgba(255,255,255,.6)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 32, 32); return new THREE.CanvasTexture(c);
};

// ---------- sky ----------
R3.buildSky = function () {
  this.skyU = { top: { value: new THREE.Color(0x404858) }, hor: { value: new THREE.Color(0x907860) }, sunDir: { value: new THREE.Vector3(0, 1, 0) }, sunCol: { value: new THREE.Color(0xffc080) }, sunK: { value: 1 } };
  const m = new THREE.ShaderMaterial({
    uniforms: this.skyU, side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: `varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: `uniform vec3 top; uniform vec3 hor; uniform vec3 sunDir; uniform vec3 sunCol; uniform float sunK; varying vec3 vDir;
      void main(){ float h = max(vDir.y, 0.0); vec3 c = mix(hor, top, pow(h, 0.55));
        float s = max(dot(normalize(vDir), normalize(sunDir)), 0.0);
        c += sunCol * (pow(s, 900.0) * 1.6 + pow(s, 24.0) * 0.35 + pow(s, 4.0) * 0.12) * sunK;
        if (vDir.y < 0.0) c = hor;
        gl_FragColor = vec4(c, 1.0); }`
  });
  this.sky = new THREE.Mesh(new THREE.SphereGeometry(7000, 32, 16), m); this.scene.add(this.sky);
  const n = 1400, sg = new THREE.BufferGeometry(), sp = new Float32Array(n * 3), rr = mulberry32(77);
  for (let i = 0; i < n; i++) { const a = rr() * TAU, e = Math.asin(rr() * 0.98 + 0.02), R = 6500; sp[i * 3] = Math.cos(a) * Math.cos(e) * R; sp[i * 3 + 1] = Math.sin(e) * R; sp[i * 3 + 2] = Math.sin(a) * Math.cos(e) * R; }
  sg.setAttribute('position', new THREE.BufferAttribute(sp, 3));
  this.stars = new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xffffff, size: 2.2, sizeAttenuation: false, transparent: true, fog: false, depthWrite: false }));
  this.scene.add(this.stars);
  this.moon = new THREE.Mesh(new THREE.SphereGeometry(90, 16, 12), new THREE.MeshBasicMaterial({ color: 0xe8e4d8, fog: false, transparent: true })); this.scene.add(this.moon);
};
const SKY_KEYS = [
  // t, top, horizon/fog, sun color, sun k, hemi k, sky/hemi top, fog density
  [0, 0x020309, 0x07080e, 0x6070a0, 0.24, 0.2, 0x18203a, 0.0021],
  [4.8, 0x020309, 0x07080e, 0x6070a0, 0.24, 0.2, 0x18203a, 0.0021],
  [6.0, 0x161626, 0x4a2c26, 0xc0603a, 0.6, 0.38, 0x504058, 0.0018],
  [7.4, 0x3a4250, 0x9a8068, 0xe0b890, 1.05, 0.5, 0x7a8090, 0.0013],
  [12, 0x4e5660, 0xa89478, 0xf0e0c4, 1.25, 0.56, 0x8a9098, 0.0011],
  [16.5, 0x404652, 0xa07a5a, 0xe8a878, 1.15, 0.5, 0x807880, 0.0012],
  [18.7, 0x231a28, 0x9a3e22, 0xe0542a, 0.85, 0.36, 0x5a3a40, 0.0015],
  [20.0, 0x08080f, 0x2a1414, 0x803a30, 0.32, 0.2, 0x2a2030, 0.0019],
  [21.2, 0x020309, 0x07080e, 0x6070a0, 0.24, 0.2, 0x18203a, 0.0021],
  [24, 0x020309, 0x07080e, 0x6070a0, 0.24, 0.2, 0x18203a, 0.0021],
];
const _c1 = new THREE.Color(), _c2 = new THREE.Color();
function mixHex(a, b, t, out) { _c1.setHex(a); _c2.setHex(b); return out.copy(_c1).lerp(_c2, t); }
R3.updateSky = function () {
  const t = G.time; let i = 0; while (i < SKY_KEYS.length - 2 && SKY_KEYS[i + 1][0] <= t) i++;
  const A = SKY_KEYS[i], B = SKY_KEYS[i + 1], k = smooth(clamp((t - A[0]) / (B[0] - A[0]), 0, 1));
  const storm = G.storm || 0;
  mixHex(A[1], B[1], k, this.skyU.top.value); mixHex(A[2], B[2], k, this.skyU.hor.value);
  const dustCol = new THREE.Color(0x6a5038).multiplyScalar(0.4 + 0.6 * (1 - darkness(t)));
  this.skyU.hor.value.lerp(dustCol, storm * 0.8); this.skyU.top.value.lerp(dustCol, storm * 0.6);
  this.scene.fog.color.copy(this.skyU.hor.value);
  this.scene.fog.density = lerp(A[7], B[7], k) + storm * 0.0045;
  mixHex(A[3], B[3], k, this.sun.color); this.skyU.sunCol.value.copy(this.sun.color);
  this.sun.intensity = lerp(A[4], B[4], k) * (1 - storm * 0.55);
  this.hemi.intensity = lerp(A[5], B[5], k); mixHex(A[6], B[6], k, this.hemi.color); this.hemi.groundColor.setHex(0x2a1e14);
  // sun or moon direction
  const day = t > 5.6 && t < 20.4;
  let dir;
  if (day) { const az = (t - 6) / 12 * Math.PI, el = Math.max(0.06, Math.sin(clamp((t - 5.6) / 14.8, 0, 1) * Math.PI) * 0.82); dir = new THREE.Vector3(Math.cos(az) * Math.cos(el), Math.sin(el), Math.sin(az) * Math.cos(el) + 0.25); }
  else { const mt = (t + 24 - 20) % 24; const az = mt / 10 * Math.PI, el = 0.25 + Math.sin(mt / 9 * Math.PI) * 0.5; dir = new THREE.Vector3(Math.cos(az) * Math.cos(el), Math.sin(el), Math.sin(az) * Math.cos(el) - 0.3); }
  dir.normalize();
  this.skyU.sunDir.value.copy(dir); this.skyU.sunK.value = day ? 1 - storm * 0.8 : 0.15;
  const px = P.x, pz = P.y;
  this.sun.position.set(px + dir.x * 700, dir.y * 700, pz + dir.z * 700); this.sun.target.position.set(px, 0, pz);
  this.sky.position.set(this.camera.position.x, 0, this.camera.position.z);
  this.stars.position.copy(this.sky.position);
  const dk = darkness(t);
  this.stars.material.opacity = clamp((dk - 0.4) * 1.8, 0, 1) * (1 - storm);
  this.moon.visible = !day; this.moon.position.set(this.sky.position.x + dir.x * 6000, dir.y * 6000, this.sky.position.z + dir.z * 6000);
  this.moon.material.opacity = 1 - storm;
  this.amb.intensity = 0.08 + (1 - dk) * 0.1;
};

// ---------- terrain ----------
R3.buildFar = function () {
  const S = 384, cv = document.createElement('canvas'); cv.width = cv.height = S;
  const g = cv.getContext('2d'), d = g.createImageData(S, S), k = WORLD.W / S;
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const [r, gg, b] = groundRGB(i * k, j * k), o = (j * S + i) * 4; d.data[o] = r; d.data[o + 1] = gg; d.data[o + 2] = b; d.data[o + 3] = 255; }
  g.putImageData(d, 0, 0);
  g.save(); g.scale(1 / k, 1 / k);
  for (const rd of ROADS) { g.strokeStyle = rd.type === 'asphalt' ? '#4a4642' : '#a88c6a'; g.lineWidth = rd.w; poly(g, rd.pts); g.stroke(); }
  g.restore();
  mapImg = cv;
  const N = 110, geo = this.gridGeo(0, 0, WORLD.W, WORLD.H, N, -2.5);
  const tex = new THREE.CanvasTexture(cv); tex.anisotropy = this.aniso;
  const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ map: tex }));
  m.receiveShadow = false; this.scene.add(m); this.far = m;
  // outer ground beyond the county edge
  const out = new THREE.Mesh(new THREE.PlaneGeometry(40000, 40000), new THREE.MeshLambertMaterial({ color: 0x6a5440 }));
  out.rotation.x = -Math.PI / 2; out.position.set(4000, -6, 4000); this.scene.add(out);
};
R3.gridGeo = function (ox, oy, w, h, n, dy) {
  const pos = [], uv = [], idx = [];
  for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) {
    const x = ox + w * i / n, y = oy + h * j / n;
    pos.push(x, groundH(x, y) + (dy || 0), y); uv.push(i / n, 1 - j / n);
  }
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const a = j * (n + 1) + i, b = a + 1, c = a + n + 1, d = c + 1;
    idx.push(a, c, b, b, c, d);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals(); return g;
};
R3.updateChunks = function (budget) {
  const cx0 = Math.floor(this.camera.position.x / CHUNK), cy0 = Math.floor(this.camera.position.z / CHUNK), RAD = 3;
  const want = new Set();
  const list = [];
  for (let dy = -RAD; dy <= RAD; dy++) for (let dx = -RAD; dx <= RAD; dx++) {
    const cx = cx0 + dx, cy = cy0 + dy;
    if (cx < 0 || cy < 0 || cx >= WORLD.W / CHUNK || cy >= WORLD.H / CHUNK) continue;
    want.add(cx + ',' + cy); list.push([dx * dx + dy * dy, cx, cy]);
  }
  list.sort((a, b) => a[0] - b[0]);
  for (const [, cx, cy] of list) {
    const key = cx + ',' + cy;
    if (this.chunks.has(key)) continue;
    if (budget-- <= 0) break;
    this.chunks.set(key, this.buildChunk(cx, cy));
  }
  for (const [k, ch] of this.chunks) if (!want.has(k)) {
    this.scene.remove(ch.ground); this.scene.remove(ch.props);
    ch.ground.geometry.dispose(); ch.ground.material.map.dispose(); ch.ground.material.dispose(); ch.props.geometry.dispose();
    this.chunks.delete(k);
  }
};
R3.buildChunk = function (cx, cy) {
  const ox = cx * CHUNK, oy = cy * CHUNK;
  const tex = new THREE.CanvasTexture(getChunk(cx, cy)); tex.anisotropy = this.aniso;
  chunkCache.delete(cx + ',' + cy);
  const ground = new THREE.Mesh(this.gridGeo(ox, oy, CHUNK, CHUNK, 22, 0), new THREE.MeshLambertMaterial({ map: tex }));
  ground.receiveShadow = true; this.scene.add(ground);
  const M = new Merger();
  const c0x = Math.floor(ox / CELL), c1x = Math.floor((ox + CHUNK - 1) / CELL), c0y = Math.floor(oy / CELL), c1y = Math.floor((oy + CHUNK - 1) / CELL);
  for (let y = c0y; y <= c1y; y++) for (let x = c0x; x <= c1x; x++) for (const p of propsInCell(x, y)) if (p.x >= ox && p.x < ox + CHUNK && p.y >= oy && p.y < oy + CHUNK) this.prop3d(M, p);
  // scattered grass tufts & stones for texture up close
  const rr = mulberry32(cx * 31 + cy * 7);
  for (let i = 0; i < 60; i++) {
    const x = ox + rr() * CHUNK, y = oy + rr() * CHUNK;
    if (distRoad(x, y) < 6 || Math.abs(y - riverY(x)) < 50 || buildingAt(x, y) || dist(x, y, 6600, 1300) < 700) continue;
    const h = groundH(x, y);
    if (rr() < 0.7) { for (let k = 0; k < 4; k++) M.beam(x, h, y, x + rand(-1.5, 1.5), h + rand(1.5, 3), y + rand(-1.5, 1.5), 0.25, vary(0x8a8050, rand(-0.06, 0.04))); }
    else M.geo(GEO.dod, x, h, y, rand(0.6, 1.4), rand(0.4, 0.8), rand(0.6, 1.4), 0x8a7a68, rr(), rr(), 0);
  }
  const props = M.mesh(); props.castShadow = true; props.receiveShadow = true; this.scene.add(props);
  return { ground, props };
};
R3.prop3d = function (M, p) {
  const r = mulberry32(p.seed + 11), { x, y, s } = p, h = groundH(x, y);
  switch (p.type) {
    case 'creosote': for (let i = 0; i < 5; i++) M.geo(GEO.ico, x + (r() - 0.5) * 7 * s, h + (2 + r() * 3) * s, y + (r() - 0.5) * 7 * s, (2.5 + r() * 2) * s, (2 + r() * 2) * s, (2.5 + r() * 2) * s, vary(0x4e5a30, (r() - 0.5) * 0.08), r(), r(), 0); break;
    case 'mesquite': {
      const th = (10 + r() * 6) * s;
      for (let i = 0; i < 3; i++) { const a = r() * TAU; M.beam(x, h, y, x + Math.cos(a) * 4 * s, h + th, y + Math.sin(a) * 4 * s, 1.1 * s, 0x3a2a1e); }
      for (let i = 0; i < 8; i++) M.geo(GEO.ico, x + (r() - 0.5) * 16 * s, h + th + (r() - 0.3) * 4 * s, y + (r() - 0.5) * 16 * s, (4 + r() * 3) * s, (2.4 + r() * 1.5) * s, (4 + r() * 3) * s, vary(0x46522a, (r() - 0.5) * 0.08), r(), r(), 0);
      break;
    }
    case 'yucca': {
      const th = 3 * s; M.beam(x, h, y, x, h + th, y, 1.2 * s, 0x5a4a32);
      for (let i = 0; i < 14; i++) { const a = r() * TAU, e = 0.4 + r() * 1.0; M.beam(x, h + th, y, x + Math.cos(a) * Math.cos(e) * 6 * s, h + th + Math.sin(e) * 6 * s, y + Math.sin(a) * Math.cos(e) * 6 * s, 0.35, vary(0x7a8a52, (r() - 0.5) * 0.1)); }
      if (r() < 0.5) M.beam(x, h + th, y, x, h + th + 12 * s, y, 0.3, 0x8a7a50);
      break;
    }
    case 'pear': for (let i = 0; i < 6; i++) M.geo(GEO.sph, x + (r() - 0.5) * 6 * s, h + (1.5 + r() * 3) * s, y + (r() - 0.5) * 6 * s, 2 * s, 2.2 * s, 0.5 * s, vary(0x5a7a40, (r() - 0.5) * 0.08), 0, r() * 3, (r() - 0.5)); break;
    case 'ocotillo': for (let i = 0; i < 9; i++) { const a = r() * TAU, e = 1.1 + r() * 0.35, L = (14 + r() * 8) * s; M.beam(x, h, y, x + Math.cos(a) * Math.cos(e) * L, h + Math.sin(e) * L, y + Math.sin(a) * Math.cos(e) * L, 0.45, 0x3e3a26); } break;
    case 'rock': M.geo(GEO.dod, x, h + p.r * 0.15, y, p.r * (0.9 + r() * 0.3), p.r * (0.45 + r() * 0.3), p.r * (0.9 + r() * 0.3), vary(0x7a6a5a, (r() - 0.5) * 0.08), r() * 0.4, r() * 3, r() * 0.3); break;
    case 'reed': for (let i = 0; i < 14; i++) { const xx = x + (r() - 0.5) * 8, yy = y + (r() - 0.5) * 8; M.beam(xx, h, yy, xx + (r() - 0.5) * 2, h + (6 + r() * 5) * s, yy + (r() - 0.5) * 2, 0.3, vary(0x7a8a4a, (r() - 0.5) * 0.1)); } break;
    case 'skull': M.geo(GEO.sph, x, h + 0.6, y, 1.2, 0.8, 0.9, 0xe0d8c8); M.beam(x - 0.8, h + 0.8, y, x - 2.6, h + 1.8, y - 0.8, 0.3, 0xd8d0c0); M.beam(x + 0.8, h + 0.8, y, x + 2.6, h + 1.8, y - 0.8, 0.3, 0xd8d0c0); break;
  }
};
R3.buildMesas = function () {
  const M = new Merger();
  for (const m of MESAS) {
    const rr = mulberry32(m[0] + m[1]), H = m[2] * 0.5 + rr() * 60 + 40, seg = 40;
    const rings = [[-12, 1.08], [H * 0.12, 1.02], [H * 0.45, 0.96], [H * 0.55, 0.9], [H * 0.9, 0.86], [H, 0.8]];
    const cols = [0x6a3a26, 0x7a442c, 0x8e5236, 0x9a6040, 0xa66c48, 0x9a6444];
    for (let k = 0; k < rings.length - 1; k++) {
      for (let i = 0; i < seg; i++) {
        const a0 = i / seg * TAU, a1 = (i + 1) / seg * TAU;
        const p = (a, ring) => { const R = mesaR(m, a) * rings[ring][1] * (1 + (Noise.n2(a * 3 + k, m[0]) - 0.5) * 0.08); return new THREE.Vector3(m[0] + Math.cos(a) * R, rings[ring][0], m[1] + Math.sin(a) * R); };
        const v00 = p(a0, k), v01 = p(a1, k), v10 = p(a0, k + 1), v11 = p(a1, k + 1);
        this.tri(M, v00, v10, v01, vary(cols[k], (rr() - 0.5) * 0.04)); this.tri(M, v01, v10, v11, vary(cols[k], (rr() - 0.5) * 0.04));
      }
    }
    const top = rings[rings.length - 1];
    for (let i = 0; i < seg; i++) {
      const a0 = i / seg * TAU, a1 = (i + 1) / seg * TAU, c = new THREE.Vector3(m[0], H + 4, m[1]);
      const p0 = new THREE.Vector3(m[0] + Math.cos(a0) * mesaR(m, a0) * top[1], H, m[1] + Math.sin(a0) * mesaR(m, a0) * top[1]);
      const p1 = new THREE.Vector3(m[0] + Math.cos(a1) * mesaR(m, a1) * top[1], H, m[1] + Math.sin(a1) * mesaR(m, a1) * top[1]);
      this.tri(M, p0, c, p1, 0x8a6a48);
    }
  }
  const mesh = M.mesh(); mesh.castShadow = true; mesh.receiveShadow = true; this.scene.add(mesh);
};
R3.tri = function (M, a, b, c, col) {
  const n = new THREE.Vector3().subVectors(b, a).cross(new THREE.Vector3().subVectors(c, a)).normalize(), cc = new THREE.Color(col);
  for (const v of [a, b, c]) { M.p.push(v.x, v.y, v.z); M.n.push(n.x, n.y, n.z); M.c.push(cc.r, cc.g, cc.b); }
};
R3.buildRiver = function () {
  const pos = [], idx = []; let n = 0;
  for (let x = -40; x <= WORLD.W + 40; x += 30) { const ry = riverY(x); pos.push(x, -4.5, ry - 48, x, -4.5, ry + 48); if (n) idx.push(n * 2 - 2, n * 2 - 1, n * 2, n * 2, n * 2 - 1, n * 2 + 1); n++; }
  // fix winding so it faces up
  for (let i = 0; i < idx.length; i += 3) { const t = idx[i + 1]; idx[i + 1] = idx[i + 2]; idx[i + 2] = t; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  this.water = new THREE.Mesh(g, new THREE.MeshPhongMaterial({ color: 0x2c3a34, specular: 0x8a8070, shininess: 60, transparent: true, opacity: 0.93, side: THREE.DoubleSide }));
  this.scene.add(this.water);
  // bridge
  const M = new Merger(), ry = riverY(BRIDGE_X);
  M.box(BRIDGE_X, 1.2, ry, 70, 2, 136, 0x6a645c);
  for (const s of [-1, 1]) { M.box(BRIDGE_X + s * 34, 4.2, ry, 2, 4, 136, 0x4a443e); for (let z = -64; z <= 64; z += 16) M.box(BRIDGE_X + s * 34, -4, ry + z, 3, 12, 3, 0x3a3630); }
  M.box(BRIDGE_X, 2.25, ry, 1.2, 0.1, 136, 0xc8a640);
  const b = M.mesh(); b.castShadow = true; b.receiveShadow = true; this.scene.add(b);
};
const WALLCOL = { home: 0x8a7a64, shed: 0x7a6a54, sheriff: 0xb8a888, diner: 0xd8c8a8, store: 0xa89a80, bar: 0x6a5a48, church: 0xe0d4bc, fillup: 0xd8d0c0, moteloffice: 0xc8c0b0, hollister: 0x8a7860, barn: 0x7a3a2a, customs: 0xa8a8a0, cantina: 0xc8a080, adobe1: 0xc89a78, adobe2: 0xb89070, chapel: 0xe0d0b8, mine1: 0x5a4a3a, mine2: 0x5a4a3a };
R3.buildBuildings = function () {
  const W_ = new Merger(), F = new Merger(), winOn = new Merger(), winTown = new Merger(), winOff = new Merger();
  for (const w of WALLS) {
    const b = w.b, col = WALLCOL[b.id] || (b.room ? 0xd0c4a8 : 0x9a8a70);
    W_.box(w.x + w.w / 2, WALL_H / 2, w.y + w.h / 2, w.w, WALL_H, w.h, col);
    W_.box(w.x + w.w / 2, 0.8, w.y + w.h / 2, w.w + 0.6, 1.6, w.h + 0.6, shadeHex(col, 0.6));
  }
  for (const b of BUILDINGS) {
    F.box(b.x + b.w / 2, 0.25, b.y + b.h / 2, b.w - 2, 0.5, b.h - 2, new THREE.Color(b.floor).getHex());
    (FURN[b.id] || []).forEach(f => { const hh = f[2] > 60 || f[3] > 60 ? 5 : f[3] < 12 || f[2] < 12 ? 8 : 4.5; F.box(b.x + f[0] + f[2] / 2, hh / 2, b.y + f[1] + f[3] / 2, f[2], hh, f[3], new THREE.Color(f[4]).getHex()); });
    // windows on non-door sides
    const town = b.x > 3400 && b.x < 5200 && b.y < 3400, wm = b.lit ? (town ? winTown : winOn) : winOff;
    const sides = [['n', b.x, b.y, b.w, 0, -1], ['s', b.x, b.y + b.h, b.w, 0, 1], ['w', b.x, b.y, b.h, -1, 0], ['e', b.x + b.w, b.y, b.h, 1, 0]];
    for (const [sd, sx, sy, len, nx, ny] of sides) {
      const n = Math.max(1, Math.floor(len / 45));
      for (let i = 0; i < n; i++) {
        const t = (i + 0.5) / n; if (sd === b.door && Math.abs(t - 0.5) < 0.2) continue;
        if (b.room && (sd === 'w' || sd === 'e')) continue;
        if (nx === 0) wm.box(sx + len * t, 8.5, sy + ny * 4.2, 9, 6, 0.6, 0xffffff); else wm.box(sx + nx * 4.2, 8.5, sy + len * t, 0.6, 6, 9, 0xffffff);
      }
    }
    // door frame & step
    const d = doorPos(b, 0), hor = b.door === 'n' || b.door === 's';
    F.box(d.x + (hor ? 0 : (b.door === 'w' ? -4 : 4)), 0.4, d.y + (hor ? (b.door === 'n' ? -4 : 4) : 0), hor ? 26 : 6, 0.8, hor ? 6 : 26, 0x6a6058);
    // roof
    const rm = new Merger(), rc = new THREE.Color(b.roof).getHex();
    rm.box(b.x + b.w / 2, WALL_H + 0.8, b.y + b.h / 2, b.w + 6, 1.6, b.h + 6, rc);
    if (!b.room && b.id !== 'church' && b.id !== 'chapel' && ['home', 'hollister', 'house1', 'house2', 'house3', 'pruitt', 'barn', 'shed'].includes(b.id)) {
      const along = b.w >= b.h, L = along ? b.w + 8 : b.h + 8, Wd = along ? b.h + 8 : b.w + 8;
      for (const s of [-1, 1]) {
        const g = new THREE.Matrix4().compose(new THREE.Vector3(b.x + b.w / 2 + (along ? 0 : s * Wd / 4), WALL_H + 4, b.y + b.h / 2 + (along ? s * Wd / 4 : 0)),
          new THREE.Quaternion().setFromEuler(new THREE.Euler(along ? -s * 0.38 : 0, 0, along ? 0 : s * 0.38)), new THREE.Vector3(along ? L : Wd / 2 + 2, 1.4, along ? Wd / 2 + 2 : L));
        rm.add(GEO.box, g, vary(rc, s * 0.04));
      }
    } else {
      // parapet
      rm.box(b.x + b.w / 2, WALL_H + 2.4, b.y - 2, b.w + 6, 3, 1.5, shadeHex(rc, 0.8)); rm.box(b.x + b.w / 2, WALL_H + 2.4, b.y + b.h + 2, b.w + 6, 3, 1.5, shadeHex(rc, 0.8));
    }
    if (b.cross) {
      const cx = b.x + b.w / 2, cz = b.door === 'n' ? b.y + 14 : b.y + b.h - 14;
      rm.box(cx, WALL_H + 14, cz, 16, 28, 16, rc); rm.geo(GEO.cone, cx, WALL_H + 34, cz, 12, 14, 12, shadeHex(rc, 0.8));
      rm.box(cx, WALL_H + 46, cz, 1.2, 12, 1.2, 0x2a2a2a); rm.box(cx, WALL_H + 48, cz, 6, 1.2, 1.2, 0x2a2a2a);
    }
    const roof = rm.mesh(new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: 1 }));
    roof.castShadow = true; roof.receiveShadow = true; this.scene.add(roof); b.roofMesh = roof;
    if (b.label) this.sign(b);
  }
  const wm = W_.mesh(); wm.castShadow = true; wm.receiveShadow = true; this.scene.add(wm);
  const fm = F.mesh(); fm.receiveShadow = true; fm.castShadow = true; this.scene.add(fm);
  this.winOnMat = new THREE.MeshLambertMaterial({ color: 0x1a1a1a, emissive: 0xffb060 });
  this.winTownMat = new THREE.MeshLambertMaterial({ color: 0x1a1a1a, emissive: 0xffb060 });
  this.scene.add(winOn.mesh(this.winOnMat)); this.scene.add(winTown.mesh(this.winTownMat));
  this.scene.add(winOff.mesh(new THREE.MeshLambertMaterial({ color: 0x1a1c1e })));
};
function shadeHex(h, k) { const c = new THREE.Color(h); c.multiplyScalar(k); return c.getHex(); }
R3.sign = function (b) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 96; const g = c.getContext('2d');
  g.fillStyle = '#1e1812'; g.fillRect(0, 0, 512, 96); g.strokeStyle = '#b89a6a'; g.lineWidth = 4; g.strokeRect(6, 6, 500, 84);
  g.fillStyle = '#e8d4a8'; g.font = 'bold 52px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(b.label, 256, 52);
  const tex = new THREE.CanvasTexture(c);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(40, 7.5), new THREE.MeshLambertMaterial({ map: tex, emissive: 0x000000 }));
  const d = doorPos(b, 0), out = 4.6;
  if (b.door === 's') { m.position.set(d.x, WALL_H - 3, d.y + out); }
  else if (b.door === 'n') { m.position.set(d.x, WALL_H - 3, d.y - out); m.rotation.y = Math.PI; }
  else if (b.door === 'w') { m.position.set(d.x - out, WALL_H - 3, d.y); m.rotation.y = -Math.PI / 2; }
  else { m.position.set(d.x + out, WALL_H - 3, d.y); m.rotation.y = Math.PI / 2; }
  this.scene.add(m);
};
R3.buildStatics = function () {
  const M = new Merger();
  // windmill tower
  const wx = 1680, wy = 1560, wh = groundH(wx, wy);
  for (const [dx, dy] of [[-7, -7], [7, -7], [7, 7], [-7, 7]]) M.beam(wx + dx, wh, wy + dy, wx + dx * 0.15, wh + 46, wy + dy * 0.15, 0.7, 0x4a4440);
  for (let k = 1; k < 4; k++) { const y = wh + k * 11, f = 1 - k * 11 / 46 * 0.85; M.box(wx, y, wy - 7 * f, 14 * f, 0.4, 0.4, 0x4a4440); M.box(wx, y, wy + 7 * f, 14 * f, 0.4, 0.4, 0x4a4440); M.box(wx - 7 * f, y, wy, 0.4, 0.4, 14 * f, 0x4a4440); M.box(wx + 7 * f, y, wy, 0.4, 0.4, 14 * f, 0x4a4440); }
  M.box(wx, wh + 46, wy, 4, 2, 4, 0x3a3630);
  this.mill = new THREE.Group();
  const bl = new Merger();
  for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; bl.geo(GEO.box, Math.cos(a) * 7, Math.sin(a) * 7, 0, 9, 2.4, 0.3, i % 2 ? 0xa8a49c : 0x8a8680, 0, 0, a); }
  bl.geo(GEO.cyl, 0, 0, 0, 1.8, 1.2, 1.8, 0x3a3630, Math.PI / 2, 0, 0);
  this.millWheel = bl.mesh(); this.millWheel.castShadow = true; this.mill.add(this.millWheel);
  const tail = new Merger(); tail.box(0, 0, -9, 0.4, 0.4, 16, 0x4a4440); tail.box(0, 0, -18, 0.3, 6, 6, 0x9a968e); const tm = tail.mesh(); tm.castShadow = true; this.mill.add(tm);
  this.mill.position.set(wx, wh + 48, wy + 2); this.mill.rotation.y = 0.6; this.scene.add(this.mill);
  // stock tank
  const th = groundH(1750, 1615); M.geo(GEO.cyl, 1750, th + 3, 1615, 40, 6, 40, 0x5a5a58);
  const water = new THREE.Mesh(new THREE.CircleGeometry(38, 24), new THREE.MeshPhongMaterial({ color: 0x2a3a3a, shininess: 80, specular: 0x666666 })); water.rotation.x = -Math.PI / 2; water.position.set(1750, th + 5.2, 1615); this.scene.add(water);
  // wreck
  const wr = new THREE.Group(), WM = new Merger();
  WM.geo(GEO.cyl, 0, 5, 0, 8, 80, 8, 0xc8c8c0, 0, 0, Math.PI / 2 + 0.05);
  WM.geo(GEO.cone, 46, 5.5, 0, 8, 14, 8, 0xb8b8b0, 0, 0, -Math.PI / 2);
  WM.box(-6, 5, -34, 22, 1.2, 56, 0xb8b8b0); WM.box(-40, 12, 0, 12, 14, 1, 0xa8a8a0); WM.box(-40, 7, 0, 10, 1, 26, 0xa8a8a0);
  WM.box(10, 1, 36, 20, 1.2, 40, 0x9a9a92, 0.5); WM.box(14, 4, 0, 6, 4, 18, 0x2a2a2a);
  WM.box(-10, 5.5, 8.2, 60, 1.2, 0.4, 0x7a2a20); WM.box(26, 9, 0, 8, 5, 12, 0x2a3440);
  WM.geo(GEO.cyl, 4, 3, -24, 4, 6, 4, 0x2a2420, Math.PI / 2, 0, 0);
  const wmesh = WM.mesh(); wmesh.castShadow = true; wmesh.receiveShadow = true; wr.add(wmesh);
  wr.position.set(6600, groundH(6600, 1300) - 1.5, 1300); wr.rotation.set(0.06, -0.45, 0.1); this.scene.add(wr);
  // pumps island, bus stop
  M.box(3762, 0.6, 3070, 95, 1.2, 22, 0x6a6258);
  for (const x of [3735, 3790]) { M.box(x, 6, 3070, 5, 11, 5, 0xa83a2a); M.box(x, 9, 3072.6, 3.4, 2.2, 0.3, 0xe8dcc4); }
  M.box(3762, 17, 3070, 110, 1.5, 40, 0xd8d0c0); for (const x of [3712, 3812]) for (const z of [3054, 3086]) M.box(x, 8.5, z, 1.4, 17, 1.4, 0x8a8880);
  M.beam(3848, 0, 3044, 3848, 16, 3044, 0.6, 0x2a2a2a); M.box(3848, 15, 3044, 6, 4, 0.4, 0x2a4a6a);
  // burn barrel
  M.geo(GEO.cyl, 1615, groundH(1615, 1885) + 3.5, 1885, 2.6, 7, 2.6, 0x6a3a20);
  // graves
  for (const g of GRAVES) { M.box(g.x, 3, g.y, 0.8, 6, 0.8, 0xc8c0b0); M.box(g.x, 4.5, g.y, 3.6, 0.8, 0.8, 0xc8c0b0); M.box(g.x, 0.3, g.y + 4, 3, 0.6, 7, 0x6a5a44); }
  // mine headframe
  const mh = groundH(1330, 5840);
  for (const [dx, dz] of [[-12, -12], [12, -12], [12, 12], [-12, 12]]) M.beam(1330 + dx, mh, 5840 + dz, 1330 + dx * 0.3, mh + 40, 5840 + dz * 0.3, 1.4, 0x4a3420);
  M.box(1330, mh + 40, 5840, 10, 1.5, 10, 0x3a2818); M.geo(GEO.cyl, 1330, mh + 43, 5840, 4, 0.8, 4, 0x2a2420, Math.PI / 2, 0, 0);
  M.geo(GEO.cyl, 1330, mh - 0.4, 5840, 10, 1, 10, 0x080808);
  // lamps
  this.lampHeads = new Merger();
  for (const l of LAMPS) { const h = groundH(l.x, l.y); M.beam(l.x, h, l.y, l.x, h + 28, l.y, 0.8, 0x2a2a2a); M.box(l.x + (l.y < 3000 ? 0 : 0), h + 28, l.y + (l.y < 3000 ? 3 : -3), 1, 0.6, 7, 0x2a2a2a); this.lampHeads.box(l.x, h + 27.4, l.y + (l.y < 3000 ? 6 : -6), 2.5, 1, 3.5, 0xffffff); }
  this.lampMat = new THREE.MeshLambertMaterial({ color: 0x333333, emissive: 0xffc890 });
  this.scene.add(this.lampHeads.mesh(this.lampMat));
  // fence around home
  const fence = [[1400, 1700], [1740, 1700], [1740, 1930], [1400, 1930], [1400, 1700]];
  for (let k = 0; k < fence.length - 1; k++) {
    const [ax, ay] = fence[k], [bx, by] = fence[k + 1], L = dist(ax, ay, bx, by), n = Math.ceil(L / 28);
    for (let i = 0; i <= n; i++) { const x = lerp(ax, bx, i / n), y = lerp(ay, by, i / n); if (y === 1930 && Math.abs(x - 1560) < 40) continue; M.beam(x, groundH(x, y), y, x, groundH(x, y) + 7, y, 0.8, 0x5a4a38); }
    for (const hh of [3.5, 6]) { if (ay === 1930) { M.beam(ax, hh, ay, 1520, hh, ay, 0.15, 0x3a3430); M.beam(1600, hh, ay, bx, hh, by, 0.15, 0x3a3430); } else M.beam(ax, hh, ay, bx, hh, by, 0.15, 0x3a3430); }
  }
  // mailbox
  M.beam(1525, 0, 1945, 1525, 6, 1945, 0.6, 0x5a4a38); M.box(1525, 7, 1945, 2.5, 2.4, 4, 0x8a8a8a);
  const m = M.mesh(); m.castShadow = true; m.receiveShadow = true; this.scene.add(m);
};
R3.buildPoles = function () {
  // telephone poles & sagging wire along the highway
  const M = new Merger(), wire = [];
  const hw = ROADS[0].pts;
  let prev = null;
  for (let x = 40; x < WORLD.W; x += 150) {
    let y = 2990; for (let i = 0; i < hw.length - 1; i++) if (x >= hw[i][0] && x <= hw[i + 1][0]) { y = lerp(hw[i][1], hw[i + 1][1], (x - hw[i][0]) / (hw[i + 1][0] - hw[i][0])); break; }
    y -= 46; if (buildingAt(x, y)) { prev = null; continue; }
    const h = groundH(x, y);
    M.beam(x, h - 1, y, x, h + 34, y, 1.1, 0x3e3226); M.box(x, h + 31, y, 1, 1, 12, 0x3e3226);
    const tops = [[x, h + 31.6, y - 5], [x, h + 31.6, y + 5]];
    if (prev) for (let k = 0; k < 2; k++) { const a = prev[k], b = tops[k]; for (let i = 0; i < 8; i++) { const t0 = i / 8, t1 = (i + 1) / 8, s0 = Math.sin(t0 * Math.PI) * 4, s1 = Math.sin(t1 * Math.PI) * 4; wire.push(lerp(a[0], b[0], t0), lerp(a[1], b[1], t0) - s0, lerp(a[2], b[2], t0), lerp(a[0], b[0], t1), lerp(a[1], b[1], t1) - s1, lerp(a[2], b[2], t1)); } }
    prev = tops;
  }
  const m = M.mesh(); m.castShadow = true; this.scene.add(m);
  const wg = new THREE.BufferGeometry(); wg.setAttribute('position', new THREE.Float32BufferAttribute(wire, 3));
  this.scene.add(new THREE.LineSegments(wg, new THREE.LineBasicMaterial({ color: 0x1a1612 })));
};

// ---------- models ----------
R3.makePerson = function (e) {
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  const C = c => mat(typeof c === 'string' ? c : '#555');
  const add = (parent, geo, sx, sy, sz, x, y, z, col) => { const m = new THREE.Mesh(geo, C(col)); m.scale.set(sx, sy, sz); m.position.set(x, y, z); m.castShadow = true; parent.add(m); return m; };
  const legL = new THREE.Group(), legR = new THREE.Group(); legL.position.set(0, 4.4, -0.75); legR.position.set(0, 4.4, 0.75);
  add(legL, GEO.box, 1.15, 4.4, 1.1, 0, -2.2, 0, e.pants); add(legR, GEO.box, 1.15, 4.4, 1.1, 0, -2.2, 0, e.pants);
  add(legL, GEO.box, 1.8, 0.7, 1.15, 0.3, -4.1, 0, '#2a2018'); add(legR, GEO.box, 1.8, 0.7, 1.15, 0.3, -4.1, 0, '#2a2018');
  body.add(legL, legR);
  add(body, GEO.box, 1.6, 3.5, 2.9, 0, 6.1, 0, e.body);
  if (e.id === 'lisle') add(body, GEO.box, 1.7, 1.2, 0.7, 0.2, 7.1, 0, '#e8e4dc');
  const armL = new THREE.Group(), armR = new THREE.Group(); armL.position.set(0, 7.6, -1.85); armR.position.set(0, 7.6, 1.85);
  add(armL, GEO.box, 0.9, 3.4, 0.9, 0, -1.7, 0, e.body); add(armR, GEO.box, 0.9, 3.4, 0.9, 0, -1.7, 0, e.body);
  add(armL, GEO.box, 0.8, 0.8, 0.8, 0, -3.6, 0, e.skin); add(armR, GEO.box, 0.8, 0.8, 0.8, 0, -3.6, 0, e.skin);
  const gunS = new THREE.Group(); add(gunS, GEO.box, 0.5, 2.2, 0.6, 0, -4.8, 0, '#151515'); armR.add(gunS);
  const gunL = new THREE.Group(); add(gunL, GEO.box, 0.55, 6.5, 0.6, 0, -5.5, 0, '#1a1410'); add(gunL, GEO.box, 0.7, 2.2, 0.7, 0, -2.6, 0, '#4a3020'); armR.add(gunL);
  body.add(armL, armR);
  add(body, GEO.box, 0.8, 0.6, 0.8, 0, 7.95, 0, e.skin);
  add(body, GEO.sph, 0.92, 1.05, 0.88, 0.05, 8.75, 0, e.skin);
  if (e.hat) { add(body, GEO.cyl, 2.5, 0.18, 2.2, 0, 9.5, 0, e.hat); add(body, GEO.cyl, 0.95, 0.85, 0.85, 0, 9.98, 0, e.hat); add(body, GEO.box, 1.5, 0.25, 0.25, 0, 10.38, 0, shadeHex(new THREE.Color(e.hat).getHex(), 0.7)); add(body, GEO.cyl, 0.97, 0.22, 0.87, 0, 9.67, 0, '#2a2018'); }
  else if (e.hair) add(body, GEO.sph, 1.1, 0.95, 1.06, -0.2, 9.05, 0, e.hair);
  const pool = new THREE.Mesh(new THREE.CircleGeometry(5, 14), new THREE.MeshLambertMaterial({ color: 0x3a0806, transparent: true, opacity: 0.85, depthWrite: false })); pool.rotation.x = -Math.PI / 2; pool.position.y = 0.25; pool.visible = false; g.add(pool);
  g.userData = { body, legL, legR, armL, armR, gunS, gunL, pool };
  return g;
};
R3.makeRabbit = function () {
  const g = new THREE.Group(), M = new Merger();
  M.box(0, 1, 0, 2.4, 1.6, 1.3, 0x8a6a4a); M.box(1.3, 1.6, 0, 1, 1, 1, 0x8a6a4a); M.box(1.1, 3, -0.3, 0.3, 1.8, 0.4, 0x7a5a3a); M.box(1.1, 3, 0.3, 0.3, 1.8, 0.4, 0x7a5a3a); M.box(-1.3, 1.2, 0, 0.6, 0.6, 0.6, 0xe8e0d0);
  const m = M.mesh(); m.castShadow = true; g.add(m); g.userData = {}; return g;
};
R3.makeTruck = function () {
  const g = new THREE.Group(), M = new Merger(), blue = 0x3d5a78, dark = 0x2a3e52;
  M.box(0, 2.6, 0, 26, 1.2, 9.4, 0x1e1e1e);
  M.box(-6.5, 4.6, 0, 12, 3.2, 9.6, dark); M.box(-6.5, 5.2, 0, 11, 2.6, 8.2, 0x22201c);
  M.box(1.5, 5.6, 0, 6.5, 5, 9.6, blue); M.box(2.1, 9.1, 0, 4.8, 2, 9.2, blue);
  M.box(4.7, 8.6, 0, 0.4, 2.6, 8.6, 0x16202a); M.box(2.1, 8.8, 4.65, 3.8, 2, 0.3, 0x16202a); M.box(2.1, 8.8, -4.65, 3.8, 2, 0.3, 0x16202a);
  M.box(8.6, 4.6, 0, 7, 3.4, 9.4, blue); M.box(12.3, 3.6, 0, 0.8, 2.4, 9.8, 0xb0a890);
  M.box(-12.6, 3.4, 0, 0.6, 1.6, 9.8, 0x9a9488);
  M.box(-6, 6.3, 4.85, 11, 0.4, 0.3, 0x5a7a9a); M.box(-6, 6.3, -4.85, 11, 0.4, 0.3, 0x5a7a9a);
  M.box(-3, 6.6, -4.9, 3, 1.4, 0.2, 0x6a3a1a);
  const body = M.mesh(); body.castShadow = true; body.receiveShadow = true; g.add(body);
  const wheels = [];
  for (const [x, z] of [[8, 4.6], [8, -4.6], [-7.5, 4.6], [-7.5, -4.6]]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.4, 1.6, 12), mat('#141414')); w.rotation.x = Math.PI / 2; w.position.set(x, 2.4, z); w.castShadow = true; g.add(w); wheels.push(w); }
  const hl = new THREE.MeshLambertMaterial({ color: 0x333333, emissive: 0x000000 });
  for (const z of [-3.6, 3.6]) { const h = new THREE.Mesh(new THREE.BoxGeometry(0.4, 1.2, 1.6), hl); h.position.set(12.4, 4.8, z); g.add(h); }
  const tl = new THREE.MeshLambertMaterial({ color: 0x5a1010, emissive: 0x000000 });
  for (const z of [-4.2, 4.2]) { const h = new THREE.Mesh(new THREE.BoxGeometry(0.4, 1.2, 0.8), tl); h.position.set(-12.9, 4.4, z); g.add(h); }
  g.userData = { wheels, hl, tl };
  return g;
};
R3.makeBus = function () {
  const g = new THREE.Group(), M = new Merger();
  M.box(0, 8, 0, 58, 12, 11.5, 0xd8d0c0); M.box(0, 9.5, 0, 58.2, 3.2, 11.7, 0x1a2028); M.box(0, 5, 0, 58.2, 1.4, 11.7, 0x2a4a7a); M.box(0, 14.3, 0, 56, 0.8, 11, 0xc0b8a8);
  for (const x of [-20, 18]) for (const z of [-5.6, 5.6]) M.geo(GEO.cyl, x, 2.6, z, 2.6, 1.4, 2.6, 0x141414, Math.PI / 2, 0, 0);
  const m = M.mesh(); m.castShadow = true; g.add(m); return g;
};
R3.makeBird = function () {
  const g = new THREE.Group();
  const b = new THREE.Mesh(GEO.box, mat('#141010')); b.scale.set(3, 0.8, 1); g.add(b);
  const wl = new THREE.Mesh(GEO.box, mat('#141010')); wl.scale.set(2.4, 0.2, 8); wl.position.z = -4; g.add(wl);
  const wr = new THREE.Mesh(GEO.box, mat('#141010')); wr.scale.set(2.4, 0.2, 8); wr.position.z = 4; g.add(wr);
  g.userData = { wl, wr }; return g;
};

// ---------- per-frame ----------
R3.syncPerson = function (e, mesh, dt) {
  const u = mesh.userData, h = groundH(e.x, e.y);
  mesh.visible = !e.hidden;
  mesh.position.set(e.x, h, e.y);
  const a = e === P ? P.a : e.a;
  mesh.rotation.y = -a;
  const sw = e.moving ? Math.sin(e.walk || 0) : 0;
  if (e.dead) {
    u.body.rotation.z = lerp(u.body.rotation.z, Math.PI / 2, Math.min(1, dt * 6)); u.body.position.y = lerp(u.body.position.y, 1.2, Math.min(1, dt * 6)); u.body.position.x = lerp(u.body.position.x, -5, Math.min(1, dt * 6));
    u.legL.rotation.z = 0; u.legR.rotation.z = 0.2; u.armL.rotation.z = 2.6; u.armR.rotation.z = 2.2; u.gunS.visible = u.gunL.visible = false;
    u.pool.visible = true; u.pool.position.x = -7; const s = Math.min(1, (e.deadT || 0) * 0.5 + 0.2); u.pool.scale.set(s, s, s);
    return;
  }
  u.body.rotation.z = 0; u.body.position.set(0, 0, 0); u.pool.visible = false;
  if (e.surrendered) {
    u.body.position.y = -2.4; u.legL.rotation.z = 1.4; u.legR.rotation.z = 1.4; u.armL.rotation.z = Math.PI; u.armR.rotation.z = Math.PI; u.gunS.visible = u.gunL.visible = false; return;
  }
  u.legL.rotation.z = sw * 0.6; u.legR.rotation.z = -sw * 0.6;
  const gk = e === P ? P.weapon : e.gun, armed = e === P ? !P.inTruck : e.armed;
  const long = gk === 'sg' || gk === 'rifle' || gk === 'allyRifle' || (e.id === 'lisle' && e.gunNow !== 'lisleRev');
  if (armed) {
    const aimUp = (e === P || e.alert || e.kind === 'ally') ? 1 : 0.35;
    u.armR.rotation.z = lerp(0.15, Math.PI / 2, aimUp); u.armR.rotation.x = 0;
    u.armL.rotation.z = long ? lerp(0.1, 1.25, aimUp) : lerp(-sw * 0.5, 1.2, aimUp); u.armL.rotation.x = long ? -0.5 * aimUp : -0.35 * aimUp;
    u.gunS.visible = !long; u.gunL.visible = long;
  } else { u.armL.rotation.z = -sw * 0.5; u.armR.rotation.z = sw * 0.5; u.armL.rotation.x = u.armR.rotation.x = 0; u.gunS.visible = u.gunL.visible = false; }
};
R3.frame = function (dt) {
  if (!this.ready) return;
  this.updateCamera(dt);
  this.updateSky();
  this.updateChunks(G.state === 'play' ? 1 : 4);
  const dk = darkness(G.time), night = dk > 0.15;
  // people
  const alive = new Set();
  for (const e of ents) {
    if (!e._mesh) { e._mesh = e.rabbit ? this.makeRabbit() : this.makePerson(e); this.scene.add(e._mesh); this.meshes.add(e._mesh); }
    alive.add(e._mesh);
    if (e.rabbit) { e._mesh.position.set(e.x, groundH(e.x, e.y), e.y); e._mesh.rotation.y = -e.a; e._mesh.visible = !e.hidden && !e.dead; }
    else this.syncPerson(e, e._mesh, dt);
  }
  for (const m of this.meshes) if (!alive.has(m)) { this.scene.remove(m); this.meshes.delete(m); }
  this.playerMesh.visible = !P.inTruck && P.alive;
  if (this.playerMesh.visible) { P.dead = !P.alive; this.syncPerson(P, this.playerMesh, dt); }
  // truck
  const T = TRUCK, tm = this.truck, fx = Math.cos(T.a), fy = Math.sin(T.a);
  const hf = groundH(T.x + fx * 9, T.y + fy * 9), hb = groundH(T.x - fx * 9, T.y - fy * 9);
  tm.position.set(T.x, (hf + hb) / 2, T.y); tm.rotation.set(0, -T.a, Math.atan2(hf - hb, 18), 'YZX');
  T.spin = (T.spin || 0) + T.v * dt / 2.4; for (const w of tm.userData.wheels) w.rotation.y = -T.spin;
  const lightsOn = P.inTruck && night;
  tm.userData.hl.emissive.setHex(lightsOn ? 0xfff0c0 : 0x000000); tm.userData.tl.emissive.setHex(lightsOn ? 0x801010 : 0x000000);
  // bus
  this.bus.visible = !!G.bus; if (G.bus) this.bus.position.set(G.bus.x, 0, G.bus.y);
  // roofs fade when inside
  const camB = buildingAt(this.camera.position.x, this.camera.position.z), pB = buildingAt(P.x, P.y);
  for (const b of BUILDINGS) {
    const hide = (pB && (pB === b || (pB.room && b.room))) || camB === b;
    const t = hide ? 0 : 1; b.ra = b.ra == null ? 1 : lerp(b.ra, t, Math.min(1, dt * 8));
    b.roofMesh.material.opacity = b.ra; b.roofMesh.visible = b.ra > 0.03; b.roofMesh.castShadow = b.ra > 0.5;
  }
  // windmill
  this.millWheel.rotation.z += dt * (1.2 + (G.storm || 0) * 4);
  // window & lamp glow
  const glow = clamp((dk - 0.1) * 1.5, 0, 1);
  this.winOnMat.emissive.setRGB(1 * glow, 0.62 * glow, 0.3 * glow);
  const tg = G.flags.lightsOut ? 0 : glow; this.winTownMat.emissive.setRGB(tg, 0.62 * tg, 0.3 * tg);
  this.lampMat.emissive.setRGB(tg, 0.78 * tg, 0.55 * tg);
  // pooled lights
  this.poolT = (this.poolT || 0) - dt;
  if (this.poolT <= 0) {
    this.poolT = 0.25;
    const srcs = this.lightSrc.filter(s => !(s.town && G.flags.lightsOut)).slice();
    if (G.flags.wreckBurning) srcs.push({ x: 6600, y: 1300, h: 8, k: 2.2, d: 220, fire: true, day: true });
    if (G.flags.choice === 'ash') srcs.push({ x: 1615, y: 1885, h: 8, k: 2, d: 150, fire: true });
    srcs.sort((a, b) => dist(a.x, a.y, P.x, P.y) - dist(b.x, b.y, P.x, P.y));
    this.lit = srcs.slice(0, this.lightPool.length);
  }
  this.lightPool.forEach((l, i) => {
    const s = this.lit && this.lit[i];
    if (!s || (!night && !s.day)) { l.intensity = 0; return; }
    l.position.set(s.x, groundH(s.x, s.y) + s.h, s.y); l.distance = s.d;
    l.intensity = s.k * (s.day ? 1 : glow) * (s.fire ? 0.8 + Math.random() * 0.3 : 1);
    l.color.setHex(s.fire ? 0xff7a30 : s.lamp ? 0xffc890 : 0xffa860);
  });
  // flashlight & headlights
  const fl = this.flash;
  if (P.flashlight && !P.inTruck && P.alive) {
    const h = groundH(P.x, P.y) + 7.5; fl.intensity = 2.6; fl.position.set(P.x + Math.cos(P.a) * 2, h, P.y + Math.sin(P.a) * 2);
    fl.target.position.set(P.x + Math.cos(P.a) * 60, h - 6 - this.CAM.pitch * 30, P.y + Math.sin(P.a) * 60);
  } else fl.intensity = 0;
  this.heads.forEach((l, i) => {
    if (!lightsOn) { l.intensity = 0; return; }
    const s = i ? 1 : -1, ox = T.x + fx * 12 - fy * 3.6 * s, oy = T.y + fy * 12 + fx * 3.6 * s, h = groundH(ox, oy) + 4.8;
    l.intensity = 2.4; l.position.set(ox, h, oy); l.target.position.set(ox + fx * 100, h - 9, oy + fy * 100);
  });
  // muzzle flash
  const mf = flashes[flashes.length - 1];
  if (mf) { const h = groundH(mf.x, mf.y) + 7.4; this.muzzle.position.set(mf.x, h, mf.y); this.muzzle.intensity = 3; this.muzzleSpr.visible = true; this.muzzleSpr.position.set(mf.x, h, mf.y); }
  else { this.muzzle.intensity = 0; this.muzzleSpr.visible = false; }
  // Lisle's rifle glint
  const L = ents.find(e => e.id === 'lisle' && e.alive && e.glint > 0);
  if (L) { this.glintSpr.visible = true; const s = 3 + 3 * Math.abs(Math.sin(G.clock * 30)); this.glintSpr.scale.set(s, s, 1); this.glintSpr.position.set(L.x + Math.cos(L.a) * 7, groundH(L.x, L.y) + 8, L.y + Math.sin(L.a) * 7); }
  else this.glintSpr.visible = false;
  // tracers
  this.tracerPool.forEach((l, i) => {
    const t = tracers[i];
    if (!t) { l.visible = false; return; }
    const a = l.geometry.attributes.position.array;
    a[0] = t.x1; a[1] = groundH(t.x1, t.y1) + 7.4; a[2] = t.y1; a[3] = t.x2; a[4] = groundH(t.x2, t.y2) + 6.5; a[5] = t.y2;
    l.geometry.attributes.position.needsUpdate = true; l.material.opacity = t.t / 0.07 * 0.9; l.visible = true;
  });
  // particles
  let np = 0, ns = 0;
  for (const p of parts) {
    const h = groundH(p.x, p.y) + (p.z || 2);
    if (p.smoke || p.dust) { if (ns < 1200) { this.smokePos[ns * 3] = p.x; this.smokePos[ns * 3 + 1] = h + (p.max - p.t) * (p.smoke ? 9 : 2); this.smokePos[ns * 3 + 2] = p.y; ns++; } }
    else if (np < 3000) {
      const k = p.t / p.max; this.partPos[np * 3] = p.x; this.partPos[np * 3 + 1] = h + (p.blood ? 5 * k + 1 : 1); this.partPos[np * 3 + 2] = p.y;
      const c = p.c.split(','); this.partCol[np * 3] = c[0] / 255; this.partCol[np * 3 + 1] = c[1] / 255; this.partCol[np * 3 + 2] = c[2] / 255; np++;
    }
  }
  this.partGeo.setDrawRange(0, np); this.partGeo.attributes.position.needsUpdate = true; this.partGeo.attributes.color.needsUpdate = true;
  this.smokeGeo.setDrawRange(0, ns); this.smokeGeo.attributes.position.needsUpdate = true;
  this.smokePts.material.color.setHex(G.flags.wreckBurning && dist(P.x, P.y, 6600, 1300) < 1500 ? 0x2a2624 : 0x9a8466);
  // dust motes around the camera, blowing in the wind
  const wind = 6 + (G.storm || 0) * 70, cx = this.camera.position.x, cz = this.camera.position.z;
  for (let i = 0; i < 500; i++) {
    let x = this.motes[i * 3] + wind * dt, y = this.motes[i * 3 + 1] + Math.sin(G.clock + i) * dt * 0.5, z = this.motes[i * 3 + 2] + wind * 0.3 * dt;
    if (x - cx > 160) x -= 320; if (x - cx < -160) x += 320; if (z - cz > 160) z -= 320; if (z - cz < -160) z += 320;
    this.motes[i * 3] = x; this.motes[i * 3 + 1] = y; this.motes[i * 3 + 2] = z;
  }
  this.motePts.geometry.attributes.position.needsUpdate = true;
  this.motePts.material.opacity = 0.25 + (G.storm || 0) * 0.6; this.motePts.material.size = 0.9 + (G.storm || 0) * 1.4;
  this.motePts.position.y = groundH(cx, cz);
  // tumbleweeds
  for (const w of this.weeds) {
    const u = w.userData;
    if (u.life <= 0 || dist(u.x, u.y, P.x, P.y) > 500) { u.x = P.x - rand(250, 400); u.y = P.y + rand(-300, 300); u.v = rand(14, 30) + (G.storm || 0) * 60; u.life = rand(20, 50); }
    u.life -= dt; u.x += u.v * dt; u.y += Math.sin(G.clock * 0.7 + u.v) * 4 * dt;
    const bounce = Math.abs(Math.sin(G.clock * 3 + u.v)) * 2.5;
    w.position.set(u.x, groundH(u.x, u.y) + 3.2 + bounce, u.y); w.rotation.z -= u.v * dt / 3.2; w.rotation.x += dt * 0.3;
  }
  // vultures
  const spots = [];
  if (G.stageIdx() <= 4) spots.push([6600, 1300]);
  if (G.flags.hollisterDead) spots.push([2980, 4600]);
  for (const e of ents) if (e.dead && e.kind === 'enemy' && e.deadT > 20 && spots.length < 3) spots.push([e.x, e.y]);
  this.birds.forEach((b, i) => {
    const s = spots[Math.floor(i / 3)]; if (!s) { b.visible = false; return; }
    b.visible = true; const a = G.clock * 0.3 + (i % 3) * 2.1, r = 60 + (i % 3) * 22;
    b.position.set(s[0] + Math.cos(a) * r, 110 + (i % 3) * 14, s[1] + Math.sin(a) * r); b.rotation.y = -a - Math.PI / 2;
    const f = Math.sin(G.clock * 2 + i) * 0.25; b.userData.wl.rotation.x = f; b.userData.wr.rotation.x = -f;
  });
  // item glints
  const seen = new Set();
  for (const it of G.items) {
    if (it.cond && !it.cond()) continue;
    let s = this.itemSprites.get(it);
    if (!s) { s = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.dotTex(), color: it.kind === 'lore' ? 0xfff0c8 : 0xffd890, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false })); this.scene.add(s); this.itemSprites.set(it, s); }
    seen.add(it); const p = 0.5 + 0.5 * Math.sin(G.clock * 3 + it.x); s.scale.set(2 + p * 2.5, 2 + p * 2.5, 1);
    s.position.set(it.x, groundH(it.x, it.y) + 2 + p, it.y); s.material.opacity = 0.5 + p * 0.5;
  }
  for (const [it, s] of this.itemSprites) if (!seen.has(it)) { this.scene.remove(s); this.itemSprites.delete(it); }
  this.renderer.render(this.scene, this.camera);
};

// ---------- third-person camera ----------
R3.updateCamera = function (dt) {
  const C = this.CAM, cam = this.camera;
  let px, py, ph, dist0, pitch, shoulder;
  if (P.inTruck) {
    const T = TRUCK;
    if (G.clock - C.lastLook > 1.6 && Math.abs(T.v) > 8) C.yaw += angDiff(C.yaw, T.v >= 0 ? T.a : T.a) * Math.min(1, dt * 2.2);
    px = T.x; py = T.y; ph = groundH(px, py) + 9; dist0 = 38; pitch = Math.max(C.pitch, 0.1) * 0.7 + 0.08; shoulder = 0;
  } else {
    px = P.x; py = P.y; ph = groundH(px, py) + 8.6; dist0 = C.dist; pitch = C.pitch; shoulder = 3.4;
  }
  const fx = Math.cos(C.yaw), fy = Math.sin(C.yaw), rx = -fy, ry = fx;
  const ax = px + rx * shoulder, ay = py + ry * shoulder;
  // pull in for walls and rock
  let d = dist0;
  const ws = wallsNear(ax, ay, ax - fx * dist0, ay - fy * dist0);
  for (let t = 2; t <= dist0; t += 1.5) { if (solidPt(ax - fx * t, ay - fy * t, ws)) { d = Math.max(3, t - 2); break; } }
  C.cur = d < C.cur ? d : lerp(C.cur, d, Math.min(1, dt * 3));
  const hd = C.cur * Math.cos(pitch);
  let cx = ax - fx * hd, cy = ay - fy * hd, ch = ph + C.cur * Math.sin(pitch);
  ch = Math.max(ch, groundH(cx, cy) + 2);
  const shake = G.shake * 0.06;
  cam.position.set(cx + (Math.random() - 0.5) * shake, ch + (Math.random() - 0.5) * shake, cy + (Math.random() - 0.5) * shake);
  cam.rotation.set(-pitch + 0.05, -C.yaw - Math.PI / 2, 0);
  C.x = cx; C.y = cy; C.z = ch;
};
R3.project = function (x, h, y) {
  const v = new THREE.Vector3(x, h, y).project(this.camera);
  return { x: (v.x + 1) / 2 * W, y: (1 - v.y) / 2 * H, behind: v.z > 1 };
};
