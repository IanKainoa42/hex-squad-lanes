#!/usr/bin/env node
/* Focused browser regression for the progressive lesson curriculum (2026-08-27).
   Start a local server, then run:
   HSL_URL=http://127.0.0.1:8765/app/www/index.html node tools/test-training-lessons.js

   WHAT THIS PROVES, and why each section exists rather than a screenshot:
     1. the opening move/aim/run gate still owns the screen alone -- lessons must not talk over the tutorial HUD
     2. a lesson reaches the coach card THROUGH currentGuide() while tutorial.active is true (the one-way exclusion)
     3. a lesson arms in REGROUP, which the old `if(rt.phase!=='combat')return null` made unreachable
     4. dismissing a lesson retires that lesson and does NOT trip the session-wide mute (the whole reason this layers on)
     5. the quiet gap actually gates the next card
     6. every lesson mark stays out of the multiplayer snapshot
   A lesson that "looks right" in a screenshot can still be the wrong one, fire twice, or silently mute the other eleven. */
const { assertNoPageErrors, withGamePage } = require('./lib/browser-harness');

function assert(value, message) {
  if (!value) throw new Error(message);
}

(async () => withGamePage({ viewport: { width: 1280, height: 800 } }, async ({ page, errors }) => {
  const out = await page.evaluate(() => {
    const report = {};
    const reset = () => {
      /* every lesson unseen, no quiet period, no latched payoffs -- a previous section must never decide the next one */
      for (const l of LESSONS) delete guideState[l.mark];
      guideState.dismissed = false;
      _lessonObs = { corner: false, wing: false, brace: false, longWarp: false };
      _lessonDoneT = 0;
      _coachTipKey = null;
    };
    const armedMark = () => { const l = currentLesson(); return l ? l.lesson : null; };

    setPro(false);
    startTutorial(true);
    reset();

    /* 1 -- THE OPENING GATE IS ALONE ON SCREEN. tutorial.step is 'move' here. */
    report.gate = { step: tutorial.step, lesson: armedMark(), guide: currentGuide() ? currentGuide().key : null };

    /* 2 -- FROM 'survive' ON, LESSONS TAKE OVER. Put a trooper against a real generated wall that is
       actually shovable (breachOpenable: a wall, not `hard`, not already fallen) and confirm PUSH is
       what arms -- not FLIP, which the same wall contact also arms one slot further down the list. */
    tutorialSetStep('survive');
    rt.phase = 'combat';
    const me = units.findIndex(u => u && u.alive && !u.horde && isMyTeam(u.team));
    let wall = -1, stand = -1;
    for (let h = 0; h < cells.length && wall < 0; h++) {
      if (!breachOpenable(h)) continue;
      for (const k of adj[h] || []) {
        if (cells[k].wall || fallenRing(k) || unitAt(k)) continue;
        wall = h; stand = k; break;
      }
    }
    report.placed = { me, wall, stand };
    if (me >= 0 && stand >= 0) {
      const from = units[me].hex;
      units[me].hex = stand;
      if (typeof occTouch === 'function') occTouch(me, from);
    }
    report.wallContact = {
      lesson: armedMark(),
      guideKey: currentGuide() ? currentGuide().key : null,
      duringTutorial: !!tutorial.active,
      pushWall: lessonPushWall(me),
      wallAdjacent: wallAdjacent(units[me].hex)
    };

    /* the card actually renders, and the board mark it drives does not throw on the GL world layer */
    renderGuidance();
    report.card = {
      shown: document.getElementById('coachTip').classList.contains('show'),
      key: _coachTipKey,
      title: document.getElementById('coachTitle').textContent
    };
    let markThrew = null;
    try { drawLessonMark(); } catch (e) { markThrew = String(e && e.message || e); }
    report.card.markThrew = markThrew;

    /* 3 -- PERFORMING THE ACTION RETIRES IT, AND THE QUIET GAP GATES WHAT FOLLOWS. */
    orderPush(me, wall);
    report.afterAction = { seen: !!guideState.lPush, immediate: armedMark(), gapMs: LESSON_GAP_MS };
    _lessonDoneT = 0;   /* rewind the quiet period rather than sleeping 9s */
    report.afterGap = { lesson: armedMark() };

    /* 4 -- REGROUP. The ring lesson is the one Ian placed between waves, and regroup is not combat --
       this is the exact branch that used to `return null` before any lesson could be consulted. */
    reset();
    rt.phase = 'regroup';
    tutorialSetStep('regroup');
    report.regroup = { lesson: armedMark(), guideKey: currentGuide() ? currentGuide().key : null };

    /* 5 -- DISMISSAL IS PER-LESSON. The old dismissCoachTip set a session-wide mute, which against a
       twelve-lesson curriculum is a delete, not a mute. GOT IT (and the 7s auto-dismiss that calls the
       same function) must retire THIS lesson and leave every other card alive. */
    renderGuidance();
    const dismissedKey = _coachTipKey;
    dismissCoachTip();
    report.dismiss = {
      key: dismissedKey,
      lRingSeen: !!guideState.lRing,
      sessionMuted: guideState.dismissed,
      otherLessonsStillUnseen: LESSONS.filter(l => l.mark !== 'lRing').every(l => !guideState[l.mark])
    };

    /* 6 -- A PAYOFF LESSON ARMS OFF ITS LATCH, with nothing on the board to perform. */
    reset();
    rt.phase = 'combat';
    tutorialSetStep('survive');
    _lessonObs.corner = true;
    for (const l of LESSONS) if (l.mark !== 'lPeek') guideState[l.mark] = true;
    report.payoff = { lesson: armedMark() };

    /* 7 -- THE BOARD MARK. The two lessons that name a hex have to circle the RIGHT hex, in outline, once.
       Instrumented rather than pixel-probed on purpose: the board animates continuously, and a same-state
       A/B readback here measured a noise floor of ~1030 changed pixels against a ~690-pixel signal, so the
       mark is smaller than the frame-to-frame churn it would have to be found in. Spying on hexPath/stroke
       proves the geometry exactly (which hex, what radius, dashed, how many strokes) and cannot be fooled
       by whatever else the frame happened to be doing. */
    const spyMark = () => {
      const paths = []; const realHexPath = hexPath; let strokes = 0, dash = null, styles = [], lw = null;
      hexPath = function (x, y, R) { paths.push({ x: +x.toFixed(2), y: +y.toFixed(2), R: +R.toFixed(2) }); return realHexPath.apply(this, arguments); };
      const realStroke = ctx.stroke.bind(ctx), realDash = ctx.setLineDash.bind(ctx), realFill = ctx.fill.bind(ctx);
      let fills = 0;
      ctx.stroke = function () { strokes++; styles.push(String(ctx.strokeStyle)); lw = ctx.lineWidth; return realStroke.apply(this, arguments); };
      ctx.fill = function () { fills++; return realFill.apply(this, arguments); };
      ctx.setLineDash = function (d) { dash = d && d.slice ? d.slice() : d; return realDash.apply(this, arguments); };
      let err = null;
      try { drawLessonMark(); } catch (e) { err = String(e && e.message || e); }
      hexPath = realHexPath; ctx.stroke = realStroke; ctx.setLineDash = realDash; ctx.fill = realFill;
      return { paths, strokes, fills, dash, styles, lw, err };
    };

    reset();
    rt.phase = 'combat'; tutorialSetStep('survive');
    renderGuidance();
    report.pushMark = Object.assign(spyMark(), {
      armed: _coachTipKey,
      want: (() => { const seen = new Set(); for (const i of lessonSquad()) { const k = lessonPushWall(i); if (k >= 0) seen.add(k); }
        return [...seen].map(k => ({ h: k, x: +centers[k].x.toFixed(2), y: +centers[k].y.toFixed(2) })); })(),   /* dedupe on the HEX, not on the object -- two troopers on the same wall must expect one outline, and an array of objects can never .includes() a number */
      hexr: +HEXR.toFixed(2)
    });
    /* negative control: no card up, nothing painted */
    const keepKey = _coachTipKey; _coachTipKey = null;
    report.pushMark.silentWithNoCard = spyMark().strokes;
    _coachTipKey = keepKey;

    /* 8 -- THE BREACH MARK. A real formation is three troopers, not two: breachers i and j shoulder to
       shoulder sharing EXACTLY two neighbours, the shared front one a breachable wall, the shared back one
       holding the support man, plus each breacher's own flank wall. Search the generated board for a site
       that geometry admits and carve the three walls into it, so this does not depend on the map lottery. */
    reset();
    rt.phase = 'combat'; tutorialSetStep('survive');
    const sq3 = lessonSquad();
    let site = null;
    if (sq3.length >= 3) {
      outer:
      for (let i = 0; i < cells.length; i++) {
        for (const j of adj[i] || []) {
          const sh = (adj[i] || []).filter(k => (adj[j] || []).includes(k));
          if (sh.length !== 2) continue;
          for (const [wc, back] of [[sh[0], sh[1]], [sh[1], sh[0]]]) {
            const wa = (adj[i] || []).find(k => k !== j && (adj[wc] || []).includes(k));
            const wb = (adj[j] || []).find(k => k !== i && (adj[wc] || []).includes(k));
            if (wa == null || wb == null) continue;
            const bodies = [i, j, back], walls = [wa, wb, wc];
            if (new Set([...bodies, ...walls]).size !== 6) continue;
            if (bodies.some(h => fallenRing(h))) continue;
            if (walls.some(h => fallenRing(h))) continue;
            site = { bodies, walls }; break outer;
          }
        }
      }
    }
    report.breachSite = site;
    if (site) {
      for (const h of site.walls) { cells[h].wall = true; cells[h].hard = false; }
      for (const h of site.bodies) cells[h].wall = false;
      _wallGen++; _bgDirty = true;   /* bust the breach-cluster memo, which is keyed on _wallGen */
      site.bodies.forEach((h, n) => { const u = sq3[n], from = units[u].hex; units[u].hex = h; if (typeof occTouch === 'function') occTouch(u, from); });
      report.breachCluster = !!breachClusterFor(sq3[0]);
      guideState.lPush = true;   /* PUSH arms on the same wall contact and sits below BREACH; retire it so this section reads the breach card */
      renderGuidance();
      report.breachMark = Object.assign(spyMark(), {
        armed: _coachTipKey,
        want: (breachClusterFor(sq3[0]) || { walls: [] }).walls.map(h => ({ h, x: +centers[h].x.toFixed(2), y: +centers[h].y.toFixed(2) }))
      });
    }

    /* 9 -- NOTHING ABOUT A LESSON CROSSES THE WIRE. guideState is per-device localStorage; a lesson that
       reached mpSnap would be a silent divergence on ONE build, which is the failure BUILD_ID cannot catch. */
    let snapText = '';
    try { snapText = JSON.stringify(mpSnap()); } catch (e) { snapText = 'ERR:' + (e && e.message); }
    report.wire = {
      ok: !/lesson|lPush|lBreach|lRing|guideState/.test(snapText),
      len: snapText.length
    };

    /* leave the machine in a sane state for anything that runs after */
    reset();
    return report;
  });

  console.log(JSON.stringify(out, null, 2));

  assert(out.gate.step === 'move', 'startTutorial no longer opens on the move gate');
  assert(out.gate.lesson === null && out.gate.guide === null, 'a lesson talked over the opening move/aim/run gate');

  assert(out.placed.me >= 0, 'no player trooper to place');
  assert(out.placed.wall >= 0 && out.placed.stand >= 0, 'generated board offered no shovable wall with a free hex beside it');
  assert(out.wallContact.duringTutorial, 'section 2 no longer runs inside training, so it cannot prove the one-way exclusion');
  assert(out.wallContact.pushWall >= 0 && out.wallContact.wallAdjacent, 'the trooper did not actually end up against the wall');
  assert(out.wallContact.lesson === 'lPush', `moving to a wall armed ${out.wallContact.lesson}, not the wall-push lesson`);
  assert(out.wallContact.guideKey === 'lesson:lPush', 'the lesson never reached currentGuide() while tutorial.active was true');

  assert(out.card.shown, 'the coach card did not show the armed lesson');
  assert(out.card.key === 'lesson:lPush' && /WALL/i.test(out.card.title), 'the coach card rendered the wrong lesson');
  assert(out.card.markThrew === null, `drawLessonMark threw: ${out.card.markThrew}`);

  assert(out.afterAction.seen, 'performing the push did not retire its lesson');
  assert(out.afterAction.immediate === null, 'the next lesson fired instantly instead of waiting out the quiet gap');
  assert(out.afterGap.lesson === 'lFlip', `after the gap the curriculum advanced to ${out.afterGap.lesson}, expected the shoulder-flip lesson`);

  assert(out.regroup.lesson === 'lRing', `regroup armed ${out.regroup.lesson}, not the long-press ring lesson`);
  assert(out.regroup.guideKey === 'lesson:lRing', 'a regroup lesson still cannot reach the coach card (the phase!=="combat" early return)');

  assert(out.dismiss.key === 'lesson:lRing', 'dismiss ran against the wrong card');
  assert(out.dismiss.lRingSeen, 'dismissing a lesson did not retire it');
  assert(out.dismiss.sessionMuted === false, 'dismissing a lesson tripped the session-wide coaching mute — the other eleven are now dead for the session');
  assert(out.dismiss.otherLessonsStillUnseen, 'dismissing one lesson marked others seen');

  assert(out.payoff.lesson === 'lPeek', `a latched payoff did not arm its lesson (got ${out.payoff.lesson})`);

  const pm = out.pushMark;
  assert(pm.armed === 'lesson:lPush', 'the mark section did not arm the push lesson');
  assert(pm.err === null, `drawLessonMark threw: ${pm.err}`);
  assert(pm.want.length > 0, 'no pushable wall to mark');
  assert(pm.paths.length === pm.want.length && pm.strokes === pm.want.length,
    `the push mark drew ${pm.paths.length} outlines / ${pm.strokes} strokes for ${pm.want.length} wall(s)`);
  assert(pm.want.every(w => pm.paths.some(p => Math.abs(p.x - w.x) < 0.01 && Math.abs(p.y - w.y) < 0.01)),
    'the push mark is not on the wall the lesson names');
  assert(pm.paths.every(p => Math.abs(p.R - (pm.hexr - 3)) < 0.01), 'the push mark is not a board hex inset by 3');
  assert(pm.fills === 0, 'the board mark filled — the quiet-board rule is outline only, never fill + glow');
  assert(Array.isArray(pm.dash) && pm.dash.length === 2 && pm.dash[0] > 0, 'the board mark is a solid stroke, not the sparse dashed outline');
  assert(/^rgba\(106, ?236, ?158/.test(pm.styles[0] || ''), `the push mark is not the move-green ring hue (got ${pm.styles[0]})`);
  assert(pm.silentWithNoCard === 0, 'the board mark paints even with no lesson card on screen');

  assert(out.breachSite, 'no breach-formation site existed anywhere on the generated board');
  assert(out.breachCluster, 'the carved three-wall site did not produce a breach cluster');
  const bm = out.breachMark;
  assert(bm.armed === 'lesson:lBreach', `a live breach cluster armed ${bm.armed}, not the breach lesson`);
  assert(bm.err === null, `drawLessonMark threw on the breach branch: ${bm.err}`);
  assert(bm.want.length === 3, `a breach site should name three walls, got ${bm.want.length}`);
  assert(bm.strokes === 3 && bm.paths.length === 3, `the breach mark drew ${bm.strokes} strokes for 3 walls`);
  assert(bm.want.every(w => bm.paths.some(p => Math.abs(p.x - w.x) < 0.01 && Math.abs(p.y - w.y) < 0.01)),
    'the breach mark is not on the three walls the cluster names');
  assert(bm.fills === 0, 'the breach mark filled instead of outlining');
  assert(/^rgba\(226, ?116, ?255/.test(bm.styles[0] || ''), `the breach mark is not the SPIN/BREACH magenta (got ${bm.styles[0]})`);

  assert(out.wire.len > 2, 'mpSnap produced nothing, so the wire check proves nothing');
  assert(out.wire.ok, 'a lesson key reached the multiplayer snapshot');

  assertNoPageErrors(errors);
  console.log('PASS training lessons — gate stays alone · wall contact arms PUSH inside training · regroup arms the ring · dismissal is per-lesson · payoff latches · board marks outline the named walls · nothing on the wire');
}))();
