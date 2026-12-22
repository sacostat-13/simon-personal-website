/* All words on the site live here, in English (en) and Spanish (es).
   Each page has: art (drawing key), item(s) collected on arrival, go (choice targets),
   and per language: ch (chapter label), t (title), lede, body (HTML) and c (choice labels, same order as go). */

const S = 'fill="none" stroke="#1d1838" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"';

export const ART = {
  desk: `<svg viewBox="0 0 320 200"><g ${S}><rect x="40" y="40" width="90" height="62" rx="6" fill="#efece4"/><rect x="140" y="30" width="110" height="72" rx="6" fill="#efece4"/><path d="M85 102v14M195 102v14M20 124h280M40 124v60M280 124v60"/><g stroke="#5b43d6"><path d="M152 46h40M152 58h70M152 70h55M152 82h30"/></g><path d="M54 56h30M54 68h50M54 80h20" stroke="#ff5a6e"/></g><rect x="258" y="42" width="26" height="24" rx="3" fill="#ffcf4d" transform="rotate(6 271 54)"/><rect x="266" y="74" width="26" height="24" rx="3" fill="#ff5a6e" transform="rotate(-5 279 86)"/><rect x="12" y="60" width="24" height="22" rx="3" fill="#5b43d6" transform="rotate(-8 24 71)"/><circle cx="230" cy="112" r="9" fill="#ff5a6e"/></svg>`,
  twin: `<svg viewBox="0 0 320 200"><g ${S}><rect x="24" y="40" width="130" height="100" rx="10" fill="#efece4"/><path d="M24 62h130"/><path d="M70 86l-16 16 16 16M108 86l16 16-16 16M96 82l-14 40" stroke="#5b43d6"/><circle cx="240" cy="90" r="50" fill="#efece4"/><path d="M240 50a40 40 0 1 1-38 28" stroke="#ff5a6e"/><path d="M196 66l6 12 12-6" stroke="#ff5a6e"/></g><circle cx="38" cy="51" r="4" fill="#ff5a6e"/><circle cx="50" cy="51" r="4" fill="#ffcf4d"/><path d="M160 170h0" /><path d="M150 168q10-14 20 0" fill="none" stroke="#1d1838" stroke-width="3" stroke-linecap="round"/><circle cx="160" cy="150" r="9" fill="#ffcf4d" stroke="#1d1838" stroke-width="3"/><path d="M89 140v20h62M240 140v20h-70" fill="none" stroke="#1d1838" stroke-width="2.5" stroke-dasharray="4 6" stroke-linecap="round"/></svg>`,
  code: `<svg viewBox="0 0 320 200"><g ${S}><rect x="50" y="26" width="220" height="136" rx="10" fill="#efece4"/><path d="M50 50h220M96 50v112"/><path d="M64 68h18M64 84h14M64 100h18M64 116h12"/><path d="M112 70h44M128 88h70M128 106h38M112 142h30" stroke="#5b43d6"/><path d="M168 70h36M180 106h54" stroke="#ff5a6e"/><path d="M128 124h56" stroke="#ffcf4d"/><path d="M196 116v16"/><path d="M30 180h260"/></g><circle cx="64" cy="38" r="4" fill="#ff5a6e"/><circle cx="77" cy="38" r="4" fill="#ffcf4d"/><circle cx="90" cy="38" r="4" fill="#5b43d6"/></svg>`,
  tools: `<svg viewBox="0 0 320 200"><g ${S}><path d="M30 120h260v44H30z" fill="#efece4"/><path d="M60 120V90l20-20 20 20v30" fill="#ffcf4d"/><path d="M140 120V60" stroke-width="8" stroke="#5b43d6"/><circle cx="140" cy="52" r="14" fill="#fff"/><path d="M190 120l30-70 30 70" fill="#ff5a6e"/><path d="M60 142h40M140 142h60M230 142h30"/></g></svg>`,
  chat: `<svg viewBox="0 0 320 200"><g ${S}><path d="M30 40h150a14 14 0 0 1 14 14v50a14 14 0 0 1-14 14H80l-30 26v-26H30a14 14 0 0 1-14-14V54a14 14 0 0 1 14-14z" fill="#efece4"/><path d="M140 96h140a14 14 0 0 1 14 14v40a14 14 0 0 1-14 14h-14v22l-26-22H140a14 14 0 0 1-14-14v-40a14 14 0 0 1 14-14z" fill="#5b43d6"/><path d="M40 66h110M40 86h70"/><path d="M150 120h110M150 140h60" stroke="#fff"/></g><circle cx="276" cy="40" r="10" fill="#ff5a6e"/></svg>`,
  tower: `<svg viewBox="0 0 320 200"><g ${S}>${[0,1,2,3,4,5,6,7].map(i => `<rect x="${40+i*30}" y="${170-(i+1)*17}" width="22" height="${(i+1)*17}" rx="3" fill="${['#5b43d6','#efece4','#ffcf4d'][i%3]}"/>`).join('')}<path d="M24 172h272"/></g><text x="40" y="190" font-family="Literata,serif" font-size="13" fill="#5b5578">2014</text><text x="246" y="190" font-family="Literata,serif" font-size="13" fill="#5b5578">2022</text></svg>`,
  globe: `<svg viewBox="0 0 320 200"><g ${S}><circle cx="160" cy="100" r="70" fill="#efece4"/><path d="M90 100h140M160 30c-30 30-30 110 0 140M160 30c30 30 30 110 0 140M104 60h112M104 140h112"/></g><g fill="#ff5a6e"><circle cx="122" cy="74" r="8"/><circle cx="206" cy="118" r="8"/><circle cx="150" cy="150" r="8"/></g><path d="M122 74Q170 40 206 118T150 150" fill="none" stroke="#5b43d6" stroke-width="2.5" stroke-dasharray="6 6"/></svg>`,
  moon: `<svg viewBox="0 0 320 200"><g ${S}><path d="M110 180V70a50 50 0 0 1 100 0v110" fill="#5b43d6"/><path d="M128 180V76a32 32 0 0 1 64 0v104" fill="#efece4"/><circle cx="178" cy="132" r="4" fill="#1d1838"/><path d="M60 180h200"/></g><path d="M262 30a22 22 0 1 0 18 34 18 18 0 1 1-18-34z" fill="#ffcf4d"/><g fill="#ffcf4d"><circle cx="50" cy="40" r="3"/><circle cx="80" cy="70" r="2"/><circle cx="240" cy="100" r="2.5"/></g></svg>`,
  book: `<svg viewBox="0 0 320 200"><g ${S}><path d="M40 60c40-14 80-12 120 10 40-22 80-24 120-10v110c-40-14-80-12-120 10-40-22-80-24-120-10z" fill="#efece4"/><path d="M160 70v110"/><path d="M64 88h70M64 106h60M186 88h70M186 106h50"/></g><path d="M160 54l6 14 15 1-12 9 4 15-13-8-13 8 4-15-12-9 15-1z" fill="#ffcf4d" stroke="#1d1838" stroke-width="2"/><circle cx="110" cy="140" r="8" fill="#ff5a6e"/><circle cx="212" cy="140" r="8" fill="#5b43d6"/></svg>`,
  gate: `<svg viewBox="0 0 320 200"><g ${S}><path d="M30 90l60-40 60 40v80H30z" fill="#efece4"/><path d="M170 90l60-40 60 40v80H170z" fill="#efece4"/><path d="M60 170v-40h30v40M200 170v-40h30v40"/><path d="M150 120h20" stroke-width="6" stroke="#ff5a6e"/><path d="M10 170h300"/></g><rect x="138" y="140" width="44" height="30" rx="4" fill="#5b43d6"/><circle cx="160" cy="155" r="5" fill="#ffcf4d"/></svg>`,
  letter: `<svg viewBox="0 0 320 200"><g ${S}><rect x="60" y="50" width="200" height="120" rx="8" fill="#efece4"/><path d="M60 58l100 66 100-66"/></g><circle cx="160" cy="132" r="18" fill="#ff5a6e"/><path d="M152 132l6 6 10-12" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path d="M250 20c-30 20-40 40-44 64l10-4c6-20 18-40 34-60z" fill="#5b43d6"/></svg>`,
  nook: `<svg viewBox="0 0 320 200"><g ${S}><path d="M60 180V40h200v140" fill="#efece4"/><path d="M60 90h200M60 135h200"/>${[[72,52,14,'#ff5a6e'],[88,46,12,'#5b43d6'],[102,56,16,'#ffcf4d'],[150,50,14,'#5b43d6'],[166,58,12,'#ff5a6e'],[80,100,14,'#ffcf4d'],[96,96,16,'#ff5a6e'],[200,98,14,'#5b43d6'],[216,104,12,'#ffcf4d']].map(([x,y,w,c]) => `<rect x="${x}" y="${y}" width="${w}" height="${(y<90?90:135)-y}" fill="${c}"/>`).join('')}<path d="M110 180c0-26 20-34 40-34s40 8 40 34" fill="#ff5a6e"/></g><path d="M236 150c8-14 22-14 30 0" fill="none" stroke="#ffcf4d" stroke-width="3"/><circle cx="251" cy="146" r="6" fill="#ffcf4d"/></svg>`
};

const roles = a => `<div class="roles">${a.map(([y, h, p]) => `<div class="role"><span class="yr">${y}</span><h3>${h}</h3><p>${p}</p></div>`).join('')}</div>`;
const tl = a => `<div class="tl">${a.map(([y, r, w], i) => `<div style="--i:${i}"><span>${y}</span><em style="--w:${w}%;--i:${i}">${r}</em></div>`).join('')}</div>`;

export const UI = {
  en: {
    coverSmall: 'A choose-your-own-career adventure',
    coverTitle: 'The Many Paths of Simon Acosta Torres',
    coverText: 'Engineering leader who helps teams ship. 10+ years building web products, now focused on Delivery Management and Scrum. You decide what happens next.',
    open: 'Open the book',
    endpaper: 'This book belongs to whoever reads it',
    satchel: 'Satchel', satchelTitle: 'Your satchel',
    satchelText: 'Things you pick up as you read. Find them all and something might happen.',
    satchelDone: 'You found everything. A hidden door has opened.',
    notFound: 'Not found yet', keepReading: 'Keep reading\u2026',
    found: 'You found', unlocked: 'A hidden door creaks open\u2026',
    cheat: 'Cheat code accepted. Your satchel is full and the hidden door is open.',
    enterSecret: 'Enter the secret room',
    whatDo: 'What do you do?', prev: '\u2190 Previous page', fate: 'Let fate decide', restart: '\u21ba Start a new path', read: 'read',
    end: 'The end',
    endText: 'You\u2019ve reached the last page of this path. If any chapter sounded like something your team needs, Simon would like to hear from you.',
    linkedin: 'Write to Simon on LinkedIn \u2197',
    pagesRead: 'pages read', thingsFound: 'things found',
    missed: 'Pages you haven\u2019t turned yet',
    allRead: '<strong>You read every page.</strong> That\u2019s more attention than most resumes get. Thank you.',
    secretHint: 'Your satchel is full. Something behind the bookshelf just clicked.',
    footer: 'Built as a gamebook. Keys 1 to 4 pick a choice, Backspace turns back.',
    facts: ['Open to Delivery Manager and Scrum Master roles', 'Developer + Scrum Master', '10+ years building for the web', 'Costa Rica, working remote'],
    hurry: 'In a hurry? Read the 30-second version',
    aiBadge: ['Unapologetically built with the help of AI', 'Simon + Claude'],
    tldr: '30-second version',
    summary: {
      title: 'Simon in 30 seconds',
      lead: 'An engineering leader who helps teams deliver. After 10+ years building web products for global brands, he moved from writing the code to running the process around it.',
      rows: [
        ['Looking for', 'Delivery Manager and Scrum Master roles, helping cross-functional squads ship high-quality software predictably.'],
        ['What he does', 'Sprint planning, backlog refinement, stand-ups and retros, surfacing risks early, keeping Product and Engineering aligned.'],
        ['Hands-on experience', 'React, Angular, Node.js, GraphQL, accessibility. Enough to challenge an estimate and untangle a blocker.'],
        ['Career', 'IBM, from developer to tech lead (2014\u20132022) \u00b7 PGD, front-end developer to Experience Technology Architect (2022\u2013) \u00b7 Mozilla, Web Development Tech Manager (2024\u2013)'],
        ['Personal projects', 'The Books Oracle (AI reading companion) and ServiVecino Acceso (condominium access), both end to end.'],
        ['Education', 'Informatics Engineering, ULACIT']
      ],
      start: 'Read the adventure instead', contact: 'Talk to Simon on LinkedIn \u2197', close: 'Close'
    },
    play: 'Click to play', playTouch: 'Tap to play',
    pickTool: '\u2190 pick one', studyHint: 'Click anything in the room.', studyHintTouch: 'Tap anything in the room. Whatever glows is still waiting to be found.', studyCount: 'Discovered', studyAll: 'You know Simon\u2019s study by heart now.', close: 'Close satchel', title: 'The Many Paths of Simon Acosta Torres'
  },
  es: {
    coverSmall: 'Una aventura de carrera donde t\u00fa eliges',
    coverTitle: 'Los muchos caminos de Simon Acosta Torres',
    coverText: 'L\u00edder de ingenier\u00eda que ayuda a los equipos a entregar. M\u00e1s de 10 a\u00f1os construyendo productos web, hoy enfocado en Delivery Management y Scrum. T\u00fa decides qu\u00e9 pasa despu\u00e9s.',
    open: 'Abrir el libro',
    endpaper: 'Este libro pertenece a quien lo lea',
    satchel: 'Morral', satchelTitle: 'Tu morral',
    satchelText: 'Cosas que recoges mientras lees. Encu\u00e9ntralas todas y quiz\u00e1s pase algo.',
    satchelDone: 'Encontraste todo. Se abri\u00f3 una puerta escondida.',
    notFound: 'A\u00fan no encontrado', keepReading: 'Sigue leyendo\u2026',
    found: 'Encontraste', unlocked: 'Una puerta escondida se abre\u2026',
    cheat: 'Truco aceptado. Tu morral est\u00e1 lleno y la puerta escondida est\u00e1 abierta.',
    enterSecret: 'Entrar al cuarto secreto',
    whatDo: '\u00bfQu\u00e9 haces?', prev: '\u2190 P\u00e1gina anterior', fate: 'Que decida el destino', restart: '\u21ba Empezar otro camino', read: 'le\u00eddo',
    end: 'Fin',
    endText: 'Llegaste a la \u00faltima p\u00e1gina de este camino. Si alg\u00fan cap\u00edtulo son\u00f3 a lo que tu equipo necesita, a Simon le encantar\u00eda saber de ti.',
    linkedin: 'Escr\u00edbele a Simon en LinkedIn \u2197',
    pagesRead: 'p\u00e1ginas le\u00eddas', thingsFound: 'objetos encontrados',
    missed: 'P\u00e1ginas que a\u00fan no has le\u00eddo',
    allRead: '<strong>Le\u00edste todas las p\u00e1ginas.</strong> Eso es m\u00e1s atenci\u00f3n de la que recibe cualquier CV. Gracias.',
    secretHint: 'Tu morral est\u00e1 lleno. Algo detr\u00e1s del librero acaba de hacer clic.',
    footer: 'Hecho como un librojuego. Las teclas 1 a 4 eligen, Backspace regresa.',
    facts: ['Abierto a roles de Delivery Manager y Scrum Master', 'Desarrollador + Scrum Master', 'M\u00e1s de 10 a\u00f1os construyendo para la web', 'Costa Rica, trabajo remoto'],
    hurry: '\u00bfCon prisa? Lee la versi\u00f3n de 30 segundos',
    aiBadge: ['Hecho con ayuda de IA, y sin pedir perd\u00f3n', 'Simon + Claude'],
    tldr: 'Versi\u00f3n de 30 segundos',
    summary: {
      title: 'Simon en 30 segundos',
      lead: 'Un l\u00edder de ingenier\u00eda que ayuda a los equipos a entregar. Despu\u00e9s de m\u00e1s de 10 a\u00f1os construyendo productos web para marcas globales, dej\u00f3 de escribir el c\u00f3digo para dirigir el proceso alrededor de \u00e9l.',
      rows: [
        ['Busca', 'Roles de Delivery Manager y Scrum Master, para ayudar a squads multidisciplinarios a entregar software de calidad de forma predecible.'],
        ['Qu\u00e9 hace', 'Planificaci\u00f3n de sprints, refinamiento de backlog, dailies y retros, detectar riesgos temprano y mantener alineados a Producto e Ingenier\u00eda.'],
        ['Experiencia pr\u00e1ctica', 'React, Angular, Node.js, GraphQL, accesibilidad. Lo suficiente para cuestionar una estimaci\u00f3n y destrabar un bloqueo.'],
        ['Carrera', 'IBM, de desarrollador a l\u00edder t\u00e9cnico (2014\u20132022) \u00b7 PGD, de front-end developer a Experience Technology Architect (2022\u2013) \u00b7 Mozilla, Web Development Tech Manager (2024\u2013)'],
        ['Proyectos personales', 'The Books Oracle (compa\u00f1ero de lectura con IA) y ServiVecino Acceso (acceso a condominios), ambos de punta a punta.'],
        ['Educaci\u00f3n', 'Ingenier\u00eda Inform\u00e1tica, ULACIT']
      ],
      start: 'Mejor leer la aventura', contact: 'Hablar con Simon en LinkedIn \u2197', close: 'Cerrar'
    },
    play: 'Clic para jugar', playTouch: 'Toca para jugar',
    pickTool: '\u2190 elige una', studyHint: 'Dale clic a cualquier cosa del cuarto.', studyHintTouch: 'Toca cualquier cosa del cuarto. Lo que brilla todav\u00eda no lo has descubierto.', studyCount: 'Descubiertos', studyAll: 'Ya te sabes de memoria el estudio de Simon.', close: 'Cerrar morral', title: 'Los muchos caminos de Simon Acosta Torres'
  }
};

/* the Konami code: key as KeyboardEvent.key (letters lower-cased), glyph to show */
export const KONAMI = [
  ['ArrowUp', '\u2191'], ['ArrowUp', '\u2191'], ['ArrowDown', '\u2193'], ['ArrowDown', '\u2193'],
  ['ArrowLeft', '\u2190'], ['ArrowRight', '\u2192'], ['ArrowLeft', '\u2190'], ['ArrowRight', '\u2192'],
  ['b', 'B'], ['a', 'A'],
].map(([key, g]) => ({ key, g }));

export const ITEMS = {
  map:     { g: 'M', en: ['A map of the room', '10+ years building web products for global brands.'], es: ['Un mapa del cuarto', 'M\u00e1s de 10 a\u00f1os construyendo productos web para marcas globales.'] },
  twin:    { g: '2', en: ['Two toolkits', 'Developer craft and Scrum Master practice, used together.'], es: ['Dos cajas de herramientas', 'Oficio de desarrollador y pr\u00e1ctica de Scrum Master, usados juntos.'] },
  compass: { g: 'S', en: ['Scrum compass', 'Sprints, backlogs, stand-ups, retros, risk and alignment.'], es: ['Br\u00fajula Scrum', 'Sprints, backlogs, dailies, retros, riesgos y alineaci\u00f3n.'] },
  belt:    { g: 'T', en: ['Well-worn toolbelt', 'React, Angular, Node.js, GraphQL and friends.'], es: ['Cintur\u00f3n de herramientas gastado', 'React, Angular, Node.js, GraphQL y compa\u00f1\u00eda.'] },
  headset: { g: 'H', en: ['Old support headset', 'Years of translating tech for real people.'], es: ['Viejos aud\u00edfonos de soporte', 'A\u00f1os traduciendo tecnolog\u00eda para personas reales.'] },
  diploma: { g: 'U', en: ['ULACIT diploma', 'Bachelor in Informatics Engineering, 2011 to 2018.'], es: ['Diploma de ULACIT', 'Bachillerato en Ingenier\u00eda Inform\u00e1tica, 2011 a 2018.'] },
  stack:   { g: '8', en: ['Eight IBM badges', 'Eight years, six roles, from wiki developer to tech lead.'], es: ['Ocho gafetes de IBM', 'Ocho a\u00f1os, seis roles, de wiki developer a l\u00edder t\u00e9cnico.'] },
  brush:   { g: 'A', en: ['Architect\u2019s brush', 'Complex designs turned into fast, accessible web apps.'], es: ['Pincel de arquitecto', 'Dise\u00f1os complejos convertidos en apps web r\u00e1pidas y accesibles.'] },
  oracle:  { g: 'O', en: ['The Oracle\u2019s bookmark', 'A reading companion built solo, with Claude inside.'], es: ['El separador del Or\u00e1culo', 'Un compa\u00f1ero de lectura hecho en solitario, con Claude adentro.'] },
  key:     { g: 'K', en: ['Gate key', 'ServiVecino Acceso, running at a real condominium.'], es: ['Llave del port\u00f3n', 'ServiVecino Acceso, funcionando en un condominio real.'] },
  quill:   { g: 'Q', en: ['A quill', 'For writing to Simon. Use it.'], es: ['Una pluma', 'Para escribirle a Simon. \u00dasala.'] }
};

/* The secret study (nook page). Every object is clickable.
   kind: book (on the shelf), game (cartridge by the TV), or a named object. */
export const STUDY = [
  { id: 'tv', kind: 'tv',
    en: ['The old CRT', 'Video games, specifically RPGs. Long stories where your party and your choices matter. Try the cartridges next to it, or play the boss battle on the screen.'],
    es: ['La tele vieja', 'Videojuegos, espec\u00edficamente los RPG. Historias largas donde tu party y tus decisiones importan. Prueba los cartuchos de al lado, o juega la batalla contra el jefe en la pantalla.'] },
  { id: 'ct', kind: 'game', c: '#ff5a6e', tag: 'CT',
    en: ['Chrono Trigger', 'Time travel and many possible endings. A choose-your-own-adventure fan was always going to love this one.'],
    es: ['Chrono Trigger', 'Viajes en el tiempo y muchos finales posibles. Un fan de elige tu propia aventura iba a amarlo s\u00ed o s\u00ed.'] },
  { id: 'xg', kind: 'game', c: '#5b43d6', tag: 'XG',
    en: ['Xenogears', 'Giant robots and very big philosophical questions.'],
    es: ['Xenogears', 'Robots gigantes y preguntas filos\u00f3ficas muy grandes.'] },
  { id: 'ff9', kind: 'game', c: '#ffcf4d', tag: 'IX',
    en: ['Final Fantasy IX', 'A love letter to the classic Final Fantasy games.'],
    es: ['Final Fantasy IX', 'Una carta de amor a los Final Fantasy cl\u00e1sicos.'] },
  { id: 'cartero', kind: 'book', c: '#ff5a6e', h: 128,
    en: ['El cartero trae domingo', 'On the favourites shelf, right at the front.'],
    es: ['El cartero trae domingo', 'En el estante de favoritos, bien adelante.'] },
  { id: 'christie', kind: 'book', c: '#1d1838', h: 138,
    en: ['And Then There Were None', 'Agatha Christie. Ten strangers, one island, and the classic mystery everybody should read once.'],
    es: ['Y no qued\u00f3 ninguno', 'Agatha Christie. Diez desconocidos, una isla y el misterio cl\u00e1sico que todo el mundo deber\u00eda leer una vez.'] },
  { id: 'eyes', kind: 'book', c: '#e8452c', h: 122,
    en: ['Eyes Are the Best Part', 'Monika Kim. Literary horror that is exactly as unsettling as the title promises.'],
    es: ['Eyes Are the Best Part', 'Monika Kim. Horror literario tan inquietante como promete el t\u00edtulo.'] },
  { id: 'loteria', kind: 'book', c: '#ffcf4d', h: 112,
    en: ['La loter\u00eda', 'Another favourite. Proof that the shelf is not only fantasy.'],
    es: ['La loter\u00eda', 'Otro favorito. Prueba de que el estante no es solo fantas\u00eda.'] },
  { id: 'asimov', kind: 'book', c: '#4fc1c6', h: 132,
    en: ['Isaac Asimov', 'Classic science fiction: robots, empires and very long timelines.'],
    es: ['Isaac Asimov', 'Ciencia ficci\u00f3n cl\u00e1sica: robots, imperios y l\u00edneas de tiempo muy largas.'] },
  { id: 'earthsea', kind: 'book', c: '#5b43d6', h: 120,
    en: ['Earthsea', 'Ursula K. Le Guin. Wizards, true names and a lot of sea.'],
    es: ['Terramar', 'Ursula K. Le Guin. Magos, nombres verdaderos y mucho mar.'] },
  { id: 'historian', kind: 'book', c: '#7a2e3a', h: 140,
    en: ['The Historian', 'Elizabeth Kostova. The Dracula legend, chased through archives and old letters.'],
    es: ['La historiadora', 'Elizabeth Kostova. La leyenda de Dr\u00e1cula, perseguida entre archivos y cartas viejas.'] },
  { id: 'dragon', kind: 'dragon',
    en: ['A small dragon', 'For Robin Hobb\u2019s books, especially the ones with dragons. Handle with care, it bites.'],
    es: ['Un dragoncito', 'Por los libros de Robin Hobb, sobre todo los de dragones. Cuidado, muerde.'] },
  { id: 'd20', kind: 'd20',
    en: ['A d20 behind the DM screen', 'Dungeons & Dragons, from behind the screen: Simon is a Dungeon Master. He builds the world and the players decide what happens. Click again to roll.'],
    es: ['Un d20 detr\u00e1s de la pantalla del DM', 'Dungeons & Dragons, desde detr\u00e1s de la pantalla: Simon es Dungeon Master. \u00c9l arma el mundo y los jugadores deciden qu\u00e9 pasa. Dale clic otra vez para tirar.'],
    roll: { en: 'You rolled', es: 'Sacaste' },
    crit: {
      fail: { en: 'Oh no, you rolled a crit failure! Something bad might happen.', es: '\u00a1Oh no, sacaste una pifia cr\u00edtica! Algo malo podr\u00eda pasar.' },
      win: { en: 'YES, you rolled a crit success! Your day is going to be 20% more awesome.', es: '\u00a1S\u00cd, sacaste un cr\u00edtico! Tu d\u00eda va a ser un 20% m\u00e1s incre\u00edble.' }
    } },
  { id: 'mtg', kind: 'mtg',
    en: ['Magic cards and a deck box', 'Magic: The Gathering, with Garnet, Vivi and Astarion in hand. Building a deck is a lot like building a team: every card needs a role, and the whole thing has to work together.'],
    es: ['Cartas de Magic y una caja de deck', 'Magic: The Gathering, con Garnet, Vivi y Astarion en la mano. Armar un deck se parece mucho a armar un equipo: cada carta necesita un rol y todo tiene que funcionar junto.'] },
  { id: 'xfiles', kind: 'poster',
    en: ['A UFO poster', 'I want to believe. UFOs, The X-Files and late-night mysteries: the truth is out there. Stay in this room a while and keep an eye on the window.'],
    es: ['Un p\u00f3ster de ovnis', 'I want to believe. Ovnis, The X-Files y misterios de madrugada: la verdad est\u00e1 ah\u00ed afuera. Qu\u00e9date un rato en este cuarto y no le quites el ojo a la ventana.'] },
  { id: 'baby', kind: 'baby',
    en: ['A baby\u2019s stacking rings', 'The newest and most important role: dad. Simon loves his baby, and the toys end up everywhere, even on the bookshelf.'],
    es: ['Los aros de un beb\u00e9', 'El rol m\u00e1s nuevo y m\u00e1s importante: pap\u00e1. Simon ama a su beb\u00e9, y los juguetes terminan en todas partes, hasta en el librero.'] },
  { id: 'coffee', kind: 'coffee',
    en: ['A steaming cup of coffee', 'Simon drinks three or four cups a day, so there is always one within reach. This one is still hot.'],
    es: ['Una taza de caf\u00e9 humeante', 'Simon se toma tres o cuatro tazas al d\u00eda, as\u00ed que siempre hay una a mano. Esta todav\u00eda est\u00e1 caliente.'] },
  { id: 'gamebook', kind: 'gamebook',
    en: ['A battered gamebook', 'Choose-your-own-adventure stories, where the reader decides. This whole site started here.'],
    es: ['Un librojuego gastado', 'Historias de elige tu propia aventura, donde el lector decide. Todo este sitio empez\u00f3 aqu\u00ed.'] },
  { id: 'lamp', kind: 'lamp',
    en: ['The reading lamp', 'Click. Better for reading.', 'Click. Mood lighting for horror novels.'],
    es: ['La l\u00e1mpara de lectura', 'Clic. Mejor para leer.', 'Clic. Luz ideal para novelas de terror.'] }
];

export const PAGES = {
  begin: { art: 'desk', item: 'map', go: ['now', 'origins', 'projects', 'contact'],
    en: { ch: 'Chapter 1', t: 'The desk at the edge of the map', lede: 'Every story starts somewhere. This one starts at a desk covered in sticky notes.',
      body: `<p>You push open a door and find a small room lit by two monitors. A man looks up from a sprint board and smiles.</p>
<p class="q">\u201cAh, a visitor. I\u2019m Simon. I spent 10+ years building web products for global brands. These days I\u2019ve moved from writing the code to running the process around it, so the code actually ships.\u201d</p>
<p>Behind him there is a single door, with a hand-written label: \u201cafter hours\u201d.</p>`,
      c: ['Ask what he does today', 'Ask how a support agent became an engineering leader', 'Try the door marked \u201cafter hours\u201d', 'Leave a note and slip out'] },
    es: { ch: 'Cap\u00edtulo 1', t: 'El escritorio al borde del mapa', lede: 'Toda historia empieza en alg\u00fan lugar. Esta empieza en un escritorio lleno de post-its.',
      body: `<p>Empujas una puerta y encuentras un cuarto peque\u00f1o iluminado por dos monitores. Un hombre levanta la vista de un sprint board y sonr\u00ede.</p>
<p class="q">\u201cAh, una visita. Soy Simon. Pas\u00e9 m\u00e1s de 10 a\u00f1os construyendo productos web para marcas globales. Hoy dej\u00e9 de escribir el c\u00f3digo para dirigir el proceso alrededor de \u00e9l, para que ese c\u00f3digo de verdad salga.\u201d</p>
<p>Detr\u00e1s de \u00e9l hay una sola puerta, con una etiqueta escrita a mano: \u201cdespu\u00e9s de horas\u201d.</p>`,
      c: ['Preguntarle a qu\u00e9 se dedica hoy', 'Preguntar c\u00f3mo un agente de soporte termin\u00f3 liderando ingenier\u00eda', 'Probar la puerta que dice \u201cdespu\u00e9s de horas\u201d', 'Dejar una nota y salir sin hacer ruido'] } },

  now: { art: 'twin', item: 'twin', go: ['delivery', 'dev', 'toolkit', 'origins'],
    en: { ch: 'Chapter 2', t: 'Two crafts, one person', lede: 'At work he speaks two languages: code and process.',
      body: roles([['&lt;/&gt;', 'The developer', '10+ years hands-on with React, Angular and Node.js. Turns complex designs into fast, accessible web apps, reviews architecture and keeps code maintainable.'],
                   ['\u21bb', 'The Scrum Master', 'Plans sprints, refines backlogs, facilitates stand-ups and retros, surfaces risks early and keeps Product and Engineering aligned.']]) +
        `<p>Most leaders pick one side and stick with it for years; Simon can flexibly jump from one to the other. Because he knows the code, he can challenge an estimate, untangle a blocker, and translate between stakeholders and developers.</p>`,
      c: ['\u201cWhat does running the process actually mean?\u201d', '\u201cAnd what have you built as a developer?\u201d', 'Peek at the tools he still carries', '\u201cHow did you end up here?\u201d'] },
    es: { ch: 'Cap\u00edtulo 2', t: 'Dos oficios, una sola persona', lede: 'En el trabajo habla dos idiomas: c\u00f3digo y proceso.',
      body: roles([['&lt;/&gt;', 'El desarrollador', 'M\u00e1s de 10 a\u00f1os con las manos en React, Angular y Node.js. Convierte dise\u00f1os complejos en apps web r\u00e1pidas y accesibles, revisa arquitectura y mantiene el c\u00f3digo sano.'],
                   ['\u21bb', 'El Scrum Master', 'Planifica sprints, refina backlogs, facilita dailies y retros, detecta riesgos temprano y mantiene alineados a Producto e Ingenier\u00eda.']]) +
        `<p>La mayor\u00eda de los l\u00edderes elige un lado y se queda ah\u00ed por a\u00f1os; Simon puede pasar con flexibilidad de uno al otro. Como conoce el c\u00f3digo, puede cuestionar una estimaci\u00f3n, destrabar un bloqueo y traducir entre stakeholders y desarrolladores.</p>`,
      c: ['\u201c\u00bfQu\u00e9 significa realmente dirigir el proceso?\u201d', '\u201c\u00bfY qu\u00e9 has construido como desarrollador?\u201d', 'Echar un vistazo a las herramientas que todav\u00eda carga', '\u201c\u00bfC\u00f3mo llegaste hasta aqu\u00ed?\u201d'] } },

  delivery: { art: null, item: 'compass', go: ['toolkit', 'projects', 'contact'],
    en: { ch: 'Chapter 3', t: 'The ritual that keeps teams shipping', lede: 'He draws a circle on the whiteboard. It keeps turning.',
      cycle: [['Plan the sprint', 'Refine the backlog', 'Daily stand-up', 'Retro', 'Surface risks', 'Align Product &amp; Eng'], 'Ship,<br>predictably'],
      body: `<p style="margin-top:18px">Planning sprints, refining backlogs, facilitating stand-ups and retros, surfacing risks early, and keeping Product and Engineering aligned. That\u2019s his favourite part of the job: <strong>helping teams deliver</strong>.</p>
<p>He\u2019s growing into <strong>Delivery Management and Scrum Master</strong> roles, helping cross-functional squads ship high-quality software predictably and keep improving how they work.</p>`,
      c: ['Look at the tools behind the process', 'Open the after-hours door', 'Tell him your team needs this'] },
    es: { ch: 'Cap\u00edtulo 3', t: 'El ritual que hace que los equipos entreguen', lede: 'Dibuja un c\u00edrculo en la pizarra. No deja de girar.',
      cycle: [['Planificar el sprint', 'Refinar el backlog', 'Daily', 'Retro', 'Detectar riesgos', 'Alinear Producto e Ing.'], 'Entregar<br>sin sorpresas'],
      body: `<p style="margin-top:18px">Planificar sprints, refinar backlogs, facilitar dailies y retros, detectar riesgos temprano y mantener alineados a Producto e Ingenier\u00eda. Esa es su parte favorita del trabajo: <strong>ayudar a los equipos a entregar</strong>.</p>
<p>Est\u00e1 creciendo hacia roles de <strong>Delivery Management y Scrum Master</strong>, ayudando a squads multidisciplinarios a entregar software de calidad de forma predecible y a mejorar c\u00f3mo trabajan.</p>`,
      c: ['Ver las herramientas detr\u00e1s del proceso', 'Abrir la puerta de despu\u00e9s de horas', 'Decirle que tu equipo necesita esto'] } },

  dev: { art: 'code', go: ['toolkit', 'projects', 'delivery'],
    en: { ch: 'Chapter 4', t: 'The one who writes the code', lede: 'He turns one of the monitors around. It\u2019s full of code.',
      body: `<p class="q">\u201cBefore I ran the process, I was the one opening the pull requests.\u201d</p>` +
        roles([['UI', 'Front end', 'Interactive, accessible courses at IBM, then web apps for global brands at PGD. React, Angular, GraphQL, HTML and CSS.'],
               ['API', 'Back end', 'Python, Django, Node.js, APIs and databases behind media-rich sites at IBM.'],
               ['Lead', 'Tech lead', 'Technical lead on complex multi-platform systems at IBM, then lead of the front-end team at PGD.'],
               ['Solo', 'His own products', 'The Books Oracle and ServiVecino Acceso: product, design and code, with AI as a working partner.']]),
      c: ['See every tool he works with', 'Open the after-hours door and see his own products', '\u201cAnd how do you run the process?\u201d'] },
    es: { ch: 'Cap\u00edtulo 4', t: 'El que escribe el c\u00f3digo', lede: 'Gira uno de los monitores hacia ti. Est\u00e1 lleno de c\u00f3digo.',
      body: `<p class="q">\u201cAntes de dirigir el proceso, yo era el que abr\u00eda los pull requests.\u201d</p>` +
        roles([['UI', 'Front end', 'Cursos interactivos y accesibles en IBM, y despu\u00e9s apps web para marcas globales en PGD. React, Angular, GraphQL, HTML y CSS.'],
               ['API', 'Back end', 'Python, Django, Node.js, APIs y bases de datos detr\u00e1s de sitios llenos de media en IBM.'],
               ['Lead', 'L\u00edder t\u00e9cnico', 'L\u00edder t\u00e9cnico de sistemas complejos multiplataforma en IBM, y despu\u00e9s l\u00edder del equipo front-end en PGD.'],
               ['Solo', 'Sus propios productos', 'The Books Oracle y ServiVecino Acceso: producto, dise\u00f1o y c\u00f3digo, con la IA como compa\u00f1era de trabajo.']]),
      c: ['Ver todas las herramientas con las que trabaja', 'Abrir la puerta de despu\u00e9s de horas y ver sus productos', '\u201c\u00bfY c\u00f3mo diriges el proceso?\u201d'] } },

  toolkit: { art: 'tools', item: 'belt', go: ['projects', 'origins', 'contact'],
    en: { ch: 'Chapter 5', t: 'The toolbelt', lede: 'He no longer writes code all day. He never stopped knowing how.',
      body: `<p>Tap a tool to see where it was earned.</p>`, chips: [['React', 'Client work at PGD and Mozilla, and both side projects.'], ['Angular / AngularJS', 'Years of complex multi-platform apps at IBM.'], ['Node.js', 'Back-end support since the IBM Next Generation Web days.'], ['GraphQL', 'Data layers for brand experiences at PGD.'], ['HTML5 &amp; CSS3 / SCSS', 'From animated wiki buttons in 2014 to design systems today.'], ['Python &amp; Django', 'Full-stack support at IBM.'], ['Accessibility', 'Interactive courses and assessments at IBM, and every build since.'], ['Supabase', 'The Books Oracle\u2019s database and auth.'], ['Netlify', 'Functions, Identity, Database and Blobs power ServiVecino.'], ['Claude API', 'The recommendation brain of The Books Oracle.'], ['Scrum &amp; Agile', 'Every team he\u2019s led.'], ['Jira', 'Where sprints get planned, backlogs get refined and blockers become visible.'], ['Airtable', 'For organizing the plans and information that don\u2019t fit on a sprint board.']],
      c: ['See them in action after hours', 'Go back to where it all started', '\u201cLet\u2019s work together\u201d'] },
    es: { ch: 'Cap\u00edtulo 5', t: 'El cintur\u00f3n de herramientas', lede: 'Ya no escribe c\u00f3digo todo el d\u00eda. Nunca dej\u00f3 de saber c\u00f3mo.',
      body: `<p>Toca una herramienta para ver d\u00f3nde la aprendi\u00f3.</p>`, chips: [['React', 'Proyectos de clientes en PGD y Mozilla, y sus dos proyectos personales.'], ['Angular / AngularJS', 'A\u00f1os de apps complejas multiplataforma en IBM.'], ['Node.js', 'Soporte back-end desde sus d\u00edas de Next Generation Web en IBM.'], ['GraphQL', 'Capas de datos para experiencias de marca en PGD.'], ['HTML5 &amp; CSS3 / SCSS', 'De botones animados para una wiki en 2014 a design systems hoy.'], ['Python &amp; Django', 'Soporte full-stack en IBM.'], ['Accesibilidad', 'Cursos interactivos y evaluaciones en IBM, y cada proyecto desde entonces.'], ['Supabase', 'Base de datos y autenticaci\u00f3n de The Books Oracle.'], ['Netlify', 'Functions, Identity, Database y Blobs mueven ServiVecino.'], ['Claude API', 'El cerebro de recomendaciones de The Books Oracle.'], ['Scrum &amp; Agile', 'Cada equipo que ha liderado.'], ['Jira', 'Donde se planifican los sprints, se refina el backlog y los bloqueos quedan a la vista.'], ['Airtable', 'Para organizar los planes y la informaci\u00f3n que no caben en un sprint board.']],
      c: ['Verlas en acci\u00f3n despu\u00e9s de horas', 'Volver a donde todo empez\u00f3', '\u201cTrabajemos juntos\u201d'] } },

  origins: { art: 'chat', item: 'headset', item2: 'diploma', go: ['ibm', 'now'],
    en: { ch: 'Chapter 6', t: 'The voice in the chat window', lede: 'Long before sprint boards, there was a headset and a queue of customers.',
      body: tl([['2005\u201306', 'Chat &amp; email support \u00b7 Stream Global Services', 30], ['2010\u201313', 'Chat customer service &amp; tech support \u00b7 Convergys', 60], ['2011\u201318', 'Informatics Engineering \u00b7 ULACIT', 100]]) +
        `<p>Years of explaining technology to people who just wanted it to work turned out to be perfect training. Today that same skill has a fancier name: <strong>translating between stakeholders and developers</strong>.</p>
<p>At night, he studied engineering. In 2014, a door opened at IBM.</p>`,
      c: ['Walk through the IBM door, 2014', 'Skip ahead to the present'] },
    es: { ch: 'Cap\u00edtulo 6', t: 'La voz en la ventana de chat', lede: 'Mucho antes de los sprint boards, hubo unos aud\u00edfonos y una fila de clientes.',
      body: tl([['2005\u201306', 'Soporte por chat y email \u00b7 Stream Global Services', 30], ['2010\u201313', 'Servicio al cliente y soporte t\u00e9cnico \u00b7 Convergys', 60], ['2011\u201318', 'Ingenier\u00eda Inform\u00e1tica \u00b7 ULACIT', 100]]) +
        `<p>A\u00f1os explicando tecnolog\u00eda a personas que solo quer\u00edan que funcionara resultaron ser el entrenamiento perfecto. Hoy esa misma habilidad tiene un nombre m\u00e1s elegante: <strong>traducir entre stakeholders y desarrolladores</strong>.</p>
<p>De noche estudiaba ingenier\u00eda. En 2014 se abri\u00f3 una puerta en IBM.</p>`,
      c: ['Cruzar la puerta de IBM, 2014', 'Saltar al presente'] } },

  ibm: { art: 'tower', item: 'stack', go: ['pgd', 'now'],
    en: { ch: 'Chapter 7', t: 'Eight years, six roles', lede: 'At IBM Costa Rica he climbed one block at a time.',
      body: tl([['2014', 'Harvesting Specialist', 12], ['2014', 'L&amp;K Global Wiki Developer', 24], ['2015', 'L&amp;K Global Wiki Consultant', 38], ['2016', 'User Interface Developer', 52], ['2017', 'Next Generation Web Developer', 74], ['2020\u201322', 'Application Developer &amp; tech lead', 100]]) +
        `<p>Animated HTML5 galleries for IBM Connections. Redesigns of high-exposure pages, and design point of contact for the Global LAP event in New York. Accessible interactive courses and assessments. Media-rich, responsive front-ends with Python, Django and Node.js behind them. And finally, technical lead on complex multi-platform systems.</p>`,
      c: ['Follow him to the next chapter, 2022', 'Jump to what he does today'] },
    es: { ch: 'Cap\u00edtulo 7', t: 'Ocho a\u00f1os, seis roles', lede: 'En IBM Costa Rica subi\u00f3 un bloque a la vez.',
      body: tl([['2014', 'Harvesting Specialist', 12], ['2014', 'L&amp;K Global Wiki Developer', 24], ['2015', 'L&amp;K Global Wiki Consultant', 38], ['2016', 'User Interface Developer', 52], ['2017', 'Next Generation Web Developer', 74], ['2020\u201322', 'Application Developer y l\u00edder t\u00e9cnico', 100]]) +
        `<p>Galer\u00edas animadas en HTML5 para IBM Connections. Redise\u00f1os de p\u00e1ginas de alta exposici\u00f3n y punto de contacto de dise\u00f1o para el evento Global LAP en Nueva York. Cursos interactivos y evaluaciones accesibles. Front-ends responsivos y llenos de media, con Python, Django y Node.js detr\u00e1s. Y al final, l\u00edder t\u00e9cnico en sistemas complejos multiplataforma.</p>`,
      c: ['Seguirlo al siguiente cap\u00edtulo, 2022', 'Saltar a lo que hace hoy'] } },

  pgd: { art: 'globe', item: 'brush', go: ['now', 'delivery'],
    en: { ch: 'Chapter 8', t: 'Building for global brands', lede: 'Same craft, bigger canvas.',
      body: roles([['2022', 'Senior Front End Developer \u00b7 PGD', 'Owned design, interface and code for web apps, wrote the estimates, and led on HTML5, CSS, JavaScript, GraphQL and CMS work.'],
                   ['2024', 'Web Development Tech Manager \u00b7 Mozilla', 'Leads the engineering team delivering web experiences that engage Mozilla\u2019s movement, guiding technical decisions and balancing code quality with continuous delivery.'],
                   ['2024', 'Experience Technology Architect \u00b7 PGD', 'Leads the front-end team, turning complex designs into performant apps and setting the bar for best practices and accessibility.']]) +
        `<p>Somewhere along the way he noticed the best part of the day wasn\u2019t the code he wrote. It was the moment the whole team shipped.</p>`,
      c: ['Arrive in the present', 'See how he runs a team now'] },
    es: { ch: 'Cap\u00edtulo 8', t: 'Construyendo para marcas globales', lede: 'El mismo oficio, un lienzo m\u00e1s grande.',
      body: roles([['2022', 'Senior Front End Developer \u00b7 PGD', 'Due\u00f1o del dise\u00f1o, la interfaz y el c\u00f3digo de apps web, hac\u00eda las estimaciones y lideraba el trabajo en HTML5, CSS, JavaScript, GraphQL y CMS.'],
                   ['2024', 'Web Development Tech Manager \u00b7 Mozilla', 'Lidera el equipo de ingenier\u00eda que entrega experiencias web para la comunidad de Mozilla, guiando decisiones t\u00e9cnicas y balanceando calidad de c\u00f3digo con entrega continua.'],
                   ['2024', 'Experience Technology Architect \u00b7 PGD', 'Lidera el equipo front-end, convirtiendo dise\u00f1os complejos en apps r\u00e1pidas y marcando el est\u00e1ndar en buenas pr\u00e1cticas y accesibilidad.']]) +
        `<p>En alg\u00fan punto del camino not\u00f3 que la mejor parte del d\u00eda no era el c\u00f3digo que escrib\u00eda. Era el momento en que todo el equipo entregaba.</p>`,
      c: ['Llegar al presente', 'Ver c\u00f3mo dirige un equipo hoy'] } },

  projects: { art: 'moon', go: ['oracle', 'servi', 'contact'],
    en: { ch: 'Chapter 9', t: 'After hours', lede: 'When the laptop closes for work, it opens again for these.',
      body: `<p>Behind the door are two side quests. Both are real, live, and built end to end by Simon, product decisions included.</p>
<p>Both lean on AI as a working partner, in the product and in how they get built. It\u2019s how one person with a day job ships things that usually take a team.</p>`,
      c: ['Open the glowing book: The Books Oracle', 'Take the gate key: ServiVecino Acceso', 'Head for the exit'] },
    es: { ch: 'Cap\u00edtulo 9', t: 'Despu\u00e9s de horas', lede: 'Cuando la laptop se cierra por trabajo, se vuelve a abrir para esto.',
      body: `<p>Detr\u00e1s de la puerta hay dos misiones secundarias. Ambas son reales, est\u00e1n en vivo y Simon las construy\u00f3 de punta a punta, decisiones de producto incluidas.</p>
<p>Ambas usan la IA como compa\u00f1era de trabajo, en el producto y en c\u00f3mo se construyen. As\u00ed una sola persona con trabajo de d\u00eda entrega cosas que normalmente necesitan un equipo.</p>`,
      c: ['Abrir el libro que brilla: The Books Oracle', 'Tomar la llave del port\u00f3n: ServiVecino Acceso', 'Ir hacia la salida'] } },

  oracle: { art: 'book', item: 'oracle', go: ['servi', 'contact'],
    en: { ch: 'Side quest I', t: 'The Books Oracle', lede: 'For someone who loves books and choose-your-own-adventure stories, of course there\u2019s a book project.',
      body: `<p>A reading companion web app: AI-powered recommendations, reading plans, book clubs and social features. Simon is the <strong>only developer and the product owner</strong>.</p>
<dl class="facts"><div><dt>Stack</dt><dd>React + Vite, SCSS, Supabase, Netlify Functions</dd></div><div><dt>AI</dt><dd>Claude API powers the recommendations</dd></div><div><dt>Role</dt><dd>Product, design, code, delivery</dd></div></dl>
<a class="link" href="https://thebooksoracle.com" target="_blank" rel="noopener">Visit thebooksoracle.com \u2197</a>`,
      c: ['Now try the other door: ServiVecino', 'Head for the exit'] },
    es: { ch: 'Misi\u00f3n secundaria I', t: 'The Books Oracle', lede: 'Para alguien que ama los libros y las historias de elige tu propia aventura, claro que hay un proyecto de libros.',
      body: `<p>Una app web que te acompa\u00f1a en la lectura: recomendaciones con IA, planes de lectura, clubes de libros y funciones sociales. Simon es el <strong>\u00fanico desarrollador y el product owner</strong>.</p>
<dl class="facts"><div><dt>Stack</dt><dd>React + Vite, SCSS, Supabase, Netlify Functions</dd></div><div><dt>IA</dt><dd>Claude API genera las recomendaciones</dd></div><div><dt>Rol</dt><dd>Producto, dise\u00f1o, c\u00f3digo, entrega</dd></div></dl>
<a class="link" href="https://thebooksoracle.com" target="_blank" rel="noopener">Visitar thebooksoracle.com \u2197</a>`,
      c: ['Ahora prueba la otra puerta: ServiVecino', 'Ir hacia la salida'] } },

  servi: { art: 'gate', item: 'key', go: ['oracle', 'contact'],
    en: { ch: 'Side quest II', t: 'ServiVecino Acceso', lede: 'A project for his own neighbourhood.',
      body: `<p>A system to manage visitor access, fees and residents for condominiums. It\u2019s piloting at <strong>Rivergrand, Costa Rica</strong>, where Simon sits on the residents\u2019 association board, so he is also one of its users.</p>
<dl class="facts"><div><dt>Interfaces</dt><dd>Guard booth, admin &amp; accountant, residents on web, iOS and Android</dd></div><div><dt>Stack</dt><dd>All on Netlify: Database, Identity, Functions, Blobs</dd></div><div><dt>Role</dt><dd>Product owner and builder, with real users next door</dd></div></dl>`,
      c: ['Read the other side quest: The Books Oracle', 'Head for the exit'] },
    es: { ch: 'Misi\u00f3n secundaria II', t: 'ServiVecino Acceso', lede: 'Un proyecto para su propio vecindario.',
      body: `<p>Un sistema para gestionar el acceso de visitas, las cuotas y los residentes de condominios. Est\u00e1 en piloto en <strong>Rivergrand, Costa Rica</strong>, donde Simon es parte de la junta de la asociaci\u00f3n, as\u00ed que tambi\u00e9n es uno de sus usuarios.</p>
<dl class="facts"><div><dt>Interfaces</dt><dd>Caseta de guardas, administraci\u00f3n y contador, vecinos en web, iOS y Android</dd></div><div><dt>Stack</dt><dd>Todo en Netlify: Database, Identity, Functions, Blobs</dd></div><div><dt>Rol</dt><dd>Product owner y constructor, con usuarios reales en la casa de al lado</dd></div></dl>`,
      c: ['Leer la otra misi\u00f3n: The Books Oracle', 'Ir hacia la salida'] } },

  contact: { art: 'letter', item: 'quill', end: true, go: [],
    en: { ch: 'Last page', t: '\u2026or the beginning of something' },
    es: { ch: '\u00daltima p\u00e1gina', t: '\u2026o el comienzo de algo' } },

  nook: { art: 'nook', secret: true, go: ['contact'],
    en: { ch: 'Secret chapter', t: 'The secret study', lede: 'You found every last thing. Behind the bookshelf there is a small study: a lamp, an old TV and far too many books.',
      locked: 'This door is locked. Collect everything in your satchel to open it.',
      body: `<p>This is where Simon goes when the sprint is over. Everything in here has a story: click around.</p>`,
      c: ['Go back to the last page'] },
    es: { ch: 'Cap\u00edtulo secreto', t: 'El estudio secreto', lede: 'Encontraste hasta el \u00faltimo objeto. Detr\u00e1s del librero hay un peque\u00f1o estudio: una l\u00e1mpara, una tele vieja y demasiados libros.',
      locked: 'Esta puerta est\u00e1 cerrada. Junta todo en tu morral para abrirla.',
      body: `<p>Aqu\u00ed es donde va Simon cuando termina el sprint. Todo en este cuarto tiene una historia: dale clic a lo que quieras.</p>`,
      c: ['Volver a la \u00faltima p\u00e1gina'] } }
};

export const ORDER = ['begin', 'now', 'delivery', 'dev', 'toolkit', 'origins', 'ibm', 'pgd', 'projects', 'oracle', 'servi', 'contact'];
