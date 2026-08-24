const assert = require('node:assert/strict');
const test = require('node:test');

const { assertNoPageErrors, withGamePage } = require('../../../tools/lib/browser-harness');

test('assertNoPageErrors reports every captured browser error', () => {
  assert.throws(
    () => assertNoPageErrors(['console: first failure', 'page: second failure']),
    error => /console: first failure/.test(error.message) && /page: second failure/.test(error.message)
  );
});

test('withGamePage captures a console-error mutation', async () => {
  await withGamePage({ viewport: { width: 800, height: 600 } }, async ({ page, errors }) => {
    await page.evaluate(() => console.error('harness mutation sentinel'));
    assert.throws(() => assertNoPageErrors(errors), /harness mutation sentinel/);
  });
});
