# Kritika · Cindrella · Mushku — a 3D romantic film

One complete, working 3D website (Three.js r160, bundled locally — **no CDN, no build step, no installs**).
It starts with one tap on **Tap to begin** (browsers only allow sound after a tap), then plays by itself: universe → typographic characters → reunion → dissolution → butterflies → heart → your personal message → replay.

## 0. Add your music

Put your song in the **`audio`** folder and name it exactly **`music.mp3`** (keep it under about 5 MB; GitHub's web upload limit is 25 MB per file; use a song you have the rights to, because a public repository can be downloaded by anyone).

* Starts when the visitor taps **Tap to begin**, fades in, and loops.
* Fades down to under half volume while your message is on screen, fades out on Replay and restarts with the film.
* A small ♪ button (top-right) mutes and unmutes. If there is no `music.mp3`, the button is hidden and the film simply plays silently.
* Volume: change `0.7` in `createMusic('./audio/music.mp3', 0.7)` in `main.js` (0 to 1).
* Music pauses when the tab is hidden. On iPhones the volume fade is ignored by the system (sound plays at the device volume); Android and desktop fade normally.
* Testing without the tap screen: add `?nogate` to the address (no sound will play).

## 1. Add your personal message (the only thing you need to edit)

Open **`message.js`** and replace the placeholder text:

```js
export const PERSONAL_MESSAGE = "[MESSAGE WILL BE PROVIDED LATER]";
```

* A **blank line** starts a new paragraph (paragraphs fade in one after another).
* `\n` (or a real line break inside a backtick string) is a line break inside a paragraph.
* Wording is shown **exactly as typed** (it is inserted as plain text, never rewritten).
* While the placeholder is still there, nothing is shown at the end — only the Replay button.
* For long messages use backticks so you can press Enter normally:
  ```js
  export const PERSONAL_MESSAGE = `First line
  second line

  New paragraph.`;
  ```
* The font (Cormorant Garamond, included in `fonts/`) covers Latin letters. Other scripts fall back to the phone's own serif font.

## 2. Test on your computer

The page must be served over http (browsers block ES modules from `file://`). Any one of these, run inside this folder:

```
python3 -m http.server 8000      # then open http://localhost:8000
npx serve .                      # alternative
```

Add `?intro=0.5` to the address to skip most of the opening, or `?quality=mobile` / `?quality=desktop` to force a quality preset.

## 3. Publish on GitHub Pages

1. Create a new repository on github.com (public, e.g. `for-kritika`).
2. Upload **everything in this folder** (drag the files and the `vendor`, `fonts`, `docs` folders into "Add file → Upload files") so that **`index.html` is at the top level of the repository**. Include the hidden file `.nojekyll` (already in the folder; if your uploader hides it, it is optional).
3. Go to **Settings → Pages**. Under *Build and deployment* choose **Source: Deploy from a branch**, **Branch: `main`**, folder **`/ (root)`**, then **Save**.
4. After about a minute the site is at `https://<your-username>.github.io/<repository-name>/`.

All paths are relative, so it works both at a project URL (`…/repo-name/`) and at a custom domain. Nothing is fetched from other websites.

## 4. Project structure

| File | Origin | Role |
|---|---|---|
| `index.html`, `styles.css`, `main.js` | Agent 3 | page, loader, overlays; `main.js` is the single conductor / single animation loop |
| `universe.js` | Agent 3 | Act 1: twinkling stars, far nebula glows, golden motes |
| `music.js`, `audio/` | Agent 3 | background music, fades, mute; **put `music.mp3` in `audio/`** |
| `finale.js`, `message.js` | Agent 3 | Act 7: message reveal + Replay button; **`message.js` is where your text goes** |
| `scene.js`, `characters.js`, `reunion.js` | Agent 1 | scene/lighting/camera, typographic bodies, walk–hug–cat-jump (small edits, see §6) |
| `transformation.js`, `dissolve.js`, `particles.js`, `butterflies.js`, `butterflyGeometry.js`, `shaders.js`, `cameraDirector.js`, `atmosphere.js`, `config.js` | Agent 2 | dissolution, particle merge, butterflies, heart, second-half camera (one small edit, see §6) |
| `vendor/three.module.min.js` | Three.js r160 (MIT) | the 3D engine, bundled locally |
| `fonts/` | Cormorant Garamond (SIL OFL) | message typography |
| `docs/` | — | preview image |

## 5. How the film is sequenced (about 80 seconds + reading time)

| Time | Act | Driven by |
|---|---|---|
| tap | Loader waits for "Tap to begin"; music starts | `main.js`, `music.js` |
| 0–6.5 s | 1 Universe: stars, nebula glow, drifting motes, camera glides in from the open sky | `universe.js` + `main.js` |
| 6.5–10 s | 2 Characters appear (letters assemble into KRITIKA, CINDRELLA, MUSHKU/BHONDU) | Agent 1 |
| 10–22.5 s | 3 Reunion: walk, embrace, Mushku jumps onto them, all three hold | Agent 1 |
| 22.5–35 s | 4 Dissolution: the real letters break apart, thousands of particles stream into one glowing formation | Agent 2 — **starts only when Agent 1 reports the reunion complete** |
| 35–52 s | 5 Butterflies hatch, fly through the universe, some pass the camera, some vanish into the distance | Agent 2 |
| 52–76 s | 6 Butterflies gather into a 3D heart, hold, then scatter | Agent 2 |
| ≈ 76 s → | 7 Message fades in — **only after Agent 2 reports the butterfly sequence complete**; swarm dims so nothing competes with reading; then the Replay button | `finale.js` |

Replay fades to dark, resets characters, letters, particles, butterflies, lights, camera and message, and plays again from the universe. It never starts a second animation loop.

## 6. Modifications made to Agent 1 and Agent 2 code

**Agent 1**
* `characters.js` — instanced word meshes are now added to the **scene** instead of the character group (`scene.add(m)` instead of `group.add(m)`). Their instance matrices were already in world space, so the group's transform was being applied twice: the pair was drawn at double distance, **walked sideways and never faced each other**. Walking, hugging and every pose are otherwise untouched.
* `reunion.js` — added `resetReunion()` (needed for Replay). Added `CLING` so Mushku's jump now lands **on the embrace** (at hip height, clinging upright, with a settle of the paws) instead of on the floor at their feet; the run-up, crouch, take-off arc and squash are unchanged.
* `scene.js` — `createScene(canvas, {maxPixelRatio, antialias})`; resize now reads the canvas' own box (correct on mobile URL-bar and rotation changes) and no longer owns the window listener; new `setPixelRatio()` for adaptive resolution; the light shaft got a fresnel soft edge (it was a hard-edged cone); the ground is now a matte physical material with a faint sheen (the original glossy floor produced a blown-out blue glare).

**Agent 2**
* `atmosphere.js` — removed the one line that eased the ground's glossiness during the merge (the floor is now already matte in `scene.js`, so it stays consistent through every act).
* No other change. Agent 2's API (`createTransformation`, `updateTransformation`, `onTransformationComplete`, `resetTransformation`, …) is used exactly as documented.

**Agent 3 (new)** — local three.js, loader, Act 1 universe, single loop and state machine, message and replay, adaptive resolution, resize/orientation handling, WebGL context-loss handling, page scroll/gesture lock, soft vignette.

## 7. What was tested (and how)

All of the following were run in a real Chromium browser (software WebGL) against this exact code, stepping the film frame by frame and inspecting screenshots, with **no console errors or warnings**:

| # | Check | Result |
|---|---|---|
| 1 | Initial loading (loader → fade into universe) | pass |
| 2 | Character appearance | pass (letters assemble into bodies) |
| 3 | Walking | pass (they face each other after the fix) |
| 4 | Hug | pass |
| 5 | Cat jump | pass (lands on the embrace after the change) |
| 6 | Typography dissolution | pass (real KRITIKA/CINDRELLA/MUSHKU/BHONDU letters tumble apart, thousands of particles) |
| 7 | Particle merging | pass |
| 8–9 | Butterfly emergence and flight | pass (130 mobile preset / 240 desktop preset) |
| 10 | Heart formation | pass (recognisable on landscape and portrait) |
| 11 | Butterfly scattering | pass |
| 12 | Message reveal (with a temporary test text, multi-paragraph, multi-line) | pass; placeholder correctly shows nothing |
| 13 | Replay via the real button, twice | pass; state fully reset; second run identical |
| 14 | Mobile: Android UA, 390×844 portrait, rotation to/from 844×390 landscape, no scroll/overflow | pass |
| 15 | Memory/leaks: scene objects 76→76, geometries 15→15, textures 12→12, shader programs 13→13 after a full replay; JS heap did not grow | pass |
| — | Music: tap gate, play, loop, mute/unmute, quieter under message, fade-out + restart on Replay, silent fallback when no file (tested with a generated test tone) | pass |
| — | Adaptive resolution (simulated slow frames steps 1.5→0.75, fast frames untouched) | pass |
| — | JS cost per frame (mobile preset): ≈0.3 ms reunion, ≈1.5 ms dissolve/merge, ≈2.5 ms butterflies on a desktop-class CPU | measured |

## 8. Known limitations (please read)

* **Not tested on a physical phone.** The sandbox only has software WebGL, so real frame-rate on your Android phone is unmeasured. The design is conservative for phones (lighter preset, capped pixel ratio, automatic resolution step-down), and GPU fill-rate from the glowing particles is the likeliest bottleneck. If a phone struggles, lower `maxPixelRatio` in `main.js` or use `?quality=mobile`.
* No true post-processed depth of field (too costly for phones): depth cues come from fog, soft light, vignette and Agent 2's defocus on particles. Reflections are a faint floor sheen, not a mirror.
* Butterfly wings are alpha-blended without per-wing depth sorting, so heavily overlapping wings can blend in slightly arbitrary order.
* The message typeface covers Latin characters only (other scripts use the device font).
* Sound needs the one "Tap to begin" (a browser rule, not a choice). The music is not synchronised to the animation beats; it just plays and loops. The film plays once per load (Replay restarts it) and is not skippable by design.
