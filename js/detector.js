// A joke version of what my real models do: boxes, labels and confidence scores over the page itself.
// Labels are written in the HTML as data-see="label 0.98|another guess 0.34".

const $ = (id) => document.getElementById(id);
const layer = $('boxes'), slider = $('threshold'), buttons = document.querySelectorAll('[data-detector]');
const COLOURS = ['#e02020', '#c04800', '#00707c', '#344593', '#5a42e0', '#a3189c', '#0b7a3b'];
const colourOf = (label) => COLOURS[[...label].reduce((sum, c) => sum + c.charCodeAt(0), 0) % COLOURS.length];

const status = $('status'), usual = status.dataset.resting;
let on = false, pointer = null, movedAt = 0;
const boxes = new Map();

function draw(key, label, confidence, { left, top, width, height }) {
  let box = boxes.get(key);
  if (!box) {
    box = document.createElement('div');
    box.append(document.createElement('span'));
    layer.append(box);
    boxes.set(key, box);
  }
  box.seen = true;
  box.style.setProperty('--c', colourOf(label));
  box.style.transform = `translate(${left}px, ${top}px)`;
  box.style.width = `${width}px`;
  box.style.height = `${height}px`;
  box.classList.toggle('inside', top < 20);
  const text = `${label} ${confidence.toFixed(2)}`;
  if (box.firstChild.textContent !== text) box.firstChild.textContent = text;
}

function detect(now) {
  if (!on) return;
  const minimum = Number(slider.value);
  const view = document.querySelector('dialog[open]') ?? document.querySelector('.page');
  for (const box of boxes.values()) box.seen = false;

  for (const element of view.querySelectorAll('[data-see]')) {
    const area = element.getBoundingClientRect();
    if (!area.width || area.bottom < 0 || area.top > innerHeight) continue;
    element.dataset.see.split('|').forEach((guess, i) => {
      const [, label, value] = guess.match(/^(.*) ([\d.]+)$/);
      if (Number(value) < minimum) return;
      const shift = i * 0.14; // a second guess covers a slightly different area, as they do
      draw(guess, label, Number(value), { left: area.left + area.width * shift, top: area.top + area.height * shift, width: area.width * (1 - shift * 1.6), height: area.height * (1 - shift * 1.4) });
    });
  }

  if (pointer) {
    const reading = now - movedAt > 4000;
    const confidence = reading ? 0.93 : 0.87;
    if (confidence >= minimum) draw('pointer', reading ? 'recruiter, reading' : 'recruiter', confidence, { left: pointer[0] - 22, top: pointer[1] - 18, width: 52, height: 56 });
  }

  for (const [key, box] of boxes) if (!box.seen) { box.remove(); boxes.delete(key); }
  requestAnimationFrame(detect);
}

function toggle() {
  on = !on;
  for (const button of buttons) button.setAttribute('aria-pressed', on);
  $('threshold-box').hidden = !on;
  status.textContent = status.dataset.resting = on ? 'A joke, not my real model. Lower the confidence for worse guesses.' : usual;
  if (on) {
    layer.showPopover();
    requestAnimationFrame(detect);
  } else {
    layer.hidePopover();
    layer.replaceChildren();
    boxes.clear();
  }
}

for (const button of buttons) button.addEventListener('click', toggle);
slider.addEventListener('input', () => { $('threshold-value').textContent = Number(slider.value).toFixed(2); });
addEventListener('pointermove', (event) => {
  if (event.pointerType !== 'mouse') return;
  pointer = [event.clientX, event.clientY];
  movedAt = performance.now();
});
document.documentElement.addEventListener('pointerleave', () => { pointer = null; });

// An opened window goes on top of everything, so the boxes are raised above it again
for (const dialog of document.querySelectorAll('dialog')) {
  new MutationObserver(() => { if (on && dialog.open) { layer.hidePopover(); layer.showPopover(); } }).observe(dialog, { attributeFilter: ['open'] });
}
