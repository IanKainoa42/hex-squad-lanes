#!/usr/bin/env node
const { assertNoPageErrors, withGamePage } = require('./lib/browser-harness');

function assert(value, message) {
  if (!value) throw new Error(message);
}

(async () => withGamePage({ viewport: { width: 1280, height: 800 } }, async ({ page, errors }) => {
  const loaded = await page.evaluate(() => ({
    hasLedger: typeof globalThis.HSLObjectiveLedger === 'object',
    api: typeof globalThis.HSLObjectiveLedger === 'object'
      ? Object.keys(globalThis.HSLObjectiveLedger).sort()
      : []
  }));

  assertNoPageErrors(errors);
  assert(loaded.hasLedger, 'objective ledger classic script was not loaded before the game');
  assert(JSON.stringify(loaded.api) === JSON.stringify([
    'meetsTargetForTeam',
    'sideIds',
    'sumForSide',
    'sumForTeam',
    'unionForSide',
    'unionForTeam'
  ]), `unexpected objective ledger browser API: ${loaded.api.join(', ')}`);

  const result = await page.evaluate(() => {
    const out = {};
    const calls = {};
    for (const name of Object.keys(HSLObjectiveLedger)) {
      const original = HSLObjectiveLedger[name];
      calls[name] = [];
      HSLObjectiveLedger[name] = function (...args) {
        calls[name].push(args.slice(0, -1));
        return original.apply(this, args);
      };
    }

    let seed = 20260824;
    Math.random = () => {
      seed = (seed * 1103515245 + 12345) & 0x7fffffff;
      return seed / 0x7fffffff;
    };

    const setup = (format, objective) => {
      setPro(true);
      settings.format = format;
      settings.objective = objective;
      settings.mode = 'teleport';
      settings.board = 7;
      settings.seats = [true, true, true, true, true, true];
      mp.active = false;
      newGame();
      cullLobbyDummies();
      setScreen('battle');
      rt.phase = 'combat';
      rt.running = true;
      rt.countdownMs = 0;
      S.ai = Array(S.players).fill(true);
      return ObjectiveLedger.sideIds(S.players, allyOf);
    };

    const members = side => [...Array(S.players).keys()].filter(team => allyOf(team) === side);
    const espnScores = () => [...document.querySelectorAll('#espnBar .esc')].map(el => Number(el.textContent));
    const pointRows = winner => resultBreakdownData(winner).map(row => {
      const points = row.stats.find(stat => stat[0] === 'points');
      return points ? points[1] : null;
    });

    {
      setup('1v1', 'redrover');
      const stalePlayers = S.players;
      const sides = setup('4-2v2', 'redrover');
      const defenders = rrDefendingTeams();
      out.setupAuthority = {
        stalePlayers,
        livePlayers: S.players,
        sides,
        everyRunnerAssigned: units
          .filter(unit => !unit.horde && rrIsOffense(unit.team))
          .every(unit => defenders.includes(unit.rrTargetTeam))
      };
    }

    {
      const sides = setup('4-2v2', 'ctf');
      const [team, mate] = members(sides[0]);
      ctf.score.fill(0); ctf.captures.fill(0); ctf.wrecks.fill(0);
      ctf.score[team] = 4;
      ctf.score[mate] = 1;
      renderEspn();
      const fiveScores = espnScores();
      ctfAward(mate, 0, 'CTF ledger probe', false);
      const oneShort = { over: S.over, total: ctfAllyScore(team), toast: lastEvent };
      ctfAward(mate, 1, 'CTF ledger probe', false);
      out.ctf = {
        oneShort,
        over: S.over,
        winnerSide: allyOf(S.winner),
        expectedSide: sides[0],
        total: ctfAllyScore(team),
        toast: lastEvent,
        fiveScores,
        physical: ctf.score.slice(),
        physicalPair: [ctf.score[team], ctf.score[mate]],
        breakdown: pointRows(S.winner)
      };
    }

    {
      const sides = setup('4-2v2', 'redrover');
      const offenseSide = rr.offAlliances[0];
      const offenseTeams = members(offenseSide);
      const team = offenseTeams[0], mate = offenseTeams[1];
      const defender = rrDefendingTeams()[0];
      rr.score.fill(0); rr.crossings.fill(0); rr.conceded.fill(0);
      rr.score[team] = 3;
      rr.score[mate] = 2;
      updatePhaseUI();
      renderEspn();
      const beforeStatus = document.getElementById('phaseLabel').textContent;
      const beforeScores = espnScores();
      const runner = units.find(u => u.team === mate);
      runner.alive = true;
      runner.rrDone = false;
      runner.hex = rrEndZoneCells(defender)[0];
      rrTick(1);
      out.rover = {
        over: S.over,
        winnerSide: allyOf(S.winner),
        expectedSide: offenseSide,
        total: rrAllyScore(team),
        toast: lastEvent,
        fxScore: scoreFx.length ? scoreFx[scoreFx.length - 1].n : null,
        beforeStatus,
        beforeScores,
        physical: rr.score.slice(),
        crossings: rr.crossings.slice(),
        conceded: rr.conceded.slice(),
        breakdown: pointRows(S.winner),
        sideWasPresent: sides.includes(offenseSide)
      };
    }

    {
      const sides = setup('4-2v2', 'raid');
      const side = sides[0];
      const [team, mate] = members(side);
      const enemies = raid.tokens.map(token => token.home).filter(home => allyOf(home) !== side);
      const [duplicateHome, uniqueHome] = enemies;
      raid.banked.forEach(bank => bank.splice(0));
      raid.banked[mate].push(duplicateHome);

      guideState = { dismissed: false, moved: true, aimed: true, tacticsSeen: false };
      const originalMp = { active: mp.active, isHost: mp.isHost, myTeam: mp.myTeam };
      S.ai[team] = false;
      mp.active = true; mp.isHost = false; mp.myTeam = team;
      const guide = currentGuide();
      const targetCenter = centers[homes[duplicateHome]], ownCenter = centers[homes[team]];
      /* THE WORLD LAYER IS NOT ALWAYS THE 2D CONTEXT. EXP.glRender graduated to default-ON
         (b306) and glBegin() reassigns the global `ctx` to the WebGL shim for the entire
         board, so a spy installed on the 2D context here fired for NOTHING -- this probe
         collected an empty array and `!targetWidths.includes(3.5)` passed vacuously on it,
         which is the "empty output is not proof of absence" trap in our own house rules.
         hexPath is global and runs immediately before every stroke and label this probe
         cares about, so the spy is installed from inside it onto whichever context is live.
         The probe now follows the SHIPPED renderer instead of a path no player runs. */
      const originalHexPath = hexPath;
      const paint = { targetWidths: [], targetTexts: [], ownTexts: [] };
      const spied = [];
      let targetOutline = false;
      const spyOn = surface => {
        if (!surface || spied.some(entry => entry.surface === surface)) return;
        const stroke = surface.stroke, fillText = surface.fillText;
        spied.push({ surface, stroke, fillText });
        surface.stroke = function (...args) {
          if (targetOutline) paint.targetWidths.push(this.lineWidth);
          targetOutline = false;
          return stroke.apply(this, args);
        };
        surface.fillText = function (text, x, y, ...args) {
          if (targetCenter && Math.hypot(x - (targetCenter.x + HEXR * .55), y - (targetCenter.y - HEXR * .75)) < .1) paint.targetTexts.push(String(text));
          if (ownCenter && Math.hypot(x - ownCenter.x, y - (ownCenter.y + HEXR * 1.3)) < .1) paint.ownTexts.push(String(text));
          return fillText.call(this, text, x, y, ...args);
        };
      };
      hexPath = function (x, y, radius) {
        spyOn(ctx);
        targetOutline = !!(targetCenter && Math.abs(x - targetCenter.x) < .01 && Math.abs(y - targetCenter.y) < .01 && Math.abs(radius - (HEXR - 4)) < .01);
        return originalHexPath(x, y, radius);
      };
      let glLive = false;
      try { draw(); glLive = !!(EXP.glRender && typeof glGfx === 'function' && glGfx()); } finally {
        hexPath = originalHexPath;
        for (const entry of spied) { entry.surface.stroke = entry.stroke; entry.surface.fillText = entry.fillText; }
        mp.active = originalMp.active; mp.isHost = originalMp.isHost; mp.myTeam = originalMp.myTeam;
      }
      const raidSurface = { guideTitle: guide && guide.title, guideText: guide && guide.text, paint, glLive, surfaces: spied.length };
      raid.banked[team].push(duplicateHome);
      renderEspn();
      const duplicateScores = espnScores();

      const duplicateToken = raid.tokens.find(token => token.home === duplicateHome);
      const raider = units.find(u => u.team === team);
      const openNeighbor = (adj[raider.hex] || []).find(hex => cells[hex] && !cells[hex].wall && !units.some(u => u !== raider && u.alive && u.hex === hex));
      duplicateToken.hex = openNeighbor;
      duplicateToken.carrier = null;
      duplicateToken.dropped = false;
      raider.hex = openNeighbor;
      checkRaid();
      const pickupCarrier = duplicateToken.carrier;

      const planner = units.find(u => u.team === mate);
      planner.alive = true;
      planner.order = [];
      planner.idleMs = 1e9;
      const aiNeighbors = (adj[planner.hex] || []).filter(hex => cells[hex] && !cells[hex].wall && !units.some(u => u !== planner && u.alive && u.hex === hex));
      const uniqueToken = raid.tokens.find(token => token.home === uniqueHome);
      duplicateToken.hex = aiNeighbors[0];
      uniqueToken.hex = aiNeighbors[1];
      uniqueToken.carrier = null;
      uniqueToken.dropped = false;
      raider.hex = homes[team];
      const originalSetMoveOrder = setMoveOrder;
      let plannedPath = null;
      setMoveOrder = function (unitIndex, path) {
        plannedPath = path.slice();
        return true;
      };
      try {
        aiPlanUnit(units.indexOf(planner));
      } finally {
        setMoveOrder = originalSetMoveOrder;
      }
      const plannedEnd = plannedPath && plannedPath.length ? plannedPath[plannedPath.length - 1] : null;
      const uniqueTokenHex = uniqueToken.hex;
      const strategicTarget = aiTarget(mate);

      uniqueToken.carrier = units.indexOf(planner);
      planner.hex = homes[mate];
      checkRaid();
      out.raid = {
        over: S.over,
        winnerSide: allyOf(S.winner),
        expectedSide: side,
        union: [...raidAllyBanked(team)],
        duplicateScores,
        pickupCarrier,
        duplicateTokenHex: duplicateToken.hex,
        uniqueTokenHex,
        plannedEnd,
        strategicTarget,
        toast: lastEvent,
        physical: raid.banked.map(bank => bank.slice()),
        duplicatePreserved: raid.banked[team].includes(duplicateHome) && raid.banked[mate].includes(duplicateHome),
        surface: raidSurface
      };
    }

    {
      const sides = setup('4-2v2', 'tdm');
      const first = members(sides[0]);
      const second = members(sides[1]);
      S.score.fill(0); S.kills.fill(0); S.surv.fill(0);
      S.score[first[0]] = 4;
      S.score[first[1]] = 2;
      S.score[second[0]] = 5;
      S.kills[first[0]] = 1;
      S.kills[second[0]] = 9;
      renderEspn();
      const scores = espnScores();
      const winner = mostWreckScoreWinner();
      S.over = true;
      S.winner = winner;
      showBanner();
      const breakdown = resultBreakdownData(winner);
      out.wreck = {
        winnerSide: allyOf(winner),
        expectedSide: sides[0],
        total: wreckScoreOfAlly(sides[0]),
        scores,
        breakdownTotal: breakdown.find(row => row.winner).stats.find(stat => stat[0] === 'points')[1],
        banner: document.getElementById('bannerSub').textContent,
        physical: S.score.slice(),
        winningPhysical: first.map(team => S.score[team])
      };
    }

    {
      const sides = setup('3-ffa', 'ctf');
      const team = sides[1];
      ctf.score = [99, 4, 88];
      rr = { score: [99, -2, 88] };
      raid = { banked: [[1, 2], [0], [0, 1]], tokens: [] };
      S.score = [99, -3, 88];
      out.isolation = {
        format: settings.format,
        players: S.players,
        team,
        sides: alliesInPlay(),
        ctf: ctfAllyScore(team),
        rover: rrAllyScore(team),
        raid: [...raidAllyBanked(team)],
        wreck: wreckScoreOfAlly(allyOf(team))
      };
    }

    {
      const sides = setup('4-2v2', 'ctf');
      const [team, mate] = members(sides[0]);
      const foes = members(sides[1]);
      ctf.score = Array(S.players).fill(0);
      ctf.captures = Array(S.players).fill(0);
      ctf.wrecks = Array(S.players).fill(0);
      ctf.score[team] = 4; ctf.score[mate] = 2; ctf.score[foes[0]] = 1;
      ctf.captures[team] = 2; ctf.captures[mate] = 1; ctf.wrecks[foes[0]] = 1;
      const roverScore = Array(S.players).fill(0), crossings = Array(S.players).fill(0), conceded = Array(S.players).fill(0);
      roverScore[team] = 3; roverScore[mate] = 3; roverScore[foes[0]] = -1;
      crossings[team] = 3; crossings[mate] = 3; conceded[foes[0]] = 2;
      rr = { offAlliances: [sides[0]], round: 2, score: roverScore, crossings, conceded, roundMs: 7777 };
      const banked = Array.from({ length: S.players }, () => []);
      banked[team] = [foes[0]]; banked[mate] = [foes[0], foes[1]];
      raid = {
        tokens: [
          { home: 0, hex: homes[0], carrier: null, dropped: false },
          { home: 1, hex: homes[1], carrier: null, dropped: false },
          { home: 2, hex: homes[2], carrier: null, dropped: false },
          { home: 3, hex: homes[3], carrier: null, dropped: false }
        ],
        banked
      };
      S.score = Array(S.players).fill(0); S.score[team] = 4; S.score[mate] = 2; S.score[foes[0]] = 5;
      S.kills = Array.from({ length: S.players }, (_, index) => index + 1);
      S.surv = Array(S.players).fill(0); S.surv[team] = 2; S.surv[mate] = 1; S.surv[foes[0]] = 1;
      const clone = value => JSON.parse(JSON.stringify(value));
      const wireShape = value => ({
        top: Object.keys(value).sort(),
        S: Object.keys(value.S).sort(),
        ctf: Object.keys(value.ctf).sort(),
        rr: Object.keys(value.rr).sort(),
        raid: Object.keys(value.raid).sort(),
        raidTokenTuples: value.raid.tokens.every(token => Array.isArray(token) && token.length === 4 && token.every(Number.isInteger)),
        raidBankedLists: value.raid.banked.length === value.S.players && value.raid.banked.every(bank => Array.isArray(bank) && bank.every(Number.isInteger))
      });
      const liveLedgerState = () => clone({
        S: { current: S.current, players: S.players, ai: S.ai, kills: S.kills, score: S.score, surv: S.surv },
        ctf,
        rr,
        raid,
        homes
      });
      const snap = mpSnap();
      snap.settings.players = 2;
      snap.settings.objective = 'redrover';
      const before = clone(snap);
      const inputShape = wireShape(before);
      settings.players = 2;
      mpApply(snap);
      updatePhaseUI();
      renderEspn();
      const derived = {
        ctf: ctfAllyScore(team),
        rover: rrAllyScore(team),
        raid: [...raidAllyBanked(team)],
        wreck: wreckScoreOfAlly(allyOf(team)),
        sides: alliesInPlay()
      };
      const savedRaid = raid;
      raid = null;
      updatePhaseUI();
      renderEspn();
      derived.espn = espnScores();
      derived.status = document.getElementById('phaseLabel').textContent;
      raid = savedRaid;
      const afterApplyInput = clone(snap);
      const liveBeforeInputMutation = liveLedgerState();
      snap.S.players = 99;
      snap.S.ai[team] = !snap.S.ai[team];
      snap.S.kills[team] = 901; snap.S.score[team] = 902; snap.S.surv[team] = 903;
      snap.ctf.round = 99; snap.ctf.score[team] = 904; snap.ctf.captures[team] = 905; snap.ctf.wrecks[team] = 906;
      snap.rr.round = 99; snap.rr.offAlliances.push(99); snap.rr.score[team] = 907; snap.rr.crossings[team] = 908; snap.rr.conceded[team] = 909;
      snap.raid.tokens[0][0] = 99; snap.raid.banked[team].push(99); snap.raid.homes[team] = 99;
      const inputToLiveIsolated = JSON.stringify(liveBeforeInputMutation) === JSON.stringify(liveLedgerState());
      for (const key of Object.keys(snap)) delete snap[key];
      Object.assign(snap, clone(before));

      const inputBeforeLiveMutation = clone(snap);
      S.players = 98;
      S.ai[team] = !S.ai[team];
      S.kills[team] = 801; S.score[team] = 802; S.surv[team] = 803;
      ctf.round = 98; ctf.score[team] = 804; ctf.captures[team] = 805; ctf.wrecks[team] = 806;
      rr.round = 98; rr.offAlliances.push(98); rr.score[team] = 807; rr.crossings[team] = 808; rr.conceded[team] = 809;
      raid.tokens[0].home = 98; raid.banked[team].push(98);
      homes[team] = 98;
      const liveToInputIsolated = JSON.stringify(inputBeforeLiveMutation) === JSON.stringify(snap);
      mpApply(snap);
      const restoredAfterAliasProbes = JSON.stringify(liveBeforeInputMutation) === JSON.stringify(liveLedgerState());

      const roundTrip = mpSnap();
      const outputShape = wireShape(roundTrip);
      const roundTripBefore = clone({ S: before.S, ctf: before.ctf, rr: before.rr, raid: before.raid });
      const roundTripAfter = clone({ S: roundTrip.S, ctf: roundTrip.ctf, rr: roundTrip.rr, raid: roundTrip.raid });
      const ctfLive = ctf.score[team], roverLive = rr.score[team], roverOffAlliancesLive = rr.offAlliances.slice(), raidLive = raid.banked[team].slice();
      const scoreLive = S.score[team], killsLive = S.kills[team], survLive = S.surv[team];
      roundTrip.ctf.score[team] = 999;
      roundTrip.rr.score[team] = 999;
      roundTrip.rr.offAlliances.push(999);
      roundTrip.raid.banked[team].push(999);
      roundTrip.S.score[team] = 999;
      roundTrip.S.kills[team] = 999;
      roundTrip.S.surv[team] = 999;
      out.snapshot = {
        settingsPlayers: settings.players,
        livePlayers: S.players,
        derived,
        inputUnchanged: JSON.stringify(before) === JSON.stringify(afterApplyInput),
        roundTripEqual: JSON.stringify(roundTripBefore) === JSON.stringify(roundTripAfter),
        inputToLiveIsolated,
        liveToInputIsolated,
        restoredAfterAliasProbes,
        cloneIsolated: ctf.score[team] === ctfLive && rr.score[team] === roverLive && JSON.stringify(rr.offAlliances) === JSON.stringify(roverOffAlliancesLive) && JSON.stringify(raid.banked[team]) === JSON.stringify(raidLive) && S.score[team] === scoreLive && S.kills[team] === killsLive && S.surv[team] === survLive,
        inputShape,
        outputShape
      };
    }

    out.calls = Object.fromEntries(Object.entries(calls).map(([name, entries]) => [name, entries.length]));
    return out;
  });

  console.log(JSON.stringify(result, null, 2));

  assert(result.setupAuthority.stalePlayers === 2 && result.setupAuthority.livePlayers === 4, 'setup-authority fixture did not create a stale live player count');
  assert(result.setupAuthority.sides.length === 2 && result.setupAuthority.everyRunnerAssigned, 'Rover setup helpers trusted stale S.players during new-game construction');
  assert(result.ctf.oneShort.over === false, 'CTF 4+1 ended the match before the side reached six');
  assert(result.ctf.oneShort.total === 5 && result.ctf.oneShort.toast.includes('5/6'), 'CTF 4+1 toast and ledger disagreed');
  assert(result.ctf.over && result.ctf.winnerSide === result.ctf.expectedSide, 'CTF allied 4+2 did not end for the winning side');
  assert(result.ctf.total === 6 && result.ctf.toast.includes('6/6'), 'CTF winner toast did not report the side total');
  assert(result.ctf.fiveScores[0] === 5, `CTF ESPN score was ${result.ctf.fiveScores[0]}, expected 5`);
  assert(JSON.stringify(result.ctf.physicalPair.slice().sort()) === JSON.stringify([2, 4]), 'CTF physical team ledger was collapsed');
  assert(JSON.stringify(result.ctf.breakdown.slice(0, 2).sort()) === JSON.stringify([2, 4]), 'CTF result breakdown stopped being per-team');

  assert(result.rover.sideWasPresent && result.rover.over && result.rover.winnerSide === result.rover.expectedSide, 'Rover allied 3+3 did not end for the winning side');
  assert(result.rover.total === 6 && result.rover.toast.includes('6/6') && result.rover.fxScore === 6, 'Rover HUD/toast/score FX did not agree at six');
  assert(result.rover.beforeStatus.includes('5') && result.rover.beforeScores.includes(5), 'Rover status and ESPN bar did not show the same side total');
  assert(result.rover.physical.filter(value => value === 3).length >= 2, 'Rover physical score ledger was collapsed');
  assert(result.rover.crossings.reduce((sum, value) => sum + value, 0) === 1, 'Rover crossings stopped being per-team');
  assert(result.rover.conceded.reduce((sum, value) => sum + value, 0) === 1, 'Rover conceded stopped being per-team');

  assert(result.raid.duplicateScores[0] === 1, `Raid ESPN counted a duplicate bank twice (${result.raid.duplicateScores[0]})`);
  assert(result.raid.pickupCarrier == null, 'Raid pickup gate allowed a flag already banked by the side');
  assert(result.raid.plannedEnd === result.raid.uniqueTokenHex && result.raid.plannedEnd !== result.raid.duplicateTokenHex, 'Raid immediate AI rule did not prefer a reachable unique flag over a reachable side-banked duplicate');
  assert(result.raid.strategicTarget === result.raid.uniqueTokenHex, 'Raid strategic AI target did not select the reachable unique flag over the side-banked duplicate');
  assert(result.raid.over && result.raid.winnerSide === result.raid.expectedSide, 'Raid unique side union did not end the match');
  assert(result.raid.union.length === 2 && result.raid.toast.includes('2/2'), 'Raid progress toast did not use the deduplicated side union');
  assert(result.raid.duplicatePreserved, 'Raid duplicate physical banks were unexpectedly normalized');
  assert(result.raid.surface.guideTitle.includes('1/2'), `Raid guide ignored the partner bank: ${result.raid.surface.guideTitle}`);
  assert(result.raid.surface.surfaces > 0 && result.raid.surface.paint.targetWidths.length > 0, `raid overlay paint probe captured nothing (${result.raid.surface.surfaces} surfaces spied, glLive=${result.raid.surface.glLive}) -- the spy is not on the live world layer, so every negative assertion below is vacuous`);
  assert(result.raid.surface.paint.targetWidths.includes(2.5) && !result.raid.surface.paint.targetWidths.includes(3.5), `partner-banked flag base still pulsed as outstanding: ${result.raid.surface.paint.targetWidths}`);
  assert(result.raid.surface.paint.targetTexts.includes('✓'), 'partner-banked flag base did not render the completed check');
  assert(result.raid.surface.paint.ownTexts.includes('1/2'), `Raid home tally ignored the partner bank: ${result.raid.surface.paint.ownTexts}`);

  assert(result.wreck.winnerSide === result.wreck.expectedSide, 'Wreck winner did not follow the alliance score');
  assert(result.wreck.total === 6 && result.wreck.scores[0] === 6 && result.wreck.breakdownTotal === 6, 'Wreck scoreboard, winner, and breakdown totals disagreed');
  assert(result.wreck.banner.includes('6') && JSON.stringify(result.wreck.winningPhysical.slice().sort()) === JSON.stringify([2, 4]), 'Wreck banner or physical team ledger changed semantics');

  assert(result.isolation.format === '3-ffa' && result.isolation.players === 3, 'FFA isolation fixture did not exercise a true 3-team match');
  assert(JSON.stringify(result.isolation.sides) === JSON.stringify([0, 1, 2]), '3-team FFA side enumeration merged opposing teams');
  assert(result.isolation.ctf === 4 && result.isolation.rover === -2 && result.isolation.wreck === -3, '3-team FFA numeric ledgers leaked opposing team values');
  assert(JSON.stringify(result.isolation.raid) === JSON.stringify([0]), '3-team FFA Raid union leaked an opposing team bank');

  assert(result.snapshot.settingsPlayers === 2 && result.snapshot.livePlayers === 4, 'snapshot authority fixture did not preserve a settings/S player-count mismatch');
  assert(result.snapshot.derived.ctf === 6 && result.snapshot.derived.rover === 6 && result.snapshot.derived.wreck === 6, 'guest derived scores ignored host S.players');
  assert(result.snapshot.derived.raid.length === 2 && result.snapshot.derived.sides.length === 2, 'guest union/side enumeration ignored host S.players');
  assert(result.snapshot.derived.espn[0] === 6 && result.snapshot.derived.status.includes('6'), 'guest scoreboard/status did not use host S.players');
  assert(result.snapshot.inputUnchanged, 'mpApply mutated its snapshot input');
  assert(result.snapshot.roundTripEqual, 'mpSnap/mpApply changed objective ledger wire fields');
  const expectedWireShape = {
    top: ['S', 'bfx', 'brc', 'cells', 'ckfx', 'ctf', 'deploymentZones', 'elog', 'eseq', 'flag', 'fx', 'homes', 'hostTeam', 'hv', 'ifx', 'lastEvent', 'lrdy', 'names', 'now', 'pal', 'pfx', 'pickups', 'pres', 'raid', 'rph', 'rr', 'rt', 'settings', 'shotFx', 'sig', 'stage', 'tb', 'tn', 'units', 'warpFx'],
    S: ['ai', 'current', 'kills', 'over', 'players', 'score', 'surv', 'winner'],
    ctf: ['captures', 'round', 'score', 'wrecks'],
    rr: ['conceded', 'crossings', 'offAlliances', 'round', 'roundMs', 'score'],
    raid: ['banked', 'homes', 'tokens']
  };
  for (const [label, shape] of [['input', result.snapshot.inputShape], ['round-trip output', result.snapshot.outputShape]]) {
    for (const key of ['top', 'S', 'ctf', 'rr', 'raid']) {
      assert(JSON.stringify(shape[key]) === JSON.stringify(expectedWireShape[key]), `${label} ${key} wire keys changed: ${shape[key].join(', ')}`);
    }
    assert(shape.raidTokenTuples, `${label} Raid tokens stopped being four-value wire tuples`);
    assert(shape.raidBankedLists, `${label} Raid banks stopped being per-team arrays`);
  }
  assert(result.snapshot.inputToLiveIsolated, 'mutating the original mpApply input changed live objective state');
  assert(result.snapshot.liveToInputIsolated, 'mutating live objective state changed the original mpApply input');
  assert(result.snapshot.restoredAfterAliasProbes, 'snapshot fixtures were not restored after alias probes');
  assert(result.snapshot.cloneIsolated, 'mpSnap objective arrays alias live state');

  for (const method of ['sideIds', 'sumForSide', 'sumForTeam', 'unionForSide', 'unionForTeam', 'meetsTargetForTeam']) {
    assert(result.calls[method] > 0, `${method} was loaded but no real game call site used it`);
  }

  await page.addInitScript(() => {
    let hslSeed = 1;
    let hslPerformanceNow = 0;
    globalThis.__setHslTestSeed = value => { hslSeed = value; };
    globalThis.__setHslPerformanceNow = value => { hslPerformanceNow = value; };
    globalThis.__advanceHslPerformanceNow = value => { hslPerformanceNow += value; };
    Math.random = () => {
      hslSeed = (hslSeed * 1103515245 + 12345) & 0x7fffffff;
      return hslSeed / 0x7fffffff;
    };
    Object.defineProperty(performance, 'now', { value: () => hslPerformanceNow });
  });
  await page.reload({ waitUntil: 'load' });
  const completions = await page.evaluate(() => {
    const results = {};
    const scenarios = [
      ['ctf', 'ctf', 20260831],
      ['raid', 'raid', 20260832],
      ['rover', 'redrover', 20260833],
      ['wreck', 'tdm', 20260834]
    ];
    const oldWreckTarget = TUNE.wreckTarget;
    TUNE.wreckTarget = 3;
    for (const [label, objective, initialSeed] of scenarios) {
      __setHslTestSeed(initialSeed);
      __setHslPerformanceNow(0);
      setPro(true);
      settings.format = '1v1';
      settings.objective = objective;
      settings.mode = 'teleport';
      settings.squad = label === 'ctf' ? 'duo' : 'trio';
      settings.board = label === 'ctf' ? 6 : 7;
      settings.walls = label === 'ctf' ? 'sparse' : 'plenty';
      settings.seats = [true, true, true, true, true, true];
      mp.active = false;
      booms = [];
      hitFx = [];
      plateFx = [];
      coreKillFx = [];
      fx = [];
      warpFx = [];
      shotFx = [];
      _boomed.clear();
      GT = 0;
      simClock = 0;
      newGame();
      cullLobbyDummies();
      setScreen('battle');
      S.ai = Array(S.players).fill(true);
      startWave();
      rt.running = true;
      rt.countdownMs = 0;

      const maxTicks = 50000;
      let ticks = 0;
      for (; ticks < maxTicks && !S.over; ticks += 1) {
        __advanceHslPerformanceNow(50);
        GT += 50;
        updateSim(50);
      }
      results[label] = {
        ticks,
        over: S.over,
        winner: S.winner,
        ctf: ctf ? ctf.score.slice() : null,
        raid: raid ? raid.banked.map(bank => bank.slice()) : null,
        rover: rr ? rr.score.slice() : null,
        wreck: S.score.slice()
      };
    }
    TUNE.wreckTarget = oldWreckTarget;
    return results;
  });
  console.log(JSON.stringify({ completions }, null, 2));
  for (const [mode, completion] of Object.entries(completions)) {
    assert(completion.over, `${mode} AI-vs-AI match did not complete within ${completion.ticks} bounded ticks`);
    assert(Number.isInteger(completion.winner), `${mode} AI-vs-AI completion did not select a winner`);
  }

  assertNoPageErrors(errors);
}))().catch(error => {
  console.error(error.stack || error);
  process.exit(1);
});
