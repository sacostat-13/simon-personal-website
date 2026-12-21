import { useEffect, useState } from 'react';
import { ITEMS, PAGES, STUDY } from './content.js';

const KEY = 'simon-book';
export const TOTAL = Object.keys(ITEMS).length;

/* Progress lives in this browser only (localStorage). */
export function loadState() {
  let st = { seen: [], items: [], lang: null, unlocked: false, study: [], lampOff: false };
  try {
    const s = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (s && Array.isArray(s.seen)) st = { ...st, ...s };
  } catch (e) { /* storage unavailable */ }
  st.items = st.items.map(i => (i === 'badge' ? 'twin' : i)).filter(i => ITEMS[i]);
  st.seen = st.seen.filter(k => PAGES[k]);
  st.study = (st.study || []).filter(id => STUDY.some(o => o.id === id));
  if (!st.lang) st.lang = /^es\b/i.test(navigator.language || '') ? 'es' : 'en';
  return st;
}

export function saveState(st) {
  try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { /* ignore */ }
}

export const isFull = st => st.items.length >= TOTAL;

export function useMedia(query) {
  const [match, setMatch] = useState(() => matchMedia(query).matches);
  useEffect(() => {
    const m = matchMedia(query);
    const on = () => setMatch(m.matches);
    m.addEventListener('change', on);
    return () => m.removeEventListener('change', on);
  }, [query]);
  return match;
}
