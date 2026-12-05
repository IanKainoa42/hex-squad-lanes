#!/usr/bin/env node
/* Regression for the turn-based freeze Ian hit on 2026-08-25: "if Cyan is
   stunned, even if they have another person, it looks like they can't get out
   ... they'll never be able to move again", confirmed again in CTF.

   This test MUST run on real timers. The whole turn hand-off lives on gTimeout
   chains, so a harness that stubs gTimeout (as test-turn-simultaneous does, for
   its own good reasons) cannot see this bug at all -- it reports "seat did not
   advance" on the broken build AND the fixed one. Everything below therefore
   drives the real board and polls the wall clock. */
const assert = require('node:assert/strict');
const { assertNoPageErrors, withGamePage } = require('./lib/browser-harness');

const SEAT_TIMEOUT = 15000;  // two AI turns (420ms think + shot travel + ~450ms tail each) often run past 6s; the 8s stall backstop is per wedged seat, not a budget for a legal two-turn block

(async () => withGamePage({ viewport: { width: 1280, height: 720 } }, async ({ page, errors }) => {
  const boot = objective => page.evaluate(obj => {
    TUNE.musicVol = 0; TUNE.sfxVol = 0; TUNE.voiceVol = 0;   // standing rule: silence any scripted run
    settings.format = '1v1'; settings.squad = 'trio'; settings.objective = obj;
    settings.mode = 'turns'; settings.walls = 'sparse';
    settings.seats = [false, true, true, true, true, true];   // seat 0 is mine, seat 1 is the AI
    mp.active = false; mp.isHost = false; mp.myTeam = 0;
    newGame(); cullLobbyDummies(); tbStart(); setScreen('battle');
    return { seat: tb.seat, turn: tb.turn, aiSeat: S.ai[1] === true };
  }, objective);

  // --- 1. an AI seat holding a stunned trooper next to an enemy still ends its turn ---
  const opening = await boot('tdm');
  assert.equal(opening.aiSeat, true, 'seat 1 must be the AI for this fixture');
  const stunnedAi = await page.evaluate(() => {
    const mine = units.findIndex(u => u.alive && u.team === 0);
    const foe = units.findIndex(u => u.alive && u.team === 1);
    const spot = (adj[units[mine].hex] || []).find(h => h >= 0 && cells[h] && !cells[h].wall && !unitAt(h));
    if (spot == null) throw new Error('No free hex adjacent to the player trooper.');
    units[foe].hex = spot; occTouch();
    units[foe].tbStunTurns = 1;   /* consumed by tbBeginTurn(1); the trooper then stands adjacent to an
                                     enemy with zero AP, which is exactly what the melee-spin step picked
                                     before firing an unconditional return and stranding the seat. */
    const before = { seat: tb.seat, turn: tb.turn };
    tbEndTurn(); tbEndTurn();                  // hand play to the stunned AI seat through the real path
    return { before, seatNow: tb.seat, stunned: tbIsStunned(units[foe]), aliveOnSeat: units.filter(u => u.alive && u.team === 1).length };
  });
  assert.equal(stunnedAi.seatNow, 1, 'the AI seat should have taken the turn');
  assert.equal(stunnedAi.stunned, true, 'the fixture trooper should be stunned for this turn');
  assert.ok(stunnedAi.aliveOnSeat > 1, 'the seat needs a second living trooper -- Ian\'s "even if they have another person"');
  await page.waitForFunction(`tb && tb.seat === 0 && tb.turn > ${stunnedAi.before.turn + 1}`, null, { timeout: SEAT_TIMEOUT })
    .catch(() => { throw new Error('TB froze: a stunned AI seat never handed the turn back.'); });

  // --- 2. a seat whose whole squad is stunned passes itself ---
  const wholeSquad = await page.evaluate(() => {
    const before = { seat: tb.seat, turn: tb.turn };
    tbEndTurn(); tbEndTurn();                    // to the AI...
    // Arm stun for the NEXT human seat, both of its consecutive turns.
    // Applying this before those passes is consumed by the second human
    // beginTurn on the way out, and the returning seat would be free to act.
    for (const u of units) if (u.alive && u.team === 0) u.tbStunTurns = 2;
    return before;
  });
  await page.waitForFunction(`tb && tb.seat === 0 && tb.turn > ${wholeSquad.turn + 1}`, null, { timeout: SEAT_TIMEOUT })
    .catch(() => { throw new Error('TB froze: after arming a stunned human squad, the AI seat never handed the turn back.'); });
  const humanTurn = await page.evaluate(() => tb.turn);
  // The returning human seat must auto-pass both stunned turns without a tap
  // (900ms gTimeout each). A fixed 3s poll often expired while the AI was
  // still resolving a legal action.
  await page.waitForFunction(`tb && tb.seat !== 0 && tb.turn > ${humanTurn}`, null, { timeout: SEAT_TIMEOUT })
    .catch(() => { throw new Error('a fully stunned human seat must pass itself instead of waiting for PASS'); });

  // --- 3. same shape under CTF, the mode Ian confirmed it in ---
  await boot('ctf');
  const ctf = await page.evaluate(() => {
    const mine = units.findIndex(u => u.alive && u.team === 0);
    const foe = units.findIndex(u => u.alive && u.team === 1);
    const spot = (adj[units[mine].hex] || []).find(h => h >= 0 && cells[h] && !cells[h].wall && !unitAt(h));
    units[foe].hex = spot; occTouch();
    units[foe].tbStunTurns = 1;
    const before = { turn: tb.turn };
    tbEndTurn(); tbEndTurn();
    return before;
  });
  await page.waitForFunction(`tb && tb.seat === 0 && tb.turn > ${ctf.turn + 1}`, null, { timeout: SEAT_TIMEOUT })
    .catch(() => { throw new Error('TB froze in CTF: a stunned AI seat never handed the turn back.'); });

  // --- 4. the reach map stops promising a move a stunned trooper cannot make ---
  const reach = await page.evaluate(() => {
    const mine = units.findIndex(u => u.alive && u.team === 0);
    units[mine].tbStunTurns = 0; units[mine].tbStunnedThisTurn = true;
    return { stunnedRange: tbMoveRange(units[mine]) };
  });
  assert.equal(reach.stunnedRange, 0, 'a stunned trooper must paint no green reach');

  assertNoPageErrors(errors);
  console.log('ok  turn-based stun no longer locks a seat (ai seat, whole squad, ctf, reach map)');
}))().catch(error => { console.error(error); process.exit(1); });
