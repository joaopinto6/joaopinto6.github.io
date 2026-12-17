// Finds the facts closest to a question. Used by the server function and, when it can't be reached, by the page.

const plain = (text) => text.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

const STOP = new Set(plain('a an the and or of in on at to for with from by is are was were be been do does did has have had he his him you your i my me it its this that what which who whom when where how why can could would tell about use used any some ' +
  'o os as um uma e ou de do da dos das em no na nos nas ao para por com sem que qual quais quem onde como quando foi é são era tem tens teve teu tua teus tuas seu sua ele eu te se usou usaste sobre joão pinto mey').split(' '));

// A light stem, so "projects" finds "project" and "tecnologias" finds "tecnologia"
const words = (text) => (plain(text).match(/[a-z0-9]+/g) ?? []).filter((w) => !STOP.has(w)).map((w) => (w.length > 3 ? w.replace(/s$/, '') : w));

function byWords(question, facts) { // BM25
  const documents = facts.map((f) => words(`${f.title} ${f.title} ${f.id} ${f.id} ${f.text} ${f.also}`));
  const average = documents.reduce((sum, d) => sum + d.length, 0) / documents.length;
  const query = [...new Set(words(question))];
  return documents.map((d) => query.reduce((sum, w) => {
    const count = d.filter((x) => x === w).length;
    if (!count) return sum;
    const containing = documents.filter((x) => x.includes(w)).length;
    const rarity = Math.log(1 + (facts.length - containing + 0.5) / (containing + 0.5));
    return sum + (rarity * count * 2.2) / (count + 1.2 * (0.25 + (0.75 * d.length) / average));
  }, 0));
}

const dot = (a, b) => a.reduce((sum, v, i) => sum + v * b[i], 0);

// With vectors, the ranking by meaning and the ranking by words are merged (reciprocal rank fusion).
export function retrieve(question, facts, { vector, vectors, limit = 6 } = {}) {
  const rankings = [byWords(question, facts)];
  if (vector && facts.every((f) => vectors?.[f.id]?.length === vector.length)) rankings.push(facts.map((f) => dot(vector, vectors[f.id])));

  const total = facts.map(() => 0);
  const best = (scores) => scores.map((value, i) => [value, i]).filter(([value]) => value > 0).sort((a, b) => b[0] - a[0]);
  for (const scores of rankings) best(scores).forEach(([, i], rank) => { total[i] += 1 / (10 + rank); });
  return best(total).slice(0, limit).map(([, i]) => facts[i]);
}
