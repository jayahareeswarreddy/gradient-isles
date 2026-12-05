# Gradient Isles

### ▶ [Play it live: jayahareeswarreddy.github.io/gradient-isles](https://jayahareeswarreddy.github.io/gradient-isles/)

![Gameplay: the island map, stepping gradient descent down a loss surface, and sliding a classification threshold](docs/media/gameplay.gif)

**Learn machine learning by playing.** Gradient Isles is a 3D browser game in which you fly between floating islands. Each island teaches one part of machine learning through levels you play with your hands, not slides. You drag a regression line until the error squares shrink, roll a ball down a loss landscape to feel what a learning rate does, and move a decision threshold while a confusion matrix updates live.

Everything you learn lands in a paper-style notebook with live formulas. You can download it as a PDF and keep it as a full course handbook for exams and interviews.

> No login, no server: it runs entirely in the browser.

The full product and technical spec, with the roadmap, is in [docs/SPEC.md](docs/SPEC.md).

## Screenshots

| | |
|---|---|
| ![World map with the four islands joined by rope bridges](docs/media/world-map.png) | ![Island card listing its levels, topics and stars](docs/media/island-card.png) |
| **World map.** Each island is a chapter; locked ones show what is coming. | **Island card.** Levels with their topics, stars and locks. |
| ![Roll downhill level: a ball steps down a 3D loss surface](docs/media/gradient-descent.png) | ![Pick the threshold level: the confusion matrix updates as the threshold moves](docs/media/threshold.png) |
| **Gradient descent.** Pick a learning rate and step the ball down the loss surface. | **Precision and recall.** Slide the threshold and watch the confusion matrix change. |
| ![Course notebook with one topic per page](docs/media/notebook.png) | <img src="docs/media/mobile-level.png" alt="A level on a phone, with the controls in a bottom sheet" width="220"> <img src="docs/media/mobile-collapsed.png" alt="The same level with the bottom sheet folded down" width="220"> |
| **Course notebook.** 24 pages, 76 exam questions, downloadable as a PDF. | **On phones.** Controls sit in a bottom sheet you can fold away. |

## What makes it different

- **Interactive, not passive.** Every concept is a level where you change something and see the maths react in real time.
- **The maths is always visible.** Formulas in the notebook update with your own numbers while you play (KaTeX).
- **A real course notebook.** It covers every topic, one per page, with worked examples by hand, common mistakes, the end-to-end ML workflow, a glossary and **76 exam and interview questions with answers**. You can download all of it as a multi-page A4 PDF.
- **Made for beginners.** It starts from "what is ML?" and builds up. Each level shows the topic name, its goal, a hint and a real-world example. You can skip a level if you already know it.
- **Your progress stays.** Stars, results and your place in the game are saved in the browser, and refreshing keeps you where you were.

## The islands

| Island | Levels | Topics |
|---|---|---|
| **Basecamp** | Rules or learning? · Three ways to learn · Number or category? | What ML is, supervised / unsupervised / reinforcement learning, regression vs classification (binary, multi-class, multi-label) |
| **Data Shore** | Meet the data · Spot the pattern · Save some for the exam | Datasets, features and labels, correlation and feature selection, train/test split and generalisation |
| **Regression Valley** | Fit the line · Roll downhill · Too wiggly? | Linear regression and MSE, gradient descent and the learning rate, polynomial regression, overfitting and underfitting |
| **Classification Forest** | Draw the border · How sure are we? · Pick the threshold | Linear classifiers and decision boundaries, logistic regression and log loss, the confusion matrix, precision and recall |

Neural Network City, Vision Isle and Transformer Tower can be seen on the map as locked islands still to come.

## Tech stack

- **React 19 + TypeScript**, built with **Vite**
- **three.js** via **@react-three/fiber** and **@react-three/drei** for the 3D world, with **@react-three/postprocessing** for bloom
- **zustand** (with persist) for game state and saved progress
- **KaTeX** for formulas
- **html2canvas + jsPDF** for the page-by-page PDF export
- **lucide-react** icons

All the ML maths (least squares, gradient descent, polynomial fitting, sigmoid, log loss, correlation) is implemented from scratch in [`src/lib/math.ts`](src/lib/math.ts). There is no ML library: the game computes what it teaches.

## Run it locally

```bash
npm install
npm run dev        # http://localhost:5173
```

Other scripts:

```bash
npm run build      # type-check and production build into dist/
npm run preview    # serve the production build
npm run typecheck
npm test           # unit tests (Vitest) for the ML maths and the game store
```

## Tests

[`src/lib/math.test.ts`](src/lib/math.test.ts) checks the from-scratch maths: the closed-form line fit agrees with gradient descent and is the true minimum of MSE, polyfit recovers known polynomials, correlation is ±1 on perfect lines, log loss is ln 2 for a coin-flip model, and the seeded data is reproducible. [`src/store.test.ts`](src/store.test.ts) covers finishing and skipping levels, best-star keeping, unlock order, URL routes and what is saved to `localStorage`. CI runs them before every deploy, so a failing test blocks the release.

## Performance

Each screen and each big library is its own chunk. The world map loads about 340 KB gzipped (React, three.js and react-three-fiber); KaTeX and the notebook load only when a level or the notebook opens, PDF tools only when you download, and bloom post-processing after the scene is on screen. On phones and small screens the game renders at a lower resolution with smaller shadow maps, skips post-processing, uses larger drag handles and starts the notebook folded.

## Deployment

The live game is at **https://jayahareeswarreddy.github.io/gradient-isles/**, hosted on GitHub Pages. Every push to `main` runs the tests, builds the site and deploys it automatically through [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml).

## Where progress is stored

Progress is kept in your browser's `localStorage` under the key `gradient-isles`: stars, results, skipped levels and notebook layout. The notebook's current page is kept under `gradient-isles-notebook-page`. Nothing is sent to a server. Clearing site data resets the game.

## Project structure

```
src/
  App.tsx              hash routing: world map, levels, notebook
  store.ts             zustand store (progress, routing, live formulas)
  curriculum.ts        islands, levels, notes and quizzes
  lib/math.ts          ML maths from scratch
  three/               3D kit: sky, planets, stage, draggable handles, visuals
  world/WorldMap.tsx   the open-world island map
  levels/              one file per level (plus CardSort for the basics)
  notes/               floating notebook, course notebook, handbook content, PDF export
  ui/                  level shell (HUD, quiz, hints), KaTeX helpers
```
