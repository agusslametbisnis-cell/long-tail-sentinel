// CoinGecko API v3 (public endpoints, no key required).
// Docs: https://docs.coingecko.com/reference/introduction
// Optional: set COINGECKO_API_KEY (Demo key) to raise the rate limit.
// Without a key the public endpoints are rate-limited (~10-30 calls/min),
// so the agent spaces calls out and degrades gracefully on 429.

import { fetchJson, sleep } from "./fetch.js";

const BASE = "https://api.coingecko.com/api/v3";

function headers() {
  const key = process.env.COINGECKO_API_KEY;
  return key ? { "x-cg-demo-api-key": key } : {};
}

// Small pause between CoinGecko calls to stay under the public rate limit.
async function cg(path) {
  await sleep(400);
  return fetchJson(`${BASE}${path}`, { headers: headers() });
}

/** Search coins by query; returns the raw /search payload (or an error). */
export async function searchCoins(query) {
  return cg(`/search?query=${encodeURIComponent(query)}`);
}

/** Full coin record: market data, community data, sparkline. */
export async function getCoin(id) {
  return cg(
    `/coins/${encodeURIComponent(id)}?localization=false&tickers=false` +
      `&market_data=true&community_data=true&developer_data=false&sparkline=true`,
  );
}

/** 7-day market chart (prices, market caps, volumes). */
export async function getMarketChart(id, days = 7) {
  return cg(`/coins/${encodeURIComponent(id)}/market_chart?vs_currency=usd&days=${days}`);
}

/** Top tickers/exchanges by volume. */
export async function getTickers(id) {
  return cg(
    `/coins/${encodeURIComponent(id)}/tickers?include_exchange_logo=false` +
      `&order=volume_desc&depth=0&page=1`,
  );
}

/** CoinGecko coin page URL for a coin id (used as a source link in memos). */
export const coinPageUrl = (id) => `https://www.coingecko.com/en/coins/${encodeURIComponent(id)}`;
