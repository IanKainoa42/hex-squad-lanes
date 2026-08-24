const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const root = path.resolve(__dirname, '..', '..', '..');

test('turn regression retains every mapped behavioral category', () => {
  const source = fs.readFileSync(path.join(root, 'tools', 'test-turn-simultaneous.js'), 'utf8');
  const assertions = {
    'round-ap': 'results.roundAp.afterRoundTwo',
    'action-transition': 'results.actionTransition.firstAction.callbacks',
    'free-aim': 'results.freeAim.after.focusSource',
    timeout: 'results.timeout.explicitPassSeat',
    'host-authority': 'results.hostAuthority.spoofAfter',
    'guest-authority': 'results.guestAuthority.messages.map',
    'protocol-validation': 'results.protocolValidation.malformed.after',
    'retired-surface': 'results.retiredSurface.setSightButtons'
  };
  for (const [category, outcome] of Object.entries(assertions)) {
    assert.match(source, new RegExp(`category: ${category}`), `missing ${category} coverage`);
    assert.ok(source.includes(outcome), `${category} must assert a real current-state outcome`);
  }
});

test('shape-sheet regression enters through the shipped Experiments UI', () => {
  const source = fs.readFileSync(path.join(root, 'tools', 'test-shape-sheet-ports.js'), 'utf8');
  assert.match(source, /page\.locator\('#mExp'\)/, 'missing generated Experiments button interaction');
  assert.match(source, /#expOverlay/, 'missing overlay assertion');
  assert.doesNotMatch(source, /EXP\.shapeSheet = true/, 'test must not bypass the UI wiring');
});
