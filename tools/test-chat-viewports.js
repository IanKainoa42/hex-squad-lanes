#!/usr/bin/env node
/* Ian, 2026-08-29: "chat tabs need to be tested and never fail window sizes."

   The four-tab quick-chat panel shipped 2026-08-28 and added a FIXED row above
   a four-row block of phrase pills, inside a panel that is height-clamped. The
   clamp was tuned by hand against one landscape phone; this asserts the thing
   the clamp is actually for, at every window size the app ships to, rather than
   the arithmetic that was supposed to produce it.

   REACHABLE is the property, not "fits". A control that overflows the panel is
   the failure -- it renders outside the panel's own background, over the live
   board, and the player has no way to know a row of phrases is down there. So:
   scroll each control into view, then require it to be inside the window, inside
   the panel box, hit-testable at its own centre, and big enough to press. */
const assert = require('node:assert/strict');
const { assertNoPageErrors, withGamePage } = require('./lib/browser-harness');

/* the real ends of the range, not a tidy sample: 320x568 is the narrowest
   portrait phone and 568x320 the shortest landscape one, which is where the
   phrase rows actually fell out of the panel before the fix. */
const VIEWPORTS = [
  { name: 'iphone-se-portrait', width: 320, height: 568 },
  { name: 'iphone-mini-portrait', width: 375, height: 812 },
  { name: 'iphone-pro-portrait', width: 430, height: 932 },
  { name: 'iphone-landscape', width: 844, height: 390 },
  { name: 'iphone-se-landscape', width: 568, height: 320 },
  { name: 'ipad-portrait', width: 834, height: 1194 },
  { name: 'ipad-landscape', width: 1194, height: 834 },
  { name: 'desktop', width: 1280, height: 720 }
];

const audit = () => {
  TUNE.musicVol = 0; TUNE.sfxVol = 0; TUNE.voiceVol = 0;   /* standing rule: silence before any scripted run */
  settings.format = '1v1'; settings.squad = 'trio'; settings.objective = 'tdm';
  settings.seats = [false, true, true, true, true, true];
  mp.active = true; mp.isHost = true; mp.myTeam = 0; mp.code = 'ABCD';   // the panel only opens in a room
  newGame(); cullLobbyDummies(); setScreen('battle');
  openChatPanel();
  for (let i = 0; i < 12; i++) chatAppend('<b>Amber:</b> filler line ' + i, false);   // a full log is the squeeze: .chat-log is the flex child that gives first
  const panel = document.getElementById('mpChatPanel');
  const bad = [];
  let n = 0;
  for (let t = 0; t < QUICK_CHAT_TABS.length; t++) {
    _qcTab = t; renderQuickChat();
    for (const b of [...panel.querySelectorAll('.chat-tabs button, .chat-lines button')]) {
      n++;
      b.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      const r = b.getBoundingClientRect(), pr = panel.getBoundingClientRect();
      const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      const why = [];
      if (b.scrollWidth > b.clientWidth + 2) why.push('label-clipped');   // +2 absorbs sub-pixel layout rounding on the shortest labels
      if (r.bottom > innerHeight + 1 || r.top < -1 || r.right > innerWidth + 1 || r.left < -1) why.push('offscreen');
      if (r.bottom > pr.bottom + 1 || r.top < pr.top - 1) why.push('outside-panel');
      if (hit !== b && !b.contains(hit)) why.push('covered');
      if (r.height < 20 || r.width < 20) why.push('too-small');
      if (why.length) bad.push({ tab: QUICK_CHAT_TABS[t].lbl, text: b.textContent, why });
    }
  }
  _qcTab = 0; renderQuickChat();
  const q = panel.querySelector('.chat-quick');
  const pr = panel.getBoundingClientRect();
  /* one pass per tab renders the whole tab strip plus THAT tab's own lines, so the
     expected total is tabs*tabs + every line in the table -- derived, never a literal,
     and never assuming the tabs carry equal numbers of phrases. */
  return { bad, n, want: QUICK_CHAT_TABS.length * QUICK_CHAT_TABS.length + QUICK_CHAT_TABS.reduce((m, t) => m + t.lines.length, 0), panelOffscreen: pr.bottom > innerHeight + 1 || pr.right > innerWidth + 1, quickH: Math.round(q.clientHeight), panel: { w: Math.round(pr.width), h: Math.round(pr.height) } };
};

(async () => {
  const report = {};
  for (const vp of VIEWPORTS) {
    await withGamePage({ viewport: { width: vp.width, height: vp.height } }, async ({ page, errors }) => {
      const out = await page.evaluate(`(${audit.toString()})()`);
      assertNoPageErrors(errors);
      report[vp.name] = out;
      assert.equal(out.n, out.want,
        `${vp.name}: expected every tab and every phrase to be measured, got ${out.n} of ${out.want}`);   /* the count is derived in-page from QUICK_CHAT_TABS itself, so adding a fifth tab or a ninth phrase widens this test instead of silently leaving the new ones unmeasured */
      assert.equal(out.panelOffscreen, false, `${vp.name}: the chat panel itself runs off the window`);
      /* REACHABLE IS NOT ENOUGH. Squeezed to a sliver the phrase block is technically
         scrollable and practically useless -- measured at 568x320 it held 34px, the tab
         strip and an edge of one pill row, while the chat log kept its whole floor. The
         phrases are what the panel is FOR, so they get a floor of their own. */
      assert.ok(out.quickH >= 90, `${vp.name}: the phrase block is squeezed to ${out.quickH}px — under a tab strip plus two rows it stops reading as a vocabulary`);
      assert.equal(out.bad.length, 0,
        `${vp.name} (${vp.width}x${vp.height}): ${out.bad.length}/${out.n} chat controls unreachable — ${JSON.stringify(out.bad.slice(0, 6))}`);
    });
  }
  console.log(JSON.stringify(report, null, 2));
  console.log(`PASS chat tabs — every tab and phrase reachable at ${VIEWPORTS.length} window sizes, 320x568 through 1280x720`);
})();
