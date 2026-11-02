import test from 'node:test';
import assert from 'node:assert/strict';
import { advanceTyping, heroPhrases, initialTypingState, typingDelay, startTypewriter } from '../src/lib/typewriter.ts';
import { sendContact, validatePayload } from '../src/lib/contactApi.ts';

const valid = { name: 'Test User', email: 'test@example.com', projectType: 'Web app', message: 'A project inquiry for testing.' };

test('Strict Mode setup-cleanup-setup leaves one loop and unmount cancels all work', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const rendered = [];
  const firstCleanup = startTypewriter(text => rendered.push(text), false);
  firstCleanup();
  const cleanup = startTypewriter(text => rendered.push(text), false);
  t.mock.timers.tick(400);
  assert.deepEqual(rendered, ['', '', 'A']);
  t.mock.timers.tick(45);
  assert.equal(rendered.at(-1), 'AI');
  cleanup();
  const count = rendered.length;
  t.mock.timers.tick(60000);
  assert.equal(rendered.length, count);
});

test('reduced motion shows complete text with no continuing timer', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const rendered = [];
  const cleanup = startTypewriter(text => rendered.push(text), true);
  t.mock.timers.tick(60000);
  assert.deepEqual(rendered, [heroPhrases[0]]);
  cleanup();
});

test('typewriter completes six cycles without skipping characters or crossing phrase boundaries', () => {
  let state = initialTypingState;
  const completed = [];
  for (let step = 0; completed.length < heroPhrases.length * 6; step++) {
    assert.ok(step < 10000);
    const previous = state;
    state = advanceTyping(state, heroPhrases);
    assert.ok(state.length >= 0 && state.length <= heroPhrases[state.phrase].length);
    assert.ok(typingDelay(state.phase) > 0);
    if (previous.phase === 'typing') assert.equal(state.length, previous.length + 1);
    if (previous.phase === 'deleting') assert.equal(state.length, previous.length - 1);
    if (state.phase === 'holding' && previous.phase === 'typing') completed.push(heroPhrases[state.phrase].slice(0, state.length));
    if (previous.phrase !== state.phrase) {
      assert.equal(previous.phase, 'waiting');
      assert.equal(state.length, 0);
    }
  }
  assert.deepEqual(completed, Array.from({ length: 6 }, () => [...heroPhrases]).flat());
  assert.deepEqual(initialTypingState, { phrase: 0, length: 0, phase: 'typing' });
});

test('typing pauses give readers time to read completed phrases', () => {
  assert.ok(typingDelay('holding') >= 2000);
  assert.ok(typingDelay('waiting') >= 300);
  assert.ok(typingDelay('deleting') < typingDelay('typing'));
});

test('contact validation rejects missing, whitespace-only, malformed, short, and oversized input', () => {
  assert.deepEqual(validatePayload(valid), []);
  assert.equal(validatePayload({ name: ' ', email: 'bad@', projectType: ' ', message: 'short' }).length, 4);
  assert.ok(validatePayload({ ...valid, message: 'x'.repeat(5001) }).length);
});

test('invalid contact submissions do not send a request', async (t) => {
  const fetch = t.mock.method(globalThis, 'fetch', async () => { throw new Error('must not send'); });
  assert.equal((await sendContact({ ...valid, name: '' })).success, false);
  assert.equal(fetch.mock.callCount(), 0);
});

test('successful submission preserves the Netlify contract and trims field values', async (t) => {
  const fetch = t.mock.method(globalThis, 'fetch', async () => new Response('', { status: 200 }));
  const response = await sendContact({ ...valid, name: ' Test User ', email: ' test@example.com ' });
  assert.equal(response.success, true);
  const [url, options] = fetch.mock.calls[0].arguments;
  assert.equal(url, '/');
  assert.equal(options.method, 'POST');
  assert.equal(options.headers['Content-Type'], 'application/x-www-form-urlencoded');
  const body = new URLSearchParams(options.body);
  assert.equal(body.get('form-name'), 'contact');
  assert.equal(body.get('name'), valid.name);
  assert.equal(body.get('email'), valid.email);
  assert.equal(body.get('message'), valid.message);
});

test('server rejection offers direct contact and never reports success', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => new Response('', { status: 503 }));
  const response = await sendContact(valid);
  assert.equal(response.success, false);
  assert.match(response.errors.join(' '), /email or Telegram/);
});

test('network failure leaves a useful retry message', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => { throw new TypeError('offline'); });
  const response = await sendContact(valid);
  assert.equal(response.success, false);
  assert.match(response.errors.join(' '), /connection failed or timed out/i);
});

test('pending requests can be aborted when the contact component unmounts', async (t) => {
  t.mock.method(globalThis, 'fetch', (_url, { signal }) => new Promise((_resolve, reject) => {
    signal.addEventListener('abort', () => reject(signal.reason), { once: true });
  }));
  const controller = new AbortController();
  const pending = sendContact(valid, controller.signal);
  controller.abort();
  assert.equal((await pending).success, false);
});
