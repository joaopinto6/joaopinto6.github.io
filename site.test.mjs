import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';
import { readFileSync } from 'node:fs';
import { PROJECTS, SKILLS } from './js/projects.js';
import { retrieve } from './js/retrieve.js';
import { pages } from './scripts/pages.mjs';
import { PHOTOS, points, score } from './js/game.js';
import { count } from './netlify/lib/count.mjs';
import { cleanName, judge, scores } from './netlify/lib/scores.mjs';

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
  ['Que projeto fizeste sobre incêndios?', 'rescaldo'],
  ['Do you have experience with cameras or edge AI?', 'atalaia'],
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

function memory() {
  const saved = new Map();
  return {
    saved,
    list: async () => ({ blobs: [...saved.keys()].map((key) => ({ key })) }),
    get: async (key) => JSON.parse(saved.get(key)),
    setJSON: async (key, value) => { saved.set(key, JSON.stringify(value)); },
    delete: async (key) => { saved.delete(key); },
  };
}
const middle = ([l, t, r, b]) => [(l + r) / 2, (t + b) / 2];
const roundWith = (found, seconds = 10) => ({ photo: 0, clicks: PHOTOS[0].cones.slice(0, found).map(middle), seconds });
const ana = 'a'.repeat(36), rui = 'b'.repeat(36);

test('points reward accuracy before speed', () => {
  assert.equal(points(1, 3), 1060);
  assert.ok(points(0.15, 12) < points(0.82, 0));
});

test('rounds that could not happen are refused', () => {
  assert.equal(judge(roundWith(13)).points, 1060);
  for (const bad of [null, { ...roundWith(3), photo: 99 }, { ...roundWith(3), seconds: -5 }, { ...roundWith(13), seconds: 0.2 }, { ...roundWith(3), clicks: [['1', 2]] }]) assert.equal(judge(bad), null);
});

test('names are tidied, and rude or taken ones refused', () => {
  assert.equal(cleanName('  João   P. '), 'João P.');
  for (const bad of ['', '...', 'a/b', '<b>', 'x'.repeat(14), 'FUCK', 'f.u.c.k', 'M3rda', "João's model", 5]) assert.equal(cleanName(bad), null, String(bad));
  for (const good of ['Conan', 'Scunthorpe', 'Pilar', 'Dickens', 'Cassandra', '日本']) assert.equal(cleanName(good), good);
});

test('only your own browser can change your row, and only a better round counts', async () => {
  const store = memory();
  assert.equal((await scores({ secret: ana, name: 'Ana', round: roundWith(8) }, store)).record, true);
  assert.equal((await scores({ secret: rui, name: 'ana', round: roundWith(9) }, store)).status, 409);
  const second = await scores({ secret: rui, name: 'Rui', round: roundWith(10) }, store);
  assert.deepEqual(second.top.map((row) => [row.place, row.name, row.you]), [[1, 'Rui', true], [2, 'Ana', false]]);

  const worse = await scores({ secret: ana, name: 'Ana', round: roundWith(3) }, store);
  assert.deepEqual([worse.record, worse.you.found], [false, 8]);
  const record = await scores({ secret: ana, name: 'Ana', round: roundWith(13) }, store);
  assert.deepEqual([record.record, record.you.place, record.you.points], [true, 1, 1060]);

  const renamed = await scores({ secret: ana, name: 'Ana Maria' }, store);
  assert.deepEqual([renamed.you.name, renamed.you.points, renamed.total], ['Ana Maria', 1060, 2]);
  assert.equal(store.saved.size, 2);
  assert.ok(!JSON.stringify([renamed, ...store.saved]).includes(ana));
});

test('looking at the board saves nothing', async () => {
  const store = memory();
  assert.deepEqual(await scores({ secret: ana }, store), { top: [], you: null, total: 0, record: false });
  assert.equal((await scores({}, store)).status, 400);
  assert.equal(store.saved.size, 0);
});

test('the pages for search engines match the projects (npm run pages)', async () => {
  for (const [path, content] of Object.entries(await pages())) assert.equal(readFileSync(path, 'utf8').replace(/\r\n/g, '\n'), content, path);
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
