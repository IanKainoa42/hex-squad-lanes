#!/usr/bin/env node
/* Focused browser regression for free-package Zomboids.
   Start a local server, then run:
   HSL_URL=http://127.0.0.1:8765/app/www/index.html node tools/test-zomboids-free.js */
const path = require('path');

function loadPlaywright() {
  const candidates = [
    process.env.PLAYWRIGHT_MODULE,
    path.join(process.env.HOME || '', '.codex/skills/develop-web-game/node_modules/playwright'),
    'playwright'
  ].filter(Boolean);
  for (const candidate of candidates) {
    try { return require(candidate); } catch (_) {}
  }
  throw new Error('Playwright not found. Set PLAYWRIGHT_MODULE to its module directory.');
}

const { chromium } = loadPlaywright();
const url = process.env.HSL_URL || 'http://127.0.0.1:8765/app/www/index.html';

function assert(value, message) {
  if (!value) throw new Error(message);
}

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  const errors = [];
  page.on('console', message => { if (message.type() === 'error') errors.push(`console: ${message.text()}`); });
  page.on('pageerror', error => errors.push(`page: ${error.message}`));
  await page.goto(url, { waitUntil: 'load' });

  const setup = await page.evaluate(() => {
    setPro(false);
    startFlow(1);
    const objective = document.querySelector('[data-group="objective"]');
    const zomboids = objective && objective.querySelector('[data-v="zomboids"]');
    const ctf = objective && objective.querySelector('[data-v="ctf"]');
    if (!zomboids || !ctf) throw new Error('Objective controls did not render');
    const out = {
      zomboidsLabel: zomboids.textContent.trim(),
      ctfLabel: ctf.textContent.trim(),
      zomboidsLocked: proLocked('objective', 'zomboids'),
      ctfLocked: proLocked('objective', 'ctf')
    };
    zomboids.click();
    out.selected = settings.objective;
    out.paywallVisible = document.getElementById('paywallOverlay')?.style.display === 'flex';
    out.onlineLock = mpContentLocked({ format: 'zomboids', squad: 'trio', objective: 'zomboids', mode: 'teleport' });
    openPaywall('objective', 'ctf');
    out.paywallText = document.getElementById('paywallOverlay')?.textContent || '';
    closePaywall();
    return out;
  });
  assert(!setup.zomboidsLocked, 'Free setup still treats Zomboids as Pro');
  assert(setup.ctfLocked, 'Unrelated paid objectives were accidentally unlocked');
  assert(!/pro/i.test(setup.zomboidsLabel) && /pro/i.test(setup.ctfLabel), 'Objective labels do not match the free/Pro tiers');
  assert(setup.selected === 'zomboids' && !setup.paywallVisible, 'Selecting free Zomboids opened a paywall or failed');
  assert(setup.onlineLock === null, 'Free host/join validation still rejects Zomboids');
  assert(setup.paywallText.includes('Zomboids survival') && !setup.paywallText.includes('Raid, Zomboids'), 'Paywall still sells Zomboids as Pro content');
  await page.locator('[data-group="objective"]').evaluate(element => element.scrollIntoView({ block: 'center' }));
  await page.waitForTimeout(450);
  await page.screenshot({ path: '/tmp/hsl-zomboids-free-setup.png', fullPage: true });

  const training = await page.evaluate(() => {
    setPro(false);
    startTutorial(true);
    const waveOne = rt.wave;
    rt.zBudget = 0;
    for (const u of units) if (u.horde) { u.alive = false; u.hp = 0; }
    rt.running = true;
    updateSim(Z_CLEAR_MS + 20);
    if (rt.phase !== 'regroup' || tutorial.step !== 'regroup') throw new Error('Real Wave 1 clear did not graduate training');
    const continued = continueTutorialBattle();
    const afterContinue = {
      continued,
      objective: settings.objective,
      tutorialMatch: tutorial.match,
      paywallVisible: document.getElementById('paywallOverlay')?.style.display === 'flex',
      phase: rt.phase
    };
    startWave();
    return {
      waveOne,
      afterContinue,
      waveTwo: rt.wave,
      objective: settings.objective,
      liveHorde: zLive(),
      state: JSON.parse(render_game_to_text())
    };
  });
  assert(training.waveOne === 1, 'Training did not begin on Wave 1');
  assert(training.afterContinue.continued && !training.afterContinue.tutorialMatch, 'Free training did not continue into the endless match');
  assert(training.afterContinue.objective === 'zomboids' && !training.afterContinue.paywallVisible, 'Training graduation changed mode or opened a paywall');
  assert(training.waveTwo === 2 && training.objective === 'zomboids' && training.liveHorde > 0, 'Wave 2 did not launch for a free player');
  assert(training.state.zomboids?.wave === 2, 'Rendered game state does not expose the continuing Zomboids match');
  await page.screenshot({ path: '/tmp/hsl-zomboids-free-wave2.png', fullPage: true });

  const ordinary = await page.evaluate(() => {
    setPro(false);
    settings.objective = 'zomboids'; settings.format = 'zomboids'; settings.squad = 'trio';
    settings.mode = 'teleport'; settings.seats = [false, true, true, true, true, true];
    newGame(); cullLobbyDummies(); startWave();
    rt.zBudget = 0;
    for (const u of units) if (u.horde) { u.alive = false; u.hp = 0; }
    rt.running = true; updateSim(Z_CLEAR_MS + 20); startWave();
    return { wave: rt.wave, objective: settings.objective, liveHorde: zLive(), locked: proLocked('objective', 'zomboids') };
  });
  assert(ordinary.wave === 2 && ordinary.objective === 'zomboids' && ordinary.liveHorde > 0 && !ordinary.locked,
    'Ordinary free Zomboids did not survive the Wave 1 to Wave 2 transition');
  assert(errors.length === 0, errors.join('\n'));

  console.log(JSON.stringify({
    pass: true,
    setup,
    training: { waveOne: training.waveOne, waveTwo: training.waveTwo, liveHorde: training.liveHorde },
    ordinary,
    errors,
    screenshots: ['/tmp/hsl-zomboids-free-setup.png', '/tmp/hsl-zomboids-free-wave2.png']
  }, null, 2));
  await browser.close();
})().catch(error => { console.error(error); process.exit(1); });
