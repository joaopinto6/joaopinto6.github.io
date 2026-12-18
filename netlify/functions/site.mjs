import { getStore } from '@netlify/blobs';
import { count } from '../lib/count.mjs';
import { scores } from '../lib/scores.mjs';

const SITE = 'https://joaopinto6.github.io';
const ROBOT = /bot|crawl|spider|slurp|preview|lighthouse|headless/i;

// The visitor count and the game's leaderboard share a function, because the free plan allows two rate limits.
export default async (request) => {
  const reply = ({ status = 200, ...data }) => Response.json(data, { status, headers: { 'Access-Control-Allow-Origin': SITE } });
  if (request.headers.get('origin') !== SITE) return reply({ status: 403, error: 'This only works from João’s site.' });

  if (new URL(request.url).pathname.endsWith('/scores')) {
    const body = await request.json().catch(() => null);
    return reply(await scores(body ?? {}, getStore({ name: 'scores', consistency: 'strong' })));
  }

  // Only the total is saved, nothing about the visitor. The browser remembers its own number.
  if (ROBOT.test(request.headers.get('user-agent') ?? 'bot')) return reply({ status: 403, error: 'Robots are not counted.' });
  return reply({ number: await count(getStore('visitors')) });
};

export const config = {
  path: ['/api/visit', '/api/scores'],
  method: 'POST',
  rateLimit: { windowLimit: 20, windowSize: 60, aggregateBy: ['ip', 'domain'] },
};
