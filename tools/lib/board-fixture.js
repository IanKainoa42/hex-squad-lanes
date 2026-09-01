/* Deterministic board fixtures for the browser regressions (2026-09-01).

   THE PROBLEM THIS EXISTS FOR. There is no seeded RNG in the game, so newGame()
   rolls a fresh map on every trial and a test that needs "an open floor" or "a
   clean lane" is really running a lottery. Two smoke-tier tests were failing on
   roughly 1 run in 8 -- not regressions, just bad luck -- and a gate that goes
   red for unrelated reasons is a gate everybody learns to ignore.

   THE TRAP. settings.walls='none' does NOT clear walls. The generator only
   reads it to pick a DENSITY (.08 sparse / .24 dense / .16 everything else), so
   'none' lands on medium and still leaves ~55 walls, bunkers, corridors and
   three unconditional hard walls two hexes off centre. Measured: on 5% of rolls
   all six neighbours of hexAt(0,0) are walls.

   Clearing must also be field-by-field. `c.wall=false; c.hard=false` leaves the
   rim shards (wsh), the core (wcore) and the break mask (wbrk) behind, and
   leaves _wallGen stale so every LOS/reach memo keyed on it keeps serving the
   old map. clearWall() in index.html is the canonical field set; this mirrors it
   and then VERIFIES the board really is empty, so a future field gained by a
   cell fails loudly here instead of silently reintroducing the lottery. */

const CLEAR_BOARD_SRC = `(() => {
  window.__hslClearBoard = function () {
    for (let h = 0; h < cells.length; h++) {
      const c = cells[h];
      if (!c) continue;
      /* every field clearWall() touches, in its order */
      c.wall = false; c.wtype = 0; c.dmg = 0; c.hard = false;
      c.wsh = null; c.wcore = 0; c.wbrk = 0;
      if ('wchip' in c) c.wchip = 0;
    }
    _bgDirty = true; _wallGen++; _wallArtGen++;   /* memos keyed on the generation must see a new map */
    if (typeof occTouch === 'function') occTouch();
    const left = [];
    for (let h = 0; h < cells.length; h++) {
      const c = cells[h];
      if (c && (c.wall || c.hard || c.wsh || c.wcore || c.wbrk)) left.push(h);
    }
    if (left.length) throw new Error('__hslClearBoard left ' + left.length + ' walled cells: a cell field was added that this helper does not clear');
    return true;
  };
})()`;

/* Install on a page BEFORE it navigates, so the helper survives reloads too. */
function installBoardFixture(page) {
  return page.addInitScript(CLEAR_BOARD_SRC);
}

module.exports = { CLEAR_BOARD_SRC, installBoardFixture };
