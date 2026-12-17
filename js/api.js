// The Gemini key and the visitor count can't live on GitHub Pages, so Netlify functions hold them.
export const API = location.hostname.endsWith('github.io') ? 'https://joaopinto6-portfolio.netlify.app' : '';
