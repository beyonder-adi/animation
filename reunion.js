// reunion.js — procedural walking, hugging and cat jump. Drive with updateReunion(dt) each frame.
import * as THREE from 'three';
import { getCharacters } from './characters.js';
const T_WALK = 3.5, T_HUG = 9, T_CROUCH = 11.2, T_JUMP = 12, T_LAND = 12.95, T_END = 16;
const lerp = (a, b, x) => a + (b - a) * x, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sm = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const ease = x => x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
let t = 0, running = false, done = false, cbs = [], kPh = 0, dPh = 0, mPh = 0, pk = -3.2, pd = 3.2;
const CLING = .5;   // [A3] height the cat lands at: on the embrace (was 0 = on the floor at their feet)
const catPos = new THREE.Vector3(-3.9, 0, .55), rest = new THREE.Vector3(), LAND = new THREE.Vector3(0, 0, .3);

function phaseName() { return t < T_WALK ? 'arrival' : t < T_HUG ? 'walking' : t < T_CROUCH ? 'embrace' : t < T_JUMP ? 'cat-crouch' : t < T_LAND ? 'cat-jump' : t < T_END ? 'cat-landed' : 'complete'; }

function poseHuman(c, ph, amp, hug, tilt) {
  const b = c.bones, s = Math.sin(ph), cs = Math.cos(ph), H = c.height;
  b.thL.rotation.x = -s * .5 * amp; b.thR.rotation.x = s * .5 * amp;
  b.knL.rotation.x = .7 * Math.max(0, cs) * amp; b.knR.rotation.x = .7 * Math.max(0, -cs) * amp;
  b.ftL.rotation.x = -b.knL.rotation.x * .3; b.ftR.rotation.x = -b.knR.rotation.x * .3;
  b.uaL.rotation.set(lerp(s * .4 * amp, -1.3, hug), 0, lerp(0, -.7, hug)); b.uaR.rotation.set(lerp(-s * .4 * amp, -1.3, hug), 0, lerp(0, .7, hug));
  b.faL.rotation.set(lerp(-.3, -.9, hug), 0, lerp(0, -.6, hug)); b.faR.rotation.set(lerp(-.3, -.9, hug), 0, lerp(0, .6, hug));
  b.spine.rotation.set(hug * .08, Math.sin(ph) * .06 * amp, 0); b.chest.rotation.set(hug * .06, -Math.sin(ph) * .08 * amp, 0);
  b.head.rotation.set(hug * .05, 0, tilt * hug);
  b.root.position.y = c.hipY - hug * .01 * H + Math.abs(s) * .015 * H * amp;
}

function poseCat(c, ph, a, time) {
  const b = c.bones, s = Math.sin(ph) * .6 * a;
  b.flL.rotation.x = s; b.hlR.rotation.x = s; b.flR.rotation.x = -s; b.hlL.rotation.x = -s;
  b.root.position.y = c.hipY + Math.abs(Math.sin(ph)) * .012 * a; b.root.rotation.x = 0; b.root.scale.set(1, 1, 1);
  b.head.rotation.x = Math.sin(time * 2) * .03;
  b.tl1.rotation.set(2.4 + Math.sin(time * 1.3) * .08, 0, Math.sin(time * 3.1) * .35);   // tail: independent sway
  b.tl2.rotation.z = Math.sin(time * 3.1 - .8) * .5; b.tl3.rotation.z = Math.sin(time * 3.1 - 1.6) * .6;
}

/** Advance the reunion by dt seconds (also poses the characters). */
export function updateReunion(dt) {
  const C = getCharacters(); if (!C) return; if (running) t += dt;
  const { kritika: K, cindrella: D, mushku: M } = C;
  K.reveal = sm(0, 2.5, t); D.reveal = sm(.5, 3, t); M.reveal = sm(1, 3.5, t);
  const e = ease(cl((t - T_WALK) / (T_HUG - T_WALK))), kx = lerp(-3.2, -.22, e), dx = lerp(3.2, .22, e), d = Math.max(dt, 1e-3);
  const kv = Math.abs(kx - pk), dv = Math.abs(dx - pd); kPh += kv * 5.7; dPh += dv * 5.2; pk = kx; pd = dx;
  const hug = sm(T_HUG, T_HUG + 1.8, t);
  K.group.position.x = kx; D.group.position.x = dx; K.group.rotation.y = Math.PI / 2; D.group.rotation.y = -Math.PI / 2;
  poseHuman(K, kPh, cl(kv / d / .5), hug, -.18); poseHuman(D, dPh, cl(dv / d / .5), hug, .1);
  // --- cat ---
  const g = M.group, b = M.bones;
  if (t < T_CROUCH) { const tx = Math.min(kx - .7, -.95), k = 1 - Math.exp(-dt * 3.5), ox = catPos.x;
    catPos.x += (tx - catPos.x) * k; catPos.z = .55; const cv = Math.abs(catPos.x - ox); mPh += cv * 9;
    g.position.copy(catPos); g.rotation.y = Math.PI / 2; poseCat(M, mPh, cl(cv / d / .4), t); rest.copy(catPos);
    if (t > T_CROUCH - .8 + 0) { const c = sm(T_CROUCH - .8, T_CROUCH, t); b.root.position.y -= .03 * c; } }
  else { poseCat(M, mPh, 0, t);
    if (t < T_JUMP) { const c = sm(T_CROUCH, T_JUMP, t); b.root.position.y = M.hipY - .06 * c; b.root.scale.set(1 + .06 * c, 1 - .14 * c, 1 + .06 * c);
      b.tl1.rotation.x += .3 * c; g.position.copy(rest); g.rotation.y = Math.PI / 2 + c * .3; }
    else if (t < T_LAND) { const p = (t - T_JUMP) / (T_LAND - T_JUMP), pe = p * p * (3 - 2 * p), fl = Math.sin(Math.PI * p);
      g.position.set(lerp(rest.x, LAND.x, pe), 0, lerp(rest.z, LAND.z, pe)); g.rotation.y = lerp(Math.PI / 2 + .3, Math.PI, pe);
      b.root.position.y = M.hipY + CLING * pe + .95 * 4 * p * (1 - p); b.root.rotation.x = lerp(-.5, .2, p);
      b.flL.rotation.x = b.flR.rotation.x = -1 * fl; b.hlL.rotation.x = b.hlR.rotation.x = .8 * fl; b.tl1.rotation.x = 2.4 - .4 * fl; }
    else { const u = t - T_LAND, sq = Math.exp(-5 * u) * Math.cos(16 * u) * .14; g.position.copy(LAND); g.rotation.y = Math.PI;
      b.root.scale.set(1 + sq * .5, 1 - sq, 1 + sq * .5); b.root.position.y = M.hipY + CLING + Math.max(0, -sq) * .15;
      b.root.rotation.x = lerp(.2, -.95, sm(0, .6, u)); b.flL.rotation.x = b.flR.rotation.x = lerp(-1, -1.5, sm(0, .6, u)); b.hlL.rotation.x = b.hlR.rotation.x = lerp(.8, .3, sm(0, .6, u)); } }
  if (!done && t >= T_END) { done = true; running = true; const s = getReunionState(); cbs.forEach(f => f(s)); }
}

/** Reset and play the sequence from the beginning. */
export function startReunion() { t = 0; running = true; done = false; kPh = dPh = mPh = 0; pk = -3.2; pd = 3.2; catPos.set(-3.9, 0, .55); }
/** [A3] Return to the un-started state (t = 0, paused, characters unrevealed). startReunion() then plays from the beginning. */
export function resetReunion() { t = 0; running = false; done = false; kPh = dPh = mPh = 0; pk = -3.2; pd = 3.2; catPos.set(-3.9, 0, .55); }
/** Snapshot: { phase, time, duration, progress, complete, positions:{kritika,cindrella,mushku}, characters }. */
export function getReunionState() {
  const C = getCharacters() || {}, p = k => C[k] ? C[k].group.position.clone() : new THREE.Vector3();
  return { phase: phaseName(), time: t, duration: T_END, progress: cl(t / T_END), complete: done,
    positions: { kritika: p('kritika'), cindrella: p('cindrella'), mushku: p('mushku') }, characters: C }; }
/** Register a completion callback (fires once per run, receives the state). Returns an unsubscribe function. */
export function onReunionComplete(cb) { cbs.push(cb); return () => { cbs = cbs.filter(f => f !== cb); }; }
