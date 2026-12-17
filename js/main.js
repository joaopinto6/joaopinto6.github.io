import { PROJECTS, SKILLS } from './projects.js';

const $ = (id) => document.getElementById(id);
const link = ([label, url]) => `<a href="${url}"${url.startsWith('http') ? ' target="_blank" rel="noopener"' : ''}>${label}</a>`;
const GOLDEN = 137.50776405;

/* ---------- The pine cone ---------- */

// Where a scale sits. n may be fractional, and a and b step along the two families of spirals:
// one step on the 8-spirals turns 20.06 degrees, one on the 13-spirals turns 12.40 the other way.
const place = (n, a = 0, b = 0) => {
  const angle = ((n * GOLDEN + a * (8 * GOLDEN - 1080) + b * (13 * GOLDEN - 1800)) * Math.PI) / 180;
  const radius = 23 * Math.exp(0.0192 * (n + 8 * a + 13 * b));
  return [radius * Math.cos(angle), radius * Math.sin(angle)];
};
const at = (point) => point.map((v) => v.toFixed(1)).join(' ');

function scalePath(n) {
  const e = 0.47;
  return `M${at(place(n, -e, -e))}Q${at(place(n, 0, -e))} ${at(place(n, e, -e))}Q${at(place(n, e, 0.1))} ${at(place(n, e, e))}Q${at(place(n, 0.1, e))} ${at(place(n, -e, e))}Q${at(place(n, -e, 0))} ${at(place(n, -e, -e))}Z`;
}

const cone = $('cone');
const scales = Array.from({ length: PROJECTS.length * SKILLS.length }, (_, n) => {
  const project = PROJECTS[n % PROJECTS.length];
  const skill = SKILLS[n % SKILLS.length];
  return { n, project, skill, has: project.skills.includes(skill) };
});
cone.innerHTML = `
  <defs>
    <radialGradient id="bark" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#b9803f"/><stop offset=".55" stop-color="#7a4719"/><stop offset="1" stop-color="#44240a"/></radialGradient>
    <radialGradient id="nut" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#fffbe0"/><stop offset=".45" stop-color="#ffc21a"/><stop offset="1" stop-color="#cf7a00"/></radialGradient>
  </defs>
  <circle r="17" fill="#44240a"/>` +
  scales.map(({ n, has }) => {
    const [x, y] = place(n, 0.12, 0.12);
    return `<g data-n="${n}" class="${has ? 'has' : ''}" style="--n:${n}"><path class="scale" d="${scalePath(n)}"/><circle class="knob" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(Math.hypot(x, y) * 0.035).toFixed(1)}"/></g>`;
  }).join('');
const groups = [...cone.querySelectorAll('g')];

$('projects').innerHTML = PROJECTS.map((p) => `<li><button type="button" data-project="${p.id}" aria-pressed="false">${p.name}</button></li>`).join('');
$('skills').innerHTML = SKILLS.map((s) => `<li><button type="button" data-skill="${s}" aria-pressed="false">${s}</button></li>`).join('');

let picked = {}; // what stays lit when nothing is hovered

function light({ project, skill }) {
  groups.forEach((g, n) => g.classList.toggle('on', scales[n].project === project || scales[n].skill === skill));
  cone.classList.toggle('picked', Boolean(project || skill));
  // The names follow: blue for the lit project, gold for the lit skill and whatever goes with either
  for (const button of document.querySelectorAll('.picks button')) {
    const { project: id, skill: name } = button.dataset;
    button.classList.toggle('lit', Boolean(id) && id === project?.id);
    button.classList.toggle('related', project ? project.skills.includes(name) : Boolean(skill) && name === skill || PROJECTS.some((p) => p.id === id && p.skills.includes(skill)));
  }
}

function describe({ project, skill }) {
  if (!project && !skill) {
    $('info').innerHTML = '<p>Each of the 104 scales is one project and one skill. It’s gold when the project uses the skill.</p>';
  } else if (project) {
    $('info').innerHTML = `<img src="img/${project.id}.webp" alt=""><p><strong>${project.name}</strong><br>${project.line}<br><a href="#${project.id}">Open ${project.name}</a></p>`;
  } else {
    const using = PROJECTS.filter((p) => p.skills.includes(skill));
    $('info').innerHTML = `<p><strong>${skill}</strong>, in ${using.length} of ${PROJECTS.length} projects<br>${using.map((p) => `<a href="#${p.id}">${p.name}</a>`).join(', ')}</p>`;
  }
}

function pick(choice) {
  picked = choice;
  for (const button of document.querySelectorAll('.picks button')) {
    const on = button.dataset.project ? button.dataset.project === choice.project?.id : button.dataset.skill === choice.skill;
    button.setAttribute('aria-pressed', on);
  }
  light(choice);
  describe(choice);
}

// Picking what is already picked clears it
const toggle = (choice) => pick(choice.project === picked.project && choice.skill === picked.skill ? {} : choice);

const choiceOf = (button) => button.dataset.project ? { project: PROJECTS.find((p) => p.id === button.dataset.project) } : { skill: button.dataset.skill };
for (const button of document.querySelectorAll('.picks button')) {
  button.addEventListener('click', () => toggle(choiceOf(button)));
  button.addEventListener('pointerenter', (event) => event.pointerType === 'mouse' && light(choiceOf(button)));
  button.addEventListener('pointerleave', () => light(picked));
}

const scaleUnder = (event) => scales[event.target.closest('g')?.dataset.n];
cone.addEventListener('pointermove', (event) => {
  const scale = scaleUnder(event);
  if (!scale || event.pointerType !== 'mouse') return;
  light(scale);
  say(`${scale.project.name} ${scale.has ? 'uses' : 'does not use'} ${scale.skill}.`);
});
cone.addEventListener('pointerleave', () => { light(picked); say(); });
cone.addEventListener('click', (event) => {
  const scale = scaleUnder(event);
  if (scale) toggle({ project: scale.project });
});

// Easter egg: a mouse turns the "Pi" in the name into π by hovering (in the CSS), a finger by tapping
$('pi').addEventListener('click', (event) => { if (event.pointerType !== 'mouse') event.currentTarget.classList.toggle('on'); });

/* ---------- The status bar ---------- */

const status = $('status');
// The detector view changes the resting text while it's on
function say(text = status.dataset.resting) { status.textContent = text; }
for (const element of document.querySelectorAll('[data-say]')) {
  for (const type of ['pointerenter', 'focus']) element.addEventListener(type, () => say(element.dataset.say));
  for (const type of ['pointerleave', 'blur']) element.addEventListener(type, () => say());
}

/* ---------- Windows: each one opens from its own address, such as #cv or #florpinea ---------- */

function showProject({ id, name, alt, text, table, note, links, skills }) {
  $('project-title').textContent = name;
  const rows = table?.map((row, i) => `<tr>${row.map((cell) => (i ? `<td>${cell}</td>` : `<th scope="col">${cell}</th>`)).join('')}</tr>`);
  $('project-body').innerHTML = `
    <img class="shot" src="img/${id}.webp" alt="${alt}" data-see="screenshot 0.95">
    ${links.length ? `<p class="links">${links.map(link).join('')}</p>` : ''}
    ${text.map((p) => `<p>${p}</p>`).join('')}
    ${rows ? `<table><thead>${rows[0]}</thead><tbody>${rows.slice(1).join('')}</tbody></table>` : ''}
    <p><strong>Uses</strong> ${skills.join(', ')}</p>
    ${note ? `<p class="small">${note}</p>` : ''}`;
  $('project-body').scrollTop = 0;
}

function openFromAddress() {
  const id = location.hash.slice(1);
  const project = PROJECTS.find((p) => p.id === id);
  const target = project ? $('project') : ['cv', 'game', 'match'].includes(id) ? $(id) : null;
  for (const dialog of document.querySelectorAll('dialog[open]')) if (dialog !== target) dialog.close('switch');
  if (project) { showProject(project); pick({ project }); }
  if (target && !target.open) { target.style.translate = ''; target.showModal(); }
}
addEventListener('hashchange', openFromAddress);

for (const dialog of document.querySelectorAll('dialog')) {
  dialog.querySelector('.close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => { if (event.target === dialog) dialog.close(); });
  dialog.addEventListener('close', () => {
    if (dialog.returnValue !== 'switch') history.replaceState(null, '', location.pathname + location.search);
    dialog.returnValue = '';
  });

  // Drag a window by its title bar
  const bar = dialog.querySelector('.bar');
  let offset = [0, 0], start = null;
  bar.addEventListener('pointerdown', (event) => {
    if (event.target.closest('.close')) return;
    const [x = 0, y = 0] = dialog.style.translate.split(' ').map((v) => parseFloat(v) || 0);
    offset = [x, y];
    start = [event.clientX, event.clientY];
    bar.setPointerCapture(event.pointerId);
  });
  bar.addEventListener('pointermove', (event) => {
    if (!start) return;
    const limit = [innerWidth / 2, innerHeight / 2];
    const [x, y] = [event.clientX, event.clientY].map((v, i) => Math.max(-limit[i], Math.min(limit[i], offset[i] + v - start[i])));
    dialog.style.translate = `${x}px ${y}px`;
  });
  for (const type of ['pointerup', 'pointercancel']) bar.addEventListener(type, () => { start = null; });
}

// The printed CV has its own list of projects and its own cone
$('cv-projects').innerHTML = PROJECTS.map(({ name, line }) => `<dt>${name}</dt><dd>${line}</dd>`).join('') + `<dt>Skills</dt><dd>${SKILLS.join(', ')}</dd>`;
$('paper-cone').innerHTML = cone.innerHTML.replace('id="bark"', 'id="paper-bark"').replace('id="nut"', 'id="paper-nut"');

pick(picked);
openFromAddress();
