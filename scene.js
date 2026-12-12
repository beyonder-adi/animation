// scene.js — midnight universe, lighting, dust, light shaft and cinematic camera.
import * as THREE from 'three';
const sm = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
function radial(inner, outer) { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d');
  const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, inner); g.addColorStop(1, outer); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); }

/** Creates renderer, scene, camera. Returns { renderer, scene, camera, update(dt,time), resize(), setPixelRatio(v), getPixelRatio(), dust }. */
export function createScene(canvas, opts = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: opts.antialias ?? true, powerPreference: 'high-performance' });
  let maxPR = opts.maxPixelRatio ?? 1.75, pr = Math.min(devicePixelRatio || 1, maxPR);   // [A3] adaptive resolution support
  renderer.setPixelRatio(pr); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.1;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x070d24); scene.fog = new THREE.FogExp2(0x070d24, .045);
  const camera = new THREE.PerspectiveCamera(42, 1, .1, 80);
  scene.add(new THREE.HemisphereLight(0x5a74c8, 0x0a1030, .7));
  const key = new THREE.DirectionalLight(0xffe2c0, 2.2); key.position.set(-3, 7, 5); key.castShadow = true; key.shadow.mapSize.set(1024, 1024);
  Object.assign(key.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 20 }); key.shadow.bias = -.0005; scene.add(key);
  const rim = new THREE.DirectionalLight(0x6f8dff, 1.6); rim.position.set(4, 3, -6); scene.add(rim);
  const warm = new THREE.PointLight(0xffb98a, 6, 6); warm.position.set(0, 1.6, 1); scene.add(warm);
  const ground = new THREE.Mesh(new THREE.CircleGeometry(40, 64), new THREE.MeshPhysicalMaterial({ color: 0x0b1332, roughness: .6, metalness: .1, specularIntensity: .12 })   /* [A3] was glossy Standard (.22/.65): blown-out glare */);
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  const pool = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), new THREE.MeshBasicMaterial({ map: radial('rgba(120,150,255,.45)', 'rgba(0,0,0,0)'), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
  pool.rotation.x = -Math.PI / 2; pool.position.y = .02; scene.add(pool);
  const gc = document.createElement('canvas'); gc.width = 4; gc.height = 64; const gx = gc.getContext('2d'), gg = gx.createLinearGradient(0, 0, 0, 64);
  gg.addColorStop(0, 'rgba(255,255,255,0)'); gg.addColorStop(1, 'rgba(255,255,255,1)'); gx.fillStyle = gg; gx.fillRect(0, 0, 4, 64);
  const shaftMat = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(gc), color: 0x9fb4ff, transparent: true, opacity: .11, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  shaftMat.onBeforeCompile = sh => {   // [A3] fresnel fade: the hard cone silhouette becomes soft volumetric light
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vSN; varying vec3 vSV;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvSN = normalize(normalMatrix * normal); vSV = (modelViewMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vSN; varying vec3 vSV;').replace('#include <dithering_fragment>', 'gl_FragColor.a *= pow(abs(dot(normalize(vSN), normalize(-vSV))), 1.8);\n#include <dithering_fragment>'); };
  const shaft = new THREE.Mesh(new THREE.ConeGeometry(2.6, 9, 32, 1, true), shaftMat);
  shaft.position.set(0, 4.5, 0); scene.add(shaft);                       // volumetric light shaft
  const N = 600, pa = new Float32Array(N * 3); for (let i = 0; i < N; i++) { pa[i * 3] = (Math.random() - .5) * 16; pa[i * 3 + 1] = Math.random() * 6; pa[i * 3 + 2] = (Math.random() - .5) * 16; }
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pa, 3));
  const dust = new THREE.Points(pg, new THREE.PointsMaterial({ size: .05, map: radial('rgba(255,255,255,1)', 'rgba(255,255,255,0)'), transparent: true, opacity: .55, depthWrite: false, blending: THREE.AdditiveBlending })); scene.add(dust);
  // [A3] size comes from the canvas' own CSS box (correct under mobile URL-bar / orientation changes); main.js owns the listeners.
  const resize = () => { const w = Math.max(1, canvas.clientWidth || innerWidth), h = Math.max(1, canvas.clientHeight || innerHeight);
    renderer.setPixelRatio(pr); renderer.setSize(w, h, false); camera.aspect = w / h;
    camera.fov = w / h < 1 ? 58 : 42; camera.updateProjectionMatrix(); };
  const setPixelRatio = v => { pr = Math.min(devicePixelRatio || 1, maxPR, Math.max(.5, v)); resize(); return pr; };
  resize();
  const update = (dt, time) => { const p = pg.attributes.position; for (let i = 0; i < N; i++) { p.array[i * 3 + 1] += dt * (.05 + (i % 7) * .008);
      p.array[i * 3] += Math.sin(time * .3 + i) * dt * .03; if (p.array[i * 3 + 1] > 6) p.array[i * 3 + 1] = 0; } p.needsUpdate = true; };
  return { renderer, scene, camera, update, resize, setPixelRatio, getPixelRatio: () => pr, dust }; }

const KF = [[0, [0, 4.6, 10.5], [0, 1.1, 0]], [3.5, [.6, 3.3, 8.8], [0, 1, 0]], [9, [.9, 2.1, 6.4], [0, 1.05, 0]], [12, [.3, 1.7, 4.1], [0, 1, 0]], [16, [-.25, 1.4, 3.3], [0, .95, .1]]];
const P = new THREE.Vector3(), L = new THREE.Vector3(), A = new THREE.Vector3(), B = new THREE.Vector3();
/** Cinematic camera: slow dolly from an elevated wide shot to a close two-shot, keyed to reunion time (seconds). */
export function updateCamera(camera, time) { let i = 0; while (i < KF.length - 2 && time > KF[i + 1][0]) i++;
  const a = KF[i], b = KF[i + 1], k = sm((time - a[0]) / (b[0] - a[0]));
  P.lerpVectors(A.fromArray(a[1]), B.fromArray(b[1]), k); L.lerpVectors(A.fromArray(a[2]), B.fromArray(b[2]), k);
  P.x += Math.sin(time * .4) * .12; P.y += Math.sin(time * .3) * .05; camera.position.copy(P); camera.lookAt(L); }
