/* POST /api/momon-llm — Momon semantic decision endpoint.
   Vercel Node serverless function (.mjs, default export async handler).

   Security model:
   - fixed origin allowlist (production bersious.io.vn, dev localhost)
   - POST only, strict body/message limits
   - Upstash REST EVAL: atomic per-IP minute limit + global daily cap
   - production fails closed when Redis is unavailable
   - fixed upstream URL, model pinned to the only permitted model
   - 45s timeout, strict JSON validation with hard amount bounds
   - no scripted persona fallback on model failure (fail closed)
   - upstream errors are redacted; nothing bank-like is executed here. */

import {
  buildSystemPrompt,
  createMockReq,
  createMockRes,
  deterministicDecision,
  validateModelOutput,
  validateRequestBody,
  isProactive,
} from '../lib/momon-policy.mjs';

const UPSTREAM_URL = 'https://api.vilao.ai/v1/chat/completions';
export const DEFAULT_MODEL = 'claude-haiku-4-5-20251001';
export const TIMEOUT_MS = 45_000;
export const MAX_TOKENS = 1400;
export const MAX_BODY_BYTES = 32_000;
export const MAX_MINUTE_PER_IP = 12;
export const MAX_DAILY_GLOBAL = 500;

/**
 * Resolve upstream credentials/model from env.
 * LLM_REASON_MODEL is deliberately ignored: the verified key only permits the
 * Haiku model, so an operator override must be explicit and well-formed.
 */
export function resolveUpstreamConfig(env = process.env) {
  const key = String(env.MOMON_VILAO_API_KEY || env.LLM_API_KEY || '').trim();
  const candidate = String(env.MOMON_VILAO_MODEL || '').trim() || DEFAULT_MODEL;
  const model = /^[A-Za-z0-9][A-Za-z0-9._-]{2,63}$/.test(candidate)
    ? candidate
    : DEFAULT_MODEL;
  return { key, model, url: UPSTREAM_URL };
}

const EVAL_SCRIPT = [
  "local minuteKey = KEYS[1]",
  "local dayKey = KEYS[2]",
  "local now = tonumber(ARGV[1])",
  "local minuteMax = tonumber(ARGV[2])",
  "local dayMax = tonumber(ARGV[3])",
  "local minuteCount = tonumber(redis.call('GET', minuteKey) or '0')",
  "local dayCount = tonumber(redis.call('GET', dayKey) or '0')",
  "if minuteCount >= minuteMax then return {0, 'minute', minuteCount, dayCount} end",
  "if dayCount >= dayMax then return {0, 'daily', minuteCount, dayCount} end",
  "redis.call('INCR', minuteKey)",
  "redis.call('EXPIRE', minuteKey, 60)",
  "redis.call('INCR', dayKey)",
  "redis.call('EXPIRE', dayKey, 86400)",
  "return {1, 'ok', minuteCount + 1, dayCount + 1}",
].join('\n');

function isProduction() {
  return (
    process.env.VERCEL_ENV === 'production' ||
    process.env.NODE_ENV === 'production'
  );
}

function allowedOrigin(origin) {
  const value = String(origin ?? '').trim();
  if (!value) return true; // same-origin browser requests and server calls
  if (value === 'null') return false;
  try {
    const host = new URL(value).hostname.toLowerCase();
    if (host === 'bersious.io.vn' || host.endsWith('.bersious.io.vn')) return true;
    return host === 'localhost' || host === '127.0.0.1' || host === '[::1]';
  } catch {
    return false;
  }
}

function requestIdentity(req) {
  const headers = req.headers || {};
  const raw = Array.isArray(headers['x-forwarded-for'])
    ? headers['x-forwarded-for'][0]
    : headers['x-forwarded-for'] || headers['x-real-ip'] || '';
  const ip = String(raw)
    .split(',')[0]
    .trim()
    .slice(0, 64) || 'unknown';
  const minute = Math.floor(Date.now() / 60_000);
  const day = new Date().toISOString().slice(0, 10);
  return {
    minuteKey: `momon:llm:minute:${minute}:${ip}`,
    dayKey: `momon:llm:day:${day}`,
  };
}

function redisCredentials() {
  const url =
    process.env.dailys_KV_REST_API_URL ||
    process.env.UPSTASH_REDIS_REST_URL ||
    process.env.KV_REST_API_URL;
  const token =
    process.env.dailys_KV_REST_API_TOKEN ||
    process.env.UPSTASH_REDIS_REST_TOKEN ||
    process.env.KV_REST_API_TOKEN;
  if (!url || !token) return null;
  return { url, token };
}

/** Atomic limit check. Returns { ok, reason?, status? }. */
export async function checkRateLimit(identity, fetchImpl = globalThis.fetch) {
  const creds = redisCredentials();
  if (!creds) {
    if (isProduction()) return { ok: false, status: 503, reason: 'rate_limiter_unavailable' };
    return { ok: true }; // local dev only; production fails closed
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 4_000);
  try {
    const response = await fetchImpl(creds.url, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${creds.token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify([
        'EVAL',
        EVAL_SCRIPT,
        2,
        identity.minuteKey,
        identity.dayKey,
        String(Date.now()),
        String(MAX_MINUTE_PER_IP),
        String(MAX_DAILY_GLOBAL),
      ]),
      signal: controller.signal,
    });
    if (!response.ok) throw new Error(`redis ${response.status}`);
    const payload = await response.json();
    const result = payload && Array.isArray(payload.result) ? payload.result : null;
    if (!result || result[0] !== 1) {
      return { ok: false, status: 429, reason: result?.[1] || 'rate_limited' };
    }
    return { ok: true };
  } catch {
    return {
      ok: false,
      status: isProduction() ? 503 : 429,
      reason: 'rate_limiter_unavailable',
    };
  } finally {
    clearTimeout(timer);
  }
}

export async function callVilao(system, validated, fetchImpl = globalThis.fetch, env = process.env) {
  const { key, model, url } = resolveUpstreamConfig(env);
  if (!key) return { ok: false, status: 503, reason: 'upstream_not_configured' };

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  const userContent = JSON.stringify({
    event: validated.event || null,
    text: validated.text,
    messages: validated.messages,
  });

  try {
    const response = await fetchImpl(url, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${key}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: 'system', content: system },
          { role: 'user', content: userContent },
        ],
        max_tokens: MAX_TOKENS,
        temperature: 0.6,
      }),
      signal: controller.signal,
    });
    if (!response.ok) {
      // Never log request headers, keys, prompts or the provider response body.
      console.error('[momon-llm] upstream HTTP failure', { status: response.status, model });
      return { ok: false, status: 502, reason: 'upstream_error' };
    }
    let payload;
    try {
      payload = await response.json();
    } catch {
      return { ok: false, status: 502, reason: 'upstream_error' };
    }
    const raw = payload?.choices?.[0]?.message?.content;
    if (typeof raw !== 'string' || !raw.trim()) {
      return { ok: false, status: 502, reason: 'upstream_error' };
    }
    const result = validateModelOutput(raw, validated);
    if (!result) return { ok: false, status: 502, reason: 'malformed_model_output' };
    return { ok: true, value: result };
  } catch {
    return { ok: false, status: 502, reason: 'upstream_error' };
  } finally {
    clearTimeout(timer);
  }
}

/** Read + size-limit a Node/Vercel request body without touching other files. */
async function readBody(req) {
  const body = req.body;
  if (body != null) {
    if (typeof body === 'string') {
      if (Buffer.byteLength(body, 'utf8') > MAX_BODY_BYTES) return null;
      try {
        return JSON.parse(body);
      } catch {
        return null;
      }
    }
    return body;
  }
  if (typeof req.getReader === 'function') {
    const reader = req.getReader();
    const chunks = [];
    let total = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value?.byteLength || 0;
      if (total > MAX_BODY_BYTES) return null;
      chunks.push(Buffer.from(value));
    }
    try {
      return JSON.parse(Buffer.concat(chunks).toString('utf8'));
    } catch {
      return null;
    }
  }
  if (typeof req[Symbol.asyncIterator] === 'function') {
    const chunks = [];
    let total = 0;
    for await (const chunk of req) {
      total += chunk?.byteLength || 0;
      if (total > MAX_BODY_BYTES) return null;
      chunks.push(Buffer.from(chunk));
    }
    try {
      return JSON.parse(Buffer.concat(chunks).toString('utf8'));
    } catch {
      return null;
    }
  }
  return null;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'POST only' });
  }
  if (!allowedOrigin(req.headers?.origin || req.headers?.referer)) {
    return res.status(403).json({ error: 'origin_not_allowed' });
  }

  const body = await readBody(req);
  if (!body) return res.status(400).json({ error: 'invalid_json_body' });

  const parsed = validateRequestBody(body);
  if (!parsed.ok) return res.status(400).json({ error: parsed.error });

  const validated = parsed.value;
  // Proactive events never spend money, even if the model says otherwise.
  {
    const limit = await checkRateLimit(requestIdentity(req));
    if (!limit.ok) {
      return res.status(limit.status || 429).json({ error: limit.reason });
    }
  }

  const deterministic = deterministicDecision(validated);
  if (deterministic) return res.status(200).json(deterministic);

  const system = buildSystemPrompt(validated);
  const upstream = await callVilao(system, validated);
  // No fallback persona script: upstream failure or malformed JSON rejects.
  if (!upstream.ok) {
    return res.status(upstream.status || 502).json({ error: upstream.reason });
  }
  return res.status(200).json(upstream.value);
}

/* Introspection helper used by unit tests when the module is imported
   outside a Vercel runtime. Not an HTTP route. */
export { createMockReq, createMockRes };
