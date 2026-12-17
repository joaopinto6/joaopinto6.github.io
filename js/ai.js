import { retrieve } from './retrieve.js';

// The Gemini key can't live on GitHub Pages, so a Netlify function holds it.
const API = location.hostname.endsWith('github.io') ? 'https://joaopinto6-portfolio.netlify.app' : '';
const $ = (id) => document.getElementById(id);
const facts = await (await fetch('data/facts.json')).json();

const element = (tag, className, text) => Object.assign(document.createElement(tag), { className, textContent: text });

// Sent as plain text, so the browser doesn't need a second request to ask for permission
async function call(path, data) {
  const response = await fetch(API + path, { method: 'POST', body: JSON.stringify(data), signal: AbortSignal.timeout(58_000) });
  const result = await response.json();
  if (!response.ok) throw Object.assign(new Error(result.error), { said: result.error });
  return result;
}

/* ---------- Chat ---------- */

const log = $('log'), input = $('question'), askButton = $('ask').querySelector('button'), seeds = $('seeds');
seeds.innerHTML = facts.map((fact, i) => {
  const r = 7.6 * Math.sqrt(i + 0.6), a = (i * 137.50776405 * Math.PI) / 180;
  return `<circle data-id="${fact.id}" cx="${(r * Math.cos(a)).toFixed(1)}" cy="${(r * Math.sin(a)).toFixed(1)}" r="3.4"><title>${fact.title}</title></circle>`;
}).join('');
const lightSeeds = (used) => { for (const seed of seeds.children) seed.classList.toggle('on', used.some((f) => f.id === seed.dataset.id)); };

const history = [];

function add(node) {
  log.append(node);
  log.scrollTop = log.scrollHeight;
  return node;
}

function showFacts(used, label) {
  const details = element('details', '', '');
  details.append(element('summary', '', label), ...used.map((fact) => {
    const line = element('p', '', ` ${fact.text}`);
    line.prepend(element('strong', '', `${fact.title}.`));
    return line;
  }));
  return details;
}

async function ask(question) {
  for (const hint of log.querySelectorAll('.try')) hint.remove();
  add(element('p', 'you', question));
  const answer = add(element('p', 'answer', 'Looking through the facts…'));
  askButton.disabled = true;
  const slow = setTimeout(() => { answer.textContent = 'Gemini is busy. Trying again…'; }, 6000);
  try {
    const result = await call('/api/ask', { question, history: history.slice(-4) }).finally(() => clearTimeout(slow));
    const used = facts.filter((f) => result.sources.includes(f.id));
    answer.textContent = result.answer;
    lightSeeds(used);
    if (used.length) add(showFacts(used, `Based on ${used.length} ${used.length === 1 ? 'fact' : 'facts'}`));
    history.push({ role: 'user', text: question }, { role: 'model', text: result.answer });
  } catch (error) {
    const near = retrieve(question, facts, { limit: 3 });
    const reason = error.said ?? 'The AI can’t be reached right now.';
    answer.textContent = near.length ? `${reason} These are the closest facts I have:` : `${reason} You can email me at joaomeypinto6@gmail.com.`;
    lightSeeds(near);
    if (near.length) add(showFacts(near, 'Closest facts')).open = true;
  } finally {
    askButton.disabled = false;
    log.scrollTop = log.scrollHeight;
  }
}

$('ask').addEventListener('submit', (event) => {
  event.preventDefault();
  const question = input.value.trim();
  if (!question || askButton.disabled) return;
  input.value = '';
  ask(question);
});
log.addEventListener('click', (event) => {
  const suggestion = event.target.closest('.try button');
  if (!suggestion) return;
  ask(suggestion.textContent);
  log.focus({ preventScroll: true }); // the button is gone, so keep the keyboard in the chat
});

/* ---------- Job comparison ---------- */

const VERDICTS = { yes: 'Yes', partly: 'Partly', no: 'Not shown' };

$('match-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  const button = event.target.querySelector('button'), result = $('match-result');
  if (button.disabled) return;
  button.disabled = true;
  result.replaceChildren(element('p', '', 'Comparing. This can take up to a minute.'));
  try {
    const { summary, rows } = await call('/api/match', { job: $('job').value });
    result.replaceChildren(element('p', '', summary));
    if (rows.length) {
      const table = element('table', '', '');
      table.innerHTML = '<thead><tr><th scope="col">They ask for</th><th scope="col">Do I have it?</th><th scope="col">Evidence</th></tr></thead>';
      const body = table.createTBody();
      for (const { need, verdict, evidence } of rows) {
        body.insertRow().append(element('td', '', need), element('td', `verdict ${verdict}`, VERDICTS[verdict]), element('td', '', evidence));
      }
      result.append(table, element('p', 'small', 'Written by an AI from the facts on this site. It can be wrong, so ask me about anything that matters.'));
    }
  } catch (error) {
    result.replaceChildren(element('p', '', `${error.said ?? 'The AI can’t be reached right now.'} Try again in a minute, or email the job to joaomeypinto6@gmail.com.`));
  } finally {
    button.disabled = false;
    result.scrollIntoView({ block: 'nearest' });
  }
});
