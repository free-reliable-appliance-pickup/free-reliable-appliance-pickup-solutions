// Offline regression test: node scripts/test-customer-routing-delayed-validation.cjs
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const source = fs.readFileSync(path.join(__dirname, '../assets/customer-routing.js'), 'utf8');
const wire = source.split('\n').find(line => line.startsWith('function wireForm(form)'));
assert.ok(wire, 'Expected production wireForm function');
const factory = new Function('findField', 'load', 'ensureRequestAttribution', 'qualify', 'setTimeout', wire + '; return wireForm;');
async function test(mode, validationMethod) {
  let listener, valid = true, attempts = 0, reports = 0, release, prevented = 0;
  const pending = new Promise(resolve => { release = resolve; });
  const form = {
    dataset: {},
    addEventListener(name, fn) { assert.equal(name, 'submit'); listener = fn; },
    submit() { attempts++; }
  };
  if (mode === 'native') form.requestSubmit = () => { attempts++; };
  form[validationMethod] = () => { reports++; return valid; };
  factory(() => null, () => pending, () => {}, () => {}, () => {})(form);
  const event = { preventDefault() { prevented++; } };
  const first = listener(event);
  valid = false; // Required value cleared while routing is loading.
  release();
  await first;
  assert.equal(attempts, 0, 'Invalid request must not submit');
  assert.notEqual(form.dataset.customerRoutingQualified, '1', 'Invalid request must remain retryable');
  assert.equal(reports, 1);
  valid = true;
  await listener(event);
  assert.equal(attempts, 1, 'Valid retry must submit once');
  assert.equal(form.dataset.customerRoutingQualified, '1');
  assert.equal(reports, 2);
  assert.equal(prevented, 2);
}
(async () => {
  await test('native', 'reportValidity');
  await test('fallback', 'reportValidity');
  await test('fallback', 'checkValidity');
  console.log('3 delayed-validation regression scenarios passed (no network or real submissions)');
})().catch(error => { console.error(error); process.exitCode = 1; });
