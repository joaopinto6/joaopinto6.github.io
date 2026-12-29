// The cone has 8 spirals one way and 13 the other. Because 8 and 13 share no factor,
// each of its 104 scales is exactly one project (n mod 8) with one skill (n mod 13).
export const SKILLS = ['Python', 'JavaScript', 'TypeScript', 'Go', 'React', 'Computer vision', 'LLMs', 'Serverless', 'Data storage', 'Raspberry Pi', 'APIs', 'Installable apps', 'Automated tests'];

const github = (repo) => ['Code on GitHub', `https://github.com/joaopinto6/${repo}`];

export const PROJECTS = [
  {
    id: 'florpinea', name: 'FlorPinea', skills: ['Python', 'JavaScript', 'Computer vision', 'APIs'],
    line: 'Counts young pine cones in drone photos.',
    alt: 'A stone pine seen from above, with its outline and 80 detected cones marked',
    text: [
      'Stone pine cones take about three years to mature. Counting the young ones from the air tells a grower how big a harvest will be, years ahead. This was my master’s thesis, and then a web app.',
      'The hard part is size: a cone is about 25 pixels wide in a 5472 × 3648 photo. I fine-tuned YOLOv8 and ran it over 640-pixel tiles, so the cones never get shrunk away.',
    ],
    table: [['Method', 'F1-score'], ['OpenCV, no learning', '0.449'], ['YOLOv8 Nano', '0.987'], ['YOLOv8 Small', '0.989']],
    note: 'YOLO scores are from 9 test photos kept out of training. The OpenCV score is over the whole set. The app’s code is private.',
    links: [['Thesis code', 'https://github.com/joaopinto6/pine-cone-detection'], ['Read the thesis (PDF)', 'https://github.com/joaopinto6/pine-cone-detection/blob/main/joao-pinto-dissertacao.pdf'], ['Play against the model', '#game']],
  },
  {
    id: 'burlometro', name: 'Burlómetro', skills: ['JavaScript', 'LLMs', 'Serverless', 'Data storage', 'APIs', 'Installable apps', 'Automated tests'],
    line: 'Tells you if a message looks like a scam.',
    alt: 'Burlómetro’s home page, asking “Será burla?” above a box to paste a message',
    text: [
      'Paste a suspicious message, or a screenshot of one, and it says how likely it is to be a scam and why. It’s free, in Portuguese, and needs no account.',
      'Screenshots are read inside the browser, so the image never leaves the phone. Gemini does the judging, behind a small server function that hides the key and shares out the daily quota.',
    ],
    links: [['Open Burlómetro', 'https://burlometro.netlify.app/'], github('burlometro')],
  },
  {
    id: 'bubble-todo', name: 'Bubble TODO', skills: ['JavaScript', 'Go', 'Data storage', 'Raspberry Pi', 'APIs', 'Installable apps', 'Automated tests'],
    line: 'My paper TODO page, on a 2012 Raspberry Pi.',
    alt: 'Hand-drawn bubbles in blue pen, with arrows to their tasks',
    text: [
      'I plan on paper: a bubble per project, arrows to its tasks. This is that page as an app, wobbly lines included.',
      'It’s a single Go program with SQLite, using about 10 MB of memory on the first Raspberry Pi. My phone reaches it over a private network and keeps the last page when offline.',
    ],
    note: 'The code is private. The tasks in the picture are made up.',
    links: [],
  },
  {
    id: 'rescaldo', name: 'Rescaldo', skills: ['Python', 'TypeScript', 'React', 'APIs', 'Automated tests'],
    line: 'Portugal’s big wildfires, replayed in 3D.',
    alt: 'A 3D map of Portugal with every burned area since 1975 in red, and markers on the large fires',
    video: 'video/rescaldo.mp4',
    text: [
      'Rescaldo is what Portuguese firefighters call the work that starts when the flames are down. The site replays 13 large fires hour by hour on 3D terrain, with satellite images from before and after, the wind, and how badly each place burned. It also maps every burned area since 1975.',
      'A Python pipeline joins data from satellites, weather archives and official fire records into one small package per fire. The browser draws the rest with Three.js. For the 2025 and 2026 fires, heat seen by Meteosat every 10 minutes fills the gaps between satellite passes. On passes I hid to test it, the overlap with the real fire rose from 41% to 65%.',
      'There’s also a “what if” tool: change the wind or humidity and see how the fire might have spread. It’s for learning, not for predicting.',
    ],
    note: 'The video is in Portuguese. Not for emergency use. The code is private.',
    links: [['Open Rescaldo', 'https://rescaldo.netlify.app/']],
  },
  {
    id: 'wordoftheday', name: 'Palavra do Dia', skills: ['Python', 'JavaScript', 'Serverless', 'Data storage', 'Raspberry Pi', 'APIs'],
    line: 'A new Portuguese word by email each morning.',
    alt: 'A grid of cards, each with a Portuguese word, its syllables and its type',
    text: [
      'The site shows the latest words of the day from the Priberam dictionary. Subscribers also get one by email.',
      'The emails are sent by a Python script on a Raspberry Pi at home, which reads the subscriber list from Supabase.',
    ],
    links: [['Open Palavra do Dia', 'https://palavradodia-priberam.netlify.app/'], github('wordoftheday')],
  },
  {
    id: 'cinema-tagus', name: 'Cinema Tagus', skills: ['JavaScript', 'Serverless', 'Data storage', 'APIs'],
    line: 'Film suggestions for the club I founded.',
    alt: 'A wall of film posters, some taped over with “Filme visto”, below a search box',
    text: [
      'I founded the cinema club on the Taguspark campus. Here students could search for a film and add it to the list of suggestions.',
      'Films come from the TMDB API. The list started in a Google Sheet and now lives in Netlify’s storage, with 154 suggestions carried over.',
    ],
    links: [['Open Cinema Tagus', 'https://cinema-tagus.netlify.app/'], github('cinema-tagus')],
  },
  {
    id: 'atalaia', name: 'Atalaia', skills: ['Python', 'JavaScript', 'Computer vision', 'Data storage', 'Raspberry Pi', 'APIs', 'Installable apps', 'Automated tests'],
    line: 'A camera that counts a viewpoint’s visitors and watches for fire and smoke.',
    alt: 'A drawing of a round stone viewpoint, where a camera counts three visitors',
    video: 'video/atalaia.mp4',
    text: [
      'A friend and I are building this for parish councils. The first one is running at the Miradouro da Liberdade in Lavacolhos, near Fundão, where we installed it in December 2026 and are testing it with the parish.',
      'A 4-megapixel camera is wired to a Raspberry Pi 5 with a Hailo-8 AI chip. The Pi finds people and counts visits by itself, on site. Visitors scan a QR code to take a souvenir photo, with a button or a thumbs up, or to explore the viewpoint in 3D. The parish sees it all in an app on the phone: live view, busiest hours, a heatmap and reports.',
      'It also watches the landscape for fire and smoke. When it sees something, the parish gets an alert on the phone with the picture, so a person can check if it’s real.',
      'The hard part is counting people and not detections. Someone who walks behind the stone wall comes back as a “new” person, so visits are pieced together from time, the single entrance and how each person looks. That description is erased after a day or two.',
    ],
    footage: {
      video: 'video/miradouro.mp4', poster: 'img/miradouro.webp',
      alt: 'A week of visitors at the viewpoint in 30 seconds, drawn as coloured silhouettes, with a running count',
      text: 'Real footage from the viewpoint, <a href="https://www.facebook.com/reel/2374453826821137/" target="_blank" rel="noopener">shared by the parish on Facebook</a>:',
    },
    note: 'The first video is in Portuguese, uses example numbers and shows the finished product. The code is private.',
    links: [],
  },
  {
    id: 'custom-termo', name: 'Custom Termo', skills: ['JavaScript', 'Serverless', 'Data storage', 'APIs', 'Automated tests'],
    line: 'Wordle, but you pick the word.',
    alt: 'A word game board where the third guess, PINHAO, is all green',
    text: [
      'Choose a secret word of 2 to 12 letters, add a hint, and send the link to a friend. They get six tries, and can share the result without giving the word away.',
      'Guesses are checked on the server, so the word can’t be found in the page. Accents don’t count, and unfinished games are still there after a reload.',
    ],
    links: [['Open Custom Termo', 'https://custom-termo.netlify.app/'], github('custom-termo')],
  },
];

// "root" is "/" on pages that are not the home page. "playsinline" stops iPhones from going full screen.
const player = (src, poster, alt, root) => `<video class="shot" controls playsinline preload="none" poster="${root}${poster}" width="960" height="540" aria-label="${alt}" data-see="video 0.95"><source src="${root}${src}" type="video/mp4"></video>`;

// The picture at the top of a project, or its video
export const picture = ({ id, alt, video }, root = '') => (video
  ? player(video, `img/${id}.webp`, alt, root)
  : `<img class="shot" src="${root}img/${id}.webp" width="960" height="600" alt="${alt}" data-see="screenshot 0.95">`);

// A second video, further down
export const footage = ({ footage: extra }, root = '') => (extra ? `<p>${extra.text}</p>\n    ${player(extra.video, extra.poster, extra.alt, root)}` : '');
