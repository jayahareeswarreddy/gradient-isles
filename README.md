# Gradient Isles

**Learn machine learning in a free 3D browser game.** Fit a line, roll downhill on a loss surface and decide which predictions count as positive. No account or installation needed.

[**Play Gradient Isles**](https://jayahareeswarreddy.github.io/gradient-isles/) &middot; [Open the course notebook](https://jayahareeswarreddy.github.io/gradient-isles/#/notebook) &middot; [Run locally](#run-it-locally)

[![Fly between islands, adjust the learning rate and move a classification threshold](docs/media/gameplay.gif)](https://jayahareeswarreddy.github.io/gradient-isles/)

## Try a challenge

| Open a level | What to try |
| --- | --- |
| [Fit the line](https://jayahareeswarreddy.github.io/gradient-isles/#/level/reg-1) | Drag the line until the error squares are as small as you can make them. |
| [Roll downhill](https://jayahareeswarreddy.github.io/gradient-isles/#/level/reg-2) | Increase the learning rate. Can you make the ball overshoot the minimum? |
| [Pick the threshold](https://jayahareeswarreddy.github.io/gradient-isles/#/level/cls-3) | Move the threshold until you catch every positive. How many false alarms did that cost? |

New to ML? Start at **Basecamp** and explore **12 levels across 4 islands**. Your progress stays in your browser. The notebook includes worked examples, live formulas and **76 practice questions with answers**. Download it as a PDF for offline study.

If you use Gradient Isles to learn or teach, [share feedback](https://github.com/jayahareeswarreddy/gradient-isles/issues) or star the repository to find it again.

## Screenshots

| | |
|---|---|
| ![World map with the four islands joined by rope bridges](docs/media/world-map.png) | ![Island card listing its levels, topics and stars](docs/media/island-card.png) |
| **World map.** Each island is a chapter; locked ones show what is coming. | **Island card.** Levels with their topics, stars and locks. |
| ![Roll downhill level: a ball steps down a 3D loss surface](docs/media/gradient-descent.png) | ![Pick the threshold level: the confusion matrix updates as the threshold moves](docs/media/threshold.png) |
| **Gradient descent.** Pick a learning rate and step the ball down the loss surface. | **Precision and recall.** Slide the threshold and watch the confusion matrix change. |
| ![Course notebook with one topic per page](docs/media/notebook.png) | <img src="docs/media/mobile-level.png" alt="A level on a phone, with the controls in a bottom sheet" width="220"> <img src="docs/media/mobile-collapsed.png" alt="The same level with the bottom sheet folded down" width="220"> |
| **Course notebook.** 24 pages, 76 exam questions, downloadable as a PDF. | **On phones.** Controls sit in a bottom sheet you can fold away. |

## The islands

| Island | Levels | Topics |
|---|---|---|
| **Basecamp** | Rules or learning? · Three ways to learn · Number or category? | What ML is, supervised / unsupervised / reinforcement learning, regression vs classification (binary, multi-class, multi-label) |
| **Data Shore** | Meet the data · Spot the pattern · Save some for the exam | Datasets, features and labels, correlation and feature selection, train/test split and generalisation |
| **Regression Valley** | Fit the line · Roll downhill · Too wiggly? | Linear regression and MSE, gradient descent and the learning rate, polynomial regression, overfitting and underfitting |
| **Classification Forest** | Draw the border · How sure are we? · Pick the threshold | Linear classifiers and decision boundaries, logistic regression and log loss, the confusion matrix, precision and recall |

Neural Network City, Vision Isle and Transformer Tower can be seen on the map as locked islands still to come.

[Read the project roadmap](docs/SPEC.md)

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
npm ci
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
