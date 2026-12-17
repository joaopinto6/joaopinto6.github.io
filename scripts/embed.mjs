// Turns each fact into a vector, so the chat can search by meaning. Netlify runs this on every deploy.
import { readFile, writeFile } from 'node:fs/promises';

const key = process.env.GEMINI_API_KEY;
const facts = JSON.parse(await readFile('data/facts.json', 'utf8'));
let vectors = {}; // empty means the chat searches by words only

if (!key) {
  console.warn('GEMINI_API_KEY is not set: the chat will search by words only.');
} else {
  const response = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-embedding-2:batchEmbedContents', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
    body: JSON.stringify({
      requests: facts.map((f) => ({ model: 'models/gemini-embedding-2', content: { parts: [{ text: `title: ${f.title} | text: ${f.text}` }] }, output_dimensionality: 768 })),
    }),
  });
  if (response.ok) {
    const { embeddings } = await response.json();
    vectors = Object.fromEntries(facts.map((f, i) => [f.id, embeddings[i].values]));
    console.log(`Saved ${embeddings.length} vectors.`);
  } else {
    console.warn(`Gemini ${response.status}: the chat will search by words only.`, await response.text());
  }
}
await writeFile('data/vectors.json', JSON.stringify(vectors));
