import { API } from './api.js';
import { SECONDS, points } from './game.js';

// The same model that drew the boxes: YOLOv8-Small. Its F1-score is from the 9 test photos of the thesis,
// and its time is for a photo this size, with OpenVINO on my laptop.
const MODEL = { name: 'João’s model', points: points(0.989, SECONDS - 0.84), seconds: 0.84, model: true };

const $ = (id) => document.getElementById(id);
const board = $('board'), form = $('save'), input = $('player'), button = form.querySelector('button'), told = $('save-text'), toggle = $('board-toggle'), photo = $('photo-area');
const element = (tag, className, text = '') => Object.assign(document.createElement(tag), { className, textContent: text });
let round = null, last = null;

// The first time you save, your browser makes up a secret. Only that secret can change your row.
const player = () => JSON.parse(localStorage.getItem('player')) ?? null;

async function call(data) {
  const response = await fetch(`${API}/api/scores`, { method: 'POST', body: JSON.stringify(data), signal: AbortSignal.timeout(15_000) });
  const result = await response.json();
  if (!response.ok) throw Object.assign(new Error(result.error), { said: result.error });
  return result;
}

function draw({ top, you, total }) {
  last = { top, you, total };
  const rows = [...top, MODEL].sort((a, b) => b.points - a.points);
  if (you && you.place > top.length) rows.push(you);
  const table = element('table', '');
  table.innerHTML = '<thead><tr><th scope="col">Place</th><th scope="col">Name</th><th scope="col">Points</th><th scope="col">Found</th><th scope="col">Missed</th><th scope="col">Wrong</th><th scope="col">Time</th></tr></thead>';
  const body = table.createTBody();
  for (const row of rows) {
    const line = body.insertRow();
    line.className = row.model ? 'model' : row.you ? 'you' : '';
    if (row.model) {
      const accuracy = element('td', '', '98.9% accurate');
      accuracy.colSpan = 3;
      line.append(element('td', '', '★'), element('td', '', row.name), element('td', '', row.points), accuracy);
    } else {
      line.append(...[row.place, row.name, row.points, row.found, row.missed, row.wrong].map((value) => element('td', '', value)));
    }
    line.append(element('td', '', `${row.seconds} s`));
  }
  const note = total ? `${total} ${total === 1 ? 'player' : 'players'} so far. Everyone’s best round counts.` : 'Nobody has saved a score yet. Be the first.';
  const scroll = element('div', 'board-scroll');
  scroll.append(table);
  board.replaceChildren(scroll, element('p', 'small', `${note} Points are your accuracy (F1-score) × (1000 + 20 for each second left). The model’s accuracy is from my thesis, and its time is from my laptop.`));
}

function showBoard(show) {
  board.hidden = !show;
  photo.hidden = show;
  toggle.textContent = show ? 'Show the photo' : 'Leaderboard';
}

async function refresh() {
  if (!last) board.replaceChildren(element('p', '', 'Loading the leaderboard…'));
  try {
    draw(await call({ secret: player()?.secret ?? 'nobody-nobody-nobody' }));
  } catch {
    if (!last) board.replaceChildren(element('p', '', 'The leaderboard can’t be reached right now. Try again in a minute.'));
  }
}

async function save(name) {
  const saved = player();
  const me = { secret: saved?.secret ?? crypto.randomUUID(), name };
  button.disabled = true;
  told.textContent = 'Saving…';
  try {
    const sent = round;
    const result = await call({ ...me, ...(sent && { round: sent }) });
    localStorage.setItem('player', JSON.stringify(me));
    if (round === sent) round = null;
    draw(result);
    showBoard(true);
    told.textContent = result.record ? `Saved. You’re number ${result.you.place} of ${result.total}.`
      : sent ? `Not a record. Your best is still ${result.you.points} points.` : 'Your name is updated.';
    button.textContent = 'Change name';
  } catch (error) {
    told.textContent = error.said ?? 'Your score couldn’t be saved. Try again in a minute.';
  }
  button.disabled = false;
}

form.addEventListener('submit', (event) => { event.preventDefault(); if (!button.disabled) save(input.value); });
toggle.addEventListener('click', () => { showBoard(board.hidden); if (!board.hidden) refresh(); });

// The game says when a round starts, ends or is put away
$('game').addEventListener('round', ({ detail }) => {
  const { state, result } = detail;
  toggle.hidden = state === 'playing';
  if (state !== 'done') {
    round = null;
    form.hidden = true;
    told.textContent = '';
    showBoard(false);
    return;
  }
  if (!result) return;
  const saved = player();
  form.hidden = false;
  if (!result.points) {
    form.hidden = !saved;
    button.textContent = 'Change name';
    return;
  }
  round = result.round;
  input.value = saved?.name ?? input.value;
  button.textContent = saved ? 'Change name' : 'Save my score';
  // Once you're on the board, your better rounds are saved by themselves. The photo stays, so you can see what you missed.
  if (saved) save(saved.name).then(() => showBoard(false));
});
