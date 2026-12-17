// Real detections from my fine-tuned YOLOv8-Small model. Each photo is a 1200 x 860 part of one of the
// thesis's 9 test photos, which the model never saw in training. Boxes are left, top, right, bottom,
// and total is how many cones it found in the whole photo. Photo n is img/game-n.webp.
const PHOTOS = [
  { total: 55, cones: [[170, 494, 192, 517], [144, 510, 167, 532], [777, 187, 799, 211], [1148, 180, 1171, 203], [798, 227, 820, 249], [929, 608, 953, 632], [955, 55, 977, 77], [684, 290, 707, 312], [967, 598, 991, 622], [738, 754, 760, 778], [194, 698, 217, 722], [917, 798, 941, 823], [601, 513, 624, 536]] },
  { total: 35, cones: [[665, 590, 688, 612], [1132, 414, 1155, 437], [1118, 783, 1142, 807], [198, 492, 222, 515], [510, 37, 534, 61], [809, 90, 834, 114], [564, 27, 590, 53], [180, 344, 205, 370], [783, 124, 812, 153], [174, 300, 200, 326], [530, 67, 557, 96], [170, 464, 196, 491]] },
  { total: 34, cones: [[712, 98, 736, 123], [1087, 425, 1111, 447], [674, 81, 697, 105], [768, 748, 791, 771], [172, 787, 194, 809], [791, 776, 813, 798], [688, 656, 711, 677], [251, 41, 273, 64], [963, 768, 987, 791], [851, 651, 873, 673], [1109, 655, 1132, 678], [1075, 390, 1097, 413], [178, 749, 201, 772]] },
  { total: 29, cones: [[300, 386, 324, 410], [1105, 440, 1128, 462], [1137, 445, 1160, 468], [567, 569, 591, 593], [1149, 95, 1172, 118], [1143, 579, 1167, 602], [537, 588, 560, 611], [793, 702, 815, 724], [1134, 546, 1159, 570], [657, 805, 683, 828]] },
  { total: 33, cones: [[248, 131, 269, 153], [244, 104, 267, 126], [855, 42, 876, 65], [824, 552, 847, 576], [213, 672, 235, 694], [216, 694, 236, 716], [879, 59, 899, 76], [1105, 633, 1129, 654], [812, 744, 835, 768], [716, 813, 737, 834], [845, 726, 867, 748], [1085, 656, 1107, 678]] },
];
const SECONDS = 13;
const REACH = 14; // how far outside a box a click still counts, in photo pixels

// Pairs each click with the nearest cone that is still free
export function score(clicks, cones) {
  const pairs = clicks.flatMap(([x, y], click) => cones.map(([l, t, r, b], cone) => ({
    click, cone,
    inside: x >= l - REACH && x <= r + REACH && y >= t - REACH && y <= b + REACH,
    distance: Math.hypot(x - (l + r) / 2, y - (t + b) / 2),
  }))).filter((pair) => pair.inside).sort((a, b) => a.distance - b.distance);
  const hits = new Set(), found = new Set();
  for (const { click, cone } of pairs) if (!hits.has(click) && !found.has(cone)) { hits.add(click); found.add(cone); }
  return { hits, found, wrong: clicks.length - hits.size, f1: clicks.length ? (2 * hits.size) / (clicks.length + cones.length) : 0 };
}

if (globalThis.document) {
  const $ = (id) => document.getElementById(id);
  const photo = $('photo'), marks = $('marks'), text = $('game-text'), timer = $('timer'), start = $('game-start'), skip = $('game-skip');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  let clicks = [], state = 'waiting', frame = 0, current = 0;
  const cones = () => PHOTOS[current].cones;

  const ring = ([x, y], kind = '') => `<circle class="mark ${kind}" cx="${x}" cy="${y}" r="20"/>`;

  function load(index) {
    current = index % PHOTOS.length;
    $('game-photo').src = `img/game-${current + 1}.webp`;
  }

  function wait() {
    cancelAnimationFrame(frame);
    state = 'waiting'; clicks = []; marks.innerHTML = '';
    photo.className = 'photo waiting';
    timer.style.width = '100%';
    text.textContent = `This is part of a real drone photo that my model never saw in training. Click every young cone you can find. They are small, pale and round. You have ${SECONDS} seconds.`;
    start.textContent = 'Start';
    skip.hidden = false;
  }

  function play() {
    wait();
    state = 'playing';
    photo.className = 'photo playing';
    start.textContent = 'I’m done';
    skip.hidden = true;
    const begin = performance.now();
    (function tick(now) {
      const left = Math.max(0, SECONDS - (now - begin) / 1000);
      timer.style.width = `${(left / SECONDS) * 100}%`;
      const message = `Cones marked: ${clicks.length}. Click a ring again to remove it.`;
      if (text.textContent !== message) text.textContent = message;
      if (left > 0) frame = requestAnimationFrame(tick); else reveal();
    })(begin);
  }

  function reveal() {
    cancelAnimationFrame(frame);
    const played = state === 'playing';
    state = 'done';
    photo.className = 'photo';
    start.textContent = 'Play with another photo';
    skip.hidden = true;
    const result = score(clicks, cones());
    marks.innerHTML = clicks.map((c, i) => ring(c, result.hits.has(i) ? 'hit' : 'miss')).join('') +
      cones().map(([l, t, r, b]) => `<rect class="found" x="${l - 4}" y="${t - 4}" width="${r - l + 8}" height="${b - t + 8}"/>`).join('') +
      '<rect class="scan" y="0" width="60" height="860"/>';
    const boxes = [...marks.querySelectorAll('.found')], scan = marks.querySelector('.scan');
    text.textContent = 'Now the model’s turn.';
    const begin = performance.now(), duration = still.matches ? 0 : 1800;
    (function sweep(now) {
      const t = duration ? Math.min(1, Math.max(0, (now - begin) / duration)) : 1;
      scan.setAttribute('x', t * 1260 - 60);
      boxes.forEach((box, i) => box.classList.toggle('on', cones()[i][0] < t * 1200));
      if (t < 1) { frame = requestAnimationFrame(sweep); return; }
      scan.remove();
      text.textContent = played ? verdict(result) : `The model marked these ${cones().length} cones. In the whole photo it found ${PHOTOS[current].total}.`;
    })(begin);
  }

  function verdict({ found, wrong, f1 }) {
    const mistakes = wrong ? `, with ${wrong} ${wrong === 1 ? 'mark' : 'marks'} in the wrong place` : '';
    const ending = found.size === cones().length && !wrong ? `You matched it exactly. Only ${PHOTOS[current].total - cones().length} more in the rest of the photo.` : `In the whole photo it found ${PHOTOS[current].total}.`;
    return `You found ${found.size} of the model’s ${cones().length} cones${mistakes}. That’s an F1-score of ${f1.toFixed(2)}, taking the model’s answer as correct. ${ending}`;
  }

  marks.addEventListener('click', (event) => {
    if (state !== 'playing') return;
    const box = marks.getBoundingClientRect();
    const point = [((event.clientX - box.left) / box.width) * 1200, ((event.clientY - box.top) / box.height) * 860];
    const again = clicks.findIndex(([x, y]) => Math.hypot(x - point[0], y - point[1]) < 12);
    if (again >= 0) clicks.splice(again, 1); else clicks.push(point);
    marks.innerHTML = clicks.map((c) => ring(c)).join('');
  });
  start.addEventListener('click', async () => {
    if (state === 'playing') { reveal(); return; }
    if (state === 'done') { wait(); load(current + 1); }
    start.disabled = true; // the clock must not start before the photo is there
    await $('game-photo').decode().catch(() => {});
    start.disabled = false;
    if ($('game').open) play();
  });
  skip.addEventListener('click', reveal);
  $('game').addEventListener('close', wait);
  load(0);
  wait();
}
