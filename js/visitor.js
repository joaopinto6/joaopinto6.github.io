import { API } from './api.js';

const box = document.getElementById('visitor');
const ENDINGS = { one: 'st', two: 'nd', few: 'rd', other: 'th' };

function show(number) {
  box.textContent = `You are the ${number}${ENDINGS[new Intl.PluralRules('en', { type: 'ordinal' }).select(number)]} visitor`;
  box.hidden = false;
}

// A browser is counted once: it keeps its number and shows the same one next time.
// The lock stops two tabs opened together from both counting.
try {
  await navigator.locks.request('visitor', async () => {
    let number = Number(localStorage.getItem('visitor'));
    if (!number) {
      const response = await fetch(`${API}/api/visit`, { method: 'POST' });
      if (!response.ok) return;
      ({ number } = await response.json());
      localStorage.setItem('visitor', number);
    }
    show(number);
  });
} catch { /* no connection or no storage: the page works without the counter */ }
