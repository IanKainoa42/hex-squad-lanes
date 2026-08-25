#!/usr/bin/env node
/* Focused browser regression for the normalized shape-sheet port volley contract. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { assertNoPageErrors, withGamePage } = require('./lib/browser-harness');

async function clickCanvasHit(page, key, value = 'rifle', extra = {}) {
  const point = await page.evaluate(({ key, value, extra }) => {
    const hit = _shapeHit.find(cell => cell[key] === value && Object.entries(extra).every(([field, expected]) => cell[field] === expected));
    if (!hit) throw new Error(`Missing ${key} shape-sheet hit for ${value}: ${JSON.stringify(_shapeHit)}`);
    const x = hit.w == null ? hit.x : hit.x + hit.w / 2;
    const y = hit.h == null ? hit.y : hit.y + hit.h / 2;
    const rect = cv.getBoundingClientRect();
    return { x: rect.left + x * rect.width / CW, y: rect.top + y * rect.height / CH };
  }, { key, value, extra });
  await page.mouse.click(point.x, point.y);
}

async function runShapeSheetUi(page, viewport, label, artifactDir) {
  await page.setViewportSize(viewport);
  await page.evaluate(() => {
    settings.format = '1v1'; settings.squad = 'trio'; settings.objective = 'tdm';
    settings.mode = 'teleport'; settings.walls = 'none'; settings.seats = [false, true, true, true, true, true];
    mp.active = false; mp.isHost = false; EXP.shapeSheet = false; saveExp();
    newGame(); cullLobbyDummies(); setScreen('battle'); rt.phase = 'combat'; rt.running = true; guideState.dismissed = true; renderGuidance(); renderStatus();
  });

  await page.locator('#menuBtn').click();
  assert.equal(await page.locator('#menuOverlay').evaluate(node => node.classList.contains('show')), true,
    `${label}: battle menu must open before selecting Experiments`);
  const experimentsButton = page.locator('#mExp');
  assert.equal(await experimentsButton.isVisible(), true, `${label}: shipped Experiments button must be visible`);
  await experimentsButton.click();
  const experimentsOverlay = page.locator('#expOverlay');
  assert.equal(await experimentsOverlay.evaluate(node => node.classList.contains('show')), true,
    `${label}: Experiments button must open the generated overlay`);
  const shapeToggle = page.locator('#expBody button').filter({ hasText: 'Shape sheet' }).first();
  assert.equal(await shapeToggle.isVisible(), true, `${label}: generated Shape sheet experiment toggle must be visible`);
  await shapeToggle.click();
  await page.waitForTimeout(50);
  assert.equal(await page.evaluate(() => EXP.shapeSheet), true,
    `${label}: shipped Experiments toggle must enable the shape sheet`);

  const geometry = await page.evaluate(() => {
    const frame = shapeSheetFrame();
    return { frame, cw: CW, ch: CH, hits: _shapeHit.map(hit => ({ ...hit })) };
  });
  assert.ok(geometry.frame.x >= 8 && geometry.frame.y >= 8, `${label}: panel must retain a safe canvas margin`);
  assert.ok(geometry.frame.x + geometry.frame.w <= geometry.cw - 8 && geometry.frame.y + geometry.frame.h <= geometry.ch - 8, `${label}: panel must remain inside the canvas`);
  assert.ok(Math.abs((geometry.frame.x + geometry.frame.w / 2) - geometry.cw / 2) <= 1, `${label}: panel must be horizontally centered`);
  assert.ok(Math.abs((geometry.frame.y + geometry.frame.h / 2) - geometry.ch / 2) <= 1, `${label}: panel must be vertically centered`);

  const beforeDimmer = await page.evaluate(() => {
    /* The shape sheet blocks player input, not the live simulation. Freeze the
       sim so autonomous facing/focus updates cannot masquerade as a click. */
    rt.running = false;
    const unit = units[S.sel];
    unit.facing = 0; unit.faceAngle = aimAngle(0); unit.aimA = aimAngle(0); setUnitFocus(unit, rangeHex(unit.hex, 0, WEAP[unit.type].range)); unit.focusSource = 'user';
    return { selected: S.sel, hex: unit.hex, facing: unit.facing, faceAngle: unit.faceAngle, aimA: unit.aimA, focus: unit.focus, focusSource: unit.focusSource, shapeSheet: EXP.shapeSheet };
  });
  const dimmerPoint = await page.evaluate(() => {
    const frame = shapeSheetFrame(), rect = cv.getBoundingClientRect();
    const x = Math.max(2, frame.x - 6), y = frame.y + 40;
    return { x: rect.left + x * rect.width / CW, y: rect.top + y * rect.height / CH };
  });
  await page.mouse.click(dimmerPoint.x, dimmerPoint.y);
  const afterDimmer = await page.evaluate(() => {
    const unit = units[S.sel];
    return { selected: S.sel, hex: unit.hex, facing: unit.facing, faceAngle: unit.faceAngle, aimA: unit.aimA, focus: unit.focus, focusSource: unit.focusSource, shapeSheet: EXP.shapeSheet };
  });
  assert.deepEqual(afterDimmer, beforeDimmer, `${label}: dimmer must block selection, movement, and aiming`);
  await page.mouse.click(dimmerPoint.x, dimmerPoint.y, { button: 'right' });
  const afterRightDimmer = await page.evaluate(() => {
    const unit = units[S.sel];
    return { selected: S.sel, hex: unit.hex, facing: unit.facing, faceAngle: unit.faceAngle, aimA: unit.aimA, focus: unit.focus, focusSource: unit.focusSource, shapeSheet: EXP.shapeSheet };
  });
  assert.deepEqual(afterRightDimmer, beforeDimmer, `${label}: right-click dimmer must not change facing or focus`);

  const setLegacyBoth = async () => {
    await page.evaluate(() => {
      BODYPAT['rifle|s'] = { ...BODY_ART['rifle|s'], f: 1, f2: 7, b: 1, pt: 'both' };
      saveBodyPat(); draw();
    });
  };
  const readPersistedRiflePorts = () => page.evaluate(() => {
    const stored = JSON.parse(localStorage.getItem('hsl_bodypat'))['rifle|s'];
    return {
      piece0: stored[0], f: stored.f, f2: stored.f2, b: stored.b,
      blackShots: stored.blackShots, grayShots: stored.grayShots,
      release: stored.release, gapMs: stored.gapMs,
      blackEye: stored.blackEye, grayEye: stored.grayEye,
      hasPt: Object.prototype.hasOwnProperty.call(stored, 'pt')
    };
  });
  /* EXPECTATIONS DERIVE FROM THE SHIPPED ART, NEVER FROM LITERALS. setLegacyBoth() spreads
     BODY_ART['rifle|s'], so every port field below is whatever Ian last drew -- and he redraws
     them: this block was hardcoded to release:'alternate'/gapMs:350 and broke the moment the
     2026-08-25 phone harvest replaced all five silhouettes, reporting a shape-sheet defect that
     did not exist. Reading the art makes the test assert the BEHAVIOUR (a release click flips the
     mode, a black-shot click leaves its gray counterpart alone) instead of one frozen drawing. */
  const rifleArt = await page.evaluate(() => {
    const a = BODY_ART['rifle|s'];
    return { blackShots: a.blackShots, grayShots: a.grayShots, release: a.release, gapMs: a.gapMs, blackEye: a.blackEye, grayEye: a.grayEye };
  });
  const flipRelease = mode => (mode === 'together' ? 'alternate' : 'together');

  await setLegacyBoth();
  await clickCanvasHit(page, 'release');
  assert.deepEqual(await readPersistedRiflePorts(), {
    piece0: 3, f: 1, f2: 7, b: 1,
    blackShots: rifleArt.blackShots, grayShots: rifleArt.grayShots,
    release: flipRelease(rifleArt.release), gapMs: rifleArt.gapMs,
    blackEye: rifleArt.blackEye, grayEye: rifleArt.grayEye, hasPt: false
  }, `${label}: release edit must materialize the complete legacy both-port config and remove pt`);

  await setLegacyBoth();
  await clickCanvasHit(page, 'blackShots', 'rifle', { delta: 1 });
  assert.deepEqual(await readPersistedRiflePorts(), {
    piece0: 3, f: 1, f2: 7, b: 1,
    blackShots: rifleArt.blackShots + 1, grayShots: rifleArt.grayShots,
    release: rifleArt.release, gapMs: rifleArt.gapMs,
    blackEye: rifleArt.blackEye, grayEye: rifleArt.grayEye, hasPt: false
  }, `${label}: black-shot edit must retain the legacy gray-shot counterpart`);

  await page.evaluate(() => {
    BODYPAT['rifle|s'] = {
      ...bodyMaskMap('rifle'), f: 1, f2: 7,
      blackShots: 1, grayShots: 1, release: 'alternate', gapMs: 0,
      blackEye: true, grayEye: false
    };
    saveBodyPat(); draw();
  });
  const expected = await page.evaluate(() => ({ ...BODYPAT['rifle|s'] }));
  const exercise = async (key, extra, field, next) => {
    await clickCanvasHit(page, key, 'rifle', extra);
    expected[field] = next;
    assert.deepEqual(await page.evaluate(() => ({ ...BODYPAT['rifle|s'] })), expected, `${label}: ${field} must change independently`);
  };
  await exercise('blackShots', { delta: 1 }, 'blackShots', 2);
  await exercise('grayShots', { delta: 1 }, 'grayShots', 2);
  await exercise('release', {}, 'release', 'together');
  await exercise('gapUp', {}, 'gapMs', 25);
  await exercise('blackEye', {}, 'blackEye', false);
  await exercise('grayEye', {}, 'grayEye', true);
  await exercise('gapDown', {}, 'gapMs', 0);

  await page.screenshot({ path: path.join(artifactDir, `task-4-${label}.png`), fullPage: true });
  await clickCanvasHit(page, 'close', true);
  assert.equal(await page.evaluate(() => EXP.shapeSheet), false, `${label}: close control must turn the sheet off`);
}

(async () => withGamePage({ viewport: { width: 1280, height: 720 } }, async ({ page, errors: browserErrors }) => {
    const root = path.resolve(__dirname, '..');
    const persistedPieces = await page.evaluate(() => {
      BODYPAT['rifle|s'] = {
        ...BODY_ART['rifle|s'], f: 1, f2: 7,
        blackShots: 2, grayShots: 1, release: 'together', gapMs: 75,
        blackEye: true, grayEye: false
      };
      return beingPieces('rifle', 0, false);
    });
    assert.ok(persistedPieces.length > 0, 'persisted body pattern must retain its actual pieces');
    for (const piece of persistedPieces) {
      assert.equal(Number.isFinite(piece.t), true, `piece t must be finite: ${JSON.stringify(piece)}`);
      assert.equal(Number.isInteger(piece.rel), true, `piece rel must be an integer: ${JSON.stringify(piece)}`);
      assert.ok(piece.rel >= 0 && piece.rel <= 11, `piece rel must stay within 0...11: ${JSON.stringify(piece)}`);
    }
    const result = await page.evaluate(() => {
      BODYPAT['rifle|s'] = { f: 1, f2: 7, blackShots: 3, grayShots: 2, release: 'alternate', gapMs: 125 };
      const volley = window.__shapePorts.volley;
      return {
        alternate: volley(window.__shapePorts.config('rifle')),
        together: volley({ blackShots: 3, grayShots: 2, release: 'together', gapMs: 0 }),
        grayOnly: volley({ blackShots: 0, grayShots: 4, release: 'alternate', gapMs: 125 }),
        empty: volley({ blackShots: 0, grayShots: 0, release: 'alternate', gapMs: 125 }),
        togetherGap: volley({ blackShots: 1, grayShots: 2, release: 'together', gapMs: 90 })
      };
    });
    assert.deepEqual(result.alternate, [
      { port: 'black', delay: 0 },
      { port: 'gray', delay: 125 },
      { port: 'black', delay: 250 },
      { port: 'gray', delay: 375 },
      { port: 'black', delay: 500 }
    ]);
    assert.deepEqual(result.together, [
      { port: 'black', delay: 0 },
      { port: 'gray', delay: 0 },
      { port: 'black', delay: 0 },
      { port: 'gray', delay: 0 },
      { port: 'black', delay: 0 }
    ]);
    assert.deepEqual(result.grayOnly, [
      { port: 'gray', delay: 0 },
      { port: 'gray', delay: 125 },
      { port: 'gray', delay: 250 },
      { port: 'gray', delay: 375 }
    ]);
    assert.deepEqual(result.empty, []);
    assert.deepEqual(result.togetherGap, [
      { port: 'black', delay: 0 },
      { port: 'gray', delay: 0 },
      { port: 'gray', delay: 90 }
    ]);

    const fired = await page.evaluate(() => {
      const ok = (value, message) => { if (!value) throw new Error(message); };
      settings.format = '1v1'; settings.squad = 'trio'; settings.objective = 'tdm';
      settings.mode = 'teleport'; settings.walls = 'none'; settings.seats = [false, true, true, true, true, true];
      mp.active = false; mp.isHost = false; newGame(); cullLobbyDummies(); setScreen('battle');
      rt.phase = 'combat'; rt.running = true; rt.visionGraceMs = 0;

      const shooterIndex = units.findIndex(unit => unit.alive && unit.team === 0);
      const targetIndex = units.findIndex(unit => unit.alive && unit.team === 1);
      const shooter = units[shooterIndex], target = units[targetIndex];
      units.forEach((unit, index) => { if (index !== shooterIndex && index !== targetIndex) unit.alive = false; });
      shooter.type = 'rifle'; shooter.hand = null; target.type = 'rifle';
      const targetHex = cells.findIndex((cell, hex) => {
        if (!cell || cell.wall || hex === shooter.hex || hexDistance(shooter.hex, hex) < 2 || hexDistance(shooter.hex, hex) > WEAP.rifle.range) return false;
        target.hex = hex; shooter.facing = dirToward(shooter.hex, hex); shooter.faceAngle = hexAngle(shooter.hex, hex);
        return !!coverInfo(shooter, hex);
      });
      ok(targetHex >= 0, 'Could not place deterministic firing target.');
      target.hex = targetHex;

      const portForMuzzle = (muzzle, config) => {
        const black = muzzleOffForPort(shooter, 'black'), gray = muzzleOffForPort(shooter, 'gray');
        if (muzzle && black && muzzle.x === black.x && muzzle.y === black.y) return 'black';
        if (muzzle && gray && muzzle.x === gray.x && muzzle.y === gray.y) return 'gray';
        throw new Error(`Shot did not launch from a configured port: ${JSON.stringify({ muzzle, config, black, gray })}`);
      };
      const fire = config => {
        BODYPAT['rifle|s'] = config;
        shooter.cooldown = shooter.reactCd = shooter.aimSettle = shooter.stunMs = 0;
        shooter.sprinting = false; shooter.seen = new Set([targetIndex]); shooter.watch = targetIndex;
        shotFx.length = 0;
        const fired = triggerFire(shooterIndex);
        return { fired, rounds: shotFx.map(shot => ({ port: portForMuzzle(shot.mz, config), delay: shot.delay })) };
      };

      const alternate0 = fire({ f: 1, f2: 7, blackShots: 3, grayShots: 2, release: 'alternate', gapMs: 0 });
      const alternate180 = fire({ f: 1, f2: 7, blackShots: 3, grayShots: 2, release: 'alternate', gapMs: 180 });
      const together180 = fire({ f: 1, f2: 7, blackShots: 3, grayShots: 2, release: 'together', gapMs: 180 });
      const empty = fire({ f: 1, f2: 7, blackShots: 0, grayShots: 0, release: 'alternate', gapMs: 180 });
      return {
        alternate0,
        alternate180,
        together180,
        empty,
        emptyOutcome: tbOutcome(shooterIndex, targetIndex, coverInfo(shooter, target.hex)),
        emptyTargets: tbTargets(shooterIndex).length
      };
    });
    assert.deepEqual(fired.alternate180, {
      fired: true,
      rounds: [
        { port: 'black', delay: 0 },
        { port: 'gray', delay: 180 },
        { port: 'black', delay: 360 },
        { port: 'gray', delay: 540 },
        { port: 'black', delay: 720 }
      ]
    });
    assert.deepEqual(fired.together180, {
      fired: true,
      rounds: [
        { port: 'black', delay: 0 },
        { port: 'gray', delay: 0 },
        { port: 'black', delay: 180 },
        { port: 'gray', delay: 180 },
        { port: 'black', delay: 360 }
      ]
    });
    assert.deepEqual(fired.alternate0.rounds.map(round => round.port), fired.alternate180.rounds.map(round => round.port));
    assert.deepEqual(fired.alternate0.rounds.map(round => round.delay), [0, 0, 0, 0, 0]);
    assert.equal(fired.empty.fired, false);
    assert.deepEqual(fired.empty.rounds, []);
    assert.ok(['TAKE', 'BLOCKED', 'WALL'].includes(fired.emptyOutcome?.label)
      && fired.emptyOutcome.physical === true && fired.emptyOutcome.precision === 1,
    `turn targeting must retain its current physical-ray descriptor: ${JSON.stringify(fired.emptyOutcome)}`);
    assert.ok(fired.emptyTargets > 0, 'physical turn targets must remain inspectable even when every volley port is disabled');

    const eyes = await page.evaluate(() => {
      const ok = (value, message) => { if (!value) throw new Error(message); };
      settings.format = '1v1'; settings.squad = 'trio'; settings.objective = 'tdm';
      settings.mode = 'teleport'; settings.walls = 'none'; settings.seats = [false, true, true, true, true, true];
      mp.active = false; mp.isHost = false; newGame(); cullLobbyDummies(); setScreen('battle');
      rt.phase = 'combat'; rt.running = true; rt.visionGraceMs = 0;

      const shooterIndex = units.findIndex(unit => unit.alive && unit.team === 0);
      const targetIndex = units.findIndex(unit => unit.alive && unit.team === 1);
      const shooter = units[shooterIndex], target = units[targetIndex];
      units.forEach((unit, index) => { if (index !== shooterIndex && index !== targetIndex) unit.alive = false; });
      shooter.type = 'rifle'; shooter.hand = null; target.type = 'rifle';
      for (const cell of cells) { if (cell) { cell.wall = false; cell.hard = false; cell.dmg = 0; } }

      let fixture = null;
      for (let targetHex = 0; targetHex < cells.length && !fixture; targetHex++) {
        if (!cells[targetHex] || targetHex === shooter.hex || hexDistance(shooter.hex, targetHex) < 2 || hexDistance(shooter.hex, targetHex) > WEAP.rifle.range) continue;
        target.hex = targetHex; shooter.facing = dirToward(shooter.hex, targetHex); shooter.faceAngle = hexAngle(shooter.hex, targetHex);
        for (let blackFacet = 0; blackFacet < 12 && !fixture; blackFacet++) {
          for (let grayFacet = 0; grayFacet < 12 && !fixture; grayFacet++) {
            if (grayFacet === blackFacet) continue;
            BODYPAT['rifle|s'] = { f: blackFacet, f2: grayFacet, blackShots: 2, grayShots: 0, release: 'alternate', blackEye: true, grayEye: true };
            for (let wallHex = 0; wallHex < cells.length; wallHex++) {
              if (!cells[wallHex] || wallHex === shooter.hex || wallHex === targetHex) continue;
              cells[wallHex].wall = true;
              const pointForPort = port => { const off = muzzleOffForPort(shooter, port), center = centers[shooter.hex]; return off && center ? { x: center.x + off.x, y: center.y + off.y } : null; };
              const black = pointForPort('black'), gray = pointForPort('gray'), center = centers[shooter.hex];
              if (!black || !gray || !center) { cells[wallHex].wall = false; continue; }
              const blackBlocked = visibleFraction(shooter.hex, targetHex, shooterIndex, black) <= 0 && targetExposureInfo(shooter, targetHex, undefined, black).fraction <= 0;
              const grayClear = visibleFraction(shooter.hex, targetHex, shooterIndex, gray) > 0 && targetExposureInfo(shooter, targetHex, undefined, gray).fraction > 0;
              const centerClear = visibleFraction(shooter.hex, targetHex, shooterIndex, center) > 0 && targetExposureInfo(shooter, targetHex, undefined, center).fraction > 0;
              if (blackBlocked && grayClear && centerClear) fixture = { targetHex, blackFacet, grayFacet, wallHex };
              cells[wallHex].wall = false;
              if (fixture) break;
            }
          }
        }
      }
      ok(fixture, 'Could not find black-blocked / gray-clear wall-corner fixture.');
      target.hex = fixture.targetHex; cells[fixture.wallHex].wall = true;
      shooter.facing = dirToward(shooter.hex, fixture.targetHex); shooter.faceAngle = hexAngle(shooter.hex, fixture.targetHex);

      const evaluateEyes = config => {
        BODYPAT['rifle|s'] = { f: fixture.blackFacet, f2: fixture.grayFacet, blackShots: 2, grayShots: 0, release: 'alternate', ...config };
        const origins = window.__shapePorts.eyeOrigins ? window.__shapePorts.eyeOrigins(shooter) : [];
        const info = coverageInfo(shooter, fixture.targetHex);
        return { origins, sees: !!info, volley: window.__shapePorts.volley(window.__shapePorts.config('rifle')) };
      };
      const blackOnly = evaluateEyes({ blackEye: true, grayEye: false });
      const blackLane = laneHexes(shooter).includes(fixture.targetHex);
      const grayOnly = evaluateEyes({ blackEye: false, grayEye: true });
      const grayLane = laneHexes(shooter).includes(fixture.targetHex);
      const both = evaluateEyes({ blackEye: true, grayEye: true });
      const neither = evaluateEyes({ blackEye: false, grayEye: false });
      const noticeWith = config => {
        BODYPAT['rifle|s'] = { f: fixture.blackFacet, f2: fixture.grayFacet, blackShots: 2, grayShots: 0, release: 'alternate', ...config };
        shooter.seen = new Set(); shooter.spotAcc = {};
        tryNotice(shooterIndex, SPOT_BASE_MS * 20);
        return shooter.seen.has(targetIndex);
      };
      const blackNotice = noticeWith({ blackEye: true, grayEye: false });
      const grayNotice = noticeWith({ blackEye: false, grayEye: true });
      const bothNotice = noticeWith({ blackEye: true, grayEye: true });
      cells[fixture.wallHex].wall = false;
      BODYPAT['rifle|s'] = { f: fixture.blackFacet, f2: fixture.grayFacet, blackShots: 2, grayShots: 0, release: 'alternate', blackEye: true, grayEye: false };
      let nearFixture = null;
      for (let nearHex = 0; nearHex < cells.length && !nearFixture; nearHex++) {
        if (!cells[nearHex] || hexDistance(shooter.hex, nearHex) !== 1) continue;
        target.hex = nearHex;
        for (let facing = 0; facing < AIM_STEPS; facing++) {
          shooter.facing = facing; shooter.faceAngle = aimAngle(facing);
          const origin = window.__shapePorts.eyeOrigins(shooter)[0], gaze = shooter.faceAngle, half = coneHalf(shooter.type, isMoving(shooter), shooter);
          if (!origin || blindSet(shooter).has(nearHex)) continue;
          const angle = angleDelta(gaze, Math.atan2(centers[nearHex].y - origin.y, centers[nearHex].x - origin.x));
          const visibility = visibleFraction(shooter.hex, nearHex, shooterIndex, origin);
          const strictExposure = targetExposureFromOrigin(shooter, nearHex, undefined, origin).fraction;
          if (angle > half + .01 && visibility > 0 && strictExposure === 0) nearFixture = { nearHex, facing };
        }
      }
      ok(nearFixture, 'Could not find an off-cone, visible arm’s-reach fixture outside the blind diamond.');
      target.hex = nearFixture.nearHex; shooter.facing = nearFixture.facing; shooter.faceAngle = aimAngle(nearFixture.facing);
      shooter.seen = new Set(); shooter.spotAcc = {};
      tryNotice(shooterIndex, SPOT_BASE_MS * 20);
      const nearNotice = shooter.seen.has(targetIndex);
      drawShapeSheet();
      return {
        center: { ...centers[shooter.hex] },
        blackOnly, grayOnly, both, neither, blackLane, grayLane, blackNotice, grayNotice, bothNotice, nearNotice
      };
    });
    assert.equal(eyes.blackOnly.sees, false, 'black eye must not inherit a clear center ray');
    assert.equal(eyes.grayOnly.sees, true, 'gray eye must see through its clear ray');
    assert.equal(eyes.both.sees, true, 'either enabled eye may provide sight');
    assert.equal(eyes.neither.sees, true, 'with neither eye enabled, sight must use the clear body center');
    assert.equal(eyes.blackLane, false, 'black-eye lane cache must not retain a clear center lane');
    assert.equal(eyes.grayLane, true, 'gray-eye lane cache must invalidate when the eye configuration changes');
    assert.equal(eyes.blackNotice, false, 'notice must not acquire through the blocked black eye');
    assert.equal(eyes.grayNotice, true, 'notice must acquire through the clear gray eye');
    assert.equal(eyes.bothNotice, true, 'notice may acquire when either complete eye path is valid');
    assert.equal(eyes.nearNotice, true, 'a visible target at arm’s reach must be noticed even outside the cone');
    assert.equal(eyes.blackOnly.origins.length, 1);
    assert.equal(eyes.grayOnly.origins.length, 1);
    assert.equal(eyes.both.origins.length, 2);
    assert.equal(eyes.neither.origins.length, 1);
    assert.notDeepEqual(eyes.blackOnly.origins[0], eyes.grayOnly.origins[0], 'black and gray eyes must remain independent origins');
    assert.deepEqual(eyes.neither.origins[0], eyes.center, 'neither-eye sight must fall back exactly to the logical hex center');
    assert.deepEqual(eyes.grayOnly.volley, [
      { port: 'black', delay: 0 },
      { port: 'black', delay: 0 }
    ], 'gray eye must not silently enable gray shots');

    const artifactDir = path.join(root, 'artifacts', 'tests', 'test-shape-sheet-ports');
    fs.mkdirSync(artifactDir, { recursive: true });
    await runShapeSheetUi(page, { width: 1280, height: 720 }, 'landscape', artifactDir);
    await runShapeSheetUi(page, { width: 720, height: 1280 }, 'portrait', artifactDir);
    assertNoPageErrors(browserErrors);
    console.log('shape-sheet ports: volley contract passed');
}))().catch(error => { console.error(error); process.exit(1); });
