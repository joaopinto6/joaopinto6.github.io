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
    text: [
      'Rescaldo is what Portuguese firefighters call the work that starts when the flames are down. The site replays 13 large fires hour by hour on 3D terrain, with satellite images from before and after, the wind, and how badly each place burned. It also maps every burned area since 1975.',
      'A Python pipeline joins data from satellites, weather archives and official fire records into one small package per fire. The browser draws the rest with Three.js. For the 2025 and 2026 fires, heat seen by Meteosat every 10 minutes fills the gaps between satellite passes. On passes I hid to test it, the overlap with the real fire rose from 41% to 65%.',
      'There’s also a “what if” tool: change the wind or humidity and see how the fire might have spread. It’s for learning, not for predicting.',
    ],
    note: 'Not for emergency use. The code is private.',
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
    id: 'spotify-albumcover', name: 'Spotify album cover', skills: ['JavaScript', 'APIs'],
    line: 'Turns a spare screen into a record sleeve.',
    alt: 'The cover of “Ilusão Crónica” centred on a grey background, above the song’s name',
    text: [
      'It shows the cover of whatever you’re playing on Spotify, as big as it fits, and paints the background to match.',
      'There’s no server: the page logs in to Spotify by itself and checks for a new song every five seconds.',
    ],
    links: [['Open Spotify album cover', 'https://spotify-albumcover.netlify.app/'], github('spotify-albumcover')],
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
