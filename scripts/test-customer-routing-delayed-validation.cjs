// Offline regression test: node scripts/test-customer-routing-delayed-validation.cjs
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const source = fs.readFileSync(path.join(__dirname, '../assets/customer-routing.js'), 'utf8');
const wire = source.split('\n').find(line => line.startsWith('function wireForm(form)'));
assert.ok(wire, 'Expected production wireForm function');
class TestEvent { constructor(type) { this.type = type; } }
const factory = new Function('findField', 'load', 'ensureRequestAttribution', 'qualify', 'setTimeout', 'Event', wire + '; return wireForm;');
async function test(mode, validationMethod) {
  let listener, valid = true, attempts = 0, reports = 0, release, prevented = 0;
  const pending = new Promise(resolve => { release = resolve; });
  const form = {
    dataset: {},
    addEventListener(name, fn) { assert.equal(name, 'submit'); listener = fn; },
    dispatchEvent(event) { assert.equal(event.type, 'routingcancel'); },
    submit() { attempts++; }
  };
  if (mode === 'native') form.requestSubmit = () => { attempts++; };
  form[validationMethod] = () => { reports++; return valid; };
  factory(() => null, () => pending, () => {}, () => {}, (callback, delay) => { if (delay === 0) setTimeout(callback, 0); }, TestEvent)(form);
  const event = { preventDefault() { prevented++; } };
  const first = listener(event);
  await listener(event); // Duplicate while routing is pending must not schedule a second submit.
  valid = false; // Required value cleared while routing is loading.
  release();
  await first;
  assert.equal(attempts, 0, 'Invalid request must not submit');
  assert.notEqual(form.dataset.customerRoutingQualified, '1', 'Invalid request must remain retryable');
  assert.equal(reports, 1);
  valid = true;
  await listener(event);
  assert.equal(attempts, 1, 'Valid retry must submit once');
  assert.notEqual(form.dataset.customerRoutingQualified, '1', 'Qualified flag must be cleared after native submission');
  assert.equal(reports, 2);
  assert.equal(prevented, 3);
}

async function testConsumer(file) {
  const html = fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
  // Read the known repository fixture's JS block using its source delimiters.
  // This is not an HTML parser or a sanitizer.
  const startMarker = "document.addEventListener('DOMContentLoaded', function () {";
  const latchMarker = 'let routingPending = false;';
  const latch = html.indexOf(latchMarker);
  assert.ok(latch >= 0, 'Expected consumer latch: ' + file);
  const start = html.lastIndexOf(startMarker, latch);
  const endMarker = '\n});\n';
  const end = html.indexOf(endMarker, latch);
  assert.ok(start >= 0 && end > latch, 'Expected fixture JS boundaries: ' + file);
  const code = html.slice(start, end + endMarker.length);
  assert.ok(code, 'Expected production consumer script: ' + file);
  let valid = true, attempts = 0, release, docCapture, router, bubble, nested;
  const pending = new Promise(resolve => { release = resolve; });
  const status = { textContent: '' };
  const events = {};
  const form = {
    dataset: {},
    addEventListener(name, fn, capture) {
      if (name === 'submit') {
        if (capture) router = fn; else bubble = fn;
      } else events[name] = fn;
    },
    dispatchEvent(event) { if (events[event.type]) events[event.type](event); },
    reportValidity() { return valid; },
    requestSubmit() { nested = fire(); }
  };
  const doc = {
    querySelector() { return form; },
    getElementById() { return status; },
    addEventListener(name, fn) {
      if (name === 'DOMContentLoaded') fn();
      else if (name === 'submit') docCapture = fn;
    }
  };
  new Function('document', 'window', code)(doc, {});
  factory(() => null, () => pending, () => {}, () => {}, (callback, delay) => { if (delay === 0) setTimeout(callback, 0); }, TestEvent)(form);
  async function fire() {
    const event = {
      target: form, defaultPrevented: false, stopped: false,
      preventDefault() { this.defaultPrevented = true; },
      stopImmediatePropagation() { this.stopped = true; }
    };
    docCapture(event);
    if (event.stopped) return;
    const result = router(event);
    await bubble(event);
    if (!event.defaultPrevented) attempts++;
    await result;
  }
  const first = fire();
  await fire(); // Duplicate submit while routing is pending.
  assert.match(status.textContent, /preparing your request/);
  assert.equal(attempts, 0);
  valid = false;
  release();
  await first;
  assert.equal(attempts, 0);
  assert.equal(status.textContent, '', 'Stale pending notice cleared');
  assert.notEqual(form.dataset.customerRoutingQualified, '1');
  valid = true;
  await fire();
  await nested;
  assert.equal(attempts, 1, 'Corrected request proceeds exactly once: ' + file);
}

let completed = false;
process.on('beforeExit', () => { if (!completed) { console.error('Delayed-validation suite did not complete'); process.exitCode = 1; } });
(async () => {
  await test('native', 'reportValidity');
  await test('fallback', 'reportValidity');
  await test('fallback', 'checkValidity');
  await testConsumer('chicago-il-appliance-pickup/index.html');
  await testConsumer('illinois-appliance-pickup/index.html');
  completed = true;
  console.log('5 delayed-validation regression scenarios passed (including Chicago and Illinois consumer retry; no network or real submissions)');
})().catch(error => { console.error(error); process.exitCode = 1; });
