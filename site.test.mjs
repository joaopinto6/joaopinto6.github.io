import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';
import { readFileSync } from 'node:fs';
import { PROJECTS, SKILLS } from './js/projects.js';
import { retrieve } from './js/retrieve.js';
import { score } from './js/game.js';
import { count } from './netlify/lib/count.mjs';

const facts = JSON.parse(readFileSync('data/facts.json', 'utf8'));
let key = 'test';
globalThis.Netlify = { env: { get: () => key } };
const { default: ai } = await import('./netlify/functions/ai.mjs');

let sent;
const gemini = (data, status = 200) => {
  globalThis.fetch = async (url, options) => {
    if (url.includes('embed')) return new Response('{}', { status: 500 }); // the search must survive without it
    sent = JSON.parse(options.body);
    return new Response(JSON.stringify({ candidates: [{ content: { parts: [{ text: JSON.stringify(data) }] } }] }), { status });
  };
};
const post = async (path, body, headers = {}) => {
  const response = await ai(new Request(`https://x.netlify.app${path}`, { method: 'POST', body: JSON.stringify(body), headers }));
  return { status: response.status, ...await response.json() };
};
beforeEach(() => { key = 'test'; sent = null; gemini({ answer: 'ok', sources: [] }); });

test('every scale of the cone is a different project and skill', () => {
  const pairs = new Set(Array.from({ length: 104 }, (_, n) => `${n % PROJECTS.length}/${n % SKILLS.length}`));
  assert.equal(PROJECTS.length * SKILLS.length, 104);
  assert.equal(pairs.size, 104);
});

test('projects only use skills that are on the cone', () => {
  for (const p of PROJECTS) for (const s of p.skills) assert.ok(SKILLS.includes(s), `${p.id}: ${s}`);
});

test('the page says 34 facts, and there are 34', () => {
  assert.equal(new Set(facts.map((f) => f.id)).size, 34);
});

for (const [question, id] of [
  ['What was the university you went to?', 'masters'],
  ['What was your average in the master’s?', 'masters'],
  ['Qual foi a tua média de mestrado?', 'masters'],
  ['and the bachelors grade', 'bachelors'],
  ['What stack did you use for the pine-count-web repo?', 'florpinea'],
  ['Que experiência profissional tens?', 'ey'],
  ['Que experiência tens com IA?', 'ey'],
  ['Where did you work?', 'ey'],
  ['Falas inglês?', 'languages'],
  ['How accurate was the thesis model?', 'thesis-results'],
  ['Do you know Go?', 'bubble-todo'],
  ['how can I contact you', 'contact'],
  ['qual é o teu telemóvel?', 'contact'],
]) {
  test(`search by words: ${question}`, () => {
    const found = retrieve(question, facts).map((f) => f.id);
    assert.ok(found.includes(id), found.join(', '));
  });
}

test('vectors can find what words cannot', () => {
  const vectors = Object.fromEntries(facts.map((f) => [f.id, f.id === 'water-polo' ? [1, 0] : [0, 1]]));
  assert.equal(retrieve('zzz', facts).length, 0);
  assert.equal(retrieve('zzz', facts, { vector: [1, 0], vectors })[0].id, 'water-polo');
});

test('the game pairs each click with one cone', () => {
  const cones = [[0, 0, 20, 20], [100, 100, 120, 120]];
  const { found, wrong, f1 } = score([[10, 10], [12, 12], [500, 500]], cones);
  assert.equal(found.size, 1);
  assert.equal(wrong, 2);
  assert.equal(f1.toFixed(2), '0.40');
  assert.equal(score([], cones).f1, 0);
});

test('the chat sends the facts and drops sources it did not send', async () => {
  gemini({ answer: '16 out of 20.', sources: ['masters', 'made-up'] });
  const result = await post('/api/ask', { question: 'What was your average in the master’s?' });
  assert.equal(result.answer, '16 out of 20.');
  assert.deepEqual(result.sources, ['masters']);
  assert.match(sent.contents.at(-1).parts[0].text, /16 out of 20/);
});

test('a follow-up is searched together with the question before it', async () => {
  await post('/api/ask', { question: 'and the bachelor’s?', history: [{ role: 'user', text: 'What was your average in the master’s?' }, { role: 'model', text: '16' }] });
  assert.match(sent.contents.at(-1).parts[0].text, /\[bachelors\]/);
  assert.equal(sent.contents.length, 3);
});

test('visitors arriving together all get their own number', async () => {
  let saved = null, version = 0;
  const pause = () => new Promise(setImmediate);
  const store = {
    getWithMetadata: async () => { const now = saved; await pause(); return now; },
    set: async (key, data, { onlyIfMatch, onlyIfNew }) => {
      await pause();
      if (onlyIfNew ? saved : saved?.etag !== onlyIfMatch) return { modified: false };
      saved = { data, etag: String(version += 1) };
      return { modified: true };
    },
  };
  const numbers = await Promise.all([1, 2, 3, 4].map(() => count(store)));
  assert.deepEqual(numbers.sort(), [1, 2, 3, 4]);
});

test('bad requests never reach Gemini', async () => {
  assert.equal((await post('/api/ask', {})).status, 400);
  assert.equal((await post('/api/ask', { question: 'a'.repeat(501) })).status, 400);
  assert.equal((await post('/api/match', { job: { a: 1 } })).status, 400);
  assert.equal((await post('/api/ask', { question: 'hi' }, { origin: 'https://evil.example' })).status, 403);
  key = '';
  assert.equal((await post('/api/ask', { question: 'hi' })).status, 503);
  assert.equal(sent, null);
});

test('an overloaded Gemini gets another try', async () => {
  gemini({ answer: 'ok', sources: [] });
  const works = globalThis.fetch;
  let tries = 0;
  globalThis.fetch = (url, options) => (url.includes('embed') || ++tries > 1 ? works(url, options) : new Response('busy', { status: 503 }));
  assert.equal((await post('/api/ask', { question: 'hi' })).answer, 'ok');
  assert.equal(tries, 2);
});

test('the free limit is explained', async () => {
  gemini({}, 429);
  const result = await post('/api/match', { job: 'Engineer' });
  assert.equal(result.status, 429);
  assert.match(result.error, /free limit/);
});
