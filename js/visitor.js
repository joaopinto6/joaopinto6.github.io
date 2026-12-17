import { API } from './api.js';

const box = document.getElementById('visitor');
const ENDINGS = { one: 'st', two: 'nd', few: 'rd', other: 'th' };

// A number n is in the Fibonacci sequence when 5n² + 4 or 5n² - 4 is a perfect square
const isFibonacci = (n) => [4, -4].some((d) => Number.isInteger(Math.sqrt(5 * n * n + d)));

function show(number) {
  const place = document.createElement('span');
  place.textContent = number + ENDINGS[new Intl.PluralRules('en', { type: 'ordinal' }).select(number)];
  place.classList.toggle('fibonacci', isFibonacci(number));
  box.replaceChildren('You are the ', place, ' visitor');
  box.hidden = false;
}

// A browser is counted once: it keeps its number and shows the same one next time.
// The lock stops two tabs opened together from both counting.
try {
  await navigator.locks.request('visitor', async () => {
    let number = API && Number(localStorage.getItem('visitor')); // a local preview always asks again
    if (!number) {
      const response = await fetch(`${API}/api/visit`, { method: 'POST' });
      if (!response.ok) return;
      ({ number } = await response.json());
      localStorage.setItem('visitor', number);
    }
    show(number);
  });
} catch { /* no connection or no storage: the page works without the counter */ }
