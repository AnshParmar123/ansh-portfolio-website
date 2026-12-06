import type { VercelRequest, VercelResponse } from '@vercel/node';
import { createHash } from 'node:crypto';

/**
 * Real visitor counter, backed by Upstash Redis (Vercel Marketplace / KV integration).
 *
 *  GET  /api/views  -> { count }                 read the total
 *  POST /api/views  -> { count, counted }        register a visit
 *
 * A visit is counted once per visitor per 24h: the visitor is identified by a salted SHA-256 of
 * IP + user agent (the raw IP is never stored). Obvious bots and link-preview fetchers are ignored.
 * If the database isn't connected the endpoint answers 503 and the site simply hides the counter.
 */

const TOTAL_KEY = 'portfolio:views';
const WINDOW_SECONDS = 60 * 60 * 24;
const BOT = /bot|crawl|spider|slurp|preview|headless|lighthouse|pingdom|uptime|curl|wget|python-requests|facebookexternalhit/i;

function credentials() {
  const url = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN;
  return url && token ? { url, token } : null;
}

async function redis(creds: { url: string; token: string }, command: (string | number)[]) {
  const response = await fetch(creds.url, {
    method: 'POST',
    headers: { Authorization: `Bearer ${creds.token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(command),
  });
  const data = (await response.json()) as { result?: unknown; error?: string };
  if (!response.ok || data.error) throw new Error(data.error ?? `Redis ${response.status}`);
  return data.result;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'GET' && req.method !== 'POST') {
    res.setHeader('Allow', 'GET, POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const creds = credentials();
  if (!creds) return res.status(503).json({ error: 'Counter storage is not connected' });

  try {
    let counted = false;

    if (req.method === 'POST') {
      const userAgent = String(req.headers['user-agent'] ?? '');
      if (!BOT.test(userAgent)) {
        const forwarded = String(req.headers['x-forwarded-for'] ?? '').split(',')[0].trim();
        const ip = forwarded || String(req.socket?.remoteAddress ?? 'unknown');
        const visitor = createHash('sha256').update(`${ip}|${userAgent}|${creds.token}`).digest('hex').slice(0, 32);
        // only the first visit inside the window wins the SET NX, so reloads never inflate the count
        const first = await redis(creds, ['SET', `portfolio:visitor:${visitor}`, 1, 'NX', 'EX', WINDOW_SECONDS]);
        if (first === 'OK') {
          await redis(creds, ['INCR', TOTAL_KEY]);
          counted = true;
        }
      }
    }

    const total = Number(await redis(creds, ['GET', TOTAL_KEY])) || 0;
    return res.status(200).json({ count: total, counted });
  } catch (error) {
    console.error('views endpoint failed', error);
    return res.status(502).json({ error: 'Counter unavailable' });
  }
}
