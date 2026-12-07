// Minimal fetch helpers: retry with backoff, timeout, small delays.
// No dependencies — Node 20+ built-in fetch.

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** Fetch JSON with retries on 429 / 5xx / network errors.
 *  Returns { ok: true, data } or { ok: false, status, error } — never throws
 *  for HTTP errors, so one dead source never kills the whole memo. */
export async function fetchJson(url, { retries = 3, timeoutMs = 20000, headers = {} } = {}) {
  let lastError = null;
  let lastStatus = null;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), timeoutMs);
      const res = await fetch(url, { headers, signal: ctrl.signal });
      clearTimeout(timer);
      lastStatus = res.status;
      if (res.ok) {
        return { ok: true, data: await res.json() };
      }
      lastError = `HTTP ${res.status}`;
      // Respect Retry-After when the server sends one.
      const retryAfter = res.headers.get("retry-after");
      const waitMs = retryAfter
        ? Math.min(parseInt(retryAfter, 10) * 1000 || 1000, 30000)
        : [1000, 3000, 9000][attempt] ?? 9000;
      if (attempt < retries && (res.status === 429 || res.status >= 500)) {
        await sleep(waitMs);
        continue;
      }
      return { ok: false, status: res.status, error: lastError };
    } catch (err) {
      lastError = err.name === "AbortError" ? "timeout" : String(err.message || err);
      if (attempt < retries) {
        await sleep([1000, 3000, 9000][attempt] ?? 9000);
        continue;
      }
      return { ok: false, status: lastStatus, error: lastError };
    }
  }
  return { ok: false, status: lastStatus, error: lastError || "unknown fetch error" };
}

/** True when a string looks like a Solana base58 address (32-44 chars). */
export function looksLikeMint(s) {
  return typeof s === "string" && /^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(s.trim());
}

/** Format a number compactly (1.23M, 4.56B) for the memo. */
export function compact(n) {
  if (n === null || n === undefined || Number.isNaN(n)) return "n/a";
  const abs = Math.abs(n);
  if (abs >= 1e12) return `${(n / 1e12).toFixed(2)}T`;
  if (abs >= 1e9) return `${(n / 1e9).toFixed(2)}B`;
  if (abs >= 1e6) return `${(n / 1e6).toFixed(2)}M`;
  if (abs >= 1e3) return `${(n / 1e3).toFixed(2)}K`;
  return String(Number(n.toFixed(4)));
}

export function pct(n) {
  if (n === null || n === undefined || Number.isNaN(n)) return "n/a";
  return `${n >= 0 ? "+" : ""}${n.toFixed(2)}%`;
}
