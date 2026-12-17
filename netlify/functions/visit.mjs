import { getStore } from '@netlify/blobs';
import { count } from '../lib/count.mjs';

const SITE = 'https://joaopinto6.github.io';
const ROBOT = /bot|crawl|spider|slurp|preview|lighthouse|headless/i;

// Only the total is saved, nothing about the visitor. The browser remembers its own number.
export default async (request) => {
  const reply = (data, status = 200) => Response.json(data, { status, headers: { 'Access-Control-Allow-Origin': SITE } });
  if (request.headers.get('origin') !== SITE) return reply({ error: 'This only works from João’s site.' }, 403);
  if (ROBOT.test(request.headers.get('user-agent') ?? 'bot')) return reply({ error: 'Robots are not counted.' }, 403);
  return reply({ number: await count(getStore('visitors')) });
};

export const config = {
  path: '/api/visit',
  method: 'POST',
  rateLimit: { windowLimit: 5, windowSize: 60, aggregateBy: ['ip', 'domain'] },
};
