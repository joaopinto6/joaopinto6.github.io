// Writes the pages search engines read: one per project, from js/projects.js, plus the project list in
// index.html and the sitemap. Run "npm run pages" after changing a project.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { PROJECTS, SKILLS, facebookVideo, picture } from '../js/projects.js';

const SITE = 'https://joaopinto6.github.io';
const escape = (text) => text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const link = ([label, url]) => `<a href="${url.startsWith('#') ? `/${url}` : url}"${url.startsWith('http') ? ' target="_blank" rel="noopener"' : ''}>${label}</a>`;

function projectPage(project) {
  const { id, name, line, text, table, note, links, skills, facebook } = project;
  const url = `${SITE}/projects/${id}/`;
  const title = `${name}, by João Mey Pinto`;
  const description = `${line} ${text[0]}`.slice(0, 155).replace(/\s+\S*$/, '…');
  const code = links.find(([, address]) => address.includes('github.com'))?.[1];
  const data = {
    '@context': 'https://schema.org',
    '@type': code ? 'SoftwareSourceCode' : 'CreativeWork',
    name, url, description: line, image: `${SITE}/img/${id}.webp`, keywords: skills.join(', '),
    author: { '@type': 'Person', '@id': `${SITE}/#joao`, name: 'João Mey Pinto', url: `${SITE}/` },
    ...(code && { codeRepository: code.replace(/\/blob\/.*/, '') }),
  };
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escape(title)}</title>
<meta name="description" content="${escape(description)}">
<link rel="canonical" href="${url}">
<meta property="og:title" content="${escape(title)}">
<meta property="og:description" content="${escape(line)}">
<meta property="og:image" content="${SITE}/img/${id}.webp">
<meta property="og:url" content="${url}">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>
<link rel="icon" href="/img/icon.svg" type="image/svg+xml">
<link rel="stylesheet" href="/style.css">
${facebook ? '<script type="module" src="/js/embed.js"></script>' : ''}
</head>
<body class="document">
<main class="window">
  <div class="bar"><a href="/">João Mey Pinto</a></div>
  <article class="body">
    <h1>${name}</h1>
    <p>${line}</p>
    ${picture(project, '/')}
    ${links.length ? `<p class="links">${links.map(link).join('')}</p>` : ''}
    ${text.map((p) => `<p>${p}</p>`).join('\n    ')}
    ${facebookVideo(project)}
    ${table ? `<table><thead><tr>${table[0].map((c) => `<th scope="col">${c}</th>`).join('')}</tr></thead><tbody>${table.slice(1).map((row) => `<tr>${row.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>` : ''}
    <p><strong>Uses</strong> ${skills.join(', ')}</p>
    ${note ? `<p class="small">${note}</p>` : ''}
    <h2>More by João</h2>
    <p>João Mey Pinto is a software and AI engineer in Lisbon. <a href="/">See the whole portfolio</a> or <a href="/#cv">read the CV</a>.</p>
    <ul class="more">
      ${PROJECTS.filter((p) => p.id !== id).map((p) => `<li><a href="/projects/${p.id}/">${p.name}</a>: ${p.line}</li>`).join('\n      ')}
    </ul>
  </article>
</main>
</body>
</html>
`.replace(/^ *\n/gm, '');
}

// Every file this script owns, as { path: content }
export async function pages() {
  const files = Object.fromEntries(PROJECTS.map((p) => [`projects/${p.id}/index.html`, projectPage(p)]));
  const list = `${PROJECTS.map((p) => `        <dt><a href="/projects/${p.id}/">${p.name}</a></dt><dd>${p.line}</dd>`).join('\n')}\n        <dt>Skills</dt><dd>${SKILLS.join(', ')}</dd>`;
  const home = (await readFile('index.html', 'utf8')).replace(/\r\n/g, '\n');
  files['index.html'] = home.replace(/(<dl id="cv-projects">)[\s\S]*?(<\/dl>)/, (_, start, end) => `${start}\n${list}\n      ${end}`);
  const alternates = `<xhtml:link rel="alternate" hreflang="en" href="${SITE}/"/><xhtml:link rel="alternate" hreflang="pt" href="${SITE}/pt/"/>`;
  files['sitemap.xml'] = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
  <url><loc>${SITE}/</loc>${alternates}</url>
  <url><loc>${SITE}/pt/</loc>${alternates}</url>
${PROJECTS.map((p) => `  <url><loc>${SITE}/projects/${p.id}/</loc></url>`).join('\n')}
</urlset>
`;
  return files;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  for (const [path, content] of Object.entries(await pages())) {
    if (path.includes('/')) await mkdir(path.slice(0, path.lastIndexOf('/')), { recursive: true });
    await writeFile(path, content);
  }
  console.log('Pages written.');
}
