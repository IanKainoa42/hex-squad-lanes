# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

**Hex Squad Lanes** — a real-time (and turn-based) hex-grid squad tactical combat game. Vanilla HTML/CSS/JS on a `<canvas>`, no framework, no bundler, no build step. Packaged as a universal iPhone/iPad app via Capacitor, plus a browser build deployed to the web. Core mechanics: free unit facing, weapon-cone line-of-sight, fog of war, automated reaction fire, wave/regroup cascades, PeerJS multiplayer, and a "core-kill" shard/armor combat model built from triangular unit silhouettes.

## Files and which one is source

The current authority for repository topology, mirrors, asset/module copying,
deployment, generated iOS reconstruction, test entry points, and shipping
boundaries is [`docs/architecture.md`](docs/architecture.md). In brief:
`app/www/index.html` is the canonical Capacitor source; `index.html` and
`cascade-lanes.html` form its byte-identical App Store trio; and current
`lanes.html` differs only by its open-web `isPro()` gate. Keep the documented
mirror and live-`cascadeian` publication workflow intact. `cascadelanes` is a
non-serving legacy remote.
- **Weapon/trooper balance tuning lives in-app, not in `tools/`.** The old standalone `tools/balance-editor.html` and `tools/stat-editor.html` (copy-generated-code-and-paste-back) were retired — both were redundant with each other and drifted stale (still referencing `HIT_TABLE`, renamed to `AIM_PRECISION`). In their place: `renderStatSheet()` in `app/www/index.html`, a panel appended to the Experiments sheet, gated behind `DEV_TOOLS` (same ship-safety pattern as the Pro dev toggle — must stay `false` for App Store review). It edits `WEAP`/`UNIT_HP`/`AIM_PRECISION` live, writing to `STATPAT`/`localStorage` (`hsl_statpat`) exactly like the shape sheet's `BODYPAT` — edits apply to the whole running game immediately, no rebuild or paste-back. Harvest + bake `STATPAT` into the `*_DEFAULTS` tables before shipping, same standing rule as `TUNE`.
- `.learnings/LEARNINGS.md` and `.learnings/ERRORS.md` — hard-won corrections and gotchas (AI stalls, canvas perf sins, build/deploy traps). Read before a perf, objective-mode, or deploy task; append when something new bites.
- `store/` — App Store Connect listing materials: `listing.md` (copy/keywords/review notes), `privacy.html`, `support.html`, `screenshots/{iphone-6.9,ipad-13}/`.
- `progress.md` — running dev log; append focused notes only for meaningful behavior changes. Check the tail of this file for the most recent decisions before making product/monetization/flag changes — it's more current than this file for fast-moving decisions.
- `AGENTS.md` — Codex-facing equivalent of this file; keep the two in sync if you change conventions or commands here.

## Commands

Run from repo root unless noted. There is no bundler or linter, but the
package-managed test and release checks in `app/package.json` are authoritative.
Focused Playwright browser regressions live in `tools/test-*.js`; use the
commands and verification tiers in [`docs/architecture.md`](docs/architecture.md)
alongside manual browser and simulator smoke testing.

```
python3 -m http.server 8080          # then open http://localhost:8080/app/www/index.html
cd app && npm install                # install Capacitor deps
cd app && npm run ios:sync           # sync app/www + config into generated iOS project
cd app && npm run ios:open           # open iOS project in Xcode
cd app && npm run ios:assets         # regenerate iOS icons/splash from app/assets
cd app && npm run test:unit          # Node artifact/module/harness tests
cd app && npm run test:smoke         # six focused browser regressions
cd app && npm run test:full          # smoke plus objective and ring completion
cd app && npm run check              # read-only artifact, unit, and smoke checks
cd app && npm run release:check      # read-only release identity/payload checks
```

**App Store builds come from Xcode Cloud, not this Mac (since 2026-08-29).** The Mac Studio runs a macOS beta seed, and Apple rejects App Store binaries archived on a beta OS with ITMS-90111 — TestFlight accepts them, the App Store submission gate does not. `app/ios` is now tracked in git (project, CapApp-SPM, configs; `public/`, ipa/dSYM, generated fastlane stay ignored) so Apple's runners can build it; `app/ios/App/ci_scripts/ci_post_clone.sh` runs `npm ci` (the RevenueCat plugin is a local-path SPM package inside `node_modules`) and stages `public/` from `app/www`. `CapApp-SPM/Package.swift` deliberately points at the `IanKainoa42/capacitor-swift-pm` fork (same tag/SHA) because Xcode Cloud onboarding refuses dependency repos it cannot "connect" — **`cap sync`/`ios:sync` regenerates that file and reverts the URL; re-apply the fork URL before any Xcode Cloud build.** The workflow's single action must stay ARCHIVE with `buildDistributionAudience: APP_STORE_ELIGIBLE`; the build number is set in ASC → Xcode Cloud → Settings → Build Number (Xcode Cloud ignores `CURRENT_PROJECT_VERSION`) and must be kept in step with canonical `build-info.js`. See memory `xcode-cloud-is-the-build-lane`.

The generated iOS project is **SPM, not CocoaPods** — there is no `.xcworkspace`. Build from `app/ios/App` with `xcodebuild -project App.xcodeproj -scheme 'Hex Squad Tactics' ...`. The tracked post-sync configurator keeps the generated target, scheme, and `.app` product on that name while preserving the installed display name `Hex Squad`. Piping through `tail` masks the exit code; check `PIPESTATUS[0]`.

The canonical build number lives in tracked `app/www/build-info.js`, and `BUILD_ID` reads that numeric global before the inline game starts. **Since 2026-08-31 the SHIPPED native number is stamped at build time** — `ci_post_clone.sh` overwrites `public/build-info.js` from `CI_BUILD_NUMBER`, so a TestFlight build cannot carry a stale identity and the tracked file is the local/dev fallback rather than the shipped truth. Hand-bumping could not hold it: Xcode Cloud numbers each build from its own run counter, starts a run on *every* push, and a push cancels the run in flight — `Release: build 338` killed run #338 with its own push and shipped as #339. Web publishes stamp their own number via `HSL_WEB_BUILD` (see [`docs/architecture.md`](docs/architecture.md)), because a web build on a stale constant warns against identical native code and Catalyst sends its players there. Keep the tracked number roughly current anyway — it is what a local archive and the web build start from. After checking the real App Store Connect maximum, update it only with `cd app && npm run release:set -- <new-build>`. The setter regenerates mirrors and, when generated iOS exists, reconstructs both `CURRENT_PROJECT_VERSION` values and `CFBundleVersion` with rollback on any validation or release-check failure. Do not hand-edit `BUILD_ID` or treat ignored native files as the canonical number. `BUILD_ID` is what multiplayer exchanges on join to warn two players they are on different builds. Multiplayer is host-authoritative for the *sim*, but every client still computes fog, exposure rays and all rendering locally from shared geometry code, so a mismatched guest genuinely sees a different board — flickering units, invisible enemies, shots from nowhere (reported by a real player 2026-08-03). A stale build identity silently disarms that warning, which is worse than not having it: it says "you match" when you don't.

**App Store Version Train & Submission Protocol:** Once an App Store version is approved and ready for sale, its version train is permanently closed by Apple. Any subsequent binary upload or App Store submission requires a higher `CFBundleShortVersionString` (`MARKETING_VERSION`), even if fixing a minor release bug or submitting fresh metadata. Attempting to deliver against an approved version fails with `ITMS-90186` (closed train) and `ITMS-90062` (short version string must be higher). When bumping marketing version:
1. Update `MARKETING_VERSION` in `app/ios/App/App.xcodeproj/project.pbxproj` (both Debug and Release configurations).
2. Sync `version` in `app/package.json` and `app/package-lock.json`.
3. Update `store/listing.md` What's New notes and version heading.
4. Run `npm run ios:sync` to ensure generated iOS configs and project mirrors stay in sync.
5. Do NOT confuse `MARKETING_VERSION` (app release version e.g. 1.0.2) with `CURRENT_PROJECT_VERSION` (`BUILD_ID` / build number e.g. 354), which is updated strictly via `npm run release:set -- <new-build>`.

**Run every fastlane lane with `LC_ALL=en_US.UTF-8 LANG=en_US.UTF-8`.** Ruby takes its default external encoding from the shell at startup, so a lane launched under the default US-ASCII locale dies with `invalid byte sequence in US-ASCII` the moment any metadata field carries a non-ASCII character. Setting it inside the Fastfile is too late. This first bit on the 1.0.1 submission, whose release notes use `•` and `—`; 1.0 slipped through only because its notes were the pure-ASCII string "First release."

Tracked `app/fastlane/Fastfile`, `Appfile`, and `release_support.rb` are release authority. `ios:sync` copies them byte-for-byte into ignored `app/ios/App/fastlane/`, where `ship_upload` runs. That lane invokes the full Node release checker after sync and again against the exact `Hex Squad Tactics.app` archive before upload. The generated copies and provider state are verification surfaces, not source files.

**Standing policy (SUPERSEDED 2026-08-22): do NOT auto-ship to TestFlight. Build locally and accumulate.** Ian, after build 292: *"I think we should chill on the TestFlight and start doing local builds first, so we can kind of accumulate."* The old auto-ship rule (2026-07-26 through 2026-08-22, builds ~102–292) is retired. Now: verify locally (browser at `python3 -m http.server`, simulator, or headless test), commit, push — and **stop there**. `ship_upload` is an explicit per-instance ask; several changes ride one build instead of one build per change. Still **never auto-submit for App Store review** — that was always a separate ask and still is. When you do ship, state the build number plainly and use `release:set` so canonical `build-info.js` and every generated consumer stay aligned.

**Standing policy (confirmed 2026-07-31): the WEB BUILD ships with every TestFlight build.** Ian: "always update the web build with it." With auto-ship retired (see above), publish the matching current `lanes.html` only when an explicit TestFlight upload occurs, using the authoritative [`docs/architecture.md`](docs/architecture.md) mirror and `cascadeian` workflow. This is load-bearing beyond parity: **Mac Catalyst has no WebRTC in its WKWebView, so pressing MULTIPLAYER there hands the player to this web build** — a stale `lanes.html` means stale multiplayer for every Catalyst user.

Smoke test after any change: load the local URL, start a match, move units, fire, enter regroup. If networking changed, test host + a second joiner tab. For Capacitor-facing changes, `ios:sync` then launch in Xcode. Simulator installs verify *your* work only — Ian tests on TestFlight on real devices, so every "done" summary must state plainly what is on TestFlight vs. what is local-only.

## Another agent is probably editing this repo right now

Ian runs several coding agents against this repo at once (Claude Code sessions, Codex, historically ChatGPT). They share one working copy and one `.git`. **Assume a concurrent writer at all times.** Every rule below is here because it was violated and cost something real.

**Stage explicit paths. Never `git add -A`.**
```
git add app/www/index.html index.html cascade-lanes.html lanes.html progress.md
```
`-A` stages the whole worktree, not your changes. On 2026-07-30 it swept four lines of a concurrent session's in-progress work into a commit messaged "log the buff/debuff pass learnings" (which contained no learnings at all — `.learnings/` is gitignored, so a commit "to log learnings" is *always* empty of them). Those lines shipped in TestFlight builds 135 and 136 under the wrong message. Before every commit, read `git status --porcelain` and `git diff --stat` and confirm each file is one you actually touched. If you must include someone else's changes, **say so in the commit subject** — the parallel session did exactly that in `052313c` ("+ concurrent regroup-tip work") and it made the history readable.

**An Edit tool "file has been modified on disk since you last read it" warning is a hard stop.** Run `git diff` and find out who else is writing before continuing. Ignoring it once is how the above happened.

**Never build a scripted edit from a character-range slice of `app/www/index.html`.** On 2026-07-31 a `s[s.index(A):s.index(B)]` replacement spanned from the `<style>` block into the `<script>` and **deleted 3086 lines — the entire game.** `new Function()` still reported "parses OK", because what remained was valid JavaScript. Use exact anchored strings with `assert old in s`, one edit at a time, and prefer the Edit tool. **After ANY scripted edit, assert the line count and run a feature census** — "it parses" proves nothing about whether half the file is gone:
```
wc -l app/www/index.html          # roughly 6,000-7,000; never ~900
for k in updateSim draw TIP_ART aimJitter 'const TIPS='; do echo "$k $(grep -c "$k" app/www/index.html)"; done
```
Syncing the trio early and often doubles as a backup — `index.html` is the only reason that incident was recoverable.

**Report repo/build state from the authority, never from local state.** Remote-tracking refs move under you when another session fetches or pushes, and a `git fetch` piped through `head` can SIGPIPE and leave a ref half-updated, so a stale read looks authoritative. This produced a false "the web build is 124 commits behind" alarm on 2026-07-30 that sent Ian chasing a deploy that was already current — and against `cascadelanes`, which serves nothing (see the deploy note above). Before telling Ian anything is out of sync:
```
gh api repos/IanKainoa42/hex-squad-lanes/commits/main --jq .sha     # origin truth
curl -s https://iankainoa42.github.io/cascadeian/lanes/ | md5 -q    # live web truth
gh api repos/IanKainoa42/<repo>/pages --jq .html_url                # is this repo even a Pages site?
```

**Verify what SHIPPED, not what you committed.** With a second writer, "I committed X" does not imply "build N contains X" — the archive is built from the WORKING TREE, not `HEAD`. After every `ship_upload`:
```
ARCH=$(ls -dt ~/Library/Developer/Xcode/Archives/*/*.xcarchive | head -1)
md5 -q "$ARCH/Products/Applications/Hex Squad Tactics.app/public/index.html"
git show HEAD:app/www/index.html | md5 -q
```
Equal means the build is exactly that commit. Also check `fastlane ios asc_build_status` for the real max build number before bumping — another session may have shipped while you worked.

**Before claiming your own work is still live, check it is WIRED, not just present.** `grep -c` finding a function proves nothing if a merge dropped its call site. Grep the call, not the definition (e.g. `braceReloadMul(s)` inside the `s.cooldown=` composition, not `function braceReloadMul`).

## Architecture (app/www/index.html)

**Everything is global module scope inside one `<script>`.** Read top-to-bottom: constants/tables → hex math → sim → input → rendering → multiplayer.

- **Balance & config tables live at the top (~lines 420-500)** and are the intended edit surface for tuning. Keep gameplay tables next to the logic that reads them:
  - `FORMATS` (team layouts incl. `zomboids`), `WEAP` (range/cone/accuracy/reload per weapon: sniper/rifle/shotgun/shield/burst/mortar/zomboid), `HIT_TABLE` (per-distance hit % per weapon), `UNIT_HP`, `WATCH_SECTORS`, `SQUAD_PRESETS`, `weaponDamage()`. Combat feel is decided here, not in the loop.
  - `RELEASE_HIDE_MP` — currently **`false`, and that is intentional: multiplayer ships in v1.** The flag still exists and still hides every MP entry point when true; earlier notes calling MP "deferred to 1.1" or "solo-only v1" are stale. `WEB_PLAY_URL` points the app at the browser build.
  - `DEV_IAP_STUB`, `PRO`, `PRO_GATES` — monetization: free vs. Pro-gated formats/squads/objectives/modes/boards, gated through `isPro()`/`proLocked()`. **`DEV_IAP_STUB` must be `false` before any App Store submission** or Pro is free. It is currently `false`; if you flip it true for local testing, flip it back.
  - `TUNE`/`TUNE_DEFAULTS` — the live FEEL DIALS panel. **Ian tunes feel himself via these sliders — build a dial, never ship a guessed number.** Dial values he sets persist to device `localStorage` (`hsl_tune`, plus `hsl_bodypat`/`hsl_shardpat`/`hsl_exp`/`hsl_muted`); harvest his live values before baking new defaults rather than overwriting with your own.
  - `EXP_DEFAULTS`/`EXP_BAKED`/`EXP` — the experiments panel. Flags listed in `EXP_BAKED` are graduated (forced on regardless of saved state); triangle-being silhouettes, class shapes, wedge cover, shield wall, and free aim are now core gameplay, not experimental — `EXP_META` is what's still toggleable, currently **`glRender`, `shapeSheet`, `slingshotAim`, `perfHud` — those four and nothing else** (the old list here named `shardArmor`, `liveArmor`, `hingeArmor` and `lineFire`, but the first three have been baked since 2026-08-08 and the last has no row at all). **`classMove` joined `EXP_BAKED` 2026-08-28** and left the panel with it: baking is what let `classMoveOn` drop its `!mp.active` term, because the gate existed only to stop a *per-device* flag disagreeing between host and guest, and a flag every device forces true cannot disagree. A baked flag must never keep an `EXP_META` row — a switch that cannot switch is a switch that lies. **The SHARD SHEET was removed outright 2026-08-05**, along with `shardFire` and every function only it fed (`SHARDPAT`, `SHARD_ART`, `shardPatternPieces`, `shardGraze`, …) — the shape sheet is the live editor; there is no shard sheet. `shardOnly` survives in `EXP_DEFAULTS` with a one-time migration but has **no readers** — dead, and a candidate for the next cleanup.
- **Hex grid:** axial coords. `genCoords`/`buildAdj` build `coordsG`, `adj`, `centers[]` (pixel centers), `cells[]` (per-hex state incl. `wall`). `DIRS` is the 6-neighbor table. Distance/angle helpers (`hexDistance`, `dirBetween`, `coverageInfo`, `visibleFraction`) drive all LOS/cone math.
- **Being/shard combat:** each unit is rendered and hit-tested as a set of 24 shard pieces of its own hex (`BEING_SHAPE`, `beingShape()`, `drawTriBeing()`). Inner shards = body/core, outer shards = armor plates; a hit shatters plates before it can wound the core (core-kill model). `bodyMaskMap()`/`bodyFire()` read per-class silhouette + muzzle-port overrides, with device-saved edits (`BODYPAT`) taking priority over shipped art (`BODY_ART`) over the procedural default.
- **Game state:** `units[]`, `S` (match/session), and `rt` (real-time runtime: `phase`, `phaseMs`, `running`, `wave`, `ready`). `settings` holds the chosen format/squad/objective/tempo/mode/board.
- **Objectives** (`settings.objective`): `tdm` (default), `ctf` (`flag` state, `checkFlag()`), `raid` (`raidOn()`), `zomboids` (`zomboidsOn()`, endless waves vs. a horde team, arena never shrinks), `redrover` (round-based offense-vs-clustered-defense; `rr` state, `rrCornerSlots()`, `rrAssignTargets()`, `rrNextRound()`). Objective carriers/runners are force-marched (`mustMarch`) as the deliberate slow-down handicap.
- **Objective-state gotcha:** any new objective state anchored to `homes[]` or board geometry must be re-glued inside the `hexFalls` ring-cascade slide block, or it strands on a dead hex. Verify a new mode with a full AI-vs-AI deterministic `updateSim` run to completion — short spot checks miss carrier/counter stalls. (See `.learnings/LEARNINGS.md`.)
- **Phases** (`rt.phase`): `setup` → `combat` (sim runs) → `regroup` (ring cascades, plan next wave) → back to `combat`; plus `turns` for turn-based mode (separate `tb` state object, `tbOn()`). `updateSim(dt)` is the driver, called each animation frame; `draw()` renders.
- **Turn-based mode** is a distinct code path keyed off `rt.phase==='turns'` with its own `tb*` functions (`tbStart`, `tbBudget`/`tbBudgetLeft` — a shared team action-pool per turn, not a per-unit activation cap, `tbOrderMove`, `tbOrderShoot`). Real-time and turn-based share tables and geometry but diverge in flow — check `tbOn()` when editing combat.
- **`renderGameToText()`** serializes full match state (units, phase, tb, flag, scoreboard, active shots) to JSON — a text-mode view of the board, useful for understanding what state exists without reading rendering code.

## Multiplayer — the one hard invariant

PeerJS, **host-authoritative real-time sync**. **Both `new Peer(...)` calls must pass `PEER_OPTS` (`{host:'0.peerjs.com',port:443,secure:true,path:'/'}`)** — inside the native Capacitor build the page scheme isn't `https:`, so PeerJS falls back to `ws://`, which iOS/macOS App Transport Security blocks and hosting fails with "couldn't reach the room server." Forcing secure WSS fixes it. **Only the host ever runs `updateSim()`** (`if(mp.active&&!mp.isHost)return;` guards it) — one writer of shared state, so no reentrancy guard. Non-host peers never mutate `units[]` directly: they call `mpSendInput(...)` and the host applies it; they only render what the host broadcasts. Every order function (`orderMove`, `orderFocus`, `orderPush`, `tbOrderMove`, etc.) branches on `mp.active&&!mp.isHost` to send-vs-apply. **Preserve this split** — any new command that mutates game state must route peer input through the host, never apply locally on a joiner.

Multiplayer is live in the shipping App Store build (`RELEASE_HIDE_MP=false`), so this invariant is load-bearing everywhere.

**Chat is preset-only, on purpose.** Free-text chat was cut for App Review UGC risk (Guideline 1.2). `QUICK_CHAT` is a fixed whitelist rendered as tap buttons; both `sendQuickChat` and `chatReceive` validate against it. **Keep the receive-side check** — it is what stops a tampered client from broadcasting arbitrary text to other real players. Do not reintroduce free text.

## Rendering & performance

`draw()` runs every frame over the whole board, so this file has a recurring set of perf traps. Profile `draw()` and `updateSim()` **separately** (`EXP.perfHud` paints live SIM/DRAW/fps on the board) — the two fail in different ways, and low fps with both cheap means the cost is *between* frames.

- **Every rendered lifetime or interpolation timestamp reads `gnow()`, never `performance.now()`.** `gnow()` returns `GT`, the virtual game clock advanced once per frame in `loop()` by `dt*speedMul()` — it is what makes `TUNE.gameSpeed` slow the *animation* and not just the sim. `performance.now()` is for BUDGETS only: cache/memo freshness, MP liveness and timeouts, perf measurement, localStorage throttles, HUD focus timers, and input affordances (radial-ring bloom, press flashes). The trap is that mixing them fails **silently** — a new `fx.push({t:performance.now()})` looks completely ordinary at the call site and simply will not slow down. Ask: does this timestamp feed something the player watches move (`gnow()`), or "have I waited long enough" (`performance.now()`)? Game-paced `setTimeout` delays go through `gTimeout`.
- Never `shadowBlur` inside per-shot or per-unit loops; batch same-alpha geometry into `Path2D`.
- Any per-frame call into sim math (`coverageHexes`, `sightWedges`, `visibleFraction`) must be memoized.
- **Never key a cache on a continuously-eased value** (`faceAngle`) without a rate limiter. Split HARD state (hex, walls, ring — recompute now) from SOFT state (facing, angle bucket — recompute at most once per `LANE_SOFT_MS`). A rotating aim otherwise invalidates every memo every frame; every auto-tracking unit eases its facing, so this is not just a player-input path.
- Prefer per-key `Map` memos over a single shared slot — a one-slot memo thrashes the moment two callers interleave.
- `loop()` must register exactly one `requestAnimationFrame` per frame. A double registration shipped once and compounded into thousands of dispatches per display frame, degrading sessions over minutes and invisible to fresh-page benchmarks.

## Visual language

Ian's standing direction is a quiet, glanceable board — "more about the game, less battlefield noise." Prefer sparse **outline** motifs over filled + glowing shapes, and express intensity by tier (a 3-way overlap should read one clear step above a 2-way) rather than by adding more light. For persistent ground FX, animate intensity across the element's lifetime (pop → hold → fade); never fast per-frame oscillation, which reads as strobing. No emoji as UI symbols — use a real icon or the word.

## Conventions

- Plain HTML/CSS/JS, `const`/`let`, camelCase functions/state, UPPERCASE shared constants (`HIT_TABLE`, `WEAP`, `DIRS`). 2-space indent for new multi-line blocks. No formatter — keep diffs small and readable.
- Commits: `<Area>: <specific change>` imperative, e.g. `App: fix TB shoot-after-move`. `App:` for `app/www` (+ synced `index.html`/`cascade-lanes.html`) work, `Lanes:` for the standalone `lanes.html` web snapshot.
- **Much of `app/www/index.html` is densely packed onto very long physical lines. A mid-line `//` silently comments out the rest of that line** — this is what once broke all unit rendering (the "invisible shards" bug). Use `/* */` when annotating inside a packed line.
- Inline `//` and `/* */` comments in this file carry real balance/design rationale (often attributed "Ian: ...") — read them before changing a number or flag; they usually explain *why* a value is what it is, not just what it does.
