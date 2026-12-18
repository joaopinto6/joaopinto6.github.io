# joaopinto6.github.io

My portfolio. The page is a Fibonacci rectangle, and the projects live on a pine cone: 8 spirals for projects one way, 13 for skills the other, so each of the 104 scales is one project and one skill.

- **Ask my CV** finds the closest of 34 facts (`data/facts.json`), by words and by meaning, and Gemini 3.5 Flash-Lite answers from those only.
- **Hiring?** compares a job description with the same facts, gaps included.
- **Beat my model** is a real drone photo with the real detections from my thesis model.
- **The leaderboard** ranks everyone's best round. Netlify works out the points from the clicks. To delete an entry, open the `scores` store under Data & storage, Blobs.
- **Detector view** is a joke about the above.
- **The visitor counter** counts each browser once. Netlify saves only the total.

## Run it

Needs Node.js 24. There is nothing to install.

```
npm run dev
```

Then open http://localhost:5173. For the AI, copy `.env.example` to `.env`, add a [Google AI Studio](https://aistudio.google.com/apikey) key, and run `npm run embed` once and after every change to the facts. After changing a project, run `npm run pages`, which rewrites the project pages and the sitemap. `npm test` runs the tests.

## Where it runs

GitHub Pages serves the site. Netlify runs `netlify/functions/ai.mjs`, which holds the key (`GEMINI_API_KEY`) and limits each visitor to 15 requests a minute. `netlify/functions/site.mjs` counts visitors and keeps the leaderboard. Their address is in `js/api.js`.
