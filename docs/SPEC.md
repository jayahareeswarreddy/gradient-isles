# Gradient Isles: product and technical spec

Status: v1 live at https://jayahareeswarreddy.github.io/gradient-isles/ · Last updated 2026-12-04

## 1. What it is and why

Gradient Isles is a free 3D browser game that teaches machine learning to complete beginners. The learner flies across a world of small floating islands joined by rope bridges, and each island is a chapter of the course. Every level is a hands-on toy built around one idea: you move something and watch the maths react. Everything learned is collected in a paper-style notebook that becomes a full course handbook you can download as a PDF.

**Why:** most ML intros are videos or walls of formulas. Here the learner *feels* the concepts first, then sees the formula with their own numbers in it. The project is also a portfolio piece: original, visual and playable by anyone without signing up.

**Goals**
- A beginner with no ML background can finish all four islands and explain each concept in their own words.
- Every concept is interactive, and its formula is visible and live.
- The notebook works as a standalone revision resource, including for exams and interviews.
- Zero setup for players: open a link, no login, no server.

**Non-goals (v1)**
- Accounts, cloud sync, leaderboards or multiplayer.
- Deep learning and advanced topics (shown as locked islands).
- Building a general ML library: the maths is implemented only as far as the levels need.

## 2. Who it is for

- **Learners:** students and career-switchers meeting ML for the first time, and students revising for exams or interviews (notebook and question bank).
- **Reviewers:** recruiters and engineers looking at the portfolio. They should see a polished experience within 30 seconds and find clean, typed code behind it.

## 3. What was built (v1)

### 3.1 World map
- A blue-hour sky with low-poly planets: Basecamp, Data Shore, Regression Valley and Classification Forest, joined by rope bridges.
- Three locked islands show what is coming: Neural Network City, Vision Isle and Transformer Tower.
- Click an island to fly to it and open its card. The card lists the levels with their topic names, stars, a "Skipped" badge and locks.
- The top bar shows total stars, lessons done and "My notebook". A first-visit intro says "Start at Basecamp".

### 3.2 Levels (12)

| # | Island | Level | Topic | What the player does |
|---|---|---|---|---|
| 1 | Basecamp | Rules or learning? | What is machine learning? | Sort 8 real tasks: hand-written rules or learned from data |
| 2 | Basecamp | Three ways to learn | Supervised, unsupervised, reinforcement | Sort 8 scenarios into the three types |
| 3 | Basecamp | Number or category? | Regression vs classification (binary, multi-class, multi-label) | Sort 10 prediction tasks into four kinds |
| 4 | Data Shore | Meet the data | Datasets, features and labels | Explore a house-price table and pick the label |
| 5 | Data Shore | Spot the pattern | Correlation and feature selection | Switch features, read r, lock in the best predictor |
| 6 | Data Shore | Save some for the exam | Train/test split and generalisation | Choose the split, train, compare train and test error |
| 7 | Regression Valley | Fit the line | Linear regression and MSE | Drag two handles to fit a line while error squares shrink; then watch the computer do it |
| 8 | Regression Valley | Roll downhill | Gradient descent and learning rate | Step a ball down a 3D loss surface; too-high rates diverge |
| 9 | Regression Valley | Too wiggly? | Polynomial regression, over/underfitting | Raise the degree, reveal the test data, read the U-curve |
| 10 | Classification Forest | Draw the border | Linear classifiers and decision boundaries | Drag a boundary to separate safe from toxic mushrooms |
| 11 | Classification Forest | How sure are we? | Logistic regression and log loss | Tune the sigmoid's middle and steepness to minimise log loss |
| 12 | Classification Forest | Pick the threshold | Confusion matrix, precision and recall | Slide the threshold and watch the matrix and metrics change |

Every level has:
- the topic chip, the goal, a progress meter and stars (3 at ≥ 90%, 2 at ≥ 70%, otherwise 1)
- a hint, a real-world example and a camera focus mode
- a **Skip level** option for learners who already know it
- a final quiz question that must be answered correctly to finish

The card-sort levels shuffle both the cards and the answer options, so there is no pattern to game. Questions and options sit in a centre card.

### 3.3 Notes
- **Floating notebook (inside levels).** Paper styling with ruled lines and a handwritten font for headings.
  - Moving and resizing: drag it by its header, resize it from the left or right edge, and double-click an edge for a large view.
  - Reading: one note per page, swiped left to right.
  - Formulas show the player's live values.
  - The current level's notes download as a PDF.
- **Course notebook (`#/notebook`).** A 24-page book, one topic per page:
  - a cover and a contents page
  - 12 topic pages; each has the level's notes plus worked examples by hand, other examples and common mistakes
  - the end-to-end ML workflow and a 20-term glossary
  - **76 exam and interview questions** in 8 categories, with answers that can be revealed
  - Navigation: a sidebar, Previous/Next and the arrow keys. The current page is remembered.
- **PDF export.** Each topic is rendered separately (html2canvas) and laid out on A4 with jsPDF. Every topic starts on a new page, breaks happen between notes, and wide formulas are scaled to fit. The full book is about 41 pages.

### 3.4 Progress and navigation
- Saved in `localStorage`:
  - `gradient-isles`: stars, results, skipped flags, notebook position and size, intro seen
  - `gradient-isles-notebook-page`: the notebook's current page
- Hash routes: `#/`, `#/island/<region>`, `#/level/<id>`, `#/notebook`. A refresh keeps the player where they were, and Back returns to the previous screen.

## 4. Architecture

| Layer | Choice | Where |
|---|---|---|
| UI | React 19, TypeScript (strict), Vite | `src/` |
| 3D | three.js + @react-three/fiber + drei, bloom and vignette post-processing | `src/three/`, `src/world/` |
| State | zustand with persist | `src/store.ts` |
| Content | Typed curriculum data (levels, notes, quizzes) and the handbook | `src/curriculum.ts`, `src/notes/handbook.ts` |
| ML maths | From scratch: least squares, gradient descent, polyfit (Gauss–Jordan with ridge), correlation, sigmoid, log loss, seeded RNG and data generators | `src/lib/math.ts` |
| Formulas | KaTeX | `src/ui/Tex.tsx` |
| PDF | html2canvas + jsPDF, loaded only when needed | `src/notes/pdf.tsx` |
| Hosting | GitHub Pages, deployed by GitHub Actions on every push to `main` | `.github/workflows/deploy.yml` |

**How the pieces fit**
- Levels are lazy-loaded per route.
- Each level renders a `LevelShell` (HUD, quiz, notebook) around a `Stage`: the 3D arena with a board in world coordinates and draggable glowing handles.
- Levels publish live LaTeX strings to the store, and the notebook renders them.

## 5. Design decisions

- **Palette.** A blue-hour sky, with cyan for the model and lime for parameters. Errors use orange or red. Paper notes use ink colours.
  - Rejected in review: pink/purple, navy with amber/brown, and a red-yellow-green meter.
- **Notes look like real paper**, not 3D UI: ruled lines, a red margin, a handwritten font for headings and a highlighter for key words. Notes are never locked.
- **Topic names everywhere,** so the learner always knows what they are learning.
- **The course starts from zero** (what ML is, its types, the kinds of problem) before any maths.
- **Learner control:** skip a level, go Back, keep your place after a refresh, download notes at any time.
- **Accessibility:** 44 px minimum targets, keyboard paging and dragging, aria labels and reduced-motion support.

## 6. Known limitations

- The main JavaScript chunk is about 1.7 MB (about 480 KB gzipped). The first load is slow on weak connections.
- No automated tests. The ML maths and the store logic are the first candidates.
- The 3D scenes are tuned for desktop. On phones they work but feel cramped, and lower-end GPUs may stutter.
- In the PDF, punctuation right after an inline formula sometimes wraps onto its own line.
- Progress is per browser and per device, with no sync.

## 7. Future updates (roadmap)

### Next (small, high value)
1. **Smaller first load:** split three.js and post-processing into separate chunks and lazy-load the level code paths; target under 600 KB gzipped for the first screen.
2. **Tests:** unit tests for `lib/math.ts` (closed-form vs gradient descent agreement, correlation, polyfit) and the store (finish, skip, availability rules).
3. **Mobile pass:** a bottom-sheet HUD, larger handles, a lower post-processing budget on small screens.
4. **Screenshots and a short gameplay GIF** in the README.
5. **Fix punctuation wrapping** after inline formulas in the PDF.

### New islands (the locked ones)
- **Neural Network City:** the perceptron, layers and activations, forward pass, backpropagation by hand, and a "train a tiny network" toy where neurons light up.
- **Vision Isle:** pixels as numbers, convolution filters you paint, pooling, and a small CNN digit classifier.
- **Transformer Tower:** tokens and embeddings, attention as a heat map you drag, next-word prediction.

### More topics for the existing islands
- **Data Shore:** missing values, scaling, one-hot encoding as levels; k-fold cross-validation visualised.
- **Regression Valley:** ridge/lasso slider levels, plus a residual-plot detective level.
- **Classification Forest:** k-NN, decision trees and the ROC curve and AUC.
- **A new Unsupervised island:** k-means clustering and PCA.

### AI course tutor (planned)
An "Ask the tutor" chat in the notebook and in every level. It answers any question about the course using the course's own text, and knows which level the learner is on.

The site is static (GitHub Pages), so the model cannot run on the host itself. A local Ollama model on the developer's laptop is not reachable by other visitors either. Three ways to provide it:

| Option | How it works | Pros | Cons |
|---|---|---|---|
| **Groq via a small proxy (recommended)** | A Cloudflare Worker holds the Groq API key and forwards chat requests to a fast open model (e.g. Llama 3.3 70B). The worker adds the relevant course pages as context. | Fast, good answers, free tier, works on any device, key never exposed | Needs a free Worker; rate limits; per-IP limiting is required against abuse |
| **In-browser model (WebLLM)** | A small model (about 1–2B parameters) is downloaded once and runs on the visitor's GPU through WebGPU | Fully private, no server, no key, works offline after the download | About 1 GB first download, needs WebGPU, slow or unavailable on weak devices, weaker answers |
| **Local Ollama (developer mode)** | When running locally, the app talks to `http://localhost:11434` (e.g. `qwen3:8b`), with `OLLAMA_ORIGINS` set to allow the page | Free and private for anyone who runs the repo locally | Only works on the machine running Ollama |

Plan: ship Groq through the Worker as the default, and keep the Ollama mode as an optional setting for local development.

Grounding:
- The whole course text (curriculum notes, handbook, glossary, questions) is about 20k tokens, so each request can include the current topic's pages plus the top-matching pages from a simple keyword or embedding search.
- The tutor is told to answer from that text, cite the page, and say when something is outside the course.
- The learner's live values from the current level (for example their MSE) can be passed in, so answers are about *their* attempt.

### Learning features
- A spaced-repetition review deck built from the question bank, with "due today" reminders.
- A final exam per island, plus a shareable completion certificate as an image or PDF.
- "Explain it back": the learner types an explanation and the AI tutor (above) gives feedback. It must stay free and opt-in.
- Hindi and other Indian-language translations of the notes.

### Platform
- Optional sign-in with cloud sync of progress (keeping localStorage as the default).
- Privacy-friendly analytics on level completion and drop-off, to find where learners get stuck.
- An offline-installable PWA.

## 8. Running and deploying

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # type-check + production build to dist/
```

Every push to `main` builds the site and deploys it to GitHub Pages through `.github/workflows/deploy.yml`. Vite uses `base: './'`, so the same build works at any sub-path.
