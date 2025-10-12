import { useEffect, useRef, useState } from 'react';

const API_BASE = import.meta.env.VITE_RATES_URL || '/api/rates';
const DEFAULT_TTL_MS = Number(import.meta.env.VITE_RATES_TTL_MS || 12 * 60 * 60 * 1000);
const REFRESH_INTERVAL_MS = Number(import.meta.env.VITE_REFRESH_MS ||  10 * 1000);

function loadCache(base) {
  try {
    const raw = localStorage.getItem(`rates:${base}`);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function saveCache(base, payload) {
  try {
    localStorage.setItem(`rates:${base}`, JSON.stringify(payload));
  } catch {}
}

async function fetchRates(base = 'usd') {
  const url = `${API_BASE}?base=${encodeURIComponent(base)}`;
  const res = await fetch(url, { cache: 'no-store' });
  if (!res.ok) throw new Error(`Rates fetch failed: ${res.status}`);
  return res.json();
}

export function useRates(base) {
  const [rates, setRates] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [usingCache, setUsingCache] = useState(false);
  const [error, setError] = useState(null);
  const timerRef = useRef(null);

  const isStale = lastUpdated ? (Date.now() - lastUpdated) > DEFAULT_TTL_MS : true;

  async function loadFromCache() {
    const cached = loadCache(base);
    if (cached?.rates) {
      setRates(cached.rates);
      setLastUpdated(cached.timestamp || Date.now());
      setUsingCache(true);
    }
  }

  async function loadFromNetwork() {
    try {
      const data = await fetchRates(base);
      // jsDelivr file does not include timestamp; store now()
      const ts = Date.now();
      // data structure is { [base]: { inr: number, eur: number, ... } }
      const nextRates = data?.[base] || data?.rates || null;
      if (!nextRates) throw new Error('Malformed rates response');
      setRates(nextRates);
      setLastUpdated(ts);
      setUsingCache(false);
      saveCache(base, { base, rates: nextRates, timestamp: ts });
    } catch (e) {
      setError(e.message || 'Failed to fetch rates');
    }
  }

  // Initial: fast cache, then network
  useEffect(() => {
    (async () => {
      await loadFromCache();
      await loadFromNetwork();
    })();
  }, [base]);

  // Periodic refresh
  useEffect(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(loadFromNetwork, REFRESH_INTERVAL_MS);
    return () => clearInterval(timerRef.current);
  }, [base]);

  // React to SW background cache updates
  useEffect(() => {
    function onMessage(ev) {
      if (ev.data?.type === 'RATES_UPDATED') {
        loadFromNetwork();
      }
    }
    navigator.serviceWorker?.addEventListener?.('message', onMessage);
    return () => navigator.serviceWorker?.removeEventListener?.('message', onMessage);
  }, [base]);

  return { rates, lastUpdated, isStale, usingCache, error, refresh: loadFromNetwork };
}
