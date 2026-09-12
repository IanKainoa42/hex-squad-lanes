Original prompt: Build cascade-lanes.html as a facing / line-of-sight reaction-fire combat mode.

Progress:
- Started lanes variant as a standalone HTML file so the existing Squad puck game remains intact.
- Added `cascade-lanes.html` with facing, LOS lane rendering, movement/pivot input, live reaction fire, CTF/wipe wins, AI seats, and optional shockwave explosions.
- Fixed first browser-test bug: movement called `render()` from the old game name; lanes uses `draw()`.
- Fixed remaining old-name calls in reaction-fire and capture rendering.
- Added selection recovery after a moving unit is captured by reaction fire.
- Tightened the lanes UI styling after visual review: flatter page background, 8px panel/tool radii, and zero letter spacing.
- Verified with the develop-web-game Playwright client, full-page desktop/mobile screenshots, syntax parsing, pivot/move/reaction/AI/explosions smoke tests, and console-error checks.
- Updated lanes iteration: seven-trooper squads in a 2-3-2 formation, free facing/pivoting, short weak shield lanes, and stronger centerline lane visualization.
- Verified the iteration with syntax parsing, browser state checks, the web-game Playwright client, mobile/desktop screenshots, drag-to-face input, movement AP cost, and AI handoff.
- Refined Lanes into a same-game branch: shared Cascade Squad shell, branch selector on both pages, matching setup/rule-summary layout, advanced drawer hierarchy, and bidirectional Squad/Lanes navigation.
- Verified branch navigation, desktop/mobile screenshots, web-game client state, syntax parsing, and post-layout drag-to-face plus movement smoke.
- Reframed Lanes as a real-time command-sim branch: Run/Pause tempo, route orders, focus-hex sightlines, fog-of-war visibility, automated self-defense fire, AI movement planning, and fight/flight evasion.
- Cleaned out the copied turn/AP movement and reaction-fire hooks so the command loop is the single active combat model.
- Verified the command-sim pass with syntax parsing, direct Playwright state tests, route/focus/run input smoke tests, the develop-web-game Playwright client, desktop/mobile screenshots, and console-error checks.
- Updated command-sim rules to default to team deathmatch, with CTF preserved as an Advanced objective option.
- Replaced six-direction single-lane aiming with 12 aim positions and 60-degree cone coverage; LOS still blocks on walls and bodies.
- Added per-unit movement cooldown after each hex step, visible in status/state plus a cooldown ring on the unit.
- Hid HOME markers during TDM so the board no longer suggests a flag-return objective.
- Verified TDM/cone/cooldown with syntax parsing, direct Playwright state checks, CTF toggle smoke, desktop/mobile screenshots, and the develop-web-game Playwright client after the final visual tweak.
- Slowed the battle pace: default movement is now a two-second march, fire cooldown is longer, queued movement waits before the first step, and AI issues shorter supported moves instead of long rush paths.
- Fixed paused simulation ticking: `advanceTime`/the update loop no longer reduce cooldowns or move units while the sim is paused.
- Added battlefield fullscreen via the Fullscreen field button and `F`, targeting the hex battlefield panel rather than the whole page.
- Added cohesion/cover/exposure tactics: nearby allies, allied overwatch, and adjacent cover reduce capture chance; isolation and open ground increase risk. Human squads also render faint cohesion links.
- Verified with syntax parsing, paused-freeze timing checks, two-second movement pacing checks, fullscreen button/key checks, desktop/mobile screenshots, and the develop-web-game Playwright client.
- Fixed battlefield jitter from status updates: the status area now has a fixed height, and AI route-planning messages no longer replace the player-facing event line.
- Verified the jitter fix with browser layout measurements showing the stage top stayed fixed while the sim ran, plus a develop-web-game Playwright client pass and screenshot review.
- Added a Vision control with Fog as the default and Open vision for local multiplayer, including state/test hooks that report visible hexes versus total hexes.
- Replaced one-hit captures with role-based HP attrition: rifles/shields chip for 1, snipers and close shotguns hit harder, and units are removed at 0 HP. HP bars now render under every visible trooper.
- Clarified focus-lock behavior in help/status/state: player-set focus stays tagged as user focus, and the cone swivels during movement because the unit keeps watching the chosen hex.
- Verified the visibility, HP, and focus-lock pass with syntax parsing, direct Playwright assertions, desktop fog/open screenshots, mobile Open screenshot review, canvas nonblank checks, console-error checks, and the develop-web-game Playwright client.
- Added combat readability pass: a persistent field key explains tracer/red/cyan/dark states, help/status copy clarifies that red means enemy fire and dark means fog, and bullet tracers now show shooter-to-target paths with source and impact flashes for about 2.3 seconds.
- Verified the tracer/color-meaning pass with syntax parsing, forced-shot Playwright assertions, desktop/mobile tracer screenshots, console-error checks, and the standard develop-web-game client after installing its local Playwright dependency/browser.
- Added weapon-specific cone profiles: Sniper 8 range / 34°, Rifle 5 / 58°, Shotgun 4 / 96°, Shield 3 / 104°. Status and `render_game_to_text()` now expose the selected unit's range/cone and all weapon profiles.
- Improved trooper readability with distinct silhouettes plus role marks: SN, RF, SG, SH. Tracers now animate as a moving laser segment with a short wake instead of a full static line.
- Verified the cone/profile/role-mark pass with syntax parsing, direct Playwright assertions, selected-sniper and laser mid-flight desktop/mobile screenshots, no console errors, and the standard develop-web-game client smoke pass.
- Rebuilt the whole shell around the CascadeLanes nav design handoff (approach 1c "Dock"): Home screen (gradient wordmark, glowing hexagon PLAY, bottom nav) → 3-step bottom-sheet setup wizard over the live board preview → full-bleed edge-to-edge battle with glass HUD pods (phase+clock, scoreboard+menu, collapsible field key, fading event-feed overlay) → hexagon VICTORY/DEFEAT results scorecard with kills/lost/time tiles and Rematch/Home.
- Killed the move-vs-aim input conflict: each trooper now has an explicit MOVE/LOOK mode toggle in a bottom roster dock (one chip per trooper with HP bar, expanded chip carries the mode buttons + live stat line, ⟩⟩ button cycles the squad). MOVE = tap green to march / drag to sprint / tap adjacent wall to push; LOOK = tap-drag to aim only; selecting a trooper always resets to MOVE. Mouse pointers keep the old click-anywhere-to-aim as a Catalyst/desktop failsafe.
- Charged-hex neon pass from the handoff tokens: green move hexes glow (12px), danger reds glow, the commanded trooper sits on a charged accent hex, hairlines tinted cyan, honeycomb texture behind the letterbox; greens dim to 35% in LOOK mode so the "tap me" glow never lies.
- Multiplayer folded into the shell: MULTIPLAYER sheet from home or the battle menu, hosting/joining drops you straight onto the battlefield, a chat button appears in the HUD while in a room, kills/combat-time sync in snapshots, and a host rematch now clears the joiner's results screen instead of trapping them behind it (Squad v2.14.1 bug, fixed here preemptively).
- Verified with node syntax parse and a scripted browser regression: wizard flow (PLAY→3 steps→DEPLOY→START), march tap, hand-traced sprint, dead-tap isolation in MOVE, LOOK aim, dock cycle + mode reset, pod pause/resume, menu, home resume chip, regroup Ready → wave 2, forced-wipe results, plus a real two-tab PeerJS host/join/wipe/rematch pass and desktop screenshots.
- App: ported to app/www/index.html with the iOS deltas (meta, touch tuning, bundled peerjs, hidden branch link), cap sync, build 11 → TestFlight.
- Reverted the MOVE/LOOK mode toggle: the trooper input is back to the original tap/drag inference (tap unit = select, tap glowing hex = march, drag across glowing hexes = sprint, drag from a unit / tap open ground = aim). Kept the roster dock's selection chips + ⟩⟩ cycle (user liked those) and the charged-hex neon visuals; the selected chip now shows only its stat line. Removed inputMode/setInputMode/nudgeLook/modeMul and the .mbtn CSS. Verified in-browser: march/sprint/aim/cycle + mouse-click aim all correct, both files' scripts byte-identical. Build 12 → TestFlight.
- Line of sight now requires an unobstructed direct line (fixed see-through-walls): `visibleFraction` counted a target visible if ANY of its 7 sample rays cleared, so a wall directly between two units still leaked sight via an edge ray past the corner — enemies noticed/shot you through walls at up to 43%. Now the center-to-center line must be clear before any visibility; the 7-sample fraction only trims hit chance when cover grazes the target's body. Verified: through-wall leaks 608→0, center-clear sight (3000+ pairs) unchanged.
- Movement/input redesign (draw-to-move + tap-to-look + automatic sprint): DRAG from your trooper draws a freeform route to any spot — unlimited range (removed the MOVERANGE cap for player orders), auto-bending around walls/units. TAP = look (aim the cone, projected outward so a near tap still sets a clean facing) — a manual override of the automated scan; aiming is otherwise automatic (a marcher scans toward its destination, and troopers auto-swing onto enemies they notice). TAP a trooper = select; TAP an adjacent wall = push. One speed now (1.4s/hex; removed the Move-CD selector), and sprint is automatic: the first 2 hexes of every PLAYER move are a fast (0.7s/hex), silent, −45%-to-be-hit burst, then it settles into a firing march. AI moves never sprint, so the tuned advance/fight AI is unchanged. Dropped the green in-range hex ring (movement is unlimited). One gesture grammar for finger, Apple Pencil, and Mac Catalyst trackpad/mouse (all pointer events). Verified in-browser: 6-hex draws commit, burst→march speed/fire profile (hexes 1-2 sprint 700ms can't-fire, 3+ march 1400ms), tap-look projects with no move, tap-select, AI regression (still closes to contact, 1-7 kills/wave, never sprints). Both files' scripts identical.
- Fixed the AI turtling ("calmer AI" overcorrection): the old scoring glued units to their spawn cluster (formationScore 35-90 vs forward moves −32..+17) so squads never crossed the map — in AI-vs-AI they'd sit 10 hexes apart, 0 shots, 14/14 alive for a whole wave. Rewrote `aiPlanUnit` into two modes: ADVANCE out of contact (×10 distance pull, light cover, −25 not −70 for enemy-covered) so squads cross to engage; FIGHT in range (heavily reward hexes with a real firing lane, then PLANT & FIRE when you already have a shot instead of dancing). Verified in-browser: squads now close from 10→1 hex and 2-7 troopers fall per 55s wave, no bloodbath. Both files identical.
- Added an **Aiming: Auto / Manual** toggle (Battlefield setup step, default **Auto**) so the fully-automatic-look idea can be tried without committing to the bigger input redesign. AUTO = look is 100% automatic — a marching trooper scans toward its destination, and any trooper (moving or standing still) swings its cone onto an enemy the instant it notices one within ~3 hexes and opens fire (pre-existing tryNotice/autoTrack); a board tap sets no manual focus. The one manual-aim entry point (tap → orderLook in the pointerup handler) is gated off when Auto. MANUAL = the previous tap-to-aim override returns unchanged. Scope is deliberately tiny: settings default + one ADVANCED_GROUPS entry + WIZ Battlefield group + a one-line pointerup gate + a renderGameToText hook + rule-summary/help copy. No change to combat, LOS, AI, movement, or the sprint burst. Verified in-browser: default Auto; in Auto a board tap leaves focus/focusSource untouched ('auto', no event); in Manual the same tap re-aims ('user' + "focus-locks"); the toggle renders with Auto active in the wizard; drag-to-move still commits its order with the sprint burst. Both files' scripts byte-identical.
- Restored **tap-to-move** and slowed the march. The auto-look toggle had gated the board tap to a no-op, so with Auto on a tap did nothing — now, in **Auto** aiming, a tap on an open hex auto-routes the selected trooper there (`shortestSubPath`) and issues the move; drag still draws a specific hand-traced path, so the two coexist. **Manual** aiming keeps tap = look (move by dragging). Also dropped the single march speed from 1.4s/hex to **2.2s/hex** (`tempo` 1400 → 2200; the 2-hex opening burst is now ~1.1s/hex) — Ian said 1.4s "feels too much like a skill game," so this is a more deliberate tactical pace. Refreshed the aiming/movement/controls help copy. Verified in-browser: defaults auto + 2200; Auto tap 5 hexes out → a 6-hex order ending on the tapped hex with the 1100ms sprint burst; Manual tap → 'user' focus-lock, no move; drag still commits the exact traced path. Both files' scripts byte-identical.
- Built the **gaze system** — a trooper's eyes are always purposeful (three states, scoped to human-team troopers for v1). (1) **Moving:** a marcher looks straight down its heading out to its weapon's range instead of staring at the path's endpoint, so the cone sweeps as the route bends (`aheadHex`, wired into `setMoveOrder`/`stepUnit`). (2) **Holding:** a stationary trooper never stares at the ground — `computeSectors` ranks the 6 hex lanes by openness (clear-sightline depth) plus a bias toward the nearest enemy's bearing, keeps the meaningfully-threatening ones (≥55% of the best, floor 2), capped by weapon (`WATCH_SECTORS`: sniper 1, rifle/burst 2, shotgun/shield 3), and `restingScan` sweeps the cone across them on a ~1.2s dwell (one dominant threat → fixate; several → sweep). (3) **Target:** the existing notice→lock→fire is unchanged and overrides the scan. Manual tap-look (`focusSource==='user'`) still suppresses everything; the just-tuned movement AI is untouched (scan gated to human teams). Verified in-browser: weapon caps respected, no sector is ever the unit's own hex, a holding shotgun swept 2 distinct sectors, a marching sniper looked 8 hexes ahead (not the 3-hex endpoint), AI gets no scan, manual look suppresses the scan, and a live 12s sim ran error-free — AI advanced, and a forced contact locked on and fired with the scan yielding to the target. This is also the foundation for the planned turn-based mode's "set your eyes"/overwatch. Both files' scripts byte-identical.
- Tuned the **shotgun** to near-certain close range and made the **eye-mark a range indicator**. Shotgun hit chance was point-blank-only (per-pellet 100/68/40/12/8% at dist 1-5, pre-cover); shifted the falloff out one hex so it's now **100% within 2 hexes**, then 68/40/12% at 3/4/5 (effective ≥1-of-3-pellets: 100/100/97/78/32%). Sniper's close-quarters fumble and the other weapons are unchanged. The **eye-mark now seats at exactly weapon range** (`rangeHex`, board-clamped, wall-ignoring): a marcher and a holding/scanning trooper both point the eye the trooper's range-distance down the look direction, so the I-hex doubles as a "this is how far I can shoot" indicator (clamps shorter only at the board edge). The resting-scan still RANKS lanes by wall-aware openness, but seats the eye at full range down each chosen lane. Verified in-browser: shotgun curve [1,1,.68,.4,.12], rangeHex reaches exactly range from open ground and clamps to the board extent at the edge, scan sectors seat at range (sniper 8 / burst 7 / shotgun 5). Both files' scripts byte-identical.
- Built **TURN-BASED MODE slice 1** (discrete/XCOM-style "chess", per Ian's design session): a **Mode: Real-time / Turn-based** toggle in wizard step 2 (default Real-time — the realtime game is untouched). Turn-based: teams alternate; each trooper gets **one move + one action** per turn. Move = its own range (`WEAP.move`: sniper 2 / rifle+shield 3 / shotgun+burst 4) via tap-a-highlighted-hex or drag-a-path (clamped to allowance); shoulder-a-wall counts as the move. Action = **tap an enemy to shoot** (instant resolution — roll + damage applied immediately, display-only tracers with `resolved:true`; pellets intact; live hit-% rings drawn on shootable enemies) or **⊙ WATCH** (dock button) = overwatch: seals up to `WATCH_SECTORS` lanes (sniper 1 / rifle+burst 2 / shotgun+shield 3), defaults from the gaze ranker (`computeSectors`), tap the board to re-aim lanes (toggle/FIFO), tap the trooper to lock in. **Reaction fire** = splat-commander's `resolveMove` ported: every enemy-of-the-mover with overwatch checks each hex the mover enters (`coverInfo` per watched facing); first cover = an instant reaction shot at ×0.75 accuracy, one reaction per overwatch, a hit stops nothing but kills stop the move. **Threat overlay**: reachable hexes render green, red-tinted when inside an enemy's sealed lane (cached `tbOwCache`/`tbThreat`, rebuilt only on change); all sealed lanes draw as thin cone outlines (red = enemy) with ⊙ over watchers. **AI turn**: scores its allowance hexes (shot value + goal distance + cover − 55 for crossing YOUR sealed lanes — full-info v1), moves, then shoots (≥22% chance) or plants overwatch; turns chain on 400/500ms timers. **Win** by wipe or CTF (flag pickup/carry/capture verified in TB); no wave clock/shrink/pickups in turns. Full-information v1 (fog lifts in turns phase; fog/detection = slice 2). MP forces realtime (slice-1 scope). END button in the dock passes the turn; HUD shows "Round N / <team>". Verified in-browser end-to-end: wizard toggle, per-weapon reach, move+shoot+overwatch economy, reaction kill + ow consumption, re-aim with real dirs, drag/extendPath clamps, seat gating, AI turn cycle (moves/shoots/ows, seat returns, flags reset), AI-vs-AI runs autonomously with real combat, wipe→results, CTF capture win, turns-phase tick rotates facing only, and a full realtime regression (combat/fog/sprint-move/reach all intact). Both files' scripts byte-identical. NOTE: browser-verified via direct handler-level calls (tbPointerUp/extendPath with game-space coords) because the MCP tab's window was 0×0 (hidden-tab layout) — the shared pointer plumbing itself was already event-verified earlier this session; first real-device pass should confirm feel.
- **TB slice 2 — FOG & DETECTION**: turn-based is no longer full-information. In 'turns' phase `visibleHexSet` computes real team-cone fog for the **viewer group** (`tbViewerGroup`: the seat if human — hotseat fog flips with the seat — else the watching human; AI-vs-AI spectate lifts fog): your ally group's cones + VISION_RADIUS, shared (scout spots for the sniper), flag/homes/muzzle-flash reveals preserved. Un-spotted enemies aren't drawn (`tbMineView` gate). **Last-seen "?" ghosts**: `tbUpdateIntel()` (called at turn start + after every move/shot/overwatch/re-aim/wall-push) records per-ally-group `u.tbSeen[g]=hex` when visible; losing sight leaves a dashed ? ring at the last-known hex; **scouting the vacated hex disproves and clears the ghost**. **Shooting requires group vision** (`tbTargets`/`tbBestShotFrom` gated) — a scout's spot lets a teammate engage, but nobody shoots what nobody sees. **Hidden overwatch = ambush**: the red threat overlay + enemy cone outlines only render for watchers your group can currently see (`tbRebuildOw` gates `tbThreat` on seat-group vision; the draw loop gates on viewer vision), but reactions still fire from unseen watchers. **The AI plays by the same fog**: its goal comes from spotted enemies or its own stale ghosts; fully blind, it searches toward the center — verified: with my squad hidden it fired nothing and closed toward center (6,7,7→5,3,3 hex from center). Also verified in-browser: fog 31/169 in TB; unspotted enemy invisible w/ no premature ghost; spot-at-range records ghost; ghost persists when both enemy and its last hex leave sight; ghost cleared on scouting the empty hex; target gate closed→open via scout; hidden watcher ambush (reaction fired, ow consumed, overlay empty) → overlay appears once the watcher is scouted; renderGameToText exposes viewerGroup/visibleToViewer/ghostAt; realtime regression (fog 29/169, sim error-free, AI advances) and TB turn cycle (human→AI→round 2) both clean. Both files' scripts byte-identical.
- Fixed **X-ray proximity vision in turn-based** (Ian's device report: shotgun saw enemies through a wall): the fog's close radius (`addVisibleRadius`, VISION_RADIUS=2) ignores walls — inherited from realtime where it only affects fog rendering (combat needs LOS anyway), but in TB information IS the game. New `tbSightRadius` = LOS-gated peripheral vision (clear line within 2 hexes is seen even outside the cone; a wall blocks it); swapped into BOTH the render path (visibleHexSet turns branch) and the AI intel path (tbGroupVis) so it's symmetric. Realtime keeps its raw radius. Verified: exact repro (enemy dist 2, wall between, line blocked) leaked pre-fix in vis+intel, gone post-fix; wall itself still visible; clear-line peripheral intact; ghosts persist; realtime fog regression clean. Both files identical.
- Extended the no-X-ray rule to EVERY mode per Ian ("i should not be able to see anybody thru anything"): deleted the raw `addVisibleRadius` helper outright and replaced all its uses (realtime unit radius, selected-unit radius, home-marker radii in both modes) with the LOS-gated `sightRadius` (renamed from tbSightRadius, default except=-1). The single sight-ignoring reveal left in the game is the brief muzzle-flash ping on a fired shot — exactly the "ping in fog if a gun is shot" Ian wants. Verified in BOTH modes with the same rig: through-wall enemy at dist 2 hidden, wall itself visible, clear-line peripheral seen, re-wall re-hides, hidden shooter's muzzle hex pings while its tracer lives; realtime sim + turns tick error-free. Both files identical.
- **Phone-landscape "game-boy" layout + realtime ⊙ WATCH** (Ian's device feedback: landscape height is precious, dock should flank the board; and he wants the TB-style WATCH button in realtime to set a lane). (a) New `@media (orientation:landscape) and (max-height:520px)` block in BOTH style blocks: `#dock` becomes a right-side vertical column (width `144px + sar`, scrollable, chips stacked, ⟩⟩/END pinned to the column bottom via `margin-top:auto`), `.stage` frees its bottom padding and reserves the right, canvas resizes to `100vw - dock`, scoreboard/key button shift left of the dock, setup banner drops lower. iPad landscape (height >520) unaffected. (b) Realtime **⊙ WATCH** on the selected trooper card (mirrors the TB button): press → label flips to "⊙ TAP BOARD…" (`rtWatchPick`), the next board tap pins that trooper's line of sight via `orderLook` with `focusSource:'user'` — works even in Auto aiming (where a bare tap means move) — then disarms; tapping any trooper or dragging a move also disarms; switching troopers disarms; newGame resets. Verified with REAL dispatched PointerEvents (new harness trick: shim `cv.getBoundingClientRect` to a 1:1 rect to defeat the 0×0 hidden-window tab): button present/armed labels, armed tap pins (no move, user focus, disarmed), unarmed Auto tap still moves, tap-another-trooper cancels, TB dock unchanged (its own WATCH/⟩⟩/END). Landscape CSS is static-verified in both files; the visual layout needs a device eyeball (can't render orientation in a 0×0 window). Both files' scripts byte-identical.
- **Fixed the silent MP death after games end** (Ian: "every time a game ends, it loses connection but is unaware it has"). Root cause: liveness was purely event-driven (`close`/`error`), but an iOS phone-lock/app-switch (exactly what happens when hands leave the screen at game end) kills WebRTC with NO events — `conn.open` reads stale-true and every send is silently swallowed by the try/catch, so both sides sit "in a room" talking to a corpse. New self-healing layer: host snapshots double as its heartbeat + the joiner pings every 2s; both sides run a **wall-clock** liveness tick (never frame-dt — first cut used dt and the throttled-tab test exposed reap-churn: pings fell 25s behind while staleness compared wall time); joiner with no host data for 6s **auto-rejoins the same room code** (up to 3 tries, then a clearly surfaced "Lost the host" message — never silent); host reaps conns silent 9s (seat reverts to AI and is **handed back on rejoin** — a knock at the door reaps corpses first so "room full" can't block a returning player), reconnects its broker on 'disconnected', and **re-claims its own room code if its peer died outright**; a lock/resume (`visibilitychange`/`pageshow`) resets all liveness clocks. Verified live over the real PeerJS broker in two tabs: host+join, marker sync, **24s healthy soak with zero churn**, then a true silent kill (`Object.defineProperty` send no-op — plain assignment silently fails on PeerJS's prototype method; conn.open stayed true) → joiner staled ~6s → exactly ONE "Connection lost — rejoining… / Reconnected." cycle → seat restored (host chat: "Rose left — now AI-controlled" → "Rose joined"), snapshots flowing, stable after. Both files' scripts byte-identical.

- **TURN-BASED over MULTIPLAYER** (Ian's family tried it — guest couldn't move + had no fog). Root cause: slice 1's "MP forces realtime" only gated the mode at host/join time; the host could flip Mode: Turn-based mid-room (⋯ → Battle setup), the mode synced, and the guest landed in a half-state — `tbOn()` true but `tb` null, so `tbPointerUp` ate every tap and `tbViewerGroup()` returned null (fog lifted). Fix = first-class TB-MP: `mpSnap` carries `tb:{seat,round}` + per-unit `tbM/tbA/ow`; `mpApply` mirrors them (guest keeps local `picking`, and its own `tbSeen` ghosts survive the 11Hz unit rebuilds via index carry-over) and recomputes the guest's intel locally (throttled 600ms); guest actions route to the host like realtime inputs — `tbmove`/`tbshoot` are SEND-ONLY (host authoritative; no double-RNG ghosting), `tbow` dirs are optimistic-local + send (RNG-free, instant aim UX), `tbend` validated by seat; `mpHostReceive` executes them with seat+team+legality checks via the inner functions (`tbResolveMove`/`tbShot`/direct ow set — mirroring how realtime calls `setMoveOrder` directly). Removed the force-realtime gates from mpHost/mpJoin; ow cone-outline colors now use the VIEWER's perspective. Verified live in two tabs over the real broker: host flips to turns mid-room → guest tb syncs (seat/round), guest fog 28/169, host moves + END → seat to guest → guest moves via host (send-only, arrives via snap, tbMoved syncs), guest overwatch (3 lanes, host-applied — survived 1s of snap stomps), guest END → seat back to host. Both files' scripts byte-identical.

- **Weapon balance pass** (Ian: "shotgun is overpowered… up the ante for everyone else" — shotgun untouched, floor raised). RIFLE now hits hard: 2 damage out to 3 hexes (was 1 flat), baseHit .86→.9, falloff .15→.11 — the steady heavy hitter (d1-3 ≈ 1.3/1.05/0.9 dmg-per-sec vs its old ~0.7/0.5/0.4). BURST is an ACTUAL burst: its 3 rounds now leave ~110ms apart (new per-round `delay` on shotFx, honored by resolveShotFx/drawShotTracers/prune and synced in mpSnap; shotgun stays one simultaneous blast), reload 2400→2000, baseHit .8→.84, falloff .16→.12, damage 2 point-blank only — matches the shotgun at d1 (3.0 dps), then owns the 4-7 mid-band (0.72-0.18 dps) where nobody else reaches. Sniper/shield untouched. New dps spread (pre-cover): shotgun keeps its 1-2 hex pocket (3.0/1.5), rifle rules sustained 1-3, burst mid, sniper 5+. Verified in-browser: damage/hit tables, burst tracer delays [0,110,220] vs shotgun [0,0,0], no early resolution of delayed rounds, realtime + TB sims error-free. Both files' scripts byte-identical.
- **Cover-matters pass + AI stalemate fix.** Braced posture (`braced(u)` = adjacent to a standing wall) grants +2 LOS-gated vision (still no X-ray behind the wall), faster reactions (flinch x0.5, aim-settle x0.5, notice x0.7, TB overwatch snap-shot penalty eased .75->.9), on top of the EXISTING peek accuracy (Ian: "that's the peek I wanted") and directional cover. Inverse: a shooter with no adjacent wall loses up to -28% accuracy (`openMul` in coverageInfo via `exposureAt`) so cover beats open trading. Verified: braced acc .60 vs open .53, vision 16 vs 14 hexes (wall still blocks behind), flinch 175 vs 350, aim-settle 140 vs 280. AI stalemate root-caused via instrumentation: (1) `inContact` used MAX range so a shotgun engaged at range 6 with an 8% shot and never closed -> gated FIGHT on per-weapon EFFECTIVE range (`EFF` sniper7/rifle3/shotgun2/shield2/burst4); (2) ADVANCE docked -25 for entering an enemy firing lane so brawlers froze at max range -> dropped to -8 (brave some fire to close). Result: realtime AIs close 12->1 on their own, STANDARD squads finish decisively (~5 kills/60s wave). KNOWN RESIDUAL: sniper-heavy TRIO (default squad) still ~0 kills in AI-vs-AI because both trios hug central walls -> walls block mutual LOS (seen:0 at dist 2); games still end via the arena shrink and human MP is unaffected. Deferred: AIs rarely shoulder walls for cover. Both files' scripts byte-identical.

Notes:
- This folder is now a GitHub-backed repo at `IanKainoa42/cascade-deploy`; keep `main` synced and deploy Netlify project `cascadeian` after production-facing changes.
- iOS bundle turn-flow polish: realtime no longer auto-cycles to the next trooper after a move; turn-based `WATCH` is now a staged `SET SIGHT` action (move or hold, then tap the board to commit exactly one sight lane/overwatch). Pressing the button only arms `TAP BOARD` and keeps the same trooper selected; the dock advances only after the sight lane is committed. Verified with syntax/diff checks, the develop-web-game Playwright client, and targeted browser assertions for hold-position sight, move-then-sight, and realtime selection stability.
- Default camera now frames the local/active squad with about two hexes of context instead of showing the whole arena; the battle menu toggles back to full-map view. Verified with syntax/diff checks, the develop-web-game Playwright client, targeted click-mapping assertions through the zoomed camera, and portrait/landscape screenshots.
- Combat rebalance + sight-control pass: lowered every weapon's base hit curve with steeper bad-range falloff, added orange shared-crossfire visualization plus an overlap accuracy bonus, kept realtime Manual aiming player-owned (tap = primary lane, drag = move), and rebuilt turn-based `SET SIGHT` into a pick/confirm flow with restored role caps. Verified with syntax/diff checks, the develop-web-game client, targeted Playwright assertions in `output/combat-rebalance-check/verification.json`, screenshot review of the overlap scene, `npm run ios:sync`, and a successful `build_sim` on the configured iPhone 17 simulator.
- Partial-visibility + kill-zone follow-up: realtime selection stays sticky while Manual aim remains player-owned, partial triangle exposure now feeds hit chance plus reaction timing (6 lit tris = 180ms spot base, 3 lit tris = 270ms), and overlap changed from a subtle aim bonus into a clearer orange-red kill-zone that boosts damage to 1.5x when two allied lanes stack. Verified with syntax/diff checks, the develop-web-game client, targeted Playwright assertions in `output/partial-visibility-check/verification.json`, screenshot review of the active kill-zone cue, `npm run ios:sync`, and another successful `build_sim` on the configured iPhone 17 simulator.
- Restored realtime's original visible-step grammar: the selected trooper again shows a pulsing green immediate walking surround; tapping green moves, dragging from the trooper is capped to that green step range, and tapping outside green sets the trooper's eyes instead of silently auto-routing across the map. In setup step 2, Turn style now stays visible but disabled/grayed when Mode is Real-time. Sequential turn waiting now uses only a floating notice, keeping the battlefield lit while off-turn SET SIGHT remains available. Verified with inline-script syntax extraction, targeted Playwright assertions for setup disabling/realtime move-vs-aim/sequential off-turn sight, screenshot review of the lit waiting map, the develop-web-game client, and `npm run ios:sync`.
- Setup wizard format regroup: moved Format, Objective, Mode, and Turn style onto step 1; moved Aiming to the Squad step; kept Board, Tempo, Walls, and the renamed Blast knockback control on the Battlefield step. Mode changes now rerender the current wizard step immediately so Turn style disables/enables on the spot instead of waiting for back/forward navigation. Verified with inline-script syntax extraction, targeted Playwright assertions/screenshots for all three setup steps and the live turn-style refresh, the standard develop-web-game client, and `npm run ios:sync`.
- Map size, hard-cover, and command-spill pass: default board is now XL (radius 8 / 217 cells) with an XXL option available; ordinary walls now take 15 hits instead of 5; black/white marked hard-cover walls are generated into bunkers/center cover, cannot be pushed, and never take wall damage; wall hard state is preserved through turn snapshots and multiplayer sync. Drag-move gestures now bind to the trooper touched on pointerdown and use a slightly larger drag threshold, so a selection change mid-gesture cannot send the path to another unit. Verified with inline-script syntax extraction, targeted Playwright assertions for default size, hard-wall push/shot immunity, normal wall hit 14 vs 15, and pointer-event drag ownership, screenshot review of the hard-cover markers, the standard develop-web-game client, and `npm run ios:sync`.
- Charge penalty + custom loadout + RAID mode: a shooter whose current step carries it toward its target now fires at -30% accuracy and 60% damage on top of the march penalty (advancingToward/CHARGE_* in coverageInfo, applied in both RT and TB damage) so charging a gun is a losing trade alongside repel. New Custom squad card: six slot buttons on the Squad step cycle through the 5 classes (persisted to hsl_custom), every team fields the identical picked six. New RAID objective: every squad's home base holds a token; steal one from EACH enemy base and run it home to bank it (token resets at its base afterward), fallen troopers respawn at home after 5s, banked tallies are secret (shown only under your own base), first to bank every enemy base wins. Added 6-FFA format (six 1-squad teams — RAID's "five other teams" scenario). AI raid work: objective outranks the gunfight, couriers never PLANT and score home-runs as full ADVANCE, a stealable token within move reach is always grabbed, resting tokens ride their sliding home when the ring cascades. Verified with node --check plus deterministic updateSim(100) loops in Chrome: charge flags/damage-mul assert, custom spawns 6/6 across 6 teams, full raid lifecycle (steal → bank → carrier-death return → 5s respawn → win) asserts, an AI-vs-AI 3-FFA raid completes (winner banked both bases, ~6 sim-minutes), and TDM/CTF/Zomboids 60s regression runs stay error-free.
- RAID polish + formation pass (post-b53): RAID no longer shrinks the arena (cascadeActive/shrinkArmed gate on raidOn like zomboids) and bases are unmistakable — team-color tinted hex + pole-and-pennant banner drawn over fog, unbanked targets pulse, banked ones get a green check, the token is a white-rimmed glowing diamond, your secret tally sits under your own base. Raid anti-stall fixes: respawns land on a neighbor hex (a trooper parked on the base tile was blocking all steals), respawn time escalates +1.5s/wave (cap 20s), and banking works from any hex adjacent to your base (a teammate on the exact tile soft-locked couriers one hex from home). Formation mechanics: allies are transparent to each other's sight and fire (rayBlocked passes allied bodies — stacked riflemen both shoot straight ahead; enemy bodies still block), and BACK-TO-BACK — an adjacent ally facing within 60° of opposite guards your six: shots from the guarded arc lose the 1.5x flank bonus and take a further -20%, with a ⇆ badge at the shared edge. Realtime move reach bumped 2→3 hexes with a 4-hex option (Battlefield step, TB-disabled) whose 4th step marches 1.35x slower. Verified with node --check + deterministic updateSim loops: through-ally shot resolves while through-enemy blocks, rear shot 37% FLANK → 20% guarded, reach 3/4 asserts, and TDM/CTF/Zomboids/RAID 60s AI runs stay error-free.
- IN CONTACT move pinning: the 3/4-hex realtime dash shrinks to 2 while a trooper has a KNOWN enemy (team seen-intel, so unseen stalkers don't pin) within 3 hexes — the long reach is for maneuvering, close-range turns into the old 2-hex firefight grammar; dock status shows "· IN CONTACT". rtMoveRange takes the unit index and pathReach/refreshReach/extendPath all pass it, so the green surround, drag cap, and AI planning agree. Verified: reach 3 unseen → 2 once any ally spots the enemy → 3 again past 3 hexes; TDM/RAID/Zomboids 60s AI runs clean.
- Zone of control + LOS-aware contact + right-click aim: every KNOWN enemy now projects an invisible one-hex barrier — you cannot WALK adjacent to a spotted hostile (pathReach/drag/stepUnit/TB-apply all reject; forced movement and zomboids exempt both ways), so screening and positioning decide who gets close. "Known" was widened for both ZoC and IN CONTACT: spot-timer intel OR any ally with a clear line inside 3 hexes (memoized 150ms) — an enemy plainly on screen was failing to pin because the spot timer hadn't finished. Right-click (desktop/Catalyst) aims the selected trooper at the clicked spot without moving; left pointerdown ignores button 2. Verified: ZoC blocks neighbors of a spotted enemy and not an unseen one, open enemy at 3 pins reach to 2 while a walled one doesn't, right-click sets user focus with no move order, and TDM/CTF/RAID/Zomboids AI runs stay error-free (horde still wipes an AFK squad).
- Intelligent marching gaze: a mover's auto-aim is no longer "point one step ahead." ENGAGED (marchGaze): a known, visible enemy inside weapon reach keeps the eyes locked on it hex after hex — ordering a move never breaks an active engagement, and the lock re-acquires the enemy's NEW hex each step. Unengaged (pathAheadFocus): a bent route looks around the upcoming corner down its new lane before rounding it; a straight route scans weapon-range down the line of advance. Wired into setMoveOrder (initial gaze) and stepUnit (per-step re-gaze); manual aim (focusSource user) and watch-on-attacker still override. Verified: lock at order + per step + tracks a moving enemy; corner projection and straight-lane scan assert; TDM/RAID/Zomboids AI runs clean.
- Battle-setup + chat UX pass: sheets are now EXCLUSIVE (opening setup dismisses multiplayer and vice versa — they used to stack), sheets are fully opaque and hide the event feed/key button/dock underneath (the "Paused…" status was bleeding through), the wizard header's passive "step 1 / 3" became three tappable Format/Squad/Arena chips for direct jumps, the live rule summary shows on every step, and steps 1–2 gained a "Deploy now ▶" shortcut. Multiplayer sheet rebuilt: side-by-side Host/Join cards with a proper code field, and in-room state shows a glowing ROOM CODE hero card + Copy invite / Room chat / Leave buttons. CRITICAL chat fix: a `//` comment at the end of the .chat-panel CSS rule swallowed the following `.chat-panel.show{display:block}` selector — the room chat literally could not open; replaced with /* */ (the no-double-slash rule applies to CSS too, not just packed JS). Chat panel restyled: wider, solid background, accent-colored names, larger log and input. Verified in-browser at phone size: step chips jump, deploy-now works, host flow shows the code hero, chat opens with readable messages, sim regression clean.
- Combat feel batch (Ian's voice-note): bolts fly faster (TRAVEL 300/160 -> 200/105ms), move-and-shoot all but removed (march accuracy .85 -> .65, march reload 1.4x -> 2.5x — real fire now means planting), and the AI hugs walls instead of falling forward into battle: ADVANCE weighs cover x6 (was x3) + a wall-adjacent bonus with a gentler close-pull (x8, was x10), FIGHT mode adds cover x4 + a bigger wall-adjacent bonus — measured 64% of alive AI unit-time spent braced in a 90s standard TDM, and matches still converge (1v1 finished; RAID/CTF/Zomboids regression clean). Ian's SHARD-FIRE idea (weapons paint per-class patterns of the 12 ground shards down the fire lane instead of shooting bolts) is recorded in the project memory as a future build, not implemented.
- SHARD FIRE + board-language clarity pass: every shot now paints its class pattern across the 12 ground shards of the hexes it crosses (drawShardFire before the tracers, additive 'lighter' blend, per-shard sine flicker, front races the bolt and each hex fades ~.43s after it passes) — sniper thin filament, rifle two-shard beam, burst alternating zigzag stripes (the lightning look), shotgun widening fan, shield short full-width wash. Overlay legibility (Ian: move vs aim vs selected all blurred under fire overlays): MOVE hexes are LANDING PADS (bold solid outer ring + dashed inner ring + center dot), AIM-lane hexes carry a chevron pointing down the fire line, and a SELECTION BEACON (pulsing white+team double ring + bobbing white arrow) draws after all units so nothing hides it. Verified in-browser with a staged 14-shot volley: shard trails render along lanes, pads/chevrons/beacon all visible in the same frame; node --check clean.
- SHARD GRAZE: the lit lane is live — a shot resolving now walks its shard lane, and any ENEMY standing on a painted hex takes damage from the overlap between the beam's lit shards and the shards its own body occupies (BEING_SHAPE): ~3 overlapped shards = 1 damage, capped at 3. A slim sniper threads between burst stripes (1 graze), a shield silhouette eats a full wash (3); zomboids count as full-body so beams shred the horde; allies never clip (consistent with ally-transparent fire lanes); a direct-hit target isn't double-charged but a MISS can still clip the body it passed over; per-victim 450ms grazeCd keeps one volley = one graze despite pellet shots resolving separately. Host-only (inside updateSim's host guard). Verified: shield bystander in a shield wash took 3 + ally on the same lane untouched + missed target still clipped 2 + sniper-under-filament took 1; TDM/Zomboids/RAID regression clean.
- Shard sheet + shards-only toggle: 🧪 Experiments gains "Shard sheet" (a shapeSheet-style tuning overlay: each class's shard fire pattern along a 6-hex lane — sniper filament / rifle beam / burst zigzag / shotgun fan / shield wash, live flicker, muzzle→downrange labels) and "Shards only" (drawShotTracers returns early; shots read purely as ground shards lighting up like glass, with shard alpha/stroke boosted ~1.5x to carry the shot alone). Both default OFF per the EXP contract. Verified in-browser: sheet renders all five patterns correctly (burst visibly alternates hex to hex), and a 13-shot volley in shards-only mode shows clean lit-glass lanes with zero tracers.
- Diagonal shard tracing: shardPattern now takes the shards the beam actually ENTERS and EXITS each hex through (per-hex sIn/sOut from the real ray via shardIdxOf) instead of snapping every hex to one 30° axis — diagonal shots trace true, wobbling shard to shard with the ray's off-center crossings (verified: a −23° lane lights entry shards 9/7/8/7/8 across five hexes vs the old fixed 2/8). Applied to drawShardFire, shardGraze (graze geometry now matches the visual), and the shard sheet; TDM/Zomboids/RAID regression clean.
- Shotgun de-snowballed + sniper diamond: shotgun is now a true MUZZLE BLAST — three diverging rays (center + ±22°, side rays 80% length) each starting ~4 shards wide at the mouth and THINNING to a dying filament downrange (the old fan widened with distance, reading as a wrecking ball); sniper's filament became a symmetric DIAMOND — shardStraddle picks the pair of shards straddling the exact ray angle on each side, so the meat meets in the middle of every hex and stays symmetric at any angle (Ian: "I wish it was all symmetrical" — this is). shardPattern now takes true angles; shardRays feeds both drawShardFire and shardGraze so the fan's side rays clip bodies too. Sheet labels updated (diamond / muzzle fan ×3 rays). Verified: sheet renders both new shapes, shotgun bystander graze still lands (1, thinner than before), sim regression clean.
- CRITICAL engine fix — sim-time shot resolution (+ sniper buff, shard de-strobe): bullets aged on the WALL clock while the sim advanced on sim-time, so any fast-forwarded sim (balance harness, deterministic tests) evicted every shot from the 24-cap shotFx buffer before it ever "arrived" — resolveShotFx never fired, no damage ever applied, and every harness result ever produced (including the checkerboard validation round-robin) was just max-HP-pool ordering by the old raw-HP judge. Shots now carry sT=simClock and resolve on sim age (wall-clock fallback for unstamped/TB entries); live play is unaffected (sim-time≈real-time at 60fps). Harness also fixed: judge on HP FRACTION not raw totals, duels run 1100 ticks. Also this pass: sniper reload 2900→2600 + PLANTED MARKSMAN (braced sniper cycles 28% faster); shard visuals de-strobed per Ian — each hex POPS once as the front arrives (domino down the lane) then holds a steady glow fading over .65s, slow ±10% shimmer instead of the 34ms sine; ADVANCE scoring reverted to pure closing (wall bonus lives only in FIGHT mode — the mid-board wall trap gave zero-contact duels). FIRST REAL MATRIX (8 runs/pair): shield ~80%, shotgun ~68%, rifle ~53%, burst ~34%, sniper ~16% — real tuning data at last, tables untouched pending Ian.
- 24-shard resolution + dark move pads + rich shard glow (Ian's art direction pass): every sub-triangle now splits at half radius into an INNER piece (forming a mini hexagon at the hex's heart) and an OUTER ring piece — the beam's exact crossing burns the inner core bright while spread shards light only the outer ring, doubling apparent resolution (shardPiecePath, applied to fire + sheet). MOVE pads dropped the green entirely: walkable tiles now DIM toward black with a quiet steel double-ring + center dot (an unused shade), so weapon fire is the screen's light source; TB threat pads stay red. Shard light is richer — saturated team color with real bloom (shadowBlur 8/14, stronger core alpha) instead of washing toward white. Verified with a shards-only volley screenshot: dark calm board, glowing rose/cyan lanes, visible inner/outer split.
- Editable shard-pattern sheet + side/corner variants + damage-scaled width: shardPattern became shardPatternPieces — returns {t,outer,inner} pieces, patterns differ by MUZZLE PARITY (shardVariant: facet odd = side-exit, even = corner-exit — Ian: those are two different patterns and both should be visible), and procedural width scales with weaponDamage at that range ("every shard is a piece of damage" — sniper blossoms downrange, shotgun thins). The shard sheet is now an EDITOR: SIDE and CORNER lanes per class (4 columns = ranges 1-4), tap any piece to toggle it (rim and core toggle separately), first tap materializes the procedural pattern so you edit what you see, ↺ resets a class, * marks hand-edited; overrides persist in localStorage hsl_shardpat and the live game (fire visuals AND graze) consumes them immediately. Sheet taps are consumed before battlefield input (pointerdown guard on SHEET_H). Verified: tap toggled exactly the targeted outer piece and persisted, reset cleared, both variants render distinctly with damage growth across columns, TDM regression clean with deaths landing.
- Shield rebalance via graze-damage cap (+ solo duel mode): Ian confirmed shield way too strong in play. Diagnosis with the (now real) harness: SOLO trooper-vs-trooper shield was already fair (~54%), and 3v3 with graze disabled flipped shield to LOSING — the 10-shard wash grazing up to 3 AoE every 800ms reload was single-handedly worth ~45 points of squad win rate. Fix: a graze can never exceed the weapon's real damage at that range (g additionally capped by weaponDamage) — shield (1 dmg) now washes for 1, sniper can still clip 3 downrange. Post-fix shield row: rifle 62/38, shotgun 62/38, burst 50/50 (~52% aggregate, was ~85%). zBalanceDuel/runBalance gained a solo=true mode for 1v1 trooper duels. Remaining outlier: sniper (19% vs shield, weak in mirror-squad duels — its worst-case format); braced-marksman buff already in, further tuning on Ian's call.
- Performance pass ("game feels a lot slower") + dark-purple/neon art pass: profiled the render loop under a live volley — 19.5ms/frame on DESKTOP (worse on iPad). Three hot spots fixed: (1) shard shadowBlur (~8ms) replaced by a scaled halo piece + per-hex Path2D batching (~5 canvas ops/hex, shimmer per hex not per piece) → shard pass ~2ms; (2) the always-on 12-ray wedge etch (~9ms of raw strokes; a cached-blit attempt still cost ~8ms under the camera transform) now draws only with the wedgeGrid debug flag — it was invisible on the new dark tiles anyway; (3) the selected trooper's drawLane coverage sweep and sightWedges peek pass both re-ran full-board LOS rays EVERY frame (~7ms + ~5ms) — both memoized on (unit,hex,facing,aim-bucket,180ms sim bucket,shrink). Net: volley frames 19.5→14.6ms, calm board 6.5ms. Art (Ian): tiles to really dark purple #171030 with violet hairlines, background gradient purple-shifted but lighter than tiles, team colors pushed NEON (#00f0ff/#ff3d7f/#ffc400/#b26bff/#00ff9d/#ff7a2d), shard fills no longer additive-composite (white sheen) — plain saturated fills read as radioactive ooze — and vision/coverage lane overlays dimmed ~half so live fire owns the light. All modes regression-clean.
- Shard fire demoted to an experiment + faster bolts: new EXP flag shardFire (default OFF) gates BOTH the ground-shard rendering and shard-graze damage — Ian likes the idea but it felt too powerful in play, so base combat is pure bolts again; shardOnly now only hides tracers when shardFire is actually rendering (no invisible shots); the pattern editor sheet stays for tuning. Bolt travel sped up again: 200/105 → 145/72 ms (base/per-hex). Verified: flag-off means zero graze on a staged lane shot, tracers visible, TDM/Zomboids regression clean.
- Full 12-direction aiming restored: tapping to look computed a correct 12-step direction, but the facing was then RE-DERIVED from the projected focus hex (setFocusHex's dirToward round-trip) — the hex-snap collapsed whole 60° tap arcs onto side facings, leaving only ~8 reachable directions (Ian: "I can only look at six — the sides"). The tapped direction now rides through explicitly: orderFocus/setFocusHex take faceDir, pivotSelected passes its dir, and MP joiners send dir in the focus message so the host doesn't re-quantize. Verified: 24 taps around the compass reach all 12 facings with fire angles on every 30° step, shapes on and off; TDM/RAID/Zomboids clean.
- BRACED accuracy bump: shoulder-on-a-wall now grants a flat +25% accuracy (BRACED_ACCURACY_MUL in coverageInfo), stacking with the corner-peek bonus (up to +20%) and the removal of the open-ground penalty — measured +64% relative hit chance braced vs the same shot in the open. Ian's intent: the wall is the counter to the charging mentality; a set defender vs a charger (-30% acc, 60% dmg, repel) is now a lopsided trade in the defender's favor. Balance sanity: rifle-shield 44/56, sniper-rifle 50/50 (planted snipers benefit most — sniper's best row yet); TDM/Zomboids regression clean.
- Multiplayer RTC Mac Gate: fix OPEN button not opening the system browser. Capacitor swallows window.open('_blank') inside its webview, but setting location.href explicitly escapes the sandbox and opens the default browser on Mac.
- 2026-07-12: Shape sheet is now EDITABLE at 24-shard resolution (BODYPAT, `hsl_bodypat`): each silhouette sub-triangle splits into rim/core pieces, tap to toggle, side+corner variants, ↺ reset. Render, wedge-cover exposure (per-piece sampling: rim @ .72R, core @ .3R) and shard graze (piece-level overlap) all honor edits — a back-loaded core-only rifle presenting its edge measured 0.076 exposure vs 1.0 default. Web play moved to GitHub Pages (iankainoa42.github.io/cascadeian/lanes/) — Netlify free tier hard-blocks ALL deploys (even manual zip, API 403) until credits are added. Build 57 shipped.
- 2026-07-12 (later): Ian's hand-drawn shard patterns + body silhouettes baked in as shipped defaults (`SHARD_ART`/`BODY_ART`, device edits still override). Claude completed the 3 missing shard sets (shotgun|c mirrored from his side variant; shield = rim-only suppressive wash). New: left-hand rifles mirror their shard pattern across the fire line, matching body handedness — righties bite off the right wall, lefties off the left.
- 2026-07-12 (later still): Flashlight rule — the shard beam dies at the first wall hex it enters (graze AND the visual light share the cut), so nobody behind a wall is grazed by a shot passing overhead. Sniper nerf: pattern column 4 (the 12-core blossom) fires ONLY at the impact hex — it used to repeat on every hex past range 4, carpeting the far beam. Verified: wall shadow = 0 graze behind; open beam mid = thin-line clip (2 vs shield worst-case), impact = blossom (3).
- 2026-07-12 (graduation): Triangle beings ARE the game — triShapes, varSize, wedgeCover, shieldWall, shardFire, shardOnly baked in (EXP_BAKED force-true at boot, wins over stale saved-off flags). Experiments panel is down to Plasma bolts + the two editor sheets. Removed: wedgeGrid overlay (+dead drawTriGrid/offscreen cache), wedgeRotate & hexStack stub flags (zero code reads — hexStack "never worked" because it was never wired; real stacking stays on the someday list), dead BEING_SIZE 1-6 table (size now IS the authored 24-piece silhouette). Zomboid swipes keep tracers under shards-only.

## 2026-07-12 — Muzzle port fires for real
Codex committed the shape-sheet port editor (outer dot ring) but the port was cosmetic — zero call sites. Wired it into combat: `coverageInfo` + `targetExposureInfo` now cast their LOS/exposure rays from `muzzlePt` (the barrel's rim point) instead of the hex center, `fireAt` defaults `mz` to `muzzleOff` so the tracer + shard lane leave the port, `shardGraze`/`drawShardFire` walk the beam from the same origin, and the tri-being pip sits at the port facet (mirrored for lefties). Verified in browser: a rifle with port 3 (90° bent barrel) gets a granted shot at 0.86 visibility in a geometry where the center-origin shot is fully wall-blocked (coverageInfo null → 86%); symmetric cost confirmed (bending into the wall side loses shots); no-port = exact legacy (bodyFire defaults 0 → muzzleOff null); 600-tick no-port sim + 400-tick ported sim both clean.

## 2026-07-12 — Port carries the laser + the eyes
Ian's mock: the red sight laser should leave the amber rim point, and "wherever their muzzle port is, is where their vision should stem from." Done: the sight laser now originates at `muzzlePt` (falls back to center with no port); the tri-being pip becomes an AMBER nub riding the rim at the port facet when bent (pale-blue facing pip when straight); `sightRadius` passes the port as the vision origin, so a bent barrel genuinely peeks around the wall the body hides behind — measured: port 3 reveals 3 hexes the center can't see, port 9 reveals 5, each losing some on its own blind side (periscope trade, not a free buff). 500-tick ported combat sim clean.

## 2026-07-12 — TestFlight build 58
Uploaded (fastlane ship_upload, Xcode 26.6 stable, /usr/bin-first PATH). Carries everything since 57: triangle-beings graduation, Ian's authored art defaults, flashlight wall shadow + impact-only blossom, wingman purple shoulder pip, and the complete muzzle port (editable dot ring, amber rim nub, shot + laser + vision from the port). Per Ian's standing note — the Mac WebRTC incompatibility is resolved via the WEB_PLAY_URL handoff to GitHub Pages (live), so the gate was clear.

## 2026-07-12 — Sheet composition rework
Ian: "the composition of the shape sheet and the shard sheet are all jammed and crappy." Root cause on the shape sheet: rows sat 54px apart while each cell grew to ~66-72px of reach once the port dot ring + its tap zone (r*1.5) landed — adjacent rows' rings overlapped and ring-taps bled into the neighbor row. Recomposed both sheets on the 800×760 logical canvas: shape sheet rows now 72px apart (SHAPE_H 330→410), reset buttons pulled in, per-column "hex 1/2/3/impact" captions on the shard sheet instead of cramped headers, amber active-port dot matching the in-game nub. Also answered his "four versions" point with two read-only AUTO-ROTATED columns (60°/90°) per class: the exact same side/corner art rendered at the next two facings, proving all 12 facings derive from the two editable drawings. Tap mapping re-verified programmatically (ring tap → port 3, piece tap keeps port, resets clear).

## 2026-07-12 — Shard armor (laser tag) + flip sides + shardOnly de-baked
Three Ian asks in one pass. (1) **Shard armor** (new experiment, default off): every silhouette half-piece is an armor plate; hp = plate count (shield ~20+, lean sniper single digits — straight from the shape sheet). A shot breaks EXACTLY the plates its lit pattern overlaps on the victim's hex (`shotLitM` walks the same rays as the graze, so what breaks is what the player sees light up); a hit whose pattern threads the silhouette breaks nothing ("no plate lit, no damage" — verified 5 of 8 kill-shots were gap shots). Patternless damage (zomboid bite, reflect) tears plates facing the attacker. Broken plates vanish from the render (beings visibly erode), can't be re-broken, and shrink the wedge-cover target. State = u.al 24-bit mask keyed to ART slots (rotation/mirror stable), synced in MP snapshots. All plates gone = down, through the normal death path. (2) **Flip sides**: ⇄ LEFT/RIGHT dock button (RT + TB) toggles u.hand — silhouette, shard bite, muzzle port, laser and vision all mirror; host-routed (`orderFlip`/`doFlip` + 'flip' MP input case); hand now synced in snapshots. (3) **shardOnly de-baked** back to the experiments panel, default OFF (Ian: "I like the bullets better") with a one-time stored-flag migration; bolts carry the shot again, lanes stay as accent.

## 2026-07-12 — Ghost plates
Ian: broken armor must not erase class identity ("I don't want to go back to the letters"). Under shard armor, lost plates now draw as a pale gray-white low-opacity ghost (rgba(226,233,245,.13) fill / .3 stroke) beneath the surviving team-color plates — the original silhouette stays fully readable while the live armor visibly shrinks. Verified side-by-side (stripped vs pristine). PARKED IDEA (Ian, same breath, self-vetoed for now): randomize whether a shot fires from inner vs outer shards — he noted it would force movement; logged for later.

## 2026-07-12 — Impact blossom spins per shot
Ian: "keep the same shot pattern, but have them rotate randomly... make it so the bullets aren't just hitting the same spot every time and you're just missing gaps." Every shot now carries pr (random 0-11), a clock rotation applied to the impact blossom at the terminal hex in all three places that compute it (drawShardFire, shardGraze, shotLitM) — the lit shards you see and the plates that break stay in perfect agreement, but each shot lands at a different orientation. Fixed-position duel that previously stalled forever now resolves (28 shots to strip a 10-plate sniper, ~1 in 5 connecting late-game as the silhouette thins — laser-tag attrition instead of a permanent standoff). pr + mz added to the MP shotFx snapshot so joiners draw the same blossoms.

## 2026-07-12 — Shard armor v2: plates over flesh
Ian: armor should be "extra defense, and as they break off you get more and more vulnerable, but you could still get shot with a plasma bolt." Reworked: core HP is legacy again (death by HP, not plate count — also kills the facing-variant hp jitter); plates sit on top. Lit shard on an intact plate = plate shatters, damage absorbed; lit shard on an already-stripped spot = through-damage to the body, capped at the bolt's real weaponDamage; pattern lighting nothing = clean dodge. Bites/reflects rip facing plates first, leftover force wounds. Measured: sniper dies in 2 shots naked, 5-6 armored (range 3, fixed duel); full AI matches resolve in 2-4 sim-minutes. Events narrate the layer ("armor eats it — 3 plates shatter" / "+2 plates shattered" / "straight through the stripped armor").

## 2026-07-12 — Eye line pivots at the port
Ian: "not range, but angle of view, your eye line." The cone's DIRECTION already followed the facing and LOS rays already left the port, but the cone GATE (in-arc test in coverageInfo) and spotting (LOS keep/lose + off-axis spot penalty) still measured angles from the hex center. Both now pivot at the muzzle port when one exists: coverageInfo judges in/out-of-arc from the port point, and updateSpotting's eye (visibleFraction origin + angle penalty) sits there too. Verified: a side port shifts the coverage fan by one arc-edge hex toward/away from the bend (open field), with the wall-corner cases already covered by the earlier LOS wiring. No-port path unchanged (falls back to the cached hexAngle).

## 2026-07-12 — TestFlight build 59
Uploaded. Over 58: sheet composition rework (72px rows, auto-rotated 60°/90° proof columns), shard armor v2 (plates as a decaying layer over core HP, through-damage where stripped, ghost plates keep the silhouette readable), per-shot impact-blossom rotation, flip-sides ⇄ order, shardOnly de-baked (bolts default), eye line (cone gate + spotting) pivoting at the muzzle port.

## 2026-07-13 — Shard armor fixes: naked = real hits, arc = union of body + port lines
Ian play-tested and hit two real problems. (1) "People have no armor and they're still alive": a fully stripped trooper was still playing the pattern lottery — armor logic now only runs while plates remain (armorLeft>0); a naked trooper takes plain legacy bolt damage, dies in 2-3 hits. (2) "People are looking right at somebody and they're not": the eye-line change judged the firing arc from the port ALONE, and a side port's close-range parallax (~28° at 1 hex) threw dead-ahead targets out of narrow cones — the arc (and spotting) is now the UNION of the body line and the port line, so the port only ever widens the view, never blinds straight ahead. Sim batch (8 AI matches each): legacy 7/8 resolved avg 2.2 min; armored 5/8 resolved avg 4.6 min (3 hit the 6-min cap — armor roughly doubles fight length by design, standoffs to watch).

## 2026-07-13 — Electric beams, full-screen iPhone canvas
Ian: patterns "spread across everywhere... should be narrow... beams of electricity, not lit-up patterns a whole hexagon wide" + "why is the zoom not using the entire screen on iPhone." (1) drawShardFire rewritten: thin jagged electric arc per ray (deterministic jitter seeded by shot pr — no flicker), class-flavored spray (sniper .09 HEXR amp → burst .34), soft glow + bright core passes, max-2 frill ticks per hex flicking toward the shards the pattern would clip (graze warning without wedge fills), compact pr-spun impact crackle instead of the hex-wide ball, beam still cut by the first wall. Rules untouched — graze/armor still use the exact shardPatternPieces math. (2) CW/CH/cx/cy are now `let`: at boot, a portrait screen gets a TALL logical canvas (width stays 800 so sheets/taps are unaffected; height up to 1750, cy recentered, HEXR already derives from both) and the canvas CSS is repinned — a 390×844 iPhone goes from a 390×370 letterboxed square to a full 390×786 playfield. Landscape/desktop boot exactly as before; orientation change applies next launch.

## 2026-07-13 — TestFlight build 60
Uploaded. Over 59: stripped troopers take plain bolt damage, arc = union of body + port lines, electric-beam shard visuals, portrait canvas fills the whole iPhone screen.

## 2026-07-13 — Seam rule by handedness + armor-shatter flash + one shared beam walk
Ian: "I don't want it to wash both sides — a right-handed shooter should wash the left [flank] on the seam, lefty the right." Digging in exposed that the old per-function ray walks never truly washed both sides anyway: nearestHex fp-tie-broke every seam vertex to one arbitrary flank. Fixed properly with ONE shared walk, `beamHexes` (graze, armor pattern, and paint all consume it, so rule and visual can never diverge): on a corner-line seam a forbidden-flank sample HOPS across to the hand's side — righty washes the LEFT row, lefty the RIGHT, flip sides to choose which row you cut past a corner. Verified: seam walk righty = left flanks only, lefty = right flanks only, clean lanes hand-identical, target always reached, wall shadow preserved. Also per Ian: armor shattering is now unmissable — each broken plate flashes WHITE then blows outward as a fading RED shard riding the trooper (plateFx, 560ms), for both pattern breaks and bite/reflect tears.

## 2026-07-13 — Beams zip
Ian: "the lightning is too much... cut in half, like four times. A shot you can barely even process." Wiggle amplitudes quartered (sniper .022R → burst .085R, class ratios kept), afterglow cut 520→170ms — the beam is now a fast crack of light that snaps out.

## 2026-07-13 — Camera actually zooms on the squad
Ian (iPhone): "why is it zoomed out so far?" Root cause: team-camera zoom framed each trooper's POTENTIAL weapon reach — a sniper's range-8 bubble is wider than the canvas, so min(fw/w,fh/h) pinned z to 1 forever and the tall phone canvas just showed empty board. Zoom now: squad POSITIONS always fill the frame up to 2x (facing-free bounds, no jitter); reach framing only ever zooms further OUT, never blocks zooming in; camera centers on the squad itself instead of the reach bbox (which dragged the view toward wherever the longest gun pointed). Verified at 390×844: z=2.0, squad framed large, whole screen is the fight.

## 2026-07-13 — Slow-motion rounds
Ian's reset moment: "it's gotten away from maneuver and angles... becoming like an RPG. I want the bullets to move so slow you have time to see everything. Chill, relaxed strategy in real time." Travel time ~3.5x per hex (TRAVEL_PER_HEX_MS 72→250, base 145→220): a 3-hex shot flies ~1s, a sniper lane ~2.2s. Since a shot only connects if the target is still standing there when it lands, slow rounds turn movement into the dodge — maneuver beats reflexes, and you can watch a whole volley cross the board. Trooper speed untouched (relatively faster now). AI sims: fights resolve; endgame 1v1s get cat-and-mouse-y (watchable — the shrink closes it out). Note: the RPG-drift complaint is also why shardArmor stays a default-OFF experiment — core game is positioning.

## 2026-07-13 — Bullet time: jolt then float
Ian: "start fast... the first two hexes are fast, then it starts floating, coasting even slower than whatever you just made." Flight is now two-phase: 95ms/hex for the first 2 hexes (the muzzle crack), then 340ms/hex float (slower than the previous 250 coast). One shared easing curve (shotFrac) drives both the bolt tracer and the electric beam so the jolt-then-float is a single motion. Point-blank stays snappy (d1=205ms), a 6-hex shot hangs for 1.7s with the knee visible at exactly 2 hexes.

## 2026-07-13 — Star Wars bolts, lightning retired
Ian: "I don't want these lightning bolts... I do want laser beams, like little short beams, like Star Wars." The jagged electric lane now draws ONLY in shards-only mode (where the lane is the shot); in normal play the classic tracers carry everything, cut down to short bright dashes (segment capped at ~1.15 HEXR instead of 2.45) — blaster bolts floating through bullet time.

## 2026-07-13 — 🎛 Feel Dials
Ian: "give me a bunch of settings to tweak, and I'll tell you which ones I want." New live slider section at the bottom of the Experiments panel (TUNE, hsl_tune localStorage, applied instantly, ↺ reset): Bolt length (default 1 hex radius — his "no longer than one hex"), Jolt speed (ms/hex before the knee), Float speed (ms/hex after), Knee (hexes of fast flight), Camera zoom cap (default backed off 2.0→1.6 — "too zoomed in now"), Trooper pace × (scales every movement clock; tempoMeta decoupled from the scaled tempoMs so preset labels stay right). Constants stay as fallbacks; when Ian settles, bake his numbers into TUNE_DEFAULTS.

## 2026-07-13 — Lightning deleted
Ian saw lightning survive the last change (the shards-only gate left it reachable — likely his device had the toggle on). Renderer DELETED outright: drawShardFire and the jag() helper are gone, bolts always draw (shards-carry skip removed), the dead shardOnly toggle pulled from the panel. Graze/armor rules never depended on the paint.

## 2026-07-13 — Ian's sniper+rifle baked (with ports) + bullets are physical
(1) "The first two configs need to be default": sniper + rifle silhouettes AND muzzle ports pulled from his Chrome web-build localStorage (found after a hunt — Playwright Chrome, the simulator container, and Safari all had partial/none; note to self: my port tests DELETED his rifle art in the Playwright profile — test cleanup must never delete user art) and baked into BODY_ART: sniper f:11, rifle f:9, both variants. (2) "I just watched a bullet fly over the top of a wall": rounds are physical now — fireAt computes the flight line's first wall crossing (from the muzzle point); the tracer visually stops there and at resolution the WALL takes the hit (chip damage, "round slams into the barrier"), nobody behind it. If the wall breaks while the round is in flight, it passes. Verified: through-wall shot chips wall + victim untouched; clear-line shot lands normally. The "BR heat-seeking" impression = burst re-aims each pellet at your current hex when FIRED (never steers in flight) + the old sail-over-walls bug; the wall fix kills the illusion.

## 2026-07-13 — Ian's dials are the defaults (standing rule)
Ian: "Every time you update anything, if I have the defaults set a certain way, make sure those become the new defaults." Harvested his live dials and baked into TUNE_DEFAULTS: boltLen 1.35, joltMs 55, floatMs 740 (very floaty bullet time), joltHexes 2, zoomMax 1.45, moveMul 0.9 (squad runs a touch faster). STANDING RULE going forward: before every ship, harvest hsl_tune/hsl_exp/hsl_bodypat/hsl_shardpat from his editing devices and bake. Noted: his other Chrome has plasmaArt ON — left as a toggle since his devices disagree; flag if he wants it default.

## Fix: troopers engage seen enemies at weapon range (not 3-hex cap)
Bug (Ian): "the BR can't kill a shotgun, and they seem to be firing only when I move." Root cause: tryNotice spotted enemies out to full weapon range, but the watch-latch (turn-to-face-and-fire) and autoTrack retention were capped at AUTO_ENGAGE_R=3. Ranged classes (burst 7, rifle 7, sniper 8) noticed a distant lone enemy but never rotated the last few degrees to put it in cone — a narrow burst cone (36°) left dead gaps between the 6 resting-scan spokes, so the enemy only fell in-cone when the player moved and geometry shifted. Fix (Ian's rule): a trooper turns to engage a seen enemy ONLY when that enemy is actually inside its view cone (ang<=half), out to the weapon's full reach -- not merely in range. Watch-latch (tryNotice l951 + the already-seen fallback l954) is cone-gated; autoTrack retention (l960) holds a locked in-cone target out to weapon range instead of the old fixed 3-hex radius. This fixes the fire-only-when-I-move symptom (a distant enemy dead in the cone is now engaged) without making troopers swivel toward off-cone in-range enemies. TB path untouched. NOTE: if shard armor (EXP) is ON, low-per-round burst pellets can still be soaked by plates — that's the armor experiment, separate from this aiming fix.

## Shape sheet: author ONE drawing, corner/60/90 auto-rotate 1/12 (Ian)
Ian: "for the shape sheet I only need to make one, and the corner facing, the 60 and the 90 are all just rotated 1/12." Collapsed the s/c dual-authoring to a SINGLE map per class. bodyMaskMap(type) and bodyFire(type) now always read 'type|s'; every facing is that one drawing auto-rotated to its facet (a corner facing = side art stepped one facet). Shape sheet now shows ONE editable column + three read-only proof columns at 30/60/90 (the same drawing rotated 1/2/3 facets). Edits write only '|s'; device '|c' keys are ignored (reset still clears both). BODY_ART reduced to single '|s' keys. Baked his reshaped SNIPER harvested from the localhost shape sheet: {1:1,2:1,3:1,4:1,5:3,6:3,7:1,8:2,10:2,11:3, port f:11}. The shard-FIRE sheet (SHARD_ART/SHARDPAT) is untouched — it keeps genuine s/c patterns (e.g. shotgun|c mirrors across the fire line); this change is the SHAPE sheet only.

## Shard combat redesign: inner=body / outer=plate, one pattern per class (Ian, 2026-07-13)
Ian: "dwindle the shard sheet to one pattern per trooper, derive the direction variations yourself; scrap all my shard ideas, come up with your own. Inner shards = body, outer shards = plates — some shoot more inner than outer but both fire at least one, so any weapon can damage/kill anyone; the random rotation is the accuracy, bad matchups grind. Shots stay plain bolts, shards unseen."
- SHARD_ART collapsed to a SINGLE pattern per class (my designs; his old s/c patterns scrapped via hsl_shardpat_v='3' migration that clears hsl_shardpat). Directional variants auto-derive from the exit-shard-relative offsets. shardPatternPieces vk=weapon (no more shardVariant s/c split). Every column fires >=1 inner (body) + >=1 outer (plate). Identities: sniper body-hunter (inner-heavy, murders soft, crawls vs armor), shotgun plate-stripper (outer-heavy wide), rifle balanced, burst body-leaning x4 rounds, shield weak poke.
- damageUnit (EXP.shardArmor on): inner=body, outer=plate. Per lit shard on the victim: an OUTER shard on an intact plate shatters it (absorbed); an INNER shard on body NOT behind an intact plate wounds (capped at weaponDamage); inner behind an intact plate is blocked; nothing overlapped = whiff. Removed the armorLeft>0 gate (body wounds even when fully stripped). unitPieces: body(inner) never removed, only outer plates strip; armorLeft counts outer plates only. Patternless (bite/reflect) strips only outer plates then wounds.
- resolveShotFx: in shard mode the shot resolves whenever it reaches the target hex (moving off still dodges) — the shard lottery REPLACES the flat hit%; cover/flank/brace accuracy go dormant in this mode (fold in later if wanted). Base combat (shardArmor off) unchanged.
- Shard SHEET: one pattern per class, 4 range columns; amber core = body-shot, cyan rim = plate-breaker; corner/direction variants auto-rotate. Bolts-only visual kept (the ground-glow renderer was already deleted). EXP flag relabeled "Shard combat (body vs plates)". Verified in-browser: 800-tick fight, plates strip, body wounds through, units die, no errors. Kept default-OFF-toggle safe (though Ian currently plays with it ON).

## Burst twin-barrel: inner from center, outer from the side port (Ian, 2026-07-13)
Ian found the burst's muzzle port was overridden by the old symmetric ±perp twin-barrel split (fireAt only applies muzzleOff when the caller passes no mz; burst always passed its own). New spec (his): the INNER round leaves dead center like a normal shot; the OUTER round leaves the muzzle port (bodyFire facet, ~0.92R off to the side, away from the wall so it clears the corner) nudged +0.22R forward along aim so the two bolts read as separated. Editing the burst's port on the shape sheet now steers the outer barrel. No port set → falls back to the old symmetric perpendicular split. Wired in both RT (triggerFire) and TB (tbShot). Verified live: his burst port = facet offset 11 (one facet), inner (0,0) vs outer (25,-11), ~27.6px apart (HEXR 24.7). The inner center barrel is the one that clips the braced-hallway wall; the outer clears — matches what he wants.

## Core-kill combat (Ian v4) + surprise stun + AI command cap + 3XL map (2026-07-13)
Big combat pivot, all under EXP.shardArmor (default off; Ian plays with it on).
- CORE-KILL: 1 core HP. ALL silhouette shards = armor (inner+outer both break; unitPieces/armorLeft reverted to break-both). damageUnit: coreFacet = the facet the bolt arrives from (world dir to shooter). If no intact armor on that facet -> CORE (captureUnit kill). Else the bolt cracks the struck shards (coreFacet + litM spread), they live, lane opens for next hit. Deterministic, no rotation lottery. Front-armor/back-gap = flank to kill. Verified: flank shot from behind stuns 2200ms then 2nd shot cores. NOTE/OPEN: head-on both-maneuvering = armor stays up (re-facing presents fresh armor) -> AI-v-AI frontal fights don't resolve on their own; kills come from flanks. Asked Ian if he wants a frontal grind path or flank-primary.
- Fast bolts in core mode: flightMs returns 30+d*45ms when shardArmor on (near real-time; his floaty dials apply only to base combat).
- SURPRISE (both modes): a hit from >108deg off the victim's gaze = stun (min 2200 / scaled ~1.6x shooter reload) + shake (v.shakeMs, horizontal shimmy render). Freezes ~2 attacker shots before they turn/fire. Frontal hits = just the 350ms flinch. shardGraze disabled in core mode (a glancing beam must never core).
- Slower head-turns: FACE_TURN_RATE PI/500->PI/640, EYE_TURN_MS 300->500.
- AI COMMAND-RATE CAP (TUNE.aiCmdMs default 500, slider "AI command gap" 100-1500): AI re-tasks one unit per team per aiCmdMs instead of the whole squad at once every THINK_MS. Its units already never sprint (slower than the player's); the edge was command bandwidth. Idle units commanded first; issued<=3/tick; budget clamped.
- Board: added 3XL (N=11) option.
- STILL TODO (told Ian): box-select + keyboard multi-command; shotgun splatter (thin bolts); armor-thickness dial (hits per shard). SHARD_ART v3 patterns are now moot for damage (core-kill is angle-based) but still drive the litM break-spread + sheet.

## Hit-stagger + wall-crush (Ian, 2026-07-13)
- ANY hit now adds +250ms to the victim's fire cooldown (getting hit staggers your next shot -- "slows your cooldown a little", not a full stun; the surprise/flank stun is still the big one).
- WALL CRUSH: shoving a wall onto an enemy now cracks the armor plates on the struck side (facing the wall) and SHOVES them one hex back (stun + shake); if there's no open hex to shove them into, they're SMASHED (captureUnit kill). Replaces the old "wall shatters, enemy just stunned in place". Never an ally. Verified: 6 plates broke + shoved + stunned + pusher took the hex; trapped => kill.
- CONFIRMED (no code change) Ian's model clarification: all shards (plate AND body) break when hit at whatever angle the bolt arrives (front/back symmetric); a hit that reaches the center through an open facet = core/HP hit = death. That's exactly the v4 core-kill build.
- Noted, not changed (Ian ambivalent): pushing a wall that won't move secretly reveals a hidden enemy behind it -- he "kind of likes it, not sure". Left as-is.

## Box-select + group move + customizable keyboard; core-kill default-on (Ian, 2026-07-13)
- Core-kill / shard combat (EXP.shardArmor) is now DEFAULT ON (Ian: "shapes + shape sheet should be the default, a fair fight"). Still a toggle, not baked. Existing devices keep their saved setting.
- BOX SELECT (RT only): drag a box on empty board -> selectBox() picks all your troopers whose center is inside -> S.selGroup (new field on S, init []). Tapping a single trooper clears the group. selGroup>1 units draw a cyan ring; the box draws as a dashed cyan rect (world coords, xy() already inverts the camera).
- GROUP MOVE: with selGroup>1, tapping the board runs groupMove() -> each trooper paths (pathReach + rtMoveRange) to the reachable hex nearest the tap, spread via a used-set so they don't stack. Routes through orderMove (host-authoritative in MP). Verified: box grabbed 3, group move issued 2 orders (3rd already closest), no errors.
- KEYBOARD (customizable): 1-9 select the Nth trooper (clears group). Rebindable actions (KEYMAP -> localStorage hsl_keys, defaults flip=f, selectAll=e, clearSel=Esc, next=], prev=[): flip left/right (orderFlip on sel or whole group), select-all, clear, next/prev. keydown listener ignores INPUT/TEXTAREA/contentEditable. Rebind UI added to the Experiments panel ('⌨ KEYBOARD' section: click a key -> press to rebind, + reset-keys button).
- STILL TODO: shotgun splatter (thin bolts); armor-thickness dial (hits per shard). Group-move/box are RT-only for now (TB has its own move economy).

## Bullet dials restored + core-hit probability dial + stripped-unit visibility fix (Ian, 2026-07-13)
- flightMs: removed the core-kill fast override (30+d*45). The jolt/float dials now drive bullet speed in ALL modes again (Ian: "give me those controls back"). His saved floaty tune applies; set joltMs low + floatMs high for fast-then-slow.
- Core hit is no longer 1:1: a clean lane to the core must still CONNECT -- rolls the weapon's accuracy (info.chance passed from the shot) x new dial TUNE.coreHitMul (default 1.0, "Core-hit chance ×" slider 0.2-1.5). A miss slips past and they live, so you chip at the odds. Verified: at mul 1.0 a 60%-accuracy shot cores ~63/100, at 0.3 ~20/100. Armor-break on an armored facet stays deterministic.
- VISIBILITY FIX (Ian: "only 2 shards left, I can't see them even head-on"): targetExposureInfo sampled unitPieces (surviving armor) so a stripped trooper read as near-zero exposure -> invisible/untargetable. Switched to beingPieces (FULL body) -- under core-kill you aim at the core, so losing plates never makes a trooper harder to SEE or AIM at; the per-angle armor still decides kill-vs-break in damageUnit. Verified stripped==full exposure, canTarget=true.

## Shotgun splatter + armor-thickness dial (Ian "Do it", 2026-07-13)
- SHOTGUN SPLATTER: each pellet now fans out — mz origin offset + new shotFx `sp` (endpoint perpendicular spread), so the 3 pellets leave the muzzle and land at -0.6R/0/+0.6R across the target = several thin bolts at once. Bolts thinned (tk ×0.5 for shotgun). sp added to fireAt(...,sp) + shotFx + MP snapshot (restore uses {...s}). Verified: fireAt stores sp, pellet fan math correct.
- ARMOR-THICKNESS DIAL: new TUNE.armorBreak (default 1.0, "Plate break / hit" slider 0.15-1). Each struck plate now breaks with probability armorBreak instead of always — lower = thicker armor (several hits to open a lane). Verified: ~6 plates/hit at 1.0, ~1.6 at 0.25. Applied in the core-kill break loop.
- Both remaining TODOs from the session are now DONE.

## TestFlight harvest + ship (2026-07-13)
Standing-rule harvest before TestFlight: baked Ian's live device settings as new defaults.
- TUNE_DEFAULTS: boltLen 0.7, joltMs 50, floatMs 760, joltHexes 1, zoomMax 1.4, moveMul 0.8 (aiCmdMs/coreHitMul/armorBreak unchanged). His floaty-fast feel.
- BODY_ART: baked his reshaped silhouettes for ALL 5 classes (near-full armor coverage + deliberate weak-angle gaps + ports f: sniper 11, rifle 9, burst 10, shotgun 1, shield 1). Single |s keys.
- SHARD_ART shotgun: baked his edit. Others unchanged.
- EXP: shardArmor already default-on (matches his hsl_exp). No change.

## Fix: core-kill stalemate — front-ARC window (Ian: "after armor's gone, impossible to kill, staring at each other", 2026-07-13)
Root cause: the kill required the EXACT incoming facet to be open, but with near-full-coverage silhouettes + the victim re-facing on every hit, that one facet kept getting re-covered — head-on fights never resolved even as armor "looked" gone. (Static face-off worked in 2 shots; the dynamic re-facing was the killer.)
Fix: check the FRONT ARC = the incoming facet ±1 (`openFront` 0-3, computed BEFORE this shot cracks anything). If ANY of the 3 is breached, the bolt can reach the core: kc = weapon accuracy × coreHitMul, FLOORED at .15 so an open guard reliably dies. On no-kill it still cracks the struck shards (widening the front). Verified: a fully-armored victim re-facing the shooter each shot now dies in 2-5 shots at 0.4 accuracy (was >60 / stalemate). Flanking an already-open side stays faster. NOTE: TF61 shipped with the OLD stalemate code; this fix is on sim/localhost/main — offer TF62.

## 2026-07-13 — Aiming fix, side-gun self-block, tiered brace fire-rate
- Aiming: clicks landing in the gaps between hex centers (nearestHexWithin -> -1) no longer swallowed; they now swing the eyeball/lane toward the tap via orderLook (works from pixels). Restores "at least move the eyeball."
- Self-block: fireAt flight collision now blocks only when BOTH the muzzle-port line AND the straight body line hit a wall (union, matching coverageInfo's aim logic). A side-port trooper braced in a lane can fire straight down the funnel without its own flanking wall eating the bolt; the bent-barrel peek still works.
- Brace tiers: new braceTier(u) (0/1/2) + braceReloadMul + faceDir6. Double-brace (walls on both forward-flanking cells) = full fire-rate bonus; single adjacent wall = half. New TUNE dial braceFire (default 0.7) drives it. Stacks with the existing sniper-braced 0.72.
- localhost + lanes.html snapshot only. No TestFlight/Pages push. TF held.

## 2026-07-13 — Core-kill v5: deterministic ray→shard model (#3)
- Replaced the probabilistic front-arc core-kill (coreFacet ±1 arc + coreHitMul roll + armorBreak roll) with a physical ray model. A bolt enters through the facet facingFacet(inAng), strikes the outermost intact shard on THAT exact facet (outer plate before inner body shard); an intact shard breaks and the trooper lives; a bare entry facet = clean lane to the core = instant kill, no gamble. Fully deterministic — geometry decides, no RNG.
- Layering => head-on with a full front facet (outer+inner) = 3 landed hits to kill (strip outer, strip inner, core); flanking a bare facet = 1-shot. Solves both the "impossible to kill / staring stalemate" (deterministic breaks, no whiff) and keeps flank-to-kill.
- Retired the Core-hit chance × and Plate break / hit dials from the TUNE panel (now inert; geometry decides). Kept their keys in TUNE_DEFAULTS so saved configs don't break. Reversible if Ian wants the gamble back.
- litM multi-shard break dropped from this path; one bolt = one shard (spray weapons break several via their multiple pellets). shardGraze unchanged (already off under shardArmor).
- localhost + lanes.html snapshot only. No push. TF held.

## 2026-07-13 — Cone/eye alignment on flip + TestFlight 62
- beingAim now takes a `mir` arg and mirrors the fire-bend offset ((12-f)%12) when left-handed, matching muzzleOff. Fixes eye/port (which already mirrored) and cone/laser (which didn't) splitting apart on flip. Callers updated: aimAngleOf, orderLook. Flipping now visibly swings the cone to the gun-side shoulder; L/R rifles finally cover different sides.
- Harvested live device settings off Ian's localhost tab before shipping (per never-clobber rule): hsl_bodypat/shardpat/exp/keys/customsquad all already matched source (sniper|c in storage is vestigial — bodyMaskMap reads only |s). Only hsl_tune changed → baked: TUNE_DEFAULTS now {boltLen:1.1,joltMs:40,floatMs:90,joltHexes:2,zoomMax:1.4,moveMul:0.9,aiCmdMs:350,coreHitMul:0.7,armorBreak:0.2,braceFire:0.7}. (Ian pulled Float 760->90, Jolt knee 1->2 — the fast-bullet feel he wanted; coreHitMul/armorBreak now inert under the ray model but kept as his values.)
- Build 61 -> 62. cap sync + agvtool next-version + fastlane ship_upload (Xcode 26.6 stable, PATH /usr/bin pinned for rsync). Ships this session's stack: aiming gap-click fix, side-gun self-block, tiered brace + dial, ray->shard core-kill v5, cone/eye flip alignment.

## 2026-07-13 — Free-aim (analog aiming) EXP prototype + shotgun stripper
- Shotgun: under core-kill v5 it drilled one facet (strip outer→inner→core) in a single 3-pellet volley = wrecked everybody. Fix: `canCore=s.type!=='shotgun'` — a bare entry facet no longer cores for shotgun; it only kills by fully stripping a trooper naked (armorLeft<=0). Restores its plate-stripper identity. Burst untouched (same drill property; flagged for Ian).
- Free-aim: new EXP flag `freeAim` (default OFF). Decouples analog AIM from the 12-facet armor/body lattice. `aimAngleOf` returns continuous faceAngle + barrel bend (mirrored on flip) instead of beingAim's 12-snap; RT turn eases faceAngle toward continuous `u.aimA` while focusSource==='user'; `orderLook` stores the raw cursor angle; live hover-follow: cursor beyond the selected trooper's green reach sweeps its aim straight at the cursor (host/solo only in v1, throttled 28ms). Movement, body silhouette (still snaps to 12 for render), armor facets, and shot targeting all stay on the grid. Ian: restores the "original Hex Squad feel."
- NEXT (agreed): bring back "the Cascade" as a toggle-able MODE/layer on top of current combat — the paint→fill→burst chain-detonation from the original CASCADE·Squad, prototyped behind a flag, not a core rewrite.
- localhost + lanes.html only. No push. TF still 62.

## 2026-07-14 — Teleport movement mode
- Added Teleport as a third match mode beside Real-time and Turn-based. It replaces marching with instantaneous, range-limited warps for both human and AI movement while leaving the other two modes unchanged.
- Warp recharge scales with distance: cooldown = selected pace × (0.45 + 0.35 × hexes). The reachable overlay disappears during recharge and returns when ready; recharge does not count as continuous movement or grant a dodge bonus.
- Added a distinct cyan/magenta warp-tunnel effect, departure/arrival gates, magenta cooldown ring, help/rule-summary copy, multiplayer snapshot fields, and structured test-state reporting.
- Verified the actual pointer drag chain end-to-end (3-hex drag relocated instantly, 4.05s cooldown at the baked pace, repeat blocked, reach hidden), 1-vs-3-hex cooldown scaling (2.16s vs 4.05s), cooldown expiry, Real-time march regression, Turn-based mode isolation, multiplayer serialization shape, syntax in all three HTML targets, standard web-game client output, screenshots, and zero browser errors.

## 2026-07-14 — Viewer-owned teleport and laser effects
- Opponent teleport tunnels and projectile lasers are no longer rendered on a player device. Only effects emitted by a squad controlled on that device draw; AI-vs-AI spectators with no owned seat still see everything. Damage, shot resolution, hit feedback, and synced movement are unchanged.
- Replaced the shared 24-shot hard eviction with pressure trimming at 96 effects that discards resolved enemy display history first and never removes unresolved rounds. Enemy volume can no longer evict a player's still-flying laser or silently cancel its pending damage.
- Verified controlled own/enemy/both render passes: own shot 3 strokes, enemy shot 0, combined 3; own warp 10 strokes, enemy warp 0, combined 10. A 100-round unresolved queue stayed intact; mixed pressure retained all 90 owned unresolved rounds. Screenshot review showed only the cyan owned laser/effect, standard web-game client passed, and browser console stayed clean.

## 2026-07-13 — App Store v1.0 prep (solo launch, MP deferred to 1.1)
- Decisions (Ian): v1.0 = single-player only, multiplayer deferred to 1.1; price = FREE at launch; legal pages created + hosted.
- Multiplayer hidden for v1 via `const RELEASE_HIDE_MP=true` — gates openMpSheet + applyRoomFromUrl + hides #mpChip and the Room nav button. Whole MP stack stays in code; flip false for 1.1. NOT propagated to the web/lanes snapshot (browser build keeps MP).
- Legal pages LIVE on GitHub Pages (cascadeian repo, root): privacy.html + support.html (HTTP 200 verified). URLs in store/listing.md.
- store/: privacy.html, support.html, listing.md (full ASC copy — name/subtitle/description/keywords/promo + age-rating answers [→9+], App Privacy [Data Not Collected], review notes, screenshot specs).
- Export compliance already set (ITSAppUsesNonExemptEncryption=false). Build bumped 62 -> 63 (MP-hidden). NOT yet uploaded — Ian drives final ASC submit.
- Screenshots: capturing iPhone 16 Pro Max (6.9"=1320x2868) + iPad Pro 13" M4 (13"=2064x2752) from simulator, build 63.
- Remaining for Ian in ASC: age rating, App Privacy, set Version 1.0, paste metadata + URLs, upload screenshots, attach build 63, submit.

## 2026-07-13 — Monetization: Free + one-time Pro unlock (Phase 1 gating + paywall)
- Decision (Ian): v1.0 = FREE download + one-time ~$3.99 Pro unlock (RevenueCat); submission deferred until IAP + onboarding + polish. FREE: real-time vs AI, 1v1, TDM, all classes, arenas M/L. PRO: turn-based, CTF/Raid/Zomboids, FFA/3v3, XL+ arenas, custom squads, feel-dials.
- Phase 1 (gating + paywall, no accounts): `PRO` flag (localStorage hsl_pro) + isPro/setPro/proLocked + PRO_GATES map. Setup-wizard options (format/squad/objective/mode/board) show a 🔒 + dim when locked; tapping a locked option opens the paywall instead of selecting. Paywall = self-contained overlay (openPaywall/closePaywall) with feature list, Unlock $3.99, Restore, Maybe later. Dev Pro toggle added to the Experiments panel.
- DEV_IAP_STUB=true: paywall Unlock/Restore unlock LOCALLY so gating is testable now. Phase 2 replaces purchasePro/restorePro with RevenueCat and sets DEV_IAP_STUB=false. MUST be false before submission.
- Not copied to lanes.html/web (web has no StoreKit; web-pro handling = Phase 2 decision, likely unlock-all on the browser promo build).
- Phase 2 next: RevenueCat + ASC non-consumable product; Phase 3 onboarding; Phase 4 polish. localhost only, no ship.

## 2026-07-14 — Phase 5 Rendering Optimization & Core-Kill v5 Polish
- Implemented static board geometry caching (`_bgCanvas` / `_bgCtx` in `renderStaticBoard()`) to cache board hexes, walls, and ring bounds onto an offscreen canvas. Only invalidates (`_bgDirty = true`) when walls are damaged/destroyed or the shrink ring changes, vastly reducing per-frame draw operations.
- Batched fog overlay paths in `drawWorld()` into a single `ctx.fill()` / `ctx.stroke()` loop instead of individual per-hex state changes and draws.
- Polished Core-Kill v5 visuals: added `coreKillFx` array tracking armor shard ricochet rays (`rray`) when armor shards shatter and core strike beams (`cray`) when cores are directly penetrated or destroyed.
- Enhanced peeking line-of-sight indicator (`drawPeekEdges()`): when braced against hard/soft cover, the unit displays a clear blue/cyan dashed sightline showing where its weapon cone projects around the cover edge.
- Synced web assets to iOS (`npm run ios:sync`) and deployed native build directly onto physical **ianPad** (`iPad Air 11-inch (M3)`) via `devicectl` alongside the simulator build for real-device testing.

## 2026-07-14 — Trooper fire SFX
- Added the supplied pistol, plasma, and cinematic shot samples to the packaged app and mapped randomized variants to all six trooper weapon classes.
- Fire audio is decoded after the first user gesture for iOS compatibility and plays once per trigger pull in both real-time and turn-based combat, avoiding stacked full-length samples for burst and shotgun pellets.
- Fixed an intermittent startup blank screen in the newly merged bunker generator: it passed a 12-step aiming direction into the 6-direction hex neighbor table. Bunker placement now derives a true adjacent-hex direction.
- Fixed Capacitor-native SFX loading: bundled `capacitor://` responses report status `0` despite carrying valid audio data, so the loader now accepts that native success case. Physical-device console verification decoded all 11 samples.
- Added polished shot-outcome cues from the second supplied batch: two short trimmed armor cracks for ordinary hits, a heavier trimmed shatter for destroyed armor/downed troopers, a quieter whizz for misses and dodges, and a subdued crack for wall strikes. Outcome cues are throttled across dense volleys so pellets remain readable instead of stacking into noise.
- Fixed aim/laser disconnect ("blue line and laser do not relate"): unified `aimAngleOf` so both the blue peek line and red laser use the exact same angle during live user aiming (`u.aimA`), and projected the red laser from `muzzleOff(u)` so both lines start at the muzzle and travel along identical rays. Also cleared stale drag angles when settling onto discrete lanes.
- Added full-screen landscape dock layout (`#dock` flanked on right or left thumb with persistent dock-side toggle, select-squad/multi-select buttons, deselect button, and quick-flip on tapped selected unit).
- TestFlight build 66 uploaded and processed as `VALID` / `APP_STORE_ELIGIBLE`, carrying the synchronized aiming, landscape controls, trajectory updates, miss-damage and wall-push fixes, and all 15 bundled SFX.

## 2026-07-14 — Main defaults and first gameplay-polish pass
- Changed the fresh-install arena from Pro-locked XL to free L, so a new player no longer begins setup on a selected option they cannot deploy.
- Reworked the phone setup banner into a compact horizontal action card and made the selected dock card fit/reveal itself automatically. Guard, Suppress, and Flip now remain reachable without a blind horizontal scroll.
- Fixed far-field Guard and Suppress taps being consumed by the generic aim-drag release path; both armed lane commands now apply and disarm correctly anywhere on the battlefield.
- Added an overflow-aware setup-wizard scroll hint, cleared the stale setup/pause event when Wave 1 starts, and fixed the bounding-role comparison that made every squad member take the advancing role.
- Kept manual aim authoritative during auto-evade, reduced redundant auto-fire scans to once per simulation step, made teleport taps aim while drags warp, tightened passive 360-degree awareness, and hid opponent-only cyan peek guides.
- Verified fresh defaults, wizard overflow, phone setup/dock geometry, Guard/Suppress, realtime move + pause/resume, regroup/ready into Wave 2, alternating bounding roles, turn-based move/AP/turn advance, teleport tap-to-aim + drag-to-warp, syntax, standard web-game client state, desktop/mobile screenshots, and zero browser errors.

## 2026-07-15 — Corner deployment and first-battle guidance
- Added team-colored corner deployment zones: two- and three-team matches use 19-cell large hexes; cramped/high-player arenas automatically use non-overlapping 7-cell zones. Setup movement is restricted to the owning squad's zone, and all deployment cells stay clear of walls and bunkers.
- Added host-authoritative online deployment plus per-team `SETTING UP`, `READY`, and `AUTO` cues. Hotseat and multiplayer now wait for every human commander and launch automatically when the last squad readies; moving a readied trooper clears that team's ready state.
- Added numbered setup instructions, a persistent MOVE/AIM/FIRE field key, expanded How to Play deployment directions, and a dismissible first-battle coach that advances from movement to aiming to crossfire tactics.
- Verified all 25 format/board combinations, solo and hotseat launch, sequential turn-based handoff, multiplayer deployment rejection/acceptance and snapshot round-trip, readiness auto-start, onboarding progression, standard web-game client output, desktop/phone visuals, syntax, and zero browser errors.

## 2026-07-15 — Shotgun muzzle-port fix, wall-shot cleanup, TestFlight build 72
- Fixed the shotgun pellet fan: it was splattering from the hex center while the silhouette's muzzle port sat on a bent-barrel facet. Pellets now fan out from `muzzleOff(s)` like burst rounds do, so the spread visibly leaves the same rim dot the body art shows.
- Fixed shot tracers hitting a wall: they used to freeze fully-drawn at the impact point until the shot's full nominal (unclipped) travel time elapsed, then fade over another 900ms — reading as "sits there for a second, then disappears." The tracer now stops drawing the instant it reaches the wall; the existing wall-impact spark still plays as the hit cue.
- Synced `index.html`/`cascade-lanes.html` back to `app/www/index.html` (deployment zones, coaching tips, and the above fixes had only landed in the app source).
- NOTE: the local `app/ios/` project (gitignored) had gone stale at build 66 while ASC's real history had already reached build 71 (uploaded 2026-07-14 by a prior session, never recorded here). A first upload this session mistakenly reused build number 67 (a duplicate) before this was caught; check ASC/email for any duplicate-binary rejection on that attempt. Corrected and re-shipped as build 72 — always confirm the real max via `fastlane ios asc_build_status` before bumping `CURRENT_PROJECT_VERSION`, don't trust the local file.
- TestFlight build 72 uploaded via `fastlane ios ship_upload`, carrying the corner-deployment/coaching-tip pass plus the shotgun and wall-tracer fixes.

## 2026-07-16 — Audio (music/SFX/voice), mortar rework, hit-model + camera/UI polish, TestFlight build 79
- **Audio.** Added an 8-bit soundtrack (Suno tracks in `app/www/sfx/music/`, shuffled menu/game playlists via `MUSIC_MENU`/`MUSIC_GAME`), robot voice barks (`app/www/sfx/voice/`, `VOICE={hurt,hit,kill}` — grunt on getting shot, taunt on landing a hit, one-liner on a kill; 0.75s global cooldown + per-call probability), and three live FEEL DIALS: `musicVol`/`sfxVol`/`voiceVol`. All dialed to "barely noticeable" defaults (0.06/0.28/0.3) — ambient, not loud. Shots also fade with distance from the camera (`sfxDistMul`). NOTE: `sfx/music/` is ~89MB (17 songs × 2 variants) — TRIM to favorites before App Store submission; fine for TestFlight.
- **Mortar rework (cascade-style).** No longer instant-splash. The shell lands → CHARGES the hex (glow + blink, ring tightening) for `MORTAR_CHARGE_MS` → BURSTS: `MORTAR_CORE_DMG`=6 to the burst hex, `MORTAR_SPLASH_DMG`=1 outward. New `mortarCharges` state + `mortarChargeTick`/`mortarBurst`/`drawMortarCharges`, MP-synced.
- **Hit model = precision only.** In shard-armor mode the facing axis (flank/back-guard) no longer biases the hit ROLL — the % is pure precision; positioning's payoff is entirely the shard geometry (a flank lands the bare rear facet = clean core-kill). No more double-dip.
- **Enemy bolt visibility.** Opponent tracers now render when they enter your team vision (streaking into your cone / hitting your trooper); still hidden flying through fog.
- **Camera / canvas.** Canvas now scales UP to fill the viewport (was stuck at native res, tiny on desktop). Desktop/web crop-to-fill + camera clamp so the arena fills the frame with no off-board void (gated to fine-pointer + wide AR; phones unchanged).
- **Objectives / end card.** Raid respawns now at mid-map (not on your token). Walls 3× sturdier (`WALL_HP` 15→45). TDM winner = most kills (fixes mutual-wipe). End card + live ESPN scoreboard now name the game mode; the card reveals the winner + kill scoreline.
- Build 79 via `fastlane ios ship_upload` (ASC real max was 78; MP still enabled for phone-to-phone TestFlight testing — `RELEASE_HIDE_MP` MUST flip to true before App Store review).

## 2026-07-16 — Turn action ledger, coaching, and dock-left HUD clearance
- Added a top-left turn ledger that shows the live team action pool and records moves, shots, wall pushes, and free sight-setting in both sequential and simultaneous turn styles. Undo restores the ledger alongside the board and refunded action.
- Extended the compact coach with turn-specific guidance for the first action, free sight lanes, remaining actions, spent troopers, Next, and End.
- Turn-based stun now costs the affected character exactly one turn: reaction-fire stun ends their current turn, while an off-turn stun locks their next one. Stunned troopers have no move/fire/sight commands, retain the team's shared action pool, show stun stars plus a `STUNNED · turn lost` dock state, and recover on their following turn. The state is preserved by undo/planning snapshots and multiplayer sync.
- Moved the phone ledger below the ESPN row and shifted the phase/wave pod, ledger, and ESPN scoreboard clear of the left landscape control rail.
- Browser QA at 390×844 verified a tap on a Rose Burst fired immediately and changed the ledger from 4/4 to 3/4 with no console errors. Landscape geometry at 844×390 showed zero dock overlap for the phase pod, ledger, or ESPN bar.

## 2026-07-16 — Stun-lock and knockback-toggle correction
- Prevented turn-based stun from stacking or refreshing while a character's one lost turn is pending or being served, so repeated hits during that window cannot create a permanent stun loop. Recovery also clears the paused turn-based shake effect so the character no longer looks stunned afterward.
- Made `Blast knockback: Off` authoritative for every forced-shot movement path, including mortar bursts, suppressive fire, and charging-hit repel; death shockwaves were already gated.

## 2026-07-16 — Home-screen commander briefing
- Added a three-step first-run onboarding over the home screen: command and automatic fire, battlefield color language, and crossfire tactics. The briefing can be skipped, navigated with buttons, keyboard arrows, or touch swipes, and ends directly in Battle Setup.
- Persisted completion in `hsl_onboarding_v1`, renamed the home Rules tab to Guide so the briefing can always be replayed, and kept the full How to Play manual one tap away from every step.
- Added responsive phone, short-landscape, and reduced-motion treatments. Verified first-run display, Next/Back/Skip, saved completion, Guide replay, full-manual handoff, final Battle Setup transition, 390×844 and 844×390 layouts, the standard web-game client, and zero browser errors.

## 2026-07-16 — Simple visual How to Play
- Replaced the visible wall of rules and stat tables with a one-screen, three-picture quick start: pick a trooper, tap green to move, and point at the enemy to build crossfires. All visible guide copy is plain text with no emojis.
- Renamed the onboarding link to `Simple how to play`, added plain-text Close and Got It actions, and kept the old detailed reference hidden from the player rather than presenting it during first learning.
- Verified the guide fits at 390×844 without scrolling, scales to desktop, contains no visible emoji code points, closes from both actions, and produces zero browser errors.

## 2026-07-17 — Fix invisible units (shard beings not drawn)
- Regression from d05259c (lobby dummies): the gray-dummy `// dummies render gray…` note was added as an inline `//` comment in the MIDDLE of the single physical line that is the unit-render loop (draw-loop line ~2517). A `//` comment runs to end of physical line, so it silently commented out the rest of that line — `ctx.fillStyle`, the shadow ellipse, the selection rings, AND the `drawUnit(...)` call itself. Units stopped rendering as shard beings in setup AND combat; only selection ring + aim laser + cover nubs showed. The loop still ran and everything after the line's `}` (HP bars etc.) executed, so no error was thrown — which made it look like the draw loop was skipping units when it was actually skipping the draw call.
- Fix: converted that inline `//` to a bounded `/* … */` block comment so it no longer swallows the remainder of the minified line. Applied to the App trio (app/www/index.html, index.html, cascade-lanes.html). lanes.html was unaffected (stale web snapshot predates the dummy logic; no `//` there).
- Verified live: `drawUnit` goes from 0→6 calls per frame; MG/BR/etc. shard silhouettes render again on the deploy board. (Browser served a cached copy first — needed a cache-buster reload to pick up the fix.)
- Gotcha for this repo: because the whole game is minified onto very long single lines, an inline `//` comment ANYWHERE except the true end of a logical line will comment out live code. Prefer `/* … */` for any comment that isn't at the end of its physical line.

## 2026-07-17 — Multiplayer presence pass (premium feel: "who's still connected")
- Reframed a vague "MP feels janky" into the real complaint: you can't tell whether the other players are still connected. The data existed (host tracks each `conn._lastRecv`, guest tracks host-link freshness + rejoin state) but the only in-match display was a dumb `liveIndicator` count; drops were announced only as a fading chat line and the seat silently flipped to AI.
- Added one host-authoritative presence spine riding the existing 11Hz snapshot: `mpSnap()` now carries `pres[]`, computed by `mpSeatStatus()` (host reads conn recency → live/lag/away/left; guest reads the broadcast array and overlays its own seat + its own host-link via `mpHostLink()` with a live per-second reconnect countdown off the rejoin clock). No new networking; host-authoritative invariant untouched (guest presence path is pure-read, `mpSync` still host-only).
- Four surfaces, all in one visual language: (1) roster-chip status dot + label (`live` / `slow…` / `reconnecting Ns` / `left` / `AI`), kept visible on phones as a bare dot; (2) `liveIndicator` upgraded from "N live" to a real health pill (green "All players connected" / amber slow / crit "X reconnecting Ns"); (3) a prominent self-clearing center banner that only appears while an opponent is actually disconnected, then flashes "✓ reconnected" or "left — now AI"; (4) lobby/handoff polish — host "waiting for opponent" pending card that flips to "✓ connected", plus a green "✓ Connected as <team>" beat when a joiner lands.
- Applied to the App trio (byte-identical). lanes.html (web build) deliberately NOT yet ported — separate `Lanes:` catch-up.
- Verified live via injected mp state: host live/away/left + guest link + 90s→countdown all correct; `mpSnap` carries `pres`; all render surfaces fire without throwing; trio re-parses clean; no mid-line `//` hazard. Known nit: the center banner slightly overlaps the "Set your squad" title during setup (clean during combat) — left as a feel-dial nudge.
- Deferred (separate projects): Game Center transport (iOS-only reliability + native identity, needs a native GKMatch plugin) and in-match motion smoothing (already clock-rebased). Direction chosen: feel-first in JS, benefits web + iOS.

## 2026-07-17 — Lanes: presence pass ported to web build
- Ported the multiplayer presence pass (pres[] snapshot spine, mpSeatStatus/mpHostLink, chip dots, health pill, self-clearing disconnect banner, lobby pending card + join beat) into lanes.html. Its MP plumbing was closer to app/www than the drift note implied, so it was an adaptation not a rewrite: same functions, adjusted to lanes' simpler renderScore (no ESPN bar) and its scorePod/sheet markup. Web build stays open (no RELEASE_HIDE_MP), so presence is always available.
- Verified live on lanes.html: host live/away/left, guest reconnect countdown, snapshot carries pres, all surfaces render without throwing, zero console errors, script parses clean.

## 2026-07-17 — Ship: presence pass out to web + TestFlight (build 82)
- Merged app/mp-presence-pass to main and pushed origin (e6db9cb). Mirrored to the cascadelanes remote.
- Web: deployed lanes.html → cascadeian/lanes/index.html (live GitHub Pages, iankainoa42.github.io/cascadeian/lanes/); verified presence code (mpSeatStatus/renderMpBanner/liveWarn) is live.
- iOS: cap sync, bumped CURRENT_PROJECT_VERSION 81→82 (81 was ASC max), fastlane ship_upload OK (archive 99s / upload 65s, TestFlight-only, no submit). Shipped AS-IS per Ian: MP visible (RELEASE_HIDE_MP=false) + Pro free (DEV_IAP_STUB=true) — an MP-test beta. Ian: "solo-only/MP-hidden" is an old note; MP is now a shipping feature.

## 2026-07-17 — Perf: fix 4-team FFA slowdown (build 84)
- Symptom (Ian): "build 84 is soooo slow with a 4 team ffa."
- Profiled a 12-unit 4-FFA live: updateSim ~2ms, but **draw() = 14.7ms/frame** (blows past the 25ms/40fps budget on a thermally-throttled phone). Method-level attribution: 13+ms was pure JS, all in `drawPeekEdges`→`sightWedges` (per-hex LOS raycast to render partial fog-peek wedges).
- Root cause: `_peekMemo` was a SINGLE-slot cache (`{key,out}`), tuned when only the *selected* trooper drew peek edges. But drawWorld also calls `drawPeekEdges` for **every spotted enemy** — so in a FFA ~12 units each called `sightWedges` with a different key, every call overwrote the one slot → every unit re-swept the whole board's LOS every frame. Cost scaled linearly with unit count = exactly why 4-FFA tanked while 1v1 was fine.
- Fix: `_peekMemo` → per-unit `Map` (keyed by unit index). Each unit memoizes independently; key still bakes pos/facing/simClock-180ms/shrink so it recomputes only when that unit actually turns/moves. **draw() 14.7ms → 0.62ms (~23×)**, verified live.
- Also staggered `tryNotice` (the dominant per-tick sim cost, O(n²) LOS) onto a rotating 1-in-3 schedule; accumulated dt is passed through so spot-timer integration is byte-exact (spotting still ~475–675ms, unchanged). Cuts the always-on vision cost ~3×.
- Verified: spot+fire+peek all functional on reload, board renders all 4 teams' wedges simultaneously, zero console errors. Applied to App trio (app/www + index.html + cascade-lanes.html, byte-identical) AND lanes.html (web). All four syntax-clean.
- Shipped: cap sync, bumped CURRENT_PROJECT_VERSION 84→85 (84 was ASC max), `fastlane ship_upload` OK (archive 100s / upload 65s, TestFlight-only, no submit). App id 6787243724. Flags unchanged from 84: MP visible (RELEASE_HIDE_MP=false) + Pro free (DEV_IAP_STUB=true) — still an MP/perf-test beta, NOT an App Store review submit.

## 2026-07-18 — Portrait 4-FFA polish: camera zoom + scoreboard clip (build 86)
- Ian on TestFlight build 85: perf better, but "this zoom sucks and the scoreboard clips" (4-team FFA, portrait iPhone).
- ZOOM: team camera was pinned to the whole-map view because the reach-box included weapon reach spilling PAST the board edge, so it zoomed out to frame off-board void → tiny board floating in dead margin. Fix per Ian ("frame the potential LOS of a team EXCEPT the outside of the map; never framed outside the map; don't waste space"): (1) clamp the reach-box to the arena bounds; (2) new `zFill` floor = smallest zoom that keeps the whole canvas inside the board (fills the screen, crops empty off-board corners, never letterboxes); (3) `_clampCam` now runs on EVERY device (was desktop-only) so the phone cam pans to follow the squad without ever crossing the map edge. Desktop unchanged (zFill == old desktop viewZoom formula). Full-map toggle still the contain/overview. Verified in Playwright @430×932: team cam 2.49× (was ~1×), zero void leak, board fills height, framed on squad.
- SCOREBOARD: ESPN FFA strip (4 team chips + mode panel) overflowed `max-width:100vw` and clipped (names were also being crushed to 1 char by the flex squeeze). Fix: on phones in a 3+ team FFA, swap full team names for a 1-letter tag (`.enmS`, color dot already carries identity) + tighter padding. Verified: bar 357px in a 430px viewport, no clip, "TEAM WRECKMATCH/KILLS" fully visible.
- App trio only (byte-identical). lanes.html web build SKIPPED — its camera (own iPhone zoom formula) + scoreboard code diverge (stale snapshot per lanes-html-web-build-drift); these don't port line-by-line, needs a separate catch-up.
- Shipped build 86 to TestFlight: cap sync, bump 85→86, `fastlane ship_upload` OK (archive 93s / upload 58s, TestFlight-only, no submit). Flags unchanged. Web (lanes.html) NOT redeployed — camera/scoreboard fixes are App-trio-only this round.

## 2026-07-18 — Camera: contain every visibility circle (build 87)
- Ian on build 86: follow better, but "not every trooper's visibility circle is contained within frame ... create a safe zone that contains all visibility circles and make it as large as possible based on device size."
- Cause: the zFill floor (build 86) could force z ABOVE zR (the contain-all-circles zoom), so filling the board cropped the outer troopers' range rings.
- Fix (one term): z = max(min(zFill,zR), min(zoomMax,zR)) — cap zFill at zR so the safe-zone box (bounding box of every trooper's board-clamped visibility circle) is a HARD ceiling: z never exceeds zR → no ring ever cropped. Still prefers the fill zoom when filling doesn't crop (tight squad); backs off to exactly zR (accepting a little board background at the short edge) once the squad spreads. Verified in Playwright @430×932: clustered z=1.17 and 4-corner-spread z=0.79 both contain EVERY team-0 circle (allFit true, all edges inset), zero console errors.
- App trio only. lanes.html still on its own divergent camera (see lanes-html-web-build-drift).
- Shipped build 87 to TestFlight: cap sync, bump 86→87, `fastlane ship_upload` OK (archive 98s / upload 64s, TestFlight-only, no submit). Flags unchanged.

## 2026-07-18 — Camera: snug squad framing, not weapon-range (build 88)
- Ian on build 87 (annotated screenshot): blue box = current frame (too zoomed out, dead space); yellow box = wanted (snug around squad, omit dead space). "anywhere on the map that a circle is should fit snug within yellow box."
- Cause: the framing box was built from WEAPON RANGE (range×1.55 → a rifle's range-7 ring is ~11 hexes, nearly the whole board), so the "safe zone" ballooned to board size and the camera zoomed way out. Ian's yellow box hugs the troopers + a couple hexes, NOT the far range rings.
- Fix: build the safe-zone box from squad POSITIONS + ~2.5 hex pad (SAFE_PAD), clamp to board, fit snug: z = min(zoomMax, zR). Dropped the zFill floor. A tight squad fills the screen; a spread squad backs off (zR) to keep everyone framed; clamped so it never frames past the map edge.
- Bumped zoomMax default 1.4→2.2 (the "Camera zoom cap" dial — old 1.4 was tuned for the reach-based camera and left the squad too small). The dial now directly controls squad framing tightness. NOTE: Ian's device may have a stale saved zoomMax (1.4 from the 2026-07-13 harvest) that overrides the default — if it still reads loose on device, nudge the Camera zoom cap dial up.
- Verified in Playwright @430×932: position box, z hits the 2.2 cap for a clustered squad and backs off for a spread one; all 3 troopers on-screen; mid-board squad frames snug+centered with even board context; no console errors.
- App trio only. lanes.html web build still on its own divergent camera.
- Shipped build 88 to TestFlight: cap sync, bump 87→88, `fastlane ship_upload` OK (archive 91s / upload 56s, TestFlight-only). Flags unchanged.

## 2026-07-18 — Flexible chrome layout: measured UI insets (build 89)
- Ian on build 88 (screenshot): "the bottom buttons clip the troopers. the menu is clipping. the general top figures and event announcements are poorly placed. they need to be flexible to work on any iphone ipad."
- Root cause (all three symptoms): cameraFrame() used hardcoded canvas-px insets (top 86 / dock 122) that never match real rendered chrome — safe areas, wrapped chip rows, and the canvas backing-store scale (800×1616 canvas on a 430×932 screen ≈1.86×) vary per device. Similarly the setup/regroup toasts used a fixed top (110px) that collided with the wrapped score-chip row (which holds the ⋯ menu), and the event feed used a fixed bottom (88px) that landed on troopers.
- Fix — measure, don't guess:
  1. cameraFrame() now measures actual DOM rects (phasePod, scorePod, espnBar, mpBanner, tbLog, toasts, dock, event feed, coach card, chat) every 250ms and converts CSS px → canvas px through the canvas element's real box. Works on any device/scale/safe-area. Sanity floors prevent a mismeasure from collapsing the frame.
  2. _clampCam() clamps the USABLE FRAME (not the canvas) to the arena — troopers can never be shoved under the dock or top chrome; chrome-covered canvas strips may show bleed/void (covered anyway).
  3. setupBanner/regroupBanner top is set dynamically below the real chip row — no more clipping the ⋯ menu.
  4. Event feed + "?" key pinned flush above the real dock (portrait); feed + coach card count as bottom chrome so announcements never print over troopers. Landscape rail keeps CSS defaults.
- Verified in Playwright: iPhone portrait 430×932 (setup: banner below chips, no ⋯ overlap; troopers 673–766 vs feed 801/dock 839 — all clear; combat same), landscape 932×430 (rail dock, troopers clear), iPad 820×1180 (both phases clear). Zero console errors.
- App trio only; lanes.html divergent as before.
- Shipped build 89 to TestFlight: cap sync, bump 88→89, `fastlane ship_upload` OK (archive 93s / upload 60s, TestFlight-only). Flags unchanged.

## 2026-07-18 — Perf: O(1) ray sampling + fog lane memo (steps toward the thermal gate)
- **`hexAtPoint(x,y)`** — O(1) pixel→hex (inverts `layout()`'s axial transform via `_hexOx/_hexOy`, cube-round, `coordIndex` lookup). **`rayBlocked` now uses it instead of `nearestHex`'s full-board scan** — that scan ran once per ray *sample* and rayBlocked underpins every LOS call (visibleFraction / targetExposureInfo / sightWedges / coverageInfo / tryNotice), making it the hottest loop in the game. Verified exact: 0 mismatches vs nearestHex on all centers + 17.6k random in-board points (hex grid = Voronoi of centers ⇒ bit-identical gameplay). Per-ray `Set` alloc replaced with a consecutive-dup skip (a straight line visits each hex contiguously). `nearestHex` kept for tap input (nearest-even-off-board semantics).
- **`laneHexes` memoized per unit** (`_laneHexMemo`, same 180ms-bucket pattern as `_laneMemo`/`_peekMemo`; key = losHex|facing|faceAngle|hand|moving|`_wallGen`|bucket|shrink). `visibleHexSet` was re-running a full-board `coverageHexes` sweep for EVERY allied unit EVERY frame (and twice for the selected unit — now hoisted). New `_wallGen` counter bumps in `setWall`/`clearWall` **and in `mpApply` when a snapshot's wall layout actually changed** — guests never advance simClock, so the bucket alone would never invalidate there.
- **Benchmark** (M2 Mac Studio Chrome, 4-FFA trio ×4 = 15 units, board 9 = 271 hexes, deterministic seeded RNG, same script before/after): `visibleHexSet` 4.9–5.6ms → **0.19ms warm** (~28×) / 1.2ms cold; `updateSim(25ms)` 5.0–5.8ms → **0.74ms** (~7×); `draw()` 5.4–6.0ms → **0.90ms warm** (~6×). Whole frame (sim+draw) ~10.7ms → **~1.6ms**. 2000-tick soak + draws: zero errors, kills/waves/wall-break invalidation all normal. iPad gains should be proportionally larger.
- App trio synced; lanes.html untouched (stale web snapshot as before). Not yet shipped — needs Ian's manual smoke pass.

## 2026-07-18 — Fix: aim rotation thrashed the lane memos (Ian: "aim rotation slows down the game a lot")
- Root cause: all three lane/wedge memos (`_laneHexMemo`, `_laneMemo`, `_peekMemo`) keyed `faceAngle` at ~1.4° granularity — a rotating aim (player drag OR any auto-tracking unit easing toward a moving target) changed the key EVERY FRAME, so every turn fell back to full-board LOS sweeps. Reproduced: draw() 1.07ms static → 2.48ms rotating (M2; iPad WebView multiplies the base).
- Fix: **hard/soft key split + `LANE_SOFT_MS=150`** in all three memos. HARD (hex/hand/walls `_wallGen`/ring) → recompute immediately. SOFT (facing/faceAngle/180ms bucket) → recompute at most once per 150ms. Display self-corrects to the final angle ≤150ms after a turn settles (verified); combat math never reads these caches.
- After: rotating frame 0.97ms == static frame 1.0ms — rotation now costs nothing extra. 2000-tick soak clean. Trio synced, rebuilt + relaunched on iPad Pro 13 sim.
- Rule for future memos in this file: never key a cache on a continuously-eased value (faceAngle) without a rate limiter — split hard state from soft state.

## 2026-07-18 — "So much slower / couldn't do anything": investigated hands-on in the sim; current build healthy; perf HUD dial added
- Drove the actual iPad Pro 13 sim install end-to-end (PLAY → deploy → START BATTLE → combat → aim orders): inputs land, wave clock tracks wall time 1:1, troopers march/track, zero WebView JS errors in the native log. Could NOT reproduce a slowdown on the current (soft-key-gated) build.
- Best explanation: the slow session was the FIRST perf build (pre-aim-fix). Its angle-keyed memos thrashed not just on player aim — every auto-tracking trooper eases faceAngle every tick, so that build ran full LOS sweeps essentially the whole time units were engaged. The hard/soft gate fix replaced it on the sim ~20min later.
- Added **Perf HUD** experiments dial (`EXP.perfHud`, default off): live `SIM ms · DRAW ms · fps` EMA painted on the board — flip it on whenever the game feels slow so the numbers say which half is hurting. Trio synced, rebuilt, reinstalled, relaunched.

## 2026-07-18 — THE real slowdown: rAF double-registration leak in loop() (pre-existing, SHIPPING in build 89)
- Ian's Perf HUD screenshot was the tell: SIM 0.2ms · DRAW 1.2ms yet 31fps — JS nearly free, frame time vanishing BETWEEN frames.
- `loop()` registered `requestAnimationFrame(loop)` TWICE per drawn frame: the top registration (added with the FRAME_MS cap so early-returns stay scheduled) plus the original trailing one that was never deleted. Pending callbacks grew +1 per drawn frame FOREVER → after minutes of play, thousands of loop() dispatches per display frame. Every session degraded over time; short fresh-page benchmarks never caught it.
- **Measured live:** 10,305 rAF registrations/sec, tripling to 28,820/sec within 20s. After the 1-line fix (delete the trailing rAF): 27/sec, exactly 1.01 registrations per dispatch.
- This bug SHIPS in App Store build 89 (arrived with the frame-cap thermal rewrite) — very likely the real "phone is hot after a while" driver. `lanes.html` web build does NOT have it (still the old single-registration loop). Ship a build 90 with this + the LOS perf batch soon.
- Trio synced, rebuilt, reinstalled, relaunched on the iPad Pro 13 sim.

## 2026-07-18 — Shipped build 90 to TestFlight (the leak-fix build)
- `fastlane ship_upload`: archive 103s, upload 76s, ASC processing → VALID. Bump 89→90 (pbxproj only — app/ios is git-ignored).
- Carries: rAF double-registration leak fix (the "unusable after minutes" bug live in ≤89), O(1) LOS rays, lane memos + rotation soft-gate, Perf HUD dial, re-harvested audio dials (.05/.12/.1). freeAim stays ON (Ian's call at the ship gate; the sim's freeAim:false was situational).
- TestFlight-only as always — no App Store review submission; v1.0 submit remains a separate decision (DEV_IAP_STUB must flip false first).

## 2026-07-18 — Feature batch: audio lifecycle/mute, Duo/Quad squads, Red Rover overhaul
- **Audio**: `visibilitychange` now pauses `bgm` + suspends the AudioContext when the app backgrounds (Ian: "music continues to play even when I close the app"), resumes on foreground. Added an onscreen speaker button in the battle HUD (`#muteBtn`) opening a popover with a mute-all toggle + live Music/SFX/Robot-voice sliders (mirrors the FEEL DIALS values, `hsl_muted` persisted separately from `hsl_tune` so mute doesn't clobber the saved dial levels).
- **Squads**: added **Duo** (2: rifle+burst) and **Quad** (4: rifle/burst/SMG/shield) presets alongside Trio/Fireteam/Breach/Custom — generic `squadSlots()`/deploy-zone code needed no changes, sizes are unconstrained.
- **Red Rover overhaul** (Ian): default win target 11→6 (`TUNE_DEFAULTS.rrTarget`, all `||11` fallbacks updated). Defense no longer respawns mid-round — one life per side per round now, matching offense (removed `RR_DEATH_MS`/the reform tick; both in-game guidance strings updated to match). New **`rrCornerSlots()`**: corners re-drawn every round — defenders cluster into consecutive corner slots (favoring each other), offense draws whichever open slot sits farthest from that cluster, and up to 10 re-rolls avoid repeating the exact adjacent pairings from the previous round (tracked via `rr.lastAdj`). `buildDeploymentZones()` now takes an optional slot override so this plugs in without touching the WRECK/CTF/Raid/Zomboids corner path. Verified in-browser: 2-5 team sweeps show defenders always mutually adjacent and isolated from offense (except the unavoidable 5-defender/6-slot squeeze), rrTick no longer revives a killed defender, rrNextRound reshuffles corners + rotates offense + revives everyone.
- Trio synced; verified via headless syntax check + live Playwright function calls, then built/installed/relaunched on the iPad Pro 13 (M4) simulator — Duo/Quad show correct subtitles ("two-man·2"/"mid-size·4", added to `CARD_SUBS`), mute popover opens with real device-saved TUNE values and closes on outside tap without eating game input, Perf HUD still reads ~0-1.7ms SIM/DRAW at the 30fps cap (leak fix from build 90 holding). lanes.html untouched (stale web snapshot, per convention). Not yet shipped.

## 2026-07-18 — Red Rover feedback pass + mute button simplified
- **AI runner targeting fixed** (Ian: "AI was just targeting my end zone, not equally amongst end zones"): new `rrAssignTargets()` round-robins each offense trooper onto a specific defending team at round start, so runners spread across every end zone instead of all chasing whichever is momentarily nearest (which skewed toward one team once corners cluster). `rrTargetZoneHex(u)` replaces the nearest-hex call site, pathing to the nearest door into the ASSIGNED team's zone specifically.
- **Corner spacing**: tried widening the gap between clustered defender corners (Ian: "a little too close together") but on the 6-corner hex system, any looser-than-adjacent spacing for the common 2-defender case ties the offense's distance to the cluster exactly — it stops being "closer to each other than offense," not just looser. Reverted to adjacent/tight clustering (the behavior already confirmed correct); genuinely widening this needs a finer corner system (e.g. 12 slots — corners + edge midpoints), not attempted this round.
- Round length +30s: `rrHoldS` 60→90.
- **Mute button simplified** (Ian: "hard to lower the volume, only muting completely seems right, remove slider, and just mute on or off is fine"): deleted the volume-slider popover entirely (`renderAudioPop`/`toggleAudioPop`/`#audioPop`) — `#muteBtn` now directly toggles mute on tap, no intermediate panel.
- **Zero emoji symbols** (Ian: "i want zero emojis as symbols, either find a new icon or use the word"): mute button now reads "SOUND"/"MUTED" as plain text instead of 🔊/🔇 emoji icons.
- Verified via Playwright: round-robin target distribution confirmed spread across defenders over 4 consecutive rounds, corner distances back to defDist=1 (tight cluster), rrHoldS=90/rrTarget=6 clean defaults, mute toggle text-only with zero console errors. Trio synced, rebuilt, installed on iPad Pro 13 sim (build succeeded) — on-device tap-through verification was blocked by a simulator input-injection stall (taps stopped registering even after a full simctl shutdown/boot cycle); this is a simulator tooling issue, not an app regression, since the same build's logic was independently verified in-browser. Ian should smoke-test on the actual sim/device.

## 2026-07-18 — Shipped builds 91 + 92 to TestFlight; MP confirmed for v1, chat converted to preset-only
- **Build 91**: today's earlier batch (audio lifecycle/mute simplification, Duo/Quad squads, Red Rover overhaul — round-robin AI end-zone targeting, tight corner clustering, no mid-round defender respawn, rrTarget 6, rrHoldS 90). Archive 104s / upload 69s, ASC VALID.
- Asked "how close to App Store submission" — audit found: `DEV_IAP_STUB` still true, `RELEASE_HIDE_MP` still false (was flagged as a blocker under the OLD "solo-only v1" plan), `freeAim` still carries its unresolved "REVISIT before review" comment, no `ship_submit` fastlane lane exists yet, and today's whole batch hadn't had a hands-on pass.
- Ian: **MP is in v1** — settles the direction for good (the "solo-only"/"MP deferred to 1.1" notes were stale). That reframes `RELEASE_HIDE_MP=false` as intentional, not a blocker. The one real review-blocking consequence: the room chat (`mpChatInput`, free text) has zero moderation — Guideline 1.2 UGC risk. Ian's call: cut free text entirely, preset lines only.
- **Build 92**: replaced free-text chat with `QUICK_CHAT` — a fixed 8-line whitelist (GG / Nice shot! / Regroup / Need backup / On my way / Well played / Thanks! / Sorry!) rendered as tap buttons (`renderQuickChat`). `sendQuickChat`/`chatReceive` both check the whitelist — receive-side check matters most, since it stops a tampered client from broadcasting arbitrary text to other real players, not just what App Review would see. Verified in-browser: preset buttons render correctly, a non-whitelisted string passed directly to either function is silently dropped, whitelisted messages flow normally, zero console errors. Archive 73s / upload 68s.
- Found `app/ios/App/App/Info.plist`'s CFBundleVersion sitting at a stale literal (84) independent of pbxproj's CURRENT_PROJECT_VERSION (91/92) mid-session — set both explicitly before the build-92 upload; see [[app-store-v1-prep]] for the full gotcha writeup.
- Remaining before an actual App Store *review* submission: `DEV_IAP_STUB` decision, `freeAim` decision, a `ship_submit` lane needs scaffolding, and Ian should play the build-91/92 batch for real (Red Rover round-robin targeting + the new quick-chat) before it's submission-quality.

## 2026-07-18 — Board less-noise pass + SMG core-kill bug fix
- Ongoing "more about the game / less battlefield noise" visual pass (all pure draw(), synced across the App Store trio; lanes.html untouched):
  - **Green movement boundary** dimmed (110,255,180 @ .65-.95a + shadowBlur10 → 120,230,170 @ .34-.5a + shadowBlur4).
  - **Kill-zone crossfire tile** fully reworked: killed the filled+glowing hex; now two TRANSPARENT triangle outlines stacked into a hexagram (up-tri hex-corners 0/2/4 + down-tri 1/3/5, cuts the hex into 6) — Ian pointed at the enemy-coverage triangles as the reference ("transparent shapes, double-stack, maybe double lines"). Tiered by overlap: 2 lookers = one hexagram; 3+ = a second nested hexagram (double rails) + alpha jump .34→.52→.70 + thicker line, so a 3-way crossfire visibly outranks a 2-way ("should look one step above").
  - **Cooldown rings → shard underglow**: deleted the two fat hexProgress perimeter arcs (gold move / magenta warp / orange fire); replaced with a soft under-the-feet glow that brightens toward ready (two stacked ellipses, no gradient/shadowBlur alloc — cheaper). Both cooling → shows only the one closest to ready. Ready unit shows nothing.
  - **Selected white ring** moved HEXR*.66 → .96 so shards render fully inside it instead of poking through the being's silhouette gaps; softened 2.5w/.75a → 2w/.7a. Group ring nudged out too.
  - **Brace highlight chilled**: gold wall bars .9a/3.4w → .5a/2.2w, corner pip dimmed.
- **SMG core-kill bug** (Ian: "the MG guy can shred armor off but can't kill"): the resolver gated coring on `s.type!=='shotgun'` — a stale nerf from the 3-pellet-shotgun era. As the reskinned 1-dmg rapid SMG it just made the weapon unable to FINISH from a fixed angle (strips entry facet naked, then can't core the open facet or reach far shards → stuck). Changed `canCore=true` for all weapons (the ray model already says a bare facet = dead). SMG still chews entry plate + body first — verified it now kills in exactly 3 same-facet hits across repeated trials. This is a `shotgun`-key balance decision worth remembering: don't reintroduce the shotgun-can't-core exclusion. See [[board-visual-noise-language]].

## 2026-07-18 — Uncapped teleport (draw-any-distance, accelerating recharge)
- Ian: teleport shouldn't be distance-capped — warp as far as you draw the line, but the recharge grows "longer and longer" (super-linear, not quite exponential), and that removes the green reach marks entirely.
- `performWarp`: dropped the `rtMoveRange` path truncation (warps the full per-step-validated drawn route). Recharge `tempoMs*(.4 + steps*.28 + steps^2*.05)` — 1-3 hex hops ≈ prior feel, cross-board blink = 15-25s downtime. Verified per-hex cost accelerates (1hex 1.6s → 3hex 3.8s → 5hex 6.9s → 7hex 10.8s @ tempo 2250).
- `extendPath`: teleport-live pcap raised from `rtMoveRange+1` to full-board so the drawn line can run the whole map; march/TB/setup caps unchanged.
- `refreshReach`: builds NO reachMap in live teleport (`teleLive = teleportOn() && !mustMarch && phase!=='setup'`) → green marks gone; you draw a line to warp, tap still aims. Green persists for setup deploy, marching objective-carriers (CTF/RAID/RedRover), and turn-based.
- AI unaffected — `aiMove` only ever slices 2-hex paths into `performWarp`, so bots stay bounded; host-authoritative MP path unchanged. See [[movement-and-combat-feel-rules]].

## 2026-07-19 — /gap-audit fast lane: paywall truthfulness, MP gating, stale manual, emoji purge
- Ran a new `/gap-audit` skill (4 parallel lens agents: first-run flow, UI surface, completeness, value/retention). UI-surface lens never reported — tap targets/truncation/contrast remain UNAUDITED. Full report kept out of the repo (scratchpad).
- **Restore Purchase no longer lies** (`restorePro`): `closePaywall()` + "Purchases restored." ran unconditionally after the try/catch with no `isPro()` check — a player who never bought, or who hit a store error, saw the paywall close and a success message while everything stayed locked. Now branches on `isPro()`: success only if actually Pro, else "No previous purchase found on this Apple ID." or a store-unreachable message. Also killed the silent dead-end when RevenueCat is unavailable and `DEV_IAP_STUB` is false (function used to fall off the end with no message at all).
- **MP is now actually Pro-gated** (Ian, settled: "i want it in v1, but people need to pay for mp when its on and it should be gated"). The paywall has sold `⬡ Multiplayer` since b6da229 but `PRO_GATES` had no `mp` key and no MP entry point ever called `isPro()` — every free player already had full host/join. Added `isPro()` gates at `openMpSheet` (the one choke point covering chip/Room nav/invite-link/reconnect) plus defensive checks in `mpHost`/`mpJoin`; all divert to `openPaywall('mp')`. Verified: free player gets the paywall, Pro player reaches the room sheet.
- **`RELEASE_HIDE_MP` comment rewritten.** It still said "MUST FLIP BACK TO true before submitting v1.0 to App Store REVIEW" — void, and dangerous: a future editor would have stripped MP from a build meant to ship with it. The UGC risk it named was closed by preset-only QUICK_CHAT in build 92. Flag stays `false` and is now documented as a kill-switch only; gating lives in `isPro()`. To exercise MP without buying, use the PRO dev toggle in the Experiments panel.
- **In-app manual re-synced to the live tables** — it described a game that no longer exists: "Standard (7, the default full roster)" (dropped 2026-07-17), Trio as "Sniper, Shotgun, Burst" (real: shotgun/rifle/burst), "Pick a loadout in Advanced rules" (Squad is a top-level step), "CTF is still available in Advanced" (Objective is top-level, and CTF is Pro). Onboarding's "Start in real-time" pointed at a Mode option that is commented out of the picker — reworded to name Teleport/Turn-based, since teleport IS the real-time mode now (Ian).
- **Zero emoji as UI symbols** (Ian: "remove all emojis and replace with appropriate symbols") — the 2026-07-18 mute-button pass missed several. Replaced: `🔒` on locked cards (the wcard variant already renders a "Pro" sublabel, so the glyph was pure redundancy; the plain-option variant now reads " · PRO"), `⚠`→`▲` ×13 in MP/status strings, `⚙`→`⬢` (Arena nav), `🟢/⚪`→`●/○` (experiments toggle), and dropped `💬`/`🧪`/`🎛` where the button already carries the word. Remaining glyph set is all monochrome geometric: ▲▶▸▼○◌●★✓✕✦❚⟩⟳⬡⬢ — nothing with emoji presentation.
- **Dead dials removed**: `coreHitMul`/`armorBreak` had zero reads and no slider (superseded by shard geometry — see the comment at the shard-armor resolver). They were still round-tripping through saved `hsl_tune`.
- Verified: `node --check` on the extracted script clean; live browser run — free/Pro MP gates both behave, restore path messages correctly, all four copy fixes present, 6s real-time match runs with combat clock 1:1 (5968ms/6002ms), units moving, kills registering, zero console errors. Trio synced (identical md5); `lanes.html` untouched per convention. NOT yet built to sim or shipped to TestFlight.

## 2026-07-19 — AI skill presets + a service record that outlives the session
Both from the `/gap-audit` High list; Ian picked them off it directly ("ai difficulty and the stats").

- **AI skill: Recruit / Regular / Veteran** (`AI_SKILL`, `aiSkill()`, `aiSkillOf(team)`). There was no difficulty control at all — one global `TUNE.aiCmdMs` and every match forever was the same bot, which matters most because solo *is* the whole free experience.
  - **Deliberately not the hit roll.** Hit % is precision-only in the shard model; a smarter bot has to earn kills through bandwidth and reaction, never a fudged die. Four levers, all AI-only (`aiSkillOf` returns null for human seats, so your troopers and every multiplayer game are untouched): `cmd` scales the command gap, `burst` caps orders issued per tick (the old hard-coded `issued<3` is Regular), `react` scales the post-spot reaction beat, `spot` scales how long it must hold you in view before it may fire.
  - **Regular is all 1.0 on purpose** — it *multiplies* `TUNE.aiCmdMs` instead of replacing it, so Ian's dialed feel value stays the baseline and difficulty scales around whatever he last tuned. Re-harvesting his dials still works exactly as before.
  - Measured over 5s of real combat: Recruit issued 4 AI orders, Veteran 16 — 4× the re-tasking bandwidth, which is the axis the original `aiCmdMs` comment already identified as the AI's real edge.
  - Lives on the **Squad step**, beside the Human/AI seat picker — the row you want next to "who's AI", and the step with room to spare (Format was the one that scrolled). Persists to `hsl_diff`, validated against `AI_SKILL` on load.
  - **Hidden in turn-based, not greyed.** The levers it drives are real-time; TB runs its own `tbAITurn`/`tbSimAIPlan` path that reads none of them. **Known gap: turn-based still has exactly one difficulty.**
- **Service record** (`hsl_record_v1`) — the first thing in this game that survives a session. Every other saved key was a setting or a cosmetic; nothing remembered that you had *played*, so session 10 looked identical to session 1. Games/W/L/kills/troopers-lost/best-wave/streak, local and device-only — no account, no leaderboard, nothing uploaded.
  - One quiet muted line under the wordmark (`12W · 8L · 47 KILLS · BEST WAVE 5`), **hidden entirely at zero games** so a first-run player still gets the clean home screen. Full breakdown + a two-tap **Reset record** in the Guide panel (two-tap arm, not `confirm()` — a native modal blocks the whole webview under Capacitor).
  - **Zomboids is excluded from W/L on purpose**: it is endless and always ends in OVERRUN, so counting it would bury a real win record under guaranteed losses. It contributes games/kills/best-wave instead.
  - **Written once per match via an `S._rec` flag.** `showBanner()` is not single-shot — `checkWipe`/`checkFlag`/`checkRaid`/`rrTick` all call it, and an MP joiner calls it again on *every* host snapshot carrying `S.over`, which would have ticked the record up once per network frame for as long as the results screen stayed open. Verified: 3 back-to-back `showBanner()` calls = 1 recorded game. Spectating an all-AI match records nothing.
- **`renderStatsRef()` had no caller anywhere in the file** — the Guide panel's weapon reference table has been silently blank since it was written, with the markup reserving space for it. Called once at boot; now renders (~2.4KB).
- Verified: `node --check` clean; live browser — control renders on the Squad step only and hides on every step in turn-based, survives reload via `hsl_diff`, junk key falls back to Regular, corrupt record blob yields no NaN (per-key numeric validation, not a blind spread), reset clears both surfaces and storage, 4s real match with the combat clock 1:1 (3967ms/4001ms), zero console errors. Test-only localStorage keys removed from the profile afterward. Trio synced (identical md5); `lanes.html` untouched. NOT yet built to sim or shipped to TestFlight.

## 2026-07-19 — Live armor ring (branch `exp/live-armor-ring`, EXP `liveArmor`, OFF by default)

Ian: *"freely rotating 'alive' armor shards... they rotate freely like they are on a bearing... every trooper would be the same bullet wise, the outer shards can rotate to protect you from whichever direction your getting shot."* Experiment branch only — **nothing on `main`, nothing in the trio, `lanes.html` untouched.**

- **The outer plates come OFF the class silhouette.** With `liveArmor` on, every trooper wears the SAME uniform **12-slot ring** on a free bearing (`u.ring={a,mask,stall,snap,th,iv}`), and the class silhouette contributes **inner body shards only**. Armor-shape luck is gone from matchups by design — class identity is now the inner body + the weapon. `mask` is keyed by **ring slot**, deliberately *not* by art slot (`u.al`), because the ring is not attached to the drawing.
- **Idle drift + snap** (Ian's pick over continuous tracking and over predictive lead-aiming). Calm = a slow directionless drift; on taking fire the bearing waits `ringSnapMs`, then swings the nearest **intact** plate onto the threat bearing at up to `ringSpin` deg/s. Only intact plates are candidates, so a chewed ring has less it can present and the broken slots are forced to face *somewhere*.
- **Three counterplay limits, all Ian's call:** turn-rate cap (a fast flanker out-runs the bearing), **impact stagger** (`ringStall` ms seized on every hit — sustained fire pins the ring so it can never re-brace), and **one bearing only** (it can physically face one way; a second shooter on another arc is the counter). Measured end-to-end in the live sim: hit → 180ms frozen → 218ms snap delay → swings 121°→148° re-braced ≈ **500ms exploitable window**; worst-case 180° travel takes ~750ms.
- **The idle is a SINE SWAY, individually phased** (Ian: *"they would sway on a sin wave and they would do so individually"* — revised from the first pass's unidirectional drift). The bearing is now two things added: `r.rest` (where it is trying to hold; only this tracks threats and only this is turn-rate capped) plus `ringSway` degrees of sine oscillation around it. So a calm ring **breathes in place** instead of creeping away, and after it braces on a shooter it keeps guarding that arc while still reading as alive. Per-trooper `ph`/`sp`/`iv` (phase, 0.75–1.35× period, direction) so a squad never pulses in unison. A staggered bearing freezes the sway phase too — going completely dead still is what makes the stagger legible.
- **The sway moves REAL plates** (`r.a` is what `ringSlotAt` reads), so amplitude is a genuine gameplay lever, not just paint. Measured on a ring stripped to one plate, braced on a shooter, across a full breath: **sway 0/10/14° = 100% covered** (cosmetic — the plate never leaves the arc), **20° = 50%, 32° = 28%, 45° = 20%.** The cliff is exactly the **15° half-facet**; the 10° default sits under it deliberately, and dialing past 15 turns the breath into a real periodic hole — a legitimate thing to want, so the dial is not clamped.
- **Dials are placeholders, not tuned:** `ringSpin` 240, `ringSway` 10, `ringSwayS` 3.2, `ringSnapMs` 250, `ringStall` 180 — all five in FEEL DIALS for Ian to turn. Nothing here is a guessed number we intend to keep.
- Wall-crush caves whichever ring plates are parked on the struck arc (+ staggers the bearing). MP: ring rides the host snapshot as `rg` — host-authoritative like everything else, joiners render only. **Known limitation: at the 11Hz sync a fast snap will look steppy on a joiner; solo first, revisit if it graduates.**
- Verified: `node --check` clean; **114/114** assertions in an isolated harness that evals the *real* ring functions out of the source (slot↔facet round-trip at 7 bearings, sway amplitude/period/return-to-bearing, six troopers at six distinct phases, the 15° half-facet coverage cliff, snap window, turn-rate cap, stagger incl. frozen phase, stripped-ring safety, and the two-arc impossibility); live browser — plate breaks at the entry facet with `u.al` untouched, core-kill through a ring gap, full reaction arc, rings render at distinct bearings with broken slots as outlines, six troopers measured swaying ±10° out of phase with rest bearings holding steady, zero console errors. **Two measurement traps hit and corrected, both test-side:** `normAngle` wraps `r.a` into [0,2π) so a negative lean reads as ~350° (compare signed offset from `rest` instead), and driving these checks through `updateSim` lets the live AI walk the trooper out from under the measurement (drive `updateRing` directly to isolate the ring). Fragile-area sweep clean (both `new Peer` pass `PEER_OPTS`, host-only `updateSim` guard intact, one rAF per frame, chat whitelist intact, `DEV_IAP_STUB`/`RELEASE_HIDE_MP` unchanged). **rAF is fully throttled in a backgrounded tab — the sim was pumped by hand.** NOT built to sim, NOT on TestFlight.

### Plate HP — the ring becomes a real buffer (same branch, 2026-07-19)

Ian: *"Make the outside shards four times harder to kill, so once you do have no armor, you're pretty vulnerable. Each shard should break to open up a gap."*

- **`r.hp[12]` replaces the lost-plate bitmask as the single source of truth.** A plate is armour while `hp>0`; the gap opens only on the hit that takes it to 0, so there is no way for a "lost" flag and a hit count to disagree. `ringDamage()` returns true *only* on the shattering hit, which is what drives the shatter SFX/FX — a chip must never read like a kill. New dial `ringPlateHp` (default **4**, Ian's spec).
- **Plate wear is rendered.** Fill alpha scales with `hp/max` while the outline stays full strength, so a plate hollows out as it is chewed and you can see which arc is about to open. Destroyed plates stay as the sparse outline of the gap. Tier intensity, no glow — same language as the rest of the board.
- **Killing through one arc against a pinned bearing: 5 hits** (3 chips → 4th shatters → 5th threads the gap and cores), up from ~3. You never have to strip all 12.
- **The rate-of-fire cliff is the real consequence, and it is sharp.** Same fixed arc, only the pause between shots differs: **150ms gap = 5 hits and a kill** (impact stagger pins the bearing so every round lands on the same plate) but **900ms gap = 49 hits** (the ring fully re-braces between shots, so damage smears across all 12 plates and you end up grinding the entire 48-point ring down). Sustained fire and slow precision fire are now *completely* different weapons against live armour.
- **Crossfire geometry matters more than shooter count.** Slow fire, two shooters on OPPOSITE arcs = **15 hits**; three shooters clustered inside a 120° span = **43 hits** — worse than two, because one bearing *can* cover a narrow span but cannot cover 180°. Spread wide, don't stack. This is the "one bearing only" limit paying off exactly as intended.
- **Wall crush changed from destroy-outright to heavy damage** (half a fresh plate to each of the 5 slots on the struck arc). Instant destruction was fine against 1-hit plates; against 4-hp plates one shove would have been worth ~20 rounds. Still brutal, no longer a one-move strip.
- Verified: `node --check` clean; **140/140** harness assertions (adds: a plate soaks exactly `ringPlateHp` hits and only the last opens the gap, plate count unchanged while merely worn, re-hitting a dead slot never re-reports a shatter, hp never goes negative, the dial scales the whole ring at 1/2/4/8, and a worn-but-alive plate is still valid cover for the bearing to brace with). Live browser: the 5-hit kill sequence, all four rate-of-fire trials, all four crossfire-geometry trials, wear tiers legible on the board at 4/3/2/1/0. Fragile-area sweep clean. NOT built to sim, NOT on TestFlight.

### Ring v2 — per-plate model: ripple, momentum, coagulation (same branch, 2026-07-19)

Ian: *"the gaps to move away from the attack at a moderate rate... sin wave within a sin wave ripple feel, they all are synched... react to how the person teleports in a natural way, like a sharp turn at the end should swing them a certain direction and then they reach equilibrium... if you are up against a wall, they all separate and coagulate on the side opposite to cover their exposed side."*

v1 was ONE rigid wheel that rotated as a unit — none of the above is expressible in that model. v2 gives every plate its own world angle (`r.pa[k]`), and each plate's angle is four layers added together:

1. **Base (`r.a`) — a real spring-damper**, not a rate-limited slew. `r.rest` is where it wants to be; `r.a` chases it with actual angular velocity (`r.va`), so a hard turn or a warp **overshoots and rings before settling**. Verified: a 135° body turn produces ≥1 velocity reversal and settles to |va|<0.05 on its target. `ringInertia` 0 bolts the ring to the body.
2. **Spread — coagulation.** Plate seats compress into the arc *not* backed by a wall. Open ground = even 30° spacing; walled = plates bunch and **overlap into layered armour** on the side that can actually be shot.
3. **Ripple — a sine within a sine.** A fast wave travels around the ring (phase offset per plate index) whose *amplitude* is modulated by a slower second wave. Driven by ONE global clock: **every trooper on the board is synched**, per Ian — this deliberately reverses v1's per-trooper phase jitter. Verified in-game: the isolated ripple vector is identical across troopers.
4. **Gap-fleeing.** `r.rest` is chosen to maximise the angular distance from incoming fire to the **nearest hole** — "get the gaps away from it", not "put a plate on it". A full ring has no holes, so it correctly doesn't turn at all.

**Three real bugs caught in verification, all of which would have shipped:**
- **Falsy-zero dials.** `TUNE.ringInertia||9` returns **9** when the dial is set to 0. Both `ringInertia:0` and `ringRipple:0` are documented as meaningful ("bolted to the body", "no travel"), so the dials lied at exactly their most useful setting. All 13 ring dial reads moved to `??`.
- **Pinholes = a one-shot kill.** Plates sit 30° apart, so a ±15° collision half-width leaves hairline seams that the ripple widens into gaps a bolt fits through — a **full 12-plate ring died to the first shot**. Collision half-width is now derived from the worst-case ripple spread (`ringCoverHalf()`), capped so a destroyed plate still leaves a genuine hole.
- **Coagulation abandoned live firing lines.** Exposure took the largest contiguous *open* run; scattered walls fragment the open side into several runs, so plates piled into the biggest one and any shootable direction in a smaller run was left **completely bare = guaranteed core kill from that angle**. Exposure now measures the **wall** and takes its complement, so every open facet is always inside the plated arc. Swept 286 real firing lines across 12 spawns (26 walled troopers): zero bare lines.
- Verified: `node --check` clean; **51/51** harness assertions (ripple travels + its depth is modulated + troopers synched; gaps flee; overshoot-then-equilibrium; movement whip and its 0-disable; coagulation bunches and never abandons a shootable facet across 8 wall shapes; no pinholes at three dial settings; stagger freezes every plate). Live: the kill sequence is **5 hits against a pinned bearing** and **9 with the bearing free** — it chews one plate down, swaps a *fresh* plate into the line, chews that too, then cores. Fragile-area sweep clean. Six new dials (`ringRipple`, `ringSpring`, `ringDamp`, `ringInertia`, `ringPlateEase`, plus retuned `ringSway`/`ringSwayS`), all placeholders. NOT built to sim, NOT on TestFlight.

### Ring v3 — avoid walls, cap the stacking, quiet the hit FX (same branch, 2026-07-19)

Three asks from Ian in one pass.

**1. "When you're in a hallway, there should be half blocking the back and half blocking the front instead of facing a wall. It should pretty much just avoid walls because walls are covered everywhere else."**
The v2 arc model (centre + span) cannot express this: a hallway is walled on *both* flanks and open at *both* ends, so any single-arc description has to pick one opening and spread across the other wall. Replaced with a facet list — plates lay out only across facets a bolt can arrive through, so **disjoint openings each get their own clump automatically**. Verified in a hand-built corridor: **6 plates guarding one end, 6 the other, zero on the flank walls.**

**2. "There should be a limit to how much they can slide over each other... you should never be able to cover more than half a shard. It should just lock in place and then cover the next best thing."**
Plates may now never sit closer than half a shard (15°), so 12 plates always occupy ≥180°. A trooper in a corner therefore **cannot** pile all twelve into one doorway: the cluster fills it two-deep, locks, and the surplus grows outward around it (`RING_MIN_FACETS`). Enforced in three places, because each alone was insufficient — the seat layout, a clamp that degenerates the ripple from a travelling wave into a **common-mode sway** as packing tightens, and a final relaxation pass on the *settled* angles. That last one matters: seats and ripple both respected the floor, but plates ease at a finite rate, so a trooper stepping into a hex with a different wall layout briefly squeezed to **13.4°** mid-slew. Measured on a **running** sim: 15.1°, max stack 2.

**3. "Those blue rings... covering the magic of the shards. I want to see the shards fill the gap, shatter like glass, then disappear... de-noise the effect."**
- **Glass shatter.** A dying plate now breaks into 3 angular splinters along its own arc, each riding outward at its own speed with a slight tumble, flashing white then fading in team color. The plate's world angle is **frozen at the moment of death** (the ring keeps turning underneath) and the fragment spread is pre-rolled, so the break looks identical every frame it is drawn. The old shatter still drew v1's *hex sub-triangle at a facet* — visually wrong for a ring whose plates sit at arbitrary angles.
- **De-noised impact.** Ordinary hits on *enemies* get a small, fast, faint tick instead of a big expanding halo with a floating damage number; your own troopers keep the loud read. Only a genuine **core kill** still draws a streak.
- **Killed a documented perf sin**: the old core-kill FX ran `shadowBlur` inside a per-shot loop, exactly the trap CLAUDE.md calls out.

**The hard problem, and how it resolved.** Abandoning wall-facing bearings kept opening *seams* — `facetWallBlocked` is a 30°-resolution answer to what is really a line-of-sight question, so a shooter a few hexes out could find a lane arriving on an unplated bearing: measured against the game's own `rayBlocked`, **~1.5% of all real firing lines resolved as an instant core kill.** Two attempts to make the *layout* provably safe (requiring a 3-facet wall slab; tracing the bullet's own rule through the whole 30° cone) were correct-but-useless — both drove coagulation to **0% of troopers**, i.e. the feature silently never fired, *including inside a hand-built corridor*. The fix was to stop conflating two questions: **layout** (where plates sit — simple, avoids walls, exactly as asked) is now separate from **coverage** (whether you can be cored — a bolt arriving on a wall-flagged bearing is met by the nearest surviving plate instead of open core). Gaps from *destroyed* plates are untouched and still core you, because those bearings are not wall-flagged.
- Verified: `node --check` clean; **69/69** harness assertions (adds: hallway front/back split, tight-corridor split, max-overlap floor across 7 wall shapes, nook spill to the minimum facet count). Live, on a **running** sim across 12 spawns: 1049 real firing lines / **0 bare**, 38% of troopers coagulating, tightest pair 15.1° vs the 15° floor, deepest stack 2, SIM 1.83ms / DRAW 0.85ms. Fragile-area sweep clean. NOT built to sim, NOT on TestFlight.

### Ring v3.1 — the plates are pieces of a HEXAGON again (same branch, 2026-07-19)

Ian: *"How can we lose the hexagon outer shape? Can we mask it so it at least is still the shape of a hexagon? That's the whole point of the game."*

Ring v2 drew each plate as an **annular wedge** — a circular-arc segment. That was expedient once plates sat at arbitrary angles (the 24-shard hex sub-triangle grid no longer fit them), but it quietly threw away the game's entire silhouette: troopers became discs. This file's own comment says *"a being IS a set of 24-shard pieces of its own hex"*, so a circular unit is a contradiction of the core visual language.

- **Built on the hex rather than clipped to it.** `hexRadiusAt(a,R)` gives the true hex radius at any angle (fold into one 60° sector, `R·cos30/cos(offset)`), and a plate's inner and outer edges sample it across the plate's span. Chose exact geometry over `ctx.clip()`: no per-unit clip cost, no batching penalty, and the shard is genuinely a piece of the hex rather than a circle with its corners shaved off.
- **Corners stay sharp.** Any hex corner falling inside a plate's arc is inserted as an explicit vertex, so a plate spanning a vertex visibly *folds* instead of being chorded flat. A plate with no corner inside stays a plain 4-point quad — no wasted geometry.
- **Verified against the shipped hex, not against my own math**: `hexRadiusAt` is asserted to reproduce all 12 of `subRimPt`'s rim points exactly (corners at R, edge midpoints at R·cos30), so the plates can never drift from the hex the board actually draws. 19/19 in a dedicated geometry harness, plus every wedge vertex proven to lie exactly on the 0.52/0.98 hex outline.
- **Cheaper, not more expensive**: DRAW 0.85ms → **0.70ms** (fewer path ops than an `arc()`-based wedge), SIM 0.89ms.
- Same treatment applied to the glass shatter fragments, so a breaking plate is a hex shard too.

### MERGED TO MAIN — live armor rings are core (2026-07-19)

Ian: *"let's merge this with the main branch because I like this and I think it's here to stay. The settings that I have in the browser, let's use those as the defaults."*

`exp/live-armor-ring` merged with `--no-ff` (8 commits preserved), then the **trio synced** — `index.html` and `cascade-lanes.html` are byte-identical to `app/www/index.html` again (md5 `4598dfef…`). `lanes.html` deliberately untouched at 2094 lines; it remains the stale web snapshot and catching it up is still its own task.

**Dials harvested from his live browser session, not guessed** (standing feel-dials rule). His ring feel differs sharply from my placeholders: sway **10°→3°** and faster (3.2s→**1.9s**), ripple **1.1→0.7**, a much looser ring (plateEase **14→5**) with a far harder movement whip (inertia **9→28.5**), quicker to react (snap 250→**190**) but pinned longer once hit (stall 180→**210**), and **3-hit plates rather than 4** — he walked back my "four times harder" reading once he felt it. He also retuned the bullet arc in the same pass: **joltMs 65→205, floatMs 470→60**, so rounds now leave slow and *accelerate* instead of cracking out and floating.

**One harvested setting deliberately NOT baked:** `perfHud` was on in his session, but it is the developer frame-time overlay (SIM/DRAW/fps painted on the board), not a gameplay setting — shipping it default-on would put a debug HUD in front of players. Flagged to him rather than silently taken.

`hsl_bodypat` / `hsl_shardpat` were **null** in this origin, so `BODY_ART` / `SHARD_ART` were left completely alone — his hand-drawn silhouettes live on his device and must never be overwritten with a blank harvest.

`liveArmor` graduates to **default ON but still panel-toggleable** (not added to `EXP_BAKED`) — the dials are live and toggling is the fastest way to A/B the feel. The `_lar1` one-time flip is retained so an existing stored panel actually picks the feature up, since `Object.assign` lets a stored value beat the default.

Verified after merge, on the **root trio copy** rather than the source: clean load, live armour on by default, his dials present, 0 bare firing lines, tightest plate pair 18.8° vs the 15° floor, max stack 2, hex silhouette confirmed. 69/69 ring + 19/19 hex-geometry assertions. Fragile sweep clean (`PEER_OPTS` 2/2, host-only `updateSim` guard, one rAF per frame, chat whitelist, `DEV_IAP_STUB=false`, `RELEASE_HIDE_MP=false`, no falsy-zero dial reads). NOT built to sim, NOT on TestFlight.

### Web build caught up to the trio (2026-07-19)

Ian: *"When I say push, that means I want it to go to GitHub; I want it to go to TestFlight... When I say upload to TestFlight, I expect it to have already been pushed to GitHub and TestFlight and the web. All of that is the same to me."*

**Ship = GitHub + TestFlight + web, always, as one action.** No more asking which one.

`lanes.html` had been the deliberately-stale snapshot (2094 lines, ~800 behind, missing whole gameplay batches — the long-deferred "catch-up is its own task"). That debt is now paid: **`lanes.html` is a byte-for-byte copy of `app/www/index.html` plus exactly one line** — `isPro()` returns `true`, so the browser build keeps every format/squad/objective/mode/board open, which is its one intended divergence from the App Store trio.

`PRO`/`PRO_GATES`/`initIAP` are deliberately **left in place rather than stripped**, so the next catch-up stays "copy the file, change one line" instead of a re-port. Safe because `initIAP` already guards on `rcReady()`, which requires `window.Capacitor.isNativePlatform()` — false in a browser, so no RevenueCat call is ever attempted on web.

**Deploy topology, verified rather than assumed:** the `cascadelanes` remote is a full mirror of this repo and its Pages URL 404s. The live site is the **public `cascadeian` repo**, serving `lanes/index.html` at `iankainoa42.github.io/cascadeian/lanes/` — which `WEB_PLAY_URL` already points at. `peerjs.min.js` there is already identical, so only the one file needed replacing.

Verified on the built web file before publishing: all 10 Pro gates unlocked, `rcReady()` false (no native IAP attempted), live armour on with his dials (plateHp 3 / sway 3 / inertia 28.5), 0 bare firing lines, MP entry points visible.

## 2026-07-19 — Turn-based loses the dice: frozen rings + deterministic resolution
Ian: *"turn based needs to feel more like chess and deterministic, and less skill based."* Real-time is untouched — it keeps its dice.

- **The rings now hold still while you plan.** `ringTick` returned early in the `turns` phase (`tbOn()&&!_ringSettling`). The v2 bearing turning "in EVERY phase" is right for real-time and exactly wrong here: plates rotated, rippled on the global clock and actively fled your firing line *while you were choosing a move*, so the gap you aimed at was gone by the time you committed. Verified load-bearing, not a no-op: `ringTick` fires ~18× during a planning phase, plates move when the guard is bypassed and hold when it is on.
- **`ringSettleTurn()` between turns.** Armour drifts in one visible burst inside `tbEndTurn`, after the outgoing seat commits and before the next may plan — so nobody ever plans against a moving ring. Advanced in fixed 50ms steps off a fixed budget (`TUNE.tbSettleMs`, default 900) with no wall-clock reference: deterministic across devices, which is also what keeps an MP joiner's board agreeing with the host's. Stepping matters — one giant dt would overshoot the spring-damper and skip the ripple. `tbSettleMs=0` = pure static chess.
- **No hit roll in turn-based.** The shard model underneath was *already* deterministic (one hit breaks the outermost intact shard on the entry facet; a bare facet cores), so the `Math.random()<=chance` gate was the only die in the whole path. Removed. Precision would then have had nothing to do — range and cover would stop mattering — so `TUNE.tbBite` gives it a job: below it the round **deflects** off the plate and does nothing; at or above it the shot **bites**; at `TUNE.tbDeep` it punches **two** layers (plate *and* the shard behind). Both are FEEL DIALS, not baked numbers — Ian sets where "worth taking" and "well set up" sit.
- **The board now shows the outcome, not the odds.** The target marker reads `CORE` (green, this kills) / `PLATE` / `BODY` / `×2` / `DEFLECT` (grey, does nothing) instead of a percentage — a percentage is the language of a die roll and there is no die any more. `tbOutcome()` mirrors `damageUnit`'s entry-facet lookup, and `tbPrecOf()` is the single home of the accuracy modifiers, so the prediction and the resolver cannot drift apart.
- **Last two dice removed from the TB path**: the random 30° impact-pattern spin (`pr`, pinned to 0 in TB so the same shot always breaks the same shard) and the 18%-then-45% shield-reflect lottery (in TB a shield simply always absorbs — a blocker blocks). Both still roll in real-time.
- **Bug I introduced and caught in test:** I added a `ringSeat(u)` helper without checking the name — there is already a `ringSeat(u,k,base,map)` used inside `ringPlateTarget`. In one flat script scope the later declaration wins, so plate positioning returned null and **every ring reported as all-holes in every mode** — total armour loss game-wide, not just TB. Reverted; `ringOf()` already seeds `pa` lazily, so `ringTick`'s frozen branch just calls that. A duplicate-top-level-name audit across the file now comes back empty.
- Verified: `node --check` clean; ring coverage 36/36 in both turn-based and real-time; the same shot resolved 20/20 identically from a restored state; prediction matched the actual result; a 10%-precision shot deflected 5× with the ring, inner shards and life all untouched; a real `tbEndTurn` settled the rings and advanced the round; zero console errors. Trio synced (identical md5). NOT built to sim or shipped to TestFlight.
- **Still open:** the AI is blind to the ring — `aiPlanUnit` never reads plate positions, so it will not shoot an exposed facet or maneuver against your gaps. That is the next real gap, and it caps the difficulty presets (Veteran is more bandwidth, not better reads).

## 2026-07-19 — Zomboids: the wave ends when the wave is dead
Ian: *"zomboids, when wave is killed, skip to regroup immediately."*

- The wave used to end only on the 120s wave clock, so clearing the horde early left you walking an empty arena for the remainder. Now `updateSim` ends it as soon as the wave is provably gone: `rt.zBudget` (still to spawn) at 0 **and** `zLive()` (on the board) at 0. Measured: regroup at ~715ms instead of 120000ms.
- **Not instant, by 700ms (`Z_CLEAR_MS`).** The kill that clears a wave is the payoff moment; swapping the whole phase UI on the same frame eats the shatter FX, the kill bark and the corpse. 700ms is long enough to register the win and ~119s shorter than the old wait. Say the word and it goes to 0.
- Two guards, both tested rather than assumed. `rt.zBudget!=null` — an *uninitialised* budget must never end a wave (`startWave` sets it synchronously before any frame runs, so the real path was already safe, but this removes the class of bug). And the `else rt.zClear=0` reset — a trickle spawn arriving mid-beat cancels it, otherwise a wave merely *between* spawns would end early.
- Verified: real `startWave()` path (wave 1, budget 3, 4 live); null budget did not end the wave over 1s; a mid-beat spawn cancelled the beat; a genuine clear flipped to regroup in 715ms; wave 2 started at 5 zomboids and survived well past the beat with the horde hunting; zero console errors. Trio synced. NOT built to sim or shipped to TestFlight.

## 2026-07-19 — Zomboids: teleport (not the retired mode) + barricades that actually rebuild
Ian: *"and regenerate walls"* / *"teleport should be zomboids."*

- **Zomboids was forcing `settings.mode='realtime'` — the RETIRED mode.** Real-time was commented out of the Mode picker on 2026-07-15 ("teleport should be the default now, and real time is a goner"), but this force line was never updated, so Zomboids was the one objective still played on the legacy marching path: no warp, no recharge, and the green reach marks teleport deliberately removes. Now forces `teleport`.
- **Mode row hidden under Zomboids.** `newGame` force-sets the mode there, so leaving the control visible meant tapping Turn-based did nothing and the card never went active — a control that silently overwrites itself reads as broken. Same bug the Teams row still has under Zomboids (from the gap audit, still open). Verified Mode shows for TDM and CTF, hides only for Zomboids.
- **Barricades rebuild between waves (`rebuildWalls`).** Zomboids never cascades, so wall damage was permanent: the horde and your own stray rounds ground the cover down wave after wave until you were fighting in an open field — while the regroup line had been promising "rebuild the barricades" the whole time without anything rebuilding. `newGame` now stores a blueprint (`rt.wallSnap`) once the layout is final; `enterRegroup` restores it under Zomboids only. The generator itself can't be re-run mid-match — it is inline in `newGame`, reads `deploymentZones`/`used`/`homes` state that no longer applies, and would drop a wall on a living trooper.
- Two safety rules, both tested: **never raise a wall under a living trooper** (verified a trooper parked on a blueprint hex is left standing in the open, not entombed), and clear only walls the blueprint didn't have, so a wall shoved one hex isn't left duplicated in both places.
- **Scoped to Zomboids deliberately.** Every other objective cascades a ring away each regroup — there wall attrition IS the pressure and rebuilding would fight the design. Verified TDM regroup leaves walls and damage untouched.
- Verified: full run — wave 1 in teleport, walls ground 69 -> 24, wave cleared in 721ms, restored to 69 with zero damage, wave 2 started clean at 69; the "(N restored)" count only counts walls actually put back (a shoved wall being cleared is not a restore, but still triggers the redraw); zero console errors. Trio synced. NOT built to sim or shipped to TestFlight.

## 2026-07-19 — Simultaneous: auto-ready actually fires, and the rewind is legible
Ian: *"auto ready doesnt work in turn based"* and *"the rewind to where we moved from is kind of confusing... make that a little smoother."*

- **Auto-ready was unreachable in SIMULTANEOUS.** Every order function opens with `if(tbSimul())return tbSimPlan(...)`, so in simultaneous play *every* action routes through `tbSimPlan` — and that path ended in `tbSimAdvance()`, which only hops the selection to the next trooper with AP and never asks whether the turn is over. `tbMaybeEnd()` (the thing that auto-readies) was therefore never called there. It worked in sequential, which is why the earlier fix looked done. `tbSimPlan` now calls `tbMaybeEnd()` first. Proven load-bearing: with `tbMaybeEnd` stubbed out the pool empties and the seat never readies (the reported bug); with the fix it readies and the round resolves; `Auto-ready: Off` still holds the turn in both styles.
- Side effect worth noting: `tbSimAdvance` tested only personal AP (`tbAp>0`) and ignored the shared team pool, so it could hop to a trooper that couldn't actually act. `tbMaybeEnd` tests `tbSeatCanAct`, which checks both — so that mismatch resolves itself now.
- **The rewind no longer teleports.** READY used to snap the squad back to round-start with no motion and no trace of the orders, so it read as "my plan was cancelled." Now the provisional route replays in reverse through the existing teleport-glide interpolator (`TB_REWIND_MS` 420) and each planned trooper leaves a **ghost** at its destination (`u.tbGhost`) — a dashed lead line plus an outline hex in team color, no fill, no glow, per the standing visual rule.
- **Most importantly, the rewind is now SKIPPED when you won't wait.** With one human seat (solo vs AI, the common case) READY resolves in the same instant, so retracing the squad back only to march it forward a frame later was pure noise — plan, walk, walk back, walk forward. That double-take is most of what read as confusing. `tbRewind` checks whether any other seat still has to ready; if not it restores silently and lets the resolve be the only motion.
- Ghosts are correctly invisible in **hotseat** (`tbMineView` hides the previous commander's plan from the next one — showing it would leak their orders) and clear on both `tbSimBeginPlanning` and `tbSimResolve`.
- Verified: solo path silent (no glide, no ghost); MP-style wait shows glide + ghost at the exact planned hex and draws 2 strokes, zero after resolve; retrace starts at the provisional hex and ends at the start hex with the unit visibly mid-slide (37px off) and settled after the duration; zero console errors. Trio synced. NOT built to sim or shipped to TestFlight.

## 2026-07-19 — Raid: no more centre moshpit, tokens moved into contested ground
Ian: *"the raid moshpit where the respawn is in the center and everyone just gets stuck is dumb, the spawn should respawn you in your deploy and each teams flags should be slightly towards the middle of the map like 2 or 3 hexes."*

- **Respawn moved from arena centre to your own deploy zone.** This deliberately REVERSES the 2026-07-16 centre-respawn ("respawn in the middle to make it a little easier to get the flags"). Dropping every dead trooper from every team onto the same few hexes around the centre made the middle a permanent scrum: fresh bodies materialised into the fight they had just lost, nobody could disengage, and the token race stopped mattering. Now: nearest open hex to your zone's centre, so several same-tick respawns fan out. Falls back to the closest standable hex if the zone is full or cascaded away, so a trooper can never be stranded dead.
- **Tokens sit `TUNE.raidTokenOut` hexes out from home toward the middle** (default 3, dial 0-5). A token on the home hex sits inside the owner's own deploy zone — with base respawns that would have made every base a fortress you poke at while defenders never leave. Verified all four tokens land 3 out, distance-to-centre 8 -> 5, and **all four leave their own deploy zone**: the owner still has the shortest walk to defend, but has to come out to do it.
- **All four token-reset paths go through `raidTokenHex`**, not `homes[]`: initial placement, carrier death, bank-and-reset, and the `hexFalls` cascade re-glue. That last one is the documented CLAUDE.md gotcha — pinning tokens back to the raw home hex there would have silently undone the offset on every cascade.
- **Bug caught in test:** first cut used `hexShift(home,dirToward(home,ctr),n)`. `dirToward` returns a 12-step AIM bearing, not a 6-entry `DIRS` index, so anything >=6 read `DIRS[6..11] === undefined` and threw on newGame. Replaced with a greedy neighbour walk toward the centre, which also keeps the token on the grid instead of projecting off the edge. Walks past an unusable hex (a bunker en route) but only commits to a usable one.
- Verified: 4-FFA raid — tokens pushed 3, closer to centre, none in a wall, no shared hexes, all outside their own zone; dial 0 puts them back on home and dial 5 pushes 5; eight troopers killed across four teams all respawned in their own deploy zone, none within 2 of centre, no two on the same hex. Trio synced. NOT built to sim or shipped to TestFlight.

## 2026-07-19 — Turn-based gets teleport (distance is a price, not a cap) + LOS hover quieted
Ian: *"turn based should have teleport too with just a per-turn consequence based on how far u move, one hex is free and make it consequential the further u go"* / *"teleporting one to two hexes should almost be free, so it's like you're just moving in real time"* / *"los hex is grey and says los it should be less noticeable."*

- **Distance is now a price, not a hard per-class cap.** `tbWarpCost(d)`: free up to `TUNE.tbWarpFree` (2), then one team action per `TUNE.tbWarpStep` (2) hexes beyond. Verified ladder: 1-2 free, 3-4 = 1 action, 5-6 = 2, 7-8 = 3, 9-10 = 4. `tbMoveRange` now returns what you can AFFORD (free + step x pool) — it is the single chokepoint the reach map, plan cap, AI and MP apply all read, so pricing it there prices everything at once. The action log names the price ("warped 5 hexes (2 actions)") so the escalation is legible the first time rather than inferred from a shrinking pool.
- **A free warp still costs the trooper one of its own two actions** — that is what stops a squad shuffling across the board for nothing. "Free" means it does not touch the scarce TEAM pool.
- **Economy consequence, deliberate and worth Ian's eye:** a turn now ends when the squad is out of personal AP, not the instant the team pool empties. With the pool spent you can still reposition, you just cannot shoot or make a long jump. That is what makes short moves feel like real-time movement — but it does lengthen turns relative to the old pure-pool model ([[tb-economy-and-sim-rework]]). `tbWarpFree=0` restores the old behaviour exactly, verified.
- `tbCanShoot` now also requires a funded pool: `tbUnitCanAct` no longer guarantees it, since free warps pass with an empty pool. Without this a spent squad could keep shooting for nothing.
- CTF flag carriers are still pinned to 2 hexes — the carrier handicap is the mode and must not become purchasable.
- **LOS hover quieted.** The hovered "you could see this hex" state carried the loudest treatment on the board — filled hex, near-opaque 3px outline *and* a `LOS` text label — for the least actionable information. Now a bare 1.4px outline at .42 alpha, no fill, no word. MOVE keeps the strong green and its label because that one is an action.
- Verified: cost ladder exact; 2-hex warp charges 0 pool / 1 AP; 5-hex charges 2; with the pool at 0 a free warp still executes but `tbCanShoot` is false and reach drops to the free distance; the turn ends when AP is gone; `tbWarpFree=0` restores pool-gated behaviour; zero console errors. Trio synced. NOT built to sim or shipped to TestFlight.

## 2026-07-19 — Red Rover: scoring finally looks like scoring
Ian: *"when you make it in Red Rover, there should be an animation that tells you that you scored, like a glowing hexagon or something."*

- A score was reusing the **generic 420ms move/impact pulse** — the same blip a footstep makes — so running the whole gauntlet and breaking the line looked like nothing happened. Now a dedicated `scoreFx` at 1500ms.
- **Three staggered hexagon rings** ripple out from the hex you scored on (170ms apart, so it reads as one ripple leaving the hex rather than three rings appearing at once), the **breached end zone lights up as a whole** so the read is "you got INTO that zone" rather than "something happened at a hex", and the scored hex holds a steady bright outline for the whole beat so the eye has somewhere to land. Impact SFX upgraded from `hit` to `shatter`.
- Follows the standing visual rule throughout: **outline only** — no fills, no `shadowBlur` — and intensity animated across the element's lifetime (`scoreEnv`: pop to full by 180ms, hold to 750ms, fade to zero at 1500ms) rather than oscillated per frame, which would strobe. The end-zone outline is batched into a single `Path2D`-style path rather than a stroke call per hex.
- Verified: envelope rises, holds and returns to exactly 0 with **no direction changes** beyond the single rise/fall (sampled every 25ms — an oscillating value would have shown many); a forced score queues the FX with the right hex, 7 zone cells and team color; stroke count builds and recedes across the life (2 -> 4 -> 5 -> 5 -> 3) confirming the ripple actually renders; nothing paints after expiry and the entry is pruned; `scoreFx` clears on `newGame`; queue capped at 4 so a flurry of scores can't accumulate.
- **NOT visually confirmed.** The screenshot tooling did not write a file, so this was verified structurally only — Ian should eyeball the actual look before it ships. Trio synced. NOT built to sim or on TestFlight.

## 2026-07-19 — Red Rover: nobody shoots on autopilot
Ian: *"make the defenders only; the AIs attack only if you attack them. Also, make your teammates not attack them. Unless you specifically suppress the enemy, they will come after you, but the main enemy is the running."*

- Every trooper used to open up on anything it noticed, so a Red Rover round decayed into a shootout across the line and **the run — the thing the mode is named after — stopped being the interesting part.** `rrHoldFire()` now gates `triggerFire` (the single auto-fire chokepoint), so in Red Rover a trooper fires only when:
  - **you pointed it at something** (`focusSource==='user'` — set by `orderFocus` in real time and by the TB shoot/sight paths), which makes shooting a decision rather than a default; or
  - **something is shooting at it** (`underFireMs`, refreshed on every hit/graze), so provoke a defender and it comes after you for as long as you keep at it, then goes back to guarding.
- Applies to **defenders, enemy runners and your own allied AI alike** — Ian asked for teammates to hold fire too. Hordes are exempt (zomboids don't aim, they bite). Other objectives are completely untouched.
- New Advanced toggle `rrEngage`: **Return fire only** (default) / **Free fire** (the old shoot-on-sight), so the whole change is one tap to undo if the feel is wrong.
- `tryNotice` already guards auto-tracking with `manualLane` (`focusSource==='user'`), so a player's deliberate aim is never overwritten by the auto-tracker — which is what makes the "you aimed it" branch reliable rather than something the sim silently clears.
- Verified with a controlled face-to-face engagement, since a natural round produces no contact at all inside a 7s window (runners start in corners): **free fire 2 shots unprovoked, hold-fire 0 shots unprovoked, provoked hold-fire 3 shots** — silence until provoked, then real return fire. Truth table also checked directly: idle holds, under-fire allows, user-aim allows, free-fire disables the rule, other objectives unaffected, hordes exempt. Zero console errors. Trio synced. NOT built to sim or on TestFlight.
- **Consequence worth Ian's eye:** an unprovoked defender now never fires, so if you run past without shooting, the line only stops you by physically blocking. That is the intent ("the main enemy is the running") but it does make scoring materially easier. If it reads as too easy, the natural next step is letting a defender fire on anything that enters *its own end zone* while still ignoring the rest of the board.

## 2026-07-20 — Teleport: short hops are near-free, distance is the price; AI-vs-AI fast-forward
Ian: *"i do wish the cooldown for 1-2 hexes was near 0, and the longer teleports have longer relative cooldowns, the penalty for reaching a further spot, so if u teleport somewhere far it better be a specific good spot."* / *"the 4ffa tdm was 2 ai teams sitting and waiting for the ring to bring them together. ai vs ai should fastforward until the round is over option."*

- **The real-time warp recharge is now dial-driven and measured from BEYOND a free range**, mirroring the turn-based `tbWarpCost` shape so both modes read the same way. New `warpCooldownFor(steps)`: `tempo * (warpBase + over*warpLin + over^2*warpQuad)` where `over = max(0, steps - warpFree)`. Replaces the hardcoded `(.4 + .28n + .05n^2)` — whose **`.4` flat floor was the whole problem**: it charged every dash a base fee, so a 1-hex hop still cost ~1.6-2.2s and short repositioning never felt like movement.
- **Measured at tempo 2250 — 1-2 hexes: 2.6s → 0.14s. Long blinks kept their price** (8 hexes 13.1s → 12.3s, 10 hexes 18.5s → 19.9s). The far-vs-near ratio went from ~5x to **91x**, which is the "it better be a specific good spot" ask: distance is now disproportionate, not merely proportional.
- Four new FEEL DIALS — `warpFree` (2), `warpBase` (.06), `warpLin` (.3), `warpQuad` (.1). **Starting constants, not settled numbers — Ian tunes these live.** Verified across extremes (free=0 restores per-hex charging, quad=0 gives a flat linear penalty, all-zero and all-max both stay finite and monotonic).
- **`glideDur` had to be decoupled from the cooldown.** It was `min(cooldown*.75, 80+steps*95)`, so collapsing the cooldown toward zero would have collapsed the visible dash back into an instant blink — undoing the 2026-07-16 "fast VISIBLE dash" decision as a silent side effect. Now floored at 110ms and still capped inside the recharge window.
- **Footgun worth knowing:** at `warpBase=0` a trooper chains unlimited back-to-back hops (verified: 5 in a row, zero cooldown). Keep a small base unless free-shuffling is the intent.

### The AI camping was the same bug
- **Two AI teams "sitting and waiting for the ring" was not passive AI — it was warp starvation.** `performWarp` returns false immediately when `moveCooldown > 0`, so every AI plan issued during a multi-second recharge failed silently and the unit just stood there. A/B over 3x 60s pure-AI 4-FFA runs: **old curve 58 warps and mean enemy spread went 5.9 → 7.0 (teams drifted APART); new curve 108 warps and spread closed to 2.1**, with one run resolving outright. March mode was never affected (6.0 → 4.6) — it was a teleport-economy artifact only.
- Because of that, **the tuned `aiPlanUnit` scoring weights were left alone.** They carry a lot of deliberate rationale and the evidence says they were not the cause. If camping still shows up on device, that is the next place to look — not before.
- Fixed a stale comment in `performWarp` that credited bounding to an `aiMove()` **which no longer exists**; AI reach is actually bounded by `pathReach` → `rtMoveRange` (3 hexes).

### Fast-forward
- One `FF` button in `phasePod`, **4x**, shown only when every team still holding troopers is AI (`aiOnlyBattle()`), and it **self-clears** the moment that stops being true so a stale 4x can never bleed into a round you are playing. Hidden in multiplayer outright — only the host runs `updateSim`, so a host-side speed-up would race every joiner's render.
- **Sub-steps the sim (4 x updateSim(dt)) rather than scaling dt.** Scaling would blow past `loop()`'s `min(80, ...)` clamp and let units skip hexes; sub-stepping means every per-tick gate sees a normal frame delta, so behaviour is identical to real time, just compressed. Verified 4.08x warp throughput and 4x kills over identical render frames.
- Active state is a brighter OUTLINE (`#ffBtn.on`), no fill or glow, per the standing board language.
- Regression: all five objectives (tdm/ctf/raid/zomboids/redrover) run 45s of AI-vs-AI with real combat, no throws, no console errors; march mode unaffected. Red Rover still produces almost no unprovoked contact, so the 2026-07-19 hold-fire gate survives. Trio synced; `lanes.html` deliberately untouched. **NOT built to sim and NOT on TestFlight — browser-verified only, and the FF button has not been eyeballed in a live foregrounded session.**

## 2026-07-20 — Green reach belongs to marchers only; enemy tracers stop leaking through fog
Ian: *"The green hexes should only be for the runners or flag runners. It shouldn't be anywhere else, unless it's a tutorial. I see it pop up right before the round starts. But then when the round starts, it disappears and turns into the warp."* / *"I also sometimes see random enemies shooting deep into the fog."*

- **The last place green still flashed was the SOLO LOBBY, and it was a real affordance, not a leftover.** `lobbyRoam()` makes solo setup a free-roam sandbox, so its reach comes from `pathReach`, not `setupReach` — the green was advertising a 3-hex march cap that teleport does not have, right before a round where movement is warp-by-drawn-line. `teleLive` now reads `teleportOn() && !mustMarch(sel) && (rt.phase!=='setup' || lobbyRoam())`, so setup obeys the same rule combat already did.
- **ONLINE setup is deliberately still exempt.** There `reachMap` is `setupReach`, the zone-locked deployment hit map that tap-to-place reads (`reachMap.has(h)` in the pointer handler) — emptying it would have silently broken placement. This is why the fix went into `refreshReach` rather than the draw gate: an earlier attempt suppressed green at render time, which would have left solo lobby taps bound to an invisible 3-hex map.
- **Green now survives for exactly:** marching objective carriers/runners (`mustMarch` = CTF flag carrier, raid courier, all of Red Rover), march mode, turn-based, and online deploy. Verified: solo-setup teleport 0 hexes / solo-setup march 17 / online setup 4 / combat teleport 0 / combat march 17 / Red Rover runner 18 / CTF 0 before pickup and **18 the instant `flag.carrier` is set**, same for a raid courier. Turn-based is byte-identical to before the change (old and new `teleLive` expressions evaluated equal in both modes).

### Enemy bolts through fog — a circular visibility test
- **The gate was self-certifying.** `visibleHexSet()` deliberately adds every recent shooter's own hex to your vision for ~1.8s ("gunfire betrays a shooter's position"), and the enemy-tracer gate then passed on `_lastVis.has(s.from)` — the shooter's hex. So **the act of firing authorised its own tracer**, and the whole bolt drew across ground you cannot see. Verified before the fix: a shooter **16 hexes** from the nearest friendly, fogged, firing at a fogged target, passed the gate.
- Gate is now `_lastVis.has(currentBoltHex) || _lastVis.has(s.to)` — the bolt's live position or its impact hex. The muzzle hint is untouched, so you still glimpse where a shot came from, and since the bolt starts on that hex you get a brief stub of tracer there — just not the full flight through fog.
- **Ian's 2026-07-16 ask is preserved and re-verified:** a round fired at one of my troopers still renders (impact hex visible → draws). Only the fully-fogged flight is suppressed.
- Regression: 10/10 objective x mode combinations (tdm/ctf/raid/zomboids/redrover x teleport/march) run 40s of AI-vs-AI with no throws; **1200 consecutive draw() frames with up to 20 concurrent engine-generated tracers threw zero exceptions.** (238 `drawShotTracers` exceptions seen earlier were test pollution — hand-built `shotFx` objects missing fields the engine always sets — not a product bug.) Trio synced; `lanes.html` untouched. **NOT built to sim, NOT on TestFlight, and the green/fog changes have not been eyeballed live — both are visual and deserve your eye.**

## 2026-07-20 — Multiplayer un-gated (content-gated instead), turn-based freed, dead paywall button fixed
Ian: *"when i try to purchase on the web page, nothing happens."* → *"lets ungate mp but keep it just 1 v 1 tdm"* / *"but turn based should be ungated too"*

### The dead button
- **The paywall had no message surface at all.** Every store outcome routed through `afterProChange(msg)`, which only sets `lastEvent` — the BATTLE-screen event feed, which is not on screen while the overlay is up. So in a browser (no native StoreKit bridge, `rcReady()` false) the Unlock button did exactly nothing, visibly.
- Added `pwSay()` + a `#pwMsg` status line inside the paywall, and hung it off `afterProChange` so **every** path surfaces at once: web fallback, empty offering, no-purchase-to-restore, network error. On a non-purchasable context the button is now disabled and explains itself **before** the tap rather than after.
- **This also fixes a real App Review 2.1(a) exposure.** The empty-offering branch already said "Store isn't ready yet" and deliberately kept the paywall open — but that message was being written to an invisible sink, so a reviewer hitting an unapproved product would have seen a dead button. Verified visible now.
- Verified against a stubbed RevenueCat bridge: success → Pro on + paywall closes; empty offering → message + stays open + stays free; no restore → message; user cancel → stays open, stays free, and no longer leaves a stale line from the previous attempt.

### Monetization reshape
- **Multiplayer is no longer a Pro feature.** The three `isPro()` gates on `openMpSheet`/`mpHost`/`mpJoin` are gone. Rationale, argued and accepted: MP is P2P with no server cost, so a free player costs nothing — while capping the free side shrinks the pool that makes the mode work at all. For a new game the real risk is an empty lobby, not free riders. This reverses the 2026-07-19 "people need to pay for mp" decision; the `RELEASE_HIDE_MP` comment was rewritten to say so rather than left contradicting the code.
- **Turn-based is free** — `PRO_GATES.mode` is now empty.
- **What Pro buys is CONTENT, online and off:** 3/4/5/6-team formats, custom squads, and CTF/Raid/Zomboids/Red Rover. Free = 1v1 Wreck, in solo and in multiplayer alike.
- **`mpContentLocked(settings)` is the single chokepoint,** reading the same `PRO_GATES` as solo so the two tiers can never drift. Hosting is belt-and-braces (the wizard already refuses to set a locked value); **joining was the actual hole** — `mpApply()` does `Object.assign(settings, snap.settings)`, so without this check a free player could ride a Pro host straight into 4-FFA Raid. Checked on the `assign` message, before settings are adopted.
- **Known gap, accepted:** a host who switches to Pro content *mid-room* is not re-checked. Kicking someone out of a live match was judged worse than the leak.
- Paywall copy corrected — it was advertising Turn-based and Multiplayer, both now free. Listing them would be a claim the player can immediately disprove.
- Verified free-tier: turn-based unlocked, 1v1/tdm unlocked, CTF/Raid/4-FFA/custom still locked; free user opens the MP sheet with no paywall; free host blocked on 4-FFA (reports `format`) but allowed at 1v1 TDM turn-based; free joiner blocked from a Pro room, allowed into a free room; Pro user unrestricted everywhere. Regression: 10/10 objective x mode AI-vs-AI runs, **9000 draw frames, zero exceptions.**
- **`lanes.html` (the public web build) is NOT updated** — it still carries the old gating and the dead buy button. That is the page most likely to be what Ian actually hit. Needs its own `Lanes:` catch-up pass. Trio synced. **NOT built to sim, NOT on TestFlight.**

## 2026-07-20 — Turn-based: auto-ready fires again, and TB joins the no-green rule

Two bugs Ian hit in turn-based, both root-caused before touching anything.

**Auto-ready never fired.** Root cause: the free-warp economy. `tbSeatCanAct()` reports the
seat can still act whenever ANY trooper has personal AP left — but once the shared team pool
hits 0, `tbCanShoot()` refuses (it gates on the pool) and every paid warp is unaffordable, so
the only legal action left is a free <=2-hex shuffle. The seat is finished in every way that
matters, yet the auto-end condition never tripped and Ian had to hit END by hand. Sequential
1v1 masked it (one trooper, 2 AP, drains cleanly), which is why earlier passes looked fixed.
New `tbSeatDone()` is the auto-ready condition and is deliberately NOT the same test as
`tbSeatCanAct` — an empty pool now ends the seat's planning. Ian's rule: "auto ready up for
that team, ai teams should already be ready, and then once all teams are ready ... simulation
happens." AI teams already auto-ready at tbSimBeginRound, and all-ready already triggers
tbSimResolve, so only the human seat's condition was broken.
Free repositioning on a spent pool still exists — set Auto-ready:Off to use it.
`tbBudgetLeft()` is Infinity under the 'all' pool option, which correctly never satisfies <=0
and falls back to the AP rule. `tbTeamActionCap` floors at 1, so no turn can auto-end at open.

**Green hexes in turn-based.** Same root cause family as the 2026-07-18/20 real-time pass:
`tbMoveRange` stopped being a small fixed step cap when the action pool started funding
distance — it is now `max(free, free+step*pool)`, so a full pool painted a 47-hex green blob
advertising an affordability envelope rather than a movement cap. TB already accepted the
real-time grammar (extendPath caps the drawn line at tbMoveRange, tbPointerUp routes a drag
to tbOrderMove), so dropping the reach map cost only the tap-a-green-hex shortcut — a tap now
aims, exactly as in real-time teleport. Verified: seq drag warped 10 hexes, sim recorded the
plan and spent 1 AP.

**The red "watched" tint moved off the reach map.** It used to draw only over reachMap hexes,
so emptying reachMap would have silently deleted the most tactical overlay in the mode. It now
paints the hexes of the route you are DRAWING — strictly more useful, since you see the
overwatch your line crosses, not just where it ends. Help text updated (it still documented
"sniper 2 / rifle 3 / shotgun 4" step caps and "green hexes are safe moves").

Carve-outs preserved and verified: TB deployment still uses setupReach (tap-to-place intact,
`tbOn()` is `rt.phase==='turns'`), TB flag-carriers/runners keep their green via `mustMarch`,
and real-time march is untouched.

Regression: 8 all-AI TB matches (seq/sim x tdm/ctf/raid/redrover) + real-time teleport/march
across 4 objectives, ~8000 draw frames, zero exceptions. Auto-ready ON ends the turn on a
drained pool; OFF does not.

NOT verified: nothing has been built to simulator or TestFlight. `lanes.html` untouched.

## 2026-07-20 — TB action counter counts again; turn-based defaults become WEGO-15s

**The counter never moved.** Root cause: the top-left header showed only POOL REMAINING, and
`tbSpend(u,0)` on a free warp decrements personal AP but never the pool. Short warps — the most
common action in the game — listed themselves in the log and moved no counter at all. Reproduced
cleanly: three free warps grew the list to 3 rows while the header sat at "Cyan — 4/4 actions left".
Now `tb.acts` counts actions TAKEN (free or paid), reset at tbStartTurn / tbSimBeginPlanning /
hotseat handoff, and rolled back by tbUndo via a new `taken` field in the undo snapshot.
Second bug fixed in the same line: the denominator was `tbBudget()` (raw setting) rather than
`tbTeamActionCap()`, so a lone trooper opened its turn reading "2/4" as if it had already spent two.

**Turn-based defaults → simultaneous, 15s, pool 6.** Ian: "limiting everybody to two actions should
be the default, and the default should be 15-second intervals ... every 15 seconds there is a
map-wide simulation. It still kind of feels real time."
  - tbStyle 'seq' -> 'sim', shotclock '30' -> '15'. Verified end to end: with ZERO input the clock
    force-readied the seat at 14900ms and the phase moved to 'resolve'.
  - tbActivate '4' -> '2': TWO TEAM ACTIONS PER ROUND, total, across the whole squad. A first pass
    read "everybody limited to two actions" as two-per-trooper and set 6; Ian corrected it — "I said
    two actions, not six." THE SHARED POOL IS KEPT ON PURPOSE (he chose "re-tune it", not "remove
    it"), so with a 15s round the squad commits to two meaningful things per simulation and free
    short warps carry the rest of the repositioning. tbTeamActionCap still clamps to aliveUnits*2.
  - settings.mode STAYS 'teleport'. Ian explicitly declined making turn-based the app default;
    real-time remains what a new match opens in. This only changes what you get once you pick
    Turn-based.
  - Knock-on: tbMoveRange is max(free, free+step*pool), so a full 2 pool affords ~6 hexes rather
    than the ~10 a 4 pool gave — a TIGHTER envelope than before. Distance is priced, not capped.

**Already true, nothing built:** Ian hoped resolution was "random or they all go at the same time".
`tbSimResolve` already interleaves orders slot-by-slot with a Fisher-Yates shuffle inside each slot
(line ~2339), so all seats plan at once and none consistently resolves first.

Regression: 14 all-AI matches across turns/teleport/march x tdm/ctf/raid/redrover/zomboids, 1282
draw frames, zero exceptions; the TB header renders in every pool setting (2/4/6/all).

NOT verified: nothing built to simulator or TestFlight. `lanes.html` still untouched.

## 2026-07-20 — Long warps ground a trooper for N turns (TB)

Ian: "if I warp more than two hexes, I should not be able to move that character for so many turns."

`tbWarpLockTurns(d)` = `tbWarpCost(d) * TUNE.tbWarpLock` (dial, default 1, live in FEEL DIALS,
0 switches the rule off). Priced off the SAME curve the action pool uses, so one lever moves both:
a free hop (d <= tbWarpFree, i.e. 2) grounds nobody, and the further past free you jump the longer
you are stuck. At the shipped dials: d1-2 -> 0 turns, d3-4 -> 1, d5-6 -> 2, d7-8 -> 3.

It is a MOVEMENT lock only — a grounded trooper still shoots and still sets sight, so a deep warp
trades mobility for position instead of benching the unit. Verified `canShoot: true` while grounded
(an earlier reading of false was the drained pool in the same turn, not the grounding).

Armed in `tbResolveMove` — the one chokepoint every TB mover funnels through (seq orders,
simultaneous resolution, the AI, and the MP host-apply path), so it cannot diverge between them.
Consumed in `tbRefreshUnitActions` with the same CONSUME-THEN-DECREMENT shape as `tbStunTurns`:
the flag is raised for THIS turn and the counter drops afterwards, because decrementing first would
make a 1-turn lock a no-op. Enforced through `tbMoveRange` returning 0, which every mover already
reads — including the MP host's clamp of a peer's path. Carried in tbSnapshot/tbRestore so the
simultaneous rewind cannot leave a lock armed by a move that never actually resolved.

**Bug found and fixed in test:** a zero cap left a length-1 path, which `tbResolveMove` silently
ignores while `tbSpend` and `tbLogAction` still ran — a grounded trooper burned a real action and
logged "warped 0 hexes (free)". `tbOrderMove` now refuses outright and says why. Re-verified:
pool 2->2, AP 2->2, no log row.

Regression: 14 all-AI matches (seq/sim x tdm/ctf/raid/redrover, plus teleport/march x 3 objectives),
4350 draw frames, zero exceptions, grounding observed live in AI play.

NOT verified: nothing built to simulator or TestFlight. `lanes.html` still untouched.

## 2026-07-20 — Simultaneous rounds replay concurrently, not one action at a time

Ian: "I want to see the actions taken happen. I almost want to see it like it was simulated in
real time."

Resolution already animated (560ms/step, tbResolveMove sets animFrom/animTo), but it played
STRICTLY ONE ACTION AT A TIME — commanders planned simultaneously and then the round unspooled
serially, which is why it never read as a simulation. `tb.resolveQ` now holds SLOTS rather than a
flat action list: every trooper acting in the same slot executes in one tick, so their animations
overlap and the whole squad moves together.

Resolution ORDER and OUTCOMES inside a slot are deliberately untouched — same Fisher-Yates
shuffle, same sequence, just no wall-clock gap between them. A trade where one trooper kills
another before it fires resolves exactly as before. Only the pacing moved: the gap now sits
between slots instead of between actions. One repaint per slot instead of one per action.

New dial `tbSlotMs` (FEEL DIALS, default 560, range 120-1400) is the beat of the replay.
Low = snaps past like a real-time skirmish, high = readable turn-by-turn playback.

Verified by instrumenting the shared mover: 5 troopers' actions produced 5 tbResolveMove calls
inside a SINGLE slot tick (slot0 = 5 calls, slot1 = 5 calls), with animFrom/animTo set on the
movers. NOTE for future tests: TB movement animates via animFrom/animTo, NOT glidePath (that is
the real-time teleport field) — probing glidePath reports 0 and looks like a failure.

Regression: 14 all-AI matches (sim/seq x tdm/ctf/raid/redrover, teleport/march x 3), 4350 draw
frames, zero exceptions.

**Answered, not built:** the unexplained hexagons on the board are `drawPlanGhosts` — a dashed
line to a small hex outline at each trooper's PLANNED destination, drawn only during the planning
phase for your own units. Not footprints. They are newly visible only because simultaneous just
became the turn-based default; sequential never drew them.

## 2026-07-20 — Resolve becomes a cinematic: unfogged, faded, watched

Ian: "I was imagining just watching — it's almost like a coach watching a play unfold ... you should
unfog the entire map so we can watch, because this is more about strategy and less about sneaking
around." Then: "It should almost feel like a cinematic. We should even have the screen go black,
then fade in and fade out."

**Unfog during resolve.** `tbViewerGroup()` returns null while `tb.phase==='resolve'`. That is the
EXISTING AI-vs-AI spectate path, so the whole resolve inherits full visibility for free:
visibleHexSet lights every hex, and the unit draw keeps anyone whose hex is visible, so every
trooper renders. Verified 271/271 hexes and 3/3 enemies drawable in resolve; 32/271 and 0/3 in
planning, before AND after. View-only — the AI targets off its own ally group, never the viewer's,
so lifting the fog grants it no x-ray.

**Cinematic bookend.** `#cineFade`, a fixed full-screen black overlay driven by CSS opacity (no
per-frame canvas cost). Commit -> snap to black over 0.55x the dial (decisive cut) -> fade in over
the full dial onto the unfogged board -> the play runs -> fade to black -> THE FOG IS RESTORED WHILE
THE SCREEN IS BLACK -> fade up into planning. Verified beat by beat: at the final fade-in the phase
is already 'plan' and lit is 34/271, so planning never flashes into view unfogged.
New dial `tbCineMs` (FEEL DIALS, default 260, 0-900). 0 bypasses the fade entirely — verified 0 fade
calls and the round still reaches planning.

**CSS trap worth remembering:** the first pass put `#cineFade` next to a `.stage` rule that lives
INSIDE an @media block, so it silently never applied — computed z-index stayed 'auto' and
pointer-events 'auto'. Element existed, styles did not. Re-anchored at the top of the base
stylesheet. Always check a new rule's computed style, not just that the element is in the DOM.

Regression: 10 all-AI matches, 2850 draw frames, zero exceptions.

**STILL OPEN — the real-time resolve itself.** Movement during resolve is still DISCRETE: a whole
slot executes in one tick and troopers arrive instantly. Making them actually march/shoot in real
time means not taking the hard early return at the top of updateSim
(`if(rt.phase==='turns'){...ease facing...;return;}` — TB deliberately runs no cooldowns, notice,
auto-fire or AI think). The reusable pieces are the per-unit combat calls: cooldown ticking, the
staggered notice loop, `stepUnit(i)`, `autoFireAll()`, and the objective checks — while SKIPPING the
wave clock, regroup, pickup spawn and AI re-tasking. The open design question is whether auto-fire
runs freely during the replay window (true real time, but it bypasses the "shoot costs an action"
economy) or only planned shots fire. Not built pending Ian's call.

## 2026-07-20 — The resolve is now a live MARCHING simulation

Ian: "we should make it marching since that'll bring spacing into the equation and you can maneuver
to keep an enemy at a certain distance for your advantage" + "a far march means you know that person
will be there a couple turns". Fog confirmed correct as built: lifts for the sim, returns for planning.

**The discrete slot queue is gone.** A trooper's planned move acts are joined into ONE continuous
route and handed to the ordinary real-time mover. During `tb.phase==='resolve'` the REAL combat
engine runs — cooldowns, staggered spotting, `stepUnit`, `autoFireAll`, objective checks — so
troopers walk their routes and fight as they travel, and range/facing decide the firefight instead
of a discrete hex swap. A planned shot becomes an AIM: `setUnitFocus` on the target, and autoFireAll
pulls the trigger only when that target is genuinely in cone and in range.

Implemented as surgical guards on a new `tbLive()` predicate rather than duplicating the combat
body: updateSim's `rt.phase==='turns'` early-return, its `rt.phase!=='combat'` gate, the wave clock,
the zomboid clear, pickup drops, and the AI command block are all now `!tbLive()`-gated. No AI
re-tasking mid-replay — both sides committed during planning, and re-planning here would let the AI
react to things it never saw when it decided.

Replay ends when every trooper has stopped marching plus a settle beat (`tbSimSettle`, 900ms), never
on a fixed count. The hang-guard cap is DERIVED from the longest route actually ordered
(`longest*stepMs*2+2000`, floored by `tbSimMs`).

**Two bugs found and fixed in test:**
1. First cut used `tbSimMs` as a hard ceiling; a 6-hex march hit 7000ms still walking and the replay
   cut away mid-move. Cap is now derived from the ordered routes.
2. Setting `u.moveStepMs` when issuing the order was DEAD CODE — `stepUnit` recomputes its step time
   from `tempoMs()` every step and overwrites it, so the replay still walked at 2250-3038ms/hex and a
   6-hex march ate 31 seconds. The replay pace now lives inside `stepUnit` via `tbLive()`, dialed by
   `tbMarchMul` (default .55). Verified stepTimes 33/924/924/1254/1683/1683 — sprint burst, base,
   then the existing >=3-step penalty.

New dials: `tbMarchMul` (replay march pace — the main lever on how long a round feels),
`tbSimMs` (replay floor, auto-extended by route length), `tbSimSettle` (quiet beat before cutting away).

Verified: all-AI simultaneous match ran **40 rounds** unattended — 1739 live-resolve ticks, 8
concurrent tracers, real casualties, 0 exceptions. Regression: 14 matches (sim/seq x
tdm/ctf/raid/redrover, teleport/march x 3 objectives), 4726 draw frames, 0 exceptions.

**Balance note for Ian:** a full round now runs ~17s of replay because it waits for BOTH squads to
finish marching, so a cycle is ~15s planning + ~17s watching. Only 1 casualty across 40 AI rounds —
contact is rare at 2 actions with brisk marching. `tbMarchMul` is the dial to shorten the watch.

NOT verified: nothing built to simulator or TestFlight. `lanes.html` still untouched.

## 2026-07-20 — "They end one hex short": the plan preview was capped by an already-spent pool

Ian: "They have a hexagon in front of them ... They end one hex short."

Root cause, and it was a PLANNING bug, not a replay bug — the replay always marched the full route.
`tbSimPlan` runs in this order: store the plan -> `tbSpend` (charge the team pool) -> `tbApplyProvisional`.
`tbApplyProvisional` then re-capped the move with `tbMoveRange(u)`, which is derived from the pool
that had JUST been charged. Because tbMoveRange is `max(free, free+step*pool)`, paying for the move
collapses the range that is then used to validate it:

| ordered | cost | pool after | re-computed cap | trooper actually walked |
|---------|------|-----------|-----------------|-------------------------|
| 2 hexes | 0    | 2         | 6               | 2  ok                   |
| 4 hexes | 1    | 1         | 4               | 4  ok                   |
| 5-6     | 2    | 0         | 2               | 2  WRONG                |

So you paid for a 6-hex march, watched the trooper preview only 2 hexes, and then the replay ran the
full 6 from the stored plan — preview, price and outcome all disagreeing. Sequential never had this:
`tbOrderMove` caps BEFORE it spends.

Fix: trim the path once in `tbSimPlan` BEFORE tbSpend (so plan, price and preview describe the same
march), and drop the re-cap from `tbApplyProvisional` entirely — every caller now hands it an
authoritative path.

Verified at distances 1-6: preview lands on target, stored plan ends on target, replay lands on
target, and preview matches replay, at every distance.
Regression: 12 all-AI matches (sim/seq x tdm/ctf/raid/redrover, teleport/march x 2), 5380 draw
frames, 9 rounds deep, 0 exceptions.

## 2026-07-20 — One march, one action; distance is paid in turns

Ian: "Make it so one long march costs only one. But it'll cost you next; you can't
move that person for your next turn, or maybe two or three ... It should be one move,
one cost one."

The action price and the grounding used to come off the same curve (`tbWarpCost`), so
distance was charged twice — once to the shared team pool, once to the mover. With a
pool of 2 that meant a single deep march emptied the pool and auto-ready ended the
round after ONE action, while short hops (free) allowed three. Round length swung on
how far you happened to march.

Split the curve in two:
- `tbWarpTier(d)` — the old distance-band curve, now grounding-only.
- `tbWarpCost(d)` — flat **1** for any march past the free range, 0 inside it.
- `tbWarpLockTurns(d)` — unchanged numbers, priced off the tier.
- `tbMoveRange(u)` — no longer pool-derived (`free+step*pool`). Pool>0 buys a march up
  to the new `tbMarchMax` dial (default 6 = exactly the reach a full 2-action pool used
  to give); pool 0 leaves only the free hop.

Net: every commander gets the same number of decisions per round, and the long march
is a commitment by that trooper rather than a tax on the squad.

Verified live (127.0.0.1:8099, WEGO sim): cost is 0/0/1/1/1/1/1/1 for d=1..12; grounding
0/0/1/1/2/2/3/5. Two full 6-hex marches now both fit in one round (pool 2→1→0, acts 1→2)
where the first alone used to end it. A 6-hex march grounds for exactly 2 turns, can
still fire throughout, recovers on turn 3.

New dial `tbMarchMax` (TB march reach, 2–12). `tbWarpStep` relabelled "TB grounding band"
— same lever, now paid in time rather than actions. The move log names the grounding at
the moment of commitment ("marched 6 hexes (1 action) — grounded 2 turns"), since
distance no longer shrinks the visible pool and would otherwise arrive as a surprise.

## 2026-07-20 — Marches stopped one hex short: zone-of-control leaked into turn-based

Ian: "The troops are still not making it to their spots. They stop one short. The
highlight makes it, but the trooper itself with the shards does not."

Not a rendering bug and not the plan cap (the previous fix). Turn-based movement had
always resolved through `tbResolveMove`, whose loop checks adjacency and `canStand`
and **never `zocBlocked`**. When the resolve became a live march through `stepUnit`,
ZOC — a real-time rule — silently applied to turn-based for the first time. Because
you plan routes *at* the enemy, the refused hex was almost always the LAST one, so
troopers halted exactly one hex short while the planned destination still showed where
they meant to go.

It was also unfixable from the planning side: `extendPath` does check `zocBlocked` when
you drag, but enemies MOVE during a simultaneous replay, so a route that was legal when
drawn can be illegal by the time it walks.

`stepUnit` now skips the ZOC test while `tbLive()`. Real-time is untouched. A physical
block (`canStand` — someone is standing there) still stops the march, since that hex
genuinely cannot be entered, but it now announces itself instead of quietly parking the
trooper mid-route.

Verified by driving `stepUnit` in isolation (no AI, no shooting, nothing else moving):
with a known enemy parked adjacent to the destination, the TB march now walks the full
5 hexes and arrives (was: stopped at hex 4 of 5, `state:'blocked'`). The same scenario
with `tbLive()` false still blocks at one short — real-time ZOC intact. With a body ON
the destination the march still halts one short and reports "blocked — it stops short
of its mark."

Note for future debugging: every earlier probe showed marches arriving correctly,
because a clean solo march has no ZOC in play. The bug only appears when the
destination is adjacent to a *known* enemy — i.e. exactly how the mode is actually
played, and never in a synthetic route across empty ground.

## 2026-07-20 — Harvested live dials baked, device build to ianPad

Per the standing rule (harvest Ian's live values before any build that leaves this Mac,
never overwrite his feel with ours), read `hsl_tune` off his session and baked the four
dials that had drifted from shipped defaults:

| dial | was | baked |
|---|---|---|
| boltLen | 1.05 | 0.55 |
| bulletThick | 0.35 | 0.2 |
| ringSpin | 270 | 220 |
| hitAlpha | 0.55 | 0.35 |

`hitAlpha` 0.55 -> 0.35 is him continuing the "less opaque result indicators" pass past
where we left it. `hsl_bodypat`/`hsl_shardpat` were null — no trooper shape edits to
preserve this time. The seven new turn-based dials (tbWarpLock, tbMarchMax, tbSlotMs,
tbCineMs, tbSimMs, tbSimSettle, tbMarchMul) are not in his saved set yet, so they ship
at our values and are his to turn.

Built Debug and installed to **ianPad** (iPad Air 11-inch M3, iPadOS 27.0) via
devicectl, signed "Apple Development: Created via API". Launched. This is a direct
device install, NOT TestFlight — TestFlight still has build 89-era code.

## 2026-07-20 — The replay march is one continuous glide, not hex hops

Ian: "instead of it being jumpy and hoppy, it should be a smooth glide ... one speed."

Three things were making a march read as a series of little jumps, all of them real-time
rules leaking into the replay:

1. **Per-hex ease-out.** `unitRenderPos` eased each step with `1-(1-t)^3`. That is right
   for one real-time step (it lands and settles), but chaining it decelerates INTO every
   hex and accelerates out — six hexes = six hops. The turn-based march now interpolates
   LINEARLY; real-time keeps the ease.
2. **Sprint burst.** `stepUnit` re-flags the first two steps of any player order as an
   evasive dash (`base*.72`), so a march started fast and then slowed. Suppressed while
   `tbLive()`.
3. **Slow last leg.** `if(taken>=3) stepMs*=1.35` — a real-time cost for over-extending a
   single order — made a long march visibly change gear partway through. Also suppressed
   in the replay.

Equal-duration linear segments join into one constant-velocity travel along the path.

Verified by sampling `unitRenderPos` every 20ms across a 6-hex march: step durations
uniform at 1260ms, and **222 of 228 motion samples land on exactly 1.043 px/20ms**
(p05 = p95 = median). The six outliers are the sampler straddling a step boundary, not a
speed change. Pace stays on the `tbMarchMul` dial.

Built and installed to ianPad.

## 2026-07-20 — The per-step hex pulse is gone

Ian: "There's an animation when you take a step that lights up the hex you're stepping
on, and I think that's unnecessary."

Removed from BOTH per-step movers: `stepUnit` (real-time and the turn-based march) and
`tbResolveMove` (seq orders, the AI, the MP host-apply path). Killing only the first
would have left the flash alive in every mode except the one he was looking at.

It fired once per hex per trooper, so a squad marching six hexes threw ~18 ring flashes
across the board — the movement read as strobing rather than travelling, and the new
constant-speed glide already shows where everyone is going. Every other `fx` pulse
stays: impacts, warps, deploys, wall breaks, pickups, raid tokens. This was the one that
fired constantly and carried no information the glide didn't.

Verified: a 6-hex march now emits 0 fx pulses (was 6) and still arrives, while a single
`damageUnit` still emits 1 — the informative effects survive.

Built and installed to ianPad.

## 2026-07-20 — Wall pushes register on their own; contact is the cone, not a radius

**Push bug.** Ian: "Wall pushes do not register unless you make a move right after it."

`tryPushWall` refuses while `u.sprinting` or `u.moveCooldown>0` — fair in real time,
meaningless inside a turn. The PROVISIONAL push (planning applies acts to the local board
so the next action reads the new state) itself sets `moveCooldown = tempo*1.5` = 3375ms,
and **`tbRestore` does not restore `moveCooldown`**, so that value survived the rewind.
At resolve the trooper was still "recovering" from a push it had not actually made yet,
and the real push was silently refused. `tbSimResolve` only zeroed `moveCooldown` inside
its `if(route)` branch — so planning a move on top happened to clear it, which is exactly
why the bug presented as "it only works if you move after."

Now cleared for every planned trooper before any act is applied. Verified: push-only
resolves (wall moves, trooper takes its hex), push+move also resolves.

Root cause worth remembering: provisional planning state leaking past the rewind.
`tbSnapshot`/`tbRestore` carry hex/facing/order/stun/warp-lock but NOT the real-time
cooldown fields, so anything the provisional apply writes there is permanent.

**Contact rule.** Ian: "it should not matter if you're in weapon range of any enemy; it
should depend on whether that trooper is looking at that enemy, such as when an enemy
trips over the line-of-sight cone."

`rtInContact` was a flat 3-hex RADIUS ignoring facing, so a trooper counted as in contact
with someone stood behind its back — and paid the contact move-reach penalty for it. It
now uses `coverageInfo`, the same cone+range+LOS test the shooting code uses. Distance and
known checks stay first as cheap early-outs (this runs from the status line and
`rtMoveRange`).

Verified across all six bearings at equal distance with the trooper facing one way: only
the enemy actually in the cone registers contact (reach 3 -> 2); the other five do not.

Note this is a REAL-TIME reach rule (`rtMoveRange`); in turn-based it changes the
"· in contact" readout only, since `tbMoveRange` is separate.

Built and installed to ianPad.

## 2026-07-20 — Neutral zone: kick the trooper who crowds you

Ian: "there should be a perk for when somebody runs up on you ... whoever encroaches on the
other can be clicked, and it will kick them five hexes away, stun them ... like a neutral
zone infraction."

Every trooper projects a neutral zone (`nzZone`, default 1 hex). Whoever STEPS INTO it
commits the infraction and can be kicked back out by the trooper they crowded. The rule is
about who CROSSED, never who is nearer — his case: A crosses the whole map and stops two
hexes off B (legal, nobody encroached); B then steps forward into the zone, and B is the
offender despite A doing all the travelling. So the flag is written by the MOVER against
whoever it closed on, at the moment the gap is crossed.

Decisions (his): the kick is **free** — it is a penalty, not a down — and the flag persists
**until the offender leaves the zone or gets kicked**.

- Only self-propelled movement offends. Being shoved, crushed, knocked back or respawned
  into a zone is not a choice, so it never flags. Hooked into the three real movers:
  `stepUnit`, `tbResolveMove`, and the teleport warp.
- `nzSweep()` runs after any movement, because the victim walking away clears the offence
  just as surely as the offender retreating.
- Kick shoves straight back down the line of the infraction; walls, edges and bodies stop
  the slide early, so where you let someone crowd you matters as much as whether you answer.
- `stunUnit` already speaks both dialects: a ms timer in real time, one lost turn in TB.
- Turn-based and teleport only. Not callable mid-replay — you answer between snaps.
- MP: routed host-authoritative (`nzkick` input, re-validated on the host), per the invariant.
- Board marks it: an amber OUTLINE on flagged encroachers plus chevrons pointing the way
  they'll be thrown. No fill, no glow; intensity breathes over ~1s.

Dials: `nzZone` (1), `nzKick` (5), `nzStunMs` (1200, real-time only — any value >0 costs a
whole turn in TB).

Verified: (1) his exact scenario — after A steps in, B can kick A and A cannot kick B;
(2) at 2 hexes nobody can kick; (3) on open ground the kick travels the full 5, stuns, and
clears the flag; (4) against a board edge it travels 1 and still stuns — the slide is
correctly terrain-limited; (5) both turn-based (1 lost turn) and teleport (1200ms).

Built and installed to ianPad.

## 2026-07-20 — Turn-based frames the whole board

Ian: "During turn-based, I am in full screen on Mac Catalyst, and I don't see the entire
screen, and my team's cut off out of frame. For turn-based, if the whole map is in frame
the whole time, that would not bother me."

TWO things were cutting the squad off, and only fixing both works:

1. **Squad framing.** The camera framed trooper POSITIONS + ~2.5 hexes, so anything outside
   that box was off-screen by design.
2. **Cover-scaling.** `viewZoom()`'s desktop path (`_deskFill()` — pointer:fine and aspect
   >= 1.05, i.e. exactly a wide Mac window) scales by `base * Math.MAX(CW/_arW, CH/_arH)`.
   `max` is COVER, not contain: it fills the limiting axis and CROPS the other. Deliberate
   elsewhere (Ian: "the outside of the battlefield should never be centered" — cover keeps
   dead ring-space out of frame), so real-time keeps it.

New `tbFitCam()` bounds every non-fallen hex and fits it into the MEASURED usable frame with
`Math.MIN` — contain — anchored at the frame centre, so the board lands between the top pods
and the dock rather than behind them. A shrinking arena still tightens up instead of framing
void. Letterboxing is the trade he explicitly accepted.

Verified by simulating a Catalyst-fullscreen usable frame (aspect 2.08), since the automated
browser window refused to resize:

| | zoom | board off-frame | units off-frame |
|---|---|---|---|
| old cover-scale | 2.10 | 92 of 271 hexes (34%) | 6 |
| new contain fit | 1.13 | 0 | 0 |

**Mac Catalyst does not actually build here.** `SUPPORTS_MACCATALYST = YES` in the pbxproj,
but Capacitor's Capacitor.xcframework and Cordova.xcframework ship no Catalyst slice, so
`-destination 'platform=macOS,variant=Mac Catalyst'` fails. What Ian is running on the Mac
is the iOS app on Apple Silicon ("Designed for iPad"), which is the same code — so the fix
reaches him through a normal iOS build, not a Catalyst one.

Built and installed to ianPad (launch reported Locked — device was locked).

## 2026-07-20 — Build 98: mortar deleted, TB pinned to fast, ring whip un-inverted

- **Mortar removed entirely**, not shelved. It was the only weapon with `arc`/`splash`, so the charge-then-burst subsystem went with it (`MORTAR_*`, `mortarBurst`, `mortarChargeTick`, `drawMortarCharges`, the shell-lob arc, the `mortarCharges` MP snapshot field) plus `mortar.mp3`. Historical comments in `WEAP`/`HIT_TABLE`/`SQUAD_PRESETS` were kept — they record why.
- **Turn-based pins itself to fast tempo** (`TB_TEMPO` 1800) inside `tempoMs()`. Tempo is a real-time pressure dial; in turn-based a slow setting only slows the replay you watch. Forcing it at the one source catches march pace, glide durations and the replay hang-guard together. The Tempo row now hides under turn-based.
- **Ring movement whip was inverted.** `r.a` is a WORLD angle, so `r.va -= turn` drove the ring backwards in world space instead of letting it lag. Now `+=`, with the spring-damper doing the return. The first step of a route had no prior heading and used a fixed arbitrary kick; it now derives from how sideways the step is relative to the sightline.
- **Turn-based shots used a hardcoded `travelMs: 200+dist*80`**, bypassing the jolt/float dials — flat constant speed. Routed through `flightMs()` so TB rounds share the real-time slow-launch-then-accelerate curve.
- **Wall borders 5x thicker**, `HEXR`-scaled, path inset by half the stroke so the border stays inside its hex.
- **Ian's silhouettes re-harvested and baked** verbatim, five classes verified match-for-match. His `'sniper|c'` is inert (`bodyMaskMap` only reads `'|s'`) and deliberately not baked.
- **The bullet-flight dials were mislabelled.** `joltMs` read "Jolt speed / lower = snappier crack" while driving the SLOW launch; `floatMs` read "floatier bullet time" while driving the FAST finish. Those descriptions were written for the original fast-then-floaty intent and never updated when the curve was re-tuned to slow-then-accelerate — so tuning by them yields the opposite of what they promise, which is how Ian's saved `40/170` came to exist. Relabelled **Launch pace / Finish pace / Knee**; keys unchanged so saved values still load. Ranges opened (`joltMs` 40-400, `floatMs` 15-800) because both baked values sat pinned at their old bounds with no travel left in the wanted direction.

**Ship state:** build 98 uploaded to TestFlight (ASC app 6787243724). 97 was already taken on ASC even though the local file also said 97 — always check `fastlane ios asc_build_status` before bumping. Both `CURRENT_PROJECT_VERSION` and `Info.plist` `CFBundleVersion` set explicitly.

**Verified:** headless 2v2 to completion with a stubbed virtual clock (shots fired/rendered, kills, wave advance), zero console errors, zero residual refs to removed identifiers, trio byte-identical, `DEV_IAP_STUB=false`, one rAF per `loop()`, both `new Peer()` calls carry `PEER_OPTS`. **Not verified: feel** — whip direction, TB pace and wall-border weight need Ian's eye on device.

## 2026-07-20 — Build 99: enemy deploy zones sealed, CTF reads as score-at-enemy-base

- **Anti-spawn-camp.** New `deployLocked(h,ui)` vetoes movement into an enemy deployment zone. In **Raid** every base corner is off-limits to enemies — fallen raiders respawn into their own corner (`raidRespawnTick`), so a squatter was killing people as they materialised; tokens sit `raidTokenOut` hexes out toward the middle, so contesting one never requires stepping into a base. In **Red Rover** only the *offense* corner seals — defender end zones stay wide open, since an offense trooper standing in one is literally how you score (`rrScoredZoneOwner`), and sealing them would make the mode unwinnable.
- It hooks into `zocBlocked`, **not `canStand`** — respawn and the ring-cascade slide both go through `canStand` and must still be able to place a trooper in its own corner.
- **CTF was teaching the opposite of its own rule.** Every base drew `HOME`, but you score at an *enemy* base. Bases now label from the viewer's side: `GOAL` on enemy bases, `DEFEND` on your own — the same RUN/END ZONE trick Red Rover already uses.
- The base you are actually running the flag to gets a **second outline ring**, one clear tier above the other enemy bases — expressed as another sparse outline, not more light.
- The carrier gets an **outline chevron** aimed at that base, and flag pickup names the destination **by team color** in the status line. All four cues read off `ctfGoalHex`, the same helper the scoring test uses, so they cannot drift apart from the rule.
- **Fog gate dropped on base rings.** A base is fixed, known map geometry like a Red Rover end zone, not intel — hiding the objective until you happened to spot it made the mode unreadable.

**Ship state:** build 99 uploaded to TestFlight (ASC app 6787243724). 98 was already on ASC, matching the local file this time. Both `CURRENT_PROJECT_VERSION` and `Info.plist` `CFBundleVersion` set to 99 explicitly.

**Verified:** trio byte-identical, `DEV_IAP_STUB=false`, `RELEASE_HIDE_MP=false`, one rAF registration inside `loop()`, archive + export + upload clean. **Not verified: feel or play** — no match was run against this build. The deploy-zone veto and every CTF cue need Ian's eye on device.

## 2026-07-21 — Two bugs Ian hit on device: Raid tokens uncatchable, CTF labels stuck on team 0 in hotseat

- **Raid tokens could never be picked up.** `checkRaid()`'s pickup gate required `tk.hex===homes[tk.home]` — true back when tokens sat right on the home hex, but `raidTokenOut` (default 3, added 2026-07-19 in `e6e9cca`) moves a resting token's hex a few steps off its home toward the middle and never touched this gate. At the default dial, `tk.hex` never equals `homes[tk.home]` again, so the inner "am I standing on it" loop never ran for anyone — Raid has been fully unplayable since the offset shipped. Dropped the stale hex-equality check; the inner loop already checks `u.hex===tk.hex` so pickup now fires wherever the token actually rests. Verified live via console (`checkRaid()` against a token at its real offset hex) — pickup now succeeds, still correctly refuses an ally standing on their own token.
- **CTF GOAL/DEFEND labels didn't actually read from "the viewer's side" in hotseat.** Build 99's claim above only holds for a lone human team. The label code picked `_myT` via `units.find(u=>isMyTeam(u.team))`, which resolves to whichever human team is first in `units[]` — never the per-turn viewer. With two human teams sharing a device, team 1's turn still showed team 0's GOAL/DEFEND, ring, and carrier chevron. Swapped to `S.current`, the same per-turn anchor `viewerOverlapHexes`/`drawLane`/`renderGameToText`/the scoreboard highlight already use for this exact purpose. Found by `/code-review`'s workflow pass on the build-99 diff.
- Both are one-line fixes, applied identically across the trio (`app/www/index.html`, `index.html`, `cascade-lanes.html`); `lanes.html` left untouched — it predates `raidTokenOut` (tokens still sit on the raw home hex there, so its copy of the same gate is not actually broken) and never had the CTF viewer-side code at all.

**Verified:** Raid pickup fix confirmed live via browser console against a real `newGame()` state (token offset from home by the default dial, pickup fires, ally self-pickup still blocked). CTF fix verified by code inspection only — `S.current` is guaranteed to hold a team `isMyTeam` accepts once `ensureSelection()` has run, matching how the file uses it everywhere else. **Not verified: on-device hotseat CTF play** — Ian should confirm labels flip correctly when passing the device between two human seats.

## 2026-07-21 — Crossed paths get a grace period instead of an instant order-wipe

- **Ian: "if you run into somebody, it just kills your [move] ... there should be some resolve in paths that cross ... not a complete [stop] ... just needs to do a little bit better."** `stepUnit()` treated every blocked next-hex the same — wall, zone-of-control, *or* another unit standing there — by wiping the entire remaining order on the spot (`state='blocked'`). Worse, if that unit was mid-squad-move, `checkGroupCohesion()` reads `state==='blocked'` and immediately shatters the whole formation's orders too, so one trooper clipping another unit's path could cancel three troopers' plans.
- New dial **`moveBlockGraceMs`** (default 650, FEEL DIALS: "Path-cross patience") — when the block is specifically another **unit** occupying the hex (`unitAt`, not terrain/ZOC), the marcher waits quietly and retries instead of giving up immediately. `state` is left untouched during the wait, so cohesion isn't tripped by a momentary bump. Only once the grace window elapses does it fall back to the old hard-stop (order cleared, `state='blocked'`, same TB event message as before). Wall and zone-of-control blocks are untouched — they still stop a march immediately, since those aren't "somebody's path," they're the rule.
- Applied identically across the trio; `lanes.html` left alone.
- **Verified live via console** (four scripted scenarios against real `newGame()` state, all four the code should produce): (1) first contact with a live blocker preserves the order and leaves state alone; (2) an immediate retry inside the grace window still preserves it; (3) once the blocker steps off the hex, the march completes normally and the timer clears; (4) a blocker that never moves still gives up once `moveBlockGraceMs` elapses, matching the old behavior exactly. Also confirmed a transient block during a 2-unit group move no longer breaks `checkGroupCohesion()` (follower's order/groupId survive), and that a wall block (no unit involved) still wipes the order immediately with zero grace. **Not verified: feel** — the 650ms default is a starting guess, not harvested from Ian; he should dial `moveBlockGraceMs` to taste on device.

## 2026-07-21 — Raid token visibility + rifle/sniper/SMG reload rebalance

- **Ian: "i cant see the flags, in raid."** The base ring/banner overlay draws unconditionally (RAID overlay v2), but the token *diamond* itself was gated on `vis.has(th)||mineBase||(carried&&isMyTeam(cu.team))` — an enemy base's token stayed invisible until you'd physically scouted that hex, even though CTF's flag marker was deliberately made fog-independent for the same reason ("a base is fixed, known map geometry... hiding your objective until you happen to spot it made the mode unreadable"). Raid never got the equivalent fix. Changed the gate to `!carried||isMyTeam(cu.team)||vis.has(th)`: a **resting** token (still sitting at its base) is now always drawn, matching the CTF flag's always-visible start position. A **carried** token stays fog-gated unless it's your own courier — deliberately *not* a full mirror of CTF, so picking up a token doesn't instantly X-ray the runner's live position through fog the way CTF's flag carrier does (that would contradict the standing "no X-ray on unseen troopers" rule).
- **Ian: "speed up the reload rate for rifle and sniper so that it equates to the mg and br"**, then **"number 1 but also slow mg down a little bit"** — no literal `mg`/`br` weapon keys exist; confirmed with Ian that `mg` = the shotgun-keyed weapon (labeled "SMG") and `br` = `burst`. Changed `WEAP` reload: `rifle` 1000→300 (now matches the SMG's old rate), `sniper` 2000→1500 (now matches `burst`), and `shotgun`/SMG eased back 300→400 per the follow-up ask. Net effect: rifle is now the fastest-reloading weapon in the roster (300ms, ahead of SMG's new 400), and sniper trades its solo-slowest reload for a tie with burst — its edge stays long range/accuracy, not reload speed.
- Both applied identically across the trio (`app/www/index.html`, `index.html`, `cascade-lanes.html`); `lanes.html` left untouched per usual.
- **Not verified: no live browser or device session was available this pass** (Catalyst/TestFlight aren't reachable from here) — only confirmed via code reading and `node --check` syntax validation on the extracted script. Ian should confirm on device: raid token diamonds now show at unscouted enemy bases (and still hide once an enemy picks one up and runs, unless it's your own base/courier or you've actually spotted them), and the new reload numbers feel right — rifle now out-reloads the SMG, which may want a look given SMG was the roster's "rapid-fire" identity.
- **Bullet knee (joltMs/floatMs/joltHexes) — no code change.** Ian reported the opposite of the shipped default (fast-before/slow-after vs. the intended slow-launch/fast-finish) but clarified he already has it hand-tuned on the Catalyst build — that's his live FEEL DIALS value, not a stale-store bug, so per the never-clobber-device-dials rule this was left alone. If he ever wants the shipped default back, "reset dials to defaults" in FEEL DIALS does it without any code involved.

## 2026-07-21 (spec, not yet built) — Per-team situational bolt colors ("rainbow laser show")

**Ian's ask (paraphrased from a voice note):** every team already fires bolts in its own team color, but he wants three *firing situations* — peeking around a corner/wall to shoot, firing while braced against a wall, and firing while wingman-buffed — to each render in a color that's *relative* to the shooter's own team color, the same relationship for every team, so the whole board reads as a varied "rainbow" of situational cues instead of one flat color per team. Confirmed scope explicitly EXCLUDES flank hits, which keep their existing universal magenta impact-flash. Also flagged mid-design: the current wingman buff icon is a hardcoded purple, which the code comment claims is "nobody's team color" — false, Violet's real team color IS purple (`#b26bff`), so today's wingman cue silently collides with an actual team whenever Violet is in the match. This design fixes that collision as a side effect.

**Mechanism — hue-rotation from each team's base color, computed once, not per-frame:**
- New helper `hueShiftHex(hex, deg)`: hex → RGB → HSL, rotate hue by `deg`, HSL → hex. Placed near `COLORS` (app/www/index.html:654), not near `hexA` — it's a one-time table build, not a per-shot runtime call.
- New static table `SIT_COL = COLORS.map(c => ({corner: hueShiftHex(c.c,180), wing: hueShiftHex(c.c,90), brace: hueShiftHex(c.c,-90)}))`, built once at module load.
- Offsets: **corner/peek +180°** (complementary — cyan→red, matches Ian's own "inverted red" example), **wingman +90°** (cyan→purple, matches Ian's own example), **brace −90°** (the remaining cardinal point — cyan→chartreuse; value not specified by Ian, chosen for even 90°-spacing and to double as the wingman-purple-collision fix).
- Known trade-off, disclosed and accepted: with only 6 team colors, some rotated hues land within ~20° of a *different* team's actual base color (Violet's brace ≈ Cyan's base; Emerald's corner ≈ Rose's base). Shipping the plain formula first; only adding a "nudge away from any live match team's hue" correction if this actually causes confusion in real matches (most matches run 2-4 teams, not all 6 at once).

**Trigger signals — all three already exist in game logic, just never threaded into shot color:**
- Corner/peek: `info.peek` (already computed inside `coverageInfo()`, app/www/index.html:1148 — "a wall tucked against the shooter's own hex, angled toward this target").
- Wingman: `info.winged` (already computed in the same function — `wingMul>1`).
- Brace: `braced(shooter)` (app/www/index.html:1172, existing standalone function — any adjacent wall, direction-agnostic).
- Resolved to a single `sit` field (`'wing'|'corner'|'brace'|null`) **at shot-creation time**, priority **wing > corner > brace** (wingman is the rarest/most dynamic signal and is also the collision fix; brace alone is extremely common so it loses to the more specific states). Stored once on the `shotFx` entry rather than re-resolved every render frame.
- Threaded through the two real fire paths that compute `info` via `coverageInfo`/`coverInfo` — `triggerFire` (~1716) and the turn-based discrete-fire path (~2509/2516). The shield-reflect bolt (~1712) is explicitly OUT of scope — it doesn't go through `coverInfo` and is a rare bounced-shot edge case; it keeps plain team color.
- Added to the MP snapshot serialization (`shotFx.map` ~3294 / restore ~3317) so a joining guest renders the same situational colors the host computed, instead of only ever seeing flat team color.

**Rendering change:** in `drawShotTracers` (~3100), `scol` currently always reads `s.col` (flat team color). Change to `const scol = (s.sit && shooter) ? SIT_COL[shooter.team][s.sit] : s.col;` — this one substitution cascades through every existing use of `scol` (gradient stops, wake stroke, muzzle flash, core dot), so the rest of the function is untouched.

**Bolt shape ("no nerf balls," Ian's words):** separate from color, the current head-dot at line 3105 is a filled circle, and the existing `EXP.plasmaArt` toggle makes that dot *bigger and blurrier* — the opposite of what he wants. Replacing the circular head-fill with a small forward-tapered kite/spike aligned to the bolt's direction (`ux,uy`), keeping the existing glow but reading as a blade of light rather than a ball. This is a shared code path, so it affects the shape of ALL bolts (colored or not) — colors are unaffected by this change, only the head shape.

**Unchanged:** flank-hit magenta impact-flash; shots with none of the three states keep today's flat team color; kill-zone tinting, wall-stop, miss-deflection, and every other existing tracer behavior.

**Verification plan (no live device/browser session available for this pass, same as the raid-token and reload work above):** code review + `node --check` syntax validation only. Ian should confirm on device once built: each of the three situations visibly recolors bolts relative to that team's own color (not a fixed universal color), the wingman purple-collision is gone (Violet's wingman shots don't look like a generic "buffed" cue anymore), priority resolves sensibly when states overlap, and the sharpened bolt head reads as intended rather than as a regression to the plain tracer look.

**Approved by Ian in chat 2026-07-21** (offsets, priority order, and the bolt-shape change all confirmed). Ian opted to skip a separate plan doc and go straight to implementation.

**Built.** `hueShiftHex()` + static `SIT_COL` table added next to `COLORS` (app/www/index.html:654); `shotSituation(info,s)` added next to `braced()` (~1175, priority wing > corner > brace); both real shot-creation sites (`triggerFire` ~1719, `tbShot` ~2519) now resolve and store `sit` on the `shotFx` entry; `drawShotTracers`'s `scol` now reads `SIT_COL[shooter.team][s.sit]` when a situation is set, else the old flat team color; the bolt head-dot (was a filled circle) is now a forward-tapered kite along the bolt's own direction, addressing "no nerf balls" — shape only, doesn't touch color/glow; MP snapshot serialize/restore carries `sit` so guests see the same colors the host computed.

**Bonus fix found mid-implementation:** while confirming Ian's "purple is a team color" correction, found the wingman shoulder-icon (~3216) was hardcoded to `'#b26bff'` — not just *close to* Violet's team color, the literal same hex value. Its stale comment claimed "purple = nobody's team color." Changed it to `SIT_COL[u.team].wing`, same +90° relationship the wingman bolt color now uses, so the icon can no longer be mistaken for an actual Violet trooper. This was outside the original bolt-only spec but is the same root bug, so fixed in the same pass.

Applied identically across the trio (`app/www/index.html`, `index.html`, `cascade-lanes.html`, all byte-identical after edits); `lanes.html` untouched per usual.

**Verified:** `hueShiftHex` math checked numerically in isolated Node — cyan(184°) → corner=#ff0f00(4°, red) / wing=#8e00ff(273°, purple) / brace=#71ff00(93°, chartreuse), matching Ian's own examples exactly; a +180 roundtrip returns to the original hue (no bug in the HSL conversion). All three trio files pass `node --check` on the extracted script and remain byte-identical to each other. **Not verified: no live browser/device session available this pass** — same limitation as the earlier raid-token/reload work today. Ian should confirm on device: bolts actually recolor by situation and read as distinct per team, the wingman pip no longer looks like a Violet trooper, priority resolves sensibly when states overlap (e.g. a wingman-buffed unit that's also wall-braced shows wing's color, not brace's), and the sharpened bolt head looks like a blade rather than a regression.

## 2026-07-21 — Arc reactor cooldown glow, bolt light, darker board (Ian: "give me some sliders to mess with")

**Ian's ask:** unify move/teleport/fire cooldown into one glowing "arc reactor" centered on the trooper's body (existing behavior already looked like one by accident on some moves); make team bolts look nicer and throw light onto walls they meet; darken the purple board background and the walls (walls read too pale/"white" against the dark board). All four requested as **tunable, not guessed values** — mid-conversation Ian interrupted with "give me some sliders to mess with in settings," so every new visual is a FEEL DIALS entry rather than a baked constant.

**Arc reactor.** The three cooldowns already shared one indicator — the "COOLDOWN UNDERGLOW" (gold=move, magenta=warp, orange=fire, closest-to-ready wins) — but it drew as two ellipses offset under the trooper's feet, reading as a ground shadow, not a chest light. Recentered it on the hex core as a `createRadialGradient` (drawn *before* `drawUnit`, so it sits behind the shard silhouette and shows through gaps/broken-plate ghosting — brightest near center, fading toward the rim, i.e. "mostly the body shards") plus a small bright ring drawn *after* `drawUnit`, riding the existing dark hub dot, so the reactor always reads at a glance even at full armor. Same color/priority logic as before, just reshaped. `app/www/index.html` ~3208-3211.

**Bolt light.** Bolts already had a glow/gradient/shadowBlur wake stroke (`drawShotTracers` ~3107) — made its width and alpha dial-driven multipliers instead of fixed. New: a wall that stops a bolt (the existing `wc`/`wcH` block in `resolveShotFx`, ~1781) now also pushes a team-colored `fx` entry with a `glow:true` flag; the `fx` render loop (~3205) draws an additive (`globalCompositeOperation='lighter'`) radial bloom for any `glow` entry, gated on the new `wallFlashA` dial. Team-tagged so it's fog-checked exactly like an enemy tracer — can't leak a hidden shooter's position. Bullets still stop dead at walls per the existing invariant; this is a lighting-only addition, no gameplay change.

**Darker board.** Canvas bg gradient (`draw()` ~3121) was brightened 2x from `#0e1730`/`#080d1a` because that pair "read near-black on an iPad" (Ian, earlier session) — rather than re-guess a fixed darker value and risk the same complaint, `bgDark` blends between today's bright stops and those exact old ones via a new `mixHex(a,b,t)` helper (next to `hexA`). Walls only ever render one live style now (`hard`/`wtype` branches are dead code — `setWall` always forces `wtype:0,hard:false`); `wallDark` blends that live fill+border toward near-black. Both dials default to 0 (today's exact look).

**7 new FEEL DIALS**, all appended to `TUNE_META`/`TUNE_DEFAULTS`, all default to a no-op (1× multiplier or 0) so nothing changes until Ian moves a slider: `reactorR`, `reactorAlpha`, `boltGlowW`, `boltGlowA`, `wallFlashA`, `bgDark`, `wallDark`.

Applied identically across the trio (`app/www/index.html`, `index.html`, `cascade-lanes.html`, byte-identical after edits); `lanes.html` untouched per usual.

**Verified live in Chrome** (localhost:8099, not his usual :8080 — separate localStorage origin, no risk to his real dial values): started a real match, confirmed the reactor glow renders centered and bleeds through the shard silhouette on a firing trooper; opened FEEL DIALS and confirmed all 7 new sliders appear with correct labels/ranges/defaults; dragged `bgDark`+`wallDark` to 1 and confirmed the board visibly darkens (background and wall fill/border both go noticeably darker); confirmed no console errors and `node --check` passes on the extracted script. `wallFlashA` — the live match never happened to route a shot into a wall during the test window (AI pacing + a throttled automated tab made this hard to force reliably), so instead verified it directly: pushed a synthetic `glow:true` fx entry at a visible wall hex with the dial at 1, forced one `draw()`, and diffed canvas pixels before/after (max channel delta 203 in the sampled region) — confirms the code path executes and paints visible light, not just that it doesn't throw. `boltGlowW`/`boltGlowA` confirmed present and wired but not exercised at non-default values against a live bolt. **Ian should confirm on device:** the reactor reads correctly across all three cooldown colors in a real firefight, wall-impact light looks right during an actual firefight (not just the synthetic pixel test), and pick real default-off values are fine for App Store build vs. whether `wallFlashA` should maybe ship on by default.

## 2026-07-22 — Red Rover edge-side defense zones + vision grace period

**Ian's ask.** Two related fixes from the same conversation: (1) Red Rover's defenders could camp risk-free inside their own small 7-hex corner disc, since `deployLocked` already seals it against enemies — Ian's read was "you shouldn't be able to camp on your spawn... you should have to defend your whole side of the hexagon," with scoring/passage as "the runners just have to make it thru the edge of a side," explicitly scoped to Red Rover (not Raid, whose token-steal-and-bank concept doesn't fit the breach-a-line framing). (2) separately, "you shouldn't be able to see the enemy for the first five seconds... let everyone spread out," as a tunable dial, every wave.

**Red Rover defense zones — corner disc → board-edge strip.** Each defending team's zone (still per-team, still corner-slot-clustered via the existing `rrCornerSlots` draw) is now the whole straight run of boundary hexes between its assigned corner and the next one, thickened inward — not a radius-1 disc. New `edgeSideZone(slot,trim,depth)` (next to `DEPLOY_CORNERS`, app/www/index.html ~1088): walks `DEPLOY_CORNERS[(slot+2)%6]` steps from the corner vertex (verified algebraically — that direction is exactly the corner-to-corner vector for every one of the 6 slots), trims 2 hexes off each end of that run, then unions a radius-`depth` disc around each remaining boundary point. `buildDeploymentZones(teamIds,slotsOverride,edgeTeams)` gained a third param: team IDs in `edgeTeams` get the edge strip, everyone else (including Red Rover's offense, which only spawns there) keeps the original 7-cell disc. Both Red Rover call sites (`newGame()` ~1514, `rrNextRound()` ~1626) now pass `deployTeams.filter(t=>allyOf(t)!==offAlliance)` as `edgeTeams`. New `rrEdgeDepth` TUNE dial (default 2, range 1-4) controls thickness; Raid/CTF/default deploy zones are untouched (no `edgeTeams` passed, same disc as always).

**Bug caught by headless AI-vs-AI testing, not code review:** the first version's corner buffer excluded cells by run-*index* only (trim=2 hexes along the boundary), but a depth-2 disc centered on the trim cutoff still reaches back to — and past — the actual corner, bleeding into the *neighboring* team's side. A 3-player and 6-player headless Red Rover sweep (Playwright, `performance.now` stubbed to a virtual clock, `updateSim` driven directly in a tight loop — the established technique from `.learnings`) caught a consistent 1-cell (depth 2) to 15-cell (depth 4) overlap between every adjacent defended side, every round. Fix: the corner exclusion has to be a live distance check, not a fixed constant, and the exclusion radius must equal `depth` itself (`hexDistance(h,corner)>depth` on both corners) — confirmed by sweeping margin values 0 through 4 past depth at every one of the 6 corner pairs; margin `< depth` always leaked, margin `=== depth` measured zero overlap at every depth 1-4 and every pair. Re-ran the full 2p/3p/6p sweep across depth 1/2/4 after the fix: zero overlap, 6-10+ rounds per match with no stalls, corner reshuffling and round-robin offense rotation all correct, `rr.score` net-zero bookkeeping intact.

**Vision grace period — new `visionGraceS` TUNE dial (default 5s), all modes, every wave.** `startWave()` now sets `rt.visionGraceMs=TUNE.visionGraceS*1000` unconditionally (not just `firstWave` like the existing 3-2-1 countdown); `updateSim`'s combat branch decrements it alongside `rt.phaseMs` (so it doesn't burn down during the frozen countdown); `enterRegroup()` zeroes it so a wave that ends early never bleeds a stale grace window into the next phase. Gated at four points once the timer's live: `tryNotice()` returns before any spot-accumulation runs (nobody gets newly noticed — already-known enemies from a prior wave stay known, only *new* spots are blocked); `unitKnownToTeam()` short-circuits to `false` (closes a second path to the same information — its plain-LOS-within-3-hexes fallback would otherwise still arm zone-of-control and contact-pinning even though `tryNotice` never fired); the real per-frame unit-sprite loop skips any non-`tbMineView` unit outright; and the enemy peek-wedge overlay + enemy warp-trail rendering are both suppressed the same way (both were fog-gated like a tracer, which would otherwise still telegraph a rough position or facing during the blind window).

**Scope note, not yet confirmed with Ian:** the `unitKnownToTeam` gate means ZoC and "in contact" move-range pinning are also suppressed during grace, not just visual sighting/targeting — a deliberate call to make the blackout airtight (an invisible enemy that still projects a ZoC wall would be a contradiction), but broader than "can't see the enemy" read literally. Flagged for him to weigh in on if it plays wrong.

**Verified headless (Playwright + stubbed clock):** a 1v1 TDM run confirmed the exact expected sequence — zero kills through the 3s countdown + 5s grace, first `u.seen` entry at 9550ms (550ms after grace lifts, matching the existing `SPOT_BASE_MS` notice delay almost exactly), first kill well after that. **Verified visually in Chrome:** forced an enemy unit hex-adjacent to a human-controlled trooper (so fog would trivially reveal it if not for grace) and screenshotted mid-grace — the enemy sprite does not render at all despite being one hex away; letting the match continue past the grace window, the same enemy engaged and scored a kill, confirming targeting/rendering both resume normally the instant grace ends.

**Follow-up same day — reveal fade ("have the enemies blink in... or fade in," Ian).** The vision-grace reveal (and, as a side effect, stepping out of fog or respawning generally) used to be an instant pop from not-rendered to full opacity. New `u._vis`/`u._revealT` tracking added to the main unit-render loop (`drawWorld`, app/www/index.html ~3221): the instant a unit flips hidden→visible, `_revealT` stamps `performance.now()`; every frame after that computes `revealA=min(1,(now-_revealT)/REVEAL_FADE_MS)` (350ms) and threads it into `drawUnit`/`drawTriBeing`/`drawZomboid`'s own `ctx.globalAlpha` (multiplied against their existing `dim` opacity, not wrapped around the call — `drawUnit` sets an absolute `globalAlpha` internally, which would otherwise clobber an outer multiplier during the body's own drawing). Applies uniformly to every unit, not just grace-hidden enemies — a trooper respawning in Raid/Red Rover or a unit stepping out of fog on its own now also fades in, which reads as consistent rather than as a special case tied only to the grace window. Peripheral overlays (HP bar, reactor glow, selection ring, stun sparkles) are intentionally left un-faded — only the body silhouette itself ramps in, since that's the dominant visual element and avoids fighting the several existing `ctx.globalAlpha=1` resets already scattered through that render block for the selection-ring/etc.

**Verified via direct instrumentation:** temporarily wrapped `window.drawUnit` in Chrome to capture its live `revealA` argument across a stubbed-clock sequence — confirmed the exact expected ramp (0 → 0.286 → 0.714 → 1 → 1, at 0/100/250/400/900ms after a forced reveal), and confirmed `EXP.triShapes` (the fade's active code path) is baked ON in every real match, not just the legacy humanoid renderer. A cruder pixel/region-color-averaging attempt at the same check was inconclusive first (the sparse outline-heavy art style dilutes a raw average too much to read alpha reliably) — dropped in favor of the direct instrumentation once that ambiguity showed up, rather than reporting a false negative.

Applied identically across the trio; `lanes.html` untouched. **Not verified: real device.** Ian should confirm on device that 350ms reads as a clean materialize rather than a flicker, and that fading only the body (not the HP bar/reactor glow) doesn't look inconsistent in practice.

Applied identically across the trio (`app/www/index.html`, `index.html`, `cascade-lanes.html`, byte-identical after edits); `lanes.html` untouched per usual. **Not verified: real device/TestFlight** — this pass only had a local Chrome/Playwright session. Ian should confirm on device: Red Rover's wider defended sides actually feel harder to hold solo and easier to breach as intended (not just structurally overlap-free), the `rrEdgeDepth` default of 2 feels right before it's dialed, and the 5s vision blackout reads as "spreading out" rather than "the game froze" — plus weigh in on the ZoC/contact scope note above.

---

## 2026-07-25 — 2v2 teamed format (four squads, two alliances)

**Ian's ask.** "I want a teams battle where u can play 2 teams vs 2 teams."

**What shipped (local only).** A new `4-2v2` format: four squads grouped into two alliances (`ally:[0,0,1,1]`), selectable from the Teams picker as a **"2v2"** card. This rides the game's existing alliance system (`allyOf()`) end-to-end — the same plumbing Zomboids (`[0,0,1]`) and Red Rover already use — so LOS/fire-lanes, targeting, fog-of-war intel sharing, AI target selection, and the win condition (`checkWipe`/`mostKillsWinner`, which already end on *alliance* wipe) needed no changes. In solo the default seats `[false,true,true,...]` give **you + one AI ally vs two AI** teams.

**Five edits, applied identically to the trio** (`app/www/index.html` → cp to `index.html` + `cascade-lanes.html`, byte-identical; `lanes.html` untouched):
- `FORMATS`: added `'4-2v2':{np:4,ally:[0,0,1,1]}`.
- `CONTROL_GROUPS` Teams options: inserted `['4-2v2','2v2']` after the "2" card; `CARD_SUBS['4-2v2']='teams · 2v2'`.
- `PRO_GATES.format`: added `'4-2v2'` — **Pro-gated, matching every other 4-squad format** (free tier stays literally "2 teams"). One-token flip to make it free: remove `'4-2v2'` from that Set.
- New `twoVTwoSlots(teams)` (next to `deploymentCornerSlots`): clusters each alliance onto two ring-adjacent corners on **opposite** board edges — alliance A → left `{5,4}` (both q=−1), alliance B → right `{1,2}` (both q=+1) — so allies spawn side-by-side and enemies across the map. Hooked in `newGame()` as `else if(settings.format==='4-2v2')buildDeploymentZones(deployTeams,twoVTwoSlots(deployTeams))`, sitting after the Red Rover branch (which keeps its own `rrCornerSlots`).

**Verified headless (Playwright + stubbed `performance.now`, `updateSim` driven directly — the established `.learnings` technique).** All-AI 2v2 TDM ran to completion: zero page errors, `allyMap [0,0,1,1]`, alliances {0,1} vs {2,3}, deployment exactly as designed (teams 0/1 → corners 5/4 left, teams 2/3 → corners 1/2 right), match ended on **alliance wipe** (side 0 fully dead, side 1 both squads alive — allies never friendly-fired, win fired on the whole side), advancing through a regroup cascade with no stall. Objective smoke pass under 2v2: **CTF** terminates with an alliance winner (a side correctly gets two enemy bases via `enemyHomeHexes`); **Raid** plays with active carriers (long accumulation mode, didn't finish in a 200s window — not a stall); **Red Rover** runs its own round-based flow to round 3 using its own corner clustering (my `twoVTwoSlots` correctly bypassed). No crashes in any mode.

**Not verified: real device/TestFlight** — local Chrome/Playwright only, and this is not uploaded. Ian to confirm on device that (1) 2v2 feels like a proper teamed fight with a competent AI ally, and (2) whether 2v2 should be Pro (current default) or free — it's a one-token flip either way. Objective-scoring *balance* under 2v2 (CTF two-base race, Raid banking) plays without errors but hasn't had a human balance eye.

**Shipped to TestFlight as build 102 (2026-07-25).** Same-day follow-up to the 2v2 note above: Ian asked to keep 2v2 Pro-gated and upload+archive to TestFlight (not submit for review). Pre-flight all green — `DEV_IAP_STUB=false`, `DEV_TOOLS=false`, `RELEASE_HIDE_MP=false`, `PRO` defaults false, `PRO_GATES.format` still contains `'4-2v2'` (no free-unlock path). ASC latest was 101 (local also 101, in sync this time); bumped **both** `CURRENT_PROJECT_VERSION` (pbxproj ×2) and the hardcoded `CFBundleVersion` literal (Info.plist — it does NOT track the pbxproj var, exactly the drift trap) to 102, after `cap sync ios`. Shipped via `fastlane ios ship_upload` with `DEVELOPER_DIR` pinned to stable Xcode-26.6.0 — the lane also auto-selected stable (rejects beta, avoids ASC 90534) and pinned `/usr/bin/rsync` (avoids the "Copy failed" export death); both confirmed in the log. `build_app` 99s + `upload_to_testflight` 75s, IPA signed via ASC API key automatic signing. Build **102 processed to VALID on ASC** (confirmed by `asc_build_status`). Delta from 101 = the 2v2 feature only (101 already carried the committed Red Rover/vision-grace/reveal-fade work). **The 2v2 change is still uncommitted, so build 102 does not map to a git SHA.** Only 2v2 was headless-verified; the rest of the binary is unchanged from 101. Not submitted for App Store review — TestFlight only, per the ask.

---

## 2026-07-25 — Home-screen trooper exhibition

**Ian's ask.** "build it" — the home-screen trooper exhibition (spec at docs/superpowers/specs/2026-07-25-home-screen-trooper-exhibition-design.md, commit e62bbb7). Built by product-analyst per Ian's direct order; coordinated with team-lead (who owns the spec) to avoid a double-edit on app/www/index.html.

**What shipped (local only).** An ambient auto-rotating showcase behind the PLAY hex: a new `<canvas id="homeCanvas">` cycles the 5 playable classes (rifle→sniper→SMG→shield→burst, ~4s hold + 0.32s cross-fade each), each drawn with its real shard silhouette + live-spinning armor ring, dimmed, at a scale large enough to HALO around the opaque PLAY hexagon (reads as a reactor bearing, on-brand with the arc-reactor language). A legible foreground stat card (`#homeExhibit`) shows that class's name/role + HP/Range/Move/Reload/Cone/Rounds + an accuracy-by-range readout, all pulled LIVE from `WEAP`/`UNIT_HP`/`HIT_TABLE` every swap (zero hand-copied numbers). `zomboid` excluded (horde-only). Not Pro-gated (first-impression feature).

**Implementation (5 edits, trio-synced; lanes.html untouched):**
- HTML: `<canvas id="homeCanvas">` + `<div id="homeExhibit">` as first children of `#home`.
- CSS: **`#home` has an OPAQUE layered-gradient background** (line 36), so the spec's `z-index:-1` canvas would have been painted BEHIND it and invisible — corrected to canvas `z-index:0` (above the bg) with the in-flow content lifted via `#home>div:not(#homeExhibit),#home>button{position:relative;z-index:1}`. `#home`'s absolutely-positioned children (`#branchLink`, `.home-nav`) already paint above z:0, so they're untouched. Canvas + card are `pointer-events:none` so they never eat a tap.
- `const ctx` → `let ctx` (line ~1063) so `drawHomeShowcase` can swap the module ctx/HEXR to the home canvas and restore (safe: `draw()` never runs while `data-screen==='home'`; single-threaded).
- New `SHOWCASE_*` block + `showcaseInit/showcaseResize/showcaseCard/drawHomeShowcase` before `loop()`. Reuses `armorInit`/`updateRing`/`ringOf`/`drawUnit`/`drawTriBeing` directly on lightweight off-board unit objects (`hex:undefined`). Verified safe: `updateRing`'s `centers[hex]` accesses are all gated behind `r.lastHex!=null` / `threat>=0` (never true for a showcase unit), and `ringOpenMap` treats an unresolved `centers[undefined]` as fully open — the ring idles with even spacing. Idle facing sway (`sin`) feeds `updateRing`'s momentum whip so the free-spinning bearing actually reads.
- `loop()`: `if(onHome)drawHomeShowcase(dt);` — one line, preserves the single-rAF invariant (the showcase auto-starts/stops with the screen gate, no separate lifecycle).

**Verified headless (Playwright, isolated, iPhone-ish 402×874@2x, screenshots):** zero page/console errors; canvas renders (non-blank pixels), `liveArmorOn` + `EXP.triShapes` both true; the stat card shows correct live numbers per class (rifle HP4/RNG7/0.3s/45°/60→59·95; sniper HP3/RNG8/1.5s/30°/41→95·95); the cycle advances class→class; and after dismissing the first-run onboarding, `elementFromPoint` at the PLAY-hex center returns `playHex` and at the MP chip returns `mpChip` — the canvas does NOT block either tap target. Visual: the ring halos cleanly around the button, per-class color varies (rifle cyan, sniper violet, etc.).

**Not verified: real device / iPad / Xcode simulator** — local Chrome/Playwright only, not synced to iOS or shipped. Ian to eyeball on device that the halo scale (0.33·min side) and the ~0.42 dim feel right (both easy dials), and confirm canvas sizing/z-index on iPad. Uncommitted as of this note.

**Return-to-home verified (the load-bearing path).** Beyond fresh-load: drove a full round trip headless — home → build a match + `setScreen('battle')` (runs `layout()`/`draw()`, mutating the shared `HEXR`/`ctx` the showcase swaps) → `setScreen('home')` (the real exit path, per `homeBtn`/menu `mHome`). Result: zero errors, the showcase RESUMES rendering (10.9% non-blank), keeps cycling (idx advanced after the trip), PLAY tap still lands on `#playHex`, and `HEXR` is restored to its board value — the `try/finally` restore + `w<=0` resize guard hold. Also correct: the "RESUME BATTLE" chip appears over the halo without breaking layout.

## 2026-07-28 — Ian's punch list: RR zones/spawn-camping, squad watch, follow, CTF stall
- Red Rover: end zones now default ONE hex thick at the map edge (rrEdgeDepth 2->1, still a dial). Spawn-camp discouragement: offense spawn disc is a safe house — defenders can never stand in it, no fire crosses its boundary while a runner is still inside and hasn't left (protection drops permanently on stepping out, so no turtling back in), and AI defenders score hexes on/next to it -45 so they set up midfield. Corners already re-randomize every round (random end zones — largely covered).
- "Constantly scanning is annoying visually" + "blind spots covered by unselected teammates": restingScan no longer bounces each idle trooper between approaches on a 1.2s dwell. Each idle trooper now takes ONE direction and holds it (angle-keyed hysteresis, ~2.5s reconsider), and picks arcs ≥55° away from every teammate's target gaze — so an idle squad quietly divides the compass instead of everyone staring at the same approach and swiveling.
- Smart follow (new Battle Setup row, Squad step): Teammates: Follow (default) / Hold. Idle, un-commanded troopers that fall >followDist (new dial, 4) hexes behind their nearest teammate auto-close (warp in teleport/sling, march otherwise). Never overrides user orders/aim, carriers, suppression, pins. NOT a return of auto-evade — movement toward squad only, opt-outable.
- CTF start-battle stall FIXED: reproduced 90s of all-AI CTF where a trooper planted ONE hex from the loose flag forever (FIGHT-mode +45 plant bonus beat the flag pull). Same hard grab-override Raid tokens already had: a reachable loose flag is always taken. Verified: flag picked up, match completes.
- Auto-ready: verified working in solo TB for both exhaustion paths (empty pool, all personal AP spent via free warps). Ian's "auto ready bug" likely = the designed pool-empty insta-ready feeling wrong, or the standing MP joiner READY bug (memory: confirmed 2026-07-21, needs real-device repro). Awaiting specifics.

## 2026-07-28 — LINE FIRE: real-time shots are physical rays, not dice
Ian: "if it misses the person on a hex, it keeps going... targeting the lines should dictate whether it hits you or not. Not like a randomizer." New default-ON EXP toggle `lineFire`: real-time shots have NO hit roll. The bolt flies the exact muzzle-port -> target-entry-facet line at FULL weapon range; resolveShotFx sweeps the bolt head every tick (continuous collision) and the FIRST enemy body it reaches takes the existing shard-geometry resolution. Intended target dodges off the line -> the round continues into whoever is behind (verified headline case: victim reassigned mid-flight). Someone stepping INTO the lane ahead of the bolt eats it. Walls stop it; allies pass through (friendly fire stays off); RR spawn safe-house holds. Shotgun/burst pellet fans folded into per-pellet ray angles. Shield-reflect lottery and miss-deflection visuals don't exist under lineFire (both were randomizers). HIT_TABLE/chance survive for UI %s + AI scoring + turn-based (TB keeps its own no-dice precision-threshold model, untouched). Sling shots use the same sweep, incl. no-target whiffs (bystanders in the lane can now be hit). Toggle OFF = the old per-shot hit% model, fully intact for A/B.

## 2026-07-28 — Multiplayer lobby + modern invite flow

Ian: "multiplayer UI and invite code workflow is ineffective. lacks modern flow." Chose **full pre-battle lobby** over sheet polish, and **code + web link** invites (interop verified).

- **The MP bottom sheet is gone.** MULTIPLAYER chip / Room nav / ⋯ → Multiplayer all open a full `#lobby` screen (`data-screen='lobby'` joins home/battle in the screen system). Entry state: big CREATE ROOM + 4-char code input (auto-joins on the 4th character, PASTE button pulls a code out of a pasted invite message via last-4-alphanumerics). Room state: giant code hero, SHARE INVITE, live seat rows (reuses `mpSeatStatus`/`mpPresMeta`), battle summary + host-only Change battle setup, START BATTLE / guest "waiting for host" spinner, Leave.
- **`mp.stage` ('lobby'|'live') rides `mpSnap`, host-authoritative.** Host lands in the lobby after create (board already in setup phase underneath — `newGame()` unchanged). ONE chokepoint in `setScreen('battle')` flips lobby→live + syncs, so Start Battle, PLAY, and resume all start the room correctly. Guests' screens follow the stage; a guest browsing home is never yanked (home chip reads "ROOM ABCD · RETURN"). Old clients without the field read 'live' = exactly today's behavior. Rehost preserves prior stage so a mid-battle suspend never drags anyone back to a lobby.
- **iOS invite fixed**: `mpInviteUrl` now bases on `WEB_PLAY_URL` whenever the page is local/native (Capacitor's localhost origin made the old location.href link garbage), and SHARE INVITE uses `navigator.share` (fallback: copy). Share text = "Join my Hex Squad Tactics battle — room code XXXX" + `…/lanes/?room=XXXX`.
- **Interop VERIFIED**: current app build hosting ↔ stale `lanes.html` guest joining over the real PeerJS broker — joined, took the freed seat, tracked live combat/regroup with zero console errors. The web link is safe to ship in invites. (lanes.html's own applyRoomFromUrl refuses local pages — test via direct `mpJoinCode`; on GitHub Pages it auto-joins.)
- **Leave path moved**: in-room, ⋯ menu's Multiplayer becomes **Leave room** (the old Leave lived in the deleted sheet). `mMp` branches on `mp.active`.
- **Two hardening fixes that fell out**: (1) host now heartbeats `mpSync` at 4Hz from the HOME screen — `loop()` skips `updateSim` (where the 11Hz broadcast lives) on home, so a host idling on home made every guest trip the 6s staleness alarm; lobby↔home hopping made that a normal path. (2) stale-`open`-event guard in `mpJoinCode` — Leave nulls `mp.peer`, a late broker 'open' then NPE'd on `mp.peer.connect` (seen live in testing; the lobby Leave button makes leave-while-connecting normal).
- Playwright 2-tab smoke: create → auto-join → lobby seats live both sides → START → both land in deploy → ready ×2 → combat. Solo PLAY flow + RELEASE_HIDE_MP paths unchanged. `readyBtn` note: setup-phase ready is `setupStartBtn` (banner), `readyBtn` is regroup-only — the 2026-07-21 "joiner READY dead" memory may be a wrong-button/tap-target issue, logic responded fine in tabs.

## 2026-07-29 — Shape/shard sheet 6th-row clipping fix + per-class fire-mode pill

**Ian's ask.** "the shape sheet is not big enough to work with the bottom shape, and add the ability to add another muzzle port, inferring that bullets will come out of both with customizable alternating shots burst etc."

**The bug.** `sling` was added as a 6th class row on both editor sheets but neither `SHEET_H` (316) nor `SHAPE_H` (410) was bumped from its 5-row tuning. Sling's reset/② buttons and most of its dot-ring sat past both the drawn background AND the `py<SHEET_H`/`py<SHAPE_H` tap-dispatch cutoff — dead controls, not just visually clipped. Bumped `SHEET_H`→368, `SHAPE_H`→484 (same bottom-margin ratio the 5-row sheets had). Combined-sheets case (both open at once) then exceeds the fixed landscape `CH=760`, so `adaptCanvasResolution`'s landscape branch now grows `CH` to fit whichever sheets are active (`Math.max(760, sheetsPx+24)`), same as portrait already did; the EXP panel calls `adaptCanvasResolution()` the instant `shardSheet`/`shapeSheet` toggles so it doesn't wait for a real resize event.

**Turns out the twin-muzzle-port system he was asking for already existed** (`bodyFire2`/`nextMuzzleOff`/the ② sheet button, built 2026-07-26) — it alternates port 1/port 2 shot to shot, just never placed on any class by default. "Customizable alternating shots burst etc" meant more than that: a new **MODE pill** next to ② (only shown once port 2 exists on a row) cycles **ALT** (existing alternate, default) → **BOTH** (single-shot classes only: one round per port on the SAME trigger pull, 110ms stagger — same twin-barrel precedent burst's inner/outer split already uses) → **1·1·2** → **1·2·2** (weighted repeating cycles). New `pt` field on the existing `BODYPAT` entry; unset = old behavior exactly, so no existing device edit changes. `nextMuzzleOff` now cycles `u._portSeq` through `PORT_SEQ[mode]` instead of flipping a boolean. `triggerFire`'s single-shot branch fires twice (distinct `mz`, staggered delay) only when mode is `'both'` — TB and multi-pellet weapons (burst/shotgun already have their own twin-barrel split) are untouched.

**Verified in-browser (Playwright, live page, real combat, not just structural):** sheet math confirmed both standalone (`CH` stays 760, sling row now fits) and combined (`CH` grows to 876, sling row's deepest control at y=827 sits under the 852 dispatch cutoff). MODE pill cycles ALT→BOTH→1·1·2→1·2·2→ALT via real `shapeTap` dispatch (caught and fixed a scoping bug here — `rx2`/`ry` were block-scoped to the ② button's own `{}`, threw `rx2 is not defined` on first load). `triggerFire` in `'both'` mode fires 2 shots per trigger pull with distinct muzzle offsets and a 110ms stagger; `'alt'` mode still fires exactly 1 (unchanged). A full AI-vs-AI 1v1 battle (default config, no port 2 anywhere) ran 80 virtual seconds to real kills/movement with zero console errors — default behavior is provably unaffected. Trio synced (`app/www/index.html` → `index.html`/`cascade-lanes.html`); `lanes.html` untouched.

**Second pass after review caught 3 real issues:** (1) the `CH` floor for open sheets only applied to the landscape branch — a squarish portrait window (e.g. 900×950, ar≈0.95) landed at CH≈845, still under the 852 both-sheets cutoff; now both branches share one `sheetFloor` term. (2) **BOTH mode is a real 2x DAMAGE PER TRIGGER for that class, not just a visual "two discharges"** — `s.cooldown` is set once per trigger before the branch, so a rifle in BOTH mode fires full rifle damage twice per reload cycle. Unlike burst (whose SHARD_ART damage is tuned down to pay for its multiplicity), this is NOT balanced — it's an opt-in lever Ian places by hand per class, same as any other hand-set shape-sheet edit, and should be dialed knowing that going in. (3) an inline comment called `lineFireAt` a "fallback path" — it's actually the real-time default (`EXP.lineFire=true`), fixed the wording since comments here are load-bearing docs. Also: clearing port 2 (retap same facet) now also drops the stored fire-mode (`pt`) so a later re-placed port 2 starts fresh at ALT instead of silently reviving whatever mode was left set.

**New side effect worth knowing, not a bug:** opening either editor sheet mid-match now sometimes grows the canvas (`CW`/`CH`) to fit, which re-triggers the same `layout()` a window resize/orientation-change already does — confirmed this only rescales `HEXR`/pixel positions (same axial hex assignments, same units, nobody dies/moves) exactly like rotating the device mid-battle already does today. Screenshot-verified the MODE pill (amber "BOTH"/"1·1·2" once off ALT) reads cleanly next to ② without crowding the 90° proof column, at the grown canvas width.

**Not verified: real device/TestFlight** — local Playwright only, not synced to iOS or shipped.

## 2026-07-29 — Press states for every gesture/tap (DOM + canvas sheets)

**Ian's ask.** "make sure every gesture or tap has a press state for all actions."

**Audit first.** Only 3 live `:active` CSS rules existed in the whole file (`#playHex`, `.home-nav button`, `.chat-quick button`); a 4th (`.dcycle:active`) is dead CSS — nothing has that class anymore. No generic `.btn`/`.btn.ghost` press rule at all, so every dock/wizard/menu/panel button (~10-11 distinct groups) gave zero visual feedback while held. Separately, the shard/shape editor sheets' canvas-drawn buttons (↺, ②, the new MODE pill, piece toggles) had **no** press feedback of any kind — they're not DOM elements, so CSS can't touch them.

**DOM fix:** added `:active` rules for `.btn`/`.btn.ghost`, `.icon-btn`, `.dchip`/`.dact`, `#dock>button.dock-action`, `.wcard`, `.seg button` — a `filter:brightness()` nudge (darken for light/gradient buttons, brighten for the dark-paneled majority) or a background tint for transparent ones (`.seg button`). **Also added the standard iOS fix**: WebKit only ever applies `:active` on a tap when some ancestor has a real touch listener bound — without a no-op `document.addEventListener('touchstart',()=>{},{passive:true})`, every `:active` rule in the file (old and new) would have silently never fired on the actual shipping runtime (Capacitor/WKWebView), despite working fine in desktop Chrome. This was the one browser-vs-device gap the audit wouldn't have caught on its own.

**Canvas fix:** the shard/shape sheets fire their action synchronously ON pointerdown (no pointerup wait, no natural "held" window to render a push-state on), so a true press-and-hold look isn't available — instead added a brief tap-confirmation flash (`pressFlash`/`drawPressFlashes`, new `_uiPressFx` array): a quiet white outline on the exact cell tapped, fading over 160ms, drawn once per frame in screen space. Matches the board's own sparse-outline visual language (no glow/fill). Wired into every tap branch of `sheetTap`/`shapeTap` (reset, ②, MODE pill, piece toggle).

**Verified live (Playwright):** `.icon-btn` and `#dock>button.dock-action` confirmed via a REAL held mouse-down (`page.mouse.down()`, computed `filter` checked while held vs. after release — not just reading the stylesheet) — both changed correctly and reverted on release; same CSS pattern used for the other groups. `_uiPressFx` confirmed to populate with the correct cell coords on tap, render without throwing, and self-prune after >160ms real elapsed time. Full AI-vs-AI regression (40 virtual seconds) ran clean, zero console errors, after these changes touched the shared `draw()`/`sheetTap`/`shapeTap` functions.

**Board/hex + unit-selection taps: deliberately left untouched.** Asked Ian directly rather than guessing — these already wait for pointerup (unlike the sheets) and already carry rich existing feedback (persistent selection beacon, move-order pads, aim chevrons); a separate press flash risked adding noise to a board he's explicitly tuned toward "quiet, glanceable... less battlefield noise." He confirmed: leave it as-is. "Every tap" is now fully covered across DOM buttons and the two editor sheets; the board's existing feedback stands as its intentional press state.

**Shipped to TestFlight as build 125 (2026-07-29).** Ian asked to upload directly. `fastlane ios asc_build_status` confirmed ASC's latest was 124 (local pbxproj/Info.plist also 124, in sync); bumped both `CURRENT_PROJECT_VERSION` (pbxproj ×2) and the hardcoded `CFBundleVersion` literal in Info.plist to 125. Pre-flight: `DEV_IAP_STUB=false`, `DEV_TOOLS=false`, `RELEASE_HIDE_MP=false` (all correct ship values, no changes needed). `ship_upload`'s own stale-payload MD5 guard verified `ios/App/App/public/index.html` matched `www/index.html` after its internal `cap sync ios`; build_app (118s) + upload_to_testflight (78s) both succeeded, stable Xcode-26.6.0 auto-selected over the default beta 27.0 (avoids ASC 90534), `/usr/bin/rsync` pinned (avoids the export "Copy failed" death). Archive-and-upload only, matching the standing policy — **not submitted for App Store review.** Delta from 124 = this session's full diff (sheet-height fix, twin-port fire modes, all the press-state work).

**Not verified: real device** — TestFlight upload succeeded and Ian will pull it to a real device himself per his usual workflow; nothing in this session ran on an actual iPhone/iPad or the Simulator. The iOS-specific touchstart `:active` fix in particular is worth his own eyeball since it targets a WebKit quirk Chrome/Playwright can't reproduce.

**Correction/addendum (still 2026-07-29), after a second review pass:**
- **Softening a claim from the note above.** Said the touchstart fix was needed or every `:active` rule "would have silently never fired" on WKWebView — that's received wisdom about WebKit, not something measured in this session (Chrome/Playwright can't reproduce the quirk either way). Separately: this file never sets `-webkit-tap-highlight-color`, so iOS may already show its own translucent system tap-highlight on these buttons — meaning device behavior could be the system highlight, the new brightness filter, or both stacked. Worth Ian's own eyeball rather than treating as settled.
- **A real gap, found by re-auditing rather than assuming the first pass was complete:** seven more genuinely-tappable elements had zero `:active` coverage — `#lobbyBack`, `#wizBack`, `.sheet-x` (shares `#wizBack`'s rule), `.chip-link`, `.onboard-skip`/`.onboard-manual` (opacity dim, they're text links with no background to brighten), `.stepchip`, `.how-close`, `.rec-reset`, `.chat-toast` (confirmed clickable via `on('chatToast',openChatPanel)`), and `.dmulti-chk` (the dock chip's +/✓ add-to-group button, inline-styled with its own click handler, not covered by `.dchip:active` since it's a separate child element). Swept every static `<button class="...">` and every `document.createElement('button')`/`.className=` assignment in the file to find these — the first pass had only checked the groups the initial audit named. All 9 new rules confirmed parsed correctly into the live stylesheet.
- **A real, pre-existing limitation worth flagging, not fixing here:** `renderDock()` only rebuilds the dock's DOM when a computed signature changes (unit list/selection/TB state/suppression cooldowns) — good, it's not a wholesale rebuild every frame. But that signature DOES change often during live combat (cooldown countdown text, watch/suppress picks), and when it does, `host.innerHTML=''` destroys and recreates every chip/button. A finger held on a `.dchip`/`.dact` at the exact moment that happens loses its `:active` state mid-press — not something introduced today, and not attempted here (debouncing or diffing the dock's rebuild is a bigger change than "add press states"), but real enough that dock buttons may not always feel as reliably "pressed" as the rest of the UI.

**Shipped to TestFlight as build 126 (2026-07-29).** Same-day follow-up: ASC latest was 125 (matched local), bumped pbxproj ×2 + Info.plist to 126, same pre-flight (`DEV_IAP_STUB`/`DEV_TOOLS`/`RELEASE_HIDE_MP` all correct, no changes). `ship_upload` build_app (87s) + upload_to_testflight (82s) succeeded. Delta from 125 = only the 9 additional `:active` selectors above. Archive-and-upload only, not submitted for review.

**Third pass, same day: a real bug in 126's press-state CSS, caught by a review pass before shipping further.** `.dchip:active,.dact:active,.dmulti-chk:active{filter:brightness(1.35)}` (line 206) put the SAME filter on a parent (`.dchip`) and its own children (`.dact`, `.dmulti-chk`) in one shared rule. `:active` matches an element AND its ancestors while pressed, so tapping a `.dact`/`.dmulti-chk` made both rules match at once; `filter` puts the element in its own stacking context, so the child's already-brightened pixels get brightened AGAIN compositing into the parent — roughly 1.35×1.35≈1.82x, not 1.35x, on GUARD/SUPPRESS/RIGHT and the dock's own +/✓ checkbox specifically (the exact buttons pressed most in live combat). Standalone-selector rules from the same pass weren't affected — only this nested pair.

**Verified empirically before AND after the fix (Playwright, real held `page.mouse.down()`, not a stylesheet scan)** — a static-rule scan is exactly what let this ship in 126: it proves a selector parsed, not how the cascade resolves when ancestor and descendant match `:active` simultaneously. Before the fix: pressing a live `.dact` button showed `getComputedStyle` reporting `brightness(1.35)` on BOTH the `.dact` and its parent `.dchip` at once (confirmed via `newGame()`+`setScreen('battle')`+`renderStatus()` to get a real dock into the live page, then a genuine mouse-down held open while reading computed style — `document.dispatchEvent` synthetic events don't set the real UA `:active` state, only genuine input does). This three-case press verification (child press / `.dmulti-chk` press / empty-row press) ran against the **single combined-selector** version below, before the `:has()` deployment-target issue was found and the rule was split — it was not re-run under real press against the final split version, because the harness stopped delivering `:active` reliably on repeat attempts (see the harness-gotcha note in the [[press-states-and-ios-active-quirk]] memory file). The split is a mechanical refactor — same two selector groups, same declarations, just no longer sharing one comma list — so it's semantically identical to what was press-verified in any engine where `:has()` parses; the difference only shows up in the exact case Chrome/Playwright can't reproduce (`:has()` unsupported).

**Fix:** parent only gets its own brightness when NO active child owns the press; when a child is pressed, only the child's filter applies. Re-verified all three cases live: pressing `.dact` → dact `brightness(1.35)`, parent `none` (no stacking); pressing `.dmulti-chk` → same; pressing a chip's own empty row (no active child) → chip still gets its `brightness(1.35)` as before.

**Caught before this went further: this project's deployment target is iOS 15.0** (`IPHONEOS_DEPLOYMENT_TARGET` in the pbxproj) — below 15.4, where Safari/WKWebView shipped `:has()`. A CSS rule with an unsupported selector anywhere in its comma list is dropped **in its entirety** by the parser, so the first version of this fix (`.dchip:active:not(:has(...)),.dact:active,.dmulti-chk:active{...}` as one rule) would have silently killed press feedback for `.dact`/`.dmulti-chk` too on iOS 15.0–15.3 devices — worse than the 126 overshoot, since it'd be a total loss instead of over-brightening. **Split into two separate rules** so an unsupported `:has()` can only drop the parent's own (already-optional) rule, never the children's:
```
.dact:active,.dmulti-chk:active{filter:brightness(1.35)}
.dchip:active:not(:has(.dact:active,.dmulti-chk:active)){filter:brightness(1.35)}
```
This structurally guarantees an unsupported `:has()` can only invalidate rule 2 (the parent's own, already-optional feedback) — it cannot take rule 1 down with it, so `.dact`/`.dmulti-chk` press feedback can't become collateral damage on old iOS. Not independently confirmed on an actual iOS 15.0–15.3 device/simulator; this is standard CSS invalid-selector-list behavior, not something tested here.

**This build's upload (127) went out before the deployment-target check ran** — it still carries the single combined-selector version, which is safe on modern iOS (this project's realistic test/dev devices) but carries the described risk on 15.0–15.3. The corrected two-rule version ships as build 128 immediately after.

**Shipped to TestFlight as build 128 (2026-07-29), confirmed VALID on ASC.** Fourth same-day follow-up: the two-rule split above, trio re-synced and byte-identical. `ship_upload`'s own MD5 guard (aborts unless `ios/App/App/public/index.html` matches `www/index.html` after its internal `cap sync`) passed for both 127 and 128 — the split rule is provably in the archived binary, not just in the repo. Both are archive-and-upload only, not submitted for review — Ian should test 128, not 127, since it's the one with the `:has()` fallback safety.

## 2026-07-29 — Play-as-you-learn opening battle

The first PLAY now opens a real, deterministic 3v3 Trio Wreck match instead of auto-covering the home screen with the old instruction carousel. Three labeled lanes frame one guided sequence: move Cyan's selected rifle into the marked center defense, watch Rose cross into that rifle's neutral zone, then tap the flagged Rose rifle to invoke the existing neutral-zone kick. The result reports the real displacement and stun before KEEP PLAYING hands the same board to normal AI turn flow. The objective copy follows the live Wreck rule: eliminate the opposing squad; reaching a base does not score. Skip exits to normal setup, Guide still opens the manual carousel, and the lesson restores the player's prior settings when leaving for setup or multiplayer. Tutorial matches do not alter the service record.

Verified in the rendered game at 1280×720 and 390×844: first-run entry, initial RF selection, move gate, scripted legal advance, five-hex knock-back + stun, result CTA, and continuation into Rose's real turn all worked with no console warnings/errors. Inline scripts parse and the headless game harness reports exactly 3 live units per side plus the expected tutorial state.

**Shipped to TestFlight as build 129 (2026-07-29), confirmed VALID on ASC.** The generated pbxproj and Info.plist were both advanced from 128 to 129 before archive. Stable Xcode 26.6 produced and signed the IPA; `ship_upload` re-ran Capacitor sync and verified the archived web payload against `app/www/index.html` (`f44c2668b234647f9082580a5c501923`) before uploading. App Store Connect reported build 129 `VALID` at 12:35 PM Pacific. Archive-and-upload only; not submitted for App Store review.

## 2026-07-29 — Gap-audit fix batch + selection hexagon, ring-catch fix, +5 range pass

Landed the mechanical batch from today's gap audit (raid+TB respawn/rotation, Wreck sudden-death dial `TUNE.suddenS`, failed-join lobby reset, wizard Aiming group cut + RR advanced rows, manual/stats-reference content refresh on top of the unhide, end-card W/L + streak line, paywall context kicker + live RevenueCat price + cancel-vs-failure error copy, transient coach-tip dismissal, Opening-battle replay menu row, TB resume chip round number).

Three same-day requests from Ian on top:
- **Selection is now a hexagon, not a circle.** The pulsing double-circle beacon drew at .7–.82×HEXR *on top of* the shard art; there was also a second vestigial `.96×HEXR` arc under the unit. Both are gone — selection is a white `hexPath` at HEXR+2 outlining the trooper's cell beneath the unit + armor, group members get the same in cyan at HEXR+1, and only the bobbing white arrow stays above the art.
- **"Random teleport back to your team" found and fixed.** It was `hexFalls`' mirror-point hurl: a trooper standing on a ring hex when the cascade ate it was point-reflected through board center (`nearestHex(cx-(c0.x-cx)*.72,…)`), so anyone pushed to the enemy edge blinked back to their own side. Now it scrambles via `slideInward` to the nearest standable hex **strictly inside** the falling ring (same-ring hops would let one cascade catch the same trooper repeatedly), with the previously missing `occTouch()` added. Manual copy updated to match.
- **Range pass: every class +5.** shield 9, SMG 10, sling 11, rifle/burst 12, sniper 13 (Ian: shortest range = 9). HIT_TABLE tails extended along each curve's existing ~0.77–0.8/hex falloff — long shots exist for everyone but decay hard; sniper holds near its 95 peak and keeps the far board. Headless perf check after the change: 40 s of 2v2 sim in 366 ms wall, draw() 0.59 ms avg.

All verified headlessly (Playwright/Chrome against the live file, zero console/page errors): 8-section batch suite + ranges/table coherence, stats-ref render, ring-catch lands one ring inward with occupancy consistent, TB tdm wipe ends the match on the production path (the earlier "R2 anomaly" was a harness artifact — the test called `tbStart()` without `cullLobbyDummies()`, so checkWipe correctly saw the practice dummies as a second live team). Trio synced byte-identical, committed as d205ea4.

Note: a parallel session shipped **build 129** (opening-battle tutorial) at 12:35 PM and separately committed the help-text unhide as 328ce02; this session's work went up as **build 130**.

## 2026-07-30 — Rooms survive the app being swiped away

Ian: "every time I swipe away from the app and return, the room disappears and I have to make a new room and send a new invite code." Root cause: **iOS kills a backgrounded WKWebView's content process under memory pressure and reloads the page on return.** Every recovery mechanism this file already had — `mpResume`, the destroyed-peer rehost healer, the guest's 2-minute `mpRejoin` window — lives inside the in-memory `mp` object, so a reload wipes all of them at once and the room is gone with no trace of the code. That is why the loop was 100% reproducible for him and invisible to the existing healing.

Fix is a disk-backed room record (`hsl_room_v1`, 20-minute TTL refreshed every 10s while the link is genuinely alive) plus a one-tap **REJOIN ROOM XXXX** offer in two places: the home chip row beside RESUME BATTLE, and the top of the lobby entry card (where CREATE ROOM steps down to the quiet ghost style so only one button glows). The load-bearing property is that the restore re-claims the **same 4-letter code** — the invite already sent keeps working, which is the actual thing that was breaking.

Details that matter:
- Restore hosts with `rehost=false` on purpose. `rehost=true` is for healing a room still in memory and preserves `mp.stage`; after a reload there is no stage, so it would default to `'live'` and send guests into `setScreen('battle')` for a match that doesn't exist. Cold restore = fresh board, lobby stage, same code.
- Broker epochs are deliberately **not** persisted — guests probe `clanes-CODE-e0..e5`, so a restored host starting at epoch 0 and rotating on `unavailable-id` is still found.
- Only the Leave button clears the record. `mpLeave()` itself must never clear it: it's called internally by `mpHostCode`, `mpJoinCode`, the guest 2-minute auto-leave and the no-answer timeout — i.e. by exactly the paths whose whole point is to come back.
- Nothing is remembered until the room actually connected (host `hostOpen`, guest `conns[0].open`), so a mistyped code is never offered back.
- The host's `{t:'away'}` heads-up moved from `pagehide` to the `visibilitychange` hidden branch. `pagehide` does not fire when a WKWebView is merely backgrounded, so on device that message had been sent essentially never; guests saw a bare connection error instead of "host switched apps."

Verified end-to-end in a real browser against the live file: host room IEUO → record on disk → full `location.reload()` (the iOS kill) → home chip reads REJOIN ROOM IEUO → tap re-opens IEUO → a second tab joining the **original** `?room=IEUO` invite link connects and is seated as Rose → guest reload → guest chip rejoins and gets its seat back → Leave clears the record and hides both entry points → an expired (25 min) record returns null. Trio synced byte-identical.

Follow-up in the same session, shipped as **build 132**: the two sides of the epoch contract were written independently — the host rotated `_hostEpoch` mod **10** while `mpJoinCode` probed only `e0..e5`, so a host that collided six times in one page life landed on an epoch nobody looks for and became invisible to the invite it had already sent. Both now derive from a single `MP_EPOCHS=6`. This was pre-existing, but repeated suspend/restore is precisely the usage that walks the counter up, so it sits directly downstream of the fix above. Verified: host forced onto `clanes-NFTD-e5`, a fresh tab opening the plain `?room=NFTD` invite link found it and seated. Also corrected the `pagehide` rationale — the `away` broadcast was *added* to `visibilitychange`, not moved; both listeners stay (pagehide still covers a real teardown, a duplicate is one extra chat line).

## 2026-07-30 — HUD layout: nothing eclipsed, nothing scrolled, one trooper card

Three reports from Ian, all measured before touching anything.

**1. The scoreboard was eclipsing SOUND and the menu.** The centered ESPN bar sits at z-index 13, `#scorePod` at 12, so wherever they meet the *buttons* lose. Landscape: the bar is centered on the window while the 168px control rail eats the right side, so it drifts right until it clips the pod — 8px of overlap at 932×430. There was already a `body.dock-left .espn` rule re-centering it beside the left rail; the default dock-right case simply never got the mirror. Added it. Phone portrait: the bar is 342px inside a 430px window, so nothing narrow enough to share row two with it exists — it covered 93px of the pod and hid SOUND entirely. `renderEspn()` already blanks the pod's duplicate score chips when the bar is up, so the pod there is only SOUND/Chat/menu; it now gets its own row beneath the scoreboard, right-aligned and clear of the action log.

**2. The dock is no longer a scroll view.** Portrait contents measured 1131px wide inside 430px — END TURN sat 700px off-screen behind a horizontal scroll nobody discovers. Portrait now wraps (`flex-wrap`), spending the empty band above the dock that portrait has in abundance. The landscape rail had the same disease vertically (27px over with a trio, 115px with a fireteam): it is now a two-column grid so the global actions pair up instead of stacking one per row. `align-items:start` there is load-bearing — grid's default `stretch` sized the selected chip's row before that chip's own flex children wrapped and clipped `⇄ RIGHT` clean off.

**3. One trooper card, not a roster.** Ian: "we don't need the trooper cards — just showing who's selected would be nice, I normally use the buttons." `renderDock` now skips every unselected trooper; the per-chip multi-select checkbox goes with them (it only ever meant "add THIS chip's trooper", meaningless on a single always-selected card — ALL SQUAD still selects the squad). Selection stays on the board and NEXT. Portrait dock: 219px → 121px.

Wrapping made the dock a **variable** height, so the bottom-anchored overlays that cleared it with a hardcoded 88px needed the live number — the coach tip went under. `watchDockHeight()` publishes `--dockh` via a ResizeObserver and the portrait rules read it.

Verified in-browser across 375×812 / 393×852 / 430×932 portrait and 844×390 / 852×393 / 932×430 landscape, every squad preset (duo→breach), both modes, and dock-left as well as dock-right: zero dock overflow on either axis, zero ESPN/pod overlap, zero clipping inside the selected chip, and coach tip / field key / event feed all clear of the dock in all 16 combinations. Trio synced byte-identical.

Still open from the same message: the board hexagon's orientation (Ian wants the map rotated so its left and right sides are vertical, not corners) — deliberately its own build, since it moves the lattice every piece of shard art sits on.

## 2026-07-30 — Board rotated to vertical sides; dock buttons get a real hierarchy

**The map hexagon now stands on its corners.** Ian: "the hexagon should be rotated so the actual map has vertical sides, not two corners on the left and the right." A hex-shaped region of a hex lattice always carries the *opposite* orientation to its own cells, so there is no way to stand the board's left and right edges up without laying the cells flat-top — the projection in `layout()` swaps to `x=1.5R·q, y=√3R·(r+q/2)` and the two divisors in the HEXR fit swap with it. Everything hex-geometric is anchored 30° further round to match: `rimAngle`, `subRimPt`, `facingFacet`, `shardIdxOf`, `shardStraddle`, `hexPath`, `hexPerimeterAt`, `triWedgePoints`, `triWedgeAngle`, `hexRadiusAt`, the vertex-bracket pair in the cone code, `HEX_COS`/`HEX_SIN`, the shard bisectors (`30t−75` → `30t−45`) and the bare edge-midpoint peek ring in `visibleFraction`. Facet *indices* are untouched, so every saved `hsl_bodypat`/`hsl_shardpat` edit rides along unchanged, and the even=corner / odd=edge parity that picks the `'c'`/`'s'` art variant still holds (verified: `CeCeCeCeCeCe`).

`hexAtPoint` got an algebraic inverse rather than a rotate-then-old-formula — `rayBlocked` calls it once per ray sample, and trig there would land in the hottest loop in the game.

Verified numerically on the live file: all 169 hex centres round-trip through `hexAtPoint` (0 mismatches), `facingFacet(rimAngle(k))===k` for all 12 facets, `shardIdxOf` correct in all 12 sectors, `hexRadiusAt` matches the drawn polygon to 0.000000 across 720 sampled angles, and the outer-ring corners moved from 0/60/…/300° to **30/90/…/330°** — corners top and bottom, flat vertical sides. Balance gate (headless duels, pre- vs post-rotation builds side by side): every pairing inside sampling noise; the one that looked like it moved 17% at n=12 came back 45% vs 41% at n=32, i.e. the *baseline* was the outlier.

**The trade, stated plainly:** the board is now taller than wide, so at identical canvas sizes portrait hexes grow ~13% (N=7: 28.33 → 32.00) and landscape hexes shrink ~11% (N=7: 27.91 → 24.71). Portrait is where Ian raised the complaint and portrait is where it pays; landscape now carries real horizontal slack, and at N=5 portrait the board runs into the hard `HEXR` cap of 42. That cap is the next thing to look at if he wants the board bigger — deliberately not guessed at here.

**Dock color + hierarchy.** Ian: "two orange buttons, two yellow buttons, two purple buttons … make them a generic color. Also, maybe rethink the positioning of everything. It's pretty elementary." The repeats were GUARD/ALL SQUAD (gold), SUPPRESS/DESELECT (orange) and hand-flip/DOCK (periwinkle) — color was being spent on chrome, leaving none to mark the button you actually came to press. Color now means exactly three things: **amber** you are watching (GUARD / SET SIGHT — they never coexist, realtime vs turn-based), **orange** you are firing (SUPPRESS), **cyan** commit (END / READY). Everything else — NEXT, ALL SQUAD, DESELECT, DOCK, UNDO, handedness — is one neutral chrome family, and the decorative ★ went with the gold. Positioning follows the same split: trooper card and its stance buttons, then a compact row of selection chrome, then the turn-flow pair (UNDO, then the full-width cyan END/READY) alone at the bottom where the thumb is. READY's locked-in state is a quieter fill of the same cyan rather than a fourth hue.

## 2026-07-30 — Buff/debuff pass: aim spread, wall tapers, cohesion speed, and the end of the sixth sense

Started as an audit ("show me all of the things") of every mechanic touching fire rate, movement speed or defense. The audit turned up the load-bearing fact: **`EXP.lineFire` is on, is not in `EXP_META`, and therefore is not toggleable** — so every real-time shot went through `lineFireAt`, whose own comment says the accuracy number "gates nothing." Braced +25%, corner peek, wingman, open-ground penalty, marching ×0.65, ambush and the sprint dodge were all inert in real time. Three manual claims were describing dead code.

Ian's answer to that: keep the dice gone, but give accuracy a physical bite — *"a precision in the cone and how wide the bell curve is should be based on that accuracy score, but it should still be physics-based, just projected with a bell curve."*

**`aimJitter(chance)` is the result, and it is not a hit roll.** The ray is aimed a few degrees off true and then flies as the same physical object it always did — it can still clip whoever stands behind, still be dodged by stepping off the line, still crater a wall. Accuracy sets only the width of the cone: `sigma = TUNE.aimSpreadDeg × (1 − chance)`. The curve is a sum of 3 uniforms scaled to unit variance, **bounded at exactly ±3σ** — Box-Muller was rejected because its unbounded tail would occasionally throw a round 40° wide, which is the "no way anyone will believe they just spray that sporadically" read Ian has already called out once. Verified over 200k samples per accuracy tier: σ within 0.05° of target, max deviation never exceeding the bound, and a 100%-accuracy shot deviating exactly 0. This is what hands every real-time accuracy modifier its teeth back.

**Wall bonuses now taper on a plain adjacent-wall count, and pay twice.** Accuracy `1 wall = +10% … 4 walls = +50%` (`wallAccMul`), reload `1 = ×.83, 3 = ×.50, 4 = ×.33`, floored at .30 (`braceReloadMul`, anchored on `TUNE.braceFire`, now redefined as *the multiplier at three walls*). This replaced two separate systems: the directional `coverAt` corner-peek (capped +20%) and the flat `BRACED_ACCURACY_MUL` +25% — folding them was necessary, since leaving either in would have made one wall read +37% instead of the +10% asked for. It also retires the `braceTier` funnel model (walls flanking your forward lane). **Tradeoff stated plainly:** `coverAt` only counted walls on the shooter-facing side; raw adjacency does not, so a wall at your back now steadies the shot like one at your shoulder. Ian's wording was "adjacent to the trooper firing."

`TUNE.braceFire` changing meaning is a stale-saved-tune trap, so it gets a one-time `_bf3` re-seed — the same pattern as `EXP._so2`/`_lar1`. No other TUNE key is touched; the rest of his device values are harvested feel.

**Cohesion moved from defense to movement.** New `TUNE.cohesionMove` (default .8): one adjacent ally is half the bonus, **two or more is all of it, and it never scales past that** — `allySupportAt` already treats 2 as the sweet spot and taxes a 4+ blob, so paying more speed for a bigger stack would set the two levers against each other. It also never goes above 1×: a movement penalty for grouping would push against the exact behaviour it exists to encourage. Recomputed every hex, so drifting apart costs the bonus immediately. The defensive half was dialled back to match (2 adjacent 2.0 → **1.5**, 3 adjacent 1.2 → **0.8**) so cohesion doesn't double-pay. Measured in-page: 2250ms → 1800ms per step, exactly the .8 dial. **Teleport-mode warp recharge is deliberately untouched** — `warpCooldownFor` takes no unit, so cohesion does nothing in Teleport; flag if that should change.

**The sixth sense is gone, on both paths.**
- `tryNotice` gated to the cone. It used to notice an off-cone enemy anywhere inside *weapon range* (9–13 hexes after the range pass), with the angle only *adding time* — 520ms in-cone up to ~2020ms at a dead 180°. So creeping up behind a sniper got you spotted in about two seconds no matter what. Now an enemy outside the cone is never acquired, the sole exception being arm's reach (1 hex, 2 braced), matching the `r360` radius fog already grants. It deliberately does **not** `seen.delete` — an already-noticed enemy stays known when you glance away; only fresh acquisition is blocked. Verified: facing away, never spotted at 2/3/5/8 hexes over 10s of clear LOS; facing toward, spotted at all of them.
- `isEnemyCovered` was testing **every living enemy's** firing lane with no spotting gate, so the AI steered around guns it could not possibly know about. Now only spotted enemies project danger, via a per-tick-memoised `allySpottedSet`.

**The AI can shoulder walls.** `tryPushWall` had six callers and every one was a human-input path, so the AI had never used a mechanic the player has had for months. It fits the FIGHT-mode wall-hug the planner already wants: the pusher lands on the wall's old hex with that wall one further out, i.e. **advances a hex and arrives braced**. Scoped narrowly against stalls — FIGHT mode only, the shove must strictly close on the aim (never sideways/backwards, which is what would let two AI shove the same wall back and forth), never during a live march, never for a force-marched carrier. It spends from the existing `aiCmdMs` budget. Confirmed firing: 20 pushes across six AI-vs-AI configs.

Also: **the rapid-fire sandbag is removed** (spawns, the ×0.5, the AI pull, the sidebar meter; `spawnPickup`/`checkPickup` and the `pickups` mpSnap field left inert on purpose — that field is load-bearing). Marching reload 2.5 → **2.0**, marching accuracy .65 → **.8**, ambush 1.3 → **1.6**, wall push 1.5 steps → **1**, `nzStunMs` 1200 → **2000**.

**Rotating tips** (`TIPS`, 25 lines across FIRE/MOVE/HOLD) on the home screen and the regroup banner — not mid-combat, which would fight the quiet-board direction and the band just cleared for the dock. The regroup line is **latched per wave**: that banner is rewritten every frame, so calling `nextTip()` from the render would burn the pool in under a second and strobe. Verified stable across 200 renders and rotating on the next wave. Hidden on ≤430px portrait, where a third line pushes the toast into the board; the home tip still rotates there.

Four stale manual claims fixed while in there: "+2 vision" (is +1), flanking "+50% hit chance" (dead under `shardArmor` — it pays in ring geometry), the sprint "45% harder to hit", and the notice range ("~3 hexes" vs the real weapon range).

Verified: pure-math suite (all of Ian's numbers hit exactly), six AI-vs-AI configs all reaching a decision with zero stalls and zero console errors, 4-FFA perf sim 1.75ms / draw 1.23ms per frame (13.7ms headroom). Trio synced byte-identical; `lanes.html` untouched.

**Follow-up in the same session — four corrections found by review, all verified before ship:**

1. **The spread was being fed the wrong number.** `allTargetsFor` → `coverInfo`, and `coverInfo` overwrites `info.chance` with a *defence-adjusted* value (`tacticalDefense` reduction up to .48, the target's ally support, its cover, dodge, flank, horde). So the target hiding behind a wall was physically widening the *shooter's* barrel — nonsense, and a double-count against the shard/armour geometry that already pays their protection out. It also broke the standing rule (hit% is PRECISION only; positional defence pays in geometry, never by degrading the shooter). `coverageInfo` now returns `precision` alongside `chance`; `coverInfo` folds in only the two genuinely shooter-side terms (**ambush** — an unhurried shot at someone who never saw you — and **dodge** — leading a runner) and `lineFireAt` reads `info.precision`. `info.chance` keeps the full defence-adjusted value for turn-based thresholds, AI target choice and the UI. Verified by instrumenting a live 4-FFA: 2271 real samples, `aimJitter` fed precision on every call, and a sample row showing target cover taking chance 1.00 → 0.93 with precision unmoved.
2. **Guests were seeing a different bolt than the host resolved.** `mpSnap` sent only `from`/`to`, so joiners drew every round hex-centre to hex-centre. Already a small lie under line fire; with a real spread on the launch angle it became a visible desync — host resolves a round sailing wide, joiner watches it strike dead-on. The ray geometry (`lf`, `freeAngle`, `freeOx/Oy`, `freeDist`, `wc`, `wcH`) now rides the wire under short names with rounded floats, and is rehydrated on apply. Verified through a real JSON round-trip: angle and distance both match the host's shot.
3. **A fifth stale manual claim, freshly written by this session.** The first draft said an enemy outside a cone "is never spotted, however long it stands there." True of the *current* cone, but `restingScan` sweeps a holding trooper's cone across the approaches it fears — measured at 120° of sweep over 25s. Reworded to what it actually buys: a window, not a cloak. A tip line was added saying the same.
4. `braceTier` went unused and was replaced by the wall count; `faceDir6` is left in place (one caller lost, still a useful helper).

Post-fix regression: four AI-vs-AI configs all reached a decision (no stalls), 15 AI wall pushes, zero console errors, trio re-synced byte-identical.

**Same-day follow-up — cohesion now reads on warp too.** Ian: *"There's a cooldown for teleport, so why is there no cohesion? ... warp and teleport are pretty much the same thing, except warp just does it in one move."* Correct, and the earlier "deliberately untouched" note was a gap, not a decision — cohesion was doing literally nothing in Teleport mode, since there is no marching there at all.

`warpCooldownFor(steps)` gained optional `(u, fromHex, destHex)` args and multiplies the whole recharge — distance penalty included — by the cohesion factor. `adjAllies(u)` generalised to `adjAlliesAt(team, hex, except)` so an arbitrary hex can be scored; `except` matters because the warping unit has not left its origin yet and would otherwise count itself.

**A warp takes the BETTER of its two ends**, which is the one place warp genuinely differs from a march. A march step is one hex, so its origin and destination share almost the same neighbours; a blink can cross the board and the two ends say completely different things. Origin-only would have handed a discount to the lone wolf peeling off the squad; destination-only would have taxed whoever jumps first and rewarded only the followers. Best-of-both means a squad blinking out together is cheap at the origin *and* a straggler blinking back to its squad is cheap at the destination — both are "move together," which is the whole point.

Verified: an isolated 6-hex warp pays exactly the raw distance price (4185ms, unchanged); one adjacent ally ×0.900; two ×0.800, matching the dial; short 1-hex hops discount too (135 → 108). Calling `warpCooldownFor(steps)` with no unit still returns the pure distance number, so any what-if caller is unaffected. Four AI-vs-AI configs (three of them Teleport) all reached a decision with no stalls and no errors, and **200 of 258 warps priced in live matches took the discount** — it fires constantly in real play, not just in the synthetic test. `performWarp` is real-time only (turn-based prices movement from its own action pool), so no TB contamination. `adjAllies` was left dead by the refactor and removed.

**Cohesion reaches three hexes now.** Ian: *"the cooldown area should cover a two- or three-hex range so you don't need to be next to someone for your cooldown to apply ... It should extend up to a three-hex radius and maybe be weaker at three hexes, e.g., 0.9, 0.8, 0.7."*

The adjacency-COUNT model is gone (it was: 1 adjacent = half bonus, 2+ = full). It could not express a 3-hex reach, which was the whole point of the request. `cohesionMulAt` now reads the **distance to the nearest squadmate** and falls off linearly: `1 − (1−cohesionMove)·(R+1−d)/R`. At the new defaults (`cohesionMove` 0.7, new `cohesionRange` 3) that is exactly **1 hex = .70, 2 = .80, 3 = .90, 4+ = none** — his three numbers fall out of one dial, so sliding `cohesionMove` moves the whole curve instead of needing three sliders kept in sync. `cohesionRange` widens the net and softens the gradient together.

**Only the nearest squadmate is read.** A crowd is worth exactly what one well-placed teammate is worth — that keeps a 3-hex reach from becoming a blob incentive, which is the same thing the old cap-at-2 was protecting against. The defensive curve in `allySupportAt` is untouched and still peaks at 2 adjacent and taxes 4+, so speed and protection now read the group differently on purpose: speed asks *how close is anyone*, protection asks *how many are touching me*. The manual and tips say so explicitly.

`cohesionMove` changed meaning for the second time in one day (was: multiplier at 2+ adjacent; now: multiplier at 1 hex), so it gets its own one-time re-seed `_cm2` — a device carrying the shipped 0.8 would otherwise apply it as the new 1-hex anchor and produce .80/.87/.93 instead of the .70/.80/.90 asked for.

`nearestAllyDist` scans `units[]` rather than walking the neighbourhood: a radius-3 ring is 36 hexes against at most ~40 units, and the early-exit at distance 1 ends most calls immediately. Measured at **0.14 µs per call**, and it runs once per march step (~1/sec/unit), not per frame.

Verified: step time 2250ms base → **1575 / 1800 / 2025 / 2250 / 2250** at ally distances 1/2/3/4/5, multipliers exactly .7/.8/.9/1/1; warp recharge follows the same curve (4185 alone → 3348 with an ally at 2, 3767 at 3). Five AI-vs-AI configs across realtime and teleport all reached a decision, no stalls, no console errors. Perf unchanged: sim 1.69ms, draw 1.29ms in a 4-FFA firefight.

**Repo hygiene note.** Commit `064eb0b`, messaged "App: log the buff/debuff pass learnings", in fact contains no learnings at all — `.learnings/` is gitignored, and a blanket `git add -A` instead swept up four lines of **another session's concurrent edits** to `app/www/index.html` (a `from=u.hex` capture in `shockwave`, a march-easing condition losing its `tbLive()` guard, and two hex-edge angle computations moving `60*d-30` → `-60*d`, i.e. flat-top rotation work). Those shipped in builds 135 and 136 under my commit message. They are functionally exercised — every regression sweep ran against the combined file — but they were neither authored nor reviewed by this session, and the commit message is wrong. Flagged rather than rewritten, since the history is already pushed and shipped.

## 2026-07-31 — The tips were invisible where it mattered; now they have diagrams

Ian: *"I have yet to see any hints, graphics, or demonstrations showing me the mechanics."* Two separate failures behind that, both mine.

**1. The in-match tip was `display:none` on his phone.** When the tip line was first added it went inside `.regroup-toast-text`, which is a CONTENT-SIZED flex column — a full sentence took the toast from 105px to **287px tall inside a 210px-wide column** on a 393px phone. Rather than fix the width I gave it `@media (max-width:430px){#regroupTip{display:none}}`, which meant that across builds 135-139 he saw **no in-match tips at all** on the device he actually plays on. The fix is a real width on `#regroupBanner` so the sentence wraps as a third line under a divider. An absolute-positioned variant anchored to `regroupBanner.offsetTop + offsetHeight` was tried and reverted — the banner's own `top` is set later by the measured-chrome layout pass, so that read a stale value (10 vs the real 152) and parked the tip *above* the toast.

**2. The home tip never rotated.** `nextTip()` only advanced on entering the home screen, so a whole session showed exactly one line and it read as static furniture. It now auto-advances every 9s from the existing `loop()` onHome branch — no second `requestAnimationFrame`.

**3. There were no graphics at all.** Text was the whole deliverable, which is not what "demonstrations showing me the mechanics" asks for. Every tip now carries a `d:` kind rendered as a small **animated outline diagram** in a card above the sentence: 18 kinds covering all three axes — `walls` (cone tightens, reload bar speeds up as walls appear), `cohesion` (ally walks 1→4 hexes, speed meter drains), `cone` (a watcher sweeps; the intruder lights rose only while genuinely inside the wedge, dashed line + × when not), `armor` (a bolt lands, *then* the bearing swings a fresh amber plate onto that arc — the delay is the ambush window), `march` (wide wandering cone vs planted tight one), plus `sprint`, `flinch`, `volley`, `suppress`, `pin`, `warp`, `cluster`, `shield`, `cover`, `exposed`, `travel`, `wallpush`, `muzzle`. Sparse outlines, one accent per idea, per the board visual language — the first `suppress` pass drew a solid amber slab and was redone as a hatched outline lane.

All 18 were rendered to a contact sheet and reviewed rather than assumed: `cone` and `armor` both failed that review on the first pass (a bare V and a dashed ellipse) and were rewritten, and `cone`'s wedge was bounded so it cannot spill outside its 110px card.

**Recovered from a self-inflicted near-disaster.** A scripted CSS swap built its target as `s[s.index(A):s.index(B)]`; the markers were not adjacent as assumed and the replace **deleted 3086 lines** — the whole script. `new Function()` still said "parses OK", because what was left was valid JS. Restored from `index.html`, which had been trio-synced minutes earlier. Logged in `.learnings/`: never index-slice this file, and always follow a scripted edit with a line-count and feature census, because a syntax gate cannot detect a missing half.

Also of note: the parallel session committed this session's in-progress tip work in `052313c` and **labelled it** ("+ concurrent regroup-tip work") — the courtesy I failed to extend when my own `git add -A` swept their work into builds 135/136 under a wrong message.

Verified at 393×852: in-match tip visible and inside the banner across five waves, banner ≤143px and fully in viewport, tip cleared in combat; home card in viewport with live ink on the canvas and a kind armed; zero console errors; trio byte-identical.

## 2026-08-01 — Follow softened into a convenience rule; TB Raid respawn moved onto a turn clock (build 150)

**Teammate follow was a leash, and the leash was pulling against Ian's own commands.** The rule fired every 900ms on any idle trooper more than `followDist` from a squadmate and walked it the *whole* path home. Worse, both places a player move completes — `stepUnit`'s arrival branch and `performWarp` — clear `userOrder` on the spot, so a trooper sent 11 hexes out was un-commanded the instant it landed and the very next follow check walked it back. A/B against the shipped rule: **first move 0.05 s** after the player's own warp. That is "off means off" broken for a chosen *position*, not just for aim.

Four levers, all dialed (`followGraceS` 12 s post-order stand-down — the load-bearing one; `followWaitS` 2 s patience before the impulse is even eligible; `followChance` 0.5 per-check roll, which is literally Ian's "sometimes it should work, and sometimes it should not"; and a **2-hex drift** per impulse instead of the full path, so the squad ambles back together rather than being reeled in). Measured after: first move **14.45–16.25 s**, and it still converges — ends inside follow range every trial. `followChance:0` is a true off switch and Teammates: Hold still disables the rule outright.

The `performWarp` stamp was a second pass: teleport is the shipped real-time mode, so `setMoveOrder` delegates to `performWarp` and `stepUnit` never runs for a normal player move. The warp recharge masked it for a few seconds on short hops, which is exactly why the original bug read as intermittent.

**TB Raid respawn now counts turns, not seconds.** It was ticking the real-time clock between turns, so the death penalty was however long the table happened to dawdle — Ian read it as about two turns and wanted four or five. `TUNE.tbRaidRespawn` (default 4) counts the dead trooper's **own team's** turns. Verified 2→2, 4→4, 6→6 in sequential and 2→2, 4→4, 5→5 in simultaneous, and at 4-team FFA a dial of 4 still means 4 of *your* turns (14 seat-steps, round 5) rather than 4 global rounds. Real-time Raid is untouched — still exactly 20 s.

**Found and fixed a live bug on the way: simultaneous mode never calls `tbEndTurn`.** WEGO advances the round in `tbSimBeginPlanning`, so `spawnProtTurns` and `tbIdleTurns` — both of which only decremented in `tbEndTurn` — never ticked there at all. The spawn protection shipped hours earlier meant a respawned trooper in WEGO was **permanently unseeable by the enemy** for the rest of the match. Instrumented `tbEndTurn` across 40 WEGO rounds: 0 calls. All three per-turn counters now tick in both round-advance sites; protection lasts exactly 1 turn in each.

Verified: 70 FEEL DIALS sliders render with no blank/NaN values, a 2-minute 4-team FFA Raid runs clean (draw 1.03 ms, sim 1.45 ms/tick, no leaked counters, zero console errors), trio byte-identical, web build published to `cascadeian` and md5-verified live.

**Addendum (build 151).** Three follow-up checks after 150 was up, two clean and one that found a real gap:

- **MP is covered.** The stand-down only fires on `user`-flagged moves, so the question was whether a *joiner's* move keeps the flag when the host applies it. It does — the host's input handler runs `setMoveOrder(unit,path,true)`, so remote players get the same stand-down. Worth checking because the host is the only machine running `updateSim`.
- **WEGO advances exactly one round per resolve.** There are two independent end-of-resolve paths that each schedule `tbSimBeginPlanning` (`tbSimStep` when the action queue empties, `tbSimFinish` on the settle/cap timer), and they share one `tb.resolveTimer` slot — a double-fire would have ticked every per-turn counter twice and halved the respawn penalty. Driven through the real pipeline on a virtual `setTimeout` scheduler: 12 rounds, 12 calls, monotonic. (rAF and real timers are throttled to nothing in a backgrounded browser tab, which is why the pipeline has to be driven rather than waited on.)
- **Follow patience was banked across a player order.** A trooper already lagging when commanded kept its accumulated `followLag`, so it jumped the instant the grace lapsed — 3.05 s instead of the intended 4.85 s at 3 s grace + 2 s patience. `followLag` is now zeroed at both stamp sites, measured 3.05 s → 4.85 s.

Also verified follow running against the *whole* game rather than a stubbed sim — human seat 0 vs AI in a 4-team FFA Raid, 2 minutes, with suppression, pins and reaction fire live: stand-down stamped at 12000 ms, patience counter genuinely exercised (peak lag 9), trooper survived, zero console errors.

**12 s / 2 s / 0.5 are starting points, not harvested numbers** — these dial keys are new, so nothing in Ian's saved `hsl_tune` covers them and he gets the defaults on first load. The 2-hex drift is fixed in code rather than dialed. Red Rover's TB respawn is still on a wall clock, left deliberately since only Raid got a number.

## 2026-08-01 — The yank was a stale selection, and follow becomes situational regroup (build 153)

**Ian: "sometimes it works and sometimes it doesn't ... that doesn't seem like a follow command; it seems like an unprocessed command, a glitch, or a bug."** I had read that same sentence a build earlier as a design request and shipped a `followChance` dice roll. It was a bug report. Both halves are fixed here.

### The bug: singling out one trooper didn't collapse the squad selection

Board-tap dispatch prefers a group move (`if(S.selGroup&&S.selGroup.length>1){groupMove(h);return;}`) and sits *above* the single-unit branch. Four ways to select one trooper disagreed about clearing the group: the board tap and the 1–9 keys cleared it inline, **`⟩⟩ NEXT` and the dock trooper card did not**. So `ALL SQUAD` → `⟩⟩ NEXT` → tap a hex ran `groupMove`, led on `selGroup[0]` rather than the trooper you singled out, and sent everyone else to a *formation offset* from the lead's destination.

Measured before the fix: all three troopers moved, the one the player picked ended **3 hexes from the tapped hex**, and *nobody* landed on the tap. After: one trooper moves, lands exactly on it. `groupMove` now also leads on `S.sel` when it's a member, so a deliberate group move honours which trooper you're looking at.

### The mechanic: nucleus regroup, no dice

Every gate is now a fact about the board — three runs on the same seeded map produce byte-identical position traces.

**The nucleus is what inverts the anchor**, and it's the part a naive implementation gets backwards. If any trooper is under a player order or its stand-down, the nucleus is the centre of *those* troopers, not of the squad — so the hexes Ian chose become the squad's centre of gravity and the idle troopers come to *him*. Measured: commanding the lone trooper puts the nucleus **on its hex (0)** and 8 hexes off the pack. A plain centroid fails his own example (two troopers five apart are each only 2.5 from the midpoint, so nobody ever moves), and "distance to my nearest squadmate" never notices a squad splitting in two at all (two troopers standing together are each 1 hex from a mate).

Verified: commanded trooper holds while teammates close 4→2 in 1–2 hex steps · a trooper 7 out drifts home in 3 marched steps, **zero warps**, first step at 3.65s · under fire / watching an enemy / suppressing / pinned / per-trooper HOLD each veto it and hold the quiet clock at zero · drift resumes once contact ends · gives up past `regroupMaxDist`, moves when inside it.

Regrouping **marches, never warps** — `setMoveOrder` gained a `forceMarch` flag because it silently forks to `performWarp` in Teleport mode — and ambles at `TUNE.regroupPace`. New per-trooper **HOLD** button (amber when armed, appended to `_dockSig` or it would never repaint) with the usual host-authoritative MP route.

Dials replaced rather than renamed — `followDist`/`followChance`/`followWaitS`/`followGraceS` out; `regroupBand`/`regroupIdleS`/`regroupGraceS`/`regroupMaxDist`/`regroupPace` in. New keys deliberately: a key whose *meaning* changes silently keeps the old saved value.

**Noted, not fixed:** `checkSquadBounding` has a real `slice`/`splice` mismatch that would teleport an A-role trooper backward two hexes, and `boundId`/`boundRole` are never cleared — but it arms only when `!teleportOn()`, and `'realtime'` is commented out of the Mode options, so it is unreachable in shipped play.

71 dials render with no blank/NaN values; 2-minute 4-team FFA Raid clean, `draw()` 1.24ms, sim 0.051ms/tick, zero console errors.

## 2026-08-01 — Ian's 8-item punch list (build 154)

One batch commit (`82b3a44`), trio + lanes synced, web build published to cascadeian and md5-verified live.

- **Box selector REMOVED** (Ian: "useless and it gets in the way of aiming"). All 7 sites (`boxSel`/`boxCur` state, pointermove arm, pointerup dispatch, pointercancel reset, `selectBox()`, draw block). Multi-select survives via Select-All (E), dock chips, 1-9.
- **Zomboids wave HUD**: pod reads `Wave N · X left`, clock slot shows `+Y out there` (amber) while `rt.zBudget` still owes spawns, `all in` once everything spawned. X = `zLive()+zBudget` — every kill still owed this wave.
- **Trooper stat bars** in How-to-play, under the 3-step grid: Range / Damage (max per round) / Fire rate (rounds/sec, pellets folded in) / Accuracy (HIT_TABLE average). Generated from the live tables at boot (`renderWeapChart`), never hand-maintained.
- **MP battle-start notice for guests**: the lobby→live *edge* in `mpApplySnapshot` now fires banner + chat line + shatter cue + `navigator.vibrate`, wherever the guest is parked. Previously a silent screen swap, and a guest on home learned nothing.
- **CTF race to 6** (Ian: capture = 2 pts, deathmatch round win = 1 pt, first to 6). Round end resets Red-Rover-style: `rrRespawnUnit` for every trooper (it's objective-agnostic), `rebuildWalls()`, flag re-centered, TB restarts its engine (pending `resolveTimer` defused first — stale timer's guard passes against the NEW tb object). `ctf={round,score[]}` rides `mpSnap`/`mpApply`; banner + ESPN read points; **CTF no longer shrinks** (same rationale as Raid: fixed corners for respawn, the points race is the clock). `TUNE.ctfTarget` dial (2–12). Verified: full headless AI-vs-AI RT match — 6 rounds, wipe-win and capture paths both scored, clean 5–6 finish; TB reset verified by driving `ctfAward` live.
- **Desktop web MAP toggle fixed**: `viewZoom()`'s crop-to-fill COVER boost put full-map at z 2.075 vs team 2.2 on 1280×720 — the toggle was a visible no-op and the board permanently cropped (Ian: "zoom doesn't work at all"). Explicit full-map on `_deskFill()` viewports now returns `tbFitCam()` — the same measured-frame CONTAIN fit TB already ships. Touch devices untouched.
- **Phone-landscape HUD stack** (≤520px tall + landscape): ESPN bar drops to row two, `.tb-log` to row three. The centered ESPN bar's left edge was overlapping the Round/seat/clock pod by ~22px at 812×375 — worst in TB, which is Ian's "can't see the actions top-left".
- **Shard core de-glitched**: inner body pieces each got a 1.6px dark stroke; at game zoom the strokes out-weigh the sliver triangles and the core read as stroke noise (A/B/C rendered side-by-side to confirm). Surviving inner pieces now batch into one `Path2D`, filled once, no internal seams. Broken-piece gaps + ghosts unchanged; outer plates keep strokes. With live armor on this is the entire body silhouette.

**Zomboids wave-6 "bullets stop / weird team state" — NOT reproduced.** Headless virtual-clock run to wave 9: units[] recycles corpses (≤20), tracers fire throughout, no draw errors, no team-state corruption. Live FF soak also clean through wave 6+. Needs Ian's repro (solo? multiplayer co-op? device?) — flagged in the ship summary.

**Split off as its own task:** invite deep-link → open the installed app (needs associated-domains entitlement + hosted AASA + device verification).

## 2026-08-01 (later) — Zomboids co-op guest root cause: team-vs-alliance fog (build 155)

Ian's repro context ("co-op, joining on the web") cracked the wave-6 report. Two exact-team checks that should have been ALLIANCE checks, plus a silent state change:

1. `viewerOwnsTeamFx` was `isMyTeam(team)` — on a co-op guest the HOST PARTNER's bolts were classed as enemy fire and fog-gated. Now alliance-aware; opponents are never in your alliance, so versus privacy is byte-identical (verified: 1v1 guest still sees 0 opponent bolts/hexes).
2. Real-time `visibleHexSet` built vision from `isMyTeam` units only — the partner's sightlines never lit the guest's board (TB has had alliance group vision since its fog slice; RT now matches). Wave 6 is when it bites: `zWaveSpec` doubles bite damage there, the guest squad gets cornered, and the partner's whole fight is suddenly out of the guest's own vision → "bullets stopped drawing".
3. When the guest squad then wipes, fog lifts into spectator silently — that was the "glitched into a weird one-team state". New squad-down edge notice in `updatePhaseUI` (banner + chat + cue), flag on S, re-arms after CTF-round revives.

Verified live with a mocked guest: partner bolts owned, horde bolts still gated, partner hexes lit 3/3, banner fires and clears, versus unchanged.

## 2026-08-01 (later still) — Sheet audit + HINGED ARMOR experiment (build 156)

Ian asked what the three design surfaces still do under the live armor ring, and to build a testable "each shard hinges from the body to protect its open gaps" alternative.

**Audit findings (shipped config: shardArmor+liveArmor+lineFire):**
- **Shape sheet INNER (●) pieces + muzzle ports: fully live.** Inner shards are the armor layer behind the ring (ring plate → body shard → core, `damageUnit` ray model); ports/fire-mode drive every shot.
- **Shape sheet OUTER (○) pieces: dead as armor, alive as a LIABILITY.** With the ring on they aren't rendered and never defend (only `p.inner` is consulted), but they still fatten exposure sampling at the easiest-to-clip radius (r=.72, weight .55). Only the legacy welded-plate path (Live armor toggled off) uses them.
- **Shard sheet: effectively dead.** `damageUnit` never reads `litM`; `shardGraze` (its one real consumer) early-outs whenever shardArmor is on; `shotLitM()` still walks the pattern on every landed shot and the result is discarded (dead computation, left in place — separate cleanup candidate). `shardRays` beam fan is hardcoded.
- **Ring is design-blind by construction:** `armorInit` gives every trooper the same 12 plates; "holes only ever come from destroyed plates, never from the layout." Confirms Ian's observation exactly.

**New EXP `hingeArmor` (default OFF, needs Shard combat + Live armor ring):** plates exist ONLY where the drawing put outer shards (`hingeMask`, BODYPAT device edits honored), bolted to the body (facet-snapping with the silhouette, eased by Plate follow), idle = the designed shape exactly. Under fire, after the shared Ring snap delay, a plate whose ADJACENT slot is open (designed-open or shot open) and more threat-side than its own seat swings toward it, capped at new dial **Hinge reach** (`TUNE.hingeLean`, default 1 shard). Both neighbors can close on one gap and the half-shard floor splits the doorway. Rides the whole ring pipeline (r.hp/r.pa, `ringPlateAt` collision incl. the no-free-kills-through-walls fallback, MP `rg` payload, TB freeze/settle) — mask-gated in `ringPlateAt`/`ringLeft`/draw so `armorInit`'s full-hp seed stays toggle-safe mid-match. This makes the shape sheet's outer ring MATTER again when the flag is on.

**Verified headless (virtual clock):** hinge-ON AI battle to completion — 0 errors, mask never violated, kills flow; isolated unit test — idle deviation 0°, leans cap at exactly 30°, full return home after threat; hinge-OFF control battle — ring mode byte-identical behavior (12 plates, bearing spins, 0 errors). MP caveat: EXP flags are per-device — both devices should toggle it on when testing hinge in multiplayer (same precedent as Live armor's own toggle).

## 2026-08-01 (cleanup) — Dead shotLitM walk cut from the landed-shot hot path (build 157)

The build-156 sheet audit flagged it as a "separate cleanup candidate"; done now. `shotLitM()` re-walked the full weapon shard pattern (shardRays × beamHexes × shardPatternPieces) on EVERY landed shot — RT line-fire impact, RT legacy resolve, and TB — and `damageUnit` never read the `litM` it was handed (the 2026-07 ray model resolves on entry angle alone). Removed the three call-site `litM:` keys and the function itself; `shardGraze` — the pattern walk's one live consumer (Shard combat toggled off) — is untouched and is now the only `litM` producer left in the file.

Verified headless (virtual clock + virtual setTimeout, fresh page per scenario): shipped flags — RT match to wipe, 24 damage events, zero `litM` keys; Live armor OFF — match to wipe on the legacy plate branch; Shard combat OFF + lineFire OFF — shardGraze called 41x, 6 graze damage events landed, grazeCd cycling; TB WEGO — 7 rounds to a finish, both bite-keyed damage calls applying plate/core damage. 0 console errors across all runs. Behavior unchanged by construction (the removed value had no reader); the win is pure CPU off every landed shot.

## 2026-08-01 (night) — Body band + blocky tags (build 158)

Ian, testing hinge on the sim: "the inner body armor is just a hexagon... i liked the idea of double layered armor", then "just a thin outline, thinner than the regular armor, so it reads like armor — when I went to edit the body armor it did take a chip out, it just didn't have an outline, barely visible."

- **BODY BAND (render-only, LIVE armor modes):** surviving inner shards now draw as their own segmented hexagonal band (`ringWedgeInto`, scales BODY_R0 .26 → BODY_R1 .485 of HEXR*.95) between the core hub and the plate ring, batch-filled then stroked once per wedge at BODY_LW .8 — one tier thinner than the plates' 1.5, per Ian's ask. Trooper now reads: core dot → thin-outlined body ring → plate ring. A chipped body shard is a visible notch; its pale ghost and the flying break-FX both use the same band footprint (ghost pass + drawPlateFx LIVE branches). Non-live legacy mode keeps the solid batched fill — band wedges are chunky enough to stroke, the hub slivers that caused the old "glitchy core" starburst were not.
- **Blocky trooper tags:** class letters now `800 ui-monospace,Menlo,Consolas,monospace` (was `700 ui-sans-serif`, which fell back to a SERIF outside WKWebView — visible at showcase scale). Explicit stack so every surface agrees.
- Verified: pixel-sweep at band radius (60/72 cyan, seams dark), staged chip+destroyed-plate renders in both hinge and ring modes, headless virtual-clock hinge battle to completion with the new drawPlateFx branch exercised live — 0 errors. Sim rebuilt + relaunched for Ian mid-session.

## 2026-08-01 (late night) — MP: scoreboard presence lights + callsigns, host-authoritative bullet feel (build 159)

Ian, after an online session: bullets online "way slower than on the app", and "I can't see who's joined the party... a light next to the scoreboard... I can't tell if my one friend is playing or the other."

- **Bullet speed:** per-shot `travelMs` was already host-computed, but the jolt/float CURVE (`shotFrac`) read the LOCAL device's TUNE — and more importantly the felt speed follows whoever HOSTS. New `mpSnap.tn=[joltHexes,joltMs,floatMs]` broadcasts the host's live flight dials; guests render through `flightDials()` (host dials when guest, own TUNE otherwise), clamped on apply. NOT fixed by this: a host that has never tuned (fresh web/Catalyst origin) still serves factory-default feel — flagged to Ian to either tune once on the hosting device or hand over values to bake as defaults (couldn't harvest: no Chrome game tab reachable).
- **Presence lights:** the ESPN score bar (the thing visible in combat — the pchip roster with its existing presence dots hides once espn shows) now renders one dot per HUMAN seat per side: green=connected, amber=lag/away/reconnecting, grey=left; AI/open seats get nothing. `.epres`/`.ecs` CSS; callsign text hides under 600px, the light stays.
- **Callsigns (who's who):** `CALLSIGNS` preset whitelist (12 entries, VIPER/WOLF/HAWK/...), picked via a cycle button on the lobby COMMANDERS card, persisted to `hsl_callsign`. Host-authoritative: guests send `{action:'callsign'}`, host validates against the whitelist (junk dropped, never stored), roster rides `mpSnap.names`, and every RECEIVING client re-validates against the same whitelist before storing (chatReceive pattern — a tampered build cannot paint free text on anyone's screen; innerHTML is safe because only whitelist strings ever render). Shown in lobby seat rows ("WOLF · You · host", "VIPER · live"), battle pchips, and next to the espn presence light.
- Verified (mocked wire roundtrip, no network): host stores legit callsign + drops `<img onerror>` junk; snapshot carries names+tn; guest apply drops an injected `<script>` name, keeps whitelisted, applies tn; espn HTML contains lights + both callsigns; lobby renders both rows + button label; flightDials host/guest/solo all correct. Zero page errors.

## 2026-08-02 (early) — CTF round 2: forever spawn-protection + missing 3-2-1 (build 160)

Ian: "Capture the Flag round two... there isn't an official three, two, one start. It just starts, and then you can't shoot... no shots, nobody gets killed, whoever catches the flag wins."

Two bugs, one round-reset path:
- **The kill-switch:** `tbReviveActions` (run by EVERY respawn path, incl. `rrRespawnUnit` which CTF rounds use) handed every revived unit `spawnProtTurns` — a counter only the two TB round-advance sites ever decrement. In REAL-TIME nothing ticks it, so from round 2 on the entire board was spawn-protected forever: `spawnProtected()` blocks acquisition (tryNotice + unitKnownToTeam), nobody spots anybody, nobody ever fires. Same latent bug covered RT Raid respawns and RT Red Rover rounds. Fix: turns only in TB; RT gets `u.spawnProtMs` sized by the SAME `visionGraceS` dial the round-start blind window uses, drained in the per-unit sim tick; `spawnProtected()` honors either. Snapshots now carry `pt`/`pm` so MP guests hide protected enemies correctly too.
- **No official start:** `ctfNextRound`'s RT branch went straight to `rt.running=true`. It now arms the same `armBattleCountdown()` 3-2-1 the match opener uses (running stays false until FIGHT).

Verified headless (virtual clock, full AI-vs-AI CTF to completion): round 2 arms a 3.0s countdown; 6/6 respawned units protected at round start, 0 protected after the grace window; rounds 2+ produced 239 shots and 22 kills across a 7-round match ending 6–1 at first-to-6; zero errors. Sim rebuilt + relaunched.

## 2026-08-02 — Permanent plasma bolts + formation freeze

Ian made Plasma bolts permanent and reported two movement leaks: a trooper could dash during the opening 3-2-1 and could take a move during Regroup.

- **Plasma graduated:** removed `plasmaArt` from defaults and the Experiments panel. The renderer now always uses the thicker energy streak, stronger 24px glow, larger tapered head, and mint-white hit core; saved device flags are inert.
- **Movement freezes:** `playerMoveFrozen()` covers opening countdown and Regroup. It gates both local `orderMove` and authoritative `setMoveOrder`, so an online guest cannot bypass the host. Movement destinations disappear while frozen and return exactly on FIGHT / next-wave start. Aiming remains available during Regroup.
- **Regroup copy:** now says “Aim and plan — movement resumes next wave” instead of claiming moves can be planned on the live board.
- Verified in Chromium: countdown and Regroup rejected direct and normal move orders with no hex change and zero reachable movement cells; aiming still changed focus during Regroup; movement succeeded after FIGHT; removed plasma toggle stayed absent even with a stale saved-off value; permanent plasma and countdown captures visually inspected; zero page errors. Trio synced and all three inline scripts parse.

## 2026-08-02 — Team Wreckmatch first to 21

Ian set the permanent match rule: finish the current round, award one point per survivor, and play another complete round if no alliance has reached 21.

- **Scoring separated:** takedowns remain literal `kills` for records/results and also add one Wreck `score` point; survivor bonuses add only to Wreck points.
- **Complete-round threshold:** a wipe or sudden-death resolution awards survivors first, then checks 21. A sub-21 result restores the full arena, original bases and barricades, revives every squad, and starts the next Wreck round with the official 3-2-1 (or a fresh turn engine). The opening tutorial remains a one-round lesson.
- **HUD + multiplayer:** the ESPN strip shows Wreck points plus `Rd N · to 21`; results report points; snapshots carry cumulative points and Wreck round; rules/setup summary state the complete-round first-to-21 rule.
- Verified in Chromium: forced 16 + 3 survivors → 19 started round 2 with a full reset; forced 18 + 3 survivors → 21 ended only after the round; takedowns incremented kills and points separately; turn-based reset and tutorial exception passed; multiplayer snapshot carried points/round. A deterministic AI-vs-AI Duo played 11 complete rounds to a natural 24–20 finish in 9,541 sim ticks with zero page errors. Standard develop-web-game client passed and the round-2 scoreboard/countdown was visually inspected.

## 2026-08-02 — Permanent objective/formation rules cleanup (source only)

Ian graduated six feel dials into fixed rules: Raid death penalty 20 seconds, CTF first to 6, Red Rover first to 6, Red Rover rounds 100 seconds, Red Rover side depth 1, and comfortable squad spacing 4. Their `TUNE_DEFAULTS` keys, FEEL DIAL rows, and gameplay reads were removed; new matches and round resets read fixed constants instead, so old device-saved tune values can no longer override them. Ring Plate Toughness was separately set to a default of 4 but remains a visible, saved FEEL DIAL as requested.

- Verified against deliberately stale saved tune values: new Red Rover state starts at exactly 100,000ms and the HUD reads `Rd 1 · to 6` / `100s`; Raid respawn initializes at exactly 20,000ms; CTF target resolves to 6; permanent side-depth/spacing constants are 1/4. The experiments panel contains none of the six retired keys or labels and still shows Ring Plate Toughness at 4. The required develop-web-game client produced two gameplay state captures with six live units and no console/page errors; the focused Playwright pass also inspected `render_game_to_text`, the full panel, and the scrolled Ring Plate control screenshot. All three shipped HTML surfaces parse and are byte-identical. Source only: iOS was not synced, built, archived, uploaded, or submitted.

## 2026-08-02 — Permanent three-action / 20-second turn rule (source only)

Turn-based play now permanently gives each participating player a three-action team pool. A sequential player turn ends when that player exhausts the pool or its 20-second deadline; a simultaneous round resolves when every participating player is exhausted/committed or the shared 20-second deadline arrives. The host owns both online deadlines, so an idle or disconnected guest cannot stall play. `Actions / turn` and `Shot clock` were removed from setup; stale saved values are ignored. The HUD, setup summary, event copy, and `render_game_to_text` expose the action count, time remaining, participating players, and end condition. Ring Plate Toughness remains a saved FEEL DIAL at default 4.

- Verified with the required develop-web-game client and a focused Playwright pass: sequential exhaustion, sequential timeout, simultaneous wait-for-all exhaustion, simultaneous timeout, host closure of an online guest's exhausted/timed-out sequential turn, and host resolution with a missing simultaneous peer all passed. The gameplay screenshot was visually inspected with `Round 1 · 3/3 actions` and `Cyan · 15s` visible; render text reported a 3-action pool, 20,000ms timer, and matching end condition. No console/page errors.
- TODO: no gameplay TODOs from this change. Per the explicit hold, do not sync iOS, build, archive, upload, submit, or deploy this source-only batch.

## 2026-08-02 — Simultaneous-only turns + deterministic physical shots (source only)

Turn-based is now one permanent simultaneous/WEGO ruleset. The Sequential setup choice, state/protocol fields, commands, undo/end-turn paths, and retired slot/probability dials are gone; stale `tbStyle`, `tb.sim`, `tbBite`, `tbDeep`, and `tbSlotMs` values are discarded at their save/wire boundaries. Existing rooms and device saves therefore fall forward to Simultaneous rather than failing. The settled 3-action player pool and host-authoritative 20-second shared deadline remain unchanged.

Simultaneous replay now always uses Teleport's continuous physical ray and first-impact resolver, even if an old device has real-time Line fire switched off. The planning marker and launched projectile share one geometry builder. Accuracy determines a deterministic cone offset derived only from relevant shooter/target position, weapon, hand, and muzzle state; range, bearing, walls, intervening bodies, live armor orientation, body shards, and open core facets then determine the result. Identical state produces an identical ray. A repeated adjacent rifle line was verified to chip the same 4-HP ring plate 4→3→2→1→shattered, then break the body shard, then core the target—no probability roll and no DEFLECT stall.

- Focused Playwright validation passed Simultaneous wait-for-all exhaustion, shared timeout, missing-online-peer timeout, old-command rejection/new-plan acceptance, stale snapshot migration, six identical repeat shots, true clear-after-target-move, and physical plate/body/core damage. `render_game_to_text` reports the permanent rules and the HUD shows `Round 1 · 3/3 actions`, `20s`, and the all-players-out condition. The required develop-web-game client and screenshot/console inspection completed with zero page or console errors.
- Ring Plate Toughness remains a visible saved FEEL DIAL at default/value 4. No Capacitor sync, build, archive, upload, deploy, or submission was performed.

## 2026-08-02 — TestFlight build 162

The verified Simultaneous-only turn and deterministic physical-shot source at `054d4f5` was packaged with Capacitor and uploaded as TestFlight build 162. The archive's bundled `public/index.html` MD5 (`197c9a86c63a3efb71575b221ca145c8`) matches the committed App Store source exactly. App Store Connect reported build 162 `VALID` at 06:22 PDT. No App Review submission was made.

## 2026-08-02 — Wreck result breakdown + push privacy

The Wreck match threshold already used total alliance points and ended after a completed round at 21+, but the result tiles still rendered the older kills/lost/time summary. The result sheet now derives the viewer's alliance totals and exposes kills, surviving troopers, and total points separately. Wall-ram stun was aligned with the punt at 2,000ms. A pushed wall now remains in the advanced hex after striking a defender, hidden defenders are not named or auto-targeted, and the persistent PUSH tell was removed. Punt markers and hit testing now follow only the visible rendered trooper, preventing through-wall location leaks and missed taps during arrival animation.

- Focused Playwright verification ended an actual Wreck round from 19 takedowns + 3 survivors at 22–20 and confirmed the visible `19 KILLS · 3 SURVIVORS · 22 TOTAL POINTS` result sheet plus matching `render_game_to_text`. A blind wall ram preserved the advanced wall, left the defender hidden/unfocused, and set both stun/move lock to exactly 2,000ms. A real pointer tap punted a target whose rendered body was 33px from its logical destination, while the same eligible target behind a wall produced no marker or tappable hit. The required develop-web-game client passed with the permanent 21-point Wreck rule, Simultaneous 3-action/20-second state, and zero console/page errors. Screenshots for the result sheet, hidden wall ram, and punt were visually inspected. Trio synced and all inline scripts parse.
- TODO: no gameplay TODOs from this change. Source only; no Capacitor sync, archive, upload, deployment, or submission was performed.

## 2026-08-02 — TestFlight build 163

The Wreck result breakdown, 2,000ms wall-ram stun, hidden-contact privacy, and reliable rendered-position punt fixes at source commit `97e5361` were synced with Capacitor and uploaded as TestFlight build 163. The archive's bundled `public/index.html` MD5 (`a197902450a0682306257441df61a27d`) matches the committed App Store source exactly. App Store Connect reported build 163 `VALID` at 07:13 PDT. No App Review submission was made.

## 2026-08-02 — Red Rover corner end zones + mode-specific results (source only)

Red Rover now assigns every participating squad one complete seven-cell hex pressed into a distinct board corner; six-player matches occupy all six corners, and the same corner geometry is re-rolled with the existing role rotation each round. The retired side-strip implementation and its obsolete permanent depth constant are gone. Every valid floor hex is traversable, including every spawn/end zone. Routes may cross any zone, but cannot finish inside the mover's own end zone, and a trooper cannot fire from its own glow, so the starting corner cannot be used as a defensive bunker. The offense safe house no longer makes its cells physically impassable.

The victory sheet now shows a full per-team/per-alliance breakdown using actual tracked match facts: Wreck points/kills/survivors; CTF points/captures/field wrecks/kills/survivors; Raid tokens/kills/survivors; Red Rover points/crossings/conceded/kills/survivors; and Zomboids waves/kills/survivors, with match time and round/wave count. CTF capture-versus-wreck totals and Red Rover crossing/concession totals are host-authoritative and included in multiplayer snapshots with safe zero defaults for older peers. `render_game_to_text` exposes the same results plus Red Rover corner geometry and movement rule.

- Verified with the required develop-web-game client (two state captures, no console/page error file) and a focused Playwright pass: 6/6 unique corner slots, 42 non-overlapping zone cells, all squads starting inside their own corner, eight consecutive role/zone rotations, center-board non-score versus corner score, all-floor traversability, own-zone endpoint rejection/fire silence, and multiplayer snapshot/apply geometry all passed. Three complete six-team AI-vs-AI Red Rover matches reached first-to-6 decisions in 3, 6, and 9 rounds with no browser errors. Mode-specific result sheets passed for Wreck, CTF, Raid, Red Rover, and Zomboids. Full-map, desktop-results, and 390×844 phone-results screenshots were visually inspected; the six-team mobile breakdown fit without horizontal or vertical overflow.
- TODO: no gameplay TODOs from this change. Source only; no Capacitor sync, build, archive, upload, deployment, or submission was performed.

## 2026-08-02 — Turn playbook clarity + wall-push sequencing (source only)

Turn planning now keeps the authoritative board frozen at round-start truth: routes, destination/facing ghosts, and wall add/remove outlines show the playbook, while units, walls, objectives, armor, and stun state change only during the magenta SIMULATING replay. This prevents a planned flag/token route or provisional wall collision from scoring, declaring victory, revealing/stunning a hidden defender, or consuming live cooldowns before opponents get their simultaneous response. Consecutive planned wall pushes resolve in order, and real-time wall pushes remain blocked by visible move/fire/stun cooldowns.

The turn HUD now enlarges the three-action counter for the opening planning beat and briefly after decisions, continuously teaches shared-action costs versus free-to-team commands, and uses explicit PLANNING / SIMULATING labels plus distinct cyan/magenta field lighting. Multiplayer snapshots now carry the regular-match 3-2-1 countdown so guests see the same FIGHT cue as the host.

- Focused Playwright verification reproduced the final-flag case at 4/6: planning left the carrier, flag, score, and match state unchanged; SIMULATING then moved the surviving carrier and awarded the 6-point victory. Two consecutive pushes and MOVE→PUSH both stayed ghost-only during planning, then moved the wall/defender and applied one lost planning round during resolution. A real-time push at 500ms fire cooldown was rejected without moving the wall, while the same push at zero cooldown succeeded. Shared 20-second expiry and all-player action exhaustion both resolved the round; Raid respawn remained exactly four rounds; host snapshot/application showed `2` then `FIGHT` to a guest. The required develop-web-game client produced two captures, planning/ghost/simulating screenshots were visually inspected, and focused browser testing found no console or page errors.
- TODO: the optional future idea of scrubbing a ghost to an intermediate route checkpoint or discounting pre-planned moves is not implemented. Source only; no Capacitor sync, build, archive, upload, deployment, or submission was performed.

## 2026-08-02 — Zomboid hunters + active regroup commands (source only)

Zomboid waves now mix readable roles: sprinters move about twice as fast, brutes are slower with triple toughness and heavier wall claws, splitters burst into up to three fast swarm shards, and ordinary shamblers remain the baseline. Every hunter now follows a shared deterministic least-resistance field toward living prey: open floor is preferred, packs route around barricades when the detour is cheaper, and they attack a wall only when breaking through is the best available route. Variant state is included in host snapshots so online guests render the same bodies, health, speed, and bite behavior.

Regroup is now a movement-only command window instead of a formation freeze. Human squads can warp or march back toward center; movement recharge, stun recovery, and facing continue, while hostile AI/Zomboids, weapons, bites, objectives, scoring, and the combat clock remain paused. The regroup banner explicitly tells commanders to move and reform near center.

- Focused Playwright verification passed wave-6 role composition, per-role HP/speed/bite values, open detours around a direct wall, forced brute wall damage, a three-child splitter death, and multiplayer snapshot/apply for all five Zomboid bodies. Regroup accepted a direct warp to center and a forced march after stun recovery without changing score; weapon cooldown and the hostile Zomboid stayed frozen. `render_game_to_text` reported the wave/variant roster and hunter behavior; the variant and regroup screenshot was visually inspected; console and page errors were empty.
- The required develop-web-game client completed two iterations. Both state captures parsed with the current permanent rules, and both screenshots were inspected; no console/page error artifact was produced. Source only; no Capacitor sync, build, archive, upload, deployment, or submission was performed.

## 2026-08-02 — TestFlight build 164

The complete source on `main` at `048ae03`—including detailed mode results, Red Rover corner zones, the frozen-board Simultaneous playbook, deterministic physical shots, Zomboid specialist hunters, and movement-enabled Regroup—was synced with Capacitor and uploaded as TestFlight build 164. The committed source, synced `App/public/index.html`, signed archive, and exported IPA all share MD5 `f059167032bd329d08770bae96ee685c`. The archive used stable Xcode 26.6 with both generated build-number locations set to 164. App Store Connect confirmed delivery `0a9d4d30-d762-4385-9201-0808032f6a3c` as `VALID`, `APP_STORE_ELIGIBLE`, and present on App Store Connect at 10:45 PDT. No App Review submission was made.

## 2026-08-02 — Dependabot tooling remediation (source only)

Resolved all four open dependency alerts in `app/package-lock.json`: the three vulnerable `brace-expansion` major lines now resolve to patched 1.1.18, 2.1.4, and 5.0.9 releases; `tar` is constrained to patched 7.5.22; and Capacitor Assets' pinned image processor is safely overridden from `sharp` 0.32.6 to 0.35.3. These are development-only tools and do not change shipped gameplay code.

- Verified from a clean `npm ci`: full `npm audit` reports zero vulnerabilities, the resolved dependency tree contains only patched versions, Capacitor Assets successfully regenerated all iOS icon/splash variants, and `npm run ios:sync` completed with RevenueCat intact. The required web-game Playwright client produced two live tutorial-state captures, `render_game_to_text` remained populated, the gameplay canvas screenshot was visually inspected, and no console/page error artifact was emitted. The three shipped HTML surfaces remain byte-identical. No archive, TestFlight upload, deployment, or App Review submission was performed.
- TODO: no gameplay TODOs from this dependency-only change.

## 2026-08-02 — First play is Zomboids training (source only)

The first press of Play now opens a real Zomboids Wave 1 instead of the retired scripted Wreck lesson. Three Cyan troopers face the normal seven-enemy opening wave, paused for planning, while a compact First Contact card and board clues teach the live controls in order: drag a short warp, aim a sight line, press Play, pause/re-plan, use crossfire and cover, then regroup after the actual wave clear. The lesson never replaces or blocks legal gameplay input, and a rejected cooldown move cannot advance its coaching step.

Completion is saved only after the real wave is cleared (or Skip is chosen), so later Play presses open normal setup. Existing players receive the new Zomboids lesson once through its new versioned key. Free players can finish Wave 1 and then see a named Zomboids unlock; Pro players keep the same match and continue into Wave 2. Tutorial matches remain excluded from service records, and all prior settings are restored when a free player exits to setup.

- Verified with the required develop-web-game client plus focused Playwright on desktop and 390×844 phone: real pointer move and aim, rejected-move guard, Play/Pause, live hunter navigation, wave-clear Regroup, free unlock, Pro Wave 2 continuation, and completion persistence all passed. `render_game_to_text` reported Zomboids/Teleport, three friendly troopers, seven Wave-1 enemies, full tutorial state, and a paused simulation. Full-page move/Play/Regroup/mobile captures were visually inspected; no console or page errors were emitted.
- TODO: no gameplay TODOs from this change. Source only; no Capacitor sync, build, archive, upload, deployment, or submission was performed.

## 2026-08-02 — TestFlight build 165

The first-play Zomboids training source on `main` at `5caa504` was synced with Capacitor, archived using stable Xcode 26.6, and uploaded as TestFlight build 165. The committed App Store source, synced web payload, signed archive, and exported IPA all share MD5 `4fc6fc16d9c08af3ea2461fe8c8aecd5`; both generated iOS build-number locations were set to 165. App Store Connect confirmed delivery `d7a168e4-18c7-47cf-9c9c-5637dba93c48` as `VALID` and `APP_STORE_ELIGIBLE` at 17:20 PDT.

A reported uniform-black launch frame did not reproduce with this exact payload: two native iOS 26.5 simulator launches reached the full home screen, and Capacitor logged a completed WebView load. No speculative source change was made. No App Review submission was made.

## 2026-08-03 — Feel dials graduated: Ian's harvested values are the game now

Ian sent his live iPad FEEL DIALS panel and asked to "make these changes permanent and remove from experiments. If irrelevant, remove entirely." Every dial in that range — Post-order stand-down down to AI max idle — was harvested into `TUNE_DEFAULTS` and its slider removed from `TUNE_META`. 34 rows left the panel (30 remain, mostly warp/turn-based economy and bullet flight); the graduated behavior is no longer tunable.

Baked off their old shipped numbers: give-up distance 8→9, TB Raid respawn 4→3, music .05→.1, robot voices .1→.15, ring turn rate 220→230, ring sway 3→5, ripple wavelength .7→.95, bearing spring 6.5→11, bearing damping 2.7→4.9, movement whip 28.5→23.5, ring snap delay 190→280, impact stagger 210→190, hinge reach 1→1.5, verdict opacity .35→.45, TB cinematic fade 700→900, TB replay march pace .55→.65, and the whole light pass off its no-op defaults — reactor glow 1.56 size / 1.92 brightness, bolt halo 2.55 width / 2.3 brightness, wall impact light .86, background darkness .74. The dials he left on the shipped number (vision grace, SFX volume, plate toughness, ripple period, plate follow, TB replay floor/settle, TB warp grounding, AI max idle) baked at those values — leaving one alone is its own answer.

Two dials were sitting on their no-op value and were deleted outright rather than baked: `regroupPace` (1 = the same pace as any other march, so the regroup amble multiplier is gone from `stepUnit` and regrouping simply marches) and `wallDark` (0, so pale slate is just what a wall looks like — the blend is out of `draw()`). Both are stripped from device saves by the existing retire block. A one-time `TUNE._grad1` migration re-seeds every graduated key from the baked defaults, because a value saved on a device would otherwise be frozen forever with no slider left to fix it.

- Verified headless in Chromium on the App source and the web build: both load with zero console/page errors, run a full real-time match plus a forced regroup cascade into wave 2, run turn-based, and render. The panel now lists exactly 30 dials (App) / 39 (web, which still carries its own older legacy dials) with no graduated row left. A regrouping trooper and a normal trooper now march at an identical 17ms-resolution step time, confirming the retired multiplier. Board screenshot inspected: darker background reads, walls pale, armor rings and reactor glow intact.
- The volume sliders (music / SFX / robot voices) went with the rest — the in-game control left is the SOUND/MUTED button. Say the word and they come back as player settings rather than dials.
- Source only. No Capacitor sync, archive, TestFlight upload, or publish to `cascadeian` was performed (no macOS toolchain and no access to that repo from this session), so `lanes.html` here is updated but the live web build is unchanged.

## 2026-08-03 — Second pass: the rest of the panel graduates too

Ian sent the earlier half of the FEEL DIALS panel under the same instruction, so everything above Post-order stand-down was harvested and pulled out as well. `TUNE_META` is down to **seven** live dials — the four neutral-zone / TB-warp rows above the fold and the two AI-idle / respawn-protection rows below the captured range, none of which he sent a value for.

Baked: path-cross patience 650→1000, TB march reach 6→8, RT warp base .06→.3 with per-hex .3→.1 (short dashes cost more, long ones scale flatter), raid token offset 3→4, bolt length .55→1.4, bullet thickness .2→.35, launch pace 205→260 with finish 60→95, camera zoom cap 2.2→1.5, trooper pace .75→.9, AI command gap 550→400, wall fire-rate .5→.7, aim spread 4→7°, cohesion .5 at 1 hex out to reach 4, round length 2→1.5, settle-before-regrouping 3→5. RT free warp 3, warp accel .1, knee 2 and sudden death 90 baked at the shipped number.

Two screenshots covered the same rows with different numbers (cohesion reach 3 then 4, settle 3 then 5, launch/finish 230/145 then 260/95). The later capture wins — ordered by the battery percentage in the status bar, which runs 41% down to 32% across the ten shots.

`tbSettleMs` went to **0**, which makes turn-based armour pure static chess. The dial is gone; `ringSettleTurn()` already early-returns on 0, so the settle code is left in place guarded and dead rather than deleted — it carries the MP-determinism rationale and is one number away from coming back if he wants it.

- Verified headless in Chromium on both builds: zero console/page errors; full real-time matches under all five objectives (TDM, CTF, Raid, Zomboids, Red Rover), a turn-based match to 25k frames with settle at 0, a forced regroup cascade into wave 2, and `ringSettleTurn()` called directly to confirm the guard. Panel now renders 7 dials (App) / 16 (web, which still carries its own older legacy dials).
- Source only. Still no Capacitor sync, archive, TestFlight upload, or `cascadeian` publish from this session.

## 2026-08-03 — Third pass: the top of the panel, two dials left

The head of the FEEL DIALS list arrived and graduated with the rest: TB free warp 2→3 and punt distance 5→7 baked off their shipped numbers; TB grounding band 2, neutral zone 1 and punt stun 2000 baked at the number he left them on. `TUNE_META` is now **two rows** — `aiIdleMaxTurns` and `spawnProtTurns`, the only dials below the captured range, still carrying their shipped values because no screenshot set them.

The panel above the dials is unchanged: the experiment TOGGLES (`EXP_META`) were never in the screenshots and none of them moved.

- Verified headless on both builds after the change: zero console/page errors, all five real-time objectives, turn-based to 25k frames, regroup cascade, and the panel rendering 2 dials (App) / 11 (web legacy extras).

## 2026-08-03 — Active: simultaneous replay regression + Set Sight removal

Direct request: fix the blocking simultaneous-turn regression where queued orders vanish at the first replay and the next planning round never unlocks; retain a focused first-round → second-round regression scenario covering manual ready, auto-ready, timeout, 0/1/3 actions, and host/guest plan handling. Also remove the separate Set Sight action and all of its UI, plan, saved/online, help, HUD, and runtime state while preserving the two ordinary aim controls (tap a direction and flip firing shoulder). Source only: do not Capacitor sync, build, archive, upload, deploy, or submit.

- Reproduced in Chromium with three valid one-hex plans: all three plans serialized and auto-readied, `tbSimResolve()` assigned their real routes, then the selected-unit render path called `tbPlanTargets()` during SIMULATING. That planning-only preview restored `tb.snap`, erasing every route before the first simulation tick; the round remained stuck in `resolve` with no console/page errors. The minimal fix will make command/preview reads planning-only and keep render helpers from mutating live resolution state.
- Fixed by making command affordances and destination-shot previews planning-only; `tbPlanTargets()` can no longer restore a planning snapshot during SIMULATING. A retained Playwright regression at `tools/test-turn-simultaneous.js` passes manual READY with 0 and 1 queued orders, three-order auto-ready, local and online-host 20-second expiry, two complete consecutive rounds with AP/input reset, the actual host `tbready` receive path, and the guest complete-plan send/wait path. Every non-empty replay kept its route after the exact render call that previously erased it and reached the planned destination.
- Removed the separate multi-lane sight picker/button, picking state, plan field, wire field, HUD/help text, and replay branch. Turn-based sight now has only free tap-to-aim (stored on the frozen ghost and replayed deterministically) and the existing firing-shoulder flip. Legacy `sight` arrays are ignored by the host sanitizer, and retired aiming-picker settings are stripped from restored/tutorial/online configuration.
- The required develop-web-game client completed two iterations with populated state captures and no error artifact. Focused PLANNING and SIMULATING captures were visually inspected: the planned route/facing ghost is visible, the magenta replay presentation says controls are locked, no Set Sight control appears, and the selected card reads SIMULATING/controls locked during replay. Focused browser tests emitted no console or page errors. The shipped HTML trio is byte-identical. Source only: no Capacitor sync, build, archive, upload, deployment, or submission was performed.
- TODO: no gameplay TODOs from this change.

## 2026-08-03 — Simultaneous replay fix: local iOS build

The verified source on `main` at `8a0542d` was synced into the generated Capacitor iOS project and compiled as an unsigned Release simulator app with stable Xcode 26.6. The App Store source trio, synced `App/public/index.html`, and built `App.app/public/index.html` all share MD5 `77e8a751d42bb09551c3935799a3e2f9`; RevenueCat remained present in the Swift package graph. The local generated project still reports version 1.0 build 166; a later upload must use a new build number.

- The retained simultaneous-turn Playwright regression passed manual READY with 0/1 orders, three-order auto-ready, local and host timeouts, two complete rounds, host/guest plan exchange, deterministic aim replay, and removal of legacy Set Sight state. The required develop-web-game client produced two populated Zomboids tutorial state captures; planning and tutorial screenshots were visually inspected; no console or page-error artifact was emitted.
- TODO: no gameplay TODOs from this build. This was a local simulator compile only: no archive, upload, deployment, or App Review submission was performed.

## 2026-08-03 — TestFlight build 167

The simultaneous replay repair and Set Sight removal on `main` at `5beb950` were synced with Capacitor, archived using stable Xcode 26.6, and uploaded as TestFlight build 167. The committed App Store source trio, synced `App/public/index.html`, signed archive, and exported IPA all share MD5 `77e8a751d42bb09551c3935799a3e2f9`; both generated iOS build-number locations, the archive, and the IPA report version 1.0 build 167. App Store Connect confirmed delivery `71d89c63-ed0b-481a-9899-c22bdef31b09` as `VALID`, `APP_STORE_ELIGIBLE`, import valid, and present on App Store Connect at 09:41 PDT.

- Final shipping validation: `npm audit` reported zero vulnerabilities; the focused simultaneous-turn suite passed three consecutive runs across manual ready, auto-ready, timeout, two-round replay, host/guest protocol, deterministic aim, and retired Set Sight state; the required develop-web-game client produced populated Zomboids tutorial state with no console/page-error artifact; planning and tutorial screenshots were visually inspected.
- No App Review submission was made.

## 2026-08-03 — Zomboids joins the free package (source only)

Zomboids is now fully free because it is both the first-play training and the complete solo survival mode. It was removed from the shared objective Pro gate, which keeps normal setup and multiplayer host/join validation on the same rule. CTF, Raid, Red Rover, larger formats, and custom squads remain paid. The paywall and how-to copy now describe the actual split.

First Contact no longer ejects a free player into setup and opens the paywall after Wave 1. Clearing the real opening horde dismisses the coaching layer in place, preserves the live arena, and lets every player ready directly into Wave 2 and the endless match.

- Focused Playwright verification passed free setup selection, truthful paywall copy, retained CTF gating, free online-content validation, real Wave-1 tutorial graduation, Wave-2 continuation, and an ordinary free Wave-1 → Wave-2 match. The simultaneous-turn regression also remained green, and `npm audit` reported zero vulnerabilities. The required develop-web-game client produced two populated Zomboids training state captures. Setup and Wave-2 screenshots were visually inspected; console and page errors were empty.
- Source only: no Capacitor sync, archive, TestFlight upload, deployment, or App Review submission was performed.

## 2026-08-03 — TestFlight build 169

The free-Zomboids source on `main` at `bf419a2` was synced with Capacitor, archived using stable Xcode 26.6, and uploaded as TestFlight build 169. Build 168 had reached App Store Connect seconds before the free-Zomboids merge, but its archived web payload did not match current `main`, so it was not treated as this release. The committed App Store source, synced `App/public/index.html`, signed archive, and exported IPA all share MD5 `a9017edb7a21a23baef896c64e5159d6`; both generated iOS build-number locations, the archive, and the IPA report build 169.

App Store Connect confirmed delivery `4b6e8da6-86e0-4815-87d8-b63a9943a023` as `VALID`, `APP_STORE_ELIGIBLE`, import valid, and present on App Store Connect at 11:01 PDT. Preflight passed the focused free-Zomboids setup/tutorial/ordinary-wave/online checks, the complete simultaneous-turn regression, byte-identical source trio, release-gate audit, and `npm audit` with zero vulnerabilities. No App Review submission was made.

## 2026-08-04 — Game speed dial: one virtual clock for sim and art

Ian asked for "a gameplay speed dial ... if i wanted to play in half speed i could play at half speed with half speed animations and everything." Scaling `dt` alone could not deliver that: `stepUnit` writes the same number into `u.moveCooldown` (drained by `dt`) and `u.animDur` (measured against the wall clock), so at 0.5× a trooper would finish its glide and then sit frozen for the second half of its own cooldown. So the file now has a virtual game clock — `GT`, advanced once per frame in `loop()` by `dt * speedMul()`, read through `gnow()`. Every rendered lifetime and every interpolation moved onto it: unit march/warp/eye animation, shot tracers, plate and core-kill bursts, impact and score pulses, booms, pickups, the reveal fade, and the horde walk cycle — 89 call sites.

What deliberately stayed on `performance.now()` is budgets, not animations: memo/cache freshness, multiplayer liveness and timeouts, perf-HUD measurement, localStorage throttles, HUD focus timers, and the input affordances (radial-ring bloom, press flashes). Slowing a 150 ms LOS memo just serves stale geometry; slowing MP liveness would reap healthy peers against fixed wall-ms constants. `GT` is **seeded from the wall clock**, not 0 — if a site is ever missed in a later edit, the failure is a slightly wrong rate (visible, findable at 0.25×) instead of an age of minus tens of thousands of ms that makes the animation never play at all.

Above 1× the sim **sub-steps** rather than taking one fat tick, so every per-tick gate still sees an ordinary frame delta and troopers never skip a hex; below 1× a single smaller tick is exactly right. At 1× this is provably today's code (`_steps===1`, `_sd===dt`). The turn-based replay is the one part of the game paced by `setTimeout` rather than `dt` — its bookend is a CSS transition — so those four timers and `cineTo`'s duration now go through `gTimeout`/scaled ms, uniformly, which is what preserves the emergent one-`tbSimBeginPlanning`-per-round ordering.

`FF_RATE`/`rt.ff`/`ffActive()` are retired. Fast-forward was a hidden AI-only 4×; the same button slot now cycles `TUNE.gameSpeed` through 0.5/1/2/4 in **any** match and always shows the speed it is on, so a slowed board can never read as lag. It is the same value as the new `Game speed` FEEL DIALS slider (0.25–4). **Locked to 1× in multiplayer** and the button hidden there: only the host runs `updateSim` and it broadcasts on the wall clock ~11×/sec, so a guest running its own time scale would drift and snap on every snapshot.

- Measured in a real browser: `simClock` and `GT` both track the dial exactly (1.001 / 0.500 / 1.999 / 0.250 / 4.000 per wall-ms). 15 game-seconds took 15.0 wall-seconds at 1× and 3.8 at 4× with the **same** 456 sim ticks, and 30.0 wall-seconds at 0.5× with 901 half-sized ticks. A 600 ms glide took 631 / 1185 / 286 ms of real time at 1× / 0.5× / 2×. Turn-based at 0.5× advanced 2 rounds with exactly 2 `tbSimBeginPlanning` calls, monotonic. Zero console errors.

## 2026-08-04 — Firing spread: recoil walk + aim settle (structured, not wider)

Ian: "lets enhance the firing spread to be more realistic." Two prior corrections in this file both pushed *tighter*, never wider — miss deflection 28°→12° and the shotgun fan .6→.35, both for reading "too sporadic" — so "realistic" here was taken to mean **spread with a legible cause**, and he confirmed that reading (same average tightness, what changes is *when* it is tight). He also chose to keep classes equal: no per-weapon cone multiplier, because `HIT_TABLE` was deliberately rescaled so every class peaks at 95% and wins at a different *range* rather than out-shooting the others.

The cone is now driven by one per-shooter scalar: `stress = max(recoilHeat, unsteadiness)`, and `sigma = aimSpreadDeg × (1−precision) × lerp(aimTightMul, aimLooseMul, stress)`. **`max`, not sum** — a trooper that is both mid-burst and freshly planted is punished once, by whichever is worse; summing is the same double-count this file already fixed twice (the flank hit-roll double-dip, the wall peek+brace fold). The unsteady term is forced to zero while `isMoving`, because `MOVING_ACCURACY_MUL` already taxes firing on the march — steadiness only covers the window right *after* you plant, which nothing else charged for.

Recoil is accrued **after** the round's ray is already solved, and that ordering is the mechanic: a shotgun volley or a burst's twin barrels dispatch every round inside one tick (the `delay` arg only staggers playback), so round 1 leaves at the heat the shooter walked in with and each later round opens a step wider. Measured walks in a live fight: `burst: 0.48 → 0.65 → 0.81 → 0.98`. Both stance timers ride `dt` — the virtual game clock from the speed-dial pass — so slow-mo slows the recoil walk too; never `performance.now()`.

Turn-based got the fix it had been quietly missing: `deterministicAimJitter` returned one **flat uniform** over ±1.5σ, which made simultaneous mode a different weapon than teleport mode — a flat draw puts as much probability at the edge of the cone as at the centre. It now sums three hash-derived uniforms from the same seeded stream, exactly like `aimJitter`'s three `Math.random()` calls. Verified over 3540 samples: mean 0.02, stdev 1.004, bounded at 2.73σ, band mass 66.7/29.0/4.4% against a flat draw's 33/33/33. Still a pure function of the same seed, so replay determinism is untouched — and `aimSpreadMul` is deliberately *not* applied there, since heat and settle are time state and would make a replayed turn resolve differently than the one that was planned.

Five new FEEL DIALS (`aimSpreadDeg` stays graduated at 7): `aimTightMul` 0.44, `aimLooseMul` 1.51, `recoilShots` 7, `recoilCoolS` 1.2, `steadyS` 0.8. These are **starting points to dial, not baked feel** — harvest his live values before baking. Calibrated rather than guessed: pooled stress across 3 fights was 0.523 (per-fight 0.482/0.535/0.502), and 0.44 + (1.51−0.44)×0.523 = 1.000, i.e. the same average cone as before the change. A direct 411-shot re-measure landed 0.897; fight-to-fight variance is ±15% and dominates past that point, so the analytic calibration is the number to trust.

- Verified in a real browser driving `updateSim` on a virtual clock: 411 shots across 4 fights, cone p10/median/p90 = 0.44/0.81/1.47, zero console errors. `steadyS` is genuinely live, not vestigial — 316 of 700 shots (45%) fire before fully settled, p10 = 48 ms.
- `tbStart` now clears `recoilHeat`/`steadyMs` with the other real-time timers; simultaneous ignores both, so leaving them set did nothing in turn-based and then leaked a stale head of recoil back into real time.
- Harness gotcha (cost two invalid measurements): boot **re-saves** `hsl_tune`, so a stale blob silently overlays new `TUNE_DEFAULTS`. Clear `hsl_tune` *before* the navigate, then read the dials back to confirm, or you measure the old config and never know.

## 2026-08-04 — Recoil walk cut: there is no trigger to be disciplined with

Ian, on the build 185 spread pass: "The problem is that we don't choose when — or when not — they fire. It's autofire as soon as they see somebody." He is right, and it is checkable: `autoFireAll()` calls `triggerFire()` on **every unit every tick, unconditionally**, and no `holdFire` / `weaponsFree` / `weaponsTight` / `ceaseFire` / `fireMode` / `engageMode` flag exists anywhere in the file. The radial ring's three wedges are GUARD (facing), SUPPRESS (a fire *mode*) and HOLD (`rgHold` — a **movement** lock). There is no trigger.

So of the two halves shipped in 185, only one had a player behind it. **Settle stays**: its lever is movement, which he does control — walk into contact and your opening rounds are wide, plant early and let them come and your first round is your best one. That is a positioning payoff, which is the game this is. **Recoil goes**: its lever was trigger discipline, and the dial descriptions ("rounds to full heat", "cool-down seconds") described a decision the game never offers. A dial whose payoff is a choice the player is never given is flavour wearing a mechanic's label. `recoilHeat`, `recoilShots` and `recoilCoolS` are gone; the two dead keys were added to the `hsl_tune` retire list so a device that loaded 185 drops them.

`aimStress` is now just the unsteady term, and `max()` went with recoil — with one input there is nothing to take a max over. The isMoving suppression stays and still matters: `MOVING_ACCURACY_MUL` already taxes firing on the march, so settle covers only the window right *after* planting.

**Recalibrated, because removing recoil moved the average hard.** Pooled stress with settle alone is 0.124 (per-fight 0.118/0.133), against ~0.52 when recoil was included — so the inherited 0.44/1.51 pair averaged **0.572**, i.e. everyone shooting far more accurately than before the whole pass. Holding the old 3.44 contrast ratio would have demanded 0.77/2.64, and a 2.64× cone is back in the "no way anyone will believe they spray that sporadically" territory. Took the other branch: pick a sane loose end and let tight follow — **`aimTightMul` 0.85, `aimLooseMul` 2.0**, measured **1.017× average across 660 shots**. The honest trade-off, stated for whoever tunes this next: with unsteadiness live only ~12-15% of the time, you cannot have both a large planted-shooting payoff *and* an unchanged average. This pair chooses unchanged average, so planted fire feels like it always did and the entire new cost lands on move-then-shoot. Dial `aimTightMul` down toward 0.5 if the planted payoff should be felt instead.

- Measured: 660 shots over 4 fights, cone p10/median/p90/max = 0.85/0.85/1.65/2.00, 31% of shots fired unsettled and 14% badly so (stress > 0.5). Zero console errors.
- The turn-based bell fix from 185 is untouched and still the right call — it was never about trigger discipline.
- **If fire control ever lands, recoil is worth revisiting** — but as an *ambush* tool (weapons-tight to choose when contact BEGINS, paying off the existing ambush ×1.6), not as burst micromanagement, which fights the chill-maneuver north star. The rationale block in `aimStress` says so at the site.

## 2026-08-04 — build 189: the runaway board zoom was a leaked canvas transform, not pinch-to-zoom

Ian, across builds 186/187/188: *"a weird, very strange Zoom bug that glitches out and really breaks the whole thing ... zooms in way too far into the map, I can't even see anything."* Diagnosed wrong twice as native iOS pinch-to-zoom; build 188's three-layer `gesturestart`/multi-touch/`visualViewport` kill could never have helped, because **this is not a touch bug at all — it reproduces in desktop Chrome.**

**The tell that cracked it:** only the *board* scales, never the HUD. The HUD is DOM, the board is canvas — so the fault had to be in the canvas transform, not the page.

**Root cause, measured live.** `draw()` began at whatever transform the previous frame left behind. Any throw inside the `drawWorld()/drawPickups()/…` group escaped past inner `ctx.save()` calls that had already run, leaking one save per throw — the bare `finally{ctx.restore()}` only ever unwound the *outer* save. The next frame's `save()` + `scale(cam.z)` then stacked on the leaked camera transform, so effective zoom multiplied by `cam.z` **every time it threw**: 1.5 → 2.25 → 3.375 → 5.06 → **7.59375 = 1.5⁵**, which is the exact scale factor read off the live context. Board flew off-canvas; nothing ever reset the transform, so it stayed broken for the rest of the session. The partial clear is why a stale strip of board survived at the very bottom — `clearRect(0,0,CW,CH)` under a compounded transform clears a *transformed sub-rect*, not the canvas.

**The thrower** is `COLORS[team].c` on a team index that is `undefined` or `-1` (`COLORS` has exactly 6 entries, 0–5). Transient — it fired ~5× around a match transition and would not re-trigger on demand, so it is *not* fixed here. What is fixed is that it can no longer produce the zoom.

- `ctx.setTransform(1,0,0,1,0,0)` at the top of `draw()` — makes the compounding structurally impossible whatever throws, and makes the `clearRect` actually clear.
- `catch` added to the world-draw group: unwinds leaked saves (bounded loop; `restore()` on an empty stack is a spec no-op), keeps the throw from killing the rest of `loop()`, and `console.error`s **once** so the next occurrence names the real thrower.
- **Verified:** with a throw injected after an inner `save()` on *every* frame, base scale stayed pinned at 1 across 14 samples; the board kept rendering with only the failing element missing. Pre-fix that same scenario reached 7.59× in five frames.

`BUILD_ID` was stale at `'186'` — builds 187 and 188 both shipped claiming to be 186, silently disarming the multiplayer mismatch warning. Fixed here along with `CURRENT_PROJECT_VERSION` ×2 and `CFBundleVersion`.

## 2026-08-04 — build 190: cleanup after the zoom fix — drop LAYER 3, correct the attribution

Follow-up to 189, no gameplay change.

- **Removed the `visualViewport` 'resize' handler** that build 188 added as "LAYER 3" of the pinch-to-zoom kill. It rewrote the viewport meta tag whenever `visualViewport.scale` drifted from 1 — but that event also fires on rotation and on the keyboard, and rewriting the meta forces a full relayout, which moves `cv.getBoundingClientRect()` and therefore every camera measurement in `cameraFrame()`. It was a live cause of camera jumps in exchange for defending against a bug that turned out not to exist. Layers 1 and 2 (`gesturestart`/`gesturechange`/`gestureend` and multi-touch `touchmove`) are kept — cheap, side-effect-free, and the page genuinely doesn't want a native pinch.
- **Corrected the attribution.** That block shipped carrying Ian's "zooms in way too far into the map" quote as though native WKWebView pinch-to-zoom caused it. It did not — the cause was the leaked canvas transform fixed in 189, and the quote now lives at the real fix site in `draw()`. The comment left behind states the disproof (reproduces in desktop Chrome with a mouse) and leads with the question that actually splits these cases: **does the HUD scale too, or only the board?** HUD is DOM, board is canvas — if the HUD stays put, nothing at the viewport/gesture level can be responsible. Two sessions chased the wrong layer before anyone asked.

## 2026-08-04 — build 191: one bad draw stage must not blank the troopers

Ian on 190: *"NOW I CANT SEE MY TROOPERS AT ALL, BUT THE ZOOM BUG IS FIXED"* — then *"after one teammate dies, it goes away"* and *"now they pop in and out every two seconds or so."* Red Rover, 4-FFA.

189 stopped a render throw from wrecking the **camera**. It did not stop it from costing the **frame**: the whole world draw was still one `try` block, so the first throw skipped everything after it. The CTF/Red-Rover end-zone overlay sits ~40 lines into `drawWorld()`, well *before* the unit loop — so a throw there silently costs every trooper on the board while hexes, end zones and tracers keep drawing. Deaths and respawns flip the offending state in and out, which is exactly the two-second flicker.

- **Six independent stages.** `drawWorld / drawPickups / drawBooms / drawHitFx / drawPlateFx / drawRing` each run in their own `_guard()`. A failure in one costs that one.
- **The objective overlay is guarded inside `drawWorld`** too, since it is decoration that runs before the units.
- **`_guard` restores the transform BY VALUE** (`getTransform`/`setTransform`), never `restore()` — a blind restore there would pop `draw()`'s own camera save and leave every later stage drawing in screen space. Leaked stack depth is unwound at the top of the next frame instead.
- **The label is surfaced in the event feed**, not just the console: `RENDER FAULT · objective-overlay · …`. On an iPad there is no console to read, and the stage label alone narrows it to a few lines.

**Verified:** with the overlay throwing, the frame loses exactly 14 strokes / 14 fills (the end zones) out of 434/366 — every trooper still renders and nothing escapes. With `drawWorld` itself throwing after a `save()+scale(3,3)` on every frame, scale holds at 1.5 instead of compounding to 4.5, and a full 434-stroke frame returns the moment the fault clears.

**Still not root-caused:** the thrower is `COLORS[team].c` on a team index that is `undefined` or out of range (`COLORS` has exactly 6 entries, 0–5). It would not reproduce on a clean Red Rover 4-FFA match — `settings.players` 4, `homes` 4 entries, unit teams 0–3, all valid — so it needs the death/respawn state that only shows up in a real game. The event-feed label is the instrument for catching it next time.

## 2026-08-04 — build 192: a multiplayer guest was seated in the HOST's chair until told otherwise

Ian, as an MP guest: *"I was able to see the enemy's green hexagons and then teleport to them."* Unprompted — no tap involved.

`mp` defaults to `myTeam:0`, and `mpLeave()` resets it to `0`. But **0 is a real seat: the host's.** `mpJoinCode()` set `mp.active=true` and left `myTeam` sitting at 0, while the actual seat arrives a network round-trip later in the `assign` handler — the status line right below it literally reads *"Connected — waiting for your seat…"*. For that entire window `isMyTeam(0)` answered **true** on the guest, so `ensureSelection()` adopted the first living team-0 trooper (the host's), `refreshReach()` painted its green move range, and an order would route through `mpSendInput` for a unit this device does not own.

Fix is one assignment: `mp.myTeam=null` on the guest join path. **null is not a seat**, so `isMyTeam` is false for every team until `assign` lands.

**Verified:** with `mp.active=true, myTeam=0` pre-seat, `isMyTeam(0)` is `true` and `ensureSelection()` auto-selects a **team-0** unit. With `myTeam=null`, `isMyTeam` is false for all four teams and selection stays `null`.

All 14 other `mp.myTeam` readers degrade safely, several strictly better: `mpSendInput` now carries `team:null` (a no-op at the host) instead of impersonating seat 0; `cameraUnits()` falls back to the whole-map view; `tbLocalSeats()` returns `[]`. The `mp` initializer and `mpLeave` keep `0` on purpose — `isMyTeam` only consults `myTeam` when `mp.active`, and the host path sets it explicitly.

### Why this only ever bit Mac Catalyst
Catalyst's WKWebView has no WebRTC, so pressing MULTIPLAYER there hands the player to the **web build**. And `lanes.html` was **not** updated by build 187 (`f46942d`) or 188 (`a4e769c`) — both touched only `app/www/index.html`, `cascade-lanes.html` and `index.html`. So while iPhone and iPad ran 188, Catalyst multiplayer was still executing **build-186 code**, and when `lanes.html` was finally synced for 189 it jumped over two builds at once. Ian: *"its only on mac catalyst. on iphone and ipad the multiplayer version both are not flickering and both not zooming or disappearing."* That is not a platform difference — it was a different codebase. The standing "web ships with every TestFlight" policy exists precisely to stop this, and it was silently skipped twice in one day.

## 2026-08-04 — build 193: turn-based aiming, plan undo, TB camera, ally visibility

Ian, multiplayer turn-based on iPhone (build 192): "the aiming is all messed up. It's
not free, and it gets stuck after a while. There's no live preview." Plus: "you can't
edit your misdrawn path", "the map and team button to zoom in doesn't work in
turn-based", and hosting real-time MP: "when I can't see my other teammates, then they
disappear, instead of me being able to see everything my teammates see."

- **Aim-drag arming restored (RT + TB).** Build 190's "aim drag buffer" added two radii
  in one commit — a HEXR*1.45 trooper-grab fallback and a HEXR*1.5 arming cap — leaving
  the annulus between them, ~2 device pixels on a phone, as the only place a one-finger
  aim sweep could arm. Measured live in-browser: armed at r=1.46/1.48, dead at 1.40 and
  1.55. That is what removed analog aim and left turn-based with nothing but tap-to-aim.
  The cap is gone; the grab buffer is untouched.
- **Turn-based aim is free aim.** The whole TB plan carried only `dir` (1 of 12 lanes),
  so planning quantised every aim to 30° while real time had been analog since freeAim
  graduated. A continuous `a` now runs plan → scratch state → snapshot/rewind → the MP
  wire → sanitize → resolve, and the replay sets `u.aimA` so the shot FIRES down the
  planned angle instead of snapping to the nearest facet.
- **Live preview.** The sweep used to re-plan only when the snapped lane changed (29° of
  every 30 moved nothing) via tbSimPlanAim, which rebuilds the whole scratch board. It
  now writes one preview angle per pointermove and draws explicitly (planning runs at
  ~10fps, so the redraw has to be asked for); the real plan is committed once on release,
  as exactly the angle that was previewed.
- **Sweep base + pivot.** `_aimBaseA` read the real trooper, which holds round-start
  truth all through planning — so every new drag re-based to the round-start facing and
  rotation could not accumulate ("gets stuck"). Now reads the planned aim. `_aimAnchorA`
  now measures from the ghost's hex, which is what pointermove already pivoted on.
- **A misdrawn path can be undone.** A second route drag appended a second move act; the
  only thing resembling undo was `tb.undoStack`, referenced once in the dock signature
  and pushed to nowhere (removed). `tbUndoUnitPlan` throws one trooper's plan away and
  rebuilds the team scratch by replaying everyone else's orders, refunding from `tbAp0`.
  Dock button, planning only. Verified: shot 3→2→3 pool, 2→1→2 AP, other plans intact.
- **MAP/TEAM works in turn-based.** `viewCamera` opened with an unconditional
  `if(tbOn())return tbFitCam()`, hard-overriding cameraMode — the same bug fixed for
  desktop real time on 2026-08-01 and not here. TEAM 1.50 vs MAP 1.05 zoom now.
- **Allies are alliance-visible, not exact-team.** `tbMineView` ("always draw, never
  fog-gate") asked isMyTeam in real time — a CONTROL test. A co-op partner on another
  team index was treated as a stranger: gone outside your own cones, and gone wholesale
  during the 5s round-start vision grace. Now viewerOwnsTeamFx, the same alliance test
  the fx path was switched to on 2026-08-01 for the identical co-op bug.
- Also: a `pointercancel` handler. iOS fires it INSTEAD of pointerup when the system
  steals a touch, and that path never tore the drag down — an interrupted sweep left its
  preview lane on the board and the next press inherited a half-live gesture.

OPEN: "as soon as an enemy sees me, I can't see me" (host, RT MP) has no proven
mechanism yet — own-team troopers pass the draw gate unconditionally in both the old and
new code. Needs a repro or a clarification of which units vanish.

**Build 194** (`37c2093` + `e490dec`): `tbGuestBeginPlan` — the guest's own planning path,
which plans its seat locally off the host's round-start snapshot — set `tbAp` but not the
`tbAp0` the new undo rebuilds the ledger from, and `mpApply`'s unit rebuild carries
neither. On a guest, undo fell back to the already-spent `tbAp` and refunded nothing.
Also clears `tbAimLive` there so a sweep cut short by a round boundary cannot paint a
preview lane over the next round. 193 shipped without this (the archive is built from the
working tree at `ios:sync` time, and the fix landed after that sync — verified by md5).

## 2026-08-04 — build 195: the disappearing troopers

Ian, macOS build, SOLO 6-FFA / 6v6 Team Wreckmatch (not multiplayer — the earlier
alliance fix was a different bug): "I can still see the little highlighted outline in my
laser, but I can't see any of my troopers' armor. But then I come back, and then I
disappear again."

**Root cause: `COLORS[s.team].c` in the gunshot-ping branch of `drawWorld`, and a
`shotFx` record has never had a `team` field.** All three `shotFx.push` sites store `col`
(the shooter's team color, already resolved) and `shooter` (a unit index); not one
stores `team`. So `COLORS[undefined]` is `undefined` and `.c` threw *every single time*
that branch ran — the ping shipped in build 190 and has never once drawn.

Build 189's fix predicted this exact failure in writing ("COLORS[team].c on a team index
that is undefined or -1") and the 191 stage guard is the only reason it was missing
troopers instead of a black screen.

Why the symptoms read the way they did:
- The line sits BEFORE the unit loop inside `drawWorld`, so the throw skipped every
  trooper body and plate for that frame while everything drawn earlier — fog, hexes, the
  selected trooper's outline and aim lane — survived. "Outline and laser yes, armor no."
- It flickers because the branch only runs while a shot fired from a hex you cannot see
  is inside its 800ms window: the board blinks out in ~0.8s bursts and returns between.
- It is a 6-player symptom because five squads fighting off-screen make `!vis.has(s.from)`
  true almost continuously; a 1v1 rarely satisfies it.

Measured, same 900-frame 6-FFA run before and after: **330 render faults → 0**, with the
ping path exercised 383 times. Fix is one field: use `s.col`, the color the record
actually carries, with a white fallback so a future record without it cannot re-throw.

## 2026-08-05 — 0.75 pace baked into the constants, not the speed dial (build 196)

Ian: "i think i like the speed slowed down to .75 in the feels dial ... lets slow down
fire rate to .75, teleport speed to .75, animations that arent time based, everything
that doesn't break the game and lets slow things down to .75 the real right way."

He tuned it on `TUNE.gameSpeed`, but that dial is the wrong carrier for a permanent
answer three ways: it is a device-local saved value so no other player ever gets it,
`speedMul()` is **locked to 1 in multiplayer** so every MP match still ran full speed,
and it only scales what already rides `GT` — the board's marker pulses read
`performance.now()` and provably could not slow no matter where the slider sat. That
last set is exactly what "animations that arent time based" named.

So: `const PACE=4/3` applied at the constant **definitions** (never at read sites, so
every harvested number stays legible and "actually 0.8" is a one-character edit).
Durations get `*PACE`, rates get `/PACE` — opposite directions, which is the easy
mistake here; `FACE_TURN_RATE` is radians-per-ms so it divides. 47 sites: weapon
reloads, `FIRE_MS`/`THINK_MS`/`SHOT_TRACE_MS`/`REACT_DELAY_MS`/`EYE_TURN_MS`,
spot/aim settle, travel, `moveMul` (which carries `tempoMs()` and with it march pace,
TB tempo and the warp price), jolt/float, suppress/pin/stun, zomboid bite+trickle,
raid respawn, the TB replay budget, and the 13 board pulses — moved off the wall clock
onto `gnow()` with `*PACE` periods, since by this file's own rule anything the player
watches move is `gnow()`. Those were rule violations, not exceptions.

**Two traps that would have silently doubled the slowdown.** `warpCooldownFor` is
already `tempoMs()*(warpBase+…)`, so the warp dials were deliberately left alone —
scaling both would have landed warp at 0.5625. And `glideDur`'s `80+steps*95` literal
branch had to scale alongside its `cooldown*.75` branch or short hops would have stayed
fast while long ones slowed.

**The real blocker was `TUNE._grad1`.** That reset fires ONCE PER FLAG NAME, and every
device that ran the 2026-08-03 build has it saved — so re-pricing a graduated key in
`TUNE_DEFAULTS` reaches nobody who already played. Bumped to `_grad2`; `steadyS` joined
`TUNE_GRADUATED` in the same pass (it had no slider and no graduated entry, i.e. it was
frozen on every existing device with no way out). Verified against a seeded stale tune.

**Not scaled, on Ian's answer:** the match clock. `WAVE_MS`, `REGROUP_MS`, `roundMul`,
`suddenS`, `regroupIdleS/GraceS`, `TB_TURN_MS` all hold — he wants the action slower,
not the match 33% longer. Also skipped: the `ring*` bearing set (`ringSpring`/`ringDamp`
are spring coefficients; a naive ×4/3 changes the damping ratio and can make the bearing
oscillate — they were harvested from his live panel two days ago and there was no ask).

Verified with a deterministic A/B (HEAD vs worktree, seeded RNG, frame loop driven by
hand): every duration exactly ×1.3333, `FACE_TURN_RATE` ×0.75, match clock unchanged,
and — the double-scaling check — `tempoMs`/`warp1`/`warp6` all ×1.3333, not ×1.7778.
65s of AI-vs-AI ran clean in both builds with no page errors and no stall; first blood
moved 12.8s → 15.7s.

**Ian: set the game-speed dial back to 1.** 0.75 on top of a 0.75 baseline is 0.5625.

## 2026-08-05 — shard sheet removed entirely (build 197)

Ian: "Remove the shard sheet entirely, as well as anything that's connected to that."

Answering his prior question first: the sheet edited `SHARDPAT`, which had exactly one
gameplay consumer — `shardGraze` — and that opened with `if(!EXP.shardFire||EXP.shardArmor)
return;`. `shardArmor` ships **on**, so under every shipped flag combination the whole path
was already dead. All 7 `litM` references lived inside `shardGraze` itself.

**Removed** (~10.1k chars): the editor (`drawShardSheet`, `sheetTap`, `_sheetHit`,
`SHEET_H`), its saved data (`SHARDPAT`, `hsl_shardpat`, the v3 migration, `saveShardPat`),
the pattern machinery only it fed (`shardPatternPieces`, `SHARD_ART`, `shardVariant`,
`shardStraddle`, `shardRays`, `shardPiecePath`), `shardGraze` + its call site, and the
`shardFire` flag — whose ONLY read was that guard, so it was a baked flag nobody consulted.
Plus the `EXP_META` row and every call site (`adaptCanvasResolution`, `renderExpPanel`,
the pointerdown dispatch, `drawShapeSheet`'s `oy` offset, the `draw()` call).

**Kept deliberately:** `shardIdxOf` (the shape sheet's `shapeTap` and the 12-sub-triangle
math still use it) and `shardPieceInto` (every trooper body and plate is drawn with it).
Those two are named "shard" but belong to the being renderer, not the sheet.

Devices that edited patterns get `hsl_shardpat`/`hsl_shardpat_v` evicted on load, so the
removal doesn't leave orphaned keys behind.

**Still dead, deliberately left alone:** `EXP.shardOnly` sits in `EXP_DEFAULTS` with a
one-time `_so2` migration and has **no readers at all** — not in `EXP_META`, not consulted
anywhere. Not removed because it is its own concept (bolts-vs-shard-only rendering), not
part of the sheet. Flagged for a future cleanup.

Verified: `node --check` parses; a comment-masked scan finds **zero live-code references**
to any removed symbol; feature census intact (`draw` 237→235 = the removed definition plus
its call). Browser smoke on a device seeded with `shardSheet:true` + saved patterns: no page
or console errors, orphan keys evicted, no shard-sheet row in the panel, all 9 removed
functions absent, all 4 survivors present, 35s of AI-vs-AI clean, shape sheet still draws
and taps, experiments panel still renders. The full 0.75-pace A/B still passes unchanged.

**Concurrency note:** a parallel session shipped a true 2D bullet-vs-body collision model
(`BODY_HIT_R`) into the same file during this work. One worktree, so 197 carries both. I
briefly synced the trio from a mid-edit `app/www/index.html` and produced three copies that
referenced `BODY_HIT_R` without defining it; caught by a post-sync check, re-synced after
the file held stable 90s, and all four now parse. That state was never committed or shipped.

## 2026-08-05 — build 200: always-on fan coverage, fluid group move, tap-the-body fix

- **Tap fix (shipped as its own commit).** `pointerdown` hit-tested troopers at their LOGICAL hex while a moving trooper is DRAWN at `unitRenderPos`. Teleport is worst and is the default mode: `performWarp` sets `u.hex=dest` immediately, so through the whole dash the body is drawn up to half a board from the hex being tested. The miss fell through to the aim branch and re-aimed the PREVIOUSLY selected trooper at the tap point — Ian's "it accidentally aims the previous trooper into a wall". Render-position scan now runs first; `unitAt` is the fallback.
- **Always-on fan coverage.** New `coverLanes(team)`: every trooper without eyes on someone claims the best of its six lanes that no squadmate has claimed. Most-constrained-first greedy, whole-squad claim set, doubles up only when troopers outnumber open lanes. Rate-limited by `TUNE.coverMs` (800ms) and staggered per team. Real-time only.
  - Fog-respecting: new `teamKnownEnemyHexFor` — `sectorCandidates` gained an OPTIONAL bearing arg so the turn-based path is untouched, because `nearestEnemyHexFor` reads true positions through walls and an always-on fan built on it would be a sixth sense.
  - `aiPlanUnit` no longer overrides facing while the squad is blind with no objective — bots used to all stare at one guessed bearing while advancing. Spotting anything takes the aim straight back.
  - Your squad: eligible only when never commanded. A hand-set aim is protected for `TUNE.coverHoldS` (20s), armed at the single chokepoint `setFocusHex(source:'user')`.
- **Fluid group move.** `groupMove` lost its leader, relative-offset slots and squad-bounding; every selected trooper takes the reachable hex nearest your tap while keeping `TUNE.flockSpace` off its squadmates' claims. `checkGroupCohesion` (the "formation broken!" halt) and `checkSquadBounding` are DELETED — bounding was already unreachable in Teleport, i.e. it never ran in the shipped game.
- **Negative result, recorded on purpose.** A nucleus-band cohesion pull + crowd repulsion were built into `aiPlanUnit` and then REMOVED after measuring: squad diameter 3.71→3.48 at pull 3 and flat at 10/30/80; a straggler 7 hexes out rejoined in the same time at pull 0 as at 8; 4-FFA 3.48→3.24. All inside trial-to-trial spread. Cause is structural — every AI trooper already scores toward the same aim, so the squad converges anyway; a pull big enough to bite just inflates `score(u.hex)` and freezes it. Do not re-add another weight to that sum; the lever is the shared aim or arrival timing.

## 2026-08-05 — build 201: the CTF flag can actually be reached again

Ian, on the web multiplayer build: "in Capture the Flag 3v3 the flag is covered by hexagons or walls, so you can't reach the flag. That bug was fixed a while ago." It was **two** separate bugs wearing one costume, and the 305c87b anti-wall fix was innocent — it was still running correctly the whole time.

1. **The blueprint was photographed too early.** `rt.wallSnap` was captured right after the wall generator, i.e. BEFORE the flag (and Raid token) clearing a few lines below. `rebuildWalls()` restores that blueprint, so every rebuild put the flag's walls straight back. Round 1 was always clean — which is exactly why it read as fixed — and CTF only became round-based on 2026-08-01 (`ctfNextRound`), so from round 2 on the flag was re-fenced. Measured: round 1 = 0 walled neighbours / 0 unreachable; round 2 = **2.72 of 6 neighbours walled, 5/200 rounds fully sealed**. Fix: take the snapshot LAST, after every objective carve — that repairs CTF, the identical latent Raid bug, and `wreckNextRound`/zomboids in one move. `ctfNextRound` also had clear-then-rebuild; now rebuild-then-clear so the carve always has the last word.
2. **Radius ≠ reachability.** Clearing the flag's hex + 6 neighbours guarantees open ground touching the flag and nothing about whether it joins the map. On dense boards that cleared ring is precisely what the surrounding walls close around: the flag sat in a **sealed 7-cell pocket** while 90 cells were open elsewhere. Round-one rates, 120 boards each: dense blocked **100%** of board-6, **23%** board-7, **12%** board-8, **2%** board-9; sparse and plenty clean at every size. New `ensureFlagReachable()` + `connectHexes()` guarantee a walkable route from the flag to **every** squad's home (0-1-3 BFS: free through gaps, 1 per soft wall, 3 for hard, so it follows existing openings and tunnels only as a last resort). Surgical — removes an average of 1.0 walls on board-6 dense, 0.4 on board-7 dense, 0 on board-7 plenty.

After: **0 blocked home-rounds** across boards 6/7/9 × plenty/dense × 4 rounds each. Wreck rounds still rebuild cover, Raid tokens stay clear through a rebuild, zomboids blueprint intact.

Noted in passing, not changed: `setWall` ignores its `hard` argument by design ("walls are uniform now… never anchored"), so hard cover does not exist on any board today — `connectHexes`' hard-cost branch is inert until that comes back.

## 2026-08-05 — build 202: raid turn-based un-freezes, drawn routes stop wasting hexes

- **Raid TB froze the moment a squad was wiped** (Ian: "nobody ever responds in the raid turn-based... I killed everybody, and then I just had to walk back the raid tokens"). Ordering race, not a respawn failure. `tbSimBeginPlanning` decrements the respawn counter and then builds AI plans **gated on `aliveUnits(t).length`** — but the respawn itself lived only in `raidRespawnTick` inside `updateSim`, which runs *after* that function returns. So on the round a counter hit zero the team was still dead when planning ran: skipped, no plan, never added to `tb.ready`. A frame later it respawned, which made it count as a **participant** for the resolve gate (`tbSimParticipants` = `tbAliveTeams`) — alive, unreadied, unplanned. `every(t=>tb.ready.has(t))` could never come true and the round never resolved again; the player could still move, which is exactly why it read as "nobody responds". Reproduced end-to-end: both AI squads wiped round 1, counters 3→2→1, respawn on round 4 with `plans [0,0]`, then 38 s stuck in round-4 planning with `ready=[0]`, `waitingOn=[1,2]`. Fix: `raidRespawnTick(0)` now runs inside the round boundary **before** anyone plans, plus `tbEnsureAIPlans()` as a backstop called at planning and again before the resolve gate, so no future ordering can strand a living AI seat. After: respawn and plans land in the same round (`alive [3,3,3]`, `acts [3,3]`), match runs on with `waitingOn: []`.
- **Raid TB respawn 3 → 2 turns** as asked. `tbRaidRespawn` is sliderless and graduated, so the reset flag went `_grad2` → `_grad3` — without that bump every device with a saved `hsl_tune` keeps its old 3 and the change ships to nobody. Verified live: a browser with an existing saved tune now reads 2.
- **Drawn routes are string-pulled** (Ian: "trying to go brake left, and it zigzags because I'm in the wrong part of the hexagon, which wastes hexagons"). `extendPath` records whichever hex the finger is over, so a straight-left drag that drifts a few pixels records up-left/down-left/up-left — every step legal, but two or three hexes of budget spent travelling one hex of ground. New `smoothDragTail` replaces any stretch with a genuinely shorter one, earliest (biggest) saving first; it can only shorten, always still ends on the hex under the finger, and re-checks `canStand`+`zocBlocked` because `shortestSubPath` only enforces the former. Over 40 varied gestures: teleport wasted steps **0.90 → 0.25** (−72%, same end hex 40/40); march **0.38 → 0.17** with average reach **2.33 → 2.38** hexes, since the freed step carries the drag further. Detours around walls survive (the short way is a wall, so no shortcut exists); a deliberately long route through **open** ground gets straightened — the one real trade.

## 2026-08-06 — REGROUP and ON ME (build 203)

The two rally buttons Ian asked for on 2026-08-01, deliberately held back until the automatic drift felt right underneath. Both reuse that drift, so they **march hex by hex and never warp** — the whole point of the mechanic ("he shouldn't warp; he should dash or march slowly back").

- **REGROUP** (tray, squad-wide) rallies on the squad's own centre of mass. "A central location" is the middle of where the squad actually *is*, not the middle of the map, so nobody walks across the arena to meet at a hex that means nothing.
- **ON ME** (trooper card, per-trooper — the point *is* which trooper you picked) makes that trooper the rally point and holds it there while the others walk in. Reads `⌾ COMING` while they're on their way, so the button reports the order it gave.

**An explicit call outranks the automatic gates.** The settle wait, the post-order stand-down, being mid-fight and the give-up distance all exist to ask "did the player actually want this?" — when you pressed the button, the answer is yes. It still obeys per-trooper **HOLD**, which is your own earlier instruction about that trooper, and *says* how many are holding rather than silently ignoring them. `Teammates: Hold` now switches off **automatic** drift only: a button you pressed is not the squad self-moving, and a Hold player who could never regroup would just be missing the feature.

**Two things only measurement caught.** A flat 25 s rally budget looked fine and silently expired **4 hexes short** of the rally point — it's now priced from the actual walk (`~1.9 march steps per hex of gap`). And rallying to the resting `REGROUP_BAND` left three troopers still 7 apart, because each can stop 4 from the centre in a *different direction*; a rally gathers to a tighter `RALLY_BAND`.

Verified: REGROUP 9→5 spread in 16.2 s · ON ME 8→1–2 hexes with the anchor never moving · **zero warps** in either · rally self-clears on arrival and cancels for any trooper you give a direct order · HOLD survives a squad-wide call · works with `Teammates: Hold` on · hidden and inert in turn-based (a squad-wide rally there would silently spend the whole shared action pool) · MP derives the squad host-side from `msg.team`, the peer only names an anchor and it must be its own trooper. 2-minute 4-team FFA Raid clean, `draw()` 1.31 ms, sim 0.073 ms/tick, zero console errors, no leaked rally state.

**Ship note:** build 203 is VALID on TestFlight, and the shipped payload md5 `39c4700…` matches commit `f57b280` and the archive on disk exactly, with `BUILD_ID='203'` inside it. The web build is live and md5-verified.

Publishing hit a **GitHub Pages major outage** — the build sat at `status:building, duration:0` while the live URL kept serving 202, which looks identical to a failed push. It wasn't: remote HEAD was already my commit. `githubstatus.com` showed Pages and Actions in `major_outage`, and the build eventually completed in **793 s against a ~37 s norm**. Worth remembering the check order, because Mac Catalyst multiplayer runs off this web build and "the push silently did nothing" is the failure mode this repo has actually been burned by before: confirm the remote HEAD is your commit *first*, then look at the Pages build status, and only then suspect the push.

## 2026-08-06 — MP overhaul: TURN relay, honest failures, lobby ready-up, host migration (204)

The multiplayer UX pass Ian asked for ("more convenient, easier access, improve waiting for the host, make the connection better"), plus his design ruling mid-plan: **a departing host's room must not die — someone fills the role without taking their identity.**

**Connection.** `PEER_OPTS` never had `iceServers` at all — default STUN only, so any pair with symmetric/carrier-grade NAT on either end (common on cellular) could never connect, and the failure printed as "No room with that code answered", identical to a typo. Now: Google STUN first, then Open Relay's free public TURN (80/443/TLS; their ToS allows unannounced downtime, which STUN-first turns into "degrades to today", never worse). The 9s verdict counts `peer-unavailable` probes: all epochs missed → blame the code; anything less → an id was registered but no pipe opened → blame the network, with copy that says so.

Fixing that exposed a pre-existing bug: the 6s liveness staleness fired `mpRejoin` for joins that had *never connected*, so a mistyped code spent 2 minutes in "host away — holding your seat" and the 9s verdict (its timer disarmed by the peerRef guard) never ran. `_everConn` now gates `mpRejoin`.

**Waiting.** Guest lobby gets I'M READY (host's START reads "n/n READY", seat rows get the check — informational, never a gate: a wandered-off friend can't hold the room hostage); the spinner line reports what the host is doing (`hostView` on the snapshot: choosing setup / on home / switched apps); "Ready when you are" added to QUICK_CHAT; the deploy-phase guest READY button listens on `pointerup` too (400ms dedupe) as the plausible-cause fix for the 07-21 dead-button report — explicitly unverified on device.

**Host migration.** After 25s of failed reconnects, the lowest surviving seat promotes: deterministic election off the frozen last-broadcast presence table, zero coordination messages. The promoted host keeps its own seat/color/callsign (`mpHostCode(code,rehost,seat)`, `mpNextTeam` skips `mp.myTeam` instead of hardcoding 0, `hostTeam` rides the wire and presence pins the host light to it), re-claims the SAME code via epoch rotation — sent invites and REJOIN chips keep working — and reforms squads at a round boundary, because a guest mirror lacks 52 sim-written transient fields and the regroup resets exactly those (Ian: "it's not that serious" → this over a full-state sync channel). Rejoiners carry their old seat as connect metadata so a host who never met them restores their color. A returning old host probes as a guest first and only re-hosts after 9s of silence — no forked rooms; their saved record flips to guest automatically.

The hard-won bit: **migration context must survive `mpLeave()`.** Every rejoin attempt rebuilds `mp`, and `myTeam` is rightly null until an assign (build 192's anti-impersonation fix). First cut read `mp.myTeam` in the election and died on attempt #1; `_migSeat/_lossPres/_migHostTeam/_migStage/_everConn` now ride the same capture/restore as `_rejoinTries`.

Callsigns 12 → 24. Receive-side whitelist silently drops unknown names, so new-name players render blank on older builds — that's what the BUILD_ID (→204) mismatch warning is for.

Verified over the real PeerJS broker (Playwright, multiple tabs): seating, ready-up both directions, hostView switching live, kill-host → promotion in ~6s with lobby stage preserved (a fix — the rejoin wipe defaulted a null stage to 'live', dropping the next joiner into a battle that never started), fresh joiner finds the promoted host on the same code and takes the freed seat 0, old host returns as guest, GECKO crosses the wire, ZZZZ gets the no-room verdict and releases the lobby. Also committed earlier today: the concurrent session's spin-armor WIP had two literal `lastEvent=;` half-lines that killed the whole script — filled in and landed with attribution (60cbe54).

TestFlight build 204 + web build published to cascadeian same-day.

**Web-build 204 publish status:** pushed to `cascadeian` (`3841a417`) at 18:26Z; GitHub Pages entered a **major outage** (githubstatus.com, Actions down too — second day running) with our build queued as `building`. Live URL still serves 203 after 70+ min. Nothing to fix on our side — the queued build deploys on GitHub's recovery; do NOT re-push, and diagnose in this order: cascadeian commit sha → `pages/builds/latest` status → githubstatus components → only then suspect our pipeline. Until it flips, Catalyst MP players are on 203 and the BUILD_ID mismatch warning covers them against app-store 204 players.

## 2026-08-06 — Guest boards stop popping and snapping (build 206)

Ian: "it is a very different experience when you host the room than when you are a guest. The guest experience is much laggier and choppier." Two real causes, both in what the 11Hz snapshot did and didn't carry:

1. **The dash body was never sent.** `warpFx` (the streak) rode the snapshot but the unit's own `glidePath`/`glideT0`/`glideDur` did not — so a guest saw the effect play while the trooper *body* popped straight to its destination. Teleport is the shipped move, so nearly every move on a guest's screen was a pop. The glide fields now ride the snapshot (non-zero only during the ~300ms a dash is in flight) and `glideT0` is rebased with `clockOffset` exactly like `animT0`, so `unitRenderPos` plays the remaining part of the dash on the guest.
2. **Aim snapped in 11Hz steps.** `faceAngle` was hard-set from every snapshot, and the easing that smooths it lives in `updateSim` — which a joiner never runs (one writer of shared state). The guest now keeps showing its *own* angle, stores the host's as `_faceT`, and a per-frame pass in `loop()` — the guest's only per-frame unit work — eases toward it at 2× the host turn rate, so it stays within one snapshot of truth without ever stepping.

Wire-format additive both ways: old guests ignore the new fields; a new guest against an old host degrades to exactly the previous behaviour (matches the 2026-07-28 interop rule: add fields, never repurpose).

Verified over a real broker connection (host tab + guest tab): the warp path `[142,161,179]` arrived on the guest and drove `unitRenderPos` mid-flight; a 2-rad aim change converged in even ~0.29-rad per-frame steps (angular error 2.0 → 0 over 7 frames) instead of one snap. Measurement note: a numeric `faceAngle` "jump" of 5.99 in the first pass was the value wrapping past 2π — the same angle, not a visual snap; assert on angular distance, not raw radians.

Also caught while re-reading the throttle: the guest's reduced-rate draw path keys off `glidePath` among its motion checks, so carrying the glide also keeps the guest drawing at full rate through dashes.

## 2026-08-06 — TB round-loop cleanup: aim hold, quiet resolve, Settings panel, march cap, TB suppress (207)

Ian's punch list: "the turn-based aiming during the simulation is all messed up. The UI is all messed up, like the scoreboard ... the overlapping of things is not letting the map do the work" + auto-ready out of the game and into a real settings panel + 20s orders default + march capped at 2 + no way to plan suppress in TB.

- **The TB aim bug was BETWEEN rounds, not during them.** Measured live: planned free aims (0.300/2.394/4.489 rad) held perfectly through the whole resolve — then the moment it ended, every trooper eased to the nearest 30° facet (0.524/2.618/4.712). The turns-idle branch of `updateSim` eased `faceAngle` toward `aimAngle(u.facing)` unconditionally, missing the `(EXP.freeAim&&aimA&&focusSource==='user')` hold the combat ease has always had — so the drawing rotated off the plan while `aimA` (what the next shot actually fires down) kept it, leaving body and fire lane disagreeing by up to 15°. One-conditional fix, plus the same hold in `regroupMoveTick` (identical latent bug in RT regroup). Verified: round-2 planning now starts with faceAngle === planned aimA on all three troopers.
- **Resolve view de-cluttered to match "map is the stage".** During SIMULATING: no more mid-board banner (was even stuck reading "PLANNING · CHOOSE YOUR ACTIONS"), no "Resolving orders…" pill (the magenta stage outline + pod's SIMULATING/ORDERS LOCKED already say it — Ian 08-03: "now that the pink comes in, that's all I need"). The event feed is hidden throughout TB — it shares the top-left anchor with #tbLog and the two literally double-printed over each other. The SPENDS/FREE teach banner now shows rounds 1–2 only (PLAN LOCKED still shows whenever genuinely waiting on another planner).
- **Auto-ready is out of the match wizard, default OFF, and lives in the new SETTINGS panel** (home-nav ⚙︎ + battle menu), backed by `USET`/`hsl_usettings_v1` — the ship-ready home for player-level preferences. Second resident: **Orders timer** (10/15/20/30/45s, default 20) — `tbShotClockMs()` is now the single source for the planning deadline; the host's value rides the snapshot as `tb.clkTot` (wire-additive) so a guest counts the host's clock, and every "20s" string in HUD/messages/renderGameToText is computed.
- **Marching is 2 hexes max** (Ian: "the range for moving while marching should be two maximum"): `rtMoveRange` caps any `mustMarch` trooper (CTF/raid carriers, Red Rover) at 2 — AI paths through the same cap — and `tbMoveRange` gives a TB carrier the same 2 (others unchanged at 8).
- **TB SUPPRESS is in the buttons bar.** New `suppress` plan act: costs 1 team action + 1 personal AP like a shot, fires the RT suppress mode down the planned aim lane for exactly that resolve, ends at `tbSimFinish` into the normal recharge (recharge only ticks during live resolves ≈ re-up every other round). Move+suppress mutually exclusive both ways with explanatory rejections; wire-sanitized like every other act. Dock button greyed while recharging/out of actions/already marching.

Verified headless in-browser (aim samples through full resolves, plan-cost ledger, RR/CTF range checks, RT smoke: combat → move → fire → regroup clean, zero console errors). Node syntax check + feature census pass. Ships as build 207 + web build.

## 2026-08-06 — UX audit pass: missed-tap dead ring, 44px hit areas, rules accordion, PRO pill (208)

Ian pasted a 7-row P0-P2 UX audit table. Every row was verified against the code before touching anything (6 parallel verify agents); 2 rows were refuted as already shipped, 1 was rejected against a documented decision, 4 shipped:

- **Dead ring around HUD chrome (the real P0).** A bare tap landing within 12px of #dock/#phasePod/#scorePod/#espnBar/#keyBtn/#viewBtn/#coachTip used to fall through to the canvas as a re-aim — and worse than the audit knew: near a reachable hex it issued a real move/warp/groupMove/push. `nearHudChrome(e)` (client-space, reuses `_visRect`) + one gate in RT pointerup swallow bare taps only: route drags, finished aim sweeps, trooper taps/kicks, and all of TB pass through untouched (verified with synthesized pointer events: near-dock tap suppressed, open-board tap re-aims, sweep ending 6px above dock still lands). `HUD_DEAD_PX=12` sits next to COMMAND_DRAG_THRESHOLD — a constant, not a TUNE dial, same family as the other input thresholds. TB planning taps near chrome are deliberately NOT gated (tap-to-shoot is TB's core input) — flagged as its own follow-up decision.
- **Invisible 44px hit areas** on every sub-38px control (.icon-btn, sheet closers, PASS/READY, stepchips, chat-quick, dock actions, home nav) via centered `::before` extensions — zero visual change, layout boxes untouched (cameraFrame/measured-fit safe), :active still fires. keyBtn's extension grows toward the bezel so the 6px gap to viewBtn stays viewBtn's. Excluded on purpose: .seg segments (0-gap), .dact (nested in clickable dchip). elementFromPoint-verified: gap taps now land on a button, never the board.
- **Rules accordion.** The 43-bullet #helpList wall → 5 `<details class="help-group">` topic folds (The match / Reading the board / Aim, cover & fire / Movement & damage / Modes, controls & multiplayer), first open, content and order untouched. Fold-not-hide — does not recreate the 07-29 display:none bug (comment at the .help-list rule extended). #statsRef/.rec-panel stay outside the folds. Text +/– marker, :active press state, 35px-tall summaries.
- **PRO pill + TB label shadow.** Locked wcards' plain "Pro" subtext is now a quiet outline pill (cap-lock "Max N" stays plain); tap still opens the paywall — the audit's "inline banner instead of modal" half was REJECTED: the modal is the 2.1(a)-safe store surface (buy/restore/#pwMsg all live there). And `#phasePod.tb-focus #phaseLabel`'s glow-only text-shadow had been silently dropping the .pod black backing (text-shadow replaces, never composes) — glow now layers over the standard black pair.
- **Refuted, no change:** wizard density (already 3 steps + collapsed Advanced disclosure since 07-11/07-16) and lobby auto-join (shipped at the 4th typed character since the lobby pass). **Rejected:** backing plates + backdrop-filter behind the pods — violates the 08-03 "board is the stage" de-carding and the 08-05 .players comment that explicitly turned down blur; the audit's premise was answered by extending the shadow language instead. Left for Ian: whether .event-feed's lighter single shadow should get the full black pair (taste call on a deliberately muted ticker).

Verified in-browser (mobile viewport): full flow home → wizard → deploy → combat with zero console errors, `_drawThrew=0`, paywall context kicker intact, accordion folds toggle. Node syntax check + census pass. Ships as build 208 + web build.

## 2026-08-07 — Movement is a drag, full stop; rules sheet reachable; portrait ?/MAP unburied (209)

Ian on the iPad build: the seven dead-ring/hit-area checks passed, but "the five collapsible sections were not there", the quick-start content is outdated, portrait's ? and MAP "don't really gel well together" — and the headline: **"remove any tap to move ... every move, whether turn-based on the web or app or teleport, should be drag-to-move for march and teleport. Take the tap aspect out completely, make it one thing."**

**The grammar is now one rule: DRAG MOVES, TAP DOES EVERYTHING ELSE.** A move = press began on your own trooper and released on a different legal hex. Tap = select / flip / act on an object (adjacent wall shove, encroacher kick, TB target) / aim.

- **Teleport and TB were ALREADY drag-only** — `refreshReach` paints no green when the range is uncapped (`teleLive`/`tbWarpLive`), so there was nothing to tap. Tap-to-move survived only for forced marchers (CTF/raid/RR carriers), and the online deploy corner. That narrow, mode-dependent survival IS the inconsistency Ian was feeling. Removed at both sites (RT `reachMap` branch, `tbPointerUp`'s auto-route tap).
- **The blocker that made drag-only unshippable on its own:** one hex is ~31 device px in portrait against `COMMAND_DRAG_THRESHOLD=22`, so a drag begun anywhere near a hex edge never arms `pathDrag` — it only "worked" today because the release fell through to tap-to-move. New `boardMovePath(ui,dest)` resolves the RELEASE HEX directly, so travel distance stopped mattering: a 17px nudge and a full traced route are the same gesture (measured: 17px drag now moves; before it selected). It mirrors `refreshReach`'s own noGreen predicates exactly — green on screen means only green is legal (an emptied reachMap from a pin still correctly refuses everything); no green means the route is drawn with `shortestSubPath`.
- **Group move had to be re-homed.** It rode the board tap, and pressing a trooper *clears* `selGroup` — so the group was gone before any drag resolved. `_downGroup` snapshots the squad at pointerdown; dragging from any member sends the whole squad through `groupMove` (which routes each unit through `orderMove`, so it stays host-authoritative). Verified 3/3 moved.
- **Pressing green now arms the aim sweep** (it used to refuse, because back then the release meant MOVE and an armed sweep would have swallowed it), and a stale tap on green says "Drag from the trooper to move there — a tap aims" instead of silently aiming. The tap still aims, so it's never a wasted input.
- **Copy swept everywhere the old gesture was taught**: quick-start step 2, the home blurb, the MOVE legend, the Deploy/Movement/Controls rule bullets, the deploy sub-line, the first-run coach guide, and the two architecture comments. TIP_ART needed nothing — its diagrams illustrate mechanics, not gestures.

**Rules sheet: GOT IT was the bug.** It sat directly under the quick-start, so it read as the end of the document and closed the sheet — the five folds, the stat reference and the service record all lived *below* it and were unreachable in practice. Moved to the true end. Keep it last: anything added after it disappears the same way.

**Portrait ?/MAP was three stacked bugs, not a spacing nit.** `cameraFrame` pins `#keyBtn` above the real dock with an inline bottom but **never did the same for `#viewBtn`** — so MAP sat 12px off the bottom, *underneath* a 188px wrapped dock at a lower z-index: visually orphaned AND completely untappable. Fixed by moving them as a pair. That exposed `--dockh` sitting at **0px with a 188px dock on screen** (set once at boot, thereafter only by a ResizeObserver) — every portrait overlay anchored on it was computing clearance from zero; it's now refreshed from `cameraFrame`, the one place already measuring the dock. Which in turn exposed the third: with `--dockh` finally honest, the 355px coach tip (z13) resolved into the same band and landed on top of both buttons — the banners now clear the button row at +50px, matching `#keyCard`. Gap widened 6px → 16px so the two 44px hit extensions stop fighting.

Verified in-browser at 375×812 with synthesized pointer events: micro-drag moves, tap-on-self doesn't, traced route lands, tap-board aims only, wall-push tap survives, HUD dead ring still swallows near-chrome taps while a drag ending near the dock still lands, TB micro-drag/traced-route/tap-self/tap-board all correct, marcher green drag lands (`order:[142,161]`) while its tap refuses, solo deploy drag places and its tap doesn't, live drag during a running sim lands on the rendered body. 20s of live sim: no console errors, `_drawThrew=0`. elementFromPoint in portrait: ? and MAP each own themselves, both above the dock, coach tip clear.

**Not verified here:** the ONLINE deploy corner (`!lobbyRoam()`) takes the same code path as the marcher case but needs a second peer to exercise. Ships as build 209 + web build.

## 2026-08-08 — Quick-fixes batch: scoring, spawns, regroup, helper, Red Rover AI (210)

Ian handed over an 18-item batch (P1/P2/P3, two tagged NEEDS DECISION, one INVESTIGATE). Fifteen shipped, one is now a spec'd feature rather than a fix, one half of another was deliberately deferred, and the investigate item is answered below. Each fix is its own commit.

**Scoring.** `S.score` banks BOTH kills and round-end survivors, so the end screen's "survivors" was never derivable from it and was showing the current-frame headcount — i.e. the last round only. New `S.surv[]` accumulates in the same pass as the survivor points, with `survOfAlly()` mirroring `wreckScoreOfAlly` (the end screen reads by ALLIANCE, and there are two call sites, not one). Rides the host snapshot. Separately, an alliance's scoreboard color was the FIRST member's color, so a 2v2 side looked like one of its two squads — `allianceColor()` blends every member now.

**Team colors are drawn fresh each match.** `COLORS` is no longer the palette; it is the live seat→color map, permuted per match from a fixed `PALETTE`. Every read in the file is `COLORS[team]`, so one array re-skins the match with name and color still welded together. `SIT_COL` must be rebuilt with it (situational bolts are derived from team hue) and the permutation rides `mpSnap` — both sides of an online match must paint the same seats. **Naming trap:** the blend helper is `blendTeamHex`, NOT `mixHex` — a `mixHex(a,b,t)` already exists further down and a later function declaration wins, which silently turned every alliance color into `rgb(NaN,NaN,NaN)` on the first attempt.

**Spawn fairness (Ian picked Option B).** Team 0 always drew corner 3. The slot tables are hand-picked for spread, so shuffling them would break the draw; instead `_spawnRot` rotates the whole draw by a random 0-5 steps once per match — a rigid 60° turn that preserves every distance, adjacency and opposite-edge pairing. Over 60 matches team 0 lands in all six corners near-evenly, 1v1 separation is 16 hexes every time, 2v2 still puts allies 8 apart and enemies 16. Option A ("everyone views from the bottom") was declined as a per-seat camera rotation — a rendering project, not a quick fix, on a board with a documented transform-leak history.

**Regroup is a freeze now.** `playerMoveFrozen()` covers the regroup phase as well as the 3-2-1. This REVERSES the old comment at that function, which said regroup deliberately accepted routes and warps; that made it free repositioning with the shooting switched off. Rules/HUD/tutorial copy swept to match. **The queue half is NOT built** — Ian chose "freeze now, queue as its own task"; today the freeze simply refuses the order.

**Laser pointed at the ground on start** because `cullLobbyDummies` cleared `watch`/`seen` but not `focus`. The practice range auto-targets your squad onto the nearest dummy; culling the dummies left focus on bare board a step off their own feet, while every AI team — which never had a practice range — kept the board-centre default it spawned with. Auto-aimed troopers now re-focus on centre at battle start; a deliberate lobby aim is left alone, and facing eases round through the countdown rather than snapping.

**A new order takes over a drift.** `moveCooldown` carries two different things through one field: the warp RECHARGE (a real cost) and a march STEP timer (just mid-stride). `performWarp` refused on either. Only the warp sets `moveType='warp'`, so a user order now clears any non-warp walk and lands at once; a genuine recharge is still refused. AI moves untouched.

**Two-thick barrier pushes.** Any wall backed by a second wall — or by the loose flag — was immovable, which is how a trooper ends up wedged. The far wall moves out first, then the near one takes its place down the ordinary single-push path, so crush/flag/pickup handling stays in one place. Three thick refuses with a message, as does a body behind a two-stack or anchored hard cover in the second slot.

**RED ROVER AI WAS THROWING AWAY HALF ITS ORDERS (P1).** An end zone is a centre hex plus its whole ring of six, and `rrRespawnUnit` reforms every defender inside it. The planner correctly wanted the picket line two hexes in FRONT — then truncated the winning route to its FIRST STEP, and from anywhere inside a radius-1 zone that first step is usually still inside the zone. `setMoveOrder` refused it as a route finishing in the trooper's own end zone and returned `false` into a call whose result nobody checks, so the defender re-planned the same illegal step every command tick. Candidates `setMoveOrder` would refuse are no longer scored at all, and the truncation walks forward to the first legal standing hex. **A/B over 60s of 6-team Red Rover, all AI: refused AI move orders 202/403 → 0/277; worst defender exit 12,275ms → 3,323ms.**

**The "?" helper taught a model the game does not have.** "AIM — tap beyond green" implied tapping green moves you (movement has been drag-only since 209); "red = enemy fire" was never true — a fire lane is drawn in the SHOOTER'S OWN team color, and red on this board is your own sight laser; and in teleport mode green reach is deliberately not drawn at all except for forced marchers. Ian picked "describe what's really on screen". The fire-lane swatch is a deliberate three-color gradient so it says "whatever color that team is" rather than naming one. Coach step 2 and the onboarding "read the field" panel carried the same claim and were fixed with it.

**Magenta ring = UNAWARE, not FLANK.** `info.ambush` ("the target has not spotted this shooter") was already computed — it is what makes sneaking pay in the odds — but had never been drawn, so the one thing a player can act on was invisible while a flank, which pays off in armour geometry rather than in any decision, wore the loudest badge on the board. Ring keeps its look, changes its meaning. The `FLANK` impact word is dropped (magenta shouldn't spend itself on two ideas a frame apart); the magenta impact flash stays, being feedback rather than a label. **Ian's "hold fire while sneaking" is NOT built** — troopers still autofire on sight, so the ring tells you what you have, not something you can choose to preserve.

**Armour tutorial matched a retired model.** The diagram drew the free-spinning bearing — twelve plates orbiting the body to meet the last shooter — but `hingeArmor` is in `EXP_BAKED`, so what ships is plates bolted to the body's rim that never orbit. Now: a bare seat facing the incoming bolt, and after the ambush beat the two neighbouring plates hinge across to close it, releasing before the loop wraps. Three armour tips and the flanking rules bullet rewritten. **Ian's note had the two model names swapped** (it asked to replace hinged with ring-bearing; ring-bearing is the one that was retired) — built to match what ships, which is the stated intent. **There is no claymore anywhere in this codebase** — the word has zero occurrences and none of the 18 `TIP_ART` diagrams is one; nothing to verify.

**Long-press ring** buttons are elongated board hexes now (same vertex order as `hexPath`), and arriving on an option fires a single hex outline blooming outward for 200ms, restamped on every change. One-shot off the arm time, never a loop.

**Brace reads as structure, not a pip.** The gold edge bar plus a floating gold shield badge were two marks for one fact, and the badge was chrome above the board. Both replaced by a gunmetal plate with rivets bolted to the OUTER face of every wall you're tucked behind. Gunmetal, not gold — the board's golds already mean watching. The purple back-to-back arrows icon is untouched, as asked.

**The muzzle port is a RANGE, not a seat.** `u.hand` said which shoulder the barrel came out of, and a wall on that side sent the code to whatever facet on the whole rim was least blocked — which, measured, could still land one facet in on the SAME blocked side. It now tries the full swing to the other side first, then walks the magnitude down offering the open side before the blocked one, then dead centre. `u.hand` is never rewritten; only where the barrel emerges this frame moves. A/B with a rifle's natural port (rel −3) walled off: before `rel −2` (stayed blocked side), after `rel +2` (crossed). Every candidate is still `facetWallBlocked`-checked, so this cannot reinstate the 08-03 complaint.

### INVESTIGATE — do Tempo and Move Reach still do anything?

**Tempo: YES, and it is load-bearing in the shipped default.** `settings.tempo` → `tempoMs()`, which multiplies **`warpCooldownFor`** — so in Teleport mode Tempo directly scales how long every blink recharges, i.e. the whole rhythm of the match. It also drives march step time (`stepUnit`), push/crush animation duration, `rallyBudgetMs`, the TB replay pace and the AP dots. Not vestigial anywhere.

**Move Reach: MOSTLY DEAD, and asymmetric.** For an ordinary trooper in the shipped `mode:'teleport'` default it does nothing at all — `extendPath`'s cap is `999` under `teleportOn()&&!mustMarch`, `performWarp` applies no `rtMoveRange` truncation, and `refreshReach` draws no green (`teleLive`). For forced marchers it also does nothing: `rtMoveRange` clamps to `Math.min(base,2)`, so 3 and 4 both become 2. It is still live in exactly two places: **AI planning** (`aiPlanUnit`'s `pathReach(ui)` at :2470 and :2610 use the default `rtMoveRange`) and **multi-select group drags** (`groupMove`). So the picker currently reads as a player movement setting while actually only tuning enemy reach and squad-drag reach. Reported, not changed — Ian's call whether to retire the picker, re-scope its label, or wire it back to the player.

### Not built (named, not buried)

- **Item 9, order queue.** Ian chose freeze-now. Queued orders firing at regroup end need a `pendingOrders` structure, an apply hook at the regroup→combat transition, and joiner orders still routing through the host — a mechanism, not a gate flip.
- **Item 10, SPIN.** Ian's answer turned this into a feature spec, not a fix: a fast (~0.5-1s) player-called melee spin that shreds everything in the one-hex perimeter INCLUDING teammates, deflects incoming rounds while it runs, is timed rather than held, wants a FEEL DIAL for its duration, and is "determined based on the handiness" (so it ties into the item-11 bezel range). None of that exists — today SPIN only spins up the armour ring. Left unbuilt deliberately rather than half-shipped.
- **Item 12, hold fire.** The indicator shipped; the command it is meant to enable does not exist and, per the 08-05 finding that troopers autofire unconditionally, cannot be added without deciding whether fire discipline comes back at all.

Ships as build 210 + web build.

## 2026-08-08 — Ian's two-device pass on 210: spotting sync, laser vs walls, dead SPIN (211)

Ian tested 210 across an iPad and an iPhone. Confirmed working: seat colors match on both devices, lasers point forward, mid-drift orders take effect instantly ("a little glitchy and laggy, but that was from the guest"), a guest is correctly refused movement during regroup, portrait drops DOCK LEFT, hex long-press buttons, the ? card. **Still untested by him: 2v2, CTF, Red Rover** — the three that cover the regroup freeze against round resets and the Red Rover AI fix.

**SPOTTING NEVER CROSSED THE WIRE — the unaware ring was lying on every guest.** Ian: "on my iPad I can see that my trooper is unaware, but on my iPhone the same trooper looks at my guy and sees he is unaware ... how can that be if both are aware of each other." `tryNotice` only runs inside `updateSim`, which is host-only, and `u.seen` was in no snapshot field — so on a guest every enemy's `seen` was `undefined` and `coverInfo`'s `ambush` came back **true unconditionally**. Every enemy wore the ring forever, and the guest's hit-chance readout was inflated with it. Now sent as `sn:[...u.seen]`, an **index array and deliberately not a bitmask** — a zomboids horde can grow past 32 units and a mask would silently drop the high bits. Hordes are skipped (`tryNotice` never touches them; they smell you). A/B against an enemy that HAS spotted you: before `host false / guest true`, after `host false / guest false`. This is almost certainly the whole of his "vanishes when spotted, except not exactly" — worth one more look on device before treating it as a separate cause.

**SPIN was a no-op button, and it took the deflect mechanic with it.** Ian: "the spin command does nothing." Correct. It set `ring.va`, and `hingeArmor` has been in `EXP_BAKED` since b156 — `updateRing`'s hinged branch assigns `r.va=0` and RETURNS before any spin physics, so the kick was erased on the very next frame. There is no bearing to spin when the plates are bolted to the body. **Third occurrence of the [[dead-code-behind-default-flag-flip]] pattern, and this one is worse than a dead button: `isSpinning` in the impact resolver is permanently false too, so the "a spinning plate deflects the round" payoff went unreachable at the same flag flip and nobody noticed.** Button removed rather than faked. The fast body-spin melee Ian described is a NEW mechanic (whole-body spin, not a bearing) and its numbers — duration, perimeter damage, the teammate rule, the deflection window — are all still open in his own words ("about half a second, maybe one second, I'm not sure", "maybe put that in the feels dial"), so it wants dials, not guesses.

**The laser was drawn through walls.** Ian: "the laser should never touch a wall ... I don't want to be braced on the wall and shooting the wall at the same time." Rounds have stopped at the first wall on their flight line for a while (`lineWallCut`, the exact call `fireAt`/`lineFireAt` make) but the drawn sight line ignored it and was painted straight through the barricade you were tucked behind. Same function, same muzzle-port origin, so the beam now ends where a round from that port would. With 210's port slide, a braced trooper's laser leaves past the corner; at the end of the port's travel with the line still blocked, the beam ends short at the wall face instead of lying about a shot it cannot take. **Rendering only — `aimAngleOf` and every vision/hit caller untouched**, deliberately: fire direction and vision direction are already allowed to differ (port 2 is muzzle-only), and "the laser shouldn't touch a wall" does not authorise moving every cone in the game.

**Same invite code, two rooms.** Ian's host device dropped to low-power and exited; rejoining with the same code landed him somewhere else. A returning host probes as a guest first (`_restoreHostFallback`) and this fallback re-hosted on ANY empty probe — including the case the failure taxonomy immediately below it already knows how to name. `misses < MP_EPOCHS` means an epoch id **answered at the broker**, i.e. a room with that code genuinely exists (a guest that promoted itself, or the old id not yet reaped) and only the pipe failed to open. Re-hosting there mints a SECOND room on a fresh epoch under the same invite code and the two sides never meet again. The fallback now only fires when EVERY epoch came back `peer-unavailable`; otherwise it says the room is still up and to retry REJOIN. **Verified as a logic test of the verdict branch (all-missed → re-host, some-answered → refuse), NOT on two devices.** The remaining race — a promoted host on an epoch the probe reached but couldn't open a pipe to — still needs a real two-device repro, same standing as [[mp-joiner-ready-button-bug]].

**Move Reach picker retired** per Ian's call on the 210 investigation. `settings.moveReach` and `rtMoveRange()` deliberately survive at their `'3'` default — `aiPlanUnit` and `groupMove` still read them, and deleting the constant would silently change how far every bot plans.

**UNAWARE label dropped**, ring kept. Ian: "I just want the purple ring ... it should be part of the design." The word moved to the field key and the rules bullet, where a legend belongs; the board keeps only the dashed magenta ring.

Ships as build 211 + web build.

## 2026-08-08 — Ian's 211 pass: seven reports + a feel batch (212)

**Cache warning for anyone testing this file in a browser: `navigate` with `force:true` did NOT bust the local HTTP cache.** Two verification runs this session silently tested a stale page and produced a confidently wrong result (colors still shuffling after the shuffle was removed). A changing query string (`?cb=n`) is what actually reloads. Confirm the loaded page contains a string from your edit before trusting any measurement.

**Ring on a teammate (2v2).** The badge tested `!isMyTeam(u.team)`, which answers "do I CONTROL this trooper" — false for your own partner's seat — so an enemy-only read was drawn over an ally. `coverInfo` does not filter allies when called directly the way `allTargetsFor` does, so nothing downstream caught it. **Third time this exact predicate swap has bitten**; see [[coop-visibility-is-alliance-based]].

**Muzzle port / peeking.** 211's laser clip omitted the peek guard the shot resolver has always paired with `lineWallCut`: if the PORT line grazes a wall but the BODY-CENTRE line to the same target is clear and that wall is adjacent, the round is NOT blocked — it leaves alongside its own cover. Without it, aiming along adjacent cover clipped the beam to lineWallCut's 8% floor and the laser collapsed into the muzzle **exactly when peeking**. Restored, and the drawn beam now has a one-hex-radius floor so a genuinely blocked bearing reads as a stub on the wall face rather than the sight line switching off. Measured on all 12 facings past a flanking wall: 10 full, 2 into-the-wall stubs at ~1 HEXR. **Lesson: when you reuse a resolver's geometry for a visual, reuse ALL of its guards — half of one is a new lie in the opposite direction.**

**Wizard one change behind.** `applySetupChange` marked the buttons BEFORE calling `newGame`, and `newGame` is where the objective coerces format/mode/players. A/B: before, switching to Zomboids left the card on `4-2v2` while state was `zomboids`, and switching back to Wreck left NO card marked while state was `1v1`; after, state and marking agree at every step.

**Seat colors revert.** Ian asked for per-match color randomisation on 08-07 and, playing it, corner AND color both moving left nothing to anchor on. `rollPalette()` is no longer called; corner rotation stays. `applyPalette`/`PALETTE`/`rollPalette` and the `pal` snapshot field are deliberately KEPT and unused — the follow-up he named is a persistent or chosen color, and that is where it lands. **Open question for him: personal persistent color, or lobby-time pick from what's free.**

**Alliance color is a SPLIT, not a blend.** Ian: "I didn't actually mean to blend the colors because I meant a two-color swatch." Blending Cyan+Violet produced a third color belonging to neither squad. `allianceSwatch()` returns a CSS background (hard-split gradient for 2+, plain hex for a solo team) used by the score-pod dot and a new chip on each end-screen row; text goes neutral for an alliance and keeps its own color for a lone team. `allianceColor()` still returns a real hex because `hexA()` and the `--rescol` winner tint need one.

**RED ROVER RUNNERS COULD NOT PASS A BARRICADE.** Two gates stacked: the AI shove required `inContact`, and it excluded `mustMarch(ui)` — and in Red Rover `mustMarch` is TRUE FOR EVERY UNIT because the mode is a footrace with no warping. A runner alone in front of an unguarded end zone had no enemy to make it "in contact" and no exemption anyway. A shove is a STEP, not a warp, which is what the exclusion was protecting against; relaxed only under `redroverOn()`, every other guard kept. **A/B, 3 trials of ~200s, 6-team all-AI on 'plenty' walls: successful wall pushes 0 → 247, end-zone crossings 41 → 48.** The zero is the proof — the gate was fully closed.

**Red Rover round length is a dial now.** Measured at shipped defaults (Slow tempo, moveMul .9, PACE 4/3 → **3600ms per marched hex**): the nearest enemy end zone is **8 hexes** from an offense corner and the farthest **16**, so a runner spends **28.8–57.6s of a fixed 100s round simply walking**, before any juke, wall or defender. That is structural, not bad play. `TUNE.rrRoundS` left at 100 rather than guessed upward — feel numbers are Ian's.

**The cone narrows as you hold your gaze.** Hold hex and heading and the cone closes toward `TUNE.coneFocusMul` (ships 0.7); move or sweep and it opens back out. Aim spread already ran off the same steadiness, so the cone on screen is now the meter for how tight your rounds are. `TUNE.coneMul` is the separate global width dial. Measured on a rifle (45° class cone): walking 36.9, just planted 45, held ~3.3s **31.5**, after sweeping the head 40. Cone width now rides a continuously-eased value, so the lane and peek memo keys carry a **5-step quantized focus bucket** — this file's standing rule against keying a cache on an eased value. 6-team FFA, 18 units: sim 0.83ms, draw 0.74ms, no render faults. **`coneFocus` deliberately does NOT reuse `aimStress`, which early-returns 0 for a moving unit** — right for its own purpose, but here it would read as "fully focused while walking". **FLAGGED, NOT CHANGED: that same early return also hands a marching shooter the TIGHT-end spread multiplier, which looks inverted.**

**New 2v2v2 duos format.** Three alliances of two; each pair takes an adjacent corner pair, pairs 120° apart, so every alliance has identical geometry (a rival pair at 8 on each flank, the far pair at 16). Composes with the corner rotation. Capped at Duo via the existing cap machinery (the generic 20-trooper cap would have allowed Trio, 18 bodies, which is not the match he described). Pro-gated with the other multi-team formats.

**SPIN — "I don't know what happened to it, it's gone now."** Removed in 211, and it had already been doing nothing since b156: it spun the armour BEARING, and `hingeArmor` graduating into `EXP_BAKED` made `updateRing`'s hinged branch zero `r.va` and return before any spin physics. Same flag flip also left `isSpinning` permanently false, so the spinning-plate DEFLECT payoff went unreachable. The fast body-spin melee he wants is a different mechanic (whole body, not a bearing) and four of its numbers are still open in his own words — it needs dials, not guesses.

### Not built

- **Formation-aware cone facing** (back-to-back cluster → cover all directions; wingman with the gun outside → both point down one line as a firing squad; wingman inside → fan out for maximum ground with minimal gap). Genuinely new AI: `coverLanes`/`fanGroupCover` currently fan by claimed approach lane, with no notion of stack geometry or which shoulder the gun is on. Deferred deliberately, not forgotten.
- **The spin melee**, per above.
- **MP color choice**, pending his pick between persistent-personal and lobby-time selection.

Ships as build 212 + web build.

## 2026-08-08 — Formation cones + the spin, both built (213)

Ian: "So did you build the narrowing gaze, the formation-aware cones, and the spin? Because I want it." Gaze shipped in 212; the other two were deferred and are now built. **He asked for the spin twice — that is the decision, and the open numbers become dials rather than a reason to keep deferring.**

**FORMATION-AWARE RESTING SCAN.** Three behaviours, decided from the shape of the knot a trooper stands in and which way its barrel bends:
- **Bunched (3+ touching)** → each scanner takes the lane FURTHEST from everything already covered, so a knot watches every approach instead of stacking cones.
- **Pair, guns OUTSIDE** → neither barrel crosses the other, so both double up on ONE lane: a firing line.
- **Pair, gun INSIDE** → the partner's lane is refused and the one immediately next to it preferred: widest combined arc, seam closed.

The load-bearing detail: **the claim set is seeded first with the lanes squadmates OUTSIDE the assignment pool are already watching.** `coverEligible` excludes anyone tracking an enemy, marching, hand-aimed, stunned or holding — but those troopers are still part of the formation, and the scanners must shape around their bearing rather than re-cover it. Seeded via `dirBetween(hex,focus)`, which is already in 0-5 sector space; deriving it from the 12-step `u.facing` is the angle-space trap documented at the old `:2438`. Clusters are walked over ALL living squadmates; only pool members get assigned. Because `coverEligible` also excludes movers, all three behaviours describe a PLANTED squad — which is the case Ian described ("when I have the team back to back").

Verified: 3 bunched → 3 distinct lanes; 3 bunched with one tracking → both scanners avoid the tracker's lane; pair with guns outside → same lane (gap 0); pair with a gun inside → adjacent lanes (gap 1) across all three such handings.

**SPIN, rebuilt as a real melee move.** Not the old bearing nudge — that mechanic does not exist under hinged armour, which is why the button was removed rather than repaired. A committed whirl on the radial ring: bites everything in the one-hex perimeter **including teammates** (through `damageUnit`, so it lands on the arc facing the spinner and eats plates before a core — a spin beside a partner costs armour, not a squadmate), and for its whole duration **deflects incoming rounds**. Direction follows the gun shoulder. Fires ONCE on the wind-up, never per frame — a per-tick loop would make damage a function of frame rate.

**The deflect is the mechanic that died silently when `hingeArmor` was baked.** That branch tested the bearing's angular velocity, which the hinged model zeroes every frame; it now reads the melee spin. The reflection maths is untouched — it was always correct, it just had no way to run.

Dials for every number Ian left open, per [[feel-dials-workflow]]: `spinMs` (300-1200, ships 700 — his "half a second, maybe one second, I'm not sure"), `spinCoolS`, `spinBite`, `spinAllyBite` (0 = no friendly fire). Rides the MP snapshot; joiner input routes through the host.

Verified: 6 trials across varied positions, hands and enemy facings — every adjacent enemy AND teammate takes damage, non-adjacent units untouched; the whirl eases 0→540° over the duration off the VIRTUAL clock so the speed dial slows it; a second spin is refused during cooldown. **A measurement trap worth remembering: the first damage check read only ring-plate HP and reported "no damage" — under the live-armour model a hit can land on the inner body shard (`u.al`) instead, so a damage assertion must watch plates AND `al` AND hp.**

**NOT verified: the deflection end-to-end.** The predicate is live and the branch reads it, but I could not drive an incoming bolt to impact in the headless harness, so the bounce itself is unproven in play.

Ships as build 213 + web build.

## 2026-08-08 — Reflect color, the whole trooper spins, event feed trimmed (214)

**Reflected rounds are their own color.** A deflected round flew in the DEFLECTOR'S OWN team color, so it was indistinguishable from that trooper firing (Ian: "make the reflect bullets a different color so I can tell if I'm shooting or actually reflecting"). Now `REFLECT_COL='#5b8cff'`, on the bolt, its target tint, the impact flash and the ground fx. **Picked by checking `PALETTE`, not by eye** — the six team hues sit at roughly 180/340/45/270/160/20 degrees and ~220 is the one wide band none of them occupy. The precedent for doing it this way is the 2026-07-21 wingman pip, which was hardcoded purple as "nobody's team color" and turned out to be Violet's.

**THE BEARING SPINS, NOT JUST THE BARREL.** Ian: "I was expecting the bearings to spin, the body shards, for the spin, not just the barrel." The silhouette shards already rotated — `beingPieces` rebuilds them from the render angle — but the armour plates are drawn from their OWN absolute world angles in `ring.pa[]`, which `spinRenderOffset` never touched. So the shell sat perfectly still while the body turned underneath it, and the only thing visibly moving was the muzzle marker. `spinRing(u)` hands the renderer a rotated COPY (hp, paint and the rest ride along by spread); **the real ring is never mutated, so plate damage and the deflect still resolve against true world angles.** Verified: plate angles track the 0→518° sweep frame by frame, `ringOf(u).pa` unchanged throughout, and the clone is only built on frames a trooper is actually spinning.

**EVENT FEED: double-reporting and verbosity, both from the same line.** `loop()` pushed EVERY new `lastEvent` into the console — all 82 assignment sites, so a move, a warp, a spin, a wall shove and a recharge refusal each earned a row. And the six round/match results that call `pushEvent()` themselves were then pushed AGAIN by that line, because `pushEvent` never touches `lastEventSeen`. Removing the blanket push fixes both at once. The feed is now explicit opt-in: **kills** (pushed from `captureUnit`, the single chokepoint for a trooper going down — shots, wall crushes and objective deaths all arrive there; **horde bodies excluded** so a Zomboids wave cannot bury the console) plus round and match results. `lastEvent` still drives the status readout, which is where running commentary belongs.

**A TESTING TRAP WORTH REMEMBERING: the auto-push lives in `loop()`, not `updateSim`.** The first A/B harness drove `updateSim` by hand for thousands of frames and showed ZERO duplication and ZERO chatter on BOTH builds — i.e. it proved nothing, because it never executed the line under test. Driving `loop(performance.now()+k*16.7)` directly reproduced it immediately. (The pane also reports `document.hidden:true`, so real rAF frames never run in the headless browser at all.) Same family as the existing gotcha about sync loops being blind to `gTimeout` chains.

A/B, driving `loop()` directly:

| | before | after |
|---|---|---|
| one move order | 1 feed row | **0** |
| match-result message | **2 rows** (duplicate) | 1 |
| a kill | (via blanket push) | 1, no duplicate |

Ships as build 214 + web build.

## 2026-08-08 — Corner muzzle ports, and shard/live armour graduate (215)

**THE MUZZLE PORT AND THE "SHOOTING" PROBLEM ARE ONE DEFECT, and Ian's hunch was right about where it surfaces.** He reported: "the muzzle port should slide to a position where it isn't pressed against a wall ... I think the shooting is causing the issue, not the muzzle port itself."

`facetWallBlocked(hex,facet)` sampled a SINGLE point 1.05× out along the facet's outward angle. That is correct for an **odd** (edge-midpoint) facet, which faces exactly one neighbour. But every **even** facet sits on a 3-way vertex and physically touches TWO hexes — measured, all six of them do — and only whichever one `nearestHex` happened to resolve was ever tested. So a port could be seated on a corner with a barricade hard against its other flank and be reported clear.

The shooting half follows directly: a round leaving such a port **starts inside the adjacent wall**, and `lineFireSpec`'s peek guard (which exists so a side-port round can legitimately graze cover it stands beside — `if(!bodyWall && hexDistance(from,wall.hex)<=1) wall=null`) then nulls the cut, because the hit IS adjacent and the body-centre line IS clear. Net effect: **the round flew clean through the barricade the trooper was braced on.** Nothing was wrong with the peek guard or with the port slide added in 210 — the corner test upstream was feeding both of them a lie.

Corner facets now sample a few degrees either side of the vertex; a corner is clear only when neither hex is a wall.

A/B over **192 port placements** (8 wall layouts × both hands × 12 facings):

| | before | after |
|---|---|---|
| ports seated against a wall | 10 | **0** |
| shots waved through own cover | 4 | **0** |

**Generalisable lesson:** a single sample along a hex facet's outward normal only answers the question for EDGE facets. Corner facets are 3-way vertices and need both flanks tested. Anything else in this file that probes "what is out that way" from a rim facet has the same blind spot by construction.

**shardArmor + liveArmor GRADUATED** (Ian: "live armoring and shard combat is permanent now, so we should remove that from the experiments"). They were the last two flags the entire combat model depends on — core-kill resolution, the 12-plate ring, the deflect, the melee spin, the crush arc and every exposure read are written against them being ON, so a device with either switched off was playing a game nobody tests. Both added to `EXP_BAKED` and their rows pulled from the panel, which is now down to `shapeSheet / perfHud / lineFire`. The `liveArmorOn()`/`EXP.shardArmor` readers stay — a baked flag is still read, just never false. Verified by forcing `shardArmor:false, liveArmor:false` into a device's saved `hsl_exp` and confirming both come back true on load.

Ships as build 215 + web build.

## 2026-08-08 — Barrels point down the firing line (216)

Ian: "make sure the ports, the barrels are always pointing the direction that the trooper is facing, instead of pointing directly out from the center."

Every muzzle stub was drawn along `rimAngle(portFacet)` — the outward RADIAL of whichever rim facet the port occupies — so a side-mounted port splayed its barrel sideways out of the hex. That was never where the round goes: `lineFireSpec` aims from the muzzle POINT at the target, and the body eases its heading so the class bend lands on that line. The stub now uses `aimAngleOf`'s own formula (facing + handed class bend), so the barrel, the red laser and the projectile finally describe ONE direction. **Port POSITION is unchanged** — still `subRimPt` on its own facet, still slid clear of walls by the corner fix in 215 — only its orientation moves.

Measured with every class facing 90°, stub vs true firing line: rifle was **90° off**, sniper 30°, shotgun 30°, **shield 120°**, burst 60°. All five now match exactly (0° error). For an unbent barrel the stub equals the facing, which is literally what he asked for; for a bent one it is the line the round really travels.

Note the two `fire` sources that legitimately differ and must not be conflated: `bodyFire(type)` reads the device-edited `BODYPAT`/`BODY_ART` override and decides WHERE the port sits on the rim; `beingShape(type).fire` is the shipped class bend and decides WHERE IT SHOOTS (it is what `aimAngleOf` uses). The stub takes the second, so it agrees with the laser and the projectile even when Ian has moved a port on the shape sheet.

Ships as build 216 + web build.

## 2026-08-08 — The muzzle port slides by the WALL'S BEARING (217) — spec extracted by /grillme

**Four builds fixed real things and none was what Ian meant.** 210 (port hops off a blocked facet), 211 (laser clips at the first wall), 215 (corner facets test both flanking hexes), 216 (barrel points down the firing line). He finally said: *"just like the laser, I don't think you understand what I want from the wall and peeking interaction, so grill me."*

**The input was modelled wrong the whole time.** Every attempt keyed on *"is this facet against a wall"*. The real driver is **where the wall sits relative to where the trooper is looking**, and the port is a slider on that angle. `bodyFire`'s bezel number is a **TRAVEL BUDGET**, not a seat.

The curve — wall on the same side as the port, bearing measured off the nose:

| wall bearing from facing | port | Ian's words |
|---|---|---|
| **90° — beside you** | stays at full bezel | *"in a perfect world that would just stay there"* |
| **60° — front wing** | one step off centre | — |
| **30° — off your nose** | dead centre | *"if it wasn't, it would shoot straight into the wall, and that's frustrating. That's the part I'm trying to alleviate"* |
| **0° — dead ahead** | full bezel, thrown to the FAR side | *"when I'm square 90 degrees into the wall, it should be on negative three ... if it were at the zero port, it would just shoot straight into the wall. And that's not the point. My point is to be able to shoot"* |

Scaled by the class bezel: a rifle (3) rides the whole curve and can take a wall all the way to its nose; a bezel-1 class spends its one step by 60° and **fires from its limit** — it never holds fire, and that is a real class difference rather than a bug. A wall on the far side moves nothing. FLIP stays the manual override (port a full hex clear). Port POSITION only — the barrel keeps pointing down the firing line per 216.

Verified across all five classes, wall swept 90/60/30/0 on each side: rifle b3 → 3,1,0,−3 · sniper b1 → 1,0,0,−1 · shotgun b1 → 1,0,0,−1 · shield b4 → 4,1,0,−4 · burst b2 → 2,1,0,−2 · far side unchanged for every class. 6-team AI regression 50s: no errors, sim 0.91ms, draw 0.79ms, 0 render faults, every living trooper still resolves a muzzle point.

**The blocked-facet hop and the corner test it depended on are GONE** — they were built on the wrong model. `facetWallBlocked` survives for its other callers.

### Process note, worth more than the fix

Three of these shipped against my own inference of one word ("slide"). **When a report on the same area comes back a third time, stop shipping and extract the spec.** Repeated near-misses are evidence the INPUT is wrong, not the output. What broke the deadlock was offering two fully-specified rival models and asking which — his answer ("both, selected by position") was information I would never have derived, and the correction that unlocked it (*"the table is wrong ... it should be on negative three"*) came only because I put a concrete numeric table in front of him instead of a question.

Ships as build 217 + web build.

## 2026-08-09 — Xcode/archive product naming

- Established `Hex Squad Tactics` as the generated Xcode target, scheme, executable, and archive product name, matching the App Store/brand source of truth. `CFBundleDisplayName` remains the shorter `Hex Squad`, and the bundle identifier remains `com.ianrichardson.hexsquadlanes`. The tracked post-sync configurator makes the rename repeatable even though `app/ios/` is generated and ignored. Verified from a clean Capacitor regeneration and a successful unsigned Release archive with stable Xcode 26.6; no TestFlight upload or App Store submission was performed.

## 2026-08-09 — Raid flags stay loose until returned

- Raid death penalty is now 25 seconds in real-time modes. The lit neon base hex remains as the no-reentry/base landmark, but the base no longer draws its own decorative flag. The movable objective is drawn as a real pole-and-pennant flag at its current post, dropped hex, or above the carrier.
- Carrier death now drops the flag on the death hex instead of auto-returning it. The owning team/alliance must touch a dropped friendly flag to send it back to its original post; enemies can pick it up from that same loose position. The dropped state is included in turn snapshots and multiplayer snapshots.

## 2026-08-09 — Targeting delay dial + carried Raid flag anchoring

- Added a live FEEL DIAL named `Targeting delay x`. It scales real-time notice time and the reaction beat after first spotting, without changing cone width or accuracy. Lower values make a trooper who is already looking at an enemy acquire and fire faster.
- Raid flags carried by marching couriers now draw from the carrier's rendered/interpolated position, not the logical destination hex. This keeps the pole-and-pennant riding with the trooper during march steps.

## 2026-08-09 — Cascadian Lanes Raid/drop/regroup parity

- Ported the targeting delay dial and carried Raid flag rendering to `lanes.html`, the Cascadian Lanes GitHub Pages build, instead of only the App Store trio.
- Raid dropped flags now behave like CTF for non-owning teams: any enemy side can touch the loose flag and carry it from that spot. Only the flag's own alliance returns it by touch.
- The Cascadian Lanes page now also uses Raid's current 25-second respawn penalty and flag wording in the score/result UI.
- The regroup notice is now centered and outlined/glowing magenta across phone, iPad, and Catalyst instead of being treated like a small top toast.

Ships as TestFlight build 219. Also pushed the Cascadian Lanes page refresh to `cascadelanes/main`.

## 2026-08-10 — Fringe sightings, the dead bullet ramp, TB spin, lobby colors (220)

A seven-item batch from Ian. Three of them turned out to be **dead wiring, not feel** — the same
"mechanic stranded behind a default-flag flip" pattern for the fourth, fifth and sixth time.

**The bullet ramp had been unreachable for weeks.** Ian: *"the bullets need to go faster. I want them
to ramp up like they used to."* `shotFrac` opened with `if(s.freeAngle!=null||...)return age/tm` —
one constant speed for any line-fire ray. `lineFire` has been the real-time default since it
graduated and every ray `lineFireAt` pushes carries `freeAngle`, so in ordinary play **nothing** rode
the jolt-then-float curve and `joltMs`/`floatMs`/`joltHexes` moved nothing you could see. A free ray
measures its length in pixels, so the curve now takes its distance from `freeDist/(HEXR*1.5)`.
Measured at his dials over 7 hexes: at half the flight time a round has covered **25%** of the
distance, then accelerates — it was dead linear before. The three flight dials were baked and pulled
from the panel while the curve they drive was unreachable, so they are **un-graduated** and live
again; that is where "faster" gets set, not from a guessed number.

**"There is no spinning"** is literally true in turn-based: `ringActionsFor` bails on `tbOn()`, so the
radial ring — the only thing that could ever call `orderSpin` — does not exist there. SPIN is now a
planned TB action modelled on suppress down to the last hop (validate → exclusion → log → wire
sanitise → replay → dock button): costs 1 action, plants the feet, and fires the instant the round
starts playing, so the perimeter bite lands before anyone marches and the deflect window covers the
opening of the resolve. Verified end to end: the plan serialises, `spinMs` peaks at exactly
`TUNE.spinMs`, and the bite lands on all six victim facings — on `u.al`, not the plates, which is why
a plates-only assertion would have reported it broken.

**The map popped during regroup.** Nothing wrong with the framing maths: `viewCamera` re-fits the
squad every frame from live positions, and regroup is precisely when the cascade is scrambling
everyone inward and the arena is shrinking. The frame now freezes at the last combat framing and
thaws on FIGHT, position re-clamped each frame so a shrinking arena can never leave it over void.
Camera travel during a regroup halved (108px → 52px), zoom dead flat.

**Fringe sightings are a glimpse, not an identification.** Ian: *"if you don't see their whole body in
your cone, then you shouldn't see their whole body ... if you were to just see that shard, it should
be a little harder to recognize."* Fog was binary — one lit sample drew the enemy at full strength in
full team color with an HP bar. `spotClarity` grades it: seven samples, cone-gated, taken from the
best-placed member of your **alliance** (shared spotting), HARD/SOFT memo split so an easing facing
cannot thrash it. Below full exposure the trooper fades and washes toward slate; below half it loses
its HP bar. Measured in a live 6-team match: **20 of 43 sightings are now partial** rather than
binary, samples running 0.14–0.71. Costs nothing measurable — draw was 1.44ms with it on, 1.66ms off.

**Watered-down carrier blink + a visible teleport.** `mustMarch` is now a wrapper over
`objMarchLock`, so all twelve read sites are untouched and one dial sits behind them: a flag carrier,
raid courier or Red Rover runner may buy a **2-hex** hop at **3x** the normal recharge. Verified: a
2-hex blink lands (1620ms recharge vs a plain trooper's 432ms for the same distance), a 4-hex blink
is refused with a message rather than silently truncated. Turn-based keeps the absolute lock. The
glide itself was capped at 75% of the *recharge*, and a short hop's recharge is near zero by design —
so the warps you take most often animated for ~150ms and read as an instant cut. Cooldown is a floor
now, scaled by `warpGlideMul`: 233ms → 467ms at one hex.

**Lobby colors: pick from what's free.** The picker draws only from palette entries no *playing*
seat is wearing, and takes them by SWAP with an idle seat — `applyPalette` demands a clean
permutation and a swap preserves that by construction. Host-authoritative like every other order;
guests send `{action:'color'}` and the host revalidates, so a tampered client can neither corrupt the
permutation nor repaint an opponent. In a 6-player match nothing is free and the button says so.

**One fan per alliance, not per team.** `coverLanes` ran once per TEAM and only ever looked at
`u.team===team`, so in co-op zomboids, 2v2 or 2v2v2 your squad and your partner's fanned in ignorance
of each other and were free to claim the same lane — Ian: *"I want them to be scanning, but not
scanning individually. I want the entire group, if they're together."* That is the third time
exact-team has been used where alliance was meant.

**NOT built, deliberately:** the turn-based plan→fight rhythm and the "can't spam a bunch of moves"
economy. TB already has a running shot clock and a 3-action team pool, so the felt problem is real
but I could not reproduce what he is hitting, and guessing at a TB economy is exactly what ate five
builds on the muzzle port. Asked instead.

**Note:** `BUILD_ID` was stuck at 217 while 218 and 219 shipped — the multiplayer build-mismatch
warning was silently disarmed for both, which is worse than not having it. Fixed here.

Ships as build 220 + web build.

## 2026-08-10 — Shoot where the laser points; paintball extras; carrier warp reverted (221)

**The carrier blink is gone.** Ian: *"revert the raid warp ... we're going to go back to the marching; I like the marching better. It's more honest."* `objMarchLock`, the two dials and the cap block are all removed — `mustMarch` is one function again exactly as it was. In its place, **march pace up 20%** (`moveMul` 0.9*PACE → 0.75*PACE, i.e. exactly tempo). That key is graduated with no slider, so the graduation flag was bumped `_grad3` → `_grad4` or the change would have reached nobody who has already played. `joltMs`/`floatMs`/`joltHexes` were un-graduated in 220 and are NOT in `TUNE_GRADUATED`, so the reset cannot clobber the bullet dials he is actively tuning.

**The round now goes where the laser goes.** This is the peek/shard-nipping problem, and it was a genuine two-line divergence. The red beam leaves the muzzle along `aimAngleOf(u)` — for a hand-held aim, the player's finger angle, raw. The *bullet* ignored that entirely: `lineFireSpec` aimed at `tp`, the target **hex's** near face (`_tc + 0.54*HEXR` back toward the shooter). So the two lines agreed only when you happened to be pointing at the middle of somebody's hex, and diverged precisely when you were doing the interesting thing — sliding the beam onto the sliver of armour showing past a corner. Ian: *"my laser's pointed to the edge of a guy, but he's still shooting into the wall because it looks like he's trying to hit the center of the hex"*, and then flatly: *"whatever the laser's pointing at ... if all you see is its body armor on the side, you could just start trimming that off."*

Under a hand aim the ray angle is now `aimAngleOf(s)` itself, so beam and bullet are provably one line. Measured with an 8° deliberate offset: the ray came out 8.29° off the target bearing and **0.29° off the laser — exactly the aim jitter**. AI and auto-aim are untouched (1.44° off bearing, as before), because a bot never sets `focusSource==='user'`. Shotgun pellet fan had to become an angular offset rather than a lateral one, since there is no longer a target point to fan around.

**Paintball rhythm.** Ian wanted a rifle cadence he could play — *"one, two, three, four ... if you laser somebody continuously for about 0.25 seconds ... another round would fire ... then you could start ramping up the speed of extras — bop, bop, bop, bop."* Hold the beam on one body and the trooper fires **extra** rounds that never touch its reload, so they interleave with its own cadence into an uneven rhythm rather than a metronome. Each successive extra shortens the gap. Measured on a held beam: 286 → 234 → 182 → 156 → 130 → 104ms. Sweeping onto somebody new restarts the run.

Deliberately **player-only** (`isMyTeam` + `focusSource==='user'`, real time only). Bots autofire on sight and never hand-aim, so letting them earn extras would just be a global fire-rate rise. This is the first mechanic in the game that pays off something the player physically does with their thumb — worth noting given the standing finding that fire *discipline* mechanics are dead on arrival here because troopers have no trigger.

**Burst reads as a run.** The gap between rounds in a volley was a hardcoded 110ms; four bolts leaving alternating barrels landed as two double-taps inside ~330ms — Ian: *"I'm getting bursts of two — like two and two."* It is `TUNE.burstGapMs` now (130 default). NOTE the other half of that report may be the count: `bodyBolts()` lets the shape sheet's ×N pill override `WEAP.pellets` per class, so a burst set to 2 there fires two whatever the gap says.

**Fringe sightings show only the piece.** 220 faded the whole body, which dissolved the shard art along with the color. Ian: *"we should only show that piece, with it grayed out like a wall but still having the same texture."* Now the body is **clipped** to a union of discs around exactly the sample rays that got through, and the color is drained toward the barricades' own slate instead of toward transparent — every plate line stays crisp, you just cannot tell whose it is. Alpha only takes the edge off now.

**Regroup camera, second pass.** The first fix held the target but still ran it through `_clampCam` every frame — and the cascade *shrinks the arena*, so the clamp kept shoving the held frame inward. 52px of residual travel, which is exactly what he was still seeing. Now fully frozen: the board only shrinks inward, so holding the old frame can only ever show a little more void at the rim.

**Nobody stares at their own feet.** A focus equal to the trooper's own hex draws a zero-length laser — Ian: *"I oftentimes am switching groups or members, and they are looking at the floor."* `coverLanes` cannot fix it, because it deliberately skips any trooper carrying a live order, a hold or a hand-set aim — which is exactly what you leave a trooper in when you command it and switch selection. `gazeFloor` is a floor, not a second fan: runs for everyone every tick, does nothing unless the gaze is degenerate. Verified against three troopers forced into the state while carrying `userOrder` + `aimHoldMs`; all three re-pointed within 10 frames.

**2v2v2 reshuffles every match** (solo only — multiplayer seats are host-assigned and colors are now a deliberate lobby pick). Both the palette and which of the six seats you command are redrawn: 8 consecutive matches gave 8 distinct palettes and 5 distinct human seats.

**The horde comes from somewhere.** Every zomboid spawn picked a uniformly random open hex on the whole outer ring, so a wave arrived evenly sprinkled around the entire perimeter — no front to hold, nowhere sensible to point a squad. A wave now claims one arc (`TUNE.zHordeArc`, 0.28) and feeds along it in order with an occasional skipped slot. Measured: the horde occupies 35% of the perimeter instead of all of it.

Regression: 6-team 2v2v2, ~47s of sim — no errors, no render faults, draw 0.76ms, sim 0.47ms. Canvas transform returns to identity every frame with no compounding across 30 frames, which is the property that matters for the new conditional clip save/restore.

Ships as build 221 + web build.

## 2026-08-10 — Turn-based loses its action pool; corner-checking tried and rejected (222)

**The three-action pool is gone.** Ian: *"I want the three-action pool to become just a 'you can plan' scenario — whatever you can plan in 15 or 20 seconds, the amount of time is fine."* `tbBudget()` returns `Infinity`, which was already the designed escape hatch — `tbTeamActionCap` short-circuits on it and the guide text already printed the infinity glyph, so no downstream code needed a second path. The shot clock is now the only limit on how much of your squad you can move in a round.

What replaces the pool as the brake: **one move per trooper per round.** Ian: *"you can't do multiple moves with one trooper. You can, but you can't move twice."* A trooper may still move AND shoot, or shoot twice, inside its 2 AP — moving is the single action it may not repeat. Enforced in three places, because all three can originate a plan: `tbSimPlan` (your own orders), `tbSimAIPlan` (a bot would otherwise use `step<2` to march twice and cross the board while you cannot), and `tbSanitizePlan` (the wire, where a tampered client is the threat). Verified: 5 of 6 troopers planned a move in one round where the old pool capped the whole squad at 3, every second move was refused, and the AI planner's max moves per trooper is 1.

HUD and copy no longer advertise a pool — the round header reads `Round N · PLANNING` and the strings promising "3 actions each" are gone.

### Corner-checking: built, measured, removed

Ian also asked for troopers that *"go through the checks and check corners and all that, like they're Navy SEALs or SWAT."* The obvious lever is lane scoring: `sectorCandidates` ranks the six lanes by depth plus enemy bearing, which prefers the **longest open corridor** — precisely the angle you would already see anyone coming down. Adding a term for unseen ground should have pulled eyes onto blind angles instead.

**The premise turned out to be false, and the measurement is worth keeping.** Within 4 hexes of a trooper, only **4 of 29 walkable hexes were unseen** — its own radius-2 bubble plus its cone plus its squadmates' cones already cover its entire neighbourhood. There are no unwatched near angles to point at, so the first version scored a mean of 0.04 against a depth term running 1–6: arithmetically incapable of changing any decision. Widening the band to 2–7 hexes gave it real magnitude (mean 0.47, max 1.97) but still no demonstrable behaviour change — because unseen ground at 5+ hexes is *what the depth term already selects for*. The two are nearly the same signal.

A second trap worth recording: this is a chaotic sim, so an A/B that runs the same setup with and without the term diverges completely within seconds, and any per-trooper metric then compares two different boards. The "on" run measured **worse** than "off", which is noise, not a result. A real evaluation needs a frozen board with scripted positions.

The term was **removed rather than shipped at a default of zero** — a dial for something that provably does nothing is the exact mistake found earlier the same day, where `joltMs` had been harvested and baked as "his feel" for a curve that could not run. The finding is left as a comment above `sectorCandidates` so the next attempt starts from it.

**Standing conclusion:** the SWAT feel is probably not a facing problem. Lane choice is already close to optimal for what a squad can see. It is more likely about MOVEMENT — bounding, holding at a corner before stepping past it, one trooper covering while another advances — which is a different subsystem and its own task.

Regression: 6-team 2v2v2 at full unit count — no errors, no render faults, draw 2.26ms, sim 2.60ms.

Ships as build 222 + web build.

## 2026-08-10 — Camera frozen at the right layer; horde packs; the fan made visible (223)

**The regroup camera was frozen at the wrong layer, twice.** Ian, third report: *"it should look as if it's not being touched ... as if it were pixel-perfect frozen, like it's unaffected."* Both previous passes froze the camera TARGET (`viewCamera`). But `stepCamera` EASES the on-screen camera toward that target at 0.16/frame, and during combat the target moves every frame — so `_camNow` is permanently a little behind it. The instant regroup began the target stopped, but the screen camera was still ~20 frames of catch-up away, and it kept gliding. That residual glide is exactly what he kept seeing.

`stepCamera` now returns `_camNow` untouched during regroup: no target read, no easing, and no dependence on `cameraFrame()` either — the regroup notice appearing can change the measured chrome, which would otherwise shift `sx/sy` underneath him. Nothing is computed, so nothing can move. Measured over 240 frames while actively scrambling the squad: **zero drift on all five values (z, x, y, sx, sy)**, identical to the combat frame at the moment of freeze, and it thaws on FIGHT.

*Lesson worth keeping: when something still moves after you froze it, check whether you froze the value or the thing that renders the value.*

**Zomboid waves arrive as several packs.** Ian: *"zomboids can have multiple spawn points, but I want them to be concentrated ... so there are chasing hordes that move around at different rates."* Build 222 gave a wave one arc, which read as a single wall. Now `TUNE.zPacks` (2) concentrations are spaced evenly around the ring and jittered — measured at 0.33–0.46 of the ring apart, i.e. genuinely opposite sides rather than two blobs side by side — each feeding its own arc in order, plus a `zStraggler` share (15%) that ignores the packs entirely so holding one front is never completely safe.

Each pack carries its own pace multiplier on top of its variant's speed. The first cut rolled each pack's rate independently and kept drawing them close together — **measured 0.88 vs 0.96, a 9% difference nobody could feel**, which defeats the entire point. Rates are now spread evenly across `zRateMin`..`zRateMax` and then shuffled, so one front is always visibly quicker and which one is a surprise: measured gap 0.72–0.84 every wave, i.e. one horde closing roughly twice as fast as the other.

**The auto-fan is visible now.** Ian: *"I don't understand what the auto fan is doing because I don't see it."* The old cue was a single 0.4-alpha tick 0.2 hex-radii long — technically present, invisible in play, and it only ever told you a direction, never how wide that trooper's watch was or whether the squad had a hole. Each unselected friendly trooper now draws a thin outline arc spanning its actual cone, with a one-shot brightness pop when its lane is reassigned (never a loop — the board's no-strobing rule). Outline only, no fill, no glow.

Worth recording: **the fan was already working correctly.** Measured with six troopers deselected — watch bearings came out 270/150/330/90/210/30, six distinct lanes exactly 60° apart, full coverage. The complaint was purely a legibility failure, which is why the fix is a render change and not a behaviour change.

**Spelling.** Every user-facing "colour" is now "color" (59 occurrences in the app, plus this log). Ian: *"you spelled color with a U, and I hate that."*

Regression: 6-team 2v2v2 — no errors, no render faults, draw 0.81ms, sim 0.43ms.

Ships as build 223 + web build.

## 2026-08-10 — Armor toughened, bounding always on (224)

**Armor was too thin for the fire rate.** Ian: *"everyone's just dying so quickly ... the armor plates should be pretty tough, especially now that we're shooting more ... right now it just feels too random."* Two changes, and the second is the one that removes the randomness.

- **Ring plates 4 → 8 HP.** Measured directly on the damage path with the bearing pinned: a bite-1 weapon now takes **8 rounds** on one facet to open a plate, up from 4.
- **Body shards now have hit points at all** (`TUNE.bodyShardHp`, 2). They were strictly binary — `u.al` is a bitmask of LOST shards, so one round on a bare facet took the shard and the very next one reached the core. With the fire rate up, that made a kill a lottery on which facet the spinning ring happened to leave open, which is precisely the randomness he described. Damage now accumulates per shard in `v.alDmg` keyed by the same bit; the bit only flips when it is spent. `armorInit` clears the ledger with the mask, or a respawn would inherit chips from a previous life.

**Punch-through is preserved deliberately, and it is where the separation lives.** A heavy round (bite ≥ 2 — the sniper's 4) still opens the shard outright by passing an amount above the requirement. So the sniper kills a fixed angle in 3 rounds while a rifle needs ~19 — sustained accurate fire from one angle beats a lucky facet, which is the distinction Ian was reaching for.

`ringPlateHp` stays in `TUNE_GRADUATED` so the `_grad5` bump overwrites the 4 already saved on his device, **and** it now has a slider — the reset fires once per flag name, so from here his value sticks.

*Measurement honesty:* the deterministic per-round trace is the solid result (8 hits to break a plate, shards at 2). A live 6v6 A/B also ran — 3 kills over 52s before, 2 after, first kill 0.6s later — but that is a 2-vs-3 sample on a chaotic sim and is noise-level. It is consistent with the change, not evidence for it. Same trap recorded for the corner-checking attempt in 222.

**Bounding is always on now.** Ian: *"it should always be running; that should just be a natural part of the game."* At most `TUNE.boundFrac` (0.5) of any local knot may be in motion at once; the rest hold their ground and their lane while it crosses. This is the mechanic behind the SEALs question, and it is the one thing that converts good facing into an actual advantage — a stationary trooper acquires at `SPOT_BASE_MS` and reloads at full speed, while a moving one carries a 2× reload and a narrower cone, so a squad that walks as one body forfeits that on every trooper simultaneously.

It cannot deadlock: the gate counts troopers ALREADY moving, and a mover finishes its step and frees the slot. Nobody is refused permanently, only asked to wait a beat — which matters because a hard refusal here would be invisible (the `setMoveOrder` lesson). Objective carriers and runners are exempt; their whole job is crossing ground and a bounding slot would stall them forever.

Measured: the rule caps the PEAK rather than the average, which is what a bounding rule should do — it only bites during an advance. Share of a knot in motion, max 0.80 → 0.60; average 0.376 → 0.346.

Ships as build 224 + web build.

## 2026-08-10 — Standoff bands, and an audit of told-vs-felt (225)

**The zombie charge had a cause in the scoring.** Ian: *"I don't like how everyone's just trying to charge like zombies."* Both destination branches scored by PURE closing — `-distance*10` while advancing, `-distance*1.5` once in contact — so nothing in the AI ever expressed *this is far enough*. The only brake was the `EFF` gate, which is brutally short: a rifle carries range 12 and stopped closing at 3.

Each class now has a preferred band as a fraction of its own range (`STANDOFF_FRAC`, so it tracks any range retune): sniper .8, rifle/burst .55, SMG .3, shield .22 → bands of 10 / 7 / 3 / 2. The raw distance term is replaced by `standoffPull`, which is **asymmetric on purpose** — closing to the band pulls at full weight, sitting inside it pushes back out at 45% of that. Symmetric weights make a trooper oscillate across its own preferred range forever, and a weak outward term breaks the charge without letting a squad retreat itself out of the fight.

Measured in steady state (last third of a match, so the approach doesn't drown the signal), and **the old behaviour was backwards**:

| class | band | before | after |
|---|---|---|---|
| shield | 2 | 8.2 | **2.6** |
| SMG | 3 | 5.8 | **4.1** |
| rifle | 7 | 8.0 | **6.4** |
| sniper | 10 | 14.5 | **6.9** |

The shield — the brawler — used to sit *further from the enemy than the SMG*. Range is now a class identity you can read off the board instead of a number in a tooltip. Sniper lands short of its band because lane/cover/wall-hug terms pull it in; `TUNE.standoffMul` scales the whole set.

### Audit: where the game was telling instead of showing

**1. The sniper's weight cue was dead code.** Bolt thickness scaled off `s.dmg` — and `lineFireAt` pushes `dmg:0` on every round it creates, so `(s.dmg||1)` collapsed to 1 for *literally every bolt in the game*. The damage-size gradient the comment described has been dead since line fire became the default path. It now reads `WEAP.bite`, the only number the shipped armour model actually spends: sniper draws at 2.18 against a rifle's 0.92, a **2.4× wider round**. Same class of bug as the bullet ramp — a cue stranded when a new resolution path bypassed the old one, now the fifth instance.

**2. Toughening the armour had made wear invisible.** Plate fill renders at `alpha = .3 + .7*(hp/mx)`; with `mx` going 4 → 8 in build 224, one chip moved the fill by 0.09. So exactly when armour started mattering you could no longer watch it fail. The ramp is now `.12 + .88*wear²` — a half-dead plate reads as clearly hollow, a nearly-broken one as a ghost, at any plate HP he dials.

**3. Absorbed hits left no mark at all.** With 8 HP plates most rounds land as chips rather than breaks, and a chip produced no plate-level feedback — armour soaking fire looked identical to armour ignoring it. `ringDamage` now stamps `r.chip[k]`, and the renderer flares that plate white for 260ms. One-shot off the strike, never a loop.

**Not built, and worth naming:** the event log still narrates plate HP in text (`3/8 left on that plate`), which is the purest told-not-felt surface left. Now that wear and chips are visible, that line is probably redundant rather than useful — but removing it is a separate call.

Regression: 6-team 2v2v2 at 28 units alive — no errors, no render faults, draw 1.55ms, sim 3.37ms, canvas transform stable.

Ships as build 225 + web build.

## 2026-08-10 — Advance crosses to cover; the sniper bolt is a bump, not a class change (226)

**The design principle, recorded because it decides future work.** Ian: *"we should just have the AI move exactly like we want it, and when they start getting too good to defeat, then we know we've got it right."* That only holds if difficulty comes from HANDICAPS rather than from making the AI decide worse — and it does. `AI_SKILL` moves exactly four levers: `cmd` (how often a team may re-task), `burst` (orders per window), `react` (reaction delay) and `spot` (time to notice). None of them touch decision quality; Recruit is a slower opponent, not a stupider one. So the AI can be built toward best play indefinitely and difficulty still scales.

**Advancing troopers now cross to cover.** This is the last piece of the fire-and-movement picture that bounding (224) and the standoff bands (225) started: an advancing bot previously sought no cover at all beyond an unbounded `cover*3`, so it walked open ground to its band and arrived unbraced.

The existing comment warned against exactly this — *"any wall bonus here traps squads at mid-board cover local-maxima"* — and that warning was real. **It is now structurally answered rather than re-tuned.** The band pull is 10 PER HEX, so capping the whole cover-seeking group at 9 means it can never beat moving one hex toward the band; it can only choose between hexes that are equally good on distance. That is a guarantee from the arithmetic, not a tuning hope, which is why the cap is a constant rather than another dial to get wrong. The cap also bounds the previously-unbounded `cover*3`, which was the actual source of the old local maxima.

Tested against the exact failure the comment described. With the brace pull on, squads closed from 15.8 to **5.8** hexes and first contact came at **22.9s**; with it off, 6.4 hexes and 32.0s. It converges *faster*, not slower — no stall, no mid-board camp.

**The sniper bolt was overcooked.** Ian: *"sniper too heavy ... just a bump in thickness is good."* The 225 cut scaled the whole width by bite and put the sniper at 2.4× a rifle, which read as a different weapon class rather than a heavier round. A bite-1 weapon now draws at 0.84 — byte for byte what every bolt drew before any of this — and each extra point of bite adds a small increment on top (`TUNE.boltBiteBump`, 0.1), landing the sniper at **1.36×**. Nothing but heavy rounds changed.

Ships as build 226 + web build.

## 2026-08-11 — Teleport arrival no longer exposes the destination early

`performWarp` has to commit `u.hex` to its destination immediately for host-authoritative occupancy, objectives, and multiplayer snapshots, while `glidePath` still renders the body travelling there. Combat was reading the committed destination during that visible transit, so an enemy could notice and open fire at a trooper before it reached the hex.

`warpInFlight()` now removes the traveller from target selection, fresh notice, and the player-only tracking-fire path until the glide completes. It also prevents the traveller firing from its future hex. **This is not an invulnerability window:** shots already in flight still collide with the rendered body inside the tunnel. Focused browser regression `tools/test-teleport-arrival.js` proves the destination is not targetable or fireable during the dash and becomes targetable immediately after arrival.

## 2026-08-11 — Shape-sheet ports use direct modal controls

The shape sheet is now a centered, full-canvas input-shielding modal with direct black/gray shot counts, alternate/together release, 25 ms gap steps, and independent black/gray eye toggles. A temporary `PORTS` battle shortcut opens it without Experiments; ship prep must disable that shortcut before App Store submission. Browser regression covers both orientations and every persisted control independently; this is local-only, not TestFlight-validated.

Follow-up: right-click is now consumed by both the modal-first `pointerdown` guard and the `contextmenu` guard, so desktop/Catalyst aim commands cannot leak through the dimmer.

## 2026-08-12 — Builds 231–233: MP shape authority, room-fork fix, spawn push-off, scoreboard pass

**Build 231** — three multiplayer-trust changes:
- **MP locks to shipped shapes** (Ian: "shipped defaults only"). New `bodyPat()` gate: in a room, every shape reader (mask/fire/ports/bolts/hinge plates) ignores device BODYPAT edits and reads baked BODY_ART. The snapshot carries no shape data, so per-device edits had the host's sim resolving hits on geometry a guest wasn't seeing. Solo keeps live edits; the shape sheet shows an amber note when you edit while in a room.
- **SHARE button on the shape sheet** exports every `hsl_*` localStorage store (raw strings + BUILD_ID) via the native share sheet — this is the harvest pipeline for baking Ian's iPad shapes as the shipped defaults. NEXT STEP: Ian taps SHARE on the iPad, sends the JSON over, bake it verbatim into BODY_ART, reship (that also puts his shapes on the web build).
- **Host-refresh room fork fixed** (reproduced live in two tabs). Two rooms under one code came from (a) a guest waking from a stalled tab/webview and promoting to host off an 80s-old loss clock without one fresh probe — mpRejoin now pulls the clock forward after a stall so the wake tick retries first; (b) a promotion whose epoch claim collides ("id busy") now probes the contested id on a throwaway peer — a live answer means the room never died, so the promoted guest stands down and rejoins instead of rotating into a fork.

**Build 232**:
- **Spawn hard block retired** (Ian: "it should just discourage you; if you land there, it should kindly push you off"). deployLocked (raid's zone veto) is gone — zones are fully walkable/routable. An idle trooper settling in any zone is marched one gentle step toward the exit after `TUNE.spawnPushS` (new dial, default 1.2 s), repeating until out; any order overrides it. TB raid allows crossing too (no TB nudge — revisit if TB camping ever surfaces).
- **6-team scoreboard de-clump**: hairline seams between espn pods + two-letter tags (CY/RO/AM/VI/EM/CO — charAt(0) had Cyan and Coral both reading "C"). A min-width media rule restoring full names on desktop was tried and reverted: renderEspn's JS-measured span cap (707px at a 1280px window) re-ellipsised them, exactly as the old comment warned.

**Build 233**:
- **Trooper pips on the scoreboard**: each espn pod carries a second row of per-trooper dots — team colour alive, drained slate when down (the gray is the information). Dummies/horde excluded; hidden past 8 troopers.
- **Spectators see full color**: fog already lifted when your last trooper died, but spotClarity kept every enemy drained gray (zero living eyes = zero clarity). Clarity now returns full when no viewer-group eye is alive — intermission is a broadcast, not a fight. Fade returns on respawn.

Web build published to cascadeian with each build (231/232/233), md5-verified live. Web had silently sat at 226 since 2026-08-10 — builds 227–230 shipped TestFlight without the publish hop; logged in .learnings/ERRORS.md with the curl+md5 done-check rule.

## 2026-08-13 — Build 234: motion-blur tails, spawn rework

- **Dynamic bolt tails** (Ian: "start small, like motion blur, then lengthen as the launch speed increases"): the streak now scales with the round's instantaneous speed over its last 50ms, normalised against the shot's own average pace — a no-ramp shot reads exactly like the old fixed boltLen, a jolt-phase round starts at a short nub (~0.4x) and stretches to ~1.4x at cruise. boltLen stays the at-cruise dial; the arrival streak is cached so the fading after-image doesn't collapse at impact.
- **Spawn rework** (Ian: "invisible for only one or two seconds... a brief period of invincibility... three or four hexes away, vulnerable again"): respawn invisibility decoupled from visionGraceS (which stays as the wave-start spread-out grace) onto its own `spawnHideS` dial (1.5s). New invincibility: a fresh body takes zero damage until it moves `spawnSafeHexes` (dial, 3) from its landing hex OR fires a shot (autofire counts — protection is for finding cover, not trading). Quiet dashed cell ring marks a protected body and pulses when a round is absorbed; the flag rides mpSnap so guests render it. Verified with point-blank autofire A/B: protected victim pristine over 15 virtual seconds, unprotected dead.
- **Red Rover crossing** — verified, no change needed: a marching runner's path over its own zone centre is accepted (4-waypoint order lands); only ENDING inside the zone is refused, which is the intended anti-camp rule. Ian's "looks like you've already fixed that" confirmed.

## 2026-08-13 — Build 235: iPad shapes baked, CTF wipe keeps the round open

- **Ian's shapes are the shipped defaults now.** First run of the SHARE-export harvest pipeline: his iPad export (build 234) baked verbatim into BODY_ART — five silhouettes with full twin-port configs. The deliberate mask gaps (rifle rel-6, sniper rel-4/7 empty) are art; transcribe-don't-normalize. His export also carried his live TUNE dials — not baked, asked him first.
- **CTF wipe no longer robs the capture** (Ian: "why would you even kill that person?"): killing the last enemy used to award 1 and instantly reset the round, stealing the 2-point capture mid-run. Now the wreck point lands once per round (`ctf.fieldWrecked`) WITHOUT the reset — the flag stays live, dead teams' bases still score (enemyHomeHexes never filtered on alive; verified), and the capture (+2) is what ends the round. Wipe-then-capture pays 3.
- Verified end-to-end through the real kill path (captureUnit→checkWipe). Two harness traps hit and noted: an un-reloaded tab ran pre-fix code, and home-screen practice dummies (alive, team 5) inflate checkWipe's live-alliance count — kill dummies before any wipe-flow test.

## 2026-08-13 — Build 236: Ian's dial set baked for everyone

26 dials from his iPad SHARE export baked into TUNE_DEFAULTS + a one-time `_ian1` force through saved tunes (his call: "Switch everybody's"). Heavier spin (bite 3.5, ally 3.5), tighter cones (.75) with fast acquisition (targetDelayMul .3), tougher body shards (3) / softer ring plates (6), slower volleys (300ms), aim-stick 3s, launch 310ms/hex. Verified: fresh defaults AND stale-saved-tune force path both read his values. Commit unsigned (1Password agent down). Aim-lock fix: discussion posed to Ian (protect hand-set aim from hit-snap — whose clock, flinch or none, keep flank stun), awaiting his answers.

## 2026-08-13 — Build 237: hit flinch replaces aim steal, unified stuns, core-light signals

Ian's answers on the aim-lock discussion (2b / flinch-not-twitch / keep flank stun, unify durations / on-brand visuals):
- **A landed hit never steals a hand-set aim.** The snap-to-attacker reflex is auto/bot-only now. An aimed trooper flinches instead: a drunken veer (~2 involuntary swings, 700ms, quadratic decay) injected inside aimAngleOf — the ONE chokepoint the laser, the cone, and the fire line all share, so the beam visibly veers and any round fired mid-flinch sprays along the same line (one-line rule holds), then everything recovers onto exactly the held aim.
- **One stun clock**: new stunS dial (2s default, 0.5–4). Flank-surprise stun (was reload-scaled, up to 2.2s) and the wall-punt stun (was baked nzStunMs 2.67s) both read it. TB keeps its one-lost-turn translation.
- **The "glitchy twitch" is dead**: the 26ms-period (~38Hz) positional shake shimmy — banned by the board language and exactly what Ian flagged — is removed, along with the orbiting ✦ stun stars. Stun = icy-blue core-light stutter (three incommensurate sines, irregular dropouts, a light misfiring); taking a hit = double white core blink over 300ms. Both draw before drawUnit so they glow through shard gaps like every reactor signal.
- flinch/jolt timestamps ride mpSnap (ft/fd/cj) so guests render them. Verified: aim kept + source stays user, auto snap intact, veer +0.34 rad @120ms → −0.12 @350ms → 0 @900ms, stuns apply 2000ms, 60 frames stunned+jolted with zero render faults.

## 2026-08-13 — Build 238: unengaged AI hunts

Ian: "they don't go hunting for the enemy. If they aren't attacked, they just sit there." Root cause measured, not guessed: the standoff band (an ENGAGEMENT range) was being applied against the blind fallback guess, so a side that had spotted nobody closed to band distance from a guess and parked — two blind rifles sat exactly 5 hexes apart (55% × range 12 × standoffMul .8) for 30+ seconds, cones fanned past each other, zero shots, both idle clocks cycling just under the 10s anti-stale cap (the forced move only shuffles in place). Fix: while `_blindAdvance` holds (whole side knows of nobody — same team-wide test the lane fan uses), the advance term is a plain closing gradient at the same 10/hex scale, so the capped cover group (≤9) still can't beat progress and the mid-board-stall bound is preserved; the first real spot anywhere on the team flips it back to the band. A/B on the same 60-second headless 1v1: one round limping to a 2-survivor zero-shot standstill → two fully resolved rounds with continuous fire.

## 2026-08-13 — Build 239: raid ledger is the side's (2v2v2 fix)

Ian, playing 2v2v2 raid: "I've captured three, and now my teammate is capturing one of the ones I've already caught." raidNeed always counted enemy-ALLIANCE flags (the intended rule was "one of each per side") but every raid.banked read was per-team: the win required one team to solo all four, allies could re-steal flags their side held, and aiTarget sent bots after them. All rule reads now go through raidAllyBanked() (union across the alliance); per-team storage unchanged (mpSnap shape, espn pod sums, banker credit). Bank toast states "(n/need for their side)". Verified headlessly: ally blocked from a side-banked flag, teammate's 4th bank ends the match for the alliance.

## 2026-08-13 — Build 240: hunt hysteresis (the b238 charge ratchet)

Hours after b238 shipped, Ian (6-2v2v2): "charging up the ass, moving like an animal." The hunt keyed on INSTANTANEOUS side knowledge; mid-fight, narrow cones (his coneMul .75) lose sight for a beat constantly, and each lapse flipped the no-band charge gradient on for a step — close blind, re-spot, hold, lose, close again: a ratchet into point-blank. Fix: the alliance stamps when it last knew of any enemy (S._huntT, host-only, reset with S); the hunt push only re-opens after huntLapseS (new dial, 8s) of zero side-wide contact — brief flickers hold the band around the last-contact area. Cold-start hunting untouched. Frozen-board verified (the live-sim A/B was noise, per the standing frozen-board rule): blind rifle inside its band holds at 4 with a 1s-old stamp, closes to 3 with a 20s-old one. Also relevant for feel: his own baked standoffMul .8 pulls ALL bands 20% closer — it's a live dial if fights still feel too close.

## 2026-08-13 — Build 243: TB resumes on your last trooper, gun/laser wall-slide unified

Ian, a TB refining pass: "handedness... switching troopers when the last trooper you touched isn't the one that starts you out," clarified in a follow-up — "the laser shouldn't hop to the other side if you're still pointing at the wall, the laser should hop if the gun hops." Two separate root causes, both measured before touching code:

- **Selection reset.** Every round boundary (`tbSimBeginPlanning`), every hotseat seat pass (`tbSimReady`), and every MP guest round start (`tbGuestBeginPlan`) picked `S.sel` fresh off `tbOrderedUnits` — leftmost-by-screen-x with AP, unconditionally — discarding whichever trooper the player actually had selected. New `tbSeatLastSel` (team → unit index) is captured in `tbSimResolve` the instant before it nulls `S.sel` (capturing in `tbSimBeginPlanning` itself is too late — S.sel is already gone on the real ready→resolve→next-round path, caught only by testing through the actual call chain, not by calling the planning function directly). `tbPickSeatSel` resumes there when the trooper is still alive and can act, else falls back to the original leftmost pick. Verified end-to-end (select rightmost → ready → resolve → round 2 opens on that trooper) and the dead-trooper fallback separately.
- **Gun/laser mismatch.** The drawn body's muzzle port (`drawTriBeing`) never ran the wall-bearing slide that the laser and the actual fired round (`muzzleOffAt`) already apply — it always sat at its plain class facet. Next to a wall the two visibly diverged, measured up to 18px apart across a facing sweep, worst right around "wall dead ahead" (the case the port-slide curve exists to fix). Extracted the slide math into `portSlideWant()`, reused by both `muzzleOffAt` (unchanged, gameplay-affecting) and the live on-board body render (new, cosmetic-only — ghosts and the class showcase are untouched). First pass left a ~5px residual from an unreached radius branch (a wall-slid dead-centre port now hit the same near-hub radius a *naturally* centred port always used, which the laser's own rim math has no equivalent for) and never exercised the left-handed mirror path — both caught by a second advisor pass, not by the first numeric test. Final sweep: max divergence 0.21px across a full 360° facing sweep, both hands, down from up to 17.9px.

Wall footprint (asked, not reported as a bug): every wall renders at the same `HEXR-3` outer extent every plain hex tile uses — the thick "×5" border is inset so it doesn't bleed past that shared boundary, not a bigger or smaller tile. Both `lineWallCut` (shots/laser) and `sightWallCut` (vision) sample against the same true hex partition, and a 2026-08-08-era fix already unified them after a documented shallow-angle disagreement — no shrink/expand found. Not exhaustively stress-tested at every grazing angle.

## 2026-08-13 — Build 244: smart squad coverage + the TB freeze root cause

Ian handed over a handwritten note, six items, worked through with two AskUserQuestion rounds and one live correction ("1 is a behavior the squad should emanate... if I'm looking down a hallway, my teammate should look down the other" — not an aim-mirror bug as first read) before any code:

- **Root cause (blocking, found while investigating item 1 in TB): "tb ai doesnt move their los at all during simulation."** `tbSimResolve`/`tbApplyProvisional` stamp `focusSource='user'` on any trooper with a planned aim — human or AI — so the fired shot keeps its exact planned angle. But every notice/react gate in the file (acquire a new target, `autoTrack`, snap-to-attacker on a hit) was written on the assumption that only a *player's* deliberate real-time aim ever carries that flag ("an AI trooper autofires on sight and never hand-aims" — an existing comment, not mine). TB planning silently violated that assumption for every AI trooper that planned a shot: it fired once, then never reacted to anything — not a new threat, not even getting shot at — for the rest of the live resolve. New `tbAiReacts()` unfreezes AI only, only during `tbLive()`; a human's own TB-planned aim keeps today's protected behavior, and every angle/precision check still reads `'user'` unconditionally, exactly as before. Verified through the real path (killed a watched target, brought a new one into view, confirmed re-acquisition + hit-reaction; confirmed a human seat is untouched).
- **Item 4 (separate bug): troopers ending up facing a wall or off the map.** Real cause, not a guess: `performWarp` deliberately keeps a trooper's pre-teleport facing on arrival ("LOS survives a warp," Ian 2026-07-28) and `tbResolveMove` faces the direction of the last march step — both correct for the normal case, both capable of leaving a trooper staring into a wall or off-board edge when the new position doesn't suit the old facing (a dead-end march is exactly this). `facingOffOrWalled()` only reroutes to the most open nearby direction when the carried-over facing is actually broken; the common case is untouched, verified both ways.
- **Item 1, turn-based:** `tbSimAIPlan` planned every trooper's overwatch sector independently, so an obviously-good lane pulled the whole squad onto it with zero coordination. Now tracks what earlier troopers in the same planning pass already claimed, same spirit as real-time's fan — verified in isolation (3 clustered troopers landed on 3 different sectors).
- **Item 1, real-time:** measured, not broken. The existing always-on fan (`coverLanes`, shipped 2026-08-05) already avoids a hand-aimed teammate's lane every ~800ms; a clustered 3-trooper test produced 3 genuinely different watch directions. No code change.
- **Item 2 — contact-alert assist**, real-time only: "when contact is made, troopers nearby should be on high alert... hold for 2 seconds for anybody to breach their los, if nothing, go assist." New `contactAssistTick`: an idle trooper within `contactAlertR` (6 hexes, first-guess dial) of a squadmate that's actually in a fight arms a 2000ms hold; anything crossing its own LOS during the hold cancels the assist and lets normal engagement take over; nothing crossing it triggers a march toward the contact point. Verified all three branches (arm → hold → assist-move; arm → self-spot → cancel, confirmed no move ever issued).
- **Item 5 — LOS-coverage reposition**, real-time only: if a trooper's best open sightline from its current hex is under 6 hexes, it looks within a 3-step radius for a hex that's at least as good a sightline *and* better protected (`formationScore`, the same position-quality function `aiPlanUnit` already trusts), and moves there. Verified with a hand-built boxed-in position (walled to a 1-hex sightline in every direction) — found and moved to a 10-hex-sightline hex three steps out.
- **Item 6 — cover an unsupported teammate's flank**, real-time only: an engaged trooper (`watch!=null`) that `tacticalDefense` already flags `isolated` (support<.5 and overwatch<1 — nobody's got their back) gets the nearest idle squadmate sent toward a hex that actually provides `coverageInfo` on it; if none is reachable yet, the scoring falls back to the closest safe step toward one, no separate branch needed. Verified end-to-end: an idle trooper 4 hexes out held its own item-2 alert first, then — once that expired with nothing found — flank-cover picked up and routed it to a hex confirmed to cover the isolated teammate.

None of the three new real-time reflexes (contactAssistTick/losCoverageTick/flankCoverTick) touch turn-based (all gated `!tbLive()`), and all three reuse existing scoring rather than inventing new metrics. Regression: a clean 60-second six-team real-time AI battle and a six-round four-team turn-based AI match, both zero render faults (driven past this environment's gTimeout/rAF blind spot by manually stepping the round-advance, same technique as the build-243 session).

## 2026-08-14 — Build 245: Red Rover spawn geometry, hit-flinch halved

Ian, playing 2v2v2 Red Rover: "you can't leave the end zone unless you go off to the side" + "the delay [before firing back after a hit] is too long, it should still fire maybe half that reaction time" + "in between rounds there's that long glitch that makes people travel far away."

- **Split the reaction-delay constant.** `REACT_DELAY_MS` (350ms) was doing double duty: the post-hit fire-block AND the humanlike spot-acquire beat in `tryNotice` (its own tuned dial, `targetDelayMul`). Halving it outright would've silently doubled bot spotting speed too. New `HIT_FLINCH_MS=175*PACE` takes over the four `damageUnit` sites only; `REACT_DELAY_MS` stays 350 for spotting.
- **Red Rover end-zone exit geometry, measured live, not guessed.** A corner zone is a radius-1 hexagon pressed into the board corner (7 cells: 1 centre + 6 ring). The centre cell's entire neighbour set sits inside its own zone — zero direct exits — and under Red Rover's forced march (mustMarch) + 2-hex order budget, a trooper spawned there had exactly ONE legal destination for its whole first order, routed through one specific ring cell, vs. 2-4 for a ring-cell trooper. New `rrEgressCells()` scores each zone cell by how many neighbours actually lead outside the zone and steers both initial deployment and every `rrRespawnUnit` round-reform onto the best-egress cells first, falling back to worse ones only once those are taken. Verified via the real deploy/respawn code path across 200+ trials (center never used unless forced) and confirmed live through the actual wizard + `setMoveOrder()` (not just introspection) that a single order now gets a trooper straight out, including toward the open board (bearing check: every best-egress cell's exit set includes one pointing dead-on at the board's centre). Two rare residuals disclosed, not silently papered over: walls generated after initial placement can occasionally close an egress path that was open when cells were scored (~1/750 in testing), and 2v2v2's tight corner spacing can let an adjacent enemy's Zone-of-Control block one specific exit at round start — both compound with the fix, neither is caused by it.
- **Camera no longer glides across the map between Red Rover rounds.** `rrNextRound()` reshuffles corners while `rt.phase` stays `'combat'` the whole match (Red Rover never touches `'regroup'`, so `stepCamera`'s only freeze never armed) — the squad's on-screen camera kept easing at its normal 0.16/frame from last round's corner clear across the board to the new one, several visible seconds of drift. `_camNow=null` after the reshuffle (same idiom `newGame()` already uses) makes the next `stepCamera()` call hard-snap instead. Verified: `_camNow` nulled, first post-reset `stepCamera()` call lands exactly on the new target with zero easing.
- Regression: all 7×5 format/objective combinations init cleanly with no bad-hex placements; confirmed CTF's respawn (same underlying function, non-Red-Rover branch) is untouched and still uses the zone centre as before.

Trio + `lanes.html` synced (web ships with every TestFlight build, per standing policy).

## 2026-08-14 — Build 246: GUARD/SUPPRESS are one press, not two

Ian: "I don't want to have to press the hold button or the suppress button and then tap. It should just assume that wherever it's aiming right now is where I want it to aim."

Both buttons (radial ring and dock) used to *arm* on press — the label flipped to "TAP…" and nothing actually happened until a second tap on the board picked a lane, via `orderLook`, which re-derives the aim from the tap point. New `lockCurrentAim(ui)` skips the pick step entirely: it feeds the trooper's own current `focus`/`facing` straight back through `orderFocus`/`setFocusHex`, so the aim itself never changes — only `focusSource` flips to `'user'`, pinning it against auto-tracking exactly like a tapped lane used to. SUPPRESS does the same, then sets `suppressing=true` immediately; pressing it again while active still cancels (unchanged). Removed the now-fully-dead two-step machinery rather than leaving it unreachable: `rtWatchPick`/`rtSuppressPick` (arm state), the pointerup branches that consumed the follow-up tap, and `laneCommandArmed`'s gate on a normal aim-drag. Added `focusSource` to the dock's render signature — GUARD's `on` highlight depends on it now, and nothing else in that signature would have caught the change, so the button would've stayed unlit until some unrelated field ticked.

Verified through real DOM clicks on the actual dock buttons (not just calling the functions): one press on GUARD locks the trooper's exact current focus/facing and lights the button immediately; one press on SUPPRESS does the same and starts firing immediately, no second tap on the board either time. Confirmed adjacent gestures on the same pointerup handler are untouched: plain tap-to-aim on open board, and drag-to-move.

## 2026-08-14 — Build 247: Dampened hit flinch, teleport directional tell, Red Rover 3-hits option

Ian: "the flinch when shot needs to be dampened; it shouldn't be that effective" + "for the teleport—if you see somebody teleport or they teleport through your line of sight, you should be able to have some kind of tell of what direction they're going... As soon as they go into the fog, you can fade it out" + "make the runners in Red Rover, instead of a fragile one-hit, make them three hits instead."

- **Dampened hit flinch**:
  - Reduced `FLINCH_MS` from 700ms down to 320ms.
  - Reduced angular deflection amplitude in `flinchVeer` from 0.5 rad (~28.6°) to 0.14 rad (peaks at ~4.6° at 78ms, returning smoothly to 0 by 320ms).
  - Reduced post-hit shot cooldown stagger from 250ms to 120ms, and `HIT_FLINCH_MS` delay from 175*PACE to 110*PACE.
  - Keeps targets inside sight cones during firefights so troopers can return fire without being knocked out of engagement.
- **Teleport trajectory & directional tell**:
  - Updated `drawWarpFx` to render subtle directional motion cues along each leg of the warp path using linear gradients and faint heading chevrons.
  - Fades out smoothly into fog when a unit warps out of line of sight into fog (`seenA && !seenB`), fades in from fog when entering sight (`!seenA && seenB`), and draws full directional segments across visible crossings.
  - Fades out cleanly across `Math.max(w.life, 360)` ms.
- **Red Rover runner toughness option (3 hits)**:
  - Updated `ADVANCED_GROUPS` option from `Fragile (1 hit)` to `Fragile (3 hits)` for `rrHp`.
  - Runners take damage across 3 hits (`v.rrHits`), dropping on the 3rd hit rather than 1st hit.
  - Initialized/reset `u.rrHits = 0` in `rrRespawnUnit`.
- **Trio synced & BUILD_ID bumped to 247**:
  - `app/www/index.html`, `index.html`, and `cascade-lanes.html` kept byte-identical.

## 2026-08-14 — Build 248: Red Rover own-zone camping, flinch only on a real body hit

Concurrent session's build 247 was sitting uncommitted in the working tree when this one started (flinch dampening, teleport directional tell, RR 3-hits option, all above) — folded in and bumped past it to 248 rather than racing the same build number.

- **"I still can't run into my own end zone. I should be able to do that, but I shouldn't be able to stay there."** `setMoveOrder` used to reject an ENTIRE move order outright the instant its destination landed in your own end zone (`rrNoCampDestination`) — not a discouragement, an illegal route. Same complaint Ian raised about raid's `deployLocked` on 2026-08-12, same fix: retired the hard veto, extended the existing gentle SPAWN PUSH-OFF (raid's "settle in a zone, get walked one step toward the exit after a grace beat") to Red Rover — but scoped to **your own zone only** (`_pz0.team===u.team`), since an offense runner reaching an ENEMY zone is the scoring objective, not camping, and must never get nudged back out mid-score.
- **Two bugs found only by actually driving an AI-vs-AI Red Rover match to verify it, not by reading the diff:**
  - The push-off's own `u.animTo!=null` "is this body currently mid-glide" check never resets — nothing nulls `animTo` back out once an ordinary march step's glide finishes, so it reads "has this body EVER taken a step" forever, not "right now". Silent under the shipped default (teleport clears animFrom/animTo itself and animates off a separate `glidePath`), which is exactly why a raid feature two days old hadn't already surfaced it — it only bites march-mode and forced-march carriers/runners, which Red Rover always is. Bounded the check to the glide's own time window.
  - `aiPlanUnit`'s own `rrNoCampDestination` avoidance (built specifically so the AI would never hand `setMoveOrder` a destination it would refuse) was still active after the veto above was retired — with nothing left for it to protect against, it just filtered out every own-zone candidate unconditionally. Right at spawn, before a runner has cleared its corner, its ENTIRE reachable set can still be inside its own zone: every candidate scored nothing, the planner picked no destination, and the runner sat frozen. A 400-tick AI-vs-AI regression run made this undeniable — 0 of 12 units moved before the fix, 12 of 12 after, rounds advancing normally again.
- **"If it breaks a shard, it shouldn't flinch at all. It should only flinch if you hit the body."** The aim-wobble (`flinchVeer`/`v.flinchT`) used to arm on every landed hit unconditionally, before `damageUnit` even determined whether a plate absorbed it. New `armFlinch()` is now called only from the branches where the ray actually reaches a body shard (a bare-facet hit with no plate in front of it, or a heavy round's punch-through past a broken plate) — never from a plate-only absorb. `v.coreJoltT` (the core-light blink) stays unconditional; only the aim wobble is scoped. Verified directly through `damageUnit`: a fresh-armor hit left `flinchT` untouched, a hit that reached a body shard armed it.

Regression: clean 60s six-team real-time AI battle, clean AI-vs-AI Red Rover through 3 rounds with normal movement/scoring flow restored, zero render faults in either.

## 2026-08-14 — Build 249: playtest punch list (CTF/RR goal signs, blocked feedback, bolt tail, MP room code, coach tip, web audio)

Six items from a live playtest session, each root-caused and verified individually before shipping together.

- **"You were able to score on a dead team's goal, but the goal sign goes away, so you don't know where it's at."** This was CTF, not Red Rover — `enemyHomeHexes`/`ctfAtGoal` never cared whether a base's defenders were alive (a wiped-out team's base is still a completely legal, now-undefended place to run the flag), but the base's GOAL/DEFEND label draw loop had a `!teamAlive(t)` gate that hid it the instant that team's last unit died. Removed the gate — same reasoning the CTF fog-gate removal comment already argued: a base is fixed map geometry, not intel that should disappear. Verified via a `fillText` intercept in a live CTF sim: 0 GOAL calls for a wiped team before the fix, 1 after, alongside the still-alive team's.
- **"If we get blocked by another team, there isn't an indication that somebody's blocking you, so you just think it's broken."** `stepUnit`'s hard-block branch already posted a `lastEvent` ("...is blocked — it stops short of its mark.") but only during a turn-based live replay (`tbLive()`); real-time silently set `state='blocked'` and stopped. Extended the same message to any user-ordered move (`u.userOrder`), not every blocked unit — an AI trooper gets blocked and re-routes constantly as normal play and would've flooded the event feed. Verified with a scripted block: a player-ordered move into an occupied hex now posts the event after the existing path-cross grace window elapses.
- **"The tails are still too long."** The bolt motion-blur tail (shipped 2026-08-13) reads `TUNE.boltLen`, but that dial was baked/graduated back on 2026-08-03 — off the live panel, at a fixed 1.4, never re-tested against the motion-blur pass that changed how it's applied. Un-graduated it back onto the FEEL DIALS panel rather than guessing a new number.
- **MP room code buried in chat scroll.** The only place a room code was visible during a live battle was a system line at the top of the chat log, pushed off-screen after a few messages. Added a pinned code readout to the (non-scrolling) chat panel header — visible the instant you open Chat, no scrolling.
- **"The 'got it' should disappear automatically."** The coach-tip card (first-run teaching, Red Rover/Raid role explainers, the terminal tactics tip) required an explicit tap to dismiss and could sit on the board indefinitely. MOVE/AIM already self-clear the moment you do the taught action; the others had no way out. Added a 7s real-time auto-dismiss (matches the existing chat-toast convention — UI chrome duration, not game-paced).
- **No music/SFX on the web build.** `lanes/` on GitHub Pages had only `index.html` + `peerjs.min.js` — the `sfx/` directory (100 files, 99MB of music + trooper SFX + voice barks) had never been published there, so every `fetch('sfx/...')` 404'd silently. Pushed `app/www/sfx` to the `cascadeian` repo; confirmed live (200 on a sampled music file after Pages propagation).

Trio synced, web build (`lanes.html`) carries all of the above (all are player-facing UI/logic, not paywalled), BUILD_ID → 249.

## 2026-08-14 — Build 250: home screen backdrop

Ian handed over hex-shard neon artwork and asked for it as the app icon. Tested it downscaled to actual icon sizes (60px/40px) first — it collapses into an indistinct gray-purple blob at those sizes (no fine detail survives), unlike the current icon which stays crisp. Flagged that concretely rather than just swapping it in; Ian chose to keep the current icon and use the artwork elsewhere, then specified the home menu as a full-screen backdrop.

Resized to 1600×1600 and re-encoded as JPEG (10.5MB PNG → 786KB — the grain/gradient content compresses far better as JPEG than PNG, no visible quality loss at this size) at `app/www/img/home-bg.jpg` (mirrored at repo-root `img/home-bg.jpg` for the trio + `lanes.html`, same pattern `peerjs.min.js` already uses to live in both locations). Layered into `#home`'s existing background stack, behind a flat dark scrim (keeps wordmark/tip-card/PLAY-hex contrast regardless of the photo's own tones) and behind the existing accent radial-gradients (unchanged — they still wash color into the corners on top, so the photo reads as part of the scene rather than a pasted sticker). The live ambient trooper exhibition (`#homeCanvas`, transparent-clear every frame) sits above all of it, untouched. Verified visually at desktop and mobile-portrait viewport.

Landed on top of a concurrent session's builds 247-249 (playtest punch list, flinch/Red Rover fixes) — clean, isolated diff, no collision; trio/lanes re-synced from the merged file.


## 2026-08-15 — Build 251: regroup no longer re-hides the board, spectator fast-forward

Two items off Ian's handwritten note (free-for-all / wreck match, local), each root-caused empirically before any edit. A third item from the same note is measured and reported below but deliberately NOT built.

- **"After regroup, you shouldn't go invisible. In between rounds you can, but not in between regroups."** `startWave()` re-armed the full `visionGraceS` on EVERY wave, not just the first — measured live at **6667ms** (5 × PACE 1.333) re-arming on each regroup→wave transition. So every ring-cascade regroup dropped the whole board back into mutual invisibility mid-fight and troopers already in contact had to re-acquire each other. The grace exists so squads can spread out from their deploy zones, which only describes the opening of a round. Now gated on the `firstWave` flag that was already computed on that same line. Genuine ROUND resets are untouched and still arm their own grace — `wreckNextRound` and `rrNextRound` set `rt.wave`/`rt.phase` directly and never call `startWave` (asserted, not assumed). Verified: wave 1 = 6667ms, waves 2 and 3 after regroups = 0, `wreckNextRound` = 6667ms.
  - **Correction (same day, after measuring):** this was first written up as a zomboids tradeoff — "drops wave-open grace from zomboids waves 2+, say the word and zomboids can keep it". That framing was wrong and the caveat is withdrawn. Ian: "Zombies should never be invisible. I asked for that to be not invisible." Measured in a live zomboids wave 1 (the only wave that still arms grace): a spawned zombie renders during the grace window (`_vis` true — the horde has carried an explicit exemption in the render gate and the fog gate for a while, from that earlier request of his), and `teamKnownEnemyHexFor` finds it, so targeting is unaffected. The grace never hid the horde at all; it only ever hid player/AI TROOPERS from each other. So removing it from zomboids waves 2+ is strictly correct with nothing to trade off. Noted separately: `unitKnownToTeam` returns false for a horde unit both during AND after the grace window, so that is not a grace behavior and not something this change touched.
- **"Once every human user is dead, it should just fast-forward until AI is finished."** `aiOnlyBattle()` — "nobody human is left playing" — had been sitting in the file with **zero callers** since the 2026-08-04 FF retirement. Wired it to a new `FF_STEPS=4` (the old FF_RATE) as automatic pacing, deliberately not a resurrected user-facing speed dial. Two traps the old retired implementation had already documented and that this respects: the frame `dt` is clamped to 80ms, so fast-forward runs **N whole normal ticks per frame** rather than one fat dt (a multiplied dt blows the clamp and lets units skip hexes); and `GT` scales from the same `_ffN`, or the gnow()-paced animations drift away from the updateSim-paced collisions. Excluded from multiplayer (host sim would outrun every joiner's render) and from turn-based (its replay is paced by `gTimeout` on the wall clock, so sub-stepping would desync the round-advance chain). Verified all four gates: human alive 1x, human dead 4x, MP 1x, TB 1x.
- Regression: 4-team AI-only real-time match, 2600 frames driven through the real sub-step path with periodic `draw()` — **zero errors, zero render faults**, 2.85x effective speedup (regroup correctly stays 1x), 2 regroups both confirming grace 0.

**MEASURED, REPORTED, NOT BUILT — "AI doesn't seek the other AI ... they flap around until the circle's small enough."** This is the third pass over AI hunting (b238 built it, b240 added the `huntLapseS` hysteresis), so per the standing rule it got a probe instead of a fix. The hunt is NOT dead code and the gradient is NOT pointing nowhere: on a frozen board with both sides blind, `teamKnownEnemyHexFor` correctly returns -1, `aiTarget` returns a **real** enemy hex (its FFA branch is omniscient — nearest living enemy, spotting ignored), and the planned order does close, 14 → 13. The problem is rate. A driven 2-team AI match measured **first spot at 45.9s**, first shot at 46.1s, with the squads *initially moving apart* (14 → 17 hexes over the first 10s) and then closing at roughly **1 hex per 10 seconds** — against a post-contact closing rate several times that. So the 10/hex closing term is active but very nearly cancelled by the other scoring terms (cover, cohesion, spacing, lane fan). That is a scoring-weight question with a real risk of re-triggering the mid-board local-maxima failure the `advBrace` cap was built to make unreachable, so it wants Ian's input before anyone touches a weight.

## 2026-08-15 — Build 252 (COMMITTED, NOT SHIPPED): honest AI search — mechanism fixed, metric did not improve

Ian: "How do you make the computer feel more like an online enemy?" — and he confirmed the note's "AI doesn't seek the other AI" and the "attack-alive bug" are the same complaint. Three design calls were his (AskUserQuestion): **search like a player** (not beeline, not just commit-and-push), **honest intel with fast sharing** (no omniscience), and **leave the contact-assist rotate alone**.

**Held back from TestFlight on purpose.** I told him up front that he had picked the two options that in isolation make contact slower, and that I would say so rather than ship it if the numbers didn't come good. They didn't. Build number bumped anyway so BUILD_ID matches tree content — if a peer session ships this tree it must not claim to be 251.

**What is genuinely fixed (all deterministic, frozen-board verified — not live-sim noise):**
- **The last omniscient read is gone.** `aiTarget`'s TDM/FFA tail scanned every LIVING enemy with no intel check and returned a real body's hex — and it is reached ONLY when the alliance has spotted nobody, i.e. exactly when the AI should not know anything. (`aiNearestEnemy`, the branch tried first, was made honest long ago; this was the one place still reading through fog.) Now a blind side goes to a place worth CHECKING. New `aiSearchTarget`/`aiSearchCandidates`, alliance-scoped state on `S._aiSearch`, dial `aiSearchHoldS` (10s) on the FEEL DIALS panel.
- **Dithering root cause, measured.** In teleport mode a finished warp leaves no standing order (the AI command loop's own comment says so), so every trooper reads as orderless every cycle and the planner re-derived a destination roughly once a second. Squads never travelled, they re-picked. The commitment holds a destination across cycles; spotting overrides it instantly.
- **A real bug found by measuring rather than reading: the squad walked AWAY from its own committed destination.** `standoffPull` — an ENGAGEMENT range, per its own comment "only means something against an enemy you have actually spotted" — was being applied to a search hex, so the squad held station at weapon range from the place it was trying to reach (target pinned to board centre for 10s while its distance to it went 7 → 8). New `_searchAim` flag mirrors the aim ternary exactly and forces the plain closing gradient for a place. Same flag also releases the facing fan while travelling, so a squad walking to a hex no longer all stares at it.
- Sweep always alternates back through board centre; without that, two sides quartered the board out of phase and 1 run in 6 made no contact at all in 150s.

**What did NOT improve — the honest number.** Controlled A/B in one page, N=14 per arm, movement fix held constant, only the intel model swapped:

| | median | mean | worst | never |
|---|---|---|---|---|
| omniscient control | 40.8s | 42.5s | 75.6s | 0 |
| honest search (this build) | 48.9s | 59.2s | 142.1s | 0 |

Roughly 8s slower to first contact with a longer tail. The earlier "24.3s median" from a 6-run sample was noise — exactly the trap the standing rule warns about, re-confirmed.

**The finding that actually matters, and it is not pathing.** Instrumenting proximity vs spotting: squads spend **tens of seconds within 5 hexes of each other without ever spotting**. Median lag from first-within-5 to first-spot 8.4s, tail 39–72s, and one run sat 33.6s inside 5 hexes and never spotted at all. The omniscient control has a 75s worst case for the same reason. **They are not failing to find each other because they walk badly — they walk into each other and do not look.** That points at vision, not navigation: narrow cones (his own baked `coneMul` 0.75) plus "a marching trooper looks straight down its heading" (the in-game help's own words). The next lever is a dial he owns, which is why this stopped here instead of guessing at a fifth change.

Regression: all 5 objectives init and run 20s of AI-vs-AI, zero errors, zero render faults, no bad hexes; turn-based unaffected (search only feeds real-time planning).

## 2026-08-15 — Build 253: the marching/idle look-around sweep — the AI finally finds people

Ian: "build it" — the head-sweep, chosen over turning `coneMul` up or shipping 252 as-is. This is the fix for the bottleneck 252 identified and could not solve: squads walk into each other and don't look.

**New `scanSweep(u)`**, fed into the AI's FACE TARGET (the auto branch of the real-time facing easing), not into `aimAngleOf`. That placement matters twice over: `tryNotice` reads `aimAngleOf(u)` + `coneHalf(...,isMoving(u))`, so sweeping the eased facing genuinely widens what a trooper DETECTS rather than just what it looks like; and because the swept `faceAngle` is what rides `mpSnap` as `_faceT`, a guest eases toward the host's angle and never recomputes the phase — no host/guest divergence about where a cone points. Guards: AI teams only (a human's aim is never swept), never in turn-based, never when hand-aimed, and it stops the instant the trooper acquires a target. Two dials on the FEEL panel — `scanArcDeg` (28°) and `scanPeriodS` (2.4s) — with a per-body random phase so a squad covers more bearings than any one trooper. Arc 0 disables it entirely.

**The first cut was gated to marching only and was mostly wrong.** The theory was that the watch fan already covered everything else — `coverEligible` excludes anything mid-march ("a route holds its own focus for the whole march, deliberately"), so marching looked like the blind spot. Measured over a real pre-contact run, troopers are marching only **33.2%** of the time and sit **idle with no target 66.7%** of it, and while idle the fan hands them ONE sector they then hold for seconds (it is only re-picked when `aiPlanUnit` runs, ~1/s, shared across the squad). Removing the marching gate took AI sweep coverage from 33.2% to **99.9%** of pre-contact time.

**Measuring this honestly took three attempts, and the first two lied.** Unpaired A/B at N=16 said the sweep helped (mean 79.9 → 61.1); a second unpaired A/B at N=18 said it hurt (median 46 → 58.5) — and the OFF arm disagreed with *itself* between the two runs. Time-to-contact ranges from 10s to 240s on identical settings, so at that N the spread simply swamps the effect. Settled it by seeding `Math.random` with an xorshift and running **paired** trials: same seed builds the same board, then the same board is played twice, sweep off and sweep on.

| paired, N=30 | mean | median |
|---|---|---|
| sweep OFF | 67.7s | 54.3s |
| sweep ON | **50.0s** | **39.3s** |

Paired mean difference **−17.7s**; the sweep is faster in 18 pairs, slower in 9, identical in 3; runs that never made contact inside the 160s cap went 2 → 1. For scale, the old **omniscient** AI (the one that read enemy positions through fog) sat at 40.8s median — so an honest AI that looks around now finds people *slightly faster than the cheating one did*, which is the whole point of the exercise.

Regression: all 5 objectives, 25s of AI-vs-AI each, zero errors and zero render faults; turn-based confirmed genuinely inert (the guard is on `tbOn()`, the MODE — an earlier `tbLive()` guard would have left the sweep live through all of TB planning, and was only harmless because of which single line calls this); real-time confirmed still sweeping.

Ships as build 253 + web build. Build 252 (honest search, committed 2026-08-15, never shipped) is the base this sits on and goes out with it.

## 2026-08-15 — Build 254: the sweep's phase stops drawing from Math.random, and build 253's headline number was overstated

**Correction to the 253 entry above, found by review before Ian tuned on it.** `scanSweep` seeded each body's phase with `Math.random()`. That is fine in play, but it silently broke the paired experiment that justified the feature: the sweep-OFF arm returns at `amp<=0` *before* the phase line, so the draw happened in the ON arm only, and from the first sweep-eligible unit onward the two arms consumed the shared RNG stream at different offsets. Same board, then free divergence — i.e. exactly the unpaired comparison the pairing existed to avoid.

Phase now derives from the unit's array index times the golden angle (2.399963 rad). No RNG, so both arms consume an identical stream; verified by counting draws per arm. It also deletes the `_scanPh` field, so there is nothing to keep alive across respawn or reconcile in `mpSnap`. Squad phases confirmed still distinct.

**Re-measured, paired, N=30, with a stream-neutral harness:**

| | mean | median |
|---|---|---|
| sweep OFF | 68.3s | 54.3s |
| sweep ON | **55.3s** | **40.9s** |

Paired mean difference **−13.0s** (not −17.7s), faster in 16 pairs, slower in 9, tied in 5. Runs that never made contact inside the 160s cap: off 2, on 3.

So the sweep is a **real but smaller** win than 253 claimed, and the claim that it *beats* the old omniscient AI is withdrawn: omniscient sat at 40.8s median, the swept honest AI at 40.9s — it **matches** the cheating AI while no longer reading positions through fog, which is still the result worth having, just not the one I wrote down.

`scanArcDeg` 28° and `scanPeriodS` 2.4s are **my starting guesses, not harvested from Ian** — they are on the FEEL DIALS panel precisely so he sets them; arc 0 disables the sweep outright.

Regression re-run after the phase change: guards all hold (human never swept, stops on target, hand-aim exempt, arc-0 disables), squad phases distinct, 5 objectives clean, zero render faults.

Build 253 went to TestFlight before this correction and contains the Math.random phase — functionally equivalent in play, but 254 is the honest one and supersedes it.

## 2026-08-15 — Build 255: BREACH

Ian's spec, given verbatim across two rounds: *"everybody files into the same attack point or lines up on a wall ... i want it to require 2 or more teammates, next to each other against adjacent walls, any members connected to them will be forced to participate. instead of moving them forward, i kinda want them to explode or swing open to widen the area for fire fights, then the team members waiting behind the breachers file into the room or space just inside the recently breached room, the breachers peek their corner and cover their six."* Availability rule, his words: *"anytime two members are together and touching 2 walls adjacent."*

**The design property that made this buildable: the breach point is DISCOVERED, not designated.** He initially floated "an on-me command followed by a breach command and then a tap on each of the 2 walls", then offered the alternative himself — highlight the walls that already have two teammates against them. That second reading is the one built, and it dissolves the hardest constraint in the file: **every tap on this board is already spoken for** (adjacent wall → shoulder it forward; anything else → aim LOS; drag → move), and b246 recorded Ian rejecting exactly the arm-a-button-then-tap pattern for GUARD/SUPPRESS. Because the cluster falls out of where the squad is already standing, BREACH needs no target and is a single press — the same resolution GUARD/SUPPRESS got.

- **`breachClusters(team)`** — pairs of shoulder-to-shoulder troopers each against a wall, where those two walls are themselves adjacent. Memoized on `_wallGen|_occGen|shrink` (hard state only, no eased value in the key), so the per-frame cue costs nothing: 300 detection calls measured at 0ms. Only the two BREACHERS are consumed per cluster, not the chain — so two disjoint pairs anywhere on the board give two simultaneous breaches, which is his "two walls depending on how many teammates are left" with no counter to tune.
- **`doBreach`** — opens the wall pair *plus* any wall hex touching both (the pillar between them), turning two doorways into one opening you can fight through. Bounded to that shared neighbour, so a breach can never cascade down a wall line. Deliberately NOT `tryPushWall`, which relocates a barrier one hex and would just put it back in the way.
- **Roles after the blow.** Breachers do not go in: they hold position (`rgHold`) and take opposite interior flanks, so the two arcs cross the opening instead of both staring down the middle. The chained squad (BFS over adjacent teammates — "any members connected to them will be forced to participate") files into `breachInterior`, which is found geometrically as the hexes strictly beyond the gate line, so nobody files backward over ground the squad already holds.
- **Surfaces** — a ring wedge and a dock button, both present *only* while that trooper is actually half of a pair. Breach availability had to go into `renderDock`'s signature string too, or walking into position would not have re-rendered the dock: the identical trap b246 hit when GUARD's highlight started depending on `focusSource`.
- **Cue** — solid double hex outline on the doomed walls plus a thin ring on the two breachers, one slow breath. First cut used a dashed outline and was changed: **a quiet dashed cell ring already means spawn protection (b234)**, and one motif with two meanings is worse than a duller motif.

Real-time only (the ring already is), host-authoritative (`orderBreach` sends, host re-validates the cluster from live positions so a stale or forged request simply finds none). Held for a second pass: turn-based, and breaching an existing hallway rather than a wall.

Verified: cluster detection on a hand-built scenario, walls confirmed open after, breachers holding with distinct opposite focuses and no move orders, follower given a real route in; interior proven entirely beyond the gate and never a wall; the shared pillar confirmed present-then-opened (so the widen path was not vacuously true); ring and dock both appear/disappear/reappear as the pair forms and breaks; dead unit and non-breacher both refused. Regression: 5 objectives, 30s AI-vs-AI each with draw+dock every 60 ticks, zero errors and zero render faults; turn-based clean on both surfaces; MP guest confirmed to SEND rather than apply.

One test bug worth recording: an earlier check reported the dock never showed BREACH — it was calling `renderAP()` instead of `renderDock()`. The negative was the check being wrong, not the code.

## 2026-08-15 — Build 256: YOUR squad looks around too (the b254 sweep only ever ran for the AI)

Ian, within hours of 254: *"I hate when I switch to someone else, my trooper is too stupid to look around, I thought we just fixed this."* He is right and it was a one-line self-inflicted wound.

`scanSweep` opened with `if(!S||!S.ai||!S.ai[u.team])return 0;` — **every human-controlled team returned zero**, so the look-around sweep shipped in 254 applied only to bots. The bodies it was most needed on, your own deselected troopers standing around while you command someone else, were the only ones on the board that never scanned. My stated reason was the settled rule that a landed hit must never steal a hand-set aim. That rule is real, but it is about AIMED troopers, and I applied it at team granularity: it protected nothing that was not already protected and cost the feature its main use.

The two checks immediately below it were always the actual guarantee — `focusSource==='user'` (which is exactly what GUARD sets) and `u.watch!=null` (tracking a target). Both verified through the real code path, not just by setting the flag: after calling `lockCurrentAim` the trooper reads `focusSource==='user'` and the sweep returns 0. The always-on watch fan (`coverLanes`) has never been gated this way — its own comment reads "ALWAYS-ON FAN, both sides" — so the sweep now matches the system it rides on rather than contradicting it. A hand-set aim releases back to `auto` when `aimHoldMs` (coverHoldS, 3s) expires, which is what lets a deselected trooper resume scanning on its own.

Verified: my own deselected trooper now sweeps a full 28°; hand-aimed protected; post-GUARD protected; tracking a target stops it; AI unaffected; turn-based still inert. Regression: 5 objectives with a HUMAN seat present (the case that changed), zero errors, zero render faults.

## 2026-08-15 — Build 257: the look-around stops being a sprinkler (saccade + dwell)

Ian on b256: *"Now they look like stupid sprinklers. The pacing is right but humans pause at certain points, sometimes look at 2 points at the same time, and rarely sprinkler."*

A sine is a sprinkler by construction — it is never still, and its angular speed **peaks exactly at the middle of the arc**, which is where a person would be holding. Replaced with a saccade-and-dwell model:

- **Two standing posts per body**, alternated. That is the "2 points". Posts are placed at 78–100% of `scanArcDeg` (a first cut at 55–100% let a body sit at ±16° on a 28° dial, which both under-reads the dial and quietly narrows the detection arc the sweep exists to widen — variety, not a discount).
- **Hold, don't sweep.** Because this feeds the face TARGET and the existing `FACE_TURN_RATE` easing does the travelling, a piecewise-constant target renders as turn → arrive → dwell on its own; it needs no easing curve of its own. Measured: the target is **stationary 91.5% of the time** (the old sine: **0%**), median dwell **1.19s**, across three troopers 85–97%.
- **Rarely a full pan**, on `scanPanPct` of beats (new dial, default 15%) — his "rarely sprinkler", now a number he owns. At 0% they only ever snap between posts and hold.
- An occasional glance elsewhere in the arc (14% of beats) keeps the A/B alternation from reading as a metronome.
- Pacing preserved exactly: one look per half period, which is how often the old sine reached an extreme. Still no RNG — a deterministic hash, for the reason recorded in b254 (an RNG draw here un-pairs any paired A/B).

**The honest cost, stated because it is a real trade:** paired N=30, the saccade model detects worse than the sine did — **−7.3s** vs the sine's −13.0s against sweep-off. Dwelling covers fewer bearings per second than continuous panning; that is inherent, not a bug. `scanPanPct` is the dial that trades the look back for detection, which is why it exists.

**DISCOVERED, NOT INTRODUCED, NOT FIXED — AI troopers stall.** While measuring the above, the sweep-OFF baseline came out at 119s mean / 133s median where b254 measured 68.3/54.3 on the same seeds. Investigating that rather than reporting the number found squads frozen: minimum inter-team distance pinned at 16 hexes for 60 straight seconds, 4 of 6 troopers sitting in `state:'hold'` with **22–40 seconds of accumulated idle** and no order, while `aiPlanUnit` ran 74 times and issued only 19 moves. `setMoveOrder` refused nothing — the planner simply declines to move. On a stalled body: no enemy known, a valid search target 9 hexes away, 3 standable neighbours, 0 ZoC-blocked, `moveCooldown` 0, and `pathReach` returning **13 candidate destinations** — yet `aiPlanUnit` produces no order, and `u.idleMs` (14.3s) is well past the `aiIdleMaxS` 10s anti-stale cap that is supposed to force a move regardless of score. **It is not caused by today's work**: it reproduces identically with a spotted enemy (bypassing the `_searchAim` branch entirely) and with idle forced to 99999. Most likely `best` is ending up null in the destination loop — `NaN > -1e9` is false, so a single NaN term in `score()` would freeze a unit silently and forever. Not root-caused, deliberately not patched blind. **This also means every AI-vs-AI contact-time number in this log, including the ones above, was measured on a sim where units sometimes freeze — the paired design controls for it, but the absolute values are not trustworthy.**

- Implemented pure turn-based chess mode:
  - Replaced simultaneous WEGO resolution with discrete alternating turns (1 action per turn: Move, Take, or Push Wall).
  - Streamlined combat from RPG armor/body health to deterministic 1-hit chess captures with glass shatter explosion FX.
  - Added green reach highlights for the selected piece with smooth multi-hex warp/glide animations.
  - Implemented Battleship-style single-piece scoped fog of war: the active/selected piece is the sole source of sight cone and vision radius, completely hiding unspotted enemies outside its cone.
  - Integrated live empty-board aim dragging, Pass Turn action in HUD/dock, and full AI alternating turn execution.

## 2026-08-16 — Turn-Based Chess-Like Movement Patterns, Smart AI Standoff & Spin/Suppress

- **Chess-like Hexagonal Movement Patterns ()**:
  - **Sniper (The Hex Rook)**: Straight slider along the 6 hex axes (`DIRS[0..5]`), sliding up to 4 hexes. Blocked by intervening walls and pieces.
  - **Burst (The Hex Bishop)**: Diagonal slider along the 6 hex diagonals (`[2,-1], [1,-2], [-1,-1], [-2,1], [-1,2], [1,1]`), up to 3 steps away, plus 1-step repositioning.
  - **Shotgun / SMG (The Hex Knight)**: 12 knight jump targets around the hex (`2 straight + 1 side`). Leaps over intervening walls, barriers, and units, plus 1-step hops.
  - **Shield (The Hex King)**: 1-2 steps in any direction (king step).
  - **Rifle (The Hex Queen)**: Flexible 1-3 step omni-directional movement.
- **Smart AI Tactics & Standoff Scoring (`tbRunAITurn` & `tbAIBestMove`)**:
  - Removed suicidal rushing: AI penalizes stepping into point-blank range of an armed enemy without taking them (`-250` penalty).
  - Class-based optimal standoff distance scoring (`optDist`: Sniper 5, Rifle/Burst 3, Shotgun 2, Shield 1).
  - Cover and barrier positioning bonuses (`coverAt >= 1` and adjacent wall bracing).
  - AI uses 360° Spin if adjacent to an enemy without a direct shot.
- **Spin & Suppress in Turn-Based Mode**:
  - **Spin (`tbExecuteSpin`)**: 360-degree close-quarters sweep capturing/damaging all adjacent enemy units in the 1-hex perimeter with cyan whirlwind FX.
  - **Suppress (`tbExecuteSuppress`)**: Locks the aimed lane down in suppressing overwatch. Automatically reacts to and intercepts any enemy moving into that lane during their turn.
  - Dock buttons (`⇄ LEFT/RIGHT`, `▶ SUPPRESS`, `◎ SPIN`, `PASS TURN`) are live and responsive.
- **Strict Turn Discreteness**: Enforced that no automatic firing occurs during the human player's turn (`isHumanTeam(tb.seat)`).
- Synced and verified across `index.html`, `lanes.html`, `app/www/index.html`, and `cascade-lanes.html` with Node.js test suite passing all assertions.

## 2026-08-16 — Build 258: the chess mode was frozen solid in three different places

Picked up the turn-based chess rework mid-flight (Gemini authored it; it was uncommitted, staged, and had never been played). The mode is confined to turn-based — `damageUnit`'s 1-hit capture is gated behind `tbOn()` and the battleship fog sits inside `rt.phase==='turns'`, so real-time combat, the shard/armour model and real-time fog are untouched. The multiplayer wiring it came with is the right shape: guests send, the host re-validates seat and unit ownership, and the existing ~90ms heartbeat carries the result.

**It also could not finish a match.** Four defects, all found by actually running it:

- **A hard freeze, every game, always seat 1.** `tbExecuteSuppress` projected its tracer with `rangeHex(u.hex, u.facing, d)`, but `u.facing` is a **12-step aim index** and `DIRS` has **6** entries. Team 0 spawns facing 3 — an accidentally legal index that quietly pointed somewhere else; team 1 spawns facing 9 → `DIRS[9]` undefined → throw. The tempting fix, `Math.round(facing/2)%6`, is wrong for **all twelve** facings (measured against the true bearing of each neighbour: facing 9 really bears on `DIRS[2]`, halving says 5) — it would have run fine and pointed the wrong way. Fixed by projecting along `laneHexes(u)`, the cone the game already computes, introducing no new angle space.
- **A turn-lock deadlock.** When a move triggered an overwatch interception, `tbExecuteMove` handed the turn to `tbExecuteShoot` and returned without scheduling `tbEndTurn` — but every `tbExecute` refuses to run while `tb.busy` is set, and `tbExecuteMove` had just set it. So the interception silently did nothing and `busy` stayed true forever, with **no exception to catch**. The AI reaches for SUPPRESS whenever it has no move, so this fired constantly.
- **The board centre was an edge cell.** The blind-advance term scored destinations by `hexDistance(h, 0)`, but hex **0** sits at axial `[-9,0]` on a radius-9 board. The true centre is `hexAt(0,0)` — the idiom already used 14 times in this file. Both squads were being herded toward the rim.
- **And once that was right, they still would not close.** The cover bonuses (+25 cover, +15 wall) outbid the advance term (−4/hex), so each squad parked on the best cover ring ~6 hexes out: 31 turns, 0 shots available to anyone, separation pinned at 12. Cover is worth nothing against an enemy you have not located — the bonuses are now off while nothing is spotted. A rule, not a tuned constant.

Because a throw mid-turn could wedge the board permanently and silently, the AI dispatch now carries a `TB FAULT` guard that logs loudly and releases the turn — the same bargain as the existing `RENDER FAULT` stage guard, recover and keep playing rather than swallow.

Also restored `lanes.html`'s one intended divergence: the sync had copied the trio over it verbatim, leaving the web build with `isPro(){return PRO;}` — i.e. Pro gated on the web. It is `return true` again, now with a comment saying not to sync it back.

Verified after the fixes: no exceptions, no `TB FAULT`, no `RENDER FAULT`; `tb.busy` cycles normally across 30+ turns where it used to wedge by turn 3; and the AI actually fights — first capture by round 4, where before it was 0 kills in 31 rounds. **Not verified:** a full match driven to a win in one clean instrumented capture, and no human-seat play-through — the browser pane backgrounds itself, which stalls rAF and throttles timers, so every long run here was driven through a manual frame pump. The old WEGO turn code is left in place but is dead: the host only ever sets `tb.phase='active'`, so `tbGuestBeginPlan` and the `tbready` handler are unreachable.

## 2026-08-16 — Build 259: multiplayer turn-based was dead on the wire, and every aim drag threw

Two separate 258 defects, both found from Ian's own console on the live web build while playing as a guest.

**1. `Infinity` cannot be serialised, so no host snapshot ever left the machine.** `mpSnap` sends `actsLeft: tb.actsLeft==null ? tbBudget() : tb.actsLeft`, and `tbBudget()` has returned `Infinity` by design since b222 (the action pool was removed; the brake is one move per trooper). The old WEGO flow set `tb.actsLeft` to a real number so the fallback rarely fired — **the new `tbStart` never sets the field at all**, so every single snapshot in turn-based carried `Infinity`. PeerJS's BinaryPack routes it to `pack_integer` (because `Math.floor(Infinity)===Infinity`) which throws `Error("Invalid integer")` — confirmed against the range checks in the vendored `peerjs.min.js`, not assumed. The guest therefore received nothing, declared the host away after `MP_JOIN_STALE` (6s), and looked exactly like a connection failure. It now sends `null`, which round-trips correctly: the guest's `tbBudgetLeft()` maps `null` back to unlimited. Local use of `Infinity` is still fine and deliberate — only the wire can't carry it.

Two things made this invisible. `JSON.stringify` renders `Infinity` as `null`, so it never appeared in any log or state dump. And both send wrappers swallowed with a bare `catch(e){}` — so a payload that could not be encoded killed multiplayer outright while every visible signal still said "connected". `mpSendAll`/`mpSendInput` now report through `mpNoteSendFault`, which logs `MP FAULT` once per distinct message. Same bargain as `RENDER FAULT` and `TB FAULT`: recover, but say so. (Ian's error arrived *uncaught* rather than swallowed because BinaryPack packs asynchronously, so it escapes the synchronous try.)

**2. `tbPlannedAimA is not defined` — every aim drag in turn-based threw.** The rework replaced WEGO planning with a small compat-shim block (`tbHasPlan`, `tbPlannedHex`, `tbSimPlan`, …) but missed two shims whose call sites survived. `_aimBaseA=tbOn()?tbPlannedAimA(S.sel):…` sits at the top of the aim-drag handler, so it fired on contact. Added `tbPlannedAimA` (the chess mode has no scratch plan, so the planned aim *is* the live unit's aim — the exact shape of `tbPlannedHex` beside it) and `tbSeatCanAct` (only `renderGameToText` calls it, so that one broke the debug serialiser rather than play).

A full audit for this class found five undefined `tb*` calls. The other three — `tbSerializePlan`, `tbSimResolve`, `tbSanitizePlan` — are all behind `tb.phase==='plan'` guards in `tickShotClock`, `tbExpireSimRound` and the `tbready` arm, and the host only ever sets `'active'`, so they are unreachable. Left in place deliberately; noted here so the next session doesn't re-derive it.

Verified: host+guest over a real PeerJS connection, host enters turn-based, guest mirrors phase/round/turn/seat with snapshot age ~90ms and zero faults (before the fix: nothing transmitted at all). 40 snapshots scanned across 400 frames of live play contain no unpackable value. Aim base evaluates finite in turn-based; `renderGameToText` runs again.

## 2026-08-16 — Build 260: the multiplayer heartbeat no longer rides the animation frame

Everything keeping a room alive — the host's ~11Hz snapshot broadcast, the guest's 2s ping, stale-connection reaping, peer reconnect, re-hosting a destroyed peer, and the 10s room-record save — lived inside `loop()`, which only runs when `requestAnimationFrame` fires.

The liveness half already carried the note *"LIVENESS on WALL CLOCK (never frame-dt: a throttled tab or dropped-frame device must not starve its own pings and get reaped while healthy)"*. That guarded the **clock it reads** but not the **driver that runs it**: when the host's page stops getting frames, the wall-clock check never executes at all. So a host whose window is behind another, occluded, or in split view goes completely silent, and a guest in a perfectly healthy room times out at `MP_JOIN_STALE` (6s) and reports the host away.

All of it now runs from one `setInterval(mpTick, 90)`. `loop()` carries no multiplayer at all. This is also what the file's own rule already asked for — `performance.now()` is for budgets, and CLAUDE.md lists "MP liveness and timeouts" as exactly that, so a wall-clock timer is the correct driver rather than an added layer. The vestigial 250ms home-screen branch went with it: it shared the `mp.syncMs` accumulator with the 90ms one, so it had been dead for as long as the 90ms line has sat outside the `onHome` guard.

One self-inflicted detail worth recording: the first cut kept an elapsed-time gate inside `mpTick` (`if(now-last>=MP_TICK_MS)`). That beats against `setInterval`'s own drift — a tick landing at 89ms fails a `>=90` test and waits another full period — and **measured 7Hz against the old 11Hz**. The interval is the cadence; the gate is removed.

Verified: with `requestAnimationFrame` hard-killed on the host so `loop()` executed **zero** times, a guest held a live connection for 22s at 14–81ms snapshot age, no "host away", zero faults. Visible-and-running measures 11Hz, matching the previous loop-driven rate exactly.

**What this does not fix:** a fully suspended iOS app, where timers stop as well. Nothing in JS survives that. It stays covered by the `away` beacon in the `visibilitychange` handler ("Host switched apps — holding your seat…") and by `mpResume`/`mpRejoin` on return.

## 2026-08-16 — Build 261: turn-based kept throwing your selection away

Ian: *"How come it always goes back to the rifleman selected when that's not what I want?"*

`tbBeginTurn` re-selects a piece every turn with `S.sel=tbPickSeatSel(seat)`. That is meant to restore the piece you were last using — `tbSeatLastSel[seat]` — and only fall back to `tbOrderedUnits(seat)[0]` when there is nothing remembered. `tbOrderedUnits` sorts your living troopers by screen x and returns the **leftmost**, which for his squad is the rifleman.

Nothing ever wrote the memory. `tbRememberSeatSel()` had exactly one caller left — `tbGuestBeginPlan`, which is dead WEGO code gated on `tb.phase==='plan'` that the host never sets. Its real callers had lived in the WEGO round-transition functions the chess rework replaced. So `tbSeatLastSel` was permanently `{}`, the fallback fired on **every** turn, and the selection snapped back to the same trooper no matter what you picked.

Fixed by calling `tbRememberSeatSel()` at the top of `tbEndTurn`, while `tb.seat` is still the outgoing seat and `S.sel` still that seat's piece — which is exactly the contract the function was written for. It is guarded on `units[S.sel].team===tb.seat`, so the AI assigning `S.sel` to its own pieces during its turn only ever records against the AI's own seat and cannot corrupt yours.

Verified: picked the burst (neither the leftmost default nor the previous pick), passed, let the AI take its turn, and the burst was still selected on the way back — `tbSeatLastSel` reads `{"0":2}`. Previously this was the leftmost trooper every turn.

**Still open, deliberately not changed here:** during the opponent's turn the board is still scoped to your leftmost trooper rather than the piece you picked, because `tbBeginTurn` re-selects for the incoming seat regardless of whose it is, and turn-based fog is scoped to a single piece. Your own turn now restores correctly; the waiting view does not follow yet.

## 2026-08-16 — Build 262: real-time mode was broken outright, which is what "happened to Breach"

Ian: *"Also, what happened to Breach?"*

Nothing happened to BREACH. It is intact and works: verified on a hand-built cluster — two troopers shoulder to shoulder against two adjacent walls — the cluster is detected, the radial ring offers the BREACH wedge, `doBreach` fires, and both walls go from standing to open.

What actually happened is that **real-time mode could not start at all.** The chess rework deleted `myOrderedUnits()` and left three live call sites behind it: `startWave()` (line 2052, so *every* real-time match), the trooper cycling keys, and the 1–9 number-key selection. Starting a real-time battle threw `ReferenceError: myOrderedUnits is not defined` immediately. BREACH is real-time only, so from the player's side the mechanic looked like it had been removed — the mode carrying it was dead. Restored verbatim from b257.

**BREACH remains real-time only, by design and unchanged.** `ringActionsFor` opens with `if(tbOn())return out;` and the dock's BREACH button sits in the non-turn-based branch. b255 shipped it that way and explicitly held turn-based breach for a second pass. That part is not a regression; it is simply still on the list.

**The correction that matters more than the fix.** When `tbPlannedAimA` turned up in build 259 I said I had audited "the whole class" of called-but-undefined functions. I had not — I audited identifiers beginning with `tb`, because that was the failure in front of me. `myOrderedUnits` is the same defect, it was sitting in the same commit, and it broke a larger surface than the bug I did catch. The audit is now prefix-free and run against every identifier, with the candidate list resolved at runtime via `typeof` rather than by regex alone (regex over this file yields ~195 candidates, nearly all prose from `//` comments and CSS function names — `rgba`, `translateX`, `calc`; runtime resolution cuts it to the real handful).

Full current status of that class: `myOrderedUnits` fixed here; `tbPlannedAimA` and `tbSeatCanAct` fixed in 259; `tbSerializePlan`, `tbSimResolve` and `tbSanitizePlan` remain undefined but sit behind `tb.phase==='plan'` guards the host never sets; `renderTrooperDock` is undefined but both its call sites are `typeof`-guarded, and it never existed in b257 either, so it is dormant rather than broken.

Also carries build 261 (selection no longer resets to your leftmost trooper every turn), which was committed but never deployed.

## 2026-08-16 — Build 263: armour and body shards come back to turn-based, one hit deep

Ian: *"I think we should add back the armor and the body shards, except make him weaker. I don't know; it should take two shots and a body shot."*

The chess rework had `damageUnit` short-circuit on `tbOn()` straight into `captureUnit` — one hit, dead, no armour, no shards, no facing. That gate is gone, so turn-based runs the same three-layer model as real-time: plate → inner body shard → core. **Facing and flanking matter again**, because which plate you meet is geometry, not a roll.

Thinned to his spec rather than reused at real-time weight. All three layers read through single functions, so one edit each covers ring init, repair and the renderer:

- `ringMaxHp()` → `TUNE.tbPlateHp` (1) in turn-based, real-time keeps `ringPlateHp` (6)
- `bodyShardHp()` → `TUNE.tbBodyHp` (1), real-time keeps `bodyShardHp` (3)
- the core is `u.hp`, seeded from `UNIT_HP` (3–6) **before** the mode is chosen, so `tbStart` re-seats it to `TUNE.tbCoreHp` (1) and re-seats any ring already built at real-time plate HP

All three are real sliders in the FEEL DIALS panel, not baked constants — the point is that Ian tunes the number, not me.

Measured, six different approach angles, fresh match each: **3 shots to kill, every time** — plate, body shard, core. Real-time is provably untouched in the same run: plate 6, body 3, core 4, 10 shots.

One honest note on "always 3": that holds while every layer is 1 hit deep. Raise any dial and the count becomes geometric rather than fixed — a fresh angle meets a fresh plate — which is the whole reason the shard model is worth having over a hit-point bar. The first measurement in this session read 4 because it reused one match across angles and the free-spinning bearing had already presented a second plate.

## 2026-08-16 — Build 264: retune, because "a little weaker" is not one third as tough

Ian on 263: *"I wanted it to kind of be like real time, just a little weaker, so I'm surprised it mattered."*

Fair. 263 shipped turn-based at 1/1/1 — **3 shots to kill against real-time's 10**. That is not a little weaker, it is a different game, and I got there by treating "two shots and a body shot" as a literal target count and fitting the dials to produce exactly three. The brief was a *relationship* to real-time; I optimised for a number.

Measured shots-to-kill, five approach angles per setting, fresh match each:

| plate/body/core | shots |
|---|---|
| 1/1/1 (shipped in 263) | 3–4 |
| 2/2/2 | 5–7 |
| **3/2/3 (now default)** | 6–9 |
| 4/2/3 | 7–11 |
| real-time 6/3/4 | 10 |

Default is now **3/2/3**. Sliders unchanged, so the number stays Ian's.

Worth recording: the spread widens as the layers thicken — 1/1/1 is a flat 3–4, while 4/2/3 ranges 7–11. That is the shard model doing its job, since a thicker plate makes *which* plate you meet matter more. The "always exactly 3" that 263 measured was not stability, it was the model being squashed until geometry stopped counting.

## 2026-08-16 — build 266–268: battle setup rework, and the 1.0 listing actually filled in

**Battle setup is one screen.** The wizard's three steps (Format / Squad / Arena) collapse into
Game → Teams → Squad → Play, with seats, AI skill, teammates and walls in Advanced. The order is
the point: `newGame()` lets the OBJECTIVE overrule format, mode and tempo, so asking for teams
first meant the second thing you picked could silently throw away the first. That was a real bug —
Rover and Turn-based could both read as selected while the mode had already been coerced to
teleport, because `applySetupChange` only re-rendered for format and squad. It re-renders on every
change now, and a row the objective forbids is not drawn at all rather than drawn stale.

**The cards animate.** New `SETUP_ART` block: each card is a small canvas running a diagram of what
it selects. Team cards put one pip per squad on the corner it spawns on and blink at 1 Hz, one
ALLIANCE group per beat — so 1v1 alternates, 2v2 blinks allies together, 6-FFA chases the ring. The
pattern is derived from `FORMATS[].ally`, not hand-written per card. Squad cards paint the whole
squad ONE colour that cycles the teams in play (a squad is one team; class is carried by the
silhouette). It runs on its own rAF off `performance.now()` — deliberate, documented in the block
header — and self-heals: the loop stops the instant `sheet-open` is gone, by any path.

**Baked, per Ian:** tempo is always Fast (picker gone, CTF's pin to Normal gone with it) and blast
knockback is no longer a choice. `rrRoundS` was measured at Slow, so Rover rounds now run shorter
than that dial's own comment claims. **Renamed:** "Red Rover" → "Rover" everywhere, and the
objective card reads FLAG RAID, which is what `objectiveLabel()` always called it.

**Music trimmed 97MB → 27MB** — one variant of ten songs. Most of the download was duplicate Suno
takes of the same track.

**Three live-match fixes (268).** Turn start no longer yanks the selection onto a remembered
trooper (it keeps yours, or selects nothing). New `zoomCalm` dial stops the camera re-zooming for
every tiny reframe — measured, 20s of sub-threshold jitter now produces exactly 0 drift.
`wreckTarget()` divides by alliance count instead of sitting at a flat 21 (2→21, 3→14, 4→11, 6→7);
a 4-way had run ~900 turn-based rounds with the top score on 14.

**NOTE on match length:** the target was only half of it. Turn-based defaults are plate 3 + body 2
+ core 3, i.e. eight hits through the SAME facet to kill, and shots scatter across facets. Ian's
match scored ~1 point per 26 rounds. The three `Turn-based —` dials are the lever.

### App Store 1.0 — the listing is filled in
Went from 11 blockers to 1. Age rating declared honestly (cartoon violence Infrequent/Mild → 9+,
was NONE → 4+), content rights declared, Pro IAP given its $3.99 price schedule, en-US
localization and App Review screenshot, description/keywords/promo/support+privacy URLs pushed,
categories and copyright set, review contact + phone filled in, build 268 attached, and 10 fresh
screenshots (5 iPhone 6.9", 5 iPad 13") shot off 268. **Only the App Privacy questionnaire is
left, and it is web-UI only.** Nothing has been submitted for review.

**`fastlane deliver` DOES NOT WORK on this app's first version** — it dies in
`Spaceship::ConnectAPI::Models.parse` with `[!] No data`, and the standalone `deliver` CLI has no
credentials at all ("Unauthorized Access") because the lanes are what build the api_key from
AuthKey.json. The whole metadata push therefore goes through the ASC REST API directly. Two traps
found doing it: `whatsNew` is rejected on a first version (409 STATE_ERROR — there is no previous
release to describe), and `/v1/apps/{id}/builds` does not return `processingState` in its default
fieldset, so filter builds via `/v1/builds?filter[app]=…` instead. A `ship_metadata` lane was added
to the Fastfile for the screenshot staging, but **`app/ios/` is gitignored — that lane is not in
version control and will vanish if the Capacitor project is regenerated.**

**Simulator note:** WebDriverAgent would not start on an iPad Pro 13 (M4) sim on either the 26.5 or
27.0 runtime; an iPad Pro 13 **(M5)** on 26.5 worked. Separately, the first synthetic tap after
`simctl launch` gets eaten and backgrounds the app on every device — relaunch and tap again.

## 2026-08-17 — build 269: seats, colour, and a per-team dev sheet

**Seats came back out of Advanced.** Filing it there in 266 was wrong — Ian couldn't find how to
set which teams are AI. Who you're playing against isn't a set-once-and-forget toggle.

**Local colour pick.** A "You are" row under Seats, six swatches. Stored as a PALETTE index and
applied by swapping onto seat 0, so `_pal` stays a clean permutation (`applyPalette` rejects
anything else) and `SIT_COL` rebuilds with it. Re-seated at the top of `newGame()` before anything
reads `COLORS`. Hidden in multiplayer, where colour is claimed from the lobby pool and rides the
host snapshot. This is the follow-up the 2026-08-08 shuffle-revert comment said was coming.

**Per-team loadouts, dev only.** `DEV_SQUADS[team]` overrides `settings.squad` per team, so
asymmetric matchups are askable for the first time; absent means nothing changes. Sheet lives in
the experiments panel, not `CONTROL_GROUPS`. **Indexed by TEAM, never by position in `deployTeams`**
— those diverge as soon as Zomboids skips a seat. It persists in localStorage, so the rule summary
flags an active override in amber.

### Simulation: harness built, and it found two blind spots before it found anything else
Both failures **look like a clean null result**, which is why they're worth writing down.
1. `updateSim()` does not advance `GT` — `loop()` does. Driving updateSim alone freezes the game
   clock, so reloads never finish and nobody fires: 20k steps, zero casualties, every matchup a
   "perfect draw". Advance `GT += dt` per step.
2. Alive-counts are blind to a resolved round, because a wipe runs `finishWreckRound` →
   `wreckNextRound` and **revives everyone**. Count `rt.wreckRound` / `S.score` instead.

Also: `u.al` is a bitmask of destroyed shards, not a damage counter — sum it and you get ~10^7.

**Result:** real-time 1v1 trios reach first contact ~40s and complete a Wreck round in ~130s
banking ~7 points (so 21 ≈ three rounds), but variance is enormous — one seed completed a round in
130s, another completed none in 300s. That spread swamps any class-vs-class signal, so loadout
balance is **not measurable this way at current lethality**. Same conclusion as the 268 match-length
work, reached from the other end.

## Build 271 — being shot makes you alert, breach follows through, and the board has ears

Three asks from Ian in one pass (2026-08-17).

**1. "When a trooper gets shot ... it should know the direction it was shot from and look and
inspect that direction."** The knowing half already worked — `damageUnit` has stored
`lastThreatHex`/`lastThreatShooter` and pinned facing for a long time. The *inspecting* half was
blocked by exactly one line in `scanSweep`: it bailed to 0 while `underFireMs` was live, on the
reasoning that "being shot at points you at the threat; that outranks looking around". Half right —
the pin is correct, but bailing made the pin the WHOLE reaction: snap to one exact hex, stare dead
still for four seconds, resume idling. Measured before/after at `scanPanPct=0`: **0° of sweep under
fire → 28°** (calm is 14.8°). The two never conflicted, because `scanSweep` returns an OFFSET that
the easing block adds to `aimAngle(u.facing)` — the body holds the threat bearing while the eyes
work the ground around it. Stun still bails (rocked = frozen). New dials `searchArcMul` (1.9) and
`searchPeriodMul` (0.55). Cannot touch a hand-aimed trooper: `focusSource==='user'` still returns 0,
so b237 is intact — Ian confirmed he was watching AI + his uncommanded squad.

**2. Breach follow-through.** Four separate defects, all confirmed:
- *"They don't even look the right way"* — the code took `interior[0]` and `interior[last]` under a
  comment claiming each breacher took "the hex furthest from the other's side". But `interior` is a
  **BFS flood in ring order**, so the last element is just the deepest hex straight ahead. Both
  breachers stared down the middle. `breachPosts()` now projects every interior hex onto the axis
  perpendicular to the breach and hands each breacher the extreme on its own side — verified, the
  two posts land at lateral signs −1 and +1.
- *Handedness* — nothing ever touched `u.hand`. `breachHandFor()` picks the shoulder whose barrel
  bends AWAY from the wall being hugged (ground truth: `gunBendFacets`, 'R' bends clockwise).
- *"Ready to suppress"* — breachers now actually suppress into their arc on the blow.
- *The cut* — the wall no longer vanishes on the press. Both breachers burn lasers into their own
  wall hex for `TUNE.breachCutS` (1.2s) and only then does it blow. **Interruptible** (Ian's pick):
  killing, stunning or displacing either breacher kills the breach — both verified, wall stays up.
- *Stun* — `TUNE.breachStunS` = **3s**, anyone against an opened wall, verified at exactly 3000ms.
  This deliberately departs from the "all stuns are one 2s dial" rule of 2026-08-13; his newer
  number wins and gets its own dial rather than dragging every other stun up with it. The breaching
  chain is exempt — stunning your own stack as it files in would gut the follow-through.
- The cut rides `mpSnap` (`brc`), `t0` rebased like `animT0`. Host-only tick, guests only draw.

**3. Noise — the board has ears.** New system; there was no hearing mechanic anywhere in the file.
`emitNoise(hex,radius,src)` on every march step, every dash arrival, every shot (from the SHOOTER's
hex), and a breach (heard 3 hexes further than a gunshot, by both sides). Ian chose **rough bearing
with error** over full acquisition: a heard noise sets `noiseHex`/`noiseMs` and **never touches
`u.seen` and never sets `u.watch`** — verified `seenLeaked:false`. They turn, they search that
ground, and they still have to spot you with their cone before a round comes back, so the
no-sixth-sense rule survives intact. Error scales with distance (near = near-exact, edge of earshot
= the full `noiseErrHex`), which is what keeps flanking alive against an alerted enemy. Only the
other side hears you; a hand-set aim is never stolen; a real sighting and a real incoming round both
outrank it.

**Verification** was in-browser against the live build, not a headless sim harness (which has the
two blind spots logged above). 7 draw frames across the cut's whole lifetime including the MP-applied
shape and a dead-breacher frame: zero render faults. MP payload scanned for non-finite values (the
b259 BinaryPack trap): clean.

**Post-review fixes (same build).** Two things a review pass caught before upload:

- **The breach stun exempted the wrong set.** It exempted `men` — the chain `breachChain()` walks —
  but that function filters on `v.team!==team`, i.e. EXACT team. In co-op (`4-2v2`, `6-2v2v2`,
  `zomboids`, all of which map two team numbers into one alliance) your partner sits on a different
  team number in the same alliance, so **every co-op breach would have frozen your own partner for
  three seconds** — the exact broken-follow-through this batch exists to fix. Now exempts by
  `allyOf`. Verified in `4-2v2`: ally (team 1, alliance 0) takes 0ms, enemy (team 2, alliance 1)
  takes 3000ms. Same defect shape as the b155 co-op "bullets stop" bug — exact-team gating where
  the rule is alliance-based.
- `brc` is falsy rather than `[]` when no cut is in flight, so the idle case costs nothing on a
  snapshot that ships ~11x/second.

**Noise perf, measured rather than assumed.** The worry was that `emitNoise` on the fire path is an
O(n) scan per round, and a volley is several rounds. Measured in-browser: **0.38µs per emit at 12
units, 4.09µs at 160**. A 3-round shotgun volley at horde scale is ~12µs against a 16,667µs frame
budget — flat. Left per-round rather than pre-optimised to once-per-volley; if a horde wave ever
does show up in the SIM number, that is the cut to make. Hordes are already skipped as listeners.

**Known, deliberate:** `breachHandFor` overwrites `u.hand` without the `focusSource==='user'` guard
used everywhere else in this batch — Ian explicitly asked for the automatic switch to the correct
outside gun, so the auto-flip is the feature. And movement noise emits per march STEP, so a 6-hex
march leaves a trail of pings rather than one, each refreshing the hold.

## Build 272 — the ring kills you, and nothing stops to tell you about it

Ian: *"The regroup ring that pauses everybody shouldn't just knock you in, which it used to do,
tossing you across the map. It should kill you if you're on the ring, and there shouldn't be a
warning. The only warning should be the orange blinking ring on the outside, but you should be able
to play through. Nothing changes except that if you're on the edge when the hex blows up, you die,
fall off, or whatever. There should be no breaks or regroup period during that time."*

**The cascade and the pause were the same event, and that was the bug.** `cascadeActive()` read
`rt.phase==='regroup'`, so the ring could only fall while the sim was frozen, movement was locked
and a Ready gate was on screen. The pause was doing the teaching and the ring was doing nothing:
whoever it caught got scrambled one hex inward and lived. Two earlier models both refused to let it
be dangerous — the original point-reflected a caught trooper through board centre (read as a random
teleport bug, 2026-07-29), its replacement added the "ring never kills outright" safety.

Now: the collapse rides its own clock (`rt.cascading`/`rt.cascMs`) inside the live combat tick, the
phase never changes, and standing on the ring when it goes is fatal. Ring deaths route through
`captureUnit` with `shooterIndex -1` — the single death chokepoint, so the event feed, flag drop,
occupancy index and wipe check all fire as they do for a shot kill, and no team is credited because
the board did it. New `rollWave()` turns the wave over without touching running, orders or aim.

**Deliberately unchanged pace.** `cascadeDur()` is the same 15s-tightening-2.5s-per-shrink-to-a-6s
floor curve `regroupDur()` always used, and the warning lead stays 15s — both now dials
(`TUNE.ringCollapseS`, `TUNE.ringWarnS`) rather than re-guessed numbers. The ring falls at exactly
the speed it always did; only the pause and the lethality changed.

**Three things that would have broken silently:**
- `shrinkArmed()` needed `||rt.cascading`. The wave clock resets to 0 when the collapse starts, so
  the `(waveMs()-phaseMs)<warn` test flips false and **the orange blink would have switched off at
  the exact moment the ring began blowing up** — extinguishing the one warning Ian allows.
- `finishCascade()` is the only place `rt.shrink++` happens and it was reachable only via
  `startWave()`, which the shrinking objectives no longer call at a wave boundary. Without
  `rollWave`'s collapse ending in it, the same ring cascades forever.
- `rt.cascading`/`cascMs`/`cascDone` ride `mpSnap` now. Only the host simulates, but every client
  computes `fallenRing`/`liveRadius`/`warnRing` locally — the cascade used to be derivable from
  `phaseMs+shrink`; on its own clock it is not, and an unsynced guest stands on deleted hexes.

**Measured, not assumed.** `tools/test-ring-collapse.js` drives a full AI-vs-AI TDM match to
completion (seeded, GT stepped by hand because `updateSim` never advances it): 6 collapses, shrink
commits exactly once per collapse, 5 ring kills all reaching the event feed, **0 regroup ticks, 0
paused ticks**, 0 unit-ticks alive on a fallen hex, warning ring lit every collapse tick, match
terminates. Scenario B proves zomboids/ctf/raid keep their regroup and never cascade. Scenario C
puts a real human seat mid-collapse and pairs every reading against a no-collapse baseline: reach
15→15 hexes (movement fully available), never frozen, no banner, no Ready gate, sim running, and the
blink count drops 42→39 as hexes fall.

Two fixes fell out of the measurement: the collapse now ends **on the last hex rather than on the
clock** (`cascadeCount` spreads the ring over len+1 slots, so ~350ms per collapse ran with the whole
ring already down and `shrinkArmed` true with nothing to blink — 102 ticks measured), and
`warnRing` excludes already-fallen hexes (the draw loop tests it first, so a half-collapsed ring was
painting as fully intact). `fallenRing` moved from an O(ring) `indexOf` to a Set — it now runs in
live combat inside every `canStand` in AI scoring and three draw loops per frame, not in a frozen
regroup.

**Camera:** the `viewCamera`/`stepCamera` regroup freezes go dead in TDM because TDM no longer has a
regroup. Ian filed three reports about camera motion during the collapse; live combat legitimately
tracks the squad, so this is deliberate, not an oversight.

**Open question for Ian:** the in-match tip lives inside the regroup toast, so TDM/Wreck no longer
shows tips. Not replaced with a collapse-time toast on purpose — that would be exactly the warning
he asked to remove. Zomboids/raid/ctf still show them.

## Build 273 — a network event must never execute a squad

**A bug 272 introduced, caught in review before Ian played it.** 272's `enterRegroup()` opened with
`finishCascade()` so a regroup entered mid-collapse wouldn't strand a half-eaten ring. But
`finishCascade()`'s remainder loop runs `hexFalls()` over the rest of the ring — and `hexFalls` now
KILLS. The only caller that reaches there mid-collapse is `mpMigrateReform()`, so **a host dropping
during the ~15s collapse window instantly executed every trooper still standing on the ring.** The
wave-end branch can't hit it (`!ringShrinks()` there, so `cascadeActive()` is false), which made
migration the single path and the fix clean.

`enterRegroup` now ABANDONS a collapse in flight rather than resolving it — drop the flags, don't
commit `rt.shrink`. The ring reads whole again, nothing strands, the next wave-end re-collapses it,
and deaths that already happened during live play stand. Migration's own premise is landing on a
boundary that *resets* the fields a regroup resets; killing squads is destruction, not a reset, and
before the lethality change that same path slid them inward.

Scenario D in `tools/test-ring-collapse.js` is the regression: park a living trooper on a
not-yet-fallen hex of a live collapsing ring, call `enterRegroup()` (exactly what a host drop does),
and assert nobody died, the ring reads whole, and the shrink stayed uncommitted.

**Also hardened the shrink-commit assertion.** It was `shrinkIncs === cascadeEnds`, which failed
once a Wreck round happened to close mid-collapse — `wreckNextRound` legitimately clears the flag
without committing a shrink. Every collapse end is now *classified* as committed / ended-by-round-
reset / unexplained, and `unexplained` must be 0. That is the assertion that actually catches
"doomedRingR() never advanced and the same ring cascades forever"; the old one was just noisy.

**Fairness, measured rather than assumed** (reported by the test, deliberately not asserted — these
are feel numbers): across a full match, **11 of 14 ring kills had an open inward hex** and **10 of 14
had 3s+ of orange warning underfoot**, with `moveCooldown` 0 in almost every case. Two victims had
been standing on a blinking hex for **18 seconds**. So the ring is not killing trapped troopers, it
is killing bots that never re-planned: `warnRing(h)` gives `sc-=40` on *destination* scoring, so a
bot already in a good firing position has no trigger to leave the ground about to vanish. Under the
"AI is the reference implementation" rule that is an AI defect, not a difficulty setting — flagged
for Ian rather than fixed here, because how hard a bot should flee is a feel call.

**Verified visually on the real frame loop**, not just `updateSim` (headless Chromium throttles rAF;
the existing tests all drive the sim by hand, which is why this needed
`--disable-renderer-backgrounding`). Mid-collapse at 18/42 fallen: the gone arc is fully dark, the
surviving arc still blinks amber, combat clock running at 84s, no banner, no Ready gate, tracers and
fire lanes live, and "Rose Rifle goes down with the collapsing ring" in the feed.

**Pre-existing, not from this batch:** `#eventFeed` and `#phasePod` overlap (both anchored x=10,
y≈8). Confirmed by giving both builds identical feed content — byte-identical rects on each. This
change only makes it *visible* more often in TDM, because the wave rollover adds a feed line where
there used to be a regroup banner. `tools/test-turn-simultaneous.js` and
`tools/test-shape-sheet-ports.js` also fail on main, identically before and after this change.

### Settled: the ring teaches itself, no tip replaces it

The open question from 272 is closed. Ian, 2026-08-17: *"people will realize once they die and if
they dont learn, they will eventually."*

So TDM/Wreck showing no in-match tips is the ANSWER, not a gap to patch. Dying on the ring is the
lesson, and the orange blink is the whole curriculum. **Do not add a collapse-time toast, a "get off
the edge" banner, a first-death hint, or relocate the regroup tip into TDM** — every one of those is
the warning he explicitly removed, re-entering through the tutorial door. The event-feed line is the
most that belongs there, and it reports rather than warns.

Zomboids/raid/ctf keep their regroup and therefore keep their tips; that is incidental to their
having a between-waves beat at all, not a decision to show tips there.

## Build 274 — bots were never asked whether to leave the collapsing ring

Ian, after seeing the 273 fairness numbers: *"Yeah, code it."*

**The cause was not the scoring, and not the plant bonus.** The obvious suspect was arithmetic:
`score()` docks a warning hex `-40`, but `stay` adds `+45` for having a firing lane, so a dug-in
trooper would net `+5` to stand on ground about to vanish. Measured: **wrong**. Of 173 planning calls
made for a bot standing on the collapsing ring, **not one** of the hold decisions had a lane
(`heldWithLane: 0`).

What the instrumentation actually found: **145 of those 173 calls returned at the very first line of
`aiPlanUnit`**, the fire-and-movement bounding gate. `noPaths: 0` (11–12 hexes always reachable),
inward neighbours open 245 times against 50 blocked, **zero** blocked by zone-of-control, and when
the planner did reach its scoring it moved **28 times out of 28**. The `-40` ring penalty works
perfectly. It just never got a vote. Bots were not choosing to die on the ring — they were never
asked.

**`boundHeld`'s own comment was wrong.** It claims *"It cannot deadlock ... nobody is ever refused
permanently, only asked to wait a beat."* True of any single beat, false over a match: the gate is a
race, not a queue, with no aging. At `boundFrac .3` / `boundRange 4`, a knot of three holds whenever
ANY one neighbour is moving — and bots are almost always moving — so a trooper that keeps losing the
race starves. Measured worst case: **89.8 seconds** without a single re-plan.

That also silently voided a rule Ian already asked for. The anti-staleness check (`aiIdleMaxS`, his
literal "they should never sit for more than 10 seconds", 2026-07-31) lives at the BOTTOM of
`aiPlanUnit` — the bounding gate returns long before it, so for any trooper standing in a crowd the
10-second rule was unenforceable.

**Two exemptions, both on the existing gate line**, alongside the carrier/runner exemptions already
there for exactly this reason:
- `_onDoomedGround` — standing on a hex that is counting down to nothing. Same class as a carrier:
  waiting for a bounding slot is how you stall forever, except here stalling is fatal. It frees only
  the DECISION; `score()` still has to like the destination, so it buys no free advance.
- `_stale` — hoisted from the bottom of the function so a starving trooper is let through. Restores
  the 10-second rule; bounding still governs everyone who is not starving.

**No new dial, deliberately.** The fix was removing a gate, not choosing a number — there was no
value to guess, and `-40`/`aiIdleMaxS` were already right.

**Measured A/B, 4 seeds per build, march-mode TDM to completion:**

| | b273 | b274 |
|---|---|---|
| max idle while on the ring | **89.8s** | **9.8s** |
| max time on doomed ground | 25.8s | 10.3s |
| unit-ticks spent on the ring | 7001 | 3801 |
| ring kills with 3s+ warning | 9 | **3** |
| ring kills | 12 | 10 |

The 89.8 → 9.8 is the 10-second cap finally being enforced. Total kills barely moved, but their
CHARACTER did: the ring now kills troopers caught out, not troopers loitering — which is the whole
point, since the ring is supposed to punish bad position, not bad planner plumbing.

**Note for whoever touches bounding next:** this fix exempts two cases from the starvation, it does
not fix the starvation. `boundHeld` still has no fairness or aging, so a non-stale trooper in a busy
knot can still be skipped many times in a row. The 10s staleness override now bounds the damage at
10 seconds instead of unbounded, which is why this was left as the smaller change.

Test assertion corrected too: `finalCascading === false` was over-strict — a match can legitimately
end mid-collapse and the board simply freezes half-eaten on the result screen. Replaced with the
invariant that actually matters, that `newGame()` clears the collapse state so a fresh match does
not inherit it and start eating its own outer ring.

## Build 279 — turn-based teaches the game it actually is now

Ian: "polish turn-based and make sure everything is clear for the user who uses it for the first
time, and polish some of the 'Oh, I wish I could aim.'"

The whole TB teaching layer still described the retired WEGO pool mode — banner taught "SPENDS 1 /
FREE TO TEAM", coach cards pointed at removed NEXT/READY buttons and showed "∞ LEFT", the top-left
ledger rendered the literal string "0 taken · 0s/all players out" and no action ever logged into it.
All rewritten for chess mode: banner says ONE ACTION / free aim / class movement (rounds 1–2, your
turn only), ledger is a rolling score-sheet across all seats ("Round 3 · Crimson to move", rows
tagged free/turn), dock line is chess truth.

Three real bugs found underneath, all fixed:
- **Permanent stun.** stunUnit queues tbStunTurns=1 but the only decrementer (tbRefreshUnitActions)
  lost its last caller in the chess rework — a surprise-stunned trooper froze for the rest of the
  match. Consume-then-decrement now lives in tbBeginTurn.
- **Shots through walls.** tbExecuteShoot dealt its damage unconditionally; the WALL/BLOCKED label
  was decoration and the AI happily fired non-TAKE lanes for full effect. The executor now enforces
  the ray (host-side, so MP-tamper-safe) and the AI only takes TAKE shots.
- **Aim didn't refresh intel.** tbUpdateIntel ran only at turn boundaries, so aiming straight at an
  enemy still left them unshootable until next turn — the literal "I wish I could aim" complaint.
  tbAfterAim busts that unit's laneHexes soft-memo (150ms staleness window) and refreshes intel on
  every aim commit, so aim → fire works inside one turn.

Aim/fire clarity: tapping an unshootable enemy now says WHY (out of range with numbers / wall /
body in the way / last-known ghost) and spends the tap on a free aim toward them; a fog-hidden
enemy's hex behaves exactly like empty ground so refusals can't be used as sonar. Labels are now
three true words — TAKE (green, fires), WALL, BLOCKED (grey, tap explains) — replacing CLEAR, which
said the opposite of what it meant. "takes X!" is only said on a kill; a surviving piece is
"hits X — armour takes it."

Verified headless (localhost, fresh cb): stun consumed on exactly one turn then recovery; walled
shot refused with zero damage and no tb.busy leak; aim→TAKE inside one turn; AI-vs-AI ran 18 turns /
9 rounds with 15 shots, every one down a TAKE lane, no wedge. Note for future headless TB runs:
a hidden Browser-pane tab freezes rAF AND throttles setTimeout — the turn chain stalling at
"X is thinking..." with document.hidden=true is the harness, not the game.

## Build 280 — the aim you set is the gun that fires

Three live reports from Ian while 279 uploaded, all landed here:

**"I can clearly see this person in my range, but I can't shoot at them."** Two causes, both cut out:
(1) TB target candidacy ran the REAL-TIME hit model (coverInfo: cone, muzzle-port exposure,
partial-cover fractions), which can score a plainly-rendered enemy at zero — right for real-time
dice, unreadable in a deterministic mode. Chess candidacy is now seen + in range; the physical ray
(tbOutcome) is the only other law. (2) A 279 regression: lineFireSpec follows the live hand-aim for
focusSource='user', so the new ray guard/labels tested along wherever the trooper was CURRENTLY
pointed instead of at the tapped enemy — an aimed trooper was refused on everything off its aim
line. tbOutcome now stashes aimA during the preview, and tbExecuteShoot stamps the fired aim onto
the trooper so the drawn cone agrees with the shot.

**"Every person shoots once instead of its allotted shots per trigger pull."** tbExecuteShoot now
fires the whole portVolley — damage per bolt through the same 3-layer model (WEAP.bite keeps the
sniper's single round heavy), visuals staggered on each bolt's own delay, bolts after the kill held.
Class attack power in chess is now the shape-sheet number the player already tunes.

**"When somebody crosses my line of sight when it's not my turn, my trooper should shoot."**
tbReactionShots: automatic overwatch. Any non-suppressing, non-stunned trooper snap-fires a full
volley at the FIRST enemy crossing its sight lane during that enemy's move — judged at the crossing
hex by the same ray, once per trooper per round, no reaction chains, host-side. Knight-jumps are
only catchable at the landing hex. SUPPRESS keeps its dedicated intercept. Symmetric: AI lanes
react to the player identically.

**Off-turn inspection** (the request that opened this batch): tapping your own trooper during any
other seat's turn selects it — the Battleship-scoped vision overlays follow, so you can read each
piece's view while you wait. The selection survives the seat change, and the AI's acting-piece
spotlight no longer steals it. Stun answer: the icy-blue stuttering core IS the stun tell (white
double-blink = just a hit); it reads correctly now that 279 made stuns actually expire.

**Found by the A/B this forced:** the chess AI never re-aimed — a 48-round AI-vs-AI standoff with
every intel check reading seen:false, both squads staring at nothing (chicken-and-egg: see to aim,
aim to see). The AI now spends its free aim every turn — lock on squad-visible enemy, else turn to
a last-seen ghost, else sweep 60°/turn (no sixth sense: intel and ghosts only). Measured: 1 shot in
96 turns before, 16 shots + 5 reactions in ~10 turns after, every shot down a TAKE lane, rounds
wipe and respawn into the next Wreck round cleanly. Target rings also stopped drawing on enemies
the Battleship view isn't rendering (squad intel could ring bodies the screen didn't draw).

## 2026-08-18 · Build 281 — a guest's press must land or say why it didn't (App: b281)

Ian relayed a real-player report: the MP guest on iPhone "has to press every button 4-5 times,"
map orders included. Reproduced/diagnosed live with a desktop host + iOS-simulator guest joined
to a real room. Two mechanisms found, both guest-only, both silent:

**1. The link eats orders during every wobble.** `mpSendInput` was `if(conn.open) send` — a
closed pipe silently ATE the order while the battle UI stayed fully interactive. Observed
directly: guest pressed READY, its own UI flipped to "READY ✓ · WAITING," the host heard
nothing. Every reconnect window (host switches apps, cellular blip, epoch rotation, the
pre-assign gap of a join) turned every press into a no-op that told nobody. Now: orders are
HELD (last press per action+unit wins, readiness never ages out, movement expires at 30s),
a "⚠ Reconnecting — order held" banner names the state, and the assign handler flushes the
queue the moment the seat comes back. Verified end-to-end: a READY pressed on a dead pipe
survived the disconnect + mp-object rebuild and landed on the host after the auto-rejoin.
Seatless presses (myTeam null mid-rejoin — they die before mpSendInput by design) flash
"⚠ Reconnecting to the host…" instead of reading as broken buttons.

**2. iOS never clicks a second finger.** WebKit synthesizes mouse events — and therefore
`click` — ONLY for the first touch of a multi-touch sequence. A button pressed while the other
thumb is on the glass (mid route-drag, or just holding the phone) gets pointer events but no
click: measured on the simulator, single-finger presses on READY went 30/30 while a
second-finger press delivered zero activation. Every DOM control here is click-driven, so for
a two-thumbed player "all of the buttons" go dead. New LAYER 3 in the touch stack: a
non-primary tap that lands AND lifts on the same enabled button (≤14px travel) becomes the
click WebKit refused to make. Primary taps stay 100% native — no double-fire possible. Canvas
untouched (the second finger there IS the aim control).

Ruled out on the way: guest-side DOM churn as a direct tap-killer (guest rewrites ~300 DOM
mutations/s vs the host's 3/s — 16Hz unconditional re-renders from the mpApply tail — but
30/30 realistic-duration taps landed through it on the simulator). That churn is still real
waste on old iPhones; left as a follow-up, not touched here.

## Build 282 — a capture is two, and the horde hides again

Two Ian reports:

**CTF "sometimes three."** Real: since 08-13 kept the flag live after a wipe, the wipe's +1 (written
for rounds that ENDED by wipe, per the 08-01 rule) became a guaranteed bonus on top of the
now-inevitable capture — every wiped round quietly paid 1+2=3. The wipe now scores ZERO: it latches
once per round, counts on the results card (ctf.wrecks), and the event line says "Walk it home
for 2." The ledger only ever moves by the capture's 2 (or 0 on mutual annihilation); first-to-6 is
exactly three flags. Verified headless: wipe → score unchanged/wrecks+1/no double-count; capture →
+2, round resets, wreck latch re-arms. Test gotcha for next time: newGame() alone leaves the
practice-range lobby dummies alive as a third "alliance," which silently skips checkWipe — call
cullLobbyDummies() in any wipe test.

**Zomboid fog, take two.** "Zombies should not be seen outside the cone — I just didn't want them
invisible at the start, like the invincibility, four or five seconds." The 08-13 blanket fog
exemption (never invisible) also X-rayed the whole established horde. Now each zomboid carries an
ENTRY REVEAL: globally visible for its first visionGraceS (~5 s, his existing dial — no new number)
after entering on the outer ring, then it's a normal body under cone fog. Per-body, not per-wave,
because the horde trickle-spawns all wave — entries always announce themselves, the standing horde
can flank through your blind side again. MP guests stamp the reveal clock the first snapshot a horde
slot arrives alive (zBornT rides each client's own virtual GT, which is never synced).

Also: audio is muted in every scripted/simulated run from now on (Ian: "if you're going to simulate
the game, make sure you mute the sound") — TUNE volumes zeroed in browser harnesses, in-game mute
before sim-device runs.

Concurrent-session note: a peer session shipped 281 (guest-press queue work) from this working copy
mid-batch; verified its archive md5 equals its own commit exactly — none of this in-flight work rode
along — and this batch is rebased cleanly on top as 282.

## Build 283 — cone fog is the only zomboid rule, and a wipe resolves the flag round

Two corrections from Ian on 282, same day:

**Zomboid fog, take three.** "Fresh spawns should not be visible. You should only be visible if you
are seen through a cone... before, the round starts, five seconds later they're on us, and we had no
idea, even though we were looking down where they should have been." The 282 per-body entry reveal
over-read his note — what he wanted killed was only the wave-open BLIND WINDOW hiding zomboids from
cones already pointed at their entrance. Now: the horde is under cone fog at all times, fresh spawns
included (hordeRevealed/zBornT removed outright), and the blind-window exemption stays so a cone on
the rim sees them from second zero. Verified both halves headless.

**CTF, third ruling — a wipe ends the round again.** "You shouldn't have to take the flag to a spot
unless it was timed... if you have the flag you get two points. If you don't have the flag, it's
just one point for the wipe." 08-18's walk-it-home-for-2 was homework with nobody left to stop you.
Now the wipe resolves the round on the spot: 2 if an allied hand holds the flag at that moment,
1 without it, mutual annihilation still 0, live-defense capture the same 2 as ever. No stacking is
possible because the round closes with the award. PARKED (his suggestion): a round TIMER as the
alternative that would justify keeping the round open after a wipe. Verified: +1 / +2 / +2 across
three rounds, each closing.

## Build 284 — turn-based move cancel, two-tap staging, 2-burst suppress interrupt, deferred damage, CTF/FFA spawn invisibility, and slingshot aim toggle

Seven improvements from Ian across movement, targeting HUD, overwatch, animation sync, and experimental controls:

1. **Move cancellation & touch drag rules**: Dragging back to origin hex resets route and cancels move cleanly without committing. Releasing on non-reachable hex or off-board cancels move. Two-tap move confirmation in turn-based mode: tap 1 previews/stages the destination with a pulsing confirmation indicator; tap 2 on the same hex commits; tapping elsewhere cancels staged move.
2. **Off-turn inspection & looking**: Tapping friendly troopers off-turn selects and displays their live line of sight. Dragging sweeps view and facing angles off-turn without triggering accidental moves or spending actions.
3. **Unconditional target selection & clean reticle**: Tapping any spotted enemy in range fires unconditionally down the line of fire. Removed deterministic pre-shot spoiler badges (TAKE, WALL, BLOCKED, PLATE, BODY, CORE) in favor of a clean dashed target reticle. Bullets interact organically with walls and obstacles along the physical raycast.
4. **Projectile & kill animation synchronization**: In turn-based mode, damage, armor ring shatter, and unit death are deferred until the bullet tracer physically arrives at the target hex.
5. **Turn-based suppression (lane lock + 2-burst interrupt)**: Suppression is discrete per round/turn overwatch. An enemy entering or crossing any hex in the suppressed lane triggers an immediate 2-shot burst interrupt (double trigger pull with staggered volleys).
6. **CTF & FFA spawn invisibility / round 1 protection**: Initialized spawn protection turns (2 turns in CTF/FFA, 1 default) in turn-based mode so freshly spawned units are invisible and untargetable during opening turns to prevent instant Turn 1 spawn kills.
7. **Experimental manual slingshot aiming toggle**: Added slingshotAim toggle in experiments panel (EXP.slingshotAim). Pulling back from a selected unit aims in the opposing forward direction and releasing past the threshold fires a manual shot.

## Build 285 — alertness tiers: a trooper's reaction speed now depends on its situation

Reaction speed was one flat number for every situation. Difficulty already scaled the
notice/react window (`AI_SKILL.spot`/`.react`), but nothing asked whether *this* trooper
was mid-firefight, on patrol, or caught cold — and difficulty is AI-only besides. Three
tiers now multiply the same two numbers difficulty does: the time an enemy must be held
in cone before it registers, and the reaction beat after it does.

- **ALERT** — in contact, or was within `alertHoldS`. `alertPaceAlert` (0.6) → ~210ms.
- **PATROL** — the default, deliberately left at **1.0x, exactly today's speed**. The spec
  this came from wants patrol at 0.5–1.0s, but the shipped window is already ~350ms and
  slowing it would have undone the faster acquisition harvested in `_ian1`. Ian's call.
- **SURPRISED** — cold **and** (neglected **or** the enemy appeared in the outer arc).
  `alertPaceSurprise` (3) → ~1.05s. Slider reaches 9 so the spec's 1.5–3.0s is dialable.

Symmetric — both sides, not gated on `S.ai` the way difficulty is.

**Neglect is the player-attention axis** (Ian: "if the user's focus was on the other
troopers the neglected trooper's reaction should be slower too"). Moving or aiming a
trooper refreshes its attention fully; a squad order refreshes only half, so ALL SQUAD
cannot keep six troopers permanently sharp. A trooper already in contact is ALERT
regardless, so this never punishes one for being busy. Bots are exempt — their scarcity
is already the `aiCmdMs` command cap.

**Two traps avoided, both measured rather than reasoned about.**
1. The obvious "spotted from outside the front arc" trigger, copying `damageUnit`'s
   `Math.PI*0.6` stun test, **cannot fire here**: `noticeEyeInfo` discards any sightline
   wider than the cone, so `eye.angle` at a fresh spot is at most ~28° (shield) against a
   108° threshold. It would have shipped as dead code. The honest in-envelope signal is
   *where in the cone* the sighting lands — the exact mirror of the dead-centre bonus.
2. The arc threshold was then **swept against 304 real sightings** from 18 AI-vs-AI
   matches. Only 20% of sightings happen while a trooper is cold at all (once a fight
   starts, holding anyone in sight keeps everyone ALERT — correct). At 0.7 the tier caught
   4% of sightings and was effectively dead; **0.35 sits on the median of the cold
   distribution** — 54% of cold sightings, ~11% overall. Verified after the change: tiers
   land ALERT 87% / PATROL 8% / SURPRISED 5%.

Clocks are dt-decremented ms like `underFireMs`, never `gnow()`. `vigilMs` is *derived*
from signals the sim already maintains rather than stamped at five call sites, so no
future contact path can forget to refresh alertness. `attendMs` seeds lazily on first
tick, which covers every spawn path — without it, `attendMs` was undefined at spawn and
every player trooper started **neglected**, i.e. surprised on first contact of every match.

Turn-based is excluded outright, gated on `tbOn()` not `tbLive()` (scanSweep's precedent).
12 direct assertions cover tier selection, the busy-beats-neglect rule, AI exemption, the
TB gate, and both dial-off cases.

Five dials: `alertPaceAlert`, `alertPaceSurprise`, `alertHoldS`, `neglectS`, `surpriseArc`.

## 2026-08-20 · Build 285 — MP guest DOM churn, cut ~25x (App: b285)

Follow-up to build 281's guest-input fix: measured the guest's own render cost while
investigating that bug and found it separately worth fixing. An MP guest's HUD render
tail (mpApply's `ensureSelection();renderSeats();renderScore();renderAP();renderRuleSummary();renderStatus();`,
firing off every ~90ms host snapshot) was rewriting scoreboard chips, the ESPN bar, the
tempo dots, phase label/clock, the pass button, the live-connection pill, and four
banner classes UNCONDITIONALLY every call — measured **~300 DOM mutations/sec on a
guest against ~3/sec on the host**, same visible content, because a JS DOM write fires
its MutationObserver record even when the new value equals the old one (`textContent=`
always replaces child nodes; `classList.add/remove/toggle` always re-serializes the
class attribute at the end, per spec, regardless of whether the token set changed).

Added `_setText`/`_setHTML` micro-helpers and per-function signature/shown-state guards
(same principle as the existing `_dockSig`/`_lobbySeatsHtml`/regroupTip `innerHTML!==_h`
pattern already in this file) to `renderScore`, `renderEspn`, `renderAP`,
`renderLiveIndicator`, `renderMpBanner`, `updatePhaseUI`'s combat-branch writes and its
`regroupBanner`/`setupBanner`/`banner` classList calls, and `lobbyFeedTick`'s off-screen
tick. `renderEspn`'s signature guard also collapsed the double call renderScore+renderAP
were each making on it every single guest tick down to one real write. Measured after:
**~12-19 mutations/sec** on the same guest in the same live combat — what's left is real
content changing (kills, HP, tempo dots), not waste. Verified the caching isn't stale
(forced a kill mid-match, confirmed the guest's scoreboard updated the alive count
correctly) and that solo play and turn-based mode both run error-free through the same
render paths. No behavior change anywhere — only when the DOM gets touched, never what
it shows.

## Build 284 — turn-based move cancel, two-tap staging, 2-burst suppress interrupt, deferred damage, CTF/FFA spawn invisibility, and slingshot aim toggle

Seven improvements from Ian across movement, targeting HUD, overwatch, animation sync, and experimental controls:

1. **Move cancellation & touch drag rules**: Dragging back to origin hex resets route and cancels move cleanly without committing. Releasing on non-reachable hex or off-board cancels move. Two-tap move confirmation in turn-based mode: tap 1 previews/stages the destination with a pulsing confirmation indicator; tap 2 on the same hex commits; tapping elsewhere cancels staged move.
2. **Off-turn inspection & looking**: Tapping friendly troopers off-turn selects and displays their live line of sight. Dragging sweeps view and facing angles off-turn without triggering accidental moves or spending actions.
3. **Unconditional target selection & clean reticle**: Tapping any spotted enemy in range fires unconditionally down the line of fire. Removed deterministic pre-shot spoiler badges (, , , , , ) in favor of a clean dashed target reticle. Bullets interact organically with walls and obstacles along the physical raycast.
4. **Projectile & kill animation synchronization**: In turn-based mode, damage, armor ring shatter, and unit death are deferred until the bullet tracer physically arrives at the target hex.
5. **Turn-based suppression (lane lock + 2-burst interrupt)**: Suppression is discrete per round/turn overwatch. An enemy entering or crossing any hex in the suppressed lane triggers an immediate 2-shot burst interrupt (double trigger pull with staggered volleys).
6. **CTF & FFA spawn invisibility / round 1 protection**: Initialized spawn protection turns (2 turns in CTF/FFA, 1 default) in turn-based mode so freshly spawned units are invisible and untargetable during opening turns to prevent instant Turn 1 spawn kills.
7. **Experimental manual slingshot aiming toggle**: Added  toggle in experiments panel (). Pulling back from a selected unit aims in the opposing forward direction and releasing past the threshold fires a manual shot.

## Build 289 — in-app weapon/trooper stat sheet, retired the standalone balance tools

`tools/balance-editor.html` and `tools/stat-editor.html` were two separate hand-edit-and-paste-back tools for the same `WEAP`/`UNIT_HP`/`AIM_PRECISION` tables, both stale (still referencing `HIT_TABLE`, renamed to `AIM_PRECISION` weeks ago) and redundant with each other. Both deleted.

Replaced with `renderStatSheet()`, a panel appended to the Experiments sheet, wired the same way the shape sheet's `BODYPAT` already works: `WEAP`/`UNIT_HP`/`AIM_PRECISION` are now live objects seeded from `*_DEFAULTS` and merged with a device-saved `STATPAT` override (`localStorage: hsl_statpat`) on every boot. Editing a field in the panel updates the live object and `localStorage` immediately — no rebuild, no copy/paste back into the source — and a reset button clears the override back to shipped defaults. Gated behind `DEV_TOOLS` (already `false` by default), so it never ships live; same ship-safety pattern as the Pro dev toggle. Standing rule going forward: harvest + bake `STATPAT` into the `*_DEFAULTS` tables before shipping, same as `TUNE`.

Verified live in-browser: edited sniper range through the panel, confirmed the change took effect immediately, survived a reload, reset cleared it, and a full battle (deploy → combat) ran clean with no console errors.

## Build 290 — the battle top bar collapses to one quiet row; Rover troopers can move again

Two reports from Ian on a live TestFlight phone, one screenshot: the online turn-based top bar was "layered in tears", and separately "I couldn't move my people" in Rover.

**Top bar.** Measured before touching anything: 10 overlapping element pairs on a 390px phone, with top chrome reaching 161px down the board. Four separately-positioned overlays (`phasePod`, `scorePod`, `espnBar`, the wait pill, plus `tbLog`) each carried a hand-tuned `top:calc(Npx + var(--sat))`, so every past fix added a seventh magic number and re-broke a neighbour.

Shrink first, then merge rows — in that order, because `body.mplive #scorePod{top:96px}` was not decoration: it guarded a real b174 regression where the pod measured 259x69 and *wrapped* in a live room. The pod only lost its extra row after it stopped wrapping.

- score bar: numerals 22px→13px, pips inline instead of a forced second row per team pod, mode+round side by side. **107px tall → 33px, and it stays 33px at 6 teams.** Plate dimmed, not deleted — Ian asked for that bezel on 2026-08-05, and "barely visible" is a shrink instruction, not a delete instruction.
- `.players` setup chips shrunk to match; they are the same readout in setup/regroup and were stacking into the same pile.
- **deleted the `.live-indicator` pill.** It was a third copy of connection state next to the `.epres` dots and `#mpBanner`, and its "WAITING FOR OPPONENT…" sat two lines from the phase pod's "YOUR TURN" saying the opposite.
- SOUND chip → battle-menu row (`mSound`); MAP chip deleted (the menu's Zoom row is the same `cameraMode` toggle). Both clicked and verified after the move, since a relocated control that renders but isn't wired is the exact "present but not wired" trap.
- `DEV_SHAPE_SHEET_SHORTCUT` was still `true` — the PORTS dev chip has been shipping to TestFlight. Now `false`.
- **the espn width cap is row-aware now.** It treated any pod above mid-screen as a horizontal blocker regardless of row, squeezing the bar to its 180px floor — and *that squeeze* is what made each team pod wrap tall. A pod only blocks the bar if it vertically overlaps it.
- `tbLog` and the wait pill now ride the measured pod stack (same pattern `setupBanner`/`turnPhaseGuide`/`eventFeed` already use) instead of static offsets, so this stops re-breaking whenever the bar resizes.

Result, by rect audit rather than by eye: **0 overlapping pairs** across 1v1 / 4-ffa / 6-ffa / 6-2v2v2, portrait and landscape, setup and live.

**Rover movement.** Reproduced immediately: `pathReach` deleted your own deployment-zone cells from the green destination map, and in Rover every trooper *spawns* inside that zone under a 2-hex forced-march cap. Measured at round start, 1v1 Rover: all six troopers lost 4 destinations each; two were left with **2 legal hexes out of 6** — the breakout move, in the mode that is a footrace.

This was the surviving half of the veto retired on 2026-08-14. That pass stopped `setMoveOrder` rejecting the *order* (Ian: "I should be able to [enter my own end zone], but I shouldn't be able to stay there") and left this copy stripping the *destination map*. Its own comment — "BFS finishes first, so deleting endpoints does not make any hex beyond the zone unreachable" — was true and beside the point: the deleted hexes were the only ones inside a two-hex reach.

Deleted it. Camping is already handled by the spawn push-off in `updateSim`, scoped to your own zone — verified it still fires: an idle trooper is nudged out and clears the zone within 500ms of sim time. Reach 2/4/5/2/3/5 → 6/9/9/6/9/9. Swept all 12 mode × objective combinations: no zero-reach anywhere. Turn-based is untouched (`pathReach` returns `tbClassReach` before this block).

`pathReach` has seven AI callers, so the AI can now target its own zone too. Checked for a camp/oscillation loop against the push-off with a 60s AI-vs-AI Rover run: own-zone dwell ≤6% of unit-ticks (the push-off was accepted at 14.4%) and 3 zone flips per unit, which is just leaving spawn at round start. No loop.

**Still open:** Ian also reported not being able to move online. A *seated* guest has normal reach (verified 12/12/5 in TB online), so that is not a reach bug — the likely candidate is the known seatless/reconnect window where orders are held. Needs his mode + host/guest + whether the screen said anything on the press.

## Build 291 — per-trooper actions move to the long-press ring; a third zoom level

Ian, on build 290: "the ui still has the unecessary trooper, supress, hold, on me buttons when they should all be in the long press menu instead" — the same de-cluttering he asked for in 290, one layer further in — plus "the team and map zoom need one more zoom level that pushes in to the team a little tighter with some of the range cut off".

**The dock.** GUARD / SUPPRESS / SPIN / ON ME / HOLD / BREACH and the shoulder flip are gone from the trooper card. What is left in the tray is squad-wide only — ALL SQUAD, DESELECT, REGROUP (PASS TURN in turn-based) — because those act on the squad, not on a trooper, and have nowhere contextual to live.

The long-press radial ring has been the better home for these since 2026-08-03 ("contextual — UI only where you touch") and was already carrying most of them, so this was mostly deletion. Two real gaps had to be closed first, or emptying the dock would have made commands unreachable:

- **ON ME was never in the ring.** Added, behind the same `aliveUnits(u.team).length>1` gate the dock button used.
- **Turn-based had no ring at all.** `ringActionsFor` bailed on `tbOn()`, and its comment explained why: the shoulder flip was TB's only per-trooper action and Ian had removed flip from the ring. That stopped being true when TB gained SUPPRESS and SPIN — both dock-only, both about to be deleted. TB now gets a ring with those two, gated on `tbCanCommand`.

Flip stays out of the ring per Ian's own 2026-08-03 ruling and needs no button: tapping an already-selected trooper flips it, verified at both input sites (`3689` real-time, `4320` turn-based) before the button was removed rather than assumed from the comment.

Because the ring is a hidden gesture, the card now carries a quiet `hold for actions` label where the buttons were, and the Guide's Controls entry was rewritten off the buttons and onto the long-press.

**Third zoom level.** `cameraMode` cycles `team → tight → full → team`. TIGHT is the same squad framing with a smaller collar: the pad around each trooper drops from 2.5 hexes to 1, and the zoom ceiling rises, which is what actually pushes the camera in — the pad, not the cap, is what decides how much dead board surrounds the squad. Range rings crop, which is the trade Ian asked for, so `drawPotentialRange` deliberately keeps drawing in this mode.

Two feel dials rather than baked guesses, per the standing rule: `zoomTightPad` (the collar — the one that moves the feel) and `zoomTight` (the ceiling).

One trap worth recording: `viewCamera`'s turn-based line read `if(tbOn()&&cameraMode!=='team')return tbFitCam()`, so a new squad-framing mode would have been answered with the whole board — the *exact* bug that line was written to fix on 2026-08-04, one mode later. Any future camera mode that frames the squad has to be added to that guard.

Verified live rather than by eye: RT ring = GUARD/SUPPRESS/SPIN/ON ME/HOLD with all three tested actions actually firing (rally count 0→2, `focusSource`→`user`, `rgHold` toggling); TB ring = SUPPRESS/SPIN and opens; **0 `.dact` buttons left in either dock**; zoom cycle measures 1.5 → 2.4 → 1.0 and wraps, and TB reports squad framing for `tight` instead of `tbfit`. No console errors.

## Build 292 — fractured barriers: 12-shard ring around a solid core

Walls stop being one slab with one `dmg` counter. A barrier is now built exactly like a trooper: a **solid core** filling the inner half of the hex (the same `.5` split `shardPieceInto` uses to divide a trooper's outer plates from its inner body), ringed by **12 even shards** on the same rim wedges the being art uses.

Ian's split, in his words: *"It should have half the HP in solid core, and then the rest should be divvied up"* / *"you can make the center whatever the difference is, so you can make each shard even."* So `WALL_SHARD_HP=4` × 12 = 48, and `wallCoreHp()` returns `WALL_HP - 48` = **42**. Total is still exactly **90** — a fractured wall is no tougher or softer than the slab it replaces. The core takes the remainder by derivation, never by a typed constant: change `WALL_HP` and the shards stay even.

**The ring is chipped piece by piece; the core is not.** The core is one solid unit that takes damage as a whole and goes altogether — it is never split into pieces.

**Damage order along a round's line** (`wallHit`, driven by the same ray-vs-circle math the body-collision sweep uses, so a wall and a trooper are hit by the same geometry):

1. entry shard intact → it eats the round
2. entry gone, line crosses the core, core intact → the core eats it
3. entry gone, core dead *or* the line clears it → the exit shard eats it from the inside
4. all three gone → the round flies on to the next wall

**A live core stops every line that crosses it**, no matter how stripped the ring is — so breaking shards opens the *oblique* lanes around the core, never a straight-on hole. Measured: 8 rounds carve an oblique firing lane (one near shard + one far), and a head-on line through that same wall stays cut. From one *fixed* firing position you get a loophole and nothing more — 4 rounds for the near shard, 42 more for the core, after which every further round passes clean through and the wall never falls. Varied fire still levels it in exactly 90 and the hex becomes walkable.

**Cover degrades with the face that got shot out.** `wallFaceIntact(wall, toward)` = half the two shards on your shared edge, half the core: 1.0 whole → .75 one shard gone → .5 bare core → 0 gutted. `coverAt`/`wallsAdj` went fractional; `braced`/`wallAdjacent` now read false only on a genuinely gutted wall. `isBlocked`/`canStand` deliberately untouched — rubble is still unwalkable. This does reach the AI: `coverAt` and `wallAdjacent` feed positioning scores, standoff bands and `tacticalDefense`, so bots will lean off barricades they have shot open.

**Perf, measured rather than assumed.** The naive version rebuilt 744 quads of `Path2D` every frame: **1.45ms construction, ~0.001ms to actually paint it** — the entire cost was construction. `wallArt()` now caches the whole barrier pass, keyed on `_wallGen` (layout + breaks), a new `_wallArtGen` (chip damage), and the radii (zoom/layout). Direct A/B against the old slab renderer at 70 walls: **+1.317ms/frame before caching, +0.084ms after.** The chip-flare still reads `gnow()` per frame off the cached list, so caching geometry does not freeze the animation.

One measured render fix worth recording: at the default zoom `HEXR` is ~20.7, so the band between core and rim is only ~7px. A 2.5px seam stroked on all four sides of every wedge covered the fill completely — the wall read as bare wire and per-shard damage shading was invisible underneath. Seam is now `1.9*(HEXR/32)`, and the chip darkening paints *over* its own seam rather than under it.

`wsh` rides the MP wire as two packed 24-bit ints (12 shards × 4 bits) plus the core — plain finite numbers, never an array and never `Infinity`. `wallSigWire`/`wallSigCell` bump the guest's `_wallGen` on a *break* but deliberately not on a chip, since a shard losing 1 of 4 changes no sightline and an 11Hz bump would defeat the cache. A shoved wall carries its scars (`wallStateOf`/`wallStateApply`), and `clearWall` nulls the ledger so a wall rebuilt on that hex never inherits holes.

Verified live in-browser, 24/24 assertions: HP totals, the bearing→wedge map for all 12, the damage order, the 8-round oblique lane, all four ray walkers honouring the port, head-on still blocked, cover 1.0→.75→.5→0, the exact 90 to level a wall, the wire round-trip, and push carry-over. Render verified by pixel: whole shard = slate, damage darkens monotonically 4/4→1/4, a broken shard is a genuine hole, a caved core is hollow. Live AI-vs-AI fire could not be driven headlessly — an `updateSim`-only loop produces zero shots **on the unmodified HEAD build too**, so that is the known harness blind spot, not a regression.

## Build 293 (local, not shipped) — edge lens: a flat centre that bends at the rim

Ian: *"I like the zoom in, team, but to account for the enemy being just a little bit outside, what if we put a visual warp on the edge of the screen? So it's like a pretty flat lens, but then the edges start to become quadratically convex or concave and fisheye a little bit, so you can see more of the outer area — just visually, so we don't have to recalculate everything."* Then, mid-build: *"This would be for the zoomed-in look."*

**Purely a render pass.** No sim, no hex math, no MP state knows it exists. The board draws exactly as before; the frame is bent on the way to the screen.

**The fact that shaped the whole design: warping an already-rendered frame cannot reveal what was never drawn.** Squeezing the periphery inward would just leave empty margins. So the world renders into a buffer `(1+k)×` the screen — a wider field at unchanged centre resolution — and the lens compresses that surplus into the edge band. That is the difference between "a shader on top" and "render more first," and it is why this needed the buffer rather than a filter.

**The map is defined dest → source on purpose.** `g(rd) = rd·(1 + k·u²)`, `u` = how far past the flat pane, clamped 0..1. Written this direction it is closed form in the direction *input* needs, so a tap inverts with one multiply instead of solving a cubic per touch — and the renderer and the hit-test then share one function by construction, which is the only way they cannot drift apart. Verified: slope is exactly 1.0 inside the flat pane and 1.0015 just past the seam (continuous — a linear ramp would have creased there), rising to 3.31 at the rim, monotonic everywhere so the image never folds.

**Measured field gain**, counted in hexes rather than eyeballed, on a TIGHT frame (z=2.4): 123 visible → **142 / 149 / 156** at k = .35 / .5 / .7. In `team` (z=1.5) it adds almost nothing because that frame already holds most of the board, and in the full-board mode `lensK()` returns 0 outright — there is nothing outside left to reveal. That is exactly why Ian scoped it to the zoomed-in look.

**Taps.** `xy()` un-bends the pointer through the same `g()` before inverting the camera. Round-tripped every on-screen hex through the real `xy()` at k = 0, .35, .5, .7: **0px error, 100% resolved to the correct hex, including every hex out in the bent rim band** (28/28 at k=.7). Without this, drag-to-move and the long-press ring would have broken at precisely the edge the feature exists to expose.

**Why a blit and not a geometry warp.** `centers[]` has a single writer so warping positions was tempting — but `HEXR` is read in **357 places** and is global, so a hex at the compressed rim could not be drawn smaller without touching all of them. Worse, warped geometry depends on screen position, which would have invalidated the `wallArt` cache every frame the camera eases — handing back the 1.3ms build 292 just recovered. The blit leaves every cache, `HEXR` read and `centers[]` read untouched.

**Cost: +0.12ms/frame** (2.03 → 2.15). The wider buffer is nearly free because this board is geometry-bound, not fill-bound — 2.25× the pixels measured within noise of 1×. The bend is drawn as 44 concentric annuli, each a uniformly scaled clipped `drawImage`; ~0.07ms at 48 rings, and a per-pixel remap would need WebGL for no visible gain.

Three dials: `lensK` (edge strength, **ships at 0.35** — a look Ian asked to *see*, so a zeroed default would have hidden it behind a slider he has to find; 0 kills it), `lensFlat` (0.45 — how much of the centre stays perfectly flat), `lensRings` (44 — smoothness).

Renderer hygiene: `_lensSaved` is module-level, not a local, so a throw escaping `draw()` mid-lens cannot strand the renderer on an invisible buffer forever — the next frame takes it back. Screen-space UI (shape sheet, press flashes, perf HUD) draws after the blit and is deliberately unbent.

**Not shipped.** Per Ian's 2026-08-22 call to stop auto-shipping and accumulate, this is local only; build numbers are pre-bumped to 293 so the working tree is not mislabelled as the shipped 292.

### Build 293, continued — three corrections before it shipped

**Match start ran at 5-10fps.** `lensBuffer()` sized the offscreen from the *eased* strength, and the ease runs 0 → `lensK` over ~27 frames at every match start. Assigning `canvas.width` reallocates the backing store, so that was **27 fresh ~10MB buffers in 27 frames**, 851x1914 growing to 1080x2430, each previous one left to the GC. Desktop swallowed it in 75ms; on device it was the crawl. Sized from the dial instead: 27 reallocations → 1, zero across six zoom-mode switches, exactly one when the dial moves, five cold starts dropping no frames. Also took `wallArt()`'s cache key *after* its build loop — the loop calls `wallShardsInit` on any wall lacking a ledger, which bumps the very counter the key was built from, so the first build was filed under a dead key and rebuilt again the next frame.

**Walls read as brickwork.** Ian: *"What's with the lines? ... it just looks rough. It looks very weird."* The first fractured pass stroked all 12 shards **and** the core in light slate, so every barrier drew two bright concentric hexagons with radial seams between them. Now the body is one fill, the fracture is dark hairline seams at half width, and the single light outline sits on the outer rim exactly where the old slab had it. A wall reads as a wall at a glance; the fracture is something you notice on the hex you're looking at.

**The fisheye banded.** Ian: *"I still see the fisheye seams"* / *"the outer ring should just bend ... just with less detail."* The 44-annulus blit **can only ever band** — each ring copies the buffer at one scale, so the image is slightly wrong inside a band and steps at every boundary; more rings shrink the step but never remove it, and each ring is another full-buffer read. Replaced with a single **WebGL pass**: one texture, one fullscreen triangle, one sample per output pixel, running the same `g()` as `xy()` so bend and hit-test cannot drift. Measured against an exact per-pixel reference warp: shader mean error **0.34/255** vs **1.97** for the banded blit, whose error concentrates at ring boundaries. Warp cost 0.013ms GPU-synced vs 0.687ms flushed — 51x. Whole-frame lens cost 3.26ms of the 25ms budget, now dominated by the texture upload rather than the bend. The banded path survives as a fallback if WebGL is unavailable or faults.

**Two measurement traps worth recording.** Canvas paint is *deferred*, so a JS timer around `fill`/`drawImage` bills command recording, not rasterisation — that is how the blit got reported at "0.07ms" when its real cost was ~50x that. Force a flush (`getImageData`) or `gl.finish()` before believing any canvas or GPU number. And a banding detector that returns ~1.0 for the banded *and* the clean build is measuring nothing: a null from a metric never validated against a known positive is not evidence, and it led to telling Ian the lens was ruled out when it wasn't.

**Not a bug:** a perf HUD reading 38fps with SIM 0.3ms + DRAW 4.1ms is healthy. `FRAME_MS = 1000/40` caps the loop at 40fps deliberately ("phone is hot after a while"). Check that constant before investigating any low-fps report.

## Build 294 — the fractured-wall firefight stall

Ian, from TestFlight 293 on device, mid 4-way FFA round 3: **`SIM 78.1ms · DRAW 36.1ms · 7fps`**. Entirely a regression from the fractured-wall work, and the diagnosis is worth keeping because two obvious suspects were both wrong.

**Ruled out by measurement, not reasoning.** (1) `wallFaceIntact` inside `coverAt`/`exposureAt`/`braced` — the AI calls these per candidate hex, so an `atan2` per adjacent wall looked damning. Measured: 1.2–1.5x slower, 0.059ms for all 206 open hexes. Not it. (2) `wallPortOpen` losing its `!c.wbrk` fast path once walls are chipped — by round 3 every wall is damaged, so the full ray-circle maths would run per wall per ray. Measured pristine vs all-damaged: 0.8x / 1.0x. Also not it.

**The actual cause: `_wallGen++` on every shard break.** That counter is the invalidation key for *every* LOS, lane, fog and peek memo on the board, and it also keys the barrier geometry cache. Shards are 4hp, so in a firefight something breaks most frames and nothing ever stays cached. Measured on a 22-unit board with a break every tick: SIM 7.35 → **22.0ms** (+14.7), DRAW 4.98 → **28.0ms** (+23.0). ~50ms a frame here, ~114ms on his device.

**Two fixes.**

*Only the first hole in a wall bumps `_wallGen`.* A wall goes from certainly-opaque to possibly-passable exactly once — the first break. Later breaks only widen an opening the memos already know about, and all three memos self-refresh anyway (`laneHexes` and `_peekMemo` on a 180ms bucket, `spotClarity` on a 300ms TTL), so a finer change lands a frame or two later instead of costing a full board-wide recompute every time. Bounded staleness bought back 14.7ms of sim.

*Per-wall geometry cache.* `wallCellArt()` caches each barrier's paths against that wall's own `wgen`; `wallArt()` recombines cached per-wall paths with `addPath`. Measured: rebuild all = 1.473ms, recombine 65 cached = **0.013ms**, rebuild one wall = 0.0017ms. A shard break only ever changes one wall, and it was rebuilding all 65.

Result on the same 22-unit board with a shard breaking every single frame: **50ms → 4.3ms**, and the break-vs-quiet delta is now ~0 on both sim and draw.

Sixteen assertions re-verified after: 90 total HP, the 8-round oblique lane, head-on still blocked by a live core, first-break-bumps / second-break-doesn't, chips rebuilding geometry but not LOS, untouched walls reusing cached geometry, exactly 90 to level a wall, the WebGL lens, and taps still landing.

## Build 294 — walls read as walls again, in fog too

Ian, from the device: *"The walls are too dark now, and they blend in with the background. It looks like I can't move, when really it's just a wall in front of me."* Then, narrowing it: *"they're bright when you're watching the simulation, but when you're in the game with the fog, it's covering. Or there's no outline."* Two separate defects, both introduced by the fractured-wall work, and the second is the one that actually bit.

**The wall's fill polarity was inverted by accident.** The old one-piece slab filled `#39414f` and then stroked a **7.76px** `#9099ad` border on a hex of radius 17.7 — light covered **~69% of the hex by area**. A wall was a pale slab with a dark middle; that is what "five times as thick borders, so you know it's a wall" (Ian 2026-07-20) actually bought. When barriers fractured, the rim inherited *seam* width (`_wLw` ≈ 1.23px, a 6x drop) and the whole hex went dark slate — lum **63** against a floor of 23.

Restoring the border literally is not available: its inner edge sat at r≈9.9 and `Rin` is 10.35, so it spanned the *entire* shard band and would bury the fracture — the b293 masonry-donut complaint in new clothes. So the fill was inverted instead: **the live shard band is the light area, the core is the dark middle.** Same composition as the old slab, no geometry change, every cached path reused. Measured: wall band **63 → 153** against floor 23. And a broken shard is now a hole punched in the light rather than a slightly-darker patch of dark — the absence reads harder than it ever did.

Three fills had to move together and only two are adjacent: `_wA.ring` and `_wA.core` shared one `fillStyle`, and `_wA.chipped` carries its own — miss the third and every damaged shard turns dark against a light wall.

**The real one: fog paints over walls.** The shroud at `drawWorld`'s tail fills `rgba(6,10,22,.62)` across every unseen hex, and walls are drawn ~40 lines earlier. A fogged wall landed on **(25,31,43)** against fogged floor **(12,12,38)** — near enough to identical that the only way to find a barrier was to fail to walk into it. That is the whole "it looks like I can't move" report, and it explains why the board looked fine in an AI-vs-AI sim (no fog) and wrong in a real match.

Fixed with a rule worth keeping: **fog hides a wall's condition, never its existence.** Terrain is map knowledge — you have always been able to see the board. Which shards are gone is intel, so a fogged wall draws as one plain outline and never the fractured art. Built inside the shroud's own loop, which already visits every cell, so there is no second sweep. Measured fogged wall vs fogged floor: **31 vs 13 → 99 vs 13.**

The outer rim stroke also had to flip from light to **dark**. It was light to make the wall pop off a dark body; against a light body it would only paint over the gaps — a wall shot half open would still stroke a complete bright ring and hide the break that is the tell.

**Verification trap hit twice while measuring this.** `__toCanvas` was solved from `xy()` at one camera and then reused after `cameraMode` changed — every board→canvas sample after that was silently off, and it reported whole shards as gaps. A pixel probe is only valid for the camera it was built against; re-solve it after any camera change, and keep a sanity sample (the wall core must read dark slate) in the same call as the measurement.

**Correction:** these first two fixes were logged as "local only, riding build 294" — wrong. `fastlane ios asc_build_status` shows **294 was already uploaded to TestFlight at 10:06 today**, so they were sitting uncommitted on top of a shipped build. They ship in 295 below. Read the ASC lane before claiming a build is local; the working tree does not know what was uploaded.

### Build 294, continued — the green move map now says WHY it stops

Ian, narrowing the wall report a third time: *"I think it was because the walls are there, but I can't see them on the green hexagons. They don't outline the walls clearly."* This is where the missing-wall problem was actually felt, and it explains why Red Rover specifically — `mustMarch` returns true for **everyone** in Rover ("it's a footrace/juke, not a teleport-plug"), and `refreshReach` only builds a reach map for a marching trooper. In warp modes there is no green map at all. So Rover is the mode where the reach boundary *is* the movement interface.

Every edge of that boundary was one glowing green line, so **"my range ran out here" and "there is a barrier here" were the same mark.** An edge whose blocker is a wall is now stroked in slate — thicker, no glow — reading as hard structure rather than a soft range limit. Measured across 60 boundary segments: range edges G−R **55** (green), wall edges G−R **8** (neutral slate). Not fog-gated, deliberately: where the barriers are is map knowledge, the same rule the fogged-wall outline follows.

Free perf win on the way past: the perimeter did `beginPath`+`stroke` **per segment** with `shadowBlur=4` set for the whole loop — a shadow pass on each of ~40 segments, exactly the per-item `shadowBlur` this file warns against. Now batched into two `Path2D`s and stroked once each.

## Build 295 — zoom chip back, tight by default, and the camera stops hugging the rim

**The chip is back on the board.** Retired 2026-08-21 under Ian's *"any buttons that you have in a long press menu is unnecessary to have in a bar at all"* — but that rule is about the per-trooper **long-press ring**, and zoom had been moved into the **battle menu**, a different surface. Zoom is neither a trooper action nor squad-wide, and it became a three-way cycle in b291, which is too much to bury behind a menu you open mid-fight. Its CSS, its label logic and its `on('viewBtn')` wiring were never removed, so restoring it was one line of markup.

**`cameraMode` now defaults to `'tight'`** (Ian: *"default tight squad"*). `'team'` was the default back when it was the only squad framing.

**The round-start offset was `_clampCam`, and the two obvious suspects were innocent.** Ian: *"sometimes in the beginning of the round it's kind of funky because it's offset ... now that we have most of it, I think we can center them because we're so close with a tight center."* Measured at round start: the squad centre sits **4.0 hexes off-centre on an iPhone canvas and 9.8 on a desktop window** — and it is the steady-state target, not easing catching up. The padded safe box and the arena clip both centre within 7px of the squad; it is purely the anti-void clamp winning. Round start is when it bites hardest because that is exactly when the squad is in its deployment corner.

*"The camera should never be framed outside the map"* stays right for TEAM and the full map — those are board-anchored reads. TIGHT is a follow-the-squad framing, so it now gets a **rim-slack allowance**: `_clampCam(cam, slack)` widens the legal window, and the tight branch spends `HEXR * TUNE.zoomTightSlack`. Verified it does exactly one thing: at slack 0/4/8 the offset runs 8.3 → 4.3 → 0.3 hexes, one hex of offset bought per hex of slack, with TEAM measured unchanged at 0.

**Shipped at 4, not at full centring.** Slack 12 does centre the squad dead-on, but a corner-start squad then leaves ~40% of the screen as void, which is the "extra dead space" Ian has objected to before. 4 is the compromise; the dial (**Camera — TIGHT rim slack**) runs 0–10 so he can take it to dead-centre or back to the old rule himself.

**`DEV_TOOLS` is still `true`** — pre-existing, it was `true` in shipped 294 as well. Fine for TestFlight, must go `false` before any App Store submission.

## Return fire, and where the 22ms/10ms actually went (local, no build bumped)

Ian, from the board: *"draw is up to 22ms sim is at 10ms, and for some reason if my troopers get shot, the first reaction (albeit should be a slow to moderate reaction) should be to find the direction and fire back."* Two problems, and the second one turned out to have a single-line cause that had been sitting there since the aim-steal rule went in.

### A hand-aimed trooper could never fire back. Ever.

Measured first, on a frozen duel — rifle vs rifle, 4 hexes, clear LOS, victim facing 90 degrees away, one landed round — run twice with only `focusSource` changed:

- `focusSource:'auto'` → **turns and answers in 334ms.** The reflex works.
- `focusSource:'user'` → **never answers.** It ate five rounds over 2.4s with `watch` and `seen` both correctly pointed at the shooter and `underFireMs` re-arming on every hit, its aim frozen 90 degrees off, because `coverInfo` gates firing on the weapon cone and nothing was turning the body.

The cause is that **`focusSource==='user'` is sticky and nothing anywhere clears it.** Every gate that turns a body onto a threat opts out of it — `damageUnit`'s snap, `autoTrack`, the whole watch block in `tryNotice`, `scanSweep` — so one hand aim excluded that trooper from self-defence for the rest of the match. `aimHoldMs` *looked* like the clock meant to release it: `setFocusHex` arms it on every aim and `updateSim` ticks it to zero. But its only two readers are `coverEligible` and `contactAssistEligible`, so it expires into nothing.

**The 2026-08-13 rule is not reverted, it is given a duration.** New `TUNE.returnFireS` (dial: *Return fire — hand-aim grace*, default 0.6s). Inside the window a hit cannot touch your aim, exactly as before — aiming *while* under fire still works, which is the whole point of that rule. Past it, a trooper being shot releases to auto, turns onto the bearing the fire came from and engages. Every fresh aim re-arms the clock, a trooper under an active aim drag is never released at all, and the release only happens to troopers actually taking rounds — a quiet hand-set aim is still held forever (the 2026-07-31 rule). Turn-based is excluded on `tbOn()`.

`returnFireTick` does the release and nothing else: once `focusSource` is `'auto'`, `tryNotice`'s own under-fire branch, `autoTrack` and `triggerFire` do the turning and the shooting, so there is no second copy of the engage logic to drift out of sync.

Verified after, on a duel with the shooter pinned in place (the AI shooter *maneuvers*, and a first pass read its relocation as the release failing — the harness had to freeze it and suppress respawns before the dial could be measured at all). Release time tracks the dial exactly and the shot follows about 400ms later, which is the body turn:

| `returnFireS` | releases at | fires at |
|---|---|---|
| 0 | 0ms | 401ms |
| **0.6 (default)** | **601ms** | **1135ms** |
| 1.5 | 1503ms | 1904ms |
| 3 | 3006ms | 4843ms |

Plus: auto 401ms (unchanged), **stale hand aim 401ms (was: never)**. Gate unit-tests: quiet+stale → hold, under fire+grace → hold, under fire+stale → release, under fire+no bearing → hold. A property trap on `focusSource` confirms `returnFireTick` is the writer, so the release is this rule and not some other path.

**Known boundary, decided on purpose: only rounds that LAND release a trooper.** The gate is `underFireMs`, which `damageUnit` sets on a hit. Being shot AT and missed emits noise with a deliberate bearing error, and `tryNotice`'s noise branch — like everything else — skips a hand-aimed trooper, so a near miss still will not turn your aim. That is the conservative side of the line: releasing a player's aim every time a round cracked past would yank it constantly in a firefight, and the bearing it would turn to is the inaccurate one. Ian said "if my troopers get shot", and that is exactly what this covers.

### DRAW: 54% of the frame was the fog set, recomputed from scratch every frame

Profiled `draw()` and `updateSim()` separately on a 4-FFA firefight (17–22 alive, 1174x760). `draw()` was 2.58ms and **`visibleHexSet` was 1.40ms of it — 54%**, with no cache of any kind. The lane half already had one (`laneHexes`/`_laneHexMemo`); the 360-bubble half did not, and that is where the cost is — `sightRadius` walks every hex within r of every allied trooper and raycasts each through `bestEyeMetric`, which came to **108 `visibleFraction` calls (7 ray-marches each) per draw**.

Memoized with the same HARD/SOFT split the lane memo already uses, for the same reason — keying on an eased `faceAngle` without a rate limiter is the thrash trap this file has been bitten by twice. HARD (busts at once): phase, match-over, selection, `_wallGen`, ring shrink, flag position, and each *viewing* trooper's hex/team/eye config/moving/hand. SOFT (at most once per `LANE_SOFT_MS`): facing and faceAngle. Keyed on the viewing alliance's troopers only, deliberately — an enemy walking about does not move your fog, and keying on all units would invalidate this constantly in exactly the firefight it exists to survive.

Verified equal to the uncached result (set, `.team` and `.selected` all identical), busts immediately on a trooper move and on a `_wallGen` bump, holds through a sub-facet aim nudge and refreshes past the soft window. **`visibleHexSetRaw` now runs twice per 200 draws.** Draw on a 21-unit board: **2.5ms → 0.9ms, 64% cheaper.**

Free win alongside: `sightRadius` was scanning all 271 cells to find the ~18 that could be inside a radius-2 bubble, once per allied trooper per call. `hexesWithin` caches that per (hex, radius) — pure lattice geometry, cleared in `layout()`.

### SIM: 27.5% of it was `draw()`, called from inside the sim

The other half of the report. Combat resolution repaints the whole board **synchronously** — `damageUnit` does it on every landed round, and so do `lineFireAt`, `captureUnit` and the shot-miss branch. Measured on a 20-unit firefight: **204 full `draw()` calls across 300 ticks (0.68 per tick), 409ms of a 1491ms sim — 27.5%.** Every one is thrown away microseconds later by the `draw()` at the bottom of the same frame, and every one is charged to `_perfSim`, which is why "SIM 10ms" read as a sim problem when a large part of it was the draw problem measured twice.

Fixed at the one place it can be fixed once: `loop()` sets `_inSim` around its `updateSim`/`tickShotClock` block (try/finally — a throw must not latch the flag and blank the board forever), and `draw()` opens with `if(_inSim){_forceDraw=true;return;}`. A repaint asked for from inside the sim is a repaint *request*, not a repaint; the frame loop already honours `_forceDraw`, so a paused board still repaints on the very next animation frame, and every input handler is untouched and still paints immediately. Interleaved A/B on a 22-unit board: **SIM 4.63ms → 2.97ms per tick, 36% cheaper**, with zero full draws inside the sim and `_forceDraw` confirmed set.

Note the scaling: on Ian's device a draw costs ~22ms rather than ~2ms, so 0.68 redundant draws per tick is ~15ms of sim per tick on its own — which is most of the 10ms he read, and it compounds with the draw fix.

Soaked afterwards with no exceptions and no render faults: 7000 frames of 4-FFA through wave 4 and three ring collapses, plus a turn-based match (fog set keeps its `.team`/`.selected` shape in the `turns` branch).

**Local only — nothing shipped, no build number bumped** (`BUILD_ID` stays 295, per the accumulate-locally policy). Trio + `lanes.html` synced, single intended `isPro` divergence. `DEV_TOOLS` is still `true` — pre-existing, fine for TestFlight, must go `false` before any App Store submission.

## The resize divergence — walls stayed where the board used to be

Ian: *"whenever I resize the window on iPad or browser the hexes seem to diverge from the hexes underneath."*

The wall art is cached as Path2D geometry per barrier (build 294, and it is worth ~1.46ms a frame), and those paths bake **absolute board pixels** — `wallCellArt` walks the shard wedges at `c.x + p.x`, `c.y + p.y`. Its key was `wgen | Rin | Rout`, and `wallArt`'s combined key was much the same. Neither carries any term that notices the lattice has moved.

Every hex centre is rebuilt from `cx`/`cy` in `layout()`, so **any** resize slides the whole board. And in landscape `adaptCanvasResolution` pins `CH` to 760, which makes `HEXR` the `CH`-derived term — **a constant for every landscape width.** So dragging a window wider or narrower, or resizing an iPad split view, moves every centre while `Rin`/`Rout` do not move at all: a byte-identical cache key over completely different geometry, and every barrier stays painted where it used to be while the grid slides out from under it.

Measured before the fix, exactly the case Ian describes: **CW 1142 → 800, a wall's centre moved 171px, `HEXR` unchanged at 19.508, cache key unchanged at `1|9.754…|16.508…`.** Rendering with the cache and rendering after dropping it produced different pixels — the divergence is real and visible, not theoretical.

Fixed with `_geoGen`, bumped only in `layout()` and included in both wall-art keys. `_wallGen` answers "has a wall changed"; `_geoGen` answers "is the board still where it was" — and it is the right home for anything else cached in board pixels rather than hex indices.

Verified across width-only, height-only, landscape→portrait and tablet-portrait resizes: cached render is now pixel-identical to a fully rebuilt one every time, and wall path rebuilds still track wall *damage* (8 across 200 frames) rather than frames, so the b294 batching win is intact. Draw still 0.8ms.

**Testing note worth keeping:** `stepCamera()` runs *inside* `draw()`, so two consecutive `draw()` calls legitimately differ while the camera is still easing — and a resize always starts an ease. A first pass read that as the fix failing. Any pixel-equality check on this canvas has to converge the camera first and assert that two plain draws match *before* it compares anything else.

Local only, still build 295. Trio + `lanes.html` synced.

## GUARD vs HOLD — what they are, and one hue per command

Ian: *"what's the difference between hold and guard and how come they aren't different colors"* → *"they shouldn't be the same thing. They should look and stay so it's less confusing, simpler, and there's less colors to deal with."*

**They lock different things.** GUARD locks where a trooper *looks* — `lockCurrentAim` stamps its current sightline as a hand-set aim (`focusSource='user'`), which switches off the cover fan re-pointing it, the idle look-around, and auto-swinging onto a new target. HOLD locks where a trooper *stands* — `rgHold` switches off the automatic squad-regroup drift for that one body and makes it ignore a squad-wide ON ME. Orthogonal; both can be on, and that is exactly when the colour failed.

Read back off the live ring with both pressed: GUARD was `255,213,106 on:true` and HOLDING was `255,213,106 on:true` — **identical hue, identical lit state, only the word different.** Two more faults underneath it: GUARD, HOLD and ON ME each *swapped* hue with their state (pale blue off → amber on), so hue carried state instead of identity and an OFF guard wore the same amber as an ON hold; and BREACH shipped `255,214,106` against GUARD's `255,213,106` — a second amber one unit of green apart, a duplicate nobody could see.

**One rule now: a hue names what the command commands, and it never changes.**

- **amber — the eyes:** GUARD
- **orange — the weapon:** SUPPRESS
- **cyan — the body:** HOLD, ON ME, SPIN, BREACH

Six colour values down to three plus the cooldown grey. GUARD is the only amber pill on the ring, so it can never be confused with HOLD again. State is not lost — `drawRing` already carries it far harder than a hue swap did (OFF = dark fill, dim outline, pale label; ON = tinted fill, bright outline, coloured label), and letting that do the job alone is what buys the two colours back.

HOLD and ON ME do share the body colour. They are both orders about where the feet go, their labels are maximally different, and separating them would cost the fourth colour this pass exists to remove — but it is one constant (`RING_BODY`) if that proves wrong in the hand.

**Also settled in the same breath:** GUARD *is* a hand aim — pressing it sets `focusSource='user'`, `rfMs=600`, `aimHoldMs=3000` — so the new return-fire release applies to it. Ian chose to keep that: a guarded lane breaks when the trooper starts taking rounds, same as any other aim. GUARD is not exempt.

## The engagement rule — a trooper stops forgetting the man it was shooting at

Ian: *"also need to make an engagement rule cuz rn if someone makes contact, after it fires it starts scanning like it has no idea where a threat could be, it should engage and try to finish that trooper and or any other trooper nearby, it should assume that there is more than 1 of them."*

**Measured first, and the numbers are brutal.** A frozen duel: A acquires B, fires, then B leaves sight for **334ms** and steps back onto the *exact same hex*. A took **2438ms to see it again** and **2638ms to fire again**. A third of a second of lost sight bought two and a half seconds of amnesia against a man it was actively shooting.

**The cause is not memory, it is the eyes.** `spotAcc` was **0 for the entire re-acquisition** — the spot timer never even started, because B was never in the cone to be spotted. At the instant B returned the aim was already **34° off an 11° cone**, and it went on to 62°, 120°, **154°**. `u.focus` was reassigned to unrelated hexes (0, then 269, then 162). The moment `autoTrack` drops `watch` — which it does after **one tick**, 33ms — the body is handed straight back to the cover fan and `gazeFloor`, and they point it somewhere else. Nothing in the game remembered that a fight was happening.

**And the mismatch is enormous.** Instrumented a live 4-way firefight for every case where a trooper lost a specific enemy and later re-acquired *that same enemy* (n=50): the **median sight-break is 67ms**, p75 is 200ms, and **82% are under a second**. The long tail (p90 6.2s, max 21s) is the genuinely-gone case. So the code was forgetting on essentially every real break — four frames of lost sight, then two and a half seconds of blindness.

**The rule: a trooper keeps its eyes on the hex it last saw an enemy on, for `TUNE.contactHoldS` (default 1.5s).** `autoTrack` stamps `u.contactHex`/`u.contactMs` every tick the contact is still good — *past* its own range/LOS guard, so the value is always the last hex actually seen. Then four readers use it:

- `tryNotice` gets a contact branch, ranked deliberately: **a round landing on you outranks a memory, and a memory outranks a footstep.** It is as thin as the noise branch — sets focus and facing, no `watch`, no `seen.add`, no free re-acquire. The enemy still has to be spotted through the cone like anybody else; it is simply being *looked at* while it does.
- `coverEligible` refuses a trooper still working a contact — the fan reclaiming the body one tick after sight broke is the whole bug.
- `contactAssistEligible` likewise: you do not peel off to help someone else mid-contact.
- `scanSweep` counts it as `searching`, so the inspect arc widens and quickens around the held bearing. That is what *"assume there is more than one of them"* looks like in the eyes — the trooper works the ground around where the last one was instead of resetting to a calm lane.

`vigilMs` also derives from it, so a trooper that just lost a contact stays on fast ALERT reactions rather than drifting back to patrol.

**It is not a sixth sense, and that is measured, not asserted.** The bearing is frozen where sight was lost; a man who breaks left and returns right gets a free angle, which is the entire point of breaking contact. Verified with a property trap on `contactHex` over 1500 frames of a live 4-way board: **97 writes, zero of them while the trooper had no live contact, and all 97 equal to the hex of the enemy `autoTrack` was still holding.** The memory cannot drift toward a hidden enemy's live position.

**What is NOT measured, stated plainly.** The *size* of the improvement in re-engagement. Every attempt to A/B it drowned: `newGame()` rolls a fresh random map per trial, and `scanSweep`'s phase decides where the eyes happen to be when the enemy reappears, so ten trials per arm produced overlapping medians and no signal. This is the trap the repo already documents — *"a chaotic sim… a real evaluation needs a frozen board with scripted positions, not a live match."* So: the defect is measured, its cause is measured, the fix targets that cause, the fix's own invariant is measured, and no regression was found (acquisition still works on fresh boards; 8 of 11 living troopers were holding a contact during a 4000-frame soak; turn-based untouched, both new behaviours gate on `tbOn()`; draw 0.7ms, sim 1.1ms). **Whether it feels right is Ian's call, and `contactHoldS` runs 0–6 with 0 restoring the old forget-instantly behaviour.**

**Deliberately not attempted:** the movement half — actually pressing forward to finish the man. That is `aiPlanUnit` scoring, where both the lane-weighting and the cohesion-pull experiments already measured negative. Persistence first; if the pressing still feels absent in the hand, that is its own task with its own frozen-board harness.

Local only, build 295. Trio + `lanes.html` synced.

## Correction — a selected trooper is the player's, and my reflexes were touching it

Ian: *"when a trooper is selected, that trooper should be under my control, all these changes are referring to the other troopers."*

He is right and this is a regression I shipped earlier today. `returnFireTick` guarded only `_draggingAim && S.sel===ui` — i.e. it protected an aim for the exact instant a finger was travelling and no longer. Select a trooper, aim it, take a round, and its aim was taken away while the player was looking straight at it. The contact-memory branch and `scanSweep` had the same hole.

**New predicate `playerHeld(u,ui)`: the selected trooper, and every member of a box-selected group, is in the player's hand.** No reflex of mine may move its aim. `returnFireTick` returns early, the contact branch will not re-point it, and it does not scan.

This is Ian's own earlier framing carried to its conclusion. The 2026-08-15 note that switched the scan ON for human teams was *"I hate when I switch to someone else, my trooper is too stupid to look around"* — **someone else**, i.e. the men he is not holding. The scan exists for the rest of the squad; the one under the thumb should sit still and do what it is pointed at.

**Multiplayer needed a wire for this.** Every reader runs inside `updateSim`, which is host-only, so the host's `S.sel` covers the host's seat and nothing covered a guest's — a joiner's selected trooper would have been steered by the host's sim while its player watched. A guest now reports its selection to the host on change, from the 90ms keepalive rather than the frame loop (the standing rule for every MP heartbeat, so a throttled or occluded tab still reports), and it is stored per seat in `mp.selBy`. Re-validated host-side against the sender's own team like every other input — measured with a deliberately hostile claim of 18 entries (out-of-range, negative, a string, null, and other teams' units): 5 accepted, all belonging to the sender, capped at 12.

Verified: with a trooper **selected** its hand aim is KEPT through a landed round; with the same trooper **unselected** the aim is RELEASED and it turns and answers. Selected trooper's scan sweep measured **0°** while its unselected squadmates swept up to **64°**; box-selecting the whole squad put every member at 0°. The contact branch re-points an unselected trooper and leaves a selected one alone. 2500-frame soak with a selection held, no exceptions.

**A test trap worth remembering:** `ensureSelection()` re-selects a living trooper whenever the selection is empty, so setting `S.sel=null` does not produce an unselected trooper — the first attempt at this measurement read exactly backwards because of it. The arm needs a *second* friendly to select instead.

**Still automatic on a selected trooper, and NOT changed here** — these predate today and moving them is a bigger call: `autoTrack` swinging the body onto an enemy it spots, the always-on cover fan (`coverLanes`/`coverEligible`) claiming a lane when the trooper has no hand-set aim, and `gazeFloor` picking a lane when it has no focus at all. If "under my control" should mean a selected trooper never turns itself at all, that is the next cut.

Local only, build 295. Trio + `lanes.html` synced.

## …and the same for moving — a held trooper stays put

Ian: *"same thing with moving, if i have my trooper selected, you can assume that i have him where i want him, and all commands to move that are ongoing should stop to, in case i select him mid on me or regroup."*

Two halves, and the second is the one he actually named.

**Refusing to START an automatic move** is one gate: `contactAssistEligible` now fails for a held trooper, and that single predicate is what `contactAssistTick`, `losCoverageTick` and `flankCoverTick` all share — so none of the three can order a selected trooper anywhere. The squad-regroup/rally loop checks `playerHeld` directly and skips him.

**Stopping one already under way** needed its own tick, because that order was issued before the player reached for him. `playerHoldTick` clears the rally (`rallyMs`/`rallyHex`), the regroup drift, and any automatic order in flight, and zeroes the quiet clock so he does not simply set off again a second later. Selecting a trooper mid-ON-ME now stops him where he stands.

**Only AUTOMATIC orders are cancelled.** `u.userOrder` is a route the player drew themselves, and tapping a trooper to look at him is not a reason to throw it away — in Teleport a player move is instant anyway, so the only ongoing user marches are the ones being steered deliberately (Rover). Verified: a player-issued march survives its trooper being selected, order and `userOrder` flag both intact.

**The spawn-zone push is deliberately exempt.** That one is a rule — do not loiter in a spawn — not a reflex, and letting a selection pin a trooper inside its own spawn would turn holding the dock into camping cover.

Measured end to end: ON ME issued, mover picks up `rallyMs 18260` and starts drifting (`rgDrift`, a live non-user order); the instant it is selected `rallyMs 0`, `rallyHex null`, order emptied, `rgDrift false`, state back to `hold`; **four seconds later, still held, it has moved 0 hexes.** Meanwhile an *unselected* squadmate answered the same ON ME normally — moved 2 hexes and stayed engaged in the rally. 2000-frame soak with a selection held, no exceptions.

**Still not cancelled by a selection:** a march the player ordered themselves (above), and the spawn-zone push. If "all commands to move" should include his own march, that is one more line.

## GUARD and HOLD are one command now, and it shows on the board

Ian: *"i thought i said to make the guard and hold command the same command why do i still see 2 commands. and i dont see a color after i command hold or gaurd"*

Two corrections, and the first one is mine. His earlier *"They shouldn't be the same thing"* meant **make them one thing**; I read it as "they shouldn't look alike" and spent the last pass separating their colours instead of merging the commands. Wrong end of the sentence.

**HOLD is now both halves.** GUARD locked the lane, HOLD locked the ground, and they were always pressed together — so HOLD is *stand here and keep watching that way*: it sets `rgHold`, cancels a rally in flight, and locks the lane the trooper is already on. Pressing it again releases both — `rgHold` off and the aim back to `auto`, which matters because with GUARD gone there is no other button left to clear a hand aim. It falls back to the hex straight ahead when the trooper has no focus at all, and refuses to stamp a focus on its own feet (`setFocusHex` would take it and `gazeFloor` would read it as staring at the floor).

The ring is four commands now — SUPPRESS, SPIN, ON ME, HOLD — and HOLD is amber, the only amber on it, because the merged command carries the watching half and the board's golds have always meant watching. Nothing is lost with GUARD gone: a free-aim drag still sets a hand aim on its own without pinning the feet.

**The missing colour was a real hole: `rgHold` had no rendering anywhere on the board.** Its only readers were gameplay gates and the ring's own label, so the state existed and became invisible the instant the ring closed — press HOLD, watch the menu vanish, and nothing on the board says it took. Now a held trooper wears a **sparse dashed amber hex** in the ring button's own colour: outline only, no fill and no `shadowBlur` per the board language, and dashed so it can never be confused with the solid white selection ring sitting just outside it.

Measured with a pixel probe against the live board: a trooper with HOLD off has **0** amber pixels around it and with HOLD on has **164–170**. An **enemy** holding paints nothing on your board — 47 amber pixels either way — because standing orders are yours to read, not theirs.

**It also had to ride the multiplayer snapshot.** `rgHold` was host-only state: a guest presses HOLD, the host toggles the flag, and the guest's own copy never changes — so the guest would have got the same invisible command back again. Now sent as `rh` and rebuilt guest-side, the host-only-state rule that has bitten this file before.

Local only, build 295. Trio + `lanes.html` synced.

## The core light is the state channel

Ian: *"why is it not the core light"* → *"the core light should be utilized for almost all of state communications"*.

Right, and the first HOLD cue was the wrong vocabulary. Every other state this body carries already speaks through the reactor: recharge ramps it orange, a warp burns it magenta, a stun stutters it icy blue, a landed hit blinks it white. A dashed hex around the trooper was a second language for the same kind of fact.

**HOLD is now a steady amber core.** Painted before `drawUnit` so it shines out through the shard gaps like the others, and it sets `_rGc` so the bright core ring downstream carries the colour too. **Steady, not pulsing** — the ramps and stutters above are *events*; this is a posture that holds until you clear it, and a persistent oscillation is exactly the strobing the board language forbids. It yields to every event light: a recharging or warping trooper keeps its own, and stun and hit-jolt paint over the top. Measured 0 → 31 amber pixels at the core.

Two more states were still talking in text, and both moved:

**SUPPRESS was a badge — the word, a countdown in seconds, and a ~2Hz sine pulse**, which is the fast per-frame oscillation this file's own rules forbid. It is now an orange-red core light whose **brightness is the countdown**: intensity runs 1 → 0 across `SUPPRESS_DUR`, so the burn visibly runs out rather than being spelled. Measured 67 orange pixels fresh, 27 nearly done. It claims the core *before* recharge, because a suppressing trooper reloads at double rate and would otherwise never show anything but its own recharge ramp. Not team-gated, unlike HOLD — somebody going loud is intel you are meant to read off the board.

**The word `spent` is gone.** `u.reacted` is assigned `u.cooldown>0` and nothing else — the exact condition the recharge core already paints, and that one *ramps* as the reload completes, so it tells you how far along he is instead of just that he is. The label was the same fact, spelled, in a second place.

Left alone deliberately: the brace plate (Ian asked for that as structure, not a state icon), the spawn-invincibility cell ring (it marks the *hex*, and its ice-blue would collide with the stun core), the selection outlines (UI, not trooper state) and the HP bar (a quantity).

**One collision worth knowing about:** the move-recharge core is gold `245,200,90` and HOLD is amber `255,213,106`. They never paint at once — HOLD only claims the core when nothing else has — but they are close in hue. They separate by *behaviour* instead: recharge **ramps** and is transient, HOLD is **steady** and persists. If that proves too subtle in the hand, HOLD's hue is one constant.

## Moving a trooper dismisses his hold

Ian: *"Hold should be dismissed once you give him a move. If you move, it should just disappear, and then you'd have to re-command him to hold."*

Done in `setMoveOrder`, which is the one choke point every player move goes through. A hold is a statement about where he stands, so sending him somewhere else answers it — keeping it would leave a trooper flagged as posted on ground he is walking away from, and the amber core would be lying. It releases the **lane** with it, because HOLD is one command covering both halves and its own toggle releases both; leaving `focusSource` pinned would also drop him out of every reflex permanently, which is the sticky-aim bug the return-fire work exists to stop.

`user` only. An automatic reposition is not the player answering the hold — and `playerHoldTick` refuses to let one start on a held-and-selected trooper anyway. Verified: HOLD commanded through the ring → player move → `rgHold` false, `focusSource` back to auto, `aimHoldMs` zeroed; the same trooper given an *automatic* order stays held.

Local only, build 295. Trio + `lanes.html` synced.

## A wall is not a miss

Ian, with a screenshot of a grey MISS label sitting on a barrier: *"also im getting this miss alert when i miss the wall?"*

Both wall-stop branches in the shot resolver pushed a plain `hit:false` marker, and `drawHitFx`'s else branch printed the word **MISS** over it. So stopping a round on a barrier — a thing you often do *on purpose*, and the whole point of the fractured-wall work — was reported as a whiff.

It never needed a marker at all. `chipWallAlong` takes the shards off, the wall art redraws with the bite in it, and an `fx` flash already fires on that hex. The same was true of a **shield deflect**, which was also pushing `hit:false`, also getting labelled MISS, and which already spawns a return shot and its own event line.

What survives is the genuine whiff — the round flew the whole lane, or the target stepped off the hex — and it keeps its grey cross but **loses the words**. `MISS` and `DODGED` are gone: state on this board is said with marks and light, not labels, which is the same pass that retired `spent` and the `▶ SUPPRESS 3s` badge.

Verified with the camera converged first (`stepCamera` runs *inside* `draw()`, so two draws mid-ease legitimately differ — the first attempt at this measurement read four different signatures for four identical frames): a wall stop and a shield deflect now render **byte-identically to an empty board**, while a real miss still changes the frame.

4000-frame soak after: combat healthy, no exceptions, draw 0.7ms, sim 0.8ms.

Local only, build 295. Trio + `lanes.html` synced.

## An enemy near your finger was cancelling the aim sweep

Ian: *"whenever i grab for an aim sweep and an enemy is near the grab point, it blocks my aim sweep from happening."*

The pointerdown handler ran `findEnemyAtPoint` on every press with a **1.65 hex-radius** grab, stashed the result in `_downEnemyIdx`, and gated the aim drag on `enemyTouch<0`. **Nothing anywhere ever read `_downEnemyIdx`** — it was written on every press and consumed by no code path in the file. Its only live effect was the gate: put your finger down anywhere near an enemy and the sweep silently refused to start, in exchange for nothing at all.

Real-time enemy taps never used it; turn-based does its own `findEnemyAtPoint` inside `tbPointerUp`, which is untouched. So the probe, the gate and the dead variable are all gone. The only thing that still outranks the aim drag on the same finger-down is a **wall you could shove** — a genuine competing gesture, and adjacency-checked rather than a fat radius.

Verified with synthesised pointer events on the live board: with an enemy provably under the finger (`findEnemyAtPoint` >= 0) and no friendly within 4.5 hex radii, a press now arms the drag, a move sweeps, and the aim swung **90°**. Pressing on an adjacent pushable wall still refuses the aim drag, so the shove keeps its gesture. 4000-frame soak after, no exceptions, draw 0.8ms, sim 0.6ms.

Worth keeping: **a write-only variable made a live gate look intentional.** The gate read as "an enemy tap is a different gesture, don't start aiming" and had a plausible-looking consumer sitting right next to it — which had been dead the whole time.

Local only, build 295. Trio + `lanes.html` synced.

## HOLD survives a fight, ON ME follows, PERIMETER, and no more damage numbers

Four asks in one breath, plus one more mid-way.

### A hold is suspended by a fight, not ended by one

Ian: *"after a hold command is interrupted by engaging an enemy automatically, if nobody touches him, he should go back to holding."*

A posted trooper that starts taking rounds has its lane released by `returnFireTick` so it can turn and answer — right, and it is what makes HOLD survivable. But the hold itself never ended: `rgHold` was still true, he was still standing where you put him, and the only thing he lost was the angle. `holdHex` now remembers the post's lane, and `holdResumeTick` walks his eyes back onto it once the fight is genuinely over — **nothing watched, nothing incoming, and the contact memory expired**, which is what stops him snapping back the instant an enemy ducks behind a wall.

Verified: posted (lane locked) → a fight releases the lane but the hold survives → fight ends → focus back on the remembered lane.

### It ends when you re-aim him or move him — not when you select him

Ian: *"the only other time it should stop is if the trooper gets reselected and only after the troopers aim adjusted or commanded to move."*

`setFocusHex` gains a `fromHold` door: a `'user'` aim that is *not* the hold's own now clears `rgHold`. Selecting alone does nothing to it, which is what "and only after" asks for. Moving him already cleared it. Verified both ways — selection survives, an aim adjustment ends it.

### ON ME is a follow

Ian: *"also on me command should be follow me too."*

The rally target was frozen at whatever hex you were standing on when you called, so a caller who kept walking got his squad delivered to where he *used to be*. `rallyAnchor` now re-reads the caller's hex every decision tick and tops the budget back up whenever he has actually moved. Stand still and they arrive and stop — which is what ends the follow without needing a second button. REGROUP (no anchor) keeps its fixed centre-of-mass point; that is the whole difference between the two commands now.

Verified: called on hex 7 → caller walks to 32 → the follower's target re-targets to 32 with the budget refreshed, and it closes on the new spot.

### PERIMETER

Ian: *"And then perimeter. Set up a perimeter."*

A fifth ring command, squad-wide and anchored on the trooper you long-pressed, cyan like the other orders about where feet go. Six bearings are dealt around the centre — one per trooper, each starting from the bearing he already stands on, so the ring keeps the shape the squad had instead of spinning everyone across it. The anchor is the centre and takes no arc.

**Deliberately built on top of HOLD rather than as a new standing state.** Each trooper walks to his post and then simply *holds* it with an outward lane. So everything the hold already does applies for free: he turns to answer fire and then walks his eyes back to his arc, moving him clears just his post, re-aiming him does the same. There is nothing new to maintain once the ring has formed. Radius is a dial (`Perimeter — ring radius`, default 2).

Three real defects found and fixed by measurement, not review:

- **Two men on one post.** The taken-set tracked *bearings*; when a ring hex is a wall or off-board, two different bearings fell through to the same fallback hex. Now posts are tracked too.
- **One man's lane pointed inward across his own squad.** The outward direction was taken from the bearing he was *dealt*, but a blocked ring hex sends him to a fallback that is no longer on that bearing. Now derived with `dirBetween(centre, post)` — out from the centre through where he *actually* stands.
- **Rim posts got no lane at all.** A perimeter set near the board edge — which is where squads deploy — has posts on the rim, and every outward projection clamps back onto the post itself. Falls back to the adjacent hex furthest from the centre: a short lane, but the facing is what the hold keeps.

Plus a trooper who cannot reach his post now retries twice and then posts where he actually got to, rather than being left standing with a dead assignment and no hold.

Verified across three independent boards: **4 of 4 crew posted, all posts unique, all with an outward lane, and zero troopers facing inward** in every run.

### No more damage numbers

Ian: *"why numbers when i get hit? cant they just be felt instead?"*

Gone. Taking a round is already the loudest thing that happens to a body on this board: the core blinks white twice in 300ms, the armour ring jolts, a plate shatters off the arc that was hit, the aim veers with the flinch, and the impact sound fires. The `-2` was a receipt for something you had already felt four ways, and it was the last label left on a trooper after `spent`, the SUPPRESS badge and MISS/DODGED. What survives is the small white spark at the point of impact — a mark, not a readout.

5000-frame soak with a perimeter standing: no exceptions, draw 0.7ms, sim 1.1ms. Turn-based unaffected — every new reflex gates on `tbOn()`.

Local only, build 295. Trio + `lanes.html` synced.

## Build 296 — shipped to TestFlight

Ian asked for it explicitly, which is what the retired auto-ship policy requires.

`fastlane ios asc_build_status` first, before touching a number: **ASC max was 295**, uploaded 2026-08-22 18:10 — so everything from today sat on top of it and 296 was the right next build. All three sites bumped in the same edit: `BUILD_ID`, `CURRENT_PROJECT_VERSION` (×2 in the pbxproj) and `CFBundleVersion`.

**Verified what SHIPPED, not what was committed.** The archive's `public/index.html` is `ef87d912…` — byte-identical to `git show HEAD:app/www/index.html` and to the working tree, with `BUILD_ID='296'` inside the archived payload and `CFBundleVersion 296` in the archived Info.plist. Upload confirmed by fastlane, and ASC now reports **296 VALID, uploaded 2026-08-23 17:40**. (It listed only 295 for the first ~8 minutes — Apple's processing lag, not a failed upload; the fastlane log's "Successfully uploaded the new binary" was the thing to trust in the meantime.)

**Web build published with it**, per the standing rule that the two ship together. `lanes.html` → `IanKainoa42/cascadeian` as `lanes/index.html`, pushed, and the live URL md5 now matches the local file (`976a7182…`) after ~60s of Pages propagation. The pre-push live md5 matched the repo's committed copy first, which is what confirms `cascadeian` is genuinely the thing being served. This one is load-bearing beyond parity — Mac Catalyst has no WebRTC, so MULTIPLAYER there hands the player to this web build.

Ship flags at upload: `DEV_IAP_STUB=false`, `RELEASE_HIDE_MP=false` (multiplayer ships), PRO gating live in the trio and force-`true` only in `lanes.html`. **`DEV_TOOLS` is still `true`** — pre-existing, fine for TestFlight, and it must go `false` before any App Store submission.

What is in 296, all of it verified locally today: return fire for a hand-aimed trooper; the fog-set memo and the no-draw-inside-the-sim fix (draw 2.5→0.9ms, sim 4.6→3.0ms); walls no longer drifting off the grid on resize; GUARD merged into HOLD; the core light carrying trooper state; a selected trooper being the player's, in aim and in movement; contact memory; ON ME as a follow; PERIMETER; a wall stop no longer reported as a MISS; and the damage numbers gone.

## Rover: the match now ends when the SIDE reaches six

Ian, mid-match: *"we have scored six and the game's still not over."* In ROVER.

The scoreboard he was reading is right; the win check was wrong. `renderEspn` sums every teammate's `rr.score[]` into one number per **alliance** and prints it next to a "to 6" taken from the same `RR_TARGET` — but `rrTick`'s win check compared that target against a **single team's** score. A side whose points were split across its two squads (3+3, 4+2) watched the shared number hit 6 while the match ran on, because no one team ever got there.

**This is the third instance of one bug class, and the first two are documented in this same file.** `ctfAllyScore`'s comment describes Ian filing the identical report ("reaching 6 on the shared scoreboard but the match kept running to 10"); `raidAllyBanked` is the second; Wreck already routes through `wreckScoreOfAlly`. Rover is the one objective that never got the treatment — and it is the one where it should have been most obvious, since Rover deals offense/defense **per alliance** (`rr.offAlliances`), so the side was already the unit of play everywhere except the single line that ends the match.

Fixed by mirroring the CTF shape exactly rather than inventing a new one. New `rrAllyScore(team)` sums the side; the win check, the score toast and the phase label go through it. **Storage stays per-team** — `mpSnap`, `espnTeamScore` and the results breakdown all still read `rr.score[t]` directly — which keeps the wire shape and the end-screen breakdown untouched.

The phase label was the same lie in miniature (`▶C3 V3 /6` beside an ESPN bar reading 6) and now groups by side too: one letter for a lone team, `T1:`/`T2:`/`T3:` for an allied pair (the colon so `T1` plus a score cannot read as sixteen). FFA output is byte-identical to before.

One trap in that label, caught on review before it shipped: the first version derived its alliance list from `rrAlliances()`/`settings.players` while `rrAllyScore` summed over `S.players`. Those are the same number on a host and **not** on a guest, which takes `S.players` off the snapshot while `settings` stays local — so the label and the scoreboard would have started disagreeing again on somebody else's screen, which is the whole bug wearing a different hat. It now derives the list from `S.players` exactly the way `renderEspn` does. Forcing the divergence (`S.players=6`, `settings.players=2`) shows the label and the ESPN bar still printing the same three numbers, where the earlier version would have drawn one side.

Verified by forcing the state rather than playing a match — `newGame()` rerolls the map every trial, so an A/B of live matches would have drowned in noise:

- **6-2v2v2, side at 2+3, one crossing → 6.** Match ends. `S.winner=0`, "Cyan + Violet takes the match 6/6!" — and the scoring team's own score was **3**. That is exactly the state that used to hang.
- **6-2v2v2, side at 2+2, one crossing → 5.** Match does **not** end. One more crossing → 6, ends, with the scoring squad on **4** and its ally on 2.
- **6-FFA no-op proof.** `rrAllyScore(t) === rr.score[t]` for all six teams before and after; the win still fires at 6 exactly as before. In every FFA/1v1 format `allyOf(t)===t`, so this fix cannot touch them.
- Rendering the labels never ends a match (`S.over` stays false through `updatePhaseUI`/`renderEspn`).

Ruled out as an alternate cause: `S.over`/`S.winner` **do** ride `mpSnap` (packed at the `S:{…}` block, unpacked in the guest rebuild), so this was never a guest-only "the host ended but I didn't" desync.

Noted, not fixed, because it is a separate bug: the ESPN bar's narrow-width short label is `allyName(a).slice(0,2)`, and every allied side is named "Team N" — so in any 2v2v2 match all three sides read **"TE"** in the compact strip. Same family as the Cyan/Coral one-letter collision that comment already warns about.

Local only — **no build bump, no ship.** The live web build still carries the bug until the next TestFlight ship takes `lanes.html` with it. Trio + `lanes.html` synced.

## The six-team scoreboard actually fits now — measured on every iPhone and iPad size

Ian: *"anything with six teams, it doesn't fit, especially on iPhone. I need you to test it on iPhone, iPad, all the sizes. Confirm it, verify it, and harden it so it doesn't keep changing."*

**Two real defects, and the second one had been quietly hurting every team count, not just six.**

**1. Pods painted over each other.** A `.eteam` is a flex item with `min-width:0` and, until now, `overflow:visible`. Once the bar reached its cap the flexbox shrank each pod *below its own content* and the content drew straight over the neighbouring side. Measured on a 375pt phone: a pod needed 67px and got 43, so six pods overlapped by 23–30px each. That is the mush.

**2. The bar was never using the width it already had.** `.espn` is absolutely positioned with `left` + `translateX(-50%)` and had no `width`, so it was shrink-to-fit — and for an abspos box the "available" width in that calculation is the containing block *minus `left`*, i.e. half the screen. The bar therefore collapsed to its **min-content** width and sat narrower than the `max-width` `cameraFrame()` had granted it. Measured 1v1 on a phone: bar **299px wide, needing 354px, under a 359px cap it never touched**. This is why even two teams spilled. One property — `width:max-content` — fixes it, and it is the reason 2- and 3-side layouts now come out clean without dropping anything.

**The fix for six is a measured density ladder, not a breakpoint.** Six sides need ~590px of content; the free span between the top pods is 359–421px on *every* iPhone in *either* orientation. No media query can conjure that room, so the bar drops content deliberately, in a fixed order, until it fits: **d1** drops the trooper pips (the board already shows every trooper — the one duplicate on the bar), **d2** also drops the mode label and the MP callsign text, **d3** also drops the round/target line and tightens padding, **d4** also drops the ▶ offence marker (the Rover phase label prints its own, and the pod keeps its green glow) and steps the fonts down. The colour dot, the side's tag and the score are never dropped: they are what the bar is *for*.

d4 exists because of something the first pass got wrong. The ladder originally bottomed out at d3, on the reasoning that the floor "is allowed not to fit, since `overflow:hidden` makes the failure a clipped tag rather than an overlap". Then testing with realistic Rover scores showed the floor being reached and the thing getting clipped was **the score**: `-6`, `-12`, `15` all cut off at six sides on a 375pt phone. Rover scores get wide in *both* directions — a 3+ player match subtracts a point from whoever's end zone was breached — so `.esc` now carries `flex:none` (the number is never the item that gives way) and d4 gives the ladder somewhere to go. A clipped `-12` reading as `-1` would have been worse than any of the things the ladder drops on purpose.

`espnFit()` picks the tier by **measuring** the real content against the real free span — no media queries, no team-count thresholds, no new magic numbers. That is the hardening Ian asked for: this file's own history is six hand-tuned offsets that each got re-broken by the next change to the bar's contents, and a measured tier self-corrects for any device, any team count, any squad size (pips scale 2–8 a side) and anything added to a pod later. `overflow:hidden` on the pod is the backstop underneath it — whatever else goes wrong, a pod can only ever clip itself, never paint on top of the side next to it.

Measuring the bar's own `scrollWidth` cannot answer "does this fit": mid-bug it read 357 against a 359px width while every pod inside was overflowing by 24px, because the flexbox had already shrunk them. `espnNeed()` asks with `width:max-content` instead, and restores both properties before returning.

**Also fixed, same readout:** the compact tag was `allyName(a).slice(0,2)`, and an allied side's name is "Team 1"/"Team 2"/"Team 3" — so all three sides in a 2v2v2 read the same bare **"TE"**. There is now an `allyTag()` that returns `T1`/`T2`/`T3` for a side and `CY`/`RO`/`AM`/`VI`/`EM`/`CO` for a lone team, matching the `T1:`/`T2:` the Rover phase label uses.

### Verified on the final build at 9 viewport sizes × 9 match configurations

iPhone SE 375×667 · iPhone 15 393×852 · 15 Pro Max 430×932 · the same three in landscape (667×375, 852×393, 932×430) · iPad mini 744×1133 · iPad Pro 11" 1024×1366 · iPad Pro landscape 1366×1024. Configurations covered 6-FFA, 6-2v2v2, 4-2v2 and 1v1 across TDM/Rover/CTF, with both a 3-trooper and a 5-trooper squad (pips are the widest optional element, so the small squad was *not* the worst case) and with negative Rover scores, plus multiplayer with presence dots and callsigns. (An earlier intermediate build was swept at 11 sizes including iPad Air landscape 1180×820; that number belongs to a build that no longer exists — the 9 above are the ones re-run against what is committed.)

Every one: **pod spill 0, no clipped tag or score, no pod-to-pod overlap, nothing off-screen, no collision with the phase pod or score pod.** Before: spill 18–30px on all three phone portraits and on 667×375 landscape.

Two things fell out of it. The bar is now **21–23px tall instead of 33–50px**, because the mode/round block no longer wraps to two and three lines on a phone — it reads as the "smaller and out-of-the-way" bar from the 2026-08-21 pass, only now it actually is one. And the ladder only degrades as far as it must: 6-FFA is d3 on a 375pt phone, d2 on a 430pt one, and full density from the iPad mini up.

Assertions that a future session should keep using, because each one caught something an eyeball would not:
- `pod.scrollWidth - pod.clientWidth` per pod, **not** on the bar (the bar lies).
- Every `.esc`/`.enmS`/`.enm` box inside its pod's client rect — `overflow:hidden` turns overlap into silent truncation, so a spill check alone would now pass a bar that reads wrong.
- Adjacent pods' rects not intersecting.
- Class stable across 60 consecutive `renderEspn()` calls and repeated settle passes (no tier oscillation — the fit is keyed on content-signature + span and is otherwise sticky; 500 renders cost 2.7ms).
- **Force the layout pass before measuring.** `cameraFrame()` is memoised for 250ms, so resizing a window and measuring immediately reports the *old* geometry. My first sweep did exactly that and returned byte-identical numbers for 375, 393 and 430 — it nearly got written up as "the CSS never responds to width", which would have been a fabricated root cause. `_chromeT=0; cameraFrame(); renderEspn();` a few times first.

Regression: 300 frames of `updateSim`+`draw`+`renderEspn` in 1v1/TDM, 6-FFA/TDM, 6-FFA/Rover, 6-2v2v2/Rover and 4-2v2/CTF — zero exceptions.

Local only, no build bump, no ship. Trio + `lanes.html` synced.

### Rover scores go negative, and the scoreboard never says why

Chasing whether the earlier "we scored six" report could have come from a **6-FFA** match (where the alliance-ledger fix is a no-op), I forced the case and it reproduces cleanly: a team can complete **six successful crossings and show a score of 0**. Verified end state of a 6-FFA Rover match driven to a win — crossings `[6,6,0,0,0,0]`, scores `[0,6,-6,0,0,0]`, conceded `[6,0,6,0,0,0]`.

That is the documented rule working as designed (`+1` to the runner, `-1` to the breached team once there are 3+ players), not a bug. But **nothing on screen ever says a point was taken off you** — the toast announces the runner's score, the bar shows a net number, and `rr.crossings[]` is tracked but only surfaces on the results breakdown. So "we scored six and it's not over" is exactly what a 6-FFA player would say while being scored on at the same time.

Two candidate causes for the original report, then, and they split by format: in **2v2 / 2v2v2** it was the alliance ledger (fixed); in **6-FFA** it is this, and it is a design question rather than a defect — worth surfacing the concede in the toast or the bar, but that is Ian's call and is not built.

Consequence that *was* built: negative and 2-digit scores are now part of the layout's worst case, which is what exposed the missing d4 tier above.

**One more defect in the ladder itself, caught by asserting the obvious.** Only one `d`-class is ever on the bar, so a rule written `.espn.d2 .epips{display:none}` simply does not apply at d3 or d4. The first draft wrote each drop once, which produced a **d4 that showed the pips and the mode label d3 had already dropped** — a "tighter" tier that was in places less tight. It still measured as fitting, purely because d4's smaller fonts happened to pay for what it had stopped hiding. Every selector now names every tier at or below the point its drop starts, and there is a standing check for it: `espnNeed()` at d0…d4 must be **non-increasing**. It is, in all nine configurations — and fixing it dropped the worst case from a wrapped `359x34` bar to a single-row `301x20`.

## Build 297 — the lens warp Ian tuned is now the default

Ian: *"whatever's on localhost right now, 8080, I think the lens warp; we should default this and then ship it."*

The lens had already shipped **on** at a deliberately gentle `lensK:0.35` ("the conservative end of the measured range"). What he was actually looking at was his own saved `hsl_tune` winning over that default — the standing gotcha, and this time it was the whole point. Read the live values off `localStorage` at `http://localhost:8080` and baked them **exactly** rather than re-guessing, per the feel-dials rule:

| dial | was | now |
|---|---|---|
| `lensK` | 0.35 | **1.2** (dial maximum) |
| `lensFlat` | 0.45 | **0.7** |
| `lensRings` | 44 | **72** (dial maximum) |
| `zoomCalm` | 0.2 | 0.3 |
| `zoomTight` | 2.4 | 2 |
| `zoomTightPad` | 1 | 1.4 |
| `zoomTightSlack` | 4 | 2.5 |
| `noiseMoveR` | 5 | 6 |
| `noiseShotR` | 7 | 5 |
| `noiseErrHex` | 2 | 3 |

He spent the lens dial and stopped at its ceiling: maximum bend, a wider flat pane so the bend is confined to the outer band, and maximum ring count so that harder bend has no visible steps. The zoom values moved in the same pass and belong with it — the lens buys field at the edges, so the frame it is applied to wants to sit differently. The three noise dials read as one deliberate change: footsteps carry a hex further, gunfire a hex less, and a heard bearing is a hex sloppier — movement is what gives you away now, and your ears point less precisely.

**Two dials were deliberately NOT baked: `musicVol` and `sfxVol`, both sitting at 0 in the saved tune.** Those are almost certainly mine — I zero them before every scripted run per the standing mute rule, and this session ran thousands of frames after doing so. `hsl_muted` is 0, i.e. he is not using the mute toggle, so a 0 there would have shipped a silent game to every new player off the back of a test-harness side effect. Defaults left at 0.1 / 0.12. If he actually wants silence by default, that is one word.

**Cost of the crank, measured.** The world renders into a `(1+k)×` buffer, so 0.35 → 1.2 takes the offscreen from 1.82× screen area to 4.84× — about 2.7× the pixels (1080×1373 → 1761×2238 at this canvas size). `draw()` went **1.208ms → 1.277ms** here, and the lens costs 0.857 → 1.277ms over having it off entirely. That is cheap on a desktop GPU and *bounded* on device, because the canvas backing store is capped at 800×1800 portrait / 2400×760 landscape rather than being device-pixel sized — worst case ~7–9 Mpx of offscreen. Still the first dial to look at if the board ever feels heavy on an older phone. Cycling team → tight → full → team never reallocates the buffer (it stays sized from `lensMaxK()`), so the build-293 match-start frame drop does not come back.

Regression: 1500 frames of `updateSim`+`draw` across 6-FFA TDM, 6-FFA Rover, 6-2v2v2 Rover, 4-2v2 CTF and 1v1 at the new defaults — zero exceptions.

**Correction to the build-296 log: `DEV_TOOLS` is `false`, and always was.** The 296 entry said it was still `true` and had to be flipped before App Store submission. That came from grepping the string `DEV_TOOLS=true` — which occurs inside a *comment* explaining how to enable the toggle locally. The only real declaration is `const DEV_TOOLS=false;`, and the running page confirms it. Nothing needs flipping. (A second reason to distrust a grep hit in this file: [[silent-shadowing-in-one-script]] is about the same hazard from the other direction.)

Ship flags at upload: `DEV_TOOLS=false`, `DEV_IAP_STUB=false`, `RELEASE_HIDE_MP=false` (multiplayer ships), PRO gating live in the trio and force-`true` only in `lanes.html`.

**Shipped.** `fastlane ios ship_upload` succeeded at 22:03. Verified what shipped rather than what was committed: the archive's `public/index.html` is `76662f86…`, byte-identical to `git show HEAD:app/www/index.html` and to the working tree, with `BUILD_ID='297'`, `CFBundleVersion 297` and `TUNE_DEFAULTS={lensK:1.2,lensFlat:0.7,lensRings:72…}` all present *inside the archived payload*. ASC max was confirmed at 296 before the bump.

**Web build published with it**, per the standing rule. Confirmed first that the live URL md5 matched `cascadeian`'s committed `lanes/index.html` (`976a7182…`) — which is what proves that repo is the thing actually being served — then pushed `lanes.html` → `lanes/index.html` and watched the live URL flip to `34458ef9…`, matching the local file, after ~40s of Pages propagation.

## Build 298 — the lens default actually reaches devices that have already played

Caught while building 297 onto Ian's phone: **the bake I shipped in 297 would not have changed his phone at all.** `TUNE` is `Object.assign({}, TUNE_DEFAULTS, JSON.parse(localStorage.hsl_tune))`, so a changed default only reaches a device with **no saved tune** — and `saveTune()` snapshots the whole object, so anyone who has ever touched a slider keeps every old number forever. This file already has four one-time re-seed sentinels for exactly this (`_cm2`, `_bf3`, `_grad5`, `_ian1`), and `_ian1`'s own comment names it "the stale-tune mask". I shipped 297 straight into it.

Added `_lens1` on the same pattern: a one-time force of the ten keys from the harvest — the lens trio, the four camera values from the same dial pass, and the three noise radii — through every saved store, then the sliders are his again. **`musicVol`/`sfxVol` are deliberately not in the list**, same reasoning as the bake itself.

Verified by staging a device that had played an older build (old lens/zoom/noise values written into `hsl_tune`, sentinel deleted) and reloading:

- all ten keys forced to the new values, in memory **and** persisted;
- `_lens1` sentinel set, so it fires exactly once;
- `musicVol`/`sfxVol` untouched at 0.1 / 0.12;
- **and the dial still belongs to him afterward** — a hand-set `lensK 0.5` survived a reload rather than being re-forced.

Build 298 (`BUILD_ID`, `CURRENT_PROJECT_VERSION` ×2, `CFBundleVersion`) rather than rebuilding 297, so no two payloads claim the same build number — the multiplayer mismatch warning is only worth having if the number is honest.

Installed directly to Ian's iPhone 17 Pro Max over the wireless `devicectl` tunnel rather than through TestFlight — no build burned on ASC, no processing wait. Note the Debug device build is not what TestFlight users get (no distribution signing, no release optimisation), so perf off it is indicative rather than final.

## Build 299 — the lens was never affordable, and the dock is gone

Ian: *"ship after removing the dock i dont think its necessary and takes up map space, also the draw is back up on 297."*

### The draw regression, and what was actually under it

He was right, and the cause is worse than the crank. Measured properly (batched draws, then **one** `getImageData` flush — canvas paint is deferred, so an unflushed timer measures recorded commands, not rasterisation):

| lens k | buffer | draw() before | draw() after |
|---|---|---|---|
| 0 (off) | — | 1.68ms | 1.47ms |
| **0.35** (old shipped default) | 1.63 Mpx | **21.68ms** | **3.22ms** |
| 0.7 | 2.58 Mpx | 27.56ms | 3.22ms |
| **1.2** (297's default) | 4.32 Mpx | **39.03ms** | **3.23ms** |

So my crank roughly doubled it — but **the lens had been costing ~20ms a frame since build 293**, at the gentle default, in every shipped build. The b293 note claiming "3.26ms" was measuring un-flushed command recording. Ian only felt it once 297 pushed it past the frame budget.

**The cost was not the bend and not the bigger buffer.** Splitting the frame: rendering the world into the oversized buffer is **1.37ms at any k**; presenting it was everything else. Uploading an *element* canvas that is also drawn into every frame forces a GPU→CPU readback — the browser cannot keep a surface accelerated while it is simultaneously a 2D render target and a texture source. Isolated at 2583×1673: paint 0.03ms, **paint + `texImage2D` 9.95ms**, and a plain `drawImage` present was no better (17.9ms in-frame). A freshly-painted canvas of the same size blits in 2.52ms — it is the *ping-pong* that costs, not the pixels.

Fix: make the lens buffer an **`OffscreenCanvas`** and hand it to WebGL with **`transferToImageBitmap()`**, which passes the GPU surface over with no readback. Same measurement: **9.95ms → 0.07ms, 142×.** Draw is now **flat in k** — the lens costs ~1.75ms whatever it is set to, so Ian can max the dial for free, which is the whole reason the harvest was worth shipping.

Guards: falls back to a real element canvas when `OffscreenCanvas` is missing or WebGL failed, because the banded fallback re-reads the buffer 44 times and a transferred bitmap can only be handed over once; a GL fault now also drops `_lensBuf` so the next frame rebuilds the right kind. `transferToImageBitmap` leaves the OffscreenCanvas blank, which is harmless — `draw()` already `clearRect`s the whole buffer before rendering into it.

### The dock

Removed. Every command it carried has a home, checked one at a time rather than assumed:

- **PASS TURN** — already the phase pod's own button; confirmed reading "PASS" with `tbOn()` true.
- **DOCK LEFT** — existed only to move the dock.
- **DESELECT** — board gesture, and `ensureSelection()` means "nothing selected" was never a stable RT state anyway.
- **REGROUP** — the one genuine orphan. Moved into the radial ring beside its twin ON ME (`orderRally(null)` vs `orderRally(ui)` is what keeps them distinct). The old comment said squad-wide commands belong in a tray rather than on a trooper's card; that rule was written when a tray existed, and PERIMETER had already broken it for the same reason.
- **ALL SQUAD** — not strictly orphaned (`toggleMultiSelect` builds the same group by tapping each trooper) but that is one tap against six on a phone, so it went into the ring too. The ring is now seven wedges; all seven run without throwing.
- **What genuinely goes** is the selected trooper's stat line (HP / range / cone / state). The core light is the state channel now, and he asked for the space. `SHOW_DOCK` puts it back in one flip.

**The removal was two edits, not one, and the second is the one that mattered.** Hiding the element only returns the band `cameraFrame()` measures. `adaptCanvasResolution()` carries a *separate* reservation that sizes the canvas itself (`dockW = isLand ? 168 : 0`), and with that left in, landscape reclaimed **15px instead of 168** — the change would have looked like it did nothing in the orientation Ian plays in. Measured board area against the previous commit served side by side:

- **iPhone landscape 852×393: +25.1%** (board width 1296 → 1621 canvas px)
- **iPhone portrait 393×852: +18.6%** (height 1315 → 1560)

Regression: 1900 frames of `updateSim`+`draw`+`renderDock`+`renderEspn`+`renderScore` across 1v1/6-FFA/6-2v2v2/4-2v2 in TDM, Rover, CTF, raid and zomboids, plus turn-based — zero exceptions. Ship flags `SHOW_DOCK=false`, `DEV_TOOLS=false`, `DEV_IAP_STUB=false`, `RELEASE_HIDE_MP=false`.

Build 299 rather than reusing 298: his phone already carries a 298 that does not contain any of this, and the multiplayer mismatch warning is only worth having while the number is honest.

**299 shipped and published.** Upload confirmed by fastlane; archive `public/index.html` is `58edde13…`, byte-identical to `git show HEAD:app/www/index.html`, with `BUILD_ID='299'`, `CFBundleVersion 299`, `SHOW_DOCK=false` and the `transferToImageBitmap` present path all verified *inside the archived payload*. ASC lagged again (still listing 297 several minutes after a confirmed upload — same processing delay as 296; trust the fastlane log, not the listing). Web build published to `cascadeian` after confirming the pre-push live md5 matched that repo's committed copy, and the live URL flipped to `2c7a892a…` matching local `lanes.html` after ~60s of Pages propagation.

## Build 300 — the build says which lens path it is running

Ian, on 299, on his phone: *"it's at 66 milliseconds"* — worse than the 40ms he read on 298. Two builds diagnosed by inference in a row, and inference had already been wrong once (he was reading 298 while I was reasoning about 299; his phone reported `Bundle Version 298` when asked).

`DRAW` alone cannot distinguish the two things that have each cost ~30ms in this renderer: a **slow present path** and a **bigger board**. Removing the dock grew the canvas, and the lens buffer is `(1+k)×` the canvas, so 299's buffer is ~1.5× the area of 298's — if the fast path is *not* live on device, the same stall simply costs more. That is a complete and plausible story for 40 → 66, and so is "the fast path is live and something else regressed". Nothing on screen could tell them apart.

So the build now says it. `_lensPath` records which present path actually ran — **`bmp`** (OffscreenCanvas handed to WebGL via `transferToImageBitmap`, the ~0.07ms one), **`cv`** (shader path but uploading an element canvas, i.e. a full GPU readback), **`band`** (no WebGL at all: 44 clipped `drawImage` annuli, i.e. 44 readbacks in one frame — a performance emergency at a 6.7 Mpx buffer, not a graceful degrade), or **`off`**. The perf HUD carries it along with both sizes: `SIM · DRAW · fps · L:<path> <buffer> c<canvas>`.

And a one-shot `console.log('[LENS] …')` on the first present, because Capacitor bridges the JS console to the native log — so `devicectl device process launch --console` answers "is the fast path live on this phone" directly, instead of asking Ian to read a HUD off his own screen.

Verified locally: path reports `bmp`, buffer 1761×3815 (6.7 Mpx) against an 800×1734 canvas. Note that buffer size — portrait canvas height grew from 1604 to 1734 when the dock's reservation went, and the lens multiplies it.

Local only, no ship. Trio + `lanes.html` synced.

## Build 304 — the lens ships off, because on iOS it cannot be cheap at any setting

Ian, after three diagnostic builds: *"So what the fuck do we do?"* Fair. Here is the answer with the numbers behind it.

**What the device actually said.** 302 split the present stage on his phone: `upload=35-47ms, shader=0-1ms, composite=4-9ms` against `draw=65-70ms` at 13fps. The upload is 85% of the frame — not the composite I suspected, not the shader, not the bigger board from the dock removal. 303 then raced the three ways of getting Canvas2D pixels into a GL texture, cycling them on sampled frames:

| strategy | upload on device |
|---|---|
| `texImage2D` + `transferToImageBitmap` — **the "fix" shipped in 299** | ~41ms |
| `texSubImage2D` into pre-allocated storage | ~40ms |
| `texImage2D` straight from the OffscreenCanvas | **~31ms** |

So the bitmap handoff that measured **142× faster** in Chrome on an M2 Ultra is **~10ms slower** on WebKit. My 299 fix was a pessimisation on the only hardware that matters, and I reported it as solved off a desktop number.

**The verdict is architectural.** Cost is ~7ms per megapixel of buffer and linear in buffer area. Buffer = canvas × (1+k)², canvas alone ≈ 1.4 Mpx — so k=0.1 already costs ~12ms and the old "gentle" 0.35 default costs ~24ms. **No value of the dial is both visible and affordable on device, and none ever was:** the lens has been ~20ms/frame on iOS since build 293, invisible because every measurement until today came from a machine where that upload is 0.07ms.

**So: `lensK` defaults to 0.** `lensFlat` (0.7) and `lensRings` (72) keep Ian's harvested values — they cost nothing at k=0 and are right the instant he raises it — as do the zoom and noise dials from the same harvest. `_lens2` forces `lensK` once through every saved store, because `_lens1` had pushed 1.2 onto those same devices a day earlier and without it his phone would sit at 13fps forever: the stale-tune trap pointed at its own predecessor.

**Also in: the upload path is calibrated per device instead of assumed.** The two strategies disagree by orders of magnitude between engines *in opposite directions*, so neither is a safe default and UA-sniffing is a guess. `lensBlitGL` times both once on the first present and keeps the winner, logging which. Chrome picks `cv` here at 1.95ms with the lens maxed; the phone picked `cv` too, at 31ms. Worth noting what that implies: **the real win in 299 was `OffscreenCanvas`, not `transferToImageBitmap`** — uploading an OffscreenCanvas directly avoids the element-canvas readback stall on its own.

Draw with the lens off: **1.67ms**. Regression: 850 frames across 6-FFA TDM, 6-FFA Rover, turn-based and CTF — zero exceptions.

The honest way to have this effect for real is the world rendering in WebGL natively, so the pixels never make the trip. That is a renderer rewrite, not a tuning pass, and it is a decision rather than a task.

## The renderer rewrite, part 1 — a WebGL world layer behind `EXP.glRender`

"Rewrite the renderer" got a measurement first, because the whole plan rested on one
unverified number: whether tessellating geometry in JS and feeding WebGL beats Canvas2D's
native rasteriser **on the phone**. Canvas2D does the whole world in ~1.4ms of C++; a JS
replacement that costs 5ms would have been thousands of lines spent making the game slower.

**Three device runs to get one trustworthy number, and the first two were unreadable.**
iOS clamps `performance.now()` to exactly **1.000ms**. Run 1 timed single frames and returned
`7/7/5/2/2/2/0/0` — every value a whole integer. Run 2 batched a fixed 24 frames, but the fast
GL paths only filled a 2ms window, so `webgl rebuild` came out *faster* than the JS tessellation
it contains, an arithmetic impossibility that is the tell for a quantised read. Run 3 sized each
batch to a 60ms+ window.

**Then the per-frame GL numbers turned out to be void anyway: `gl.finish()` does not
synchronise on iOS WebKit.** Those windows timed command submission, not rendering — the same
failure that produced the fake "3.26ms lens" in build 293. The measurement that survives is the
one that needs no flush, real animation frames through the compositor, on Ian's phone at
**2.92 Mpx (2x the game canvas)**:

```
display cap             17.00 ms = 58.8 fps
canvas2d only (today)   17.00 ms = 58.8 fps
GL board + 2D text      17.00 ms = 58.8 fps
GL + text + LENS max    17.00 ms = 58.8 fps
```

Against 13fps for the shipped Canvas2D pixel lens on that same phone. The arithmetic
reconciles independently: device logs gave upload 35-47ms + composite 4-9ms inside a 65-70ms
frame, leaving ~15-20ms of world render; at k=1.2 the oversized buffer is (2.2)^2 = 4.8x the
pixels, so a ~3-4ms base render x 4.8 lands in that window. GL deletes the upload entirely.

**Shape: a Canvas2D-compatible shim, not a call-site rewrite.** `app/www/js/gl-renderer.js`
answers to the same method names `ctx` does, so the ~83KB world layer draws in the coordinates
it always used and never learns the backend changed — which also keeps the diff small in a file
another agent commits to hourly. `#glcv` is a second canvas in the SAME grid cell as `#cv`, so
both get the identical fitted box with no absolute positioning to keep in sync. GL holds the
world; the 2D canvas becomes a transparent overlay for screen-space UI and queued text. Text
stays unbent on purpose — glyphs have to stay readable — but its POSITION is warped in JS to
mirror the vertex shader, or labels drift off the troopers they name.

**The lens is now a vertex displacement, and it is flat in k**: 1.97ms at k=0 -> 2.15ms at
k=1.2, measured across the whole dial. Verified against the shipped pixel lens on a frozen
frame: mean 6.07/255, 1.9% of pixels, the residual being resampling blur the GL path does not
have — it should look *sharper*. The warp geometry is exact: 0px movement out to 0.69·DR, then
18.8 -> 152 -> 423px inward at the rim. Flat centre, quadratic rim bend, as specified.

**Five defects that only full game frames exposed, none of which a synthetic scene would
have caught:**

- **`Path2D` was ignored.** Walls, being interiors and the reach outline all paint via
  `ctx.fill(path)`, and a native Path2D is opaque — so the shim filled whatever path was
  current and every hex rendered as wall art. Fixed with a Path2D **subclass**: it still *is*
  a real Path2D, so Canvas2D is untouched, it just also records its commands for replay.
- **`clip()` was a no-op, and that is an information LEAK, not a cosmetic bug.** The world
  layer's one clip is the fringe-sighting mask — a partially spotted enemy is shown only where
  you actually hold their body. Without it the whole enemy renders from a sliver. Implemented
  as a union of up to 8 discs in the fragment shader (the mask is a hex centre plus six
  directions, max 7). Any other clip shape is refused loudly rather than ignored.
- **Sub-pixel strokes were clamped to a minimum WIDTH**, which draws them solid. Canvas2D
  paints a 0.4px line as 1px at 40% coverage. The wall shard seams are deliberately thin
  (~2.5px in a ~7px band) and came out as bright bars across every wall. Now: hold the width
  at 1px and scale alpha.
- **`lineDashOffset` was stored and never applied**, freezing the marching-ants lane animation.
- **Text scaled by rewriting "9px" to "20.35px" is a different glyph run** — hinting and
  spacing differ, so centred labels rendered visibly wider. Now scaled by transform.

Plus `globalCompositeOperation:'lighter'` (what makes a bolt read as a glow) via ordered blend
ranges, and real gradient paint for fills and strokes. A multi-stop gradient FILL needs
subdivision, not per-vertex colour: `t` is linear in space so barycentric interpolation carries
it exactly, but colour is piecewise-linear *in* `t`, so interpolating between two vertices jumps
clean over any stop between them — a three-stop ramp across a rect measured 57.68% of pixels
wrong, now 0.00%.

State: A/B vs Canvas2D passes 12 scenes; on live game frames solid mismatched pixels are down
from 43.6% of the canvas to ~0.1% in 11 small clusters; 600 frames of live combat with zero
render faults; ~41-51k triangles in ONE draw call. **Default is OFF** (`EXP.glRender:false`)
and nothing has shipped. Remaining before it could: the last 0.1% of pixels, shadowBlur (6 sites,
currently ignored), GL context-loss recovery (it falls back to 2D but never retries), and a real
device pass on the actual game rather than a synthetic scene.

**Measurement rule earned here, the hard way: never time GL work with a timer around GL calls.**
`gl.finish()` lies on iOS. Drive real frames and read the frame interval.

## 2026-08-24 — The GPU board was never slow; the timer was

Reversed a conclusion from earlier the same day. The session opened with "GL is 3.5x slower
than Canvas2D on device" (39.66ms vs 11.34ms) and an approved plan to fix it by caching board
geometry in a static GPU buffer — 90.4% of a frame's triangles are board/wall geometry rebuilt
every frame, so the target looked obvious. **Both the premise and the plan were wrong.**

The 39.66ms came from the perf HUD's `_perfDraw`, a `performance.now()` timer around `draw()`.
On iOS WebKit that clock is clamped to 1ms and `gl.finish()` does not synchronise, so it
measures **command submission** plus the previous frame's GPU back-pressure. This repo's own
notes already said so about the lens; it got walked past anyway.

Measured properly on an iPhone 17 Pro Max (43,217 tris, 800x1738, 9 alive), comparing **within
each pass** so scene drift cannot confound it:

| pass | GL | Canvas2D | ratio |
|---|---|---|---|
| AAon#1 | 2.56ms | 22.00ms | 8.6x |
| AAon#2 | 2.31ms | 27.63ms | 12.0x |
| AAoff | 1.78ms | 21.75ms | 12.2x |

`EXP_DEFAULTS.glRender` is now **true**. Canvas2D at ~22ms a draw is also why `loop()` needs
its `FRAME_MS=1000/40` thermal throttle. Kept as a toggle rather than baked: the GL layer still
ignores `shadowBlur` at 6 sites (glow halos read flatter), differs on ~0.1% of pixels, and does
not retry after a context loss.

**Two other measurement methods failed first, both silently.** rAF frame interval gave seven
identical rows of `17.00ms` — the loop is throttled to 40fps and never saturates the display,
and rAF ticks at the refresh rate regardless, so interval can only see cost *exceeding* the
refresh interval. And a single pass with no warm-up read 18.15ms baseline / 34.69ms for `+sub`
against a ~2.2ms steady state, which also produced a confident "bufferSubData saves 1.13ms"
that evaporated once a discarded warm pass ran first.

What works, and is now `HSLGfx.bench()` (off by default, writes no persistent state): burst
`window.advanceTime(0)`, force rasterisation with a readback (`readPixels`/`getImageData` — the
flush `gl.finish()` refuses to be), and measure and subtract the state serialisation
`advanceTime` does on the way out (~70% of the window). `api.lost()` honours a `forceLost` knob
so the renderers swap **live on one scene**; `api.setAA()` rebuilds on a fresh canvas because
`antialias` is fixed at context creation. Two recorded passes with a drift gate — it flagged
177% on the contaminated run, 13% after the warm pass.

**Not claimed:** `bufferSubData` (2.88/2.25/1.75 vs baseline 2.56/2.31/1.78) and render scale
both land inside noise; MSAA is confounded because troopers died mid-run and the serialisation
baseline fell ~10.5ms -> ~4ms by the third pass. The component decomposition printed
`upload -0.13ms` — physically impossible, i.e. at its resolution limit. Trust the 10x headline,
nothing finer.

**The platform sign flips**: desktop Chrome on the same scene is Canvas2D 1.13ms, GL
1.88-2.03ms — Canvas2D *wins*. Desktop measurement would have confirmed the wrong answer, the
same way it did for the lens.

The static-VBO redesign is dead: its target was tessellation plus the re-upload of it, and GL
is already ~10x under budget. The edge lens is now essentially free, which was the thing
actually wanted five builds ago.

### Shipped: build 306 (2026-08-24)

TestFlight 306 VALID, uploaded 16:25:31. Archive verified byte-identical to HEAD for both
`index.html` and `js/gl-renderer.js`; shipped values confirmed in the archive payload —
`glRender:true`, `DEV_IAP_STUB=false`, `DEV_TOOLS=false`, `bench:false`, build 306. Web build
published to `cascadeian` and all 78 files verified live with `curl | cmp`. NOT submitted for
App Store review.

**305 was already spent.** The concurrent session had uploaded it at 15:33, not merely set the
number, so this work was never in it — checked via `fastlane ios asc_build_status` rather than
trusting the repo's `build-info.js`.

**`release:set` could not reach a new build number at all** while the generated iOS project
existed. It validates `app/ios/App/App/public/` against canonical `app/www`, but nothing in it
refreshes that copy — `cap sync` makes it and `configure-ios-project` only rewrites native
version fields. So the copy kept the old number, `assertRelease` failed on "Generated public
payload differs for build-info.js", and the rollback undid the bump. Fixed: the setter now
refreshes `public/build-info.js` before asserting, snapshotting it so rollback still works.
`ship_upload` also requires `SHIP_APP_VERSION=1.0`.

**The web build was missing files it now requires.** The live `lanes/` served only `index.html`,
`peerjs.min.js`, `img/` and `sfx/`. `BUILD_ID` now reads `globalThis.HSL_BUILD_NUMBER` from
`build-info.js`, so publishing the HTML alone would have left `BUILD_ID` undefined and silently
disarmed the multiplayer build-mismatch warning — which matters most on Mac Catalyst, where no
WebRTC means MULTIPLAYER hands the player to this exact build. `build-info.js` and the whole
`js/` tree are now published.

## 2026-08-24 — The long-press ring is the board's own honeycomb now

Reported as "blank buttons, no words" on the long-press menu. It was not a text-rendering bug:
`drawGlText` and the GPU board's text queue are fine — verified on real WebKit (iOS simulator,
same-origin iframe probe) across lensK 0/0.6/1.2 and all three camera modes, every label painting
pixels. What was actually happening is that the buttons had **left the screen**.

`ringOpen` derived the arc radius from the summed label widths — `R = max(HEXR*2.05, need/span)`.
That was survivable at 4 actions. The same day's dock removal moved ON ME, ALL SQUAD, REGROUP and
PERIMETER into this ring, taking it to 7, and the radius went with them: **106 world px in
landscape, 136 in portrait, against a designed ~40/52.** Measured in portrait on an 800x1726
board, SUPPRESS and HOLD sat at y=1718 of 1726 and PERIMETER at x=854 of 800 — at or past the
canvas edge. What was left around the trooper was the bare board lattice: blank hexagons with no
words in them. Exactly the report.

Second defect in the same function: buttons were fanned **by index**, so BREACH appearing, or a
lone survivor losing the four squad-wide entries, moved every remaining button to a new bearing.
No command ever had a spot you could learn.

Both are gone. Each command now owns a **fixed hex cell** measured out from the trooper's own hex
(`RING_SLOTS`, keyed by command identity — never by list position), and the button *is* a board
hex drawn with the same `HEX_COS`/`HEX_SIN` vertices as every cell on the map. Ring 1 is this
trooper's own orders (HOLD up, SUPPRESS upper-right, SPIN lower-right, ON ME upper-left, BREACH
lower-left); ring 2 is the squad-wide set that came in from the dock (PERIMETER up 2, REGROUP
upper-right 2, ALL SQUAD upper-left 2). The cell straight below stays empty on both shells — that
is where the finger still holding the trooper down is, the same gap the old open arc kept.

Cells tile, so buttons cannot overlap however many are showing; an unavailable command leaves its
cell empty instead of re-packing its neighbours; nothing travels further than two hex steps, which
is inside every camera framing there is. Turn-based gets it free — its SUPPRESS and SPIN key into
the same two cells as their real-time twins.

Labels are fitted to the hex (`ringFit`): largest font that stays inside, two lines only at a real
space. **Measured on a dedicated 2D context, never the global `ctx`** — under the GPU board `ctx`
is the WebGL shim and its `measureText` is a stub returning `label.length*6`, which ignores font
size entirely. `ringOpen` no longer measures anything at all, which also closes a live hazard: it
runs off a `setTimeout`, so if a world stage had thrown on the previous frame it was talking to
that shim. Splitting a long single word mid-syllable was tried and reverted — "PERIM-/ETER" bought
5.0 -> 6.9px and read worse than the smaller whole word.

`ringAim` (drag) and `ringHitAt` (tap) were an angular-wedge test and a rect test that agreed only
because the old arc gave every button its own bearing at one radius. Fixed cells put SUPPRESS and
REGROUP on the same bearing two steps apart, so both now share one nearest-centre predicate
(`ringSlotAt`) — what lights up under the finger is always what a release commits. The deadzone
over the trooper is structural now: its own cell carries no command.

Cell pixels are resolved once in `ringOpen` and never re-derived — re-deriving live would slide a
button out from under a finger already on it. So the two things that invalidate them CLOSE the
menu instead (`drawRing` bails): the trooper leaving the hex it was dealt around (march step, warp
landing, Rover/raid push-off), and `layout()` rebuilding the lattice (`_geoGen` — a rotate or
resize moves every centre *and* changes `HEXR`, so buttons would be both offset from their cells
and the wrong size for them). An arc drifting a few pixels was invisible; a honeycomb that no
longer lines up with the hexes underneath it is the whole idea failing.

Verified in both orientations (HEXR 19.5 vs 25.4), lens on and off, and at 1:1 device pixels on
the simulator — worst-case PERIMETER is legible in its cell, and with `lensK=0.6` in portrait every
label still lands inside its own bent hex. `test:unit` 52/52, `test:smoke` 6/6,
`test-ring-collapse` pass, `release:check` clean.

**Pre-existing, not from this work:** `test-objective-ledger-integration.js` fails on clean HEAD
("partner-banked flag base still pulsed as outstanding") — confirmed in a detached worktree at
HEAD with none of these changes. It runs first in `test:full`, so it aborts the run before the
other seven tests. And `DEV_TOOLS=true` is on HEAD and shipped in build 306; per CLAUDE.md it must
be `false` for App Store review.

### Same day — cut to six, one per surrounding hexagon

Ian, on the first cut: *"it should only be six, on me should take the place of regroup. It pretty
much does the same thing"* and *"all should fit in the hexagons surrounding the selected trooper."*

Eight commands over two shells became **six on the six hexes that touch the trooper** — nothing
reaches past one hex step now.

- **REGROUP deleted, absorbed by ON ME.** The distinction only ever existed in the code:
  `orderRally(null)` pulled the squad onto its own computed centre, `orderRally(ui)` pulls it onto
  the trooper you are holding. The gesture that opens this menu has *always* just named a trooper,
  so the null form was answering a question the long-press had already answered.
- **BREACH shares the SPIN cell**, and is the only cell that can change identity. They are the same
  kind of order — commit this body to violence, now, cyan — and they are situationally exclusive:
  SPIN is a melee whirl in the open, BREACH is what that impulse becomes when you are stacked on a
  wall with a team-mate. `ringActionsFor` emits one or the other, never both.
- **ALL SQUAD → ALL, PERIMETER → SPREAD, SUPPRESS → PIN, HOLDING → HELD, SPINNING → SPIN.** PIN is
  not an invented abbreviation: PINNED is what this game already paints over a trooper held down by
  suppressive fire, so the button and its own visible result finally say the same word. SPREAD is
  the pair to ON ME — one pulls the squad in, the other pushes it out. The engaged labels were
  shortened too, because a button that shrinks its own type the moment you press it reads as the
  press having broken something.

Layout: HOLD up · PIN upper-right · SPIN/BREACH lower-right · ON ME upper-left · ALL lower-left ·
SPREAD below.

**Fit is measured, not asserted.** Every one of the 13 labels that can appear was checked against
the hex's true edge (`x = R - 0.577·|y|`, evaluated at the text block's extreme y) at every HEXR
the game can produce — 19.5 (phone landscape) through the 42 cap. All inside, worst-case slack 4.3
world px, no vertical overflow. Nine of thirteen now sit at the size cap where the longest used to
solve to ~5 px. A lone survivor keeps PIN, SPIN and HOLD on their same three cells — losing the
squad-wide three moves nothing.

## 2026-08-25 — Every word on the board was invisible on real hardware (b306–307)

Ian on build 307: *"There is no text in the hexagons."* Asked whether the RF/MG/SN class letters on
his own troopers were showing: **"No — those are gone too."** That answer is the whole diagnosis —
this was never a ring bug. Since the GPU board shipped in b306, **every label the game draws in
board space has been invisible on device**: trooper class tags, PINNED, CYAN · DEPLOY, FLAG, END
ZONE, TAP TO CONFIRM, the turn-based overwatch marks, the last-contact `?`.

Under `EXP.glRender`, `#glcv` is the world layer and `#cv` is a transparent overlay carrying all of
that text. Both were grid items in the same cell with **no `position` and no `z-index`**, so their
order was plain document order, which puts `#cv` on top. That is what desktop Chrome and the iOS
Simulator do — which is exactly why four separate reproduction attempts across both came back
clean. On real hardware WebKit promotes a WebGL canvas to its own composited layer, and a promoted
layer composites **above** an unpromoted sibling regardless of document order. The board painted
over the entire text layer.

Fixed by making the order explicit and giving `#cv` a layer of its own so the compositor has to
honour it: `isolation:isolate` on `.stage`, `position:relative` on both canvases, `z-index` 0/1,
and `transform:translateZ(0)` on `#cv`. Identity transform, so layout, `getBoundingClientRect` and
`xy()` tap mapping are untouched. This cannot regress the reported state — the text is currently
100% invisible there — but note it is **diagnosed, not reproduced**: neither surface available here
exhibits the bug, and installing a dev build to his own phone to confirm was rejected because a
differently-signed install over the TestFlight app can wipe the data container, and that is where
his saved dials live.

**Also this pass — six commands, six hues.** Ian: *"there are still four that have the same color.
That's stupid. Use different colors, and use colors that fit the tone of the app. Don't just use
bland, flat colors."* `RING_BODY` was carrying SPIN, ON ME, ALL and SPREAD at once — four of six
buttons identical, i.e. most of the menu unreadable the moment the words fail. Each command now
owns a hue this board already uses for that meaning: HOLD gold (the watching golds), PIN ember (the
firing orange), SPIN/BREACH magenta (the warp/commit magenta — a body thrown at something), ON ME
cyan (your own team colour), ALL ice (the one entry that is a selection rather than an order, so
deliberately quieter), SPREAD spring green (the move-range green — it is a movement order).
`RING_COOL` stays slate: an absence of command, not one. Fills are a top-lit vertical gradient
falling into the board's dark rather than a flat wash, so a hex reads as an object catching light.
`RING_BODY` is kept as an alias of the cyan so any untouched caller still resolves.

## 2026-08-25 — Second shape harvest: Ian redrew all five troopers (device build 308)

His SHARE export from the phone, taken at 15:45Z on build 308. **Every one of the five shipped
silhouettes changed** — sniper 12 fields, rifle 9, burst 14, shotgun 9, shield 9 — so `BODY_ART` is
replaced wholesale for the second time (the first was the b234 iPad harvest on 2026-08-13). Baked
verbatim, round-trip asserted against the raw store: 5/5 exact.

**The mask gaps moved, and that is the part to not "fix" later.** Missing keys are deliberate art
under the transcribe-don't-normalize rule, and this pass they are in different places: sniper gave
up rel 5 and 6 and took 4 and 7, rifle gave up 7 and took 6, shotgun now carries neither 3 nor 8,
shield neither 4 nor 7. Ports moved too — four of five classes now sit `f2:0`, and every gray port
that was on `alternate` went to `together` except shotgun, which went the other way.

His two unshipped drawings — `rifle|c` (a crouch variant) and `sling|s` — stayed on the device by
his call: five only.

**19 feel dials baked alongside**, chosen as the ones where the shipped default has not moved since
the b236 `_ian1` bake, so a device/default difference can only be Ian's own slider: `boundRange` 5,
`zPacks` 3, `zStraggler` .15, `zRateMin` .9, `zRateMax` 1.25, `spinMs` 900, `spinBite`/`spinAllyBite`
4, `targetDelayMul` .35, `aimTightMul` .6, `aimLooseMul` 2.2, `steadyS` 2.5, `coverMs` 3000,
`coverHoldS` 10, `flockSpace` 6, `aiIdleMaxTurns` 1, `spawnPushS` 2.5, `spawnHideS` 1,
`spawnSafeHexes` 2. `steadyS` keeps its `*PACE` form as `1.875*PACE`, which is exactly 2.5 — the
dial was authored to scale with the tempo baseline and there was no reason to flatten it.

**Three things deliberately NOT baked.**
- **The lens trio** (`lensK` .4, `lensFlat` .35, `lensRings` 56). `lensFlat` is changing units in the
  rounded-rect rewrite landing in the same working tree — it was a fraction of the half-diagonal and
  becomes a fraction of each half-axis — so 0.35 is a number in units that are being deleted. A dial
  changing meaning has always been handled with a one-time sentinel here (`_cm2`, `_bf3`), never a
  bake. That rewrite is bringing its own `_lens3` at `lensK` 0.35.
- **`trackRampMul`** — the device holds 0.95, which is the *b236* value; the repo deliberately moved
  it to 0.9 afterwards. Baking it would have reverted that decision. This was the only genuinely
  stale dial in the whole export.
- **27 dials added after b236** where a device/default difference could equally be his slider or
  later drift in the shipped default — `neglectS` 4 vs 14, `ringWarnS`/`ringCollapseS` 5 vs 15,
  `aiSearchHoldS` 4 vs 10 and friends. Needs his read, not a guess.

**Still owed: the bake does not reach existing players yet.** Every device already carries a stored
`hsl_tune` (the migration lines write one on first load), and a stored value beats a new default —
the same trap the `_gl1` comment documents. Making these 19 land on a phone that already has the app
needs a new one-time sentinel, which must be sequenced after `_lens3` because the storage test
asserts `_lens3` is last. Left for whoever finishes the lens pass.

**Mirrors deliberately left unsynced.** `npm run release:check` reports artifact drift on
`index.html`, `cascade-lanes.html`, `lanes.html` and `js/gl-renderer.js`, plus generated-payload
drift — expected, not a fault in the bake. Syncing the trio would copy the half-finished lens
rewrite sitting in the same working tree out to the web snapshot. Sync (and commit) once that pass
lands and `test:smoke` is green again.

**`hsl_custom` not baked.** His export carries a triple-shotgun/triple-burst custom six; the shipped
default is the balanced `sniper, rifle, rifle, shield, burst, shotgun` sampler a new player meets on
the Custom slot. That is a taste call for him, not a harvest.

**Note for whoever is in this file next: the shape bake was clobbered once and re-applied.** Between
09:07 and 09:10 a concurrent session wrote `app/www/index.html` from a buffer it had read before the
harvest landed, and all five silhouettes reverted to the b234 values (the 19 dials, edited in place
on the packed `TUNE_DEFAULTS` line, survived). Caught only because the post-edit assertion was re-run
at the end rather than trusted from the first pass. If the sniper line reads `f2:7,...,gapMs:100`
again, that is the b234 set and the harvest has been lost a second time.

## 2026-08-25 — The edge lens is a rounded rectangle now, not a circle

Ian: *"im not digging how the map rolls up into a weird wave. in my head i was seeing like the edges
were in a device specific rectangle with smooth internal corners that bent the map into the
horizon."* Confirmed first that the lens was OFF in the frame he sent (`L:gl`, no `+lens`) — he was
describing the old shape from when he had the dial up, not a live artifact.

The old field was **radial**: distance from centre over the half-diagonal. Its flat pane was a disc,
so inside a 2.4:1 landscape frame it reached the left and right edges long before the top and
bottom — the compression arrived at wildly different times around the frame, which is the wave. No
value of k or flat could fix that; only the metric could.

Now the flat pane is a **rounded rectangle with the screen's own proportions** (`lensRectField`),
and the bend is distance *outside* that shape, so it starts at the same moment all the way round
and runs along the shape's outward normal — straight sideways at the sides, straight down at the
bottom, swung through the corner arc. `lensFlat` is re-read as the inset of each half-axis rather
than a radius; new `lensCorner` dial owns the corner rounding ("smooth internal corners").

**The first curve folded and had to be thrown away.** Shifting a point in by `k·u²·dMax` is the
obvious reading of "quadratic past the flat pane" and its derivative is `1−2k·u`, so above k=0.5 the
outer band turns over and maps back through itself: no inverse exists. Measured before catching it —
**197px of tap error at k=0.7, 410px at k=1.2**, eight and sixteen hexes, every one of them at the
screen edge the feature exists to expose. Replaced with `d/(1+k·d/dMax)`, whose derivative is
`1/(1+k·u)²` — positive for every k and u, so it can never fold, opens quadratically at the seam
just the same, and inverts in exact closed form (`lensStretch`). Verified: **0.00px** round-trip
error across a 21×21 grid at k=0.35/0.5/0.7/1.2 and at corner 0/0.55/1, and zero fold events
sweeping outward past the frame.

Three consumers share the one metric, as before: the vertex shader, `glWarpPt` (text) and `xy()`
(taps). The lens is now **GL-only** — `lensK()` returns 0 unless the GPU board is live, because the
old pixel path blits concentric annuli and a rectangle has none; rather than keep a radial blit next
to a rect shader, that whole path is unreachable instead of wrong. `_lens3` turns it on once at 0.35
as a starting point, for the same stale-tune reason `_lens1` and `_lens2` exist — a saved tune beats
a new default, and `_lens2` had already written `lensK:0` onto every device.

Also: the perf HUD said `(submit!)`, which was a note-to-self, not a readout (Ian: *"i didnt know
what it meant"*). It now reads `DRAW 4.2ms cpu`, shows fps against the 40 cap it is judged against,
and says `rest is GPU` in words when the frame is slow while SIM and DRAW are nowhere near budget.

**Carrying a concurrent session's work:** this commit also contains the 2026-08-25 phone harvest of
Ian's five redrawn trooper silhouettes (`BODY_ART`), which another session baked into the shared
file while this was in flight. Two things it caused, both verified by A/B against an
otherwise-identical tree:

1. `test-shape-sheet-ports.js` was hardcoded to the OLD rifle art (`release:'alternate'`,
   `gapMs:350`) and reported a shape-sheet defect that does not exist. Its expectations now derive
   from `BODY_ART`, so it asserts the behaviour — a release click flips the mode, a black-shot click
   leaves its gray counterpart alone — instead of one frozen drawing. Passes.
2. **`test-ring-collapse.js` now fails 3/3: "the ring never started collapsing in a full TDM
   match."** It passed on the identical tree with the old art. The redraw moved two more classes onto
   `release:'together'` (2 of 5 → 4 of 5), so both ports fire in the same beat and fights end before
   the shrink timer ever reaches a collapse. The collapse code is untouched and still works when it
   runs; what changed is that a standard TDM now resolves first. Flagged, deliberately NOT retuned —
   this is a balance consequence of Ian's own art and his dials to move.

## 2026-08-25 — suppression is a posture, a warp re-aims, and long lines bend with the lens

Three of Ian's reports, one pass.

**SUPPRESS is anchored to the hex you set it on.** `supHex` had been written by the
turn-based path and read by nothing, so a suppressing trooper could march, warp or get
shoved across the board still laying down fire from a lane he had left. Now: `startSuppress`
records the anchor (all three arm sites route through it — ring, turn-based, breacher);
one hex comparison per tick cancels it on ANY relocation and burns the 10s recharge; a
player's own move ends it up front and proceeds (that is the cost); auto movement — AI,
regroup crawl, rally — is refused outright while it runs, so the command cannot cancel
itself. Turn-based overwatch intercept now burns the recharge too instead of clearing the
flag by hand and re-arming free. The ring's SUPPRESS also gained the send-vs-apply split
every other order has: it wrote `u.suppressing` straight onto the unit with no host branch,
and `sup` rides mpSnap, so on a guest the button lit for one frame and the next snapshot
switched it off while the host never learned a suppress had been asked for.

**A warp re-aims down the lane you travelled.** The old rule only fixed a landing whose
carried facing was broken (nose in a wall, off the board), which left the common case
exactly as Ian described — blink through a gap and arrive still staring back down the
corridor you came from. `warpReaim` picks the deepest open lane biased toward the direction
of travel, and a player warp releases the sticky hand aim (focusSource 'user' never expires
on its own, so without that the stale lock won forever). No enemy bias: autoTrack already
snaps onto anything actually visible a tick later, so this only decides where he looks while
the lane is empty. Measured over 12 warps: hand aim released 12/12, aim moved off the stale
target 12/12, every one ending on a full-depth open lane. Retired `facingOffOrWalled`, now
unreachable.

**The lasers were never on different layers.** Everything goes through the one vertex
shader — but a shader can only move the vertices it is given. The weapon cone is hundreds of
per-hex vertices so it follows the curve exactly; the sight laser is two points, so the warp
slides the ends and leaves a ruler-straight span between them. Same artifact on the board
rim, the order path and cohesion links. Fixed geometrically in the GL shim: long strokes get
vertices inserted so the shader has a curve to bend. The field itself (lensRectField /
lensSquash / glWarpPt) is untouched — hit-testing reads it and editing it costs taps.
The step is measured, not guessed: at 22px a board frame went 51.4k -> 75.8k triangles
(+48%), because every hex edge is long enough to get cut and each inserted vertex also mints
a round joint; at 64px the same frame goes 51.1k -> 52.9k (+3.6%) and a full-width line still
tracks the true field to 0.75px at the shipped dial against 18px of real curvature. Cost is
in the count of cut strokes, not the cuts.

Two follow-ups after review. The **spawn push-off** in raid/Rover writes `u.order`
directly instead of going through `setMoveOrder`, so it walked past the auto-move refusal
and cancelled suppression at exactly `spawnPushS` — measured, 1200ms after arming, silently.
It now defers while a lane is held and resumes 1.2s after the lane expires (verified both
halves). And the multiplayer `suppress` receive predicate gained `alive`, so a request in
flight when the body dropped can't run `lockCurrentAim` over a corpse.

Checked and found already correct: `flattenArc` scales its segment count with device radius,
so rings from 20px to 300px land on the warped field at every bearing at max lens strength —
the two-vertex problem was strokes only, and arcs never had it.

Verified in the browser: 52/52 unit, smoke green, 160 rendered frames with no errors,
trio byte-identical, `release:check` clean. Local only — nothing shipped.
`test:full`'s objective-ledger case ("partner-banked flag base still pulsed as outstanding")
fails identically on clean main at ef4c5d9 — pre-existing, untouched by this pass.

## 2026-08-25 — a stunned trooper froze the whole match; the gray muzzle never left the wall

Ian, mid-match: "if Cyan is stunned, even if they have another person, it looks like they
can't get out. It says 'waiting on Cyan' ... when they can't move, they'll never be able to
move again," then confirmed in CTF: "whenever a person gets stunned and their turn is lost,
they never end."

The freeze was `tbRunAITurn` returning without either arming `tb.busy` or ending the turn.
Three steps did it — melee spin, tactical move, suppress — each calling its executor and
returning unconditionally. Stun is what made it fire *every* time rather than rarely: a stun
comes from a spin, so the stunned trooper is by construction standing next to the enemy that
stunned it, which is exactly what step 2 selects. The executor refuses (`tbActionActorLegal`),
the step returns anyway, and the seat sits there forever. The AI now chooses only from
troopers that can actually act, every executor call is `if(exec(...))return;`, and a seat with
nothing legal left passes. A human seat whose whole squad is stunned passes itself after a
beat (async, or a board where every seat is stunned recurses into a stack overflow).
`tbMoveRange` returns 0 for a stunned trooper so the green map stops promising a move that
would be refused in silence. `tbStallTick` is the backstop: 8s on a seat that is busy or
non-human forces the advance. A human thinking is never watched.

Reproduced first, in a real browser on real timers — `tools/test-tb-stun-turnlock.js` fails on
ef4c5d9 with "TB froze: a stunned AI seat never handed the turn back" and passes here. A
gTimeout-stubbing harness cannot see this bug at all; it reports the same "seat didn't advance"
on both builds.

Muzzles: `portSlideWant` was gated on `d!==0`, so a port with no facet offset never entered
the slide loop — and four of the five baked drawings put the gray port at `f2:0`, dead ahead.
The black port rode Ian's bearing curve off a wall while the gray one stayed nailed to the
nose and had its round eaten. A centred port now walks out from the nose to the first facet no
wall touches (shoulder side first, bounded at two facets — "until you reach a certain point").
Measured on a wall-hugging shotgun: black slides 1, gray now slides 2.

And the ray lost its veto on firing: `tbCanExecuteShoot` demanded `tbOutcome().kill`, so
tapping an enemy the geometry couldn't reach did nothing and said nothing (the tap path's own
`coverageInfo` check had already passed, so its message never printed). Candidacy still gates —
seen, in range, enemy, alive — but the trigger is the player's call, and a round into a
barricade chips it. `tbNoShotWhy`, written for exactly this refusal and never once called,
is now wired to both tap paths.

Raid dead time 2 → 5 turns. `tbRaidRespawn` shipped at 2 even though the note on
`raidRespawnTick` quotes Ian's own 2026-07-31 ruling as "four or five turns" — the comment
described an intent the table never played. Needs the `_raid5` sentinel to reach a device that
already has 2 saved in `hsl_tune`.

Verified: 52/52 unit, smoke green (both new regressions included in the suite), a 116-turn /
58-round AI raid soak on a dense board with no stall and no page errors, trio byte-identical.
Local only — nothing shipped. `test:full`'s objective-ledger case still fails identically on
clean main, pre-existing and untouched.

## 2026-08-26 — class movement patterns (EXP.classMove) + board 9 → 8

Real-time can now borrow turn-based's chess-piece movement lattice, behind an Experiments
toggle that ships OFF. Sniper slides the 6 straight axes (rook), burst cuts diagonals
(bishop), shotgun hops walls on 12 knight targets, shield lumbers 1–2 (king), rifle stays
omni (queen). Every class keeps a 1-hex step in any direction, so only the LONG move is
patterned — you can always sidestep out of a lane, which is what keeps a real-time firefight
from turning into a puzzle you solve while being shot.

Turn-based's own `tbClassReach` became `classReach(ui,{rt})` — one lattice, two rulebooks.
The only thing that differs is the per-hex legality test: turn-based keeps its raw
wall/fallenRing/unitAt checks verbatim, real-time swaps in `canStand`/`zocBlocked` because it
has two rules turn-based does not. `tbClassReach` survives as a one-line wrapper so nothing
turn-based changed.

Four things had to move together, and each was load-bearing:

`refreshReach` paints green in teleport mode again when the flag is on. Teleport normally
paints NO reach map — you free-drag anywhere and learn the recharge afterwards — which is
fine when every hex is legal and a refusal generator when it isn't. `extendPath` switches
from tracing adjacency to snapping to `reachMap.get(h)`; a knight hop has no walkable route
to trace, so this is the only construction that can express it. `performWarp`'s per-step
adjacency loop rejected knight jumps outright, so under the flag it validates the destination
against `classReach` instead — the mover and the green map now read the same function. And
`steps` takes the true displacement, since a jump stored as the two-element route
`[start,dest]` was pricing, timing and REPORTING itself as a 1-hex shuffle while crossing 3.

The contact clamp had to move into `classReach` rather than `rtMoveRange`: `pathReach`
ignores its `maxSteps` on this branch exactly as it does on the turn-based one, so the "known
enemy in your cone drops you to 2" rule would simply never have fired. It now collapses to
the shuffle ring, the one clamp that composes across all five pieces — halving a rook means
something, halving a knight does not.

The AI inherits the lattice free: `aiPlanUnit` paths through `pathReach`, so a sniper bot
slides its axes without a line of AI code changing.

`DEFAULT_BOARD` 9 → 8: 217 hexes against 271, 16 across instead of 18. Ground to cross was
getting cheap next to weapon reach (13/12/10/9/12), and the ring now has 5 collapse steps
rather than 6 — re-feel `shrinkS`. Ranges deliberately untouched: two changes at once and you
cannot tell which one moved the game. **Not a dial, and it must not become one without
riding the lobby** — the guest's snapshot apply lays the map out from its OWN
`settings.board`, and board size crosses no wire, so a host on 8 and a guest on 9 would each
build a different board with the cells-length guard stuck true forever. That is the
mismatched-board failure `BUILD_ID` exists to warn about, except both players are on the same
build and it would never fire.

**Solo only, deliberately.** `EXP` is per-device `localStorage` and crosses no wire, so two
players on ONE build can hold different values of this flag and nothing warns — `BUILD_ID`
only catches version skew. A guest's move rides `mpSendInput` to the host, where
`setMoveOrder` hands teleport moves straight to `performWarp`, and `classMoveOn` there reads
the HOST's flag: host-on/guest-off silently refuses a legal-looking free drag, host-off/guest-on
silently refuses the knight hop the guest was just shown in green. `classMoveOn` therefore
returns false whenever `mp.active`, and the panel description says so. Same argument that
keeps board size off a dial — if the flag ever needs to work online it has to ride the lobby
the way `settings.*` does.

New regression `tools/test-class-movement.js` (in the smoke suite). It asserts the geometry,
not the counts: a rook that had quietly degraded into a 4-step BFS still looks constrained on
a screenshot, so the test proves every non-shuffle destination sits on one of the 6 axes. It
also proves the flag OFF leaves the plain 3-hex omni reach and the empty teleport green map
exactly as they were, that the painted map equals the mover's lattice hex for hex, and that a
shotgun sealed inside a ring of walls still jumps out and prices the jump at 3 hexes. A fifth
section covers turn-based, because the shield branch was rewritten from a hand-rolled nested
loop into a KING-step BFS so the dial could drive it: the reachable set is unchanged, and each
neighbour's stored path is now a direct 2-element route rather than the old loop's
order-dependent dogleg. It also asserts that neither the shield nor the bishop can store a
route longer than `tbMoveRange`'s cap — the bishop is the one class whose path comes from
`shortestSubPath` rather than its own step count, so a raised `clsBishop` is the one dial that
could outrun `tbValidNetworkMovePath`.

Writing that test surfaced three fixture traps worth remembering: wiping the opposition ends
the match, so the first class measured passes and every one after it silently reads an empty
map; `unitKnownToTeam` memoizes for 150ms, so clearing every `seen` set leaves enemies reading
known and the contact clamp fires anyway; and `u.facing=0` with `aimAngle(0)` does not point
down `DIRS[0]` — four angle spaces, still four.

Verified: 52/52 unit, smoke green with the new test included, trio byte-identical, `lanes.html`
differing only by its `isPro()` gate. Local only — nothing shipped, no build bump.

## Training becomes a curriculum, not a five-step gate

Ian: "zomboids training, when a trooper is moved to a wall, it should cue the next part of
training, with wall push, and breach ... somewhere between waves, the long press menu training
should cue ... the wall peak, gun flip, and wingman mechanics should be explained. the full game
and mechanics should be explained slowly thruout."

The obvious move — grow `tutorial` from five steps to seventeen — is the wrong one, and the file
already says why. `tutorial` is a LINEAR gate that blocks each step until the player performs it
and then TEARS ITSELF DOWN at Wave 1 clear (`continueTutorialBattle`). What Ian described is the
opposite shape: opportunistic, reacting to what the board just produced, spread across waves, and
never finished. A twelve-step gate would also have contradicted `tutorialHandlePointer`'s standing
rule that training "never swaps in a tutorial-only input path or blocks a legal command".

So the lessons ride the OTHER teaching system that was already here — `guideState` keys and the
`#coachTip` card — and the opening move/aim/run gate is untouched. Twelve lessons in one ordered
registry (`LESSONS`), each a `{mark, arm(), title, text}`: the long-press ring, BREACH, wall shove,
shoulder flip, corner peek, wingman, cover stacking, PIN, HOLD, ON ME, SPREAD, warp recharge.

**Three properties are load-bearing.** (1) A lesson is purely presentational and never gates,
alters or consumes a command — that is what makes it multiplayer-safe, because `guideState` is
per-device and crosses no wire, and a lesson that gated anything would be a silent desync on ONE
build that `BUILD_ID` could never catch. (2) Arm predicates are pure board queries over the
player's own squad, polled on a 400ms budget clock from `loop()` rather than per frame, and outside
the `_inSim` block so `renderGuidance()` never lands inside the guarded draw stage. (3) Each lesson
retires forever by either route — the player does the thing (`guideMark` at the order site) or the
card is dismissed.

**The exclusion became one-way.** `currentGuide()` opened with `||tutorial.active` — no coach card
of any kind during training. That was right when the tutorial HUD was the only teacher, but the
wall work Ian wants cued fires DURING Wave 1, so training now lets lessons through while still
excluding the legacy move/aim/tactics cards that would restate the HUD's own NEXT MOVE line.
`lessonsAllowed()` holds them back until the gate reaches 'survive'.

**`dismissCoachTip` was a session-wide delete.** GOT IT — and the 7s auto-dismiss that calls the
same function — set `guideState.dismissed`, killing every remaining card until the next launch.
Against one terminal tips card that was a mute; against a twelve-lesson curriculum meant to arrive
across a dozen waves it is a delete. Dismissal is now per-lesson.

**Two bugs the regression caught that no screenshot would have.** The quiet gap between lessons
compared `performance.now() - _lessonDoneT` against a zero-initialised field — but `performance.now()`
is milliseconds since page load, so that is a comparison against PAGE AGE, and it silently suppressed
every lesson for the first nine seconds of a session. Zero now means "nothing has retired yet". And
`if(rt.phase!=='combat') return null` sat above every lesson, which made the two Ian placed *between
waves* — the ring and HOLD — unreachable, since regroup is not combat.

Board marks only for the two lessons that name a hex (shove, BREACH): a dashed outline at HEXR−3 on
the wall itself, in the ring's own hue — move-green for the shove, SPIN magenta for the breach.
Outline only, no fill, no `shadowBlur` in the per-hex loop.

New regression `tools/test-training-lessons.js` (in the smoke suite). It asserts behaviour, not
pixels: the gate stays alone on screen, wall contact arms PUSH *inside* training and reaches the
card through `currentGuide()`, regroup arms the ring, performing the action retires the lesson and
the gap holds the next one, dismissal marks one lesson and leaves `dismissed` false, a latched
payoff arms with nothing to perform, and no lesson key reaches `mpSnap()`. The board marks are
verified by spying on `hexPath`/`stroke` rather than by pixel diff — a same-state A/B readback here
measured a noise floor of ~1030 changed pixels against a ~690-pixel signal, so the mark is smaller
than the frame-to-frame churn it would have to be found in. The BREACH section carves a real
three-wall site rather than trusting the map lottery, since a valid formation needs three troopers
in a specific geometry, not two on a wall.

Verified: 52/52 unit, smoke green with the new test, trio byte-identical, `lanes.html` differing
only by its `isPro()` gate. Local only — nothing shipped, no build bump.

## The ring is built like the board (2026-08-27)

Ian: "can you make this menu more aligned with the theme and brand of the game?"

The six-cell command ring already had its palette pass (b304, one hue per command,
top-lit gradient bodies). What it did not have was *construction*. Every other hex on
this field is assembled out of pieces — a barrier is twelve rim shards around a solid
core, a trooper is twenty-four shards of its own hex — and the ring buttons were the
only smooth hexagons on the board. That is what made them read as UI laid over the
game instead of part of it.

`ringPlates` gives each button the same twelve rim wedges a wall has, around a core
(`RING_CORE=.54`, a shade wider than `WALL_CORE_R` because this core holds a word).
The wedge outer edges are half hex edges off `subRimPt`, the same split `wallShardAt`
resolves a bearing into, so a button's seams line up with the barriers behind it.
Batched into two Path2Ds (lit / unlit) rather than twelve fill+stroke pairs — the ring
repaints every frame while it is open and six buttons times twelve shards is 144 paint
calls a frame done naively.

**The plate count is the command's charge, and that retires the `⟳7s` countdown.**
`⟳` is an emoji-class glyph this project's visual language rules out, it was rendered
at ~9 world px, and worst of all it *overwrote the command's own name* — the one moment
a button stopped saying what it was, was the moment you were hunting for it. Now the
word stays put and the ring refills clockwise from the top. Missing plates are punched
down toward the board's dark rather than drawn as faint seams: the first pass used bare
seams and the charge simply did not read at arm's length. `ringCharge` reads the same
`supCoolMs` / `spinCoolMs` counters the countdown read, as a fraction rather than a
rounded second.

Plates wear the command's **true** hue even while `col` has gone to `RING_COOL` — the
grey body says "not yet", the plates are the part coming back, so PIN visibly rearms in
ember and SPIN in magenta from across the board. Armed and engaged brighten the plates,
they never add one: a cell you are arming must never look charged when it is not.

Two smaller corrections found while looking at it. The tether spokes were
`rgba(150,190,240,.5)` — the one mark on the menu painted a colour that named nothing;
they take the command's hue now and brighten with the armed cell. And the armed label
was `rgb(col)` on a `.62` fill of that same colour — magenta on magenta for SPIN, and
on a recharging cell the slate word came out *dimmer* than the resting one, fading
exactly as you read it to find out why nothing happened. Armed labels are light now;
`on` keeps its hue, which is what makes an engaged cell readable at rest from a distance.

Not changed, deliberately: the six hues, the fixed cell per identity, the gradient
bodies, the one-shot bloom, `ringFit`. Measured before touching them — every label
already fits its hex (widest is SPREAD at 32.8 of 37.7 usable world px), so the
apparent overflow when buttons overlap is neighbours painting over, not a fit bug.

Verified in the browser at three charges and both states, 52/52 unit, smoke green,
trio byte-identical, `lanes.html` differing only by its `isPro()` gate. Local only —
no build bump, nothing shipped.

**Flagged, not fixed:** `settings.teamFollow==='hold'` still removes HOLD from the ring
entirely (and Zomboids forces that setting). That gate was born with the ring, when HOLD
was only a statement about the ground and a squad-wide Hold made it redundant. It has
been wrong since 2026-08-23, when GUARD merged into HOLD: the command now posts a LANE
as well, and a player on Teammates→Hold has no way to post one. One gate to delete —
Ian's call.

## Every command speaks from the core light (2026-08-27)

Ian: "i need each command to implement a hue and or blinking pattern to communicate
visually what each troop is doing from the core light" — and, on where HOLD had gone,
"button missing."

**HOLD is back in the ring unconditionally.** `settings.teamFollow!=='hold'` gated it out,
a gate born with the ring when HOLD meant only "do not drift back to the squad", which a
squad-wide Hold position already guaranteed. Wrong since 2026-08-23, when GUARD merged in
and HOLD started posting a LANE as well as ground: a player on Teammates→Hold, and everyone
playing Zomboids (which forces that setting), had no way to post a lane and no explanation
for the missing button.

**The ring palette is now the trooper palette.** The six hues were a menu palette; they are
the whole language now — the colour of the button you pressed is the colour that trooper's
reactor burns until the order is answered. PIN and HOLD already spoke through the core, each
in a hand-typed near-twin of a ring hue (`255,122,90` vs RING_GUN, `255,213,106` vs
RING_EYES); both now reference the constant, which is the same near-duplicate problem the
08-25 palette pass killed on the menu and left living out here.

Pattern carries tense, hue carries the command:

| state | hue | pattern |
|---|---|---|
| SPIN / BREACH | magenta `RING_SPIN` | ramp, burning down with `spinMs` |
| PIN | ember `RING_GUN` | steady, brightness = burn left |
| ON ME | cyan `RING_RALLY` | breathe while he comes, stops on arrival |
| SPREAD | spring `RING_MOVE` | breathe while he walks to his arc → gold when posted |
| recharge | gold / magenta / orange | ramp (unchanged) |
| HOLD | gold `RING_EYES` | steady |
| stun · hit | icy blue · white | stutter · blip (unchanged, still overpaint) |

Breathe is `coreBreathe()`, ~0.4Hz off `gnow()` — a slow tide, not the per-frame oscillation
the board language forbids, and it runs on the virtual clock so slow-mo slows it. One shared
phase on purpose: a squad answering one ON ME breathes together and reads as a single order.

Two ordering decisions worth keeping. **ON ME and SPREAD sit ABOVE the recharge block** —
both states are walking, so their move recharge ramps every step, and below it the cyan and
green would never once be visible; "he is coming to you" outranks "he is mid-step". And
**SPIN outranks everything but damage**: a whirl is a second long and the most violent thing
this body does. SPIN and PIN are not team-gated (a trooper winding up or laying fire is
intel); ON ME, SPREAD and HOLD are — an enemy's standing orders are not yours to read.

`rallyMs` and `perimHex` now ride `mpSnap` (`ry`, `pmx`). Neither did before, and the host is
the only device that runs `updateSim`, so without that a guest would have seen its own squad
answering orders with dead cores.

Known and left alone: ON ME's cyan is close to the cyan team colour, so on a cyan squad the
hue is quiet and the breathe is doing most of the work. It is unmistakable on every other
team, and the alternative is giving "come to me" a colour that is not you.

Verified in the browser — all five states forced and photographed, plus HOLD present with
Teammates→Hold. 52/52 unit, smoke 6/6, trio byte-identical. Local only, no build bump.

## The chess bot learns to play, and FIRE joins the ring (2026-08-27)

Ian, in one sitting: *"turn based ai teams suck, the difficulty level is way different than
when they are on real time"*, then *"im still not able to fire when i want, and for those
situations id like to manually slingshot and activate it with long press menu"*, then *"i want
to see like an actual rubberband liek mechanism on the troopers bezel where he is firing from
and the laser should not be there"*.

**Difficulty did not exist in chess mode.** The AI skill row was hidden under `mode:'turns'`,
and correctly so on its own terms — every lever in `AI_SKILL` is milliseconds and orders per
tick, quantities a discrete turn has none of. But the consequence was that all three buttons,
in every turn-based match ever played, ran one fixed script. `TB_AI_SKILL` is the turn-based
half of that table: `focus` (which enemy), `threat` (which ground), `standoff` (what range).
Recruit is all zeros **on purpose** — at zero every term below collapses to the pre-today bot
exactly, so the easy tier is the old behaviour rather than a new guess, and there is no legacy
branch to keep alive beside the new one.

Four things the bot now does that it did not:

| | before | now |
|---|---|---|
| target | nearest completed lane (`1000-dist`) | finish the broken one; weigh the bite and the gun |
| ground | shot / range / cover / centre | ...minus what a known enemy already covers |
| range | hand table: sniper 5, rifle 3 | `AIM_PRECISION`'s own peak: 8 and 5 |
| objective | nothing at all | wants the flag, runs it in, hunts the runner |

The standoff table is the quiet one. It read sniper 5 / rifle 3 / burst 3 / SMG 2 / shield 1
against real peaks of 8 / 5 / 4 / 3 / 3, so every class was walking to a range where it shoots
**worse** — the rifle by two hexes, the sniper by three — and it stayed wrong straight through
the 2026-08-18 pass that moved those peaks on the stated rule that each class stands at its
own. `tbAiPeakRange` reads the live curve, so a re-tune or a STATPAT edit moves the AI with it.

The threat term is the one that answers Ian's comparison directly. Every term the move scorer
had answered *what can I do from here*; none answered *what can be done to me there* — and the
enemy seat moves next, so walking into a lane it already covers hands over a free shot. Cost
is split on whether the hex shoots back: standing in a lane you can answer from is a trade
(-18), standing in one you cannot is the blunder (-62).

Measured, both seats AI, 50 turns, 3 maps: recruit 1.3 troopers down and 2.0 plate damage;
veteran **2.7 down and 5.7 plate**, with more shots taken (9.0 v 6.7) and a closer fight
(5.0 v 5.7 hexes). Deliberately not a win-rate over whole matches — nothing here is seeded
and `newGame` rerolls the map every trial, so that number would measure the board.

Checked separately in CTF, because that is where the two new terms could have fought: the flag
gradient pulls toward a centre hex whose approaches `ensureFlagReachable` deliberately clears,
i.e. maximally exposed ground, and a veteran that refuses to close on the flag would read as
exactly the thing being fixed. It does not — both tiers capture, and veteran moved *more*
(61.5 v 46.0) while its matches resolved sooner. First pass at this reported `score 0/0` for
every run and looked like "the AI never captures": the probe was reading `S.score`, and
`ctfAward` writes `ctf.score`/`ctf.captures`. The instrument was wrong, not the game.

**FIRE.** Tapping an enemy asks `tbCanExecuteShoot`, which needs a candidate — seen, in range
— so the shot you want at fog, at a wall you mean to open, or past the edge of what your squad
currently holds had no gesture at all and died in silence. The ring's top cell (HOLD's, which
turn-based never uses — a chess trooper neither drifts nor loses its aim between turns) arms
the slingshot on that trooper; the next pull-back off his body fires down the lane you pulled
against, with no target involved. It **arms** rather than fires because the finger that picked
the cell is the finger that would have to pull. `tbExecuteSlingshot` picked up the same
`tbActionActorLegal` authority every other turn action carries and a `tbsling` wire action, so
a guest can use it too; `slingArm` rides the guest's snapshot rebuild the way `_vis` does.

**The band.** Two crimson lines from real rim facet points — `subRimPt`, the same vertex table
the 24 body shards are cut from — back to a pouch, and the red laser stands down while it is
out (two lines from one muzzle pointing two ways is what it looked like otherwise). The drawn
stretch is capped and sublinear: it says which way, never how hard, because nothing about this
shot scales with the pull. `SLING_PULL_MIN` is now the single number that decides what counts
as a pull, and it had to be: the pull branch in `pointermove` returns above the line that
normally cancels the long-press timer, so the ring bloomed mid-pull and the release committed
whatever cell the finger had drifted onto — a pull down and right fired SPIN instead of the
shot. Cancelled at the branch, and the timer itself now refuses while a pull is live.

Three MP details settled while the AI was in hand. `settings` rides `mpSnap` **whole**, so a
guest's `difficulty` is overwritten by the host's every snapshot — one tier governs the room,
and this is not the per-device `EXP`-flag divergence shape. The AI dispatch in `tbBeginTurn`
now refuses on a guest outright: nothing normally brings a peer there, but `tbStallTick`'s 8s
freeze backstop can force `tbAdvanceTurn` on any device, and that would have had a guest
mutating `units[]` on its own. And `slingArm` both survives the guest's snapshot rebuild (it
is a client-only intent, like `_vis`) and expires on the seat change in that snapshot — a
guest never runs `tbBeginTurn`, so the seat change is the only turn boundary it ever sees.

New regression `tools/test-tb-ai.js` (8 checks: peaks, focus fire, exposure, CTF errand both
ways, the tier row, the ring cell, off-seat refusal, and AI-vs-AI actually playing itself at
both ends of the dial). 52/52 unit, smoke green, trio byte-identical. Local only, no bump.

## Arming means going blind, and the platoon arrives (2026-08-27)

Three asks against the manual-fire work from earlier today, plus a mode.

**The laser is off the moment FIRE is armed** — Ian: *"the fire command should not
show laser, to make it harder"*. It was only suppressed mid-pull; now `slingLaserOff`
covers the armed state too. Arming is opting out of the sight: the thin red thread is
what makes a lane free to check, so a manual shot that keeps it is a manual shot with
training wheels. That left the armed state with no board signal at all, so the core
takes it — crimson `RING_FIRE`, steady, the same channel every other posture already
speaks through. You can see that he is ready; you cannot see where he is pointed.

**The band is one strand off the muzzle port** — *"even cleaner could be like a single
line from the muzzle port and u pull it back like a broken rubber band"*. It replaces
the two-horn fork strung across the shoulders, which had to guess where the bezel was.
`muzzleOffForPort` is not a guess: it returns the exact rim point the round leaves by,
bent barrel and all. Tapered rather than stroked — fat at the anchor, pinched at the
finger — because a taper says *stretched* without adding light, which a brighter line
would. Still capped and sublinear: it says which way, never how hard.

**10v10, free** — *"for a free 1v1 10 vs 10 mode needs to happen"*. Twenty bodies is
exactly the battlefield cap Ian set on 2026-07-30, not a breach of it: `maxSquadSize`
has always allowed `floor(20/players)`, and the only thing stopping a duel from
fielding ten was the hard `Math.min(6)` beside it. Moving that ceiling to 10 changes
precisely one format — 3 teams still solve to 6, 4 to 5, 5 to 4, 6 to 3, 2v2v2 to 2.
`squadCapLocked` greys the option out everywhere but the duel, and it stays out of
`PRO_GATES.squad`, so it is free.

The half that was not free was the corner. Placement picks the nearest UNUSED cell in
the deployment zone and a radius-1 corner holds seven, so the eighth trooper of a
platoon would have been handed **hex -1** — a unit standing nowhere, with no error
anywhere. `deployZoneRadius()` switches the zone to radius 2 (19 cells) for squads
past seven, and the centre steps in from `N-1` to `N-2` by exactly the argument that
put it at `N-1` in the first place: that is the furthest a complete hexagon of that
radius presses into a board corner without clipping.

Measured on desktop at twenty bodies in live combat: `draw()` 1.9 → 2.6ms median,
`updateSim` 0 → 2.2ms. Inside the frame with room, but that is a desktop figure — the
device is the real test, and 20 troopers is the most this game has ever drawn outside
a zomboid wave.

New regression `tools/test-platoon.js`: 20 deployed with no bad hex, no duplicate, all
in zone, none inside a barricade; free; legal in a duel and locked in every other
format with every other format's cap unchanged; and a live 10v10 that actually takes
casualties. 52/52 unit, smoke green. Local only, no bump.

**Note for whoever reads this next:** commit `b1eab14` was made by a concurrent agent
session while this work was still in progress — the content is this work and its
tests, and it is correct, but the message is not mine and this note is the missing
half of it.

## The blue laser was the cone (2026-08-27)

Ian, on the armed-manual-fire state: *"the red laser disappears but the blue laser
remains"*. Killing the thin red thread was half a job. The other drawing of the same
fact is `drawLane` — the weapon cone, painted as team-coloured hex outlines fanning
out to full weapon range. At board zoom, a long narrow cone of `HEXR-4` outlines with
the lattice gaps between them does not read as a cone at all: it reads as a **dashed
cyan beam** running off the trooper. Photographed before/after to be sure that was the
element rather than guessing at a line-drawing call, because nothing in this file draws
a literal blue laser.

So the rule is now the whole rule: **arming is opting out of the sight**, and
`slingLaserOff(u)` gates every readout that says WHERE HE POINTS — the laser, the lane
cone, and the peek edges (which read `aimAngleOf` and are a third drawing of it).
Everything that says where he IS or what he can reach stays: selection ring, side
stats, the red shootable-target rings, and the crimson core that says he is armed at
all.

`drawLane` also seeds `_selLaneSet` (the amber LOS hover tint) and `_laneMemo`. The
first goes empty, which is correct — no lane info while blind — and the second has no
readers anywhere. Pinned in `tools/test-tb-ai.js`: idle keeps the lane, armed loses it.

## A hex of laser, and the barrel stops flinching (2026-08-28)

Two follow-ups on armed manual fire.

**The stub.** *"maybe a short red laser, the length of a hex so the user can see when
the muzzle flips"* — armed now draws exactly one hex of thread from the port instead of
none. The full-length beam is what makes a lane free to check and it stays gone, along
with the cone and the peek edges; what comes back is only enough to read the BARREL:
which port is live and where it points. Same ray, same wall cut, so it can never say
something the round would not.

**The flip was firing into the wall it was clearing.** Ian: *"the muzzle auto flips way
too soon. it currently flips as soon as it reaches the wall, only to be shooting into
the other side of the wall."* The culprit is `wallSlideTarget`'s zero case — the moment
a wall's bearing rounds to dead-ahead, the port jumps to `-bezel`, the far shoulder.
That is right for a wall you are sliding ALONG and wrong for one you are pointed AT:
moving the barrel to the other shoulder does not clear a wall directly in front, so the
flip bought nothing and cost the shot, twice per wall, mid-sweep.

`portWantHeld` takes the raw slide only when it is actually clear. While it is not, the
port **stays on the physical rim facet it last had a clear line from**, and releases the
moment the sweep brings up a clear one on either side — which is Ian's own wording:
clamp the last shootable angle until the sweep reaches a shootable one. Latched as an
ABSOLUTE facet, not an offset from the facing, because the whole point is that the
muzzle holds still while your aim moves. Keyed on hex + `_wallGen` + which port, so a
step, a shot-out barrier, or the other barrel each start fresh; dropped past 3 facets,
since a barrel 90 degrees off the nose is no longer this trooper's aim.

Measured, 19 steps of a 7.5-degree sweep straight across a wall's bearing: the raw
slide leaves the barrel **in the wall on 7 of 19** angles — and the trace shows the
exact reported shape, `-1x` into the wall, then a flip to `1x` into the other side of
the same wall, for four consecutive steps. Held: **0 of 19**, with one genuine crossing
once the far side was actually clear. Both numbers are pinned in `tools/test-tb-ai.js`,
along with a check that measures the DRAWN laser (wrapping the path calls for one
`drawOrderAndFocus`) rather than probing pixels, which the easing camera makes a lie.

## Class movement is baked in, and it runs online now

Ian: "the web build often doesnt default to the class movement patterns as default" →
"i think its a default baked in from now on".

**It was never a defaulting bug.** Measured on the live `cascadeian` build before touching
anything: `hsl_exp` held `classMove:true, _cls1:1`, `EXP_DEFAULTS.classMove` was true, and a
solo match in combat reached 12 destinations — the lattice, working exactly as shipped. The
same trooper reached 18 (the plain omni ring) in two states: `rt.phase==='setup'`, and any
session with `mp.active`.

`classMoveOn` carried a flat `!mp.active`. The reason for it was real but narrow: `EXP` is
per-device `localStorage` and crosses no wire, so two players on ONE build could hold different
values with nothing to warn them — host-on/guest-off silently refuses a legal-looking free drag,
host-off/guest-on silently refuses the knight hop the guest was just shown in green, and
`BUILD_ID` only catches version skew. **Why Ian hit it "often" specifically on the web build:**
`mpInviteUrl` points every invite at `WEB_PLAY_URL?room=CODE`, and Mac Catalyst has no WebRTC so
pressing MULTIPLAYER there hands the player to the same page. The web build *is* the multiplayer
surface, so the one gate that disables class movement was firing most of the time it was used.

**Baking removes the disagreement instead of managing it.** `classMove` joins `EXP_BAKED`, so
every device forces it true at boot regardless of what any stale `hsl_exp` says, and its
`EXP_META` row is gone — a baked flag with a live toggle is a switch that lies. Two players on
the same build now cannot differ; two players on different builds are exactly what `BUILD_ID`
already exists to warn about. That is the same argument that makes every other baked mechanic
safe online, so the `!mp.active` term went with it.

**The audit that mattered before removing the gate.** Dropping `!mp.active` makes every *other*
term in `classMoveOn` newly load-bearing in multiplayer, where none of them had to hold before.
Checked each: `teleportOn()` reads `settings.mode` and `tbOn()` reads settings — both arrive via
`mpApply`'s `Object.assign(settings, snap.settings)`; `rt.phase` is synced; and `mustMarch(ui)`
reads `flag.carrier`, `raid.tokens[].carrier` and `rr`, all three of which ride `mpSnap`
explicitly (`flag:{hex,carrier,captured}`, `raid:{tokens:[[home,hex,carrier,dropped]],…}`,
`rr:{offAlliances,…}`). So the predicate evaluates identically on host and guest. Had any of
those been host-only state, the fix would have reintroduced the exact silent-refusal failure the
gate was protecting against — see the host-only-state-rides-the-snapshot rule.

`_cls1` stays. It is spent on any device that has one, but `test-storage-integration` asserts the
single coalesced EXP bootstrap write carries `_cls1:1`, and fresh installs still need the write.

`tools/test-class-movement.js` gains two sections, and **both were proved load-bearing by
reverting the source and watching them fail**: a multiplayer section asserting `classMoveOn()` is
true *and* that a sniper still reaches the rook's 4 with `mp.active` set (a predicate that says
yes while the lattice quietly does not run is the exact no-op shape this file already guards
against), and a stale-flag section that reloads with `hsl_exp` seeded to `classMove:false,
_cls1:1` — the real population, a device that opted out while it was still a toggle, where the
spent sentinel cannot help and only the bake can. Its `baked` assertion flipped from `false` to
`true`. CLAUDE.md's `EXP_META` list was stale in three ways and is corrected.

Verified: 52/52 unit, smoke green, trio byte-identical, `lanes.html` differing only by its
`isPro()` gate. Local only — no build bump, nothing shipped.

## 2026-08-28 — Room chat gets a vocabulary: four tabs of eight

Ian asked whether a keyboard could go in the multiplayer chat. It can't, and the reason is the
one already written next to `QUICK_CHAT`: free text is UGC, and App Store Guideline 1.2 wants a
filter/report/block story for open chat between strangers that a solo dev has to keep answering
forever. So the fix is range, not a keyboard — Ian: *"the chat needs to have extra stuff, so you
can communicate what you're trying to say, since you can't keyboard."*

The nine pills this replaces were **all courtesy** — GG, Thanks, Sorry, Well played, Nice shot.
The one job a preset list exists to do, getting a squad onto the same page mid-fight, had no
words for it at all: nothing said where the enemy was, nothing said what you wanted done,
nothing answered a question. `QUICK_CHAT_TABS` is four buckets of eight, ordered the way a round
actually goes — ORDERS (what to do), CONTACT (what you see), STATUS (what you are), SOCIAL (the
handshake). Yes/No/Good/Bad sit in Social because an answer is social before it is tactical.
Thirty-two lines, still two taps to any of them.

`QUICK_CHAT` is now **derived** from the tabs rather than written twice, and stays a flat array
of strings, so `sendQuickChat` and `chatReceive` did not change a character — the receive-side
whitelist that stops a tampered client broadcasting arbitrary text is untouched, and verified
still refusing both an injection string and free text. A layout can never become a second source
of truth for the vocabulary, which is the drift that would quietly reopen the hole the list
exists to close. `QUICK_CHAT_LEGACY` keeps the four reworded b321 phrasings on the whitelist but
off the buttons: during a TestFlight window two players are routinely on different builds, and
without it an older peer's `Thanks!` is discarded in silence — the player just sees their friend
say nothing.

**The tab strip broke the panel and the tests could not see it.** A fixed extra row pushed the
bottom edge 6px off a landscape phone (844x390, `top:58px`) — the last row of phrases simply
unreachable, nothing on screen to say why. Found by measuring `getBoundingClientRect().bottom`
against `innerHeight` at three viewports, not by looking at a desktop window where it fits fine.
The panel is now a flex column with a `max-height` built on the **worst** of its three tops
(112px, not the 58px of the breakpoint that failed), and `.chat-log` — which already scrolls —
is the child that gives, its floor dropped 88px→64px so it can actually yield. Clamping early on
the short-top layouts costs a few pixels of log; getting the per-breakpoint arithmetic wrong
costs a button you cannot press.

Parked, not built: Ian's other idea from the same conversation — a long-press signal ring on an
**empty hex** (ENEMY / WATCH / GO / HELP / FLANK / BACK) for commanding **AI teammates**. It is a
command system, not comms, and it needs its own gesture pass first: a still finger on empty
ground already means `orderLook` on release, so the hold and the look would collide.

Verified: 52/52 unit, smoke green, trio byte-identical, `lanes.html` differing only by its
`isPro()` gate; panel measured on-screen at 844x390, 390x844 and 1024x768. Local only — no build
bump, nothing shipped.

## 2026-08-28 — Signal ring: the same honeycomb, called on ground

Second half of the chat conversation. Ian: *"that's a good idea for AI teammates. It's not a
good idea for chat."* So the map half of what he originally wanted is a **command system**, not
comms, and it lives on the long-press over an **empty hex**.

I flagged a collision with `orderLook` and Ian dissolved it: *"that should be fine since i would
be looking at that spot to tell them where to look right?"* He is right, and it is the argument
for the gesture rather than against it — a **tap** on empty ground already means "I look there",
so a **hold** on the same point meaning "the squad does something about there" is the same
finger saying a bigger version of the same thing. Tap to look, hold to tell. Committing a signal
deliberately does **not** also turn your own trooper (pointerup returns at the `_ring.press`
branch before `orderLook`): the one you are holding is yours.

**The real bug was the cancel condition, and it is not the one I first wrote.** My plan was to
cancel the hold on any pointermove. The aim-drag branch sets `_aimMoved=true` on the *first*
move that reaches it with **no distance guard** — unlike the unit-drag branch, which has always
gated on `COMMAND_DRAG_THRESHOLD`. Cancelling on movement would have killed the ring on a 1px
thumb tremor, and `RING_HOLD_MS` was raised 340→500 *because Ian's finger rests while he
decides*. That is a gesture that fires almost never, which in this repo reads as "sometimes it
works", which is a bug report. It cancels on **travel past the same threshold every other drag
uses** — and `_ringDownPt`, written on every press since the ring shipped and read by nothing,
is finally load-bearing.

`_ring` grew a `sig` flag rather than a second menu: `ringAim`, `ringSlotAt`, `ringCommit`,
`ringHitAt` and `ringClose` all read the same object and none of them had to learn what a signal
is. `drawRing` skips the trooper-liveness checks for a ground-anchored ring (nothing to die
under it) and keeps the `_geoGen` one (the lattice still slides). `SIG_SLOTS` is its own fixed
cell map; `SIG_HUE` is one warm signal-white for all six, borrowing **none** of amber/orange/cyan
— those name eyes/weapon/body *for the trooper under your thumb*, and a signal is not addressed
to that trooper at all.

**WATCH is live; the other five are cells, not yet behaviours.** It points every non-player-held
trooper on your squad at the signalled hex with `setFocusHex(...,'user',dir)`, which arms
`aimHoldMs` **and** the `rfMs` return-fire grace — so the squad holds that bearing for a while
and still shoots back at whatever finds them. A permanent lock is the `user-aim-is-sticky-forever`
bug; an untimed hint would be ignored by the next scan tick. Bearing error measured at 0° for
both troopers.

`sigSquad(team)` takes the team as a **parameter**, caught while wiring multiplayer: `sigTeam()`
answers "whose squad is this device holding", which is right locally and exactly wrong on the
host, where it would have pointed the *host's* squad at a guest's hex. The receive clause
validates `k` against `SIG_SLOTS` and proves `hex` is a real integer index into `cells` before it
reaches `centers[]` — same discipline as `chatReceive`.

Verified by synthetic pointer events on the live canvas, all asserted: the hold arms and opens on
the right hex · a 6px tremor does **not** cancel · a drag past threshold does · a quick tap still
runs `orderLook` and opens nothing · sweeping onto the cell arms it, release commits, and the
whole squad's `focus` lands on the signalled hex with the player's own trooper untouched. The
client→board mapping was solved numerically from probes rather than assumed — `xy()` is
camera-bound and a hand-written inverse silently missed every cell.

`test-muzzle-port-wall` failed once on its **fixture** assertion (`'TAKE' !== 'WALL'` — the ray
did not happen to end in a barricade) and passed 3/3 on re-run plus the full check after: the
map-lottery flake this repo already knows about, not this change.

52/52 unit, smoke green, trio byte-identical, `lanes.html` differing only by its `isPro()` gate.
Local only — no build bump, nothing shipped.

## 2026-08-28 — The other four signals, and why HELP is a hole

WATCH shipped in `a97a51a`; ENEMY, GO, FLANK and BACK join it. **HELP is deliberately absent.**
On a ring anchored to GROUND it can only mean "converge on that hex and fight", which is GO plus
ENEMY — and this project has already paid twice for a button that duplicated another one (GUARD
folded into HOLD, REGROUP folded into ON ME). Its cell stays reserved in `SIG_SLOTS` so adding it
later moves nothing already under the player's thumb. Ian's call.

**ENEMY rides the noise pipeline, and that is the line that keeps it honest.** It writes
`noiseHex`/`noiseMs`, so the squad turns and stops being `cold` (noise feeds `vigilMs`, so
reactions sharpen) while acquiring **nothing** they have not seen down their own cone. Pointing at
fog and being believed is the whole value of the call; being granted a kill through it would be a
cheat — see no-sixth-sense-spotting. It keeps the noise path's three exemptions verbatim: never
steal a hand-set aim, never drag a trooper off something it can see, never outrank being shot at.
Asserted: bearing delivered, `seen` set unchanged, hand-aimed troopers untouched.

**GO/FLANK/BACK are built on `doRally`, not `setMoveOrder`** — deliberately. `setMoveOrder` takes
a one-shot path it can refuse in silence (setmoveorder-refusals-are-silent); `rallyHex` is an
*intent* the mover keeps pursuing, and it comes with the rgHold and objective-errand exemptions
ON ME already respects. `doRally` gained a `targetHex` and a `skipHeld`.

Three bugs the first pass shipped, all caught by asserting the property rather than that the
call ran:

1. **GO marched the player's own trooper.** `sigSquad` excludes player-held units, but `doRally`
   iterates the whole team off `units` and never saw that list — the feet half of
   selected-trooper-is-the-players. `skipHeld` fixes it; ON ME passes nothing and is unchanged.
2. **FLANK fell back onto the target hex** when both perpendiculars were blocked, which silently
   turns FLANK into GO. The player would press it, watch the squad walk up the middle, and
   conclude the button is broken rather than that no flank existed. It refuses out loud now.
3. **BACK could march the squad sideways and call it a retreat.** With the squad against a board
   edge the computed away-point falls off the map and snaps to a hex no farther from the threat.
   It now proves the destination is strictly farther than the squad currently is, or refuses.
   Swept across every 7th hex on the board: 8 worked, 1 refused, **0 wrong-direction**.

Also fixed: a signalled rally announced itself as "regroups to the centre", which is neither
where it goes nor what it is. The event feed is the only place a squad-wide order explains
itself, so it says "on that position" now.

Every derived destination goes through `sigStand`, which snaps to the nearest hex a body can
actually occupy and abandons past 3 — a computed point is not a walkable one
(snapshot-before-carve-and-radius-vs-reachability).

Verified live: the ring opens with all five cells and the reserved sixth empty; the setup-phase
gate refuses to open it at all; GO skips the held trooper and names the position; FLANK lands
standable and off the target; BACK never moved the squad the wrong way in 9 trials.

52/52 unit, smoke green, trio byte-identical, `lanes.html` differing only by its `isPro()` gate.
Local only — no build bump, nothing shipped.

## 2026-08-29 — 1.0 submitted for App Review, and builds moved to Xcode Cloud

Hex Squad Tactics **1.0 (build 323) plus the `hexsquad_pro_unlock` IAP are submitted, waiting
for review, auto-release on approval** — submission `7377bc67`. Pre-flight verified end to end:
RevenueCat offering→package→product chain live via the public API, IAP READY_TO_SUBMIT with
price/localization/screenshot, privacy label corrected to declare Purchases, sign-in-required
flag cleared, app price set free.

The submission surfaced why the App Store lane had never been exercised: **every local archive
is rejected ITMS-90111 because this Mac runs a macOS beta seed** — TestFlight swallowed 200+
such builds without a word. Builds now come from Xcode Cloud: `app/ios` is tracked (minus
`public/` and artifacts), `ci_scripts/ci_post_clone.sh` restores `node_modules` (the RevenueCat
plugin is a local-path SPM package) and stages `public/` from `app/www`, `capacitor-swift-pm`
points at an own-account fork (onboarding cannot "connect" repos other orgs own), the workflow
archives with App Store eligibility, and the build counter lives in ASC → Xcode Cloud →
Settings → Build Number. `cap sync` reverts the fork URL — re-apply before any cloud build.

## 2026-08-29 — Turn-based FIRE mode, and two window-size faults

Four reports, three of them real defects with one shared cause underneath.

**Manual FIRE ignored every wall.** `tbExecuteSlingshot` pushed its rounds with `wc:1,wcH:-1`
hardcoded — a literal "nothing is in the way" — so the slingshot was the only shot in the game
carrying no wall cut at all: `resolveShotFx` clamps its collision sweep at `wc`, and at 1 there
is no clamp, so the bolt swept the whole lane and took the first body behind any barricade it
crossed. The wall maths itself was never wrong; it was inline in `lineFireSpec` and the manual
path simply never called it. Lifted out as `muzzleWallCut` (adjacent-muzzle-artifact forgiveness
and all) and both paths now ask the same function. Measured across all six bearings at wall
distance 1 and 2: the round stops in the barricade, chips it, and the body behind is untouched.

**Tapping an enemy threw away the aim you had swept.** `tbExecuteShoot` overwrote `aimA` with
the hex-centre-to-hex-centre bearing on every tap, so an angle chosen through a gap or onto an
exposed shoulder was replaced at the instant of firing — Ian: *"it pops off of my line causing
me to miss."* A hand aim whose lane already reaches the tapped body is now kept verbatim; one
that does not still snaps, which is what keeps tapping an un-aimed trooper a working command.

**The ring that was there did not mean what it looked like.** The dashed salmon circle on every
enemy marked candidacy — seen and in range — which is a far weaker claim than a player reads off
a ring while aiming at somebody. It is dimmed and stays dashed; a SOLID ring in the FIRE cell's
own crimson now marks the one body the current lane actually reaches, drawn during a slingshot
pull as well as under a selection. Both read `aimImpactUnit`, the same geometry the round leaves
down, so the ring cannot promise a hit the physics will not take. Fog still wins: a body the
squad has not spotted never wears it, or the pull becomes a probe for invisible enemies.

**Pre-deploy was a third camera.** The setup branch of `viewCamera` capped zoom at a flat 2.6 and
ignored `cameraMode` entirely, so TIGHT and TEAM rendered identically during placement and the
board then popped at FIGHT — measured on an iPhone, 2.60 → 2.00 in TIGHT and 2.60 → 1.50 in TEAM.
It now reads the live cap for the mode you actually chose; both deltas are 0.000. The
`Math.max(viewZoom(), …)` floor went with it — 1 on a phone but 2.38 on a desktop window, where
it was flattening both framings all over again.

**Chat phrases fell out of the panel on a short screen.** At 568x320, 18 of 48 controls rendered
below the panel's own background, over the live board, with nothing to say a row of phrases was
down there. `.chat-quick` is now the second flex child that gives (`min-height:0` plus
`overflow-y:auto`) so the overflow scrolls instead of escaping.

Landed with two new browser regressions in the smoke tier: `test-tb-fire-mode.js` and
`test-chat-viewports.js` (eight window sizes, 320x568 through 1280x720, asserting each control is
reachable rather than that the arithmetic looks right). Local only — nothing shipped.

**Follow-up the same day, two things the first pass left open.**

*The lock ring lied on a multiplayer guest.* Keeping a hand aim made the host's copy of a
trooper's angle newly load-bearing: `tbExecuteShoot` sent `{shooter,target}` only, so the host
tested the kept-aim rule against ITS `aimA` — rebuilt from a quantised `focus` message and
dropped outright by every snapshot rebuild — while the guest drew its ring from the local one.
Two devices, two numbers, and the ring is the half making a promise. The angle now rides the
wire the way `tbsling`'s already did, gated by `Number.isFinite` on arrival. It grants a peer
nothing: aiming is free and unlimited in this mode.

*The chat clamp was pessimistic exactly where it could not afford to be.* Subtracting a flat
124px — the worst of the three tops this panel takes — threw away 66px on the 568x320 landscape
phone, the one viewport with none to spare, so the phrase block was squeezed to 34px against the
log's whole floor. `--chat-top` is declared beside `top` at each breakpoint and both read it, so
the bound is exact everywhere; the log floor drops 64→44 and the phrase block gets one of its
own at 96 (tab strip plus two rows). Measured after: panel 250px instead of 196, phrases 96px,
log 83px, every control inside the panel and on screen.

## 2026-08-30 — build identity had drifted two builds behind the lane that ships it

*Canonical `build-info.js` said 323 while TestFlight already held 324 and 325.* Xcode Cloud
numbers each build with its own run number and ignores `CURRENT_PROJECT_VERSION` entirely, so
every push since the number was last set produced a build whose `CFBundleVersion` advanced on
its own while the in-page `BUILD_ID` stayed frozen. Two different TestFlight builds therefore
both introduced themselves as 323, which is worse than carrying no number at all: the
multiplayer join check compares `BUILD_ID` and tells the two players they match. They did not —
325 carries the TB fire-mode wall cut and the `tbshoot` aim angle, 324 carries neither, and a
guest on the older one computes its own fog and rays from different code. Canonical is now 326,
which is the number the next run will mint, so the two agree again at the moment it lands.

*Build 325 was already exactly `e947df8`.* Worth recording how that was established, because
the archive is not built on this Mac any more and the old "diff the `.xcarchive` against HEAD"
check has nothing to diff: there is no local archive newer than 08-28. Xcode Cloud records the
commit it cloned, so `/v1/ciProducts/<id>/buildRuns` is the authority — run #325 names sha
`e947df80`. Note the collection comes back ascending, so `limit=3` returns the three *oldest*
runs; a poll that trusted it reported #323 as current and would have declared a stale build
finished.
## 2026-08-30 — Guest turn-wait camera parity

Online turn-based guests can now use MAP / TEAM / TIGHT while another seat acts. The
old waiting branch changed the control label but silently forced the camera back to
the full board. Turn authority is unchanged: off-turn movement remains rejected.

## MP guest parity — impact FX, sound, feed, reach (2026-08-30)

Ian: "the guest experience is way shittier than the host's." It was, and the
cause was one line: `if(mp.active&&!mp.isHost)return;` on the first line of
`updateSim`. Everything a fight *looks and sounds like* was pushed below it.

Four FX arrays — `hitFx`, `plateFx`, `coreKillFx`, `booms` — existed only on the
host and were absent from `mpSnap`. A guest watched rounds arrive on a board
where nothing broke, flashed or made a noise. They now ride the snapshot.

Every world pixel goes **hex-relative** (`h` + `ox`/`oy` in HEXR units),
following the `fox`/`foy`/`fd` precedent `shotFx` already set. The guest lays
its board out from its own aspect ratio, so HEXR and every `centers[]` entry
differ from the host's — a copied host pixel lands nowhere near the shooter.
`coreKillFx` sends its two hex indices instead of four pixels; `booms` sends the
hex alone, because `seed:(k%7)+1` is a pure function of it. `plateFx` was
already unit-index + relative-slot and needed nothing but a clock rebase.

Guest audio is cued off the wire arrays, **keyed on identity, never a time
watermark** — `clockOffset` is recomputed every snapshot, so a high-water mark
re-fires everything it drifts past. Keys and ages read the host clock
(`snap.now`) so a re-applied snapshot is silent.

Also: the kill feed syncs (receive-side length clamp, same rule as
`chatReceive`); `lastEvent` only overwrites when the *host* line changed, so a
guest's own status text is no longer wiped 11×/sec; `refreshReach()` runs on
apply (throttled 200ms) so the green map isn't round-start stale all match; and
`_ringPhase` advances per frame on a guest so the armour sway breathes instead
of stepping at 11Hz (the next snapshot re-anchors it from `rph`, so no drift
from host-authoritative plate angles).

Cost: ~390 bytes on a 16 KB snapshot. New regression `tools/test-mp-guest-parity.js`
in the smoke suite — asserts on two pages with deliberately different HEXR.

**Signals too (same pass).** `sigFx` was never in the snapshot either, so a mark
painted on the sender and the host and nowhere else. `sigFxPush` now records the
signalling team and the array rides `mpSnap` as `sig`. Enemy marks are dropped
at **apply**, not at draw — an enemy client should never hold the hex you
pointed at, and the alliance test is the same one visibility uses.

## 2026-08-30 — Guest parity, part 2: controls and refusals

Ian: "I want the guest experience to be the exact same as the host's." Part 1
(`a08bb6e`/`004f6ac`) gave a guest the *fight* — impact FX, audio, kill feed,
signals. This is the rest of what was still host-only.

**Every refused order now says why.** The input chain in `mpHostReceive` is a
wall of validity guards, and a request that failed one simply vanished: the
guest tapped, nothing happened, nothing explained it. New `mpRefuse(conn,action,msg)`
names the actual cause back down the same pipe as `{t:'note'}` — not your turn,
that trooper isn't yours, suppression is recharging, deployment is closed.
Throttled per connection (1200ms on an identical reason) so a held finger can't
flood the wire, and clamped receive-side to 140 chars like `chatReceive`. An
order claiming *another seat* is still dropped in silence at the transport —
a forger gets no confirmation.

A note has to survive the very next snapshot, so `mpApply`'s `lastEvent`
assignment is gated on `mp._noteUntil`. The host line is still *tracked* while
the hold runs, so it never replays late.

**Pause and rematch are shared-match actions, so they route like every other
order.** The pause button is no longer hidden from peers; `toggleRun` on a guest
sends `{action:'run',on}` and never touches `rt.running` itself. `bannerBtn` and
`mRematch` send `{action:'rematch'}`; the host runs `newGame()` **and syncs in
the same call** — `newGame()` rerolls the map, and one 90ms tick of old board
against new unit positions is a frame of nonsense. ⚠ Behaviour change worth
saying out loud: a guest's pause now stops the sim for the whole room, exactly
as the host's does. That is what "the same experience" means here.

**The setup sheet opens for a guest, read-only.** `mSetup`/`mRematch` are back in
the battle menu, `lobbyConfigBtn` shows for everyone (labelled VIEW SETUP), and
`openSheet` sets `body.sheet-peer`. A capture-phase click handler on `#setupSheet`
swallows wizard controls — scrolling is untouched, because it only intercepts
clicks — and `#wizPeerNote` says whose choices these are.

**Deliberately NOT changed:** `flightDials()` still hands a guest the host's
`mp.tn`. That is not a lockout, it is correctness — rounds have to fly at the
same speed on both screens or they land in different places (Ian 2026-08-01:
"bullets online are way slower than on the app"). And the hard invariant is
untouched: `updateSim` still bails on line one for a joiner, the AI gate stands,
and every order is still a request the host validates.

Regression: `tools/test-mp-guest-controls.js`, in the smoke suite. The sibling
parity test drives `mpSnap`→`mpApply` and never exercises `mpHostReceive`, so
this one stubs a connection on a real host page and feeds it deliberately
invalid orders. 52/52 unit, 14/14 smoke.

## 2026-08-30 — the guest's aim was three separate defects

Continuing "I want the guest experience to be the exact same as the host's."
`a14aee8` named every refused order; two things were still wrong with it, and
then the aim itself turned out to be broken end to end.

**The refusal had no screen.** `lastEvent` lost its only readout when the dock
came out (`SHOW_DOCK=false`, 2026-08-24) — a scan of every non-assignment read
finds zero that write to the DOM. So every reason `a14aee8` added was invisible.
Refusals now speak through `#mpBanner` (`mpFlashNote`, amber/warn styling, never
the green `.ok`), and `renderMpBanner`'s two stomper lines exempt a `note` so a
render running many times a second can't wipe a sentence before it is read.
Worth knowing beyond MP: ~80 other `lastEvent=` sites are writing to a dead
variable for the host too. Not touched — that's a product call, not a bug fix.

**The read-only setup sheet swallowed taps in silence** — the same defect the
whole pass exists to kill. `#wizNext`/`#wizDeployNow` are hidden for a peer (a
guest has nothing to commit), and a swallowed tap now bumps `#wizPeerNote`, so
the thing that explains the refusal is the thing that flinches. The note sits
above `#wizBody`, which is the only scroller, so it cannot scroll out of view.

**Aim — three defects, one gesture.**
1. The host threw the angle away on arrival. `mpHostReceive`'s `focus` branch
   called `setFocusHex`, which has never touched `aimA`; only the local
   `orderLook` path set it. A host player aimed freely, a guest effectively
   aimed in twelve steps. The continuous angle now rides the order (`msg.a`,
   `Number.isFinite` gated), exactly as `tbshoot`'s `ang` already did.
2. `aimA` never came back. `aimAngleOf` returns it *instantly* for a hand-aimed
   trooper and `lineFireSpec` fires down the same value — but it wasn't in
   `mpSnap`, and `mpApply` rebuilds every unit. So every client drew the eased
   facing while the host fired the hand angle: beam and bullet were two
   different lines on every screen but the host's. `aa` now rides the wire and
   eases on the guest beside `faceAngle`, same pass, same rate.
3. Nothing answered the tap for a round trip. Client-side prediction (Ian:
   "I'm leaning on client-side prediction too"), scoped to aim only. `_aimPred`
   lives **outside** `units[]` on purpose — `mpApply` rebuilds them ~11x/sec and
   a joiner must never mutate shared state. One accessor, `handAimOf()`, feeds
   both the beam and the bullet so they cannot drift apart. A prediction is
   retired when the host confirms it (set, not eased — the trooper has been
   drawing that angle since the tap) and dropped after `AIM_PRED_MS`, so an
   order the host refused snaps back instead of lying forever.

`tools/test-mp-aim-prediction.js`, in the smoke suite. Its discriminator is the
one that matters: after `mpApply` runs, no predicted value may be sitting on a
unit. 52/52 unit, 15/15 smoke. Local only — nothing shipped.

Follow-up the same session: two places where the new aim path had *moved* the
divergence instead of closing it.

`orderFocus` gained a 4th arg (`aimA`) and, when a caller didn't pass one, it
derived a bearing from the focus hex and sent that. Only one caller is affected
— `lockCurrentAim`, the GUARD/SUPPRESS lock — and the host's own path for that
command is `setFocusHex`, which has never written `aimA`. So a guest's GUARD
snapped its aim to a hex centre while a host's GUARD left the free aim exactly
where it was. Now: no angle handed in, no angle on the wire.

Turn-based free aim never left a guest's device at all. Both swept-aim branches
in `tbPointerUp` wrote `facing`/`faceAngle`/`aimA`/`focusSource` straight onto
the unit — authority on a host, a lie on a guest, since `mpApply` rebuilds
`units[]` about eleven times a second and reverted it inside 90ms. Both now call
`tbCommitSweptAim`, which sends a focus order with the continuous angle on a
guest (prediction covers the trip) and writes locally on a host or in solo. The
regression grew two parts: a three-arg `orderFocus` must put no `a` on the wire,
and a guest's sweep must be sent rather than written. 52/52 unit, 15/15 smoke.
Local only — nothing shipped.

## 2026-08-31 — the build number now comes from the thing that mints it

*A tracked constant could only ever be right for one push.* Xcode Cloud numbers every build from
its own run counter and starts a run on each push, so `BUILD_ID` went stale the moment anyone
pushed without bumping — 324 and 325 both said 323, 328 and 329 both said 328. Bumping by hand
does not fix it either, because a push CANCELS the run in flight: a session pushed
`Release: build 338`, killed run #338 with it, and shipped as #339 still reading 338. Three
independent misses in two days, and every one of them makes the multiplayer join check assert a
match between builds that genuinely render different boards.

`ci_post_clone.sh` now writes `public/build-info.js` from `CI_BUILD_NUMBER`. Nothing to remember
and nothing to race: the number is taken from the counter that assigns it, at the moment it is
assigned. A missing or non-numeric value keeps the tracked file and logs loudly rather than
writing an undefined global — that would mismatch *every* peer instead of none, which is the one
outcome worse than drift. Leading zeros are stripped, because `0330` is a legacy octal literal
and reads back as 216.

`App.getInfo()` was the obvious alternative and is the reason this took a second look: it needs
`@capacitor/app`, which means a new package in `CapApp-SPM/Package.swift` — the one file `cap
sync` rewrites and that has to be hand-patched back to the fork URL before every cloud build.
A version string is not worth touching that.

*The web build has to carry the same number or the warning cries wolf.* Native is stamped, the
web build is not, so a stale tracked constant there would warn two peers running identical code —
and Catalyst, which has no WebRTC in its WKWebView, hands its players straight to the web build,
making that the common pairing rather than the exotic one. Publishing now takes `HSL_WEB_BUILD`,
the build number the publish accompanies.

## 2026-09-01 — three guest defects that were all the same shape: a slot, a clock, an electorate

Four reports in one message. Three of them were multiplayer, and each turned out to be the guest
trusting something it had no right to trust.

*"Guest gets randomly kicked and has to leave the room and then rejoin, even though I'm still in
the room."* `mpMigrationCandidate` elects the lowest surviving guest seat after `MP_MIGRATE_MS` of
host silence. In a 1v1 the lone guest is trivially the lowest, so **every** 1v1 guest promoted
itself the moment the host went quiet for 25s — a backgrounded phone, a tunnel, a lock screen —
and forked the room out from under a host still sitting in it. From the guest's side that looks
exactly like being kicked, because the only cure is to leave and rejoin the real room. Migration
now requires an electorate: no other live peer, no promotion. A room of one is not a room to
inherit.

*"Zomboids gameplay online for guest is glitchy."* `mpApply` carried every client-only render
field — `_vis`, `_visHold`, `_visHex`, `faceAngle`, `aimA`, `slingArm` — from the previous
`units[]` entry **at the same array index**. That is a safe assumption everywhere except the one
mode built to break it: `zSeatUnit` recycles a dead horde slot in place (`units[slot]=z`) to keep
`units[]` bounded across endless waves, so in zomboids a brand-new body routinely lands on a
corpse's index. It inherited the corpse's visibility hold and popped straight through cone-only
fog, and inherited its eased facing and swung across to the new bearing. The carry now keys on a
host-stamped `uid`, stamped lazily in `mpSnap` rather than in the two unit factories so no future
factory can forget it — the host is the only device that serialises, so every unit that crosses
the wire passes through that one map exactly once.

*"Colored core often is pure white."* `coreJoltT` and `flinchT` were the only host timestamps
copied raw, without `+clockOffset`. Every other lifetime on the wire is rebased. Both are read as
`gnow()-stamp`, and `gnow()` is the virtual game clock counted from page load, so a guest that
joined later runs a `GT` hundreds of thousands of ms behind the host's — measured between two
pages here: **-90s to -242s**. The stamp therefore sat in the guest's *future*. `flinchVeer`'s
`t<0` guard turned that into "a guest never sees flinch"; on the build Ian reported against the
core-jolt bloom had no such guard, so its `1-jt/300` alpha saturated and the reactor stayed pure
white. Same root cause, opposite symptom — one effect silently absent, the other stuck on.

`19822ea` has since added a `>=0` guard and a `Math.max(0,…)` clamp to that bloom, which is why
this needs saying plainly: **that stops the white, it does not fix the cause.** A stamp in the
guest's future now fails the guard instead of saturating, so the guest simply never sees a core
jolt at all — the flinch failure mode, reached by a different route. Rebasing the stamp is what
makes the effect correct rather than suppressed, and the two changes are complementary.

*"The callout's long press is getting in the way."* Already fixed, by `19822ea`, as
`CALLOUT_HOLD_MS=750` split out from `RING_HOLD_MS` — the empty-ground callout had been arming on
the same 500ms as the trooper ring, and the only thing that cancels that arm is travel past
`COMMAND_DRAG_THRESHOLD`, so a deliberate pause before a drag fired a callout. This session
duplicated that work and briefly overwrote 750 with a guessed 1000 before noticing. **750 stands.**
It is Ian's dial to move, and there is no evidence yet that 750 is too short — the number to
re-tune is that one constant, not the ring's.

Covered by `tools/test-mp-guest-identity.js` (16th smoke test), and each fix confirmed by a
negative control that reverts it individually: with the fixes out, the lone guest forks the room
and the fresh zomboid inherits both the corpse's `_vis` and its facing. The white-core half of
that control measured 5/5 units saturated using the *shipped* bloom predicate, without `19822ea`'s
`>=0` guard — so it reproduces what Ian saw, not what HEAD does today. 52/52 unit, 16/16 smoke.

*This commit also carries the mirrors forward past `19822ea`, which edited `app/www/index.html`
alone and never regenerated them.* `index.html`, `cascade-lanes.html` and `lanes.html` were six
hunks stale — missing the callout threshold, the interpolated-position LOS fix, the zomboid fog
`losHex` change, the `animFrom` visibility hold and that core-jolt guard. `lanes.html` is the web
build, and Catalyst has no WebRTC in its WKWebView, so it hands its multiplayer players straight
there: a stale mirror is stale gameplay for exactly the players this change is meant to help.

*Unfinished:* the "and slow" half of the zomboids report is not addressed. The host broadcasts a
**full** `mpSnap()` every `MP_TICK_MS=90` unconditionally, and zomboids is the one mode where
`units[]` grows with the wave — measured 25,952 B/snapshot at wave 6, ~285 KB/s. That is a
payload problem, not a bug, and wants its own measured pass. `test-mp-guest-parity.js` is also
flaky in two independent ways (a 90s wait on emergent host FX, and impact anchors that go stale
if a resize rebuilds `centers[]` between apply and assert); it passes in-suite here, but the
flakiness is real and belongs to that test, not to this change.

## 1.0.1 — version bump and real release notes

1.0 has been READY_FOR_SALE since 2026-08-29 on build 323. Everything since is fixes, not
features — TB fire honouring walls and keeping a hand aim, the guest's aim reaching the host,
guest impact FX/sound/feed, signal marks reaching every ally, refused orders saying so, the
guest camera and off-turn look, the interpolated-position LOS check, and the three guest-side
MP defects in `864b8ed`. That is a patch release: **1.0.1**, not 1.1.

`MARKETING_VERSION` moves 1.0 → 1.0.1 in both configs (and `package.json`/`package-lock.json`
follow it, because `ci_post_clone.sh` runs `npm ci` and a lockfile whose root version disagrees
is a build-time argument nobody wants to have in Xcode Cloud). **No existing build can carry
this update**: every uploaded build 324–341 is tagged `appVersion 1.0`, and ASC will only offer
a 1.0.1 version record a binary whose `CFBundleShortVersionString` is 1.0.1. So the submission
needs a fresh Xcode Cloud run off this commit.

Release notes were the other half. `store/build-metadata.py` hard-coded
`"release_notes.txt": "First release."` — correct exactly once, and silently wrong for every
update after it, since `deliver` pushes whatever that file says. It now reads
`## Release Notes (What's New, 4000 char max)` out of `store/listing.md` like every other
field, with the same 4000-char limit enforced. Rewrite that section per submission.

## 1.0.1 (342) submitted

Xcode Cloud run #342 built `9297f2e`, uploaded as build 342 — the first binary whose
`CFBundleShortVersionString` is 1.0.1, which is why the update needed a fresh run at all rather
than any of 324–341. Version record created via `app.ensure_version!` (the Fastfile's
`select_exact_version` raises on a missing record and will not create one; a TestFlight upload
only ever makes a *prerelease* version). `ship_submit` then attached 342 and submitted.
`hexsquad_pro_unlock` is already APPROVED and rides along untouched.

`ship_submit` failed once first, and the cause is worth keeping: `invalid byte sequence in
US-ASCII` out of `deliver`'s `upload_metadata`. Ruby fixes `Encoding.default_external` from the
shell locale at startup, so the fix has to be in the invocation — `LC_ALL=en_US.UTF-8
LANG=en_US.UTF-8 fastlane ...` — and cannot live inside the Fastfile. It had never fired before
because the only non-ASCII metadata that mattered was in fields 1.0 also carried; the new
release notes' `•` and `—` are what tripped it. Nothing partial was submitted; the retry
uploaded metadata, all ten screenshots, selected 342 and submitted cleanly.

Canonical `build-info.js` moves 338 → 342 to match. `release:set` rolled itself back on the
first attempt with "Generated public payload differs for index.html" — the local gitignored
`app/ios/App/App/public` was a stale `cap sync` copy from an older commit. Refreshing it the way
`ci_post_clone.sh` does (`rm -rf` + `cp -R app/www`) cleared it; `ios:sync` would also have
worked but reverts `CapApp-SPM/Package.swift` to the upstream URL, which is exactly what breaks
an Xcode Cloud run.

Web build published alongside, stamped 342 (`cascadeian` `2a54a15`).

---

## 2026-09-01 — FIRE mode says nothing, turn-based settles after moving, lobby chime

Three of Ian's asks, all in `app/www/index.html` (`85dd88a`, mirrors `abd3f0a`). Local only —
nothing shipped to TestFlight and no web publish; the standing rule is accumulate.

**The FIRE-mode tell is gone.** Ian: *"the fire mode for long press menu, still cheats. it shows
the user when the laser lines up with the target by changing the ring…. IT SHOULD SHOW NOTHING."*
This reverses the 08-29 decision in `d3ae524`, which added a solid crimson lock ring off
`aimImpactUnit` at two draw sites — the slingshot pull and the turn-based target pass — reasoning
that it says strictly less than a laser. That reasoning was wrong and the flag was in the word
*when*: a mark that appears the instant the lane lands **is** the laser, sampled. Sweep the band
slowly and the ring paints the enemy's edges for you. Both rings removed, along with the
per-frame raycast that fed the turn-based one. `aimImpactUnit` itself stays — the round resolves
through it and `tbExecuteShoot` reads it for a held aim.

The **dashed** candidacy ring stays, and this was checked rather than assumed: `tbTargets` is
seen + in-range only, no ray and no facing, so it cannot move with the aim.

Proving that took correcting the probe twice, which is the durable lesson. The first assertion
("his body renders identically aimed at and aimed away") failed — at **three hexes the vision
cone and the window in which the lane still ends in his body are the same width**, so a 90°
turn removes him from the fog set entirely and the comparison is answering about fog, not aim.
His body shrinks with range while the cone does not, so at **five** hexes there is a real gap:
at 12° the lane misses and he is still plainly visible. `test-tb-fire-mode.js` now fingerprints
every arc drawn on his body (radius, colour, dash) and requires the on-lane and nudged-off
frames to produce the same string — any future tell keyed off the aim breaks it, whatever it is
drawn in.

**Turn-based settle-after-move.** Ian: *"if you move your player and then the next turn, if you
make that person shoot, it should be wildly inaccurate, and then it should, for every turn that
passes, get more and more accurate."* `lineFireSpec` was passing turn-based a flat `spreadMul`
of 1, so repositioning cost nothing. New `tbSettleMul(u)` lerps the same `aimTightMul`/
`aimLooseMul` dials real time uses, over turns instead of seconds, with a new `tbSettleTurns`
dial (default 3). Counter is `u.tbIdleTurns`, incremented in `tbBeginTurn` (per the trooper's
OWN turns, so a 4-seat match doesn't settle four times faster than a duel) and spent by
`tbExecuteMove` and the wall shove.

Two traps worth keeping. **Moving writes `-1`, not `0`** — `tbBeginTurn` increments before
anyone shoots, so the sentinel lands on 0 (fully loose) on the next turn, which is the turn Ian
described. Zero would have arrived as 1 and bought a step of settling the trooper never stood
still for; an innocent `Math.max(0,…)` on the read path deletes that step and nothing throws.
And **the dial-off path returns a flat 1, not `undefined`** — `undefined` would fall through
`aimJitter`'s `spreadMul??` to `aimSpreadMul`, which reads `u.steadyMs`, a field turn-based never
ticks (`aimStanceTick` runs out of `updateSim`, which turn-based does not run), so `aimStress`
would read a flat 1 and turning the feature OFF would pin every turn-based shot to the LOOSE
cone. Measured ladder at the shipped dials: 2.2 → 1.667 → 1.133 → 0.6, and the jitter really
widens (±21° just-moved vs ±6° settled). Covered by new `tools/test-tb-settle.js`, in smoke.

**Lobby join/leave chime.** `playLobbyChime(entering)` — D5→A5 rising on an arrival, the same
two notes falling on a departure, gated on `sfxMaster()` so mute and the SFX dial own it, and
debounced per direction (a rejoin reaps the stale connection before seating the new one, so on
one shared cooldown the arrival would be swallowed and coming back would sound like walking out).

Building the guest side turned up a real latent bug: **`mpSnap` has carried `pres:mpSeatStatus()`
since the lobby shipped and `mpApply` never assigned it.** On a guest, every other guest's seat
fell through `mpSeatStatus`'s `base=mp.pres||[]` to `{st: ai|open}` — a second human read as an
empty seat, a departure was invisible, the lobby's "host is gone" text could never fire, and
`mpLeave`'s `_lossPres` electorate for host migration froze undefined. One assignment, with a
receive-side whitelist on `st` (same rule as names/chat). The chime then diffs presence *class*
(connection exists vs not), so `live→lag→away` wifi hiccups stay silent, and seeds silently on
the first snapshot so joining a busy room doesn't fire a chime per occupant.

**The candidacy ring goes dark in fire mode, and only in fire mode.** The 08-29 pass deleted the
solid crimson lock ring that tracked `aimImpactUnit` — swinging the aim lit bodies up and out, so
the flicker read the bearing out loud — but kept the dashed salmon candidacy ring on the argument
that a marker computed from `tbTargets` (SEEN and IN RANGE, never your aim) is identical whichever
way the trooper points, and so cannot leak the aim. Ian rejected that: *"Any other ring is going to
tell that when I aim at them, it could hit them. It will hit them."* The argument reasoned from the
ring's inputs when the tell is its **output** — the set it marks is exactly the set a shot can
reach, so its presence promises the hit. The tell was the membership, not the flicker.

Scoped the next morning to *"Just when you're in fire mode. Anytime else, it's fine."* — browsing
who is shootable is not the same as being promised a hit. The gate is `!slingLaserOff(su)`, reused
rather than reinvented: line 6464 already hides the aim laser and the vision cone behind that exact
predicate for that exact trooper, so all three now go dark together and "fire mode" has one
definition instead of three that can drift.

`test-tb-fire-mode.js` had asserted `pullSig === onAimSig` — the ring must look the same armed as
not — which is the precise opposite of the shipped rule and would pass a fire mode that shows
everything. It now asserts the two properties separately: not armed, the body must render
*identically* on and off the lane (`nearSig === onAimSig`, still non-vacuous via `onAimSig !== '[]'`);
armed, the body must carry nothing at all (`armedSig === pullSig === '[]'`). Added the
armed-but-not-pulling frame the file never covered — `slingLaserOff` is `slingArm || slingPulling`
and only the second was ever exercised, yet tapping FIRE and *then* studying the board is the pause
where a target list would help most.

## 2026-09-02 — the "do they see me" ring (TB)

Ian: *"Why is there no 'Do they see me?' ring? There should be. It's like the pink
dashed line—if I shoot them, they'd be shocked."* He picked per-enemy placement over a
single ring on his own trooper.

**Why it didn't exist: no missing sim.** `tbUpdateIntel()` has always built a vis set for
*every* alliance group via `tbGroupVis(g)` — the enemy's included. Every read of it just
happened to pass the player's own group (fog, last-seen ghosts, AI targeting). The reverse
question was never asked. So this was a query + render job, not new sim.

**Shipped (TB only):** `tbSeersOf(si)` returns `{g,foes,seers}` — per-enemy, testing that
foe's own `sightRadius(u.hex, 1+braced)` ∪ `laneHexes(u)` against the selected trooper's
hex, i.e. exactly the two calls `tbGroupVis` unions, un-unioned. Amber solid ring at
`.98 HEXR` = he has eyes on you; dim dashed = unaware. Memoized on the `_visMemo`
HARD/SOFT pattern (`_seeMeMemo`), since it runs inside `draw()`.

Three things that are deliberate, not incidental:
- **Not gated on `slingLaserOff`.** This is the one ring Ian carved out as always-legal,
  fire mode included. The `.82` candidacy ring one line above still goes dark. Two radii so
  they never collide, and so the fire-mode test's `.82` filter keeps meaning what it says —
  its "no ring at all" assertions were reworded to "no candidacy ring", because they can no
  longer claim the body is bare.
- **Fog first** (`vis.has(e.hex)`). A ring on an unseen enemy would leak its position —
  strictly worse than the tell that blacked out the candidacy ring. The test's `fogged`
  case proves this with `sees:true, vis:false, ring:[]`.
- **Amber marks the SEER, not the easy target.** Amber is the eyes hue everywhere in this
  file, so the lit state is the dangerous one; absence is the ambush. Marking the threat
  rather than the soft target is why this isn't a targeting aid.

**RT does not have this and is separate work.** `visibleHexSet()` computes only
`viewerGroupSet()`, and `_visMemo` is a single slot — a second group would thrash it every
frame (the exact trap in the perf rules).

`tools/test-tb-sight-ring.js` (added to smoke): the load-bearing assertion is the inversion
guard — my own facing is byte-identical between the mutual and blind cases, so a ring
accidentally wired to *my* vis set would return the same string twice and pass everything
else in the file. Local only; not on TestFlight.

**Follow-up, same day: the unaware ring was cut. One state is drawn, not two.**
The first cut drew a dim dashed ring (`rgba(150,172,205,.26)`) on every visible enemy that
could *not* see you. Rendered on a crowded 4-way board and looked at, it was invisible —
indistinguishable from a body's own armour plates at normal zoom, while still costing a
stroke per visible foe. It communicated nothing and added ambiguity ("ring, or plate?").

Now: **amber ring = he has eyes on you; bare body = he does not.** Absence already carried
the read Ian was asking for ("if I shoot them, they'd be shocked"), and a single sparse
outline is the quieter board the visual language calls for. The loop iterates `sm.seers`
instead of `sm.foes`, so unaware foes cost nothing at all.

The test's `blind` case now expects `[]` rather than a dim ring. `blind` and `fogged` both
end in `[]`, so they would collapse into one case — what separates them is `vis`: `blind` is
an enemy I *can* see who cannot see me (`vis:true, sees:false`), `fogged` is one I cannot see
at all (`vis:false`). The fog precondition pinning `blind.vis === true` is what keeps that
assertion non-vacuous.

## 2026-09-02 — the "do they see me" ring, real-time half

Ian: *"real time should have equivalent."* It now has one, and it is the same ring — same
amber `rgba(255,184,92,.72)`, same `.98 HEXR`, same one-state rule (lit = he has eyes on
you, bare = he does not). What changed is where the answer comes from.

`seersOfSel()` picks the source per mode. Turn-based has to **ask** geometrically —
`tbSeersOf` re-runs each foe's own `sightRadius` ∪ `laneHexes`, because TB sight is
instantaneous by design and no per-tick contact state exists. Real-time already **knows**:
`u.seen` is the set `tryNotice` maintains for every non-dummy unit, it is what the AI
itself fires on, and it rides the wire as `sn`, so a guest reads its own correct answer.
The old comment claiming real-time couldn't have this ("`visibleHexSet` only builds the
viewer's group, `_visMemo` is a single slot") was true and irrelevant — real-time never
needed a group vis set at all.

Do not unify the two onto one geometric probe. A probe lights the instant a cone crosses
you while the sim still owes ~693ms of acquisition, so the ring would promise a shot that
cannot come yet. The asymmetry is the two modes, not an inconsistency.

**Flicker was measured before any smoothing was written, and none was needed.** Two 20s
live all-AI matches: 0.28 and 0.04 seen-membership edges per second per foe, median
contact 0.6–5.5s, median dropout 3.7–10.2s. Those are long dropouts, not oscillation — so
the ring draws bare. No fade, no hold, no new constant, no dial.

Two behaviours worth writing down, both measured while building the test:

- **Horde always rings.** `tryNotice` returns early on `u.horde` and `hordeTick` homes with
  `zHunterField`, a flow field to the nearest prey with no sight gate anywhere in it. An
  empty `seen` on a zomboid is a different sensor, not ignorance; leaving it bare would
  paint "he hasn't noticed you" over the one enemy that never has to.
- **At range, turning away does not make a foe forget you.** The forget branch fires on
  `blindSet`, and `blindSet` is a near-body diamond — measured 8 hexes, none past distance
  2. So only walls, spawn protection, or closing to knife range drop a contact. `tools/
  test-rt-sight-ring.js` therefore tests *acquisition*, not forgetting: facing me he lands
  in 120ms, facing away he never accumulates at all (`spotAcc` still 0 after 8s). My own
  facing is byte-identical across both cases, which is the inversion guard.
## MP: halve the zomboids snapshot (the "and slow" half of the guest report)

Ian's "Zomboids gameplay online for guest is glitchy and slow" had two causes. The glitchy half
was body identity (`864b8ed`, render state carried by array index across a recycled horde slot).
This is the slow half. Measured on a 120s host run at MP_TICK_MS=90: **231.7 KB/s per guest** at
19 wire units / 14 dead horde. Now **115.7 KB/s — exactly half.**

Two payers, both constant and both pure waste:

- **Dead horde bodies.** 14 of 19 wire units were corpses at ~660 B each, 11 times a second. There
  is no corpse rendering and no `deathT` in this game — every draw and sim loop, and the `_occ`
  index, already gate on `u.alive`, so the guest discards every one. A dead horde body now ships
  as `{uid,team,type,hex,alive,hd,order}` — 73 B, 9x smaller. 9349 B → 1025 B a tick.
- **`cells`.** All 217 hexes rode every tick as a 7-tuple: a constant ~4.1 KB, about a fifth of a
  quiet tick, re-sent when nothing about the board had changed. An all-default hex now ships as
  the scalar `0` (the same falsy-when-idle idiom as `brc`/`ifx`/`pfx`/`bfx`). 4097 B → 1731 B.

**Shrink, not cull, and that is the whole design.** `u.focus`, `flag.carrier`, raid token
carriers, `shotFx.shooter/target`, `plateFx.vi`, the index-keyed `_aimPred` map and `tbSeen` are
all RAW INDICES into `units[]`. Dropping entries shifts every one of them and silently retargets
them — the exact failure class `864b8ed` had just fixed, and it would have forced a uid migration
across seven call sites first. Keeping the array positionally stable and only emptying the record
buys the same bytes and touches no index semantics at all.

The rule that makes it safe: **slim on the wire, full shape on the guest object.** `mpApply`'s
mapper now defaults every key it reads, so no reader downstream can meet an `undefined` or breed
a NaN. `hp`/`maxHp` and `faceAngle` are the two that bite — `u.hp/u.maxHp` and the per-frame
facing ease both run over `units[]` and corrupt in silence. Keys are OMITTED, never set
`undefined`: BinaryPack throws on a raw undefined and kills MP without a word.

Neither change touches snapshot **self-sufficiency** — deliberately not a dirty-flag delta, so
the join path can still hand a single `mpSnap()` to a brand-new peer with no resync story. An
already-shipped OLD guest also survives a new host: `(0)[0]` is `undefined`, not a throw, so its
`cells.map` and `wallSigWire` both read a default hex, and `order:[]` rides the slim record
because `a.order.slice()` is the one field whose absence would throw over there.

`tools/test-mp-snapshot-size.js` guards it, registered in the smoke list (now 17). Assertions are
relative and structural on purpose — `newGame()` rerolls the map per trial, so any absolute
`cells` figure is a wall-density lottery. It also **renders** the slim roster on a second-viewport
guest and asserts no page error and no NaN on any unit, which neither existing MP test does.
`npm run check` green: 52/52 unit, 17/17 browser.

Local only. Not shipped to TestFlight, web build not published.

### the ring, hardened past the host's own board (2026-09-02)

Three of the ring's claims were true but only *inspected*, so `tools/test-rt-sight-ring.js`
now runs them.

- **Zomboids reachability.** Case D flags a tdm body `horde=true`, which proves the branch
  renders and nothing more. Case E runs a real `settings.objective='zomboids'` match against
  real `zVariant` bodies -- and getting there found two traps worth writing down. `zSpawnWave`
  only ever runs from `startWave()`; forcing `rt.phase='combat'` by hand leaves `zLive()` at
  **0**, which would have made every assertion pass vacuously. And the case sits at **distance
  2, not 4** like the tdm pass: zomboids seats its own squad preset, which can hand you a
  **shotgun** -- `coneHalf` 0.216 rad, measured visible at 1-2 and dark at 3, 4 and 5 on a
  cleared board. Distance 2 is inside `sightRadius`'s `r360`, so the fog precondition holds
  whatever weapon the preset rolls.
- **A shambler strokes its own body at `.98 HEXR`** (`#12300e`), the ring's exact radius, so
  "is there an arc on it" cannot be the assertion. Case E is an A/B on the flag itself: same
  body, same hex, same empty `seen`, `horde` off -> the amber goes and the body stroke stays.
- **The wire.** A guest never runs `updateSim`, so `u.seen` exists on a joiner only because it
  rides `mpSnap` as `sn` (and the horde flag as `hd`). Case F asserts the snapshot fields
  directly, then applies the snapshot on a **second page at 620x1180** and re-draws: guest
  `HEXR` 28.31 against the host's 21.80, three foes at distance 2 -- spotted rings, horde
  rings, unaware stays bare. This is the one claim no host-side case can reach, and off the
  wire format it reads as obviously fine.

Also confirmed while probing: under `EXP.glRender` the shim replays a stroke, so a
`ctx.arc`/`ctx.stroke` spy legitimately sees **each arc twice**. Not a double-draw -- dedupe
the colour set rather than counting submissions.

## 1.0.2 — version bump after 1.0.1 approved and closed

1.0.1 (build 342) was approved and moved to `READY_FOR_SALE` on App Store Connect.
When a push triggered Xcode Cloud run #350 under `MARKETING_VERSION = 1.0.1`,
Apple rejected delivery:
- ITMS-90186: Invalid Pre-Release Train - The train version '1.0.1' is closed for new build submissions
- ITMS-90062: This bundle is invalid - The value for key CFBundleShortVersionString [1.0.1] in the Info.plist file must contain a higher version than that of the previously approved version [1.0.1].

Once an App Store version is approved and ready for sale, its train is closed and
Apple requires any subsequent submission to carry a higher `CFBundleShortVersionString`.
`MARKETING_VERSION` moves 1.0.1 → 1.0.2 in `App.xcodeproj/project.pbxproj` (both Debug and
Release configs); `package.json` and `package-lock.json` follow. `store/listing.md` updated
with 1.0.2 release notes covering the amber sight ring, turn-based settle-after-move, fire-mode
ring hiding, and lobby chimes.


### the phantom circle, and the ally that must stay bare (2026-09-02)

Chasing a paint-order worry on the horde ring found a defect in the TEST, not the game. The
arc spy in both sight-ring files paired `ctx.arc` with the next `ctx.stroke` -- so a FILLED
arc was attributed to whatever stroked afterwards. `drawZomboid` fills a small eye disc and
then strokes its lobe triangles, and the pair reported a `#12300e` circle at exactly `.98
HEXR`, the ring's own radius, looking for all the world like a body outline painting over
the amber. It does not exist: with `beginPath`/`fill` clearing the pending record, the only
stroke at that radius on a shambler is the ring itself, at `globalAlpha` 1. Both files now
clear on `beginPath` and `fill`, and case E keeps the raw submission order and asserts amber
is the LAST stroke there -- the question was worth asking, it just had a different answer.

Case E also grew an ALLY. `seersOfSel` filters with `allyOf(e.team) !== myG`, which is
correct, but an edit to `e.team !== units[si].team` passes every other assertion in the file
and is invisible outside co-op and FFA -- the substitution that has shipped wrong three times
here. zomboids puts `allyOf(1)` at 0, so a third body flipped to team 1, placed at distance 2
on the far side and holding a real contact on me, is friendly-but-not-mine. Mutation-checked:
swapping the page's own `seersOfSel` for the team-equality version fails exactly that
assertion and nothing else.

## 1.0.2 (354) submitted for App Store review

Xcode Cloud run #354 built off `c1b86d9` with `MARKETING_VERSION = 1.0.2`, producing build 354
and uploading it to TestFlight (`processingState: VALID`).
Canonical build number updated to 354 via `npm run release:set -- 354`.
`fastlane ios ship_submit` attached build 354, uploaded metadata and screenshots, and submitted
version 1.0.2 for App Store Review (state: `WAITING_FOR_REVIEW`).

## 2026-09-01 — Guest MP: the stuck-bright core, the Ready buttons, and a parity test that stopped lying

Three guest-side reports, plus the flaky test that was hiding one of them.

**The white circle on a guest.** Dumped every unit field the ARC REACTOR priority
chain reads, host against guest, over a live snapshot. Exactly one diverged:
`supActiveMs` — host 6000, guest *missing*. The PIN bloom's phase is
`sp = 1 - supActiveMs/SUPPRESS_DUR`, so an absent field clamps to `sp = 1` and the
core sits pinned at its opening alpha (.8, with the `lighter` core ring composited
on top) for the whole 10s×PACE burn instead of fading out. `sua` and `rh` (`rgHold`,
which sits directly above suppress in the same chain) now ride `mpSnap`. **Honest
limit: that bloom is RING_GUN orange, not white.** A static pixel scan of `#cv`
found no white disc, so this is a confirmed guest-only stuck-bright core, not a
proven match for what Ian saw. If a white circle survives this, it is something
else.

**"Really small, fail without telling us why, or don't work"** — three separate
causes, all real:
- `#regroupReadyBtn` and `#lobbyReadyBtn` were the only small controls missing from
  the invisible 44px hit-extension list. They pressed at their drawn size.
- The regroup toast's Ready listened for `click` alone while `#readyBtn` had had the
  deduped click+pointerup pair since 07-21 — and it lives inside a
  `pointer-events:none` container with `pointer-events:auto` on the button, the
  likeliest place for iOS to drop a synthesized click. The lobby's Ready was
  click-only too.
- The host dispatched `action==='ready'` straight into `markReady()`, whose
  `rt.phase!=='regroup'` early return is **silent**. It was the one input with no
  `mpRefuse` path, so a Ready a beat early got no toggle and no reason.

All three Ready buttons now go through one `tapOn(el, fn)` helper instead of three
hand-rolled copies — three copies is precisely how two of them stayed on click-only.
Writing it surfaced a fourth defect: the dedupe window seeded its last-fire stamp at
`0`, so it measured from page load and **every Ready button was dead for the first
400ms of the document's life**. Seeded `-1e9` now. A finger never gets there; a
resumed WKWebView and every scripted tap do.

And the regroup Ready pill read `S.current` — the *host's* seat on a guest, since
`mpApply` assigns it from the snapshot and only `ensureSelection()` walks it back,
which it cannot once the squad is down and `S.sel` goes null. You tapped, nothing
about the button moved. Now `mp.active ? mp.myTeam : S.current`.

**`tools/test-mp-guest-parity.js` was flaky in two ways, neither a game defect.**
It waited up to 90s for `hitFx` *and* `coreKillFx` *and* a ring `plateFx` to all
emerge from one AI-vs-AI match; `newGame()` rerolls the map and nothing is seeded, so
whether a given 90s produced a core kill was a coin toss. The fixture is stamped now
— through the game's own `hfa()`/`boom()` producers, same call as
`test-mp-guest-identity.js` — and the only emergent wait left is two live bodies on
opposing teams.

The second mode was the test being **wrong about the data**. It asserted every
impact mark lands within `1.8 * HEXR` of its own hex centre. `hfa()` anchors an
impact to the *victim's* hex while `x/y` is the interpolated point along the ray: a
measured live round sat **2.598 hex radii** from its anchor — on the host as well as
the guest, which had reconstructed the offset perfectly. Instrumentation ruled out
both standing theories (`_geoGen` stable 3→3, `centers.length` 217→217, HEXR
unchanged — no resize) before the limit itself came under suspicion. Replaced with an
exact host↔guest hex-relative offset equality to the wire's own 3-decimal precision.
Strictly stronger: copying the host's absolute pixel passed the old 1.8 check
whenever the two boards happened to line up, and now misses by 14.6 HEXR (measured
against a deliberately bugged guest). The host-side gate also tightened from
`Number.isInteger(m.h)` — which `hfa()`'s unanchored `h:-1` passes — to a real index
range, and the guest asserts `_geoGen` did not move across `mpApply`.

**`hitFx` rotation-stranding: measured, not user-visible.** `compactFx` gives a mark
900ms of *game* time and a guest rebuilds `hitFx` from current `centers[]` on every
snapshot (~11Hz), so a rotation strands marks for one snapshot interval at most. Not
worth carrying `ox`/`oy` through `mpApply` for.

Local only — nothing shipped. `npm run check` green (fail 0); parity ran 5× with
byte-identical output.

### 2026-09-01 (later) — the parity test's clock gap had quietly gone to zero

Follow-up to the entry above. De-flaking the parity test removed its 90s wait,
and the wait was doing a second job nobody had written down: it was the only
reason the host and guest pages disagreed about `gnow()`. With the fixture
stamped instead of fished for, the two clocks sat 324ms apart — and at that gap
`hitAlive` / `ckAlive` pass no matter what `mpApply` does with `+clockOffset`.
Three assertions about the clock rebase, all vacuous, all green.

Fixed three ways:

- The host pushes `GT` forward five minutes before it stamps anything, so a host
  timestamp lands far in the guest's past exactly like a real join. Deliberate,
  not emergent.
- A `clockGap` assertion fails the fixture if the two pages ever agree again.
  It is what surfaced this — it failed the moment it was added.
- `pfAlive`, the missing third stream. `hitFx` and `coreKillFx` had lifetime
  checks; `plateFx` had only a count and a frag-shape check. That gap mattered
  more than the other two: the shatter branch fills **pure white at .98 alpha**
  for its first 90ms, so a `plateFx.t0` that never got rebased pins `age`
  negative and leaves a solid white disc that never expires. `plateFx.t0` *is*
  rebased today and always has been — but nothing was holding it there.

All three verified by mutation: dropping `+clockOffset` from each of the three
streams now fails with that stream's own message. Before the `GT` change, none
of them failed.

Also: the lobby's I'M READY was the third button rewired to the shared `tapOn`
handler and the only one with no behavioural test — and the only toggle, so a
swallowed duplicate could have turned a guest *un*-ready. It now has the same
pointerup + dedupe pair the other two have, plus a check that the swallowed
click did not flip it back.

Still unexplained: Ian's white circle. The one confirmed guest-only stuck-bright
core (`supActiveMs`) is fixed and is orange, not white. A differential pixel
scan — host and guest at the same viewport, same snapshot, same forced camera,
so any difference is a genuine divergence — finds no guest-only white disc on a
trooper across repeated runs. What it does show is small guest-only near-white
clusters at the board edges, unrelated to unit positions, plus fog/reveal
differences from the guest's fresh `_vis` state. Neither is a circle on a body.
Do not treat the suppress fix as having closed the report.

### 2026-09-05 — two consecutive turns per team

Turn-based teams now take two full turns before the next seat acts. Each turn
refreshes the existing unit action/status rules, so the same eligible trooper
can act twice; PASS skips one turn. Eliminated seats forfeit their remaining
turn, and the round/ring advances after the full seat cycle. The HUD, help,
text API, and multiplayer snapshot carry the two-turn state. Synced all mirrors.

Verified `npm run check`, focused turn lifecycle and AI/stun regressions, a
six-seat 0,0,1,1,2,2,3,3,4,4,5,5 cycle, and browser PASS clicks with screenshots
of turn 1/2 and 2/2. Local browser verification only; no TestFlight upload or
live web publish.

### 2026-09-11 — TestFlight 367 preparation

Prepared version 1.0.3 build 367 after checking ASC maximum 366. Release checks
caught outgoing scoreboard arrays aliasing the snapshot cache; snapshots now
copy kills, score, and survival arrays. Updated the objective test's existing
wire-field list, cleared the class-movement fixture through clearWall(), and
made ring coverage explicit with a stranded trooper and a bounded wave test.
Verified 52 unit tests, complete smoke suite, objective-ledger integration,
ring-collapse completion, consistent release payload, and signed Release build.

TestFlight delivery confirmed: 1.0.3 (367), ASC build
8af35465-2aad-4a06-9239-4a9afc89b6d3 is VALID / IN_BETA_TESTING.
Archive game MD5 adb9839979f7046f864c5fc07c87bf4f matches source commit e2815cf.
Matching cascadeian deployment 7693e08 is live; all 78 runtime files compared
byte-for-byte. No App Store review submission. Source and deployment pushed.
