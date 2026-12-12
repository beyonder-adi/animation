// characters.js — volumetric typographic characters (KRITIKA, CINDRELLA, MUSHKU/BHONDU).
// Every body is thousands of INSTANCED 3D word meshes (extruded stroke-letters) scattered on the body
// volume and attached to a bone hierarchy. One draw call per word per character; CPU-skinned each frame.
import * as THREE from 'three';
const V = THREE.Vector3, M4 = THREE.Matrix4;
const G = { // stroke glyphs in a 1 x 1 box: [x1,y1,x2,y2]
K:[[0,0,0,1],[1,1,0,.5],[0,.5,1,0]], R:[[0,0,0,1],[0,1,.8,1],[.8,1,.8,.5],[.8,.5,0,.5],[.3,.5,1,0]],
I:[[.5,0,.5,1]], T:[[0,1,1,1],[.5,1,.5,0]], A:[[0,0,.5,1],[.5,1,1,0],[.2,.4,.8,.4]],
C:[[1,1,0,1],[0,1,0,0],[0,0,1,0]], N:[[0,0,0,1],[0,1,1,0],[1,0,1,1]],
D:[[0,0,0,1],[0,1,.8,.8],[.8,.8,.8,.2],[.8,.2,0,0]], E:[[0,0,0,1],[0,1,1,1],[0,.5,.7,.5],[0,0,1,0]],
L:[[0,0,0,1],[0,0,1,0]], M:[[0,0,0,1],[0,1,.5,.4],[.5,.4,1,1],[1,1,1,0]],
U:[[0,1,0,0],[0,0,1,0],[1,0,1,1]], S:[[1,1,0,1],[0,1,0,.5],[0,.5,1,.5],[1,.5,1,0],[1,0,0,0]],
H:[[0,0,0,1],[1,0,1,1],[0,.5,1,.5]], B:[[0,0,0,1],[0,1,.8,1],[.8,1,.8,.5],[0,.5,.8,.5],[.8,.5,.8,0],[.8,0,0,0]],
O:[[0,0,0,1],[0,1,1,1],[1,1,1,0],[1,0,0,0]] };

let seed = 7; const rnd = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

function merge(gs) { const p = [], n = [], ix = []; let o = 0;
  for (const g of gs) { p.push(...g.attributes.position.array); n.push(...g.attributes.normal.array);
    ix.push(...Array.from(g.index.array, i => i + o)); o += g.attributes.position.count; }
  const m = new THREE.BufferGeometry(); m.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  m.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); m.setIndex(ix); return m; }

/** Extruded 3D word, normalised to width 1 (centred), facing +z. */
export function wordGeometry(word) { const parts = []; let x = 0; const t = .24, d = .34;
  for (const ch of word) { for (const [a, b, c, e] of G[ch]) { const ax = x + a, ay = b * 1.5, bx = x + c, by = e * 1.5;
      const g = new THREE.BoxGeometry(Math.hypot(bx - ax, by - ay) + t, t, d);
      g.rotateZ(Math.atan2(by - ay, bx - ax)); g.translate((ax + bx) / 2, (ay + by) / 2, 0); parts.push(g); } x += 1.4; }
  const g = merge(parts), w = x - .4; g.translate(-w / 2, -.75, 0); g.scale(1 / w, 1 / w, 1 / w); return g; }

function human(name, H, male, palette, glow) {
  const h = v => v * H;
  const r = male ? { hip: .075, waist: .07, chest: .088, sh: .12, ua: .042, th: .06 } : { hip: .085, waist: .06, chest: .074, sh: .098, ua: .033, th: .058 };
  const bones = { spine: ['root', 0, 0, 0], chest: ['spine', 0, h(.13), 0], neck: ['chest', 0, h(.15), 0], head: ['neck', 0, h(.045), 0],
    thL: ['root', h(.05), 0, 0], thR: ['root', -h(.05), 0, 0], knL: ['thL', 0, -h(.245), 0], knR: ['thR', 0, -h(.245), 0],
    ftL: ['knL', 0, -h(.24), 0], ftR: ['knR', 0, -h(.24), 0] };
  const parts = [
    { b: 'spine', t: 'tube', y: [0, h(.13)], r: [h(r.hip), h(r.waist)], s: [1.15, .8], n: 110, w: .11 },
    { b: 'chest', t: 'tube', y: [0, h(.15)], r: [h(r.waist), h(r.chest)], s: [1.2, .75], n: 120, w: .11 },
    { b: 'chest', t: 'tube', y: [h(.09), h(.15)], r: [h(r.sh * .85), h(r.sh * .85)], s: [1.1, .45], n: 50, w: .1 },
    { b: 'neck', t: 'tube', y: [0, h(.05)], r: [h(.03), h(.028)], n: 25, w: .05 },
    { b: 'head', t: 'ell', c: [0, h(.06), 0], r: [h(.062), h(.075), h(.07)], n: 90, w: .07 }];
  if (male) parts.push({ b: 'head', t: 'ell', c: [0, h(.074), -h(.01)], r: [h(.066), h(.079), h(.074)], n: 60, w: .06 });
  else parts.push({ b: 'head', t: 'ell', c: [0, h(.068), -h(.012)], r: [h(.069), h(.081), h(.076)], n: 70, w: .06 },
    { b: 'head', t: 'tube', y: [h(.06), -h(.2)], c: [0, -h(.05)], r: [h(.046), h(.034)], s: [1.2, .6], n: 130, w: .07 },
    { b: 'spine', t: 'tube', y: [0, -h(.12)], r: [h(.09), h(.115)], s: [1.1, .9], n: 70, w: .1 });
  for (const sd of ['L', 'R']) { const sg = sd === 'L' ? 1 : -1;
    bones['ua' + sd] = ['chest', sg * h(r.sh + .015), h(.12), 0]; bones['fa' + sd] = ['ua' + sd, 0, -h(.17), 0];
    parts.push({ b: 'ua' + sd, t: 'tube', y: [0, -h(.17)], r: [h(r.ua), h(r.ua * .8)], n: 55, w: .075 },
      { b: 'ua' + sd, t: 'ell', c: [0, 0, 0], r: [h(r.ua * 1.15), h(r.ua * 1.15), h(r.ua * 1.15)], n: 20, w: .06 },
      { b: 'fa' + sd, t: 'tube', y: [0, -h(.155)], r: [h(r.ua * .8), h(r.ua * .6)], n: 45, w: .065 },
      { b: 'fa' + sd, t: 'ell', c: [0, -h(.18), 0], r: [h(.017), h(.03), h(.012)], n: 12, w: .04 },
      { b: 'th' + sd, t: 'tube', y: [0, -h(.245)], r: [h(r.th), h(.042)], n: 90, w: .085 },
      { b: 'kn' + sd, t: 'tube', y: [0, -h(.24)], r: [h(.042), h(.026)], n: 70, w: .075 },
      { b: 'ft' + sd, t: 'ell', c: [0, -h(.022), h(.04)], r: [h(.025), h(.02), h(.065)], n: 25, w: .05 }); }
  return { name, H, hipY: h(.53), ws: .08, words: [name.toUpperCase()], palette, glow, bones, parts, shadow: .45 };
}

function cat(palette) {
  const bones = { head: ['root', 0, .1, .2], earL: ['head', .045, .09, .02], earR: ['head', -.045, .09, .02],
    tl1: ['root', 0, .03, -.19, 2.4], tl2: ['tl1', 0, -.09, 0], tl3: ['tl2', 0, -.09, 0] };
  const parts = [
    { b: 'root', t: 'ell', c: [0, 0, 0], r: [.085, .09, .2], n: 220, w: .075 },
    { b: 'root', t: 'ell', c: [0, .01, .13], r: [.09, .095, .09], n: 70, w: .07 },
    { b: 'root', t: 'ell', c: [0, 0, -.13], r: [.085, .09, .09], n: 70, w: .07 },
    { b: 'head', t: 'ell', c: [0, .03, .04], r: [.075, .065, .07], n: 110, w: .06 },
    { b: 'head', t: 'ell', c: [0, 0, .1], r: [.035, .028, .03], n: 20, w: .04 },
    { b: 'earL', t: 'tube', y: [0, .055], r: [.028, .004], n: 15, w: .035 }, { b: 'earR', t: 'tube', y: [0, .055], r: [.028, .004], n: 15, w: .035 },
    { b: 'tl1', t: 'tube', y: [0, -.09], r: [.024, .02], n: 28, w: .04 }, { b: 'tl2', t: 'tube', y: [0, -.09], r: [.02, .017], n: 25, w: .04 },
    { b: 'tl3', t: 'tube', y: [0, -.09], r: [.017, .009], n: 22, w: .035 }];
  for (const [id, x, z] of [['flL', .055, .14], ['flR', -.055, .14], ['hlL', .055, -.14], ['hlR', -.055, -.14]]) {
    bones[id] = ['root', x, -.02, z];
    parts.push({ b: id, t: 'tube', y: [0, -.11], r: [.03, .02], n: 28, w: .045 }, { b: id, t: 'ell', c: [0, -.115, .012], r: [.022, .015, .03], n: 10, w: .035 }); }
  return { name: 'Mushku', H: .4, hipY: .17, ws: .07, words: ['MUSHKU', 'BHONDU'], palette, glow: 0xe8a0b0, bones, parts, shadow: .3 };
}

function glowTex() { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d');
  const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(0,0,0,.8)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); }

function build(spec, scene, density, tex) {
  const group = new THREE.Group(); group.name = spec.name; scene.add(group);
  const bones = { root: new THREE.Object3D() }; group.add(bones.root); bones.root.position.y = spec.hipY;
  for (const [n, [p, x, y, z, rx]] of Object.entries(spec.bones)) { const o = new THREE.Object3D(); o.position.set(x, y, z);
    if (rx) o.rotation.x = rx; bones[p].add(o); bones[n] = o; }
  const items = spec.words.map(() => []);
  for (const p of spec.parts) { const n = Math.max(2, Math.round(p.n * density));
    for (let i = 0; i < n; i++) { let pos, nor;
      if (p.t === 'tube') { const th = rnd() * 6.283, u = rnd(), rad = p.r[0] + (p.r[1] - p.r[0]) * u, sx = p.s?.[0] ?? 1, sz = p.s?.[1] ?? 1;
        pos = new V((p.c?.[0] || 0) + Math.cos(th) * rad * sx, p.y[0] + (p.y[1] - p.y[0]) * u, (p.c?.[1] || 0) + Math.sin(th) * rad * sz);
        nor = new V(Math.cos(th) / sx, 0, Math.sin(th) / sz);
      } else { const u = new V(rnd() - .5, rnd() - .5, rnd() - .5).normalize(), [rx, ry, rz] = p.r;
        pos = new V(p.c[0] + u.x * rx, p.c[1] + u.y * ry, p.c[2] + u.z * rz); nor = new V(u.x / rx, u.y / ry, u.z / rz); }
      nor.normalize(); const xa = new V(0, 1, 0).cross(nor); if (xa.lengthSq() < 1e-4) xa.set(1, 0, 0); xa.normalize();
      const L = new M4().makeBasis(xa, nor.clone().cross(xa), nor).setPosition(pos), w = (p.w || spec.ws) * (.8 + rnd() * .4);
      L.multiply(new M4().makeRotationZ((rnd() - .5) * .7)).multiply(new M4().makeScale(w, w, w));
      items[Math.floor(rnd() * items.length)].push({ bone: bones[p.b], L, thr: 0, col: spec.palette[rnd() < .65 ? 0 : 1].clone().multiplyScalar(.85 + rnd() * .3) }); } }
  group.updateMatrixWorld(true);
  const mat = new THREE.MeshStandardMaterial({ roughness: .45, metalness: .25, emissive: spec.glow, emissiveIntensity: .25 });
  const meshes = spec.words.map((w, k) => { const m = new THREE.InstancedMesh(wordGeometry(w), mat, items[k].length);
    m.frustumCulled = false; m.castShadow = true; scene.add(m);   // [A3] was group.add(m): instance matrices are already world-space (bone.matrixWorld * L), so parenting to the group applied its transform twice
    items[k].forEach((it, i) => { const y = new V().setFromMatrixPosition(new M4().multiplyMatrices(it.bone.matrixWorld, it.L)).y;
      it.thr = Math.min(1, Math.max(0, y / spec.H)) * .8 + rnd() * .2; m.setColorAt(i, it.col); });
    return { mesh: m, items: items[k] }; });
  const sh = new THREE.Mesh(new THREE.PlaneGeometry(spec.shadow * 2, spec.shadow * 2), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }));
  sh.rotation.x = -Math.PI / 2; sh.position.y = .01; group.add(sh);
  return { name: spec.name, group, bones, meshes, material: mat, reveal: 0, height: spec.H, hipY: spec.hipY, count: items.reduce((a, b) => a + b.length, 0) };
}

let chars = null; const list = [];
/** Build all three characters into `scene`. Returns { kritika, cindrella, mushku } (each: group, bones, meshes, material, reveal, count). */
export function createCharacters(scene, opts = {}) {
  const mobile = typeof navigator !== 'undefined' && /Android|iPhone|iPad/i.test(navigator.userAgent);
  const d = opts.density ?? (mobile ? .55 : 1);
  const tex = typeof document !== 'undefined' ? glowTex() : null, C = c => new THREE.Color(c);
  chars = {
    kritika: build(human('Kritika', 1.62, false, [C(0xf3ead7), C(0xd8a1a8)], 0xd890a0), scene, d, tex),
    cindrella: build(human('Cindrella', 1.82, true, [C(0xf3ead7), C(0xc9a24f)], 0xc9a24f), scene, d, tex),
    mushku: build(cat([C(0xf3ead7), C(0xe3b7bd)]), scene, d, tex) };
  list.length = 0; list.push(chars.kritika, chars.cindrella, chars.mushku); return chars; }
export const getCharacters = () => chars;

const tmp = new M4(), sc = new M4();
/** Re-skin every instance from the current bone pose. Call once per frame after updateReunion(). */
export function renderCharacters() {
  for (const c of list) { c.group.updateMatrixWorld(true); const rv = c.reveal;
    c.material.emissiveIntensity = .25 + (rv > 0 && rv < 1 ? 2.2 * Math.sin(rv * Math.PI) : 0);
    for (const { mesh, items } of c.meshes) { for (let i = 0; i < items.length; i++) { const it = items[i];
        tmp.multiplyMatrices(it.bone.matrixWorld, it.L);
        if (rv < 1) { let s = Math.min(1, Math.max(0, (rv * 1.35 - it.thr) / .35)); s = Math.max(1e-4, s * s * (3 - 2 * s)); tmp.multiply(sc.makeScale(s, s, s)); }
        mesh.setMatrixAt(i, tmp); }
      mesh.instanceMatrix.needsUpdate = true; } } }
