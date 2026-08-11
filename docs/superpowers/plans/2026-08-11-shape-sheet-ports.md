# Shape Sheet Port Controls Implementation Plan

> **For Codex:** REQUIRED SUB-SKILL: Use `superpowers:executing-plans` to implement this plan task-by-task.

**Goal:** Replace the shape sheet's opaque two-port sequence labels with explicit black/gray shot counts, release timing, and per-port eye toggles; make the sheet a centered modal that owns input while open; expose it through a temporary in-battle debugging shortcut.

**Architecture:** Extend the class-level `BODYPAT[type+'|s']` record with a normalized port configuration. A single pure volley builder returns ordered `{port, delay}` rounds for live fire and turn-based previews. A shared eye-origin helper feeds all vision and exposure geometry. The canvas editor is rendered inside a centered frame above a full-canvas input shield, and its hit rectangles are expressed in screen coordinates.

**Tech Stack:** Plain inline JavaScript and Canvas 2D in `app/www/index.html`; Node + Playwright focused browser regression in `tools/`; Capacitor packaging by copying the tracked App Store trio.

**Global constraints:**

- Edit `app/www/index.html` first, then mechanically copy it to root `index.html` and `cascade-lanes.html`; verify all three have identical hashes. Do not update stale `lanes.html`.
- Preserve unrelated work, including `store/icon-candidates/`; stage explicit paths only.
- Keep host authority intact: joiners must not mutate combat state or local port sequences.
- Use `gnow()` for visible volley timing; only wall-clock UI affordances such as press flashes use `performance.now()`.
- Do not leave legacy `1·1·2` / `1·2·2` controls or yellow/cyan muzzle colors reachable in the editor.
- Keep the quick editor shortcut behind `DEV_SHAPE_SHEET_SHORTCUT`; it is enabled for this pre-release debugging pass and must be set to `false` before App Store submission.

---

## Task 1: Add a normalized saved port configuration and volley contract

**Files:**

- Modify: `app/www/index.html:1104-1131`
- Create: `tools/test-shape-sheet-ports.js`

**Step 1: Write the failing regression for the configuration contract.**

Start a local static server in the test script, open `app/www/index.html` with Playwright, and evaluate the game context. The test must inject a two-port rifle record, call the new pure helper, and compare only serializable port labels and delays:

```js
const alternate = window.__shapePorts.volley({
  blackShots: 3,
  grayShots: 2,
  release: 'alternate',
  gapMs: 125
});
assert.deepEqual(alternate, [
  { port: 'black', delay: 0 },
  { port: 'gray', delay: 125 },
  { port: 'black', delay: 250 },
  { port: 'gray', delay: 375 },
  { port: 'black', delay: 500 }
]);

const together = window.__shapePorts.volley({
  blackShots: 3,
  grayShots: 2,
  release: 'together',
  gapMs: 0
});
assert.deepEqual(together, [
  { port: 'black', delay: 0 },
  { port: 'gray', delay: 0 },
  { port: 'black', delay: 0 },
  { port: 'gray', delay: 0 },
  { port: 'black', delay: 0 }
]);
```

Add assertions for `0/4` (gray-only), `0/0` (empty volley), and a positive together gap. The script should finish by printing a concise pass line and exit nonzero on a failed assertion.

**Step 2: Run the test to confirm it fails.**

Run: `node tools/test-shape-sheet-ports.js`

Expected: failure because `window.__shapePorts.volley` does not exist.

**Step 3: Implement the configuration normalizer and pure volley builder.**

Replace `bodyBolts`, `bodyFireMode`, `PORT_SEQ`, and sequence-dependent `nextMuzzleOff` with the following contract near the current BODYPAT helpers:

```js
function bodyPortConfig(type) {
  // returns { blackFacet, grayFacet, blackShots, grayShots,
  //           release, gapMs, blackEye, grayEye }
}

function portVolley(config) {
  // returns [{ port: 'black'|'gray', delay: number }]
}

function muzzleOffForPort(u, port, aRaw) {
  // black uses blackFacet; gray uses grayFacet
}
```

Use new persisted fields `blackShots`, `grayShots`, `release`, `gapMs`, `blackEye`, and `grayEye`. Clamp shot counts to integers `0..6`, gap to `0..500`, and release to `'alternate'` or `'together'`. A class with no second port has `grayShots: 0` and `grayEye: false` regardless of stale storage. The default primary eye is true, while a saved explicit `blackEye:false` remains false.

Read legacy `b`, `pt`, and `f2` only inside `bodyPortConfig()` so existing saved shapes continue to fire. For a legacy record, preserve the old class's total bolt count on black unless an unambiguous two-port mapping is available; never manufacture additional rounds from a stale `pt`. Write only the new fields after a user edits the new controls, and delete `pt` when doing so. Keep `f` and `f2` as the physical facet fields.

Expose a small test-only object after the helper definitions:

```js
window.__shapePorts = { volley: portVolley, config: bodyPortConfig };
```

It must contain only pure/read-only helpers and must not affect game state.

**Step 4: Run the focused regression.**

Run: `node tools/test-shape-sheet-ports.js`

Expected: all volley contract cases pass.

**Step 5: Commit the configuration/test slice.**

```bash
git add app/www/index.html tools/test-shape-sheet-ports.js
git commit -m "App: model explicit shape sheet ports"
```

## Task 2: Route every combat volley through the new contract

**Files:**

- Modify: `app/www/index.html:2288-2297, 2413-2428, 3404-3412`
- Modify: `tools/test-shape-sheet-ports.js`

**Step 1: Extend the regression to prove actual launch timing.**

In a deterministic two-unit fixture, set one shooter to black 3 / gray 2, then invoke the host-side fire path. Inspect newly created `shotFx` entries and assert:

- Alternate has five launches in `black, gray, black, gray, black` order.
- Together has five launches with black/gray pairs sharing the same `delay` value.
- Changing gap from `0` to `180` changes every expected delay but not the number or port sequence of rounds.
- A `0/0` setup consumes no projectile slots and returns no successful firing action.

Run: `node tools/test-shape-sheet-ports.js`

Expected: failure because `triggerFire` still reads `bodyBolts` and old modes.

**Step 2: Replace the live fire branches with one round loop.**

In `triggerFire`, choose the target once using the existing watched/weighted behavior, then build the config and volley once:

```js
const config = bodyPortConfig(s.type);
const volley = portVolley(config);
if (!volley.length) return false;

for (const round of volley) {
  const muzzle = muzzleOffForPort(s, round.port);
  const spread = volleySpread(s, round, volley);
  fireAt(si, pick.i, pick.info, round.delay, muzzle, spread);
}
```

Implement `volleySpread(s, round, volley)` beside the firing loop. It returns the existing shotgun lateral fan offset from `volley.indexOf(round)` and `volley.length`, and returns `0` for every other type. Retain the burst/shotgun visual distinction without inventing a hidden extra muzzle. Remove the special single-shot `both` branch, the `pellets` loop, `PORT_SEQ`, and all calls that choose an implicit next muzzle. `s.cooldown` and the report sound remain once per trigger pull.

**Step 3: Make turn-based prediction use the first configured round.**

Change `peekNextMuzzleOff`/`tbOutcome` to read `portVolley(bodyPortConfig(u.type))[0]`, then call `muzzleOffForPort`. An empty volley must produce no available turn-based shot, rather than previewing a phantom ray. This keeps the planned aim label on the same physical port as the resolve's first projectile.

**Step 4: Run combat regressions.**

Run:

```bash
node tools/test-shape-sheet-ports.js
node tools/test-turn-simultaneous.js
```

Expected: port regression passes. If the existing simultaneous test still fails before this slice for its unrelated auto-ready assertion, record its exact failure and do not alter its expectations without a reproduced port causality.

**Step 5: Commit the combat slice.**

```bash
git add app/www/index.html tools/test-shape-sheet-ports.js
git commit -m "App: fire explicit shape sheet volleys"
```

## Task 3: Make either port an independent vision origin

**Files:**

- Modify: `app/www/index.html:1130-1131, 1494-1513, 2451-2477, 3388-3391, 4028-4042`
- Modify: `tools/test-shape-sheet-ports.js`

**Step 1: Add failing black/gray eye assertions.**

Build a wall-corner fixture where the primary port's ray is blocked and the secondary port's ray is clear. Assert through exported test helpers that:

- black-eye only cannot see the target;
- gray-eye only can see it;
- both eyes see it;
- neither eye falls back to the body center and remains valid when the center line is clear.

Also verify that setting gray eye does not silently enable gray shots.

Run: `node tools/test-shape-sheet-ports.js`

Expected: failure because sight reads only `muzzlePt(u)`.

**Step 2: Add a shared eye-origin helper.**

Implement these helpers beside the muzzle helpers:

```js
function eyeOrigins(u, aRaw) {
  // enabled black/gray muzzle points; [hex center] only when neither eye is enabled
}

function bestEyeMetric(u, aRaw, score) {
  // evaluates score(origin) for every eye origin and returns the best result
}
```

`eyeOrigins` must return the black and gray muzzle point only for independently enabled eye toggles. If neither is enabled, return exactly the logical hex center; do not append the body center to an enabled-eye list, because the user is explicitly choosing which ports are eyes.

**Step 3: Refactor all sight decisions to use the same union.**

Update `coverageInfo`, `targetExposureInfo`, `tryNotice`, `sightRadius`, and the sight-lane preview path so they select the best valid enabled origin for cone edge, wall ray, visibility fraction, and target exposure. Do not change projectile origin: `lineFireSpec` still receives the port selected by the volley. Update `laserOnEnemy` only if its visible-ray check needs the same eye-origin union; preserve its hand-aim precision rule.

Ensure memo keys include the effective eye configuration (`blackEye`, `grayEye`, and port facets) so lane caches cannot retain the old cone after an edit.

**Step 4: Change port rendering to black and gray.**

In `drawTriBeing`, `drawShapeSheet`, and rotated proofs, replace amber/yellow primary and cyan secondary rendering with neutral black and gray muzzle stubs/dots. Draw a small outlined eye marker only on enabled eye ports in that port's neutral color. The marker must be legible on the team-colored body without adding glow or another accent hue. Remove text claiming that vision always leaves port 1.

**Step 5: Run focused tests.**

Run: `node tools/test-shape-sheet-ports.js`

Expected: all firing and eye-origin cases pass.

**Step 6: Commit the vision/render slice.**

```bash
git add app/www/index.html tools/test-shape-sheet-ports.js
git commit -m "App: add configurable shape sheet eyes"
```

## Task 4: Rebuild the sheet as a centered modal with direct controls and a pre-release shortcut

**Files:**

- Modify: `app/www/index.html:639-684, 950-960, 1023-1024, 3006-3010, 3529-3550, 4081-4132, 4228-4229`
- Modify: `tools/test-shape-sheet-ports.js`
- Modify: `progress.md`

**Step 1: Add failing UI/input assertions.**

Use Playwright at landscape and portrait viewport sizes. Assert that the temporary `PORTS` battle button is visible when `DEV_SHAPE_SHEET_SHORTCUT` is enabled and opens the editor without opening `expOverlay`. Toggle `EXP.shapeSheet`, then assert that the panel frame is centered within the canvas, a tap in the dimmer does not select/move/aim a unit, and the close control turns the sheet off. Tap a black-shot increment, gray-shot increment, release toggle, gap control, and each eye toggle; assert their saved `BODYPAT` fields change independently.

Run: `node tools/test-shape-sheet-ports.js`

Expected: failure because the current sheet is pinned to `y=0` and leaves non-sheet input active.

**Step 2: Define a centered frame and input shield.**

Add `const DEV_SHAPE_SHEET_SHORTCUT=true;` beside the other explicitly named pre-release flags, with a ship-prep comment requiring it to be false before App Store submission. Add a small `PORTS` button to the battle HUD next to the existing `MAP` and field-key buttons. Its event handler must set `EXP.shapeSheet=true`, call `saveExp()`, `adaptCanvasResolution()`, and `draw()`; it must not open Experiments. `initShell()` must hide the button when the flag is false, leaving the editor itself intact for any future non-debug access.

Replace the fixed top-strip assumptions with a frame helper:

```js
const SHAPE_W = 760;
const SHAPE_H = 560;

function shapeSheetFrame() {
  return {
    x: Math.round((CW - SHAPE_W) / 2),
    y: Math.round((CH - SHAPE_H) / 2),
    w: SHAPE_W,
    h: SHAPE_H
  };
}
```

Draw a quiet full-canvas dimmer before the panel, use `frame.x/frame.y` for every `_shapeHit` coordinate, and add a visible close cell in the panel header. Keep the panel on-screen by clamping the frame to a small safe margin if the canvas is smaller than the nominal design size.

In canvas `pointerdown`, when `EXP.shapeSheet` is true, always translate the event to canvas coordinates, call `shapeTap(px, py)`, and immediately return. `shapeTap` only acts on panel cells; dimmer taps are deliberate no-ops. This blocks board gestures, radial-ring actions, and any HUD-adjacent interaction until the user presses close.

Remove the old `sheetFloor` resize inflation, because the overlay no longer needs a permanent top strip of backing-store height.

**Step 3: Replace opaque pills with direct per-port controls.**

For each class row, render clearly labelled controls in the centered frame:

- `BLACK − 0 +` and `GRAY − 0 +` shot counters, with gray controls disabled until port 2 exists;
- `ALTERNATE` / `TOGETHER` as an explicit two-state control;
- `GAP 0 ms` with decrement/increment controls cycling in 25 ms steps through 0–500;
- independent `BLACK EYE` and `GRAY EYE` toggles;
- existing port-placement arm, reset, and silhouette editor.

Use `shapeTap` hit records named `blackShots`, `grayShots`, `release`, `gapDown`, `gapUp`, `blackEye`, `grayEye`, and `close`. Materialize the BODYPAT entry exactly as existing silhouette edits do, mutate only the selected field, save once, and redraw. Never cycle the removed `modeCycle` / weighted labels.

Update all instructions at the bottom of the sheet to describe the controls with a concrete example: “black 3 + gray 2, alternate = black, gray, black, gray, black.”

**Step 4: Run UI and source validation.**

Run:

```bash
node tools/test-shape-sheet-ports.js
rg -n "1·1·2|1·2·2|MODE pill|yellow vision|cyan" app/www/index.html
```

Expected: focused regression passes; grep has no live shape-sheet label/render result (historical comments may be rewritten or removed so the output is empty).

**Step 5: Sync shipped surfaces and add progress note.**

Copy the verified source mechanically:

```bash
cp app/www/index.html index.html
cp app/www/index.html cascade-lanes.html
cmp -s app/www/index.html index.html
cmp -s app/www/index.html cascade-lanes.html
```

Add one concise factual `progress.md` entry naming the direct port controls, independent eyes, and centered modal input shield.

**Step 6: Smoke test and commit.**

Serve the repo, open `http://localhost:8080/app/www/index.html`, and manually verify: open the editor from `PORTS` without opening Experiments; close it; edit two ports; observe black/gray ports and eyes; run a real-time shot; then resolve a turn-based shot. Do not claim TestFlight validation unless an iOS build is actually uploaded.

```bash
git add app/www/index.html index.html cascade-lanes.html tools/test-shape-sheet-ports.js progress.md
git commit -m "App: customize shape sheet ports"
```

## Task 5: Final verification and synchronization

**Files:**

- Verify: `app/www/index.html`
- Verify: `index.html`
- Verify: `cascade-lanes.html`
- Verify: `tools/test-shape-sheet-ports.js`

**Step 1: Re-check source integrity and the trio.**

Run:

```bash
wc -l app/www/index.html index.html cascade-lanes.html
rg -c "function updateSim|function draw|function tryNotice|function triggerFire|function drawShapeSheet" app/www/index.html
shasum -a 256 app/www/index.html index.html cascade-lanes.html
node tools/test-shape-sheet-ports.js
```

Expected: normal monolith line counts, each key function present once, identical trio hashes, browser parse success through the focused Playwright regression, and focused regression success.

**Step 2: Inspect only owned changes and sync main.**

Run `git status --short` and `git diff --stat origin/main...HEAD`; confirm `store/icon-candidates/` and other concurrent files are not staged. Push the completed direct-job commits to `origin/main`, then verify the remote SHA with `gh api repos/IanKainoa42/hex-squad-lanes/commits/main --jq .sha` (using the repository's actual owner/name if different).

**Step 3: Report the boundary honestly.**

State that the three local/static shipped surfaces and source tests were updated, and separately state whether an iOS sync/archive/TestFlight upload happened.
