# The Many Paths of Simon Acosta Torres

A personal website told as a choose-your-own-adventure book, in English and Spanish.

Visitors open the cover, turn pages and pick choices to explore Simon's skills, career, toolkit and side projects. Items picked up along the way go into a satchel; collecting all of them unlocks a secret study with his favourite games and books.

## Stack

- React + Vite, Three.js for the secret study
- SCSS
- Deployed on Netlify (`netlify.toml`)

## Run it

```bash
npm install
npm run dev      # local dev server
npm run build    # production build in dist/
```

## Where things live

- `src/content.js`: every word on the site in `en` and `es`, the chapters and their choices, the satchel items and the objects in the secret study. Edit text here.
- `src/App.jsx`: the book (cover, page turns, hash routing, satchel, toasts, language switch).
- `src/components/Page.jsx`: what goes on the left and right page.
- `src/components/Widgets.jsx`: the delivery ring and the toolbelt chips.
- `src/components/Leaf.jsx`: the curling page turn.
- `src/components/Study3D.jsx`: the secret study, a Three.js room that spans both pages (loaded only when opened).
- `src/art.js`: drawings for the study objects and the cover.
- `src/styles/main.scss`: all styles.

Each chapter has its own link (`#begin`, `#now`, `#delivery`, `#dev`, `#toolkit`, `#origins`, `#ibm`, `#pgd`, `#projects`, `#oracle`, `#servi`, `#contact`, and the secret `#nook`). Reading progress is kept in the visitor's browser (localStorage).

## Deploy on Netlify

Import the repo in Netlify; it picks up `netlify.toml` (build `npm run build`, publish `dist`, Node 22).
