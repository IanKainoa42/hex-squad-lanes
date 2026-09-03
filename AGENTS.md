# Repository Guidelines

## Project Structure & Module Organization

This repository is a static web game packaged for iOS with Capacitor. There is no framework, bundler, or build step.

- Current repository topology, mirrors, generated iOS reconstruction, test entry points, deployment, and shipping boundaries are authoritative in [`docs/architecture.md`](docs/architecture.md). `app/www/index.html` remains the canonical Capacitor source; preserve the documented mirror and web-deployment workflow.
- Weapon/trooper balance tuning lives in-app: `renderStatSheet()` in `app/www/index.html`, appended to the Experiments panel, gated behind `DEV_TOOLS` (must stay `false` to ship). It edits `WEAP`/`UNIT_HP`/`AIM_PRECISION` live via `STATPAT`/`localStorage` (`hsl_statpat`), the same device-override pattern as the shape sheet's `BODYPAT`. The old standalone `tools/balance-editor.html` / `tools/stat-editor.html` (redundant with each other, both stale) were retired in favor of this.
- `progress.md` tracks development notes and should stay concise and factual. Its tail is the most current record of product and flag decisions — check it before changing one.
- `.learnings/LEARNINGS.md` and `.learnings/ERRORS.md` hold hard-won corrections and gotchas. Read before a perf, objective-mode, or deploy task; append when something new bites.

## Build, Test, and Development Commands

Run commands from the repository root unless noted.

- `cd app && npm install` installs Capacitor dependencies.
- `python3 -m http.server 8080` serves the repo for browser testing; open `http://localhost:8080/app/www/index.html`.
- `cd app && npm run ios:sync` syncs `app/www` and config into the generated iOS project.
- `cd app && npm run ios:open` opens the generated iOS project in Xcode.
- `cd app && npm run ios:assets` regenerates iOS icon and splash assets from `app/assets`.

There is no bundler or linter, but package-managed verification is authoritative under `app/package.json`: `npm run test:unit`, `npm run test:smoke`, `npm run test:full`, `npm run artifacts:check`, `npm run release:check`, and the composed `npm run check`. Focused Playwright browser regressions live in `tools/test-*.js`; use the current commands and verification tiers in [`docs/architecture.md`](docs/architecture.md), plus the manual browser and simulator smoke testing required below.

The generated iOS project is **SPM, not CocoaPods** — there is no `.xcworkspace`. Build from `app/ios/App` with `xcodebuild -project App.xcodeproj -scheme 'Hex Squad Tactics' ...`. The tracked post-sync configurator keeps the generated target, scheme, and `.app` product on that name while preserving the installed display name `Hex Squad`. Piping through `tail` masks the exit code; check `PIPESTATUS[0]`.

**Do NOT auto-ship to TestFlight (Ian, 2026-08-22, superseding the 2026-07-26 auto-ship rule): build locally and accumulate.** Verify, commit, push, and stop — `ship_upload` is an explicit per-instance ask now, and several changes ride one build. Never auto-submit for App Store review either; that was always separate.

The canonical build number lives in tracked `app/www/build-info.js`; `BUILD_ID` reads it at runtime. Since 2026-08-31 the shipped native number is stamped at build time instead — `ci_post_clone.sh` writes `public/build-info.js` from `CI_BUILD_NUMBER`, because Xcode Cloud numbers each build from its own run counter, starts a run on every push, and cancels the run in flight when a new push lands, so no tracked constant can keep up. Web publishes stamp their own via `HSL_WEB_BUILD`. The tracked value remains the local/dev fallback and the web build's starting point, so keep it roughly current. After checking the real App Store Connect maximum, update it only through `cd app && npm run release:set -- <new-build>`. The setter regenerates tracked mirrors and, when generated iOS exists, reconstructs both pbxproj values and `Info.plist` from that canonical number with rollback on failure.

### App Store Version Train & Submission Protocol

Once an App Store version is approved and ready for sale, its version train is permanently closed by Apple. Any subsequent binary upload or App Store submission requires a higher `CFBundleShortVersionString` (`MARKETING_VERSION`), even if fixing a minor release bug or submitting fresh metadata. Attempting to deliver against an approved version fails with `ITMS-90186` (closed train) and `ITMS-90062` (short version string must be higher).

When bumping marketing version:
1. Update `MARKETING_VERSION` in `app/ios/App/App.xcodeproj/project.pbxproj` (both Debug and Release configurations).
2. Sync `version` in `app/package.json` and `app/package-lock.json`.
3. Update `store/listing.md` What's New notes and version heading.
4. Run `npm run ios:sync` to ensure generated iOS configs and project mirrors stay in sync.
5. Do NOT confuse `MARKETING_VERSION` (app release version e.g. 1.0.2) with `CURRENT_PROJECT_VERSION` (`BUILD_ID` / build number e.g. 354), which is updated strictly via `npm run release:set -- <new-build>`.

Tracked `app/fastlane/{Fastfile,Appfile,release_support.rb}` are the release source of truth. `ios:sync` installs byte-identical generated copies under ignored `app/ios/App/fastlane/`; TestFlight ships run there through `ship_upload`. The lane runs the full release payload checker after sync and against the exact `Hex Squad Tactics.app` archive before upload. Check generated files and provider state, but do not hand-edit the ignored copies as authority.

## Key Flags and Tuning Surface

Balance and config tables live near the top of `app/www/index.html` and are the intended edit surface for tuning: `FORMATS`, `WEAP`, `HIT_TABLE`, `UNIT_HP`, `WATCH_SECTORS`, `SQUAD_PRESETS`, `weaponDamage()`.

- `RELEASE_HIDE_MP` is currently **`false`, intentionally: multiplayer ships in v1.** The flag still hides every MP entry point when true, but notes calling MP "deferred to 1.1" or "solo-only v1" are stale.
- `DEV_IAP_STUB`, `PRO`, `PRO_GATES` control monetization via `isPro()`/`proLocked()`. `DEV_IAP_STUB` **must be `false` before any App Store submission** or Pro is free. It is currently `false`; if you flip it true for local testing, flip it back.
- `TUNE`/`TUNE_DEFAULTS` back the live FEEL DIALS panel. Ian tunes feel himself via these sliders — build a dial, never ship a guessed number. His values persist to device `localStorage` (`hsl_tune`, `hsl_bodypat`, `hsl_exp`, `hsl_muted` — `hsl_shardpat` is gone; the shard sheet was removed 2026-08-05 and the key is evicted on load); harvest his live values before baking new defaults rather than overwriting with your own.
- `EXP_DEFAULTS`/`EXP_BAKED`/`EXP` drive the experiments panel; flags in `EXP_BAKED` are graduated and forced on.

When changing a feature flag or gameplay constant, decide deliberately whether it belongs in the App Store trio, the web build, or both.

## Multiplayer Invariant

PeerJS, host-authoritative real-time sync. Both `new Peer(...)` calls must pass `PEER_OPTS` — inside the native Capacitor build the page scheme isn't `https:`, so PeerJS falls back to `ws://`, which App Transport Security blocks and hosting fails. Only the host runs `updateSim()`. Non-host peers never mutate `units[]` directly: they call `mpSendInput(...)` and the host applies it. Any new command that mutates game state must route peer input through the host, never apply locally on a joiner.

Chat is preset-only, on purpose. Free-text chat was cut for App Review UGC risk (Guideline 1.2). `QUICK_CHAT` is a fixed whitelist rendered as tap buttons, validated in both `sendQuickChat` and `chatReceive`. Keep the receive-side check — it stops a tampered client from broadcasting arbitrary text to real players. Do not reintroduce free text.

## Coding Style & Naming Conventions

Use plain HTML, CSS, and JavaScript consistent with `app/www/index.html`. Prefer `const`/`let`, camelCase functions and state fields, and uppercase names for shared constants such as `HIT_TABLE`. Keep gameplay tables near related logic so balancing changes are easy to review. Use 2-space indentation for new multi-line HTML, CSS, and JavaScript blocks. No formatter or linter is currently configured, so keep diffs small and readable.

Much of `app/www/index.html` is densely packed onto very long physical lines. **A mid-line `//` silently comments out the rest of that line** — this once broke all unit rendering (the "invisible shards" bug). Use `/* */` when annotating inside a packed line.

Existing inline comments often carry real balance and design rationale (frequently attributed "Ian: ..."). Read them before changing a number or flag; they usually explain why a value is what it is, not just what it does.

## Rendering & Performance

`draw()` runs every frame over the whole board, so this file has a recurring set of perf traps. Profile `draw()` and `updateSim()` separately (`EXP.perfHud` paints live SIM/DRAW/fps on the board) — they fail in different ways, and low fps with both cheap means the cost is *between* frames.

- **Every rendered lifetime or interpolation timestamp reads `gnow()`, never `performance.now()`.** `gnow()` returns `GT`, the virtual game clock advanced once per frame in `loop()` by `dt*speedMul()` — it is what makes `TUNE.gameSpeed` slow the *animation* and not just the sim. `performance.now()` is for BUDGETS only: cache/memo freshness, MP liveness and timeouts, perf measurement, localStorage throttles, HUD focus timers, and input affordances (radial-ring bloom, press flashes). The trap is that mixing them fails **silently** — a new `fx.push({t:performance.now()})` looks completely ordinary at the call site and simply will not slow down. Ask: does this timestamp feed something the player watches move (`gnow()`), or "have I waited long enough" (`performance.now()`)? Game-paced `setTimeout` delays go through `gTimeout`.
- Never `shadowBlur` inside per-shot or per-unit loops; batch same-alpha geometry into `Path2D`.
- Memoize any per-frame call into sim math (`coverageHexes`, `sightWedges`, `visibleFraction`).
- Never key a cache on a continuously-eased value (`faceAngle`) without a rate limiter. Split HARD state (hex, walls, ring — recompute now) from SOFT state (facing, angle bucket — recompute at most once per `LANE_SOFT_MS`). Every auto-tracking unit eases its facing, so this is not just a player-input path.
- Prefer per-key `Map` memos over a single shared slot; a one-slot memo thrashes when two callers interleave.
- `loop()` must register exactly one `requestAnimationFrame` per frame. A double registration shipped once and compounded into thousands of dispatches per display frame, degrading sessions over minutes while fresh-page benchmarks looked clean.

## Visual Language

The standing direction is a quiet, glanceable board — more game, less battlefield noise. Prefer sparse outline motifs over filled and glowing shapes, and express intensity by tier (a 3-way overlap should read one clear step above a 2-way) rather than by adding more light. For persistent ground FX, animate intensity across the element's lifetime (pop → hold → fade), never with fast per-frame oscillation, which reads as strobing. No emoji as UI symbols — use a real icon or the word.

## Testing Guidelines

Manually smoke test gameplay after changes: load the local browser URL, start a match, move units, fire, enter regroup, and verify multiplayer controls if networking code changed. For Capacitor-facing changes, run `npm run ios:sync`, open Xcode, and launch on a simulator or device.

Simulator installs verify *your* work only — Ian tests on TestFlight on real devices, so every "done" summary must state plainly what is on TestFlight versus what is local-only. Do not conflate "build succeeded" with "feature works."

New objective modes need a full AI-vs-AI deterministic `updateSim` run to completion; short spot checks miss carrier and counter stalls. Any objective state anchored to `homes[]` or board geometry must be re-glued inside the `hexFalls` ring-cascade slide block, or it strands on a dead hex.

Add focused manual notes to `progress.md` only when they explain a meaningful behavior change.

## Commit & Pull Request Guidelines

Recent commits use short, imperative messages with a scoped prefix, for example `App: fix TB shoot-after-move`. Follow that style: `<Area>: <specific change>`. `App:` covers `app/www` work plus the synced root `index.html`/`cascade-lanes.html`; `Lanes:` covers the standalone `lanes.html` web snapshot.

Pull requests should include a brief behavior summary, manual test notes, linked issue if applicable, and screenshots or screen recordings for visible UI/gameplay changes.

## Another agent is probably editing this repo right now

Several coding agents run against this repo at once, sharing one working copy and one `.git`. **Assume a concurrent writer.** Each rule below exists because it was violated and cost something. (Mirrored from `CLAUDE.md` — keep the two in sync.)

- **Stage explicit paths; never `git add -A`.** It stages the whole worktree, not your changes. On 2026-07-30 it swept a concurrent session's in-progress work into an unrelated commit, and that shipped in TestFlight builds 135 and 136 under the wrong message. Read `git status --porcelain` and `git diff --stat` before every commit and confirm each file is yours. If you must include another agent's changes, say so in the commit subject.
- **`.learnings/` is gitignored.** A commit "to log learnings" is always empty of them — write the file, skip the commit.
- **A "file has been modified on disk since you last read it" warning is a hard stop.** Run `git diff` and find the other writer before continuing.
- **Never build a scripted edit from a character-range slice of `app/www/index.html`.** A `s[s.index(A):s.index(B)]` replace once spanned `<style>` into `<script>` and deleted 3086 lines — the whole game — while the syntax check still said "parses OK". Use exact anchored strings with `assert old in s`, prefer the editor tool, and after any scripted edit assert `wc -l` is roughly 6,000-7,000 lines (never ~900) plus a `grep -c` census of known symbols (`updateSim`, `draw`, `TIP_ART`, `aimJitter`). Parsing proves nothing about whether half the file is gone.
- **Report repo/build state from the authority, not local refs.** Remote-tracking refs move under you, and `git fetch | head` can SIGPIPE into a half-updated ref. Use `gh api repos/OWNER/REPO/commits/main --jq .sha`, `curl` the live URL and md5 it, and `gh api repos/OWNER/REPO/pages` to check a repo even serves Pages. A false "web build is 124 commits behind" alarm came from trusting a local ref for a repo that hosts nothing.
- **Verify what shipped, not what you committed.** The archive is built from the working tree, not `HEAD`. Compare the archived `Hex Squad Tactics.app/public/index.html` md5 (the bundle is named after the target, NOT `App.app`) against `git show HEAD:app/www/index.html | md5 -q`, and check `fastlane ios asc_build_status` for the real max build number before bumping.
- **Check your work is wired, not merely present.** Grep the call site (`braceReloadMul(s)` in the `s.cooldown=` composition), not the definition.
