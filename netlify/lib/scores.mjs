import { createHash } from 'node:crypto';
import { PHOTOS, SECONDS, points, score } from '../../js/game.js';

const TOP = 8;
const MODEL = 'joao s model';

const plain = (text) => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const sameName = (a, b) => plain(a) === plain(b);

// Rude words, in Portuguese and English. The first list is refused anywhere in a name, the second only as a whole word.
const RUDE = /caralh|foda|fodid|puta|merda|paneleir|cabrao|fuck|shit|bitch|nigg|fagg|hitler|whore/;
const RUDE_WORDS = /\b(cona|pila|picha|crl|fdp|cunt|dick|cock|penis|nazi|rape)\b/;
const LOOKALIKES = { 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't' };

// Returns the name ready to save, or null if it can't be used
export function cleanName(name) {
  if (typeof name !== 'string') return null;
  const tidy = name.normalize('NFC').trim().replace(/\s+/g, ' ');
  if (!/^[\p{L}\p{N} ._'-]{1,13}$/u.test(tidy) || !/[\p{L}\p{N}]/u.test(tidy)) return null;
  const letters = plain(tidy).replace(/[013457]/g, (digit) => LOOKALIKES[digit]);
  if (RUDE.test(letters.replace(/[^a-z]/g, '')) || RUDE_WORDS.test(letters)) return null;
  return plain(tidy).replace(/[^a-z0-9]+/g, ' ').trim() === MODEL ? null : tidy;
}

// Works out the result from the clicks, so nobody can just send a number of points
export function judge(round) {
  const { photo, clicks, seconds } = round ?? {};
  const ok = Number.isInteger(photo) && PHOTOS[photo] && Array.isArray(clicks) && clicks.length <= 60
    && clicks.every((c) => Array.isArray(c) && c.length === 2 && c.every(Number.isFinite))
    && Number.isFinite(seconds) && seconds >= clicks.length * 0.1 && seconds <= SECONDS;
  if (!ok) return null;
  const { cones } = PHOTOS[photo];
  const { found, wrong, f1 } = score(clicks, cones);
  return { points: points(f1, SECONDS - seconds), found: found.size, missed: cones.length - found.size, wrong, seconds: Math.round(seconds * 10) / 10 };
}

const better = (a, b) => b.points - a.points || a.seconds - b.seconds || a.at - b.at;

// Each player is one entry, "name/id", so it's easy to find and delete on Netlify. The id comes from a secret
// that only the player's browser has, so only that browser can change the entry.
export async function scores({ secret, name, round }, store) {
  if (typeof secret !== 'string' || !/^[\w-]{20,64}$/.test(secret)) return { status: 400, error: 'Something is wrong with this browser’s code.' };
  const id = createHash('sha256').update(secret).digest('hex').slice(0, 16);

  const { blobs } = await store.list();
  const players = (await Promise.all(blobs.map(async ({ key }) => ({ ...await store.get(key, { type: 'json' }), key }))))
    .filter((player) => player.name);
  let you = players.find((player) => player.key.endsWith(`/${id}`));
  let record = false;

  if (name !== undefined) {
    const tidy = cleanName(name);
    if (!tidy) return { status: 400, error: 'Use 1 to 13 letters or numbers, and keep it friendly.' };
    if (players.some((player) => player !== you && sameName(player.name, tidy))) return { status: 409, error: 'Someone already has that name. Try another.' };
    const result = round === undefined ? null : judge(round);
    if (round !== undefined && !result) return { status: 400, error: 'That round can’t be saved.' };
    if (!result && !you) return { status: 400, error: 'Play a round first.' };
    if (result && !result.points) return { status: 400, error: 'Find at least one cone to save your score.' };

    record = Boolean(result) && (!you || result.points > you.points);
    if (record || you.name !== tidy) {
      const { key: old, ...before } = you ?? {};
      const next = { ...before, ...(record && { ...result, at: Date.now() }), name: tidy };
      const key = `${tidy}/${id}`;
      await store.setJSON(key, next);
      if (old && old !== key) await store.delete(old);
      if (you) players.splice(players.indexOf(you), 1);
      you = { ...next, key };
      players.push(you);
    }
  }

  players.sort(better);
  const row = (player) => player && {
    place: players.indexOf(player) + 1, name: player.name, points: player.points, found: player.found,
    missed: player.missed, wrong: player.wrong, seconds: player.seconds, you: player === you,
  };
  return { top: players.slice(0, TOP).map(row), you: row(you) ?? null, total: players.length, record };
}
