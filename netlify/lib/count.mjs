// Adds one to the visitor count and returns it. If two people arrive at once, only one of the writes
// goes through, and the other reads the new number and tries again, so nobody gets the same number.
export async function count(store) {
  for (let tries = 0; tries < 10; tries += 1) {
    const saved = await store.getWithMetadata('count', { consistency: 'strong' });
    const number = Number(saved?.data ?? 0) + 1;
    const { modified } = await store.set('count', String(number), saved ? { onlyIfMatch: saved.etag } : { onlyIfNew: true });
    if (modified) return number;
    await new Promise((resolve) => setTimeout(resolve, Math.random() * 100));
  }
  throw new Error('The visitor count is too busy');
}
