// All learning content lives here: regions, levels, notes, formulas and quiz checks.
// Notes text supports **bold** and inline math in $...$.

// Ink colours for the paper notebook (darker twins of the glowing 3D colours).
export const C = { model: '#0E7490', param: '#4D7C0F', err: '#C2410C', a: '#0E7490', b: '#C2410C' };
const m = `\\textcolor{${C.model}}{m}`;
const b = `\\textcolor{${C.param}}{b}`;

export type Block = { p: string } | { tex: string } | { live: string; label?: string };
export type Note = { title: string; blocks: Block[] };
export type Quiz = { q: string; options: string[]; answer: number; why: string };
export type Level = {
  id: string; region: RegionId; n: number; title: string; topic: string; tagline: string;
  goal: string; realWorld: string; hint: string; notes: Note[]; quiz: Quiz;
};
export type RegionId = 'basics' | 'data' | 'regression' | 'classification';
export type Region = { id: RegionId; name: string; subtitle: string; accent: string };

export const REGIONS: Region[] = [
  { id: 'basics', name: 'Basecamp', subtitle: 'ML basics: what ML is and its types', accent: '#F1F5F9' },
  { id: 'data', name: 'Data Shore', subtitle: 'Datasets, features, train/test split', accent: '#FACC15' },
  { id: 'regression', name: 'Regression Valley', subtitle: 'Linear regression, gradient descent, overfitting', accent: '#22D3EE' },
  { id: 'classification', name: 'Classification Forest', subtitle: 'Classifiers, logistic regression, metrics', accent: '#A3E635' },
];

export const LOCKED_REGIONS = ['Neural Network City', 'Vision Isle', 'Transformer Tower'];

export const LEVELS: Level[] = [
  // ---------------- BASECAMP: ML BASICS ----------------
  {
    id: 'basics-1', region: 'basics', n: 1, title: 'Rules or learning?', topic: 'What is machine learning?', tagline: 'Programs that learn from examples',
    goal: 'For each everyday system, decide: did a person **write the rules**, or did the computer **learn them from examples**?',
    realWorld: 'Knowing when ML is the right tool (and when a simple rule is better) is the first skill of any ML engineer.',
    hint: 'If you could write the exact rule in a few lines, it is probably not ML. Faces, language and taste are too messy for hand-written rules.',
    notes: [
      { title: 'Two ways to make a computer smart', blocks: [
        { p: '**Traditional programming:** a person writes the rules, the computer applies them.' },
        { p: '**Machine learning:** we show the computer many examples with answers, and it works out the rules itself.' },
        { tex: `\\text{Programming:}\\ \\ \\text{rules} + \\text{data} \\rightarrow \\text{answers}` },
        { tex: `\\text{Machine learning:}\\ \\ \\text{data} + \\text{answers} \\rightarrow \\text{rules (a model)}` },
      ] },
      { title: 'A model is a function', blocks: [
        { p: 'The learned "rules" are a function $f$ with adjustable numbers $\\theta$ (parameters). It takes inputs $\\mathbf{x}$ and gives a prediction $\\hat{y}$.' },
        { tex: `\\hat{y} = f_{\\theta}(\\mathbf{x})` },
        { p: '**Learning** means adjusting $\\theta$ until the predictions match the examples. You will do exactly this by hand in Regression Valley.' },
      ] },
      { title: 'When is ML the right tool?', blocks: [
        { p: 'Use ML when the rules are too many or unknown (recognising faces, translating text), or when they keep changing (new spam tricks). Use plain rules when they are simple and fixed (unit conversion, tax slabs).' },
        { live: 'sort', label: 'Your sorting' },
      ] },
    ],
    quiz: { q: 'Which task is the best fit for machine learning?', options: ['Converting Celsius to Fahrenheit', 'Recognising which bird is in a photo', 'Adding GST to a bill', 'Sorting names alphabetically'], answer: 1, why: 'Nobody can write exact rules for every bird in every photo, but a model can learn them from labelled examples. The others have simple exact rules.' },
  },
  {
    id: 'basics-2', region: 'basics', n: 2, title: 'Three ways to learn', topic: 'Types of ML: supervised, unsupervised, reinforcement', tagline: 'Learning with answers, without answers, and by trial and reward',
    goal: 'Sort each real system into the **type of machine learning** it uses.',
    realWorld: 'Choosing the learning type is the first design decision in every ML project.',
    hint: 'Ask: does it learn from examples **with answers** (supervised), finds **groups or patterns with no answers** (unsupervised), or learns by **trying and getting rewards** (reinforcement)?',
    notes: [
      { title: 'Supervised learning', blocks: [
        { p: 'Every example comes **with the right answer** (a label). The model learns to map inputs to answers.' },
        { tex: `\\text{learn } f \\text{ from pairs } (\\mathbf{x}_i, y_i) \\text{ so that } f(\\mathbf{x}_i) \\approx y_i` },
        { p: 'Examples: price prediction, spam detection, medical diagnosis. **Every island after Basecamp in this game is supervised learning.**' },
      ] },
      { title: 'Unsupervised learning', blocks: [
        { p: 'Only inputs, **no answers**. The model finds structure on its own: groups (**clustering**), unusual points (**anomaly detection**) or simpler summaries (**dimensionality reduction**).' },
        { tex: `\\text{given only } \\mathbf{x}_1, \\dots, \\mathbf{x}_n \\text{, find groups or patterns}` },
      ] },
      { title: 'Reinforcement learning', blocks: [
        { p: 'An **agent** takes **actions** in an environment and gets **rewards**. It learns a strategy (policy) that collects the most reward over time.' },
        { tex: `\\text{choose actions to maximise } \\sum_{t} r_t` },
        { p: 'Examples: game-playing AI, robots learning to walk, and the final tuning step of chatbots (RLHF).' },
        { live: 'sort', label: 'Your sorting' },
      ] },
    ],
    quiz: { q: 'A shop groups its customers into segments without knowing any segments in advance. Which type is this?', options: ['Supervised learning', 'Unsupervised learning (clustering)', 'Reinforcement learning', 'Not machine learning'], answer: 1, why: 'There are no labels to learn from; the model discovers the groups itself. That is clustering, a kind of unsupervised learning.' },
  },
  {
    id: 'basics-3', region: 'basics', n: 3, title: 'Number or category?', topic: 'Regression vs classification (binary, multi-class, multi-label)', tagline: 'The two big kinds of supervised learning',
    goal: 'For each prediction task, decide what kind of **answer** the model must give.',
    realWorld: 'Getting this right decides the model, the loss function and the metric you use.',
    hint: 'A number on a scale = regression. Exactly two options = binary. One of many = multi-class. Several tags at once = multi-label.',
    notes: [
      { title: 'Regression: predict a number', blocks: [
        { p: 'The answer is a **quantity** on a continuous scale: a price, a temperature, a time.' },
        { tex: `\\hat{y} \\in \\mathbb{R}` },
        { p: 'You will master this in **Regression Valley**.' },
      ] },
      { title: 'Classification: predict a category', blocks: [
        { p: '**Binary:** exactly two classes (spam / not spam).' },
        { tex: `\\hat{y} \\in \\{0, 1\\}` },
        { p: '**Multi-class:** one class out of many (which digit 0 to 9).' },
        { tex: `\\hat{y} \\in \\{1, 2, \\dots, K\\}` },
        { p: '**Multi-label:** several labels can be true at once (a film can be comedy **and** romance). Each label is its own yes/no.' },
        { tex: `\\hat{\\mathbf{y}} \\in \\{0, 1\\}^{K}` },
        { p: 'You will master binary classification in **Classification Forest**.' },
      ] },
      { title: 'Quick test', blocks: [
        { p: 'Can the answer be "3.7"? Regression. Is it a name or a tag? Classification. How many tags can be true at once decides binary, multi-class or multi-label.' },
        { live: 'sort', label: 'Your sorting' },
      ] },
    ],
    quiz: { q: 'Predicting how many minutes a food delivery will take is…', options: ['Binary classification', 'Multi-class classification', 'Regression', 'Unsupervised learning'], answer: 2, why: 'Minutes are a number on a continuous scale, so this is regression.' },
  },
  // ---------------- DATA SHORE ----------------
  {
    id: 'data-1', region: 'data', n: 1, title: 'Meet the data', topic: 'Datasets, features & labels', tagline: 'Rows, columns and the thing we predict',
    goal: 'Click each column to see it on the houses. Then pick the column a model should **predict**.',
    realWorld: 'Every ML project starts as a table like this: listings, patients, transactions.',
    hint: 'Which number would a buyer want to know before the house is sold?',
    notes: [
      { title: 'A dataset is a table', blocks: [
        { p: 'Each **row** is one example (one house). Each **column** is one thing we measured about it.' },
        { tex: `\\mathcal{D} = \\{(\\mathbf{x}_1, y_1), (\\mathbf{x}_2, y_2), \\dots, (\\mathbf{x}_n, y_n)\\}` },
        { live: 'n', label: 'This dataset' },
      ] },
      { title: 'Features and label', blocks: [
        { p: '**Features** $\\mathbf{x}$ are the inputs we already know (size, rooms, age).' },
        { p: 'The **label** $y$ is the answer we want the model to predict.' },
        { tex: `\\mathbf{x}_i = (\\text{size}_i,\\ \\text{rooms}_i,\\ \\text{age}_i) \\quad\\longrightarrow\\quad y_i = \\text{price}_i` },
      ] },
      { title: 'Supervised learning', blocks: [
        { p: 'When every example comes **with** its label, the model can learn by comparing its guesses to the real answers. That is supervised learning, and it is what the next islands are about.' },
      ] },
    ],
    quiz: { q: 'A bank wants to predict whether a loan will be repaid. What is the label?', options: ['The customer\'s income', 'Whether the loan was repaid', 'The loan amount', 'The customer\'s age'], answer: 1, why: 'The label is the outcome you want to predict. Income, amount and age are features you know beforehand.' },
  },
  {
    id: 'data-2', region: 'data', n: 2, title: 'Spot the pattern', topic: 'Correlation & feature selection', tagline: 'Some features say a lot, some say nothing',
    goal: 'Switch the horizontal axis between features. Find the one that predicts **price** best and lock it in.',
    realWorld: 'Choosing good features often matters more than choosing a fancy model.',
    hint: 'Look for the feature where the houses line up most tightly, going up or down.',
    notes: [
      { title: 'Patterns between columns', blocks: [
        { p: 'If price goes up whenever a feature goes up, the two are **positively correlated**. If one goes down as the other goes up, that is **negative** correlation.' },
      ] },
      { title: 'Measuring it: correlation r', blocks: [
        { tex: `r = \\frac{\\sum_i (x_i - \\bar{x})(y_i - \\bar{y})}{\\sqrt{\\sum_i (x_i - \\bar{x})^2}\\,\\sqrt{\\sum_i (y_i - \\bar{y})^2}}` },
        { p: '$r$ is between $-1$ and $1$. Near $\\pm 1$: a tight line. Near $0$: no straight-line pattern.' },
        { live: 'r', label: 'For the feature on screen' },
      ] },
      { title: 'Careful', blocks: [
        { p: 'Correlation is not causation. Ice-cream sales and sunburns rise together, but one does not cause the other: summer causes both.' },
      ] },
    ],
    quiz: { q: 'Feature A has r = −0.92 with the label, feature B has r = 0.15. Which is more useful for prediction?', options: ['B, because it is positive', 'A, because |r| is much larger', 'Neither, negative r is useless', 'They are equally useful'], answer: 1, why: 'Strength is about how close |r| is to 1. A strong negative pattern predicts just as well as a strong positive one.' },
  },
  {
    id: 'data-3', region: 'data', n: 3, title: 'Save some for the exam', topic: 'Train/test split & generalisation', tagline: 'Train set vs test set',
    goal: 'Use the slider to choose how many houses the model may **study**. Train it, then see how it does on houses it has **never seen**.',
    realWorld: 'A model that only looks good on data it memorised is useless in the real world.',
    hint: 'Most projects keep around 20% of the data aside. Try 70% to 85% for training.',
    notes: [
      { title: 'Why hold data back?', blocks: [
        { p: 'If you grade a student with the exact questions they practised, you learn nothing. A model is the same: we keep a **test set** it never sees during training.' },
      ] },
      { title: 'The split', blocks: [
        { tex: `\\mathcal{D} = \\mathcal{D}_{\\text{train}} \\cup \\mathcal{D}_{\\text{test}}, \\qquad \\mathcal{D}_{\\text{train}} \\cap \\mathcal{D}_{\\text{test}} = \\varnothing` },
        { live: 'split', label: 'Your split' },
      ] },
      { title: 'The honest grade', blocks: [
        { p: 'Test error estimates how the model will do on **new** data. Train error is usually lower; a big gap is a warning sign.' },
        { tex: `\\text{MSE}_{\\text{test}} = \\frac{1}{n_{\\text{test}}} \\sum_{i \\in \\text{test}} \\textcolor{${C.err}}{(y_i - \\hat{y}_i)^2}` },
        { live: 'errors', label: 'Your model' },
      ] },
    ],
    quiz: { q: 'Your model has train error 0.2 and test error 9.5. What most likely happened?', options: ['The test set is broken', 'The model memorised the training data', 'The model is perfect', 'You need less training data'], answer: 1, why: 'A large gap between train and test error usually means the model learned noise in the training data (overfitting). You will see this again in Regression Valley.' },
  },
  // ---------------- REGRESSION VALLEY ----------------
  {
    id: 'reg-1', region: 'regression', n: 1, title: 'Fit the line', topic: 'Linear regression & mean squared error', tagline: 'Your first model: a straight line',
    goal: 'Drag the two glowing orbs to move the line. Each square is the error for one house. **Make the squares as small as you can.**',
    realWorld: 'Linear regression still powers pricing, forecasting and A/B test analysis everywhere.',
    hint: 'Get the line through the middle of the cloud first, then tilt it.',
    notes: [
      { title: 'The model', blocks: [
        { p: 'A line that turns a house size $x$ into a predicted price $\\hat{y}$.' },
        { tex: `\\hat{y} = ${m}\\,x + ${b}` },
        { p: `$${m}$ is the **slope** (price added per extra unit of size). $${b}$ is the **intercept** (where the line starts).` },
        { live: 'line', label: 'Your line, live' },
      ] },
      { title: 'Measuring "wrong"', blocks: [
        { p: 'The gap between a real price and the line is the **error** (residual). Squaring it gives the squares you see, so big misses count much more.' },
        { tex: `\\text{MSE} = \\frac{1}{n}\\sum_{i=1}^{n} \\textcolor{${C.err}}{(y_i - \\hat{y}_i)^2}` },
        { live: 'mse', label: 'Right now' },
      ] },
      { title: 'How the computer does it', blocks: [
        { p: 'Start anywhere, check which way makes the error smaller, take a small step that way, repeat. This is **gradient descent**, and the next level is all about it.' },
        { tex: `${m} \\leftarrow ${m} - \\alpha \\frac{\\partial\\,\\text{MSE}}{\\partial ${m}}, \\qquad ${b} \\leftarrow ${b} - \\alpha \\frac{\\partial\\,\\text{MSE}}{\\partial ${b}}` },
      ] },
    ],
    quiz: { q: 'Why do we square the errors instead of just adding them?', options: ['Squares are faster to compute', 'So positive and negative errors don\'t cancel, and big misses count more', 'To make the numbers smaller', 'It is just a tradition'], answer: 1, why: 'An error of +3 and −3 would cancel to 0 if we just added them. Squaring makes every error positive and punishes big misses more.' },
  },
  {
    id: 'reg-2', region: 'regression', n: 2, title: 'Roll downhill', topic: 'Gradient descent & learning rate', tagline: 'Gradient descent and the learning rate',
    goal: 'Every point on this landscape is one possible line; height is its error. Pick a **learning rate** and step the ball down to the lowest point.',
    realWorld: 'Every neural network, including the ones behind chatbots, is trained by this exact idea.',
    hint: 'Too small and the ball crawls; too big and it flies off. Find the biggest α that still settles (try around 0.2).',
    notes: [
      { title: 'The loss landscape', blocks: [
        { p: `Each spot is a pair $(${m}, ${b})$, a different line. The height is its MSE. Training = finding the lowest point.` },
      ] },
      { title: 'The gradient points uphill', blocks: [
        { tex: `\\frac{\\partial\\,\\text{MSE}}{\\partial ${m}} = -\\frac{2}{n}\\sum_i x_i\\,(y_i - \\hat{y}_i), \\qquad \\frac{\\partial\\,\\text{MSE}}{\\partial ${b}} = -\\frac{2}{n}\\sum_i (y_i - \\hat{y}_i)` },
        { p: 'So we step the **opposite** way, scaled by the learning rate $\\alpha$.' },
        { live: 'grad', label: 'At the ball, now' },
      ] },
      { title: 'The learning rate', blocks: [
        { tex: `\\theta_{t+1} = \\theta_t - \\alpha\\,\\nabla \\text{MSE}(\\theta_t)` },
        { p: 'Small $\\alpha$: slow but safe. Large $\\alpha$: fast, until it overshoots and **diverges**. Picking it well is one of the most important choices when training any model.' },
        { live: 'lr', label: 'Your run' },
      ] },
    ],
    quiz: { q: 'Training loss gets bigger every step and shoots to infinity. What should you try first?', options: ['Increase the learning rate', 'Decrease the learning rate', 'Add more data', 'Train for longer'], answer: 1, why: 'Exploding loss is the classic sign of a learning rate that is too large: each step jumps past the valley floor and lands higher up the other side.' },
  },
  {
    id: 'reg-3', region: 'regression', n: 3, title: 'Too wiggly?', topic: 'Polynomial regression, overfitting & underfitting', tagline: 'Underfitting, overfitting and the sweet spot',
    goal: 'Change how bendy the curve can be (its **degree**). Then reveal the test houses and pick the degree that predicts **new** data best.',
    realWorld: 'The bias–variance trade-off decides model size in every ML system, from spam filters to LLMs.',
    hint: 'The curve that hits every training dot is rarely the best one on the test dots.',
    notes: [
      { title: 'Curves, not just lines', blocks: [
        { p: 'A polynomial of degree $d$ can bend $d-1$ times. More degree means more flexibility.' },
        { tex: `\\hat{y} = w_0 + w_1 x + w_2 x^2 + \\dots + w_d x^d` },
        { live: 'deg', label: 'Your curve' },
      ] },
      { title: 'Two ways to fail', blocks: [
        { p: '**Underfitting**: too simple, misses the pattern (high train *and* test error).' },
        { p: '**Overfitting**: so flexible it memorises noise (tiny train error, big test error).' },
        { live: 'errs', label: 'Errors' },
      ] },
      { title: 'The sweet spot', blocks: [
        { p: 'We pick the model with the lowest error on data it has not seen. In practice we use a separate **validation set** for this, and keep the test set for the very end.' },
      ] },
    ],
    quiz: { q: 'Degree 9 gives train error 0.01 and test error 14. Degree 3 gives 0.8 and 1.1. Which would you ship?', options: ['Degree 9, its train error is tiny', 'Degree 3, it does better on new data', 'Neither', 'Whichever trains faster'], answer: 1, why: 'Only performance on unseen data matters in the real world. Degree 9 memorised the training points.' },
  },
  // ---------------- CLASSIFICATION FOREST ----------------
  {
    id: 'cls-1', region: 'classification', n: 1, title: 'Draw the border', topic: 'Linear classifiers & decision boundaries', tagline: 'Decision boundaries',
    goal: 'The forest has two kinds of glowshrooms: **safe** and **toxic**. Drag the orbs so the line separates them. Get at least 90% right.',
    realWorld: 'Spam vs not spam, fraud vs normal, tumour vs healthy: all start as a border between two groups.',
    hint: 'Toxic ones tend to be bigger and glow brighter. Angle the line between the two clouds.',
    notes: [
      { title: 'Classification', blocks: [
        { p: 'Instead of predicting a number, we predict a **class**. Here each mushroom has two features: cap size $x_1$ and glow $x_2$.' },
      ] },
      { title: 'A linear decision boundary', blocks: [
        { p: 'The border is a line. Points on one side are called "toxic", on the other "safe".' },
        { tex: `w_1 x_1 + w_2 x_2 + b = 0` },
        { tex: `\\hat{y} = \\begin{cases} \\text{toxic} & \\text{if } w_1 x_1 + w_2 x_2 + b > 0 \\\\ \\text{safe} & \\text{otherwise} \\end{cases}` },
        { live: 'boundary', label: 'Your border' },
      ] },
      { title: 'Accuracy', blocks: [
        { tex: `\\text{accuracy} = \\frac{\\text{correct predictions}}{\\text{all predictions}}` },
        { live: 'acc', label: 'Right now' },
      ] },
    ],
    quiz: { q: 'What does a classifier\'s decision boundary do?', options: ['Draws the best-fit line through all points', 'Splits the feature space into regions that get different classes', 'Removes outliers', 'Measures correlation'], answer: 1, why: 'Every point on one side gets one class, every point on the other side gets the other class.' },
  },
  {
    id: 'cls-2', region: 'classification', n: 2, title: 'How sure are we?', topic: 'Logistic regression & log loss', tagline: 'Probabilities with the sigmoid',
    goal: 'Mushrooms at the top are toxic, at the bottom safe. Shape the S-curve with the sliders so it gives **high probability to toxic** and **low to safe**.',
    realWorld: 'Logistic regression gives probabilities, which doctors and banks need more than plain yes/no.',
    hint: 'Move the middle of the S to where the two groups meet, then make it steeper.',
    notes: [
      { title: 'From scores to probabilities', blocks: [
        { p: 'A border says yes/no. Often we want **how likely**. The sigmoid squashes any number into $0$ to $1$.' },
        { tex: `\\sigma(z) = \\frac{1}{1 + e^{-z}}, \\qquad p(\\text{toxic}\\mid x) = \\sigma(w\\,x + b)` },
        { live: 'sig', label: 'Your curve' },
      ] },
      { title: 'Log loss', blocks: [
        { p: 'Being confident **and wrong** is punished heavily. That is what log loss (cross-entropy) measures.' },
        { tex: `\\mathcal{L} = -\\frac{1}{n}\\sum_i \\big[\\, y_i \\log p_i + (1-y_i)\\log(1-p_i) \\,\\big]` },
        { live: 'loss', label: 'Right now' },
      ] },
      { title: 'This is logistic regression', blocks: [
        { p: 'It is trained with gradient descent too, the same ball rolling downhill, just on the log loss landscape.' },
      ] },
    ],
    quiz: { q: 'A model says p = 0.99 for a mushroom that is actually safe. What happens to log loss?', options: ['Almost nothing', 'It becomes very large', 'It becomes zero', 'It becomes negative'], answer: 1, why: 'log(1 − 0.99) is a big negative number, so the loss is large. Confident mistakes cost the most.' },
  },
  {
    id: 'cls-3', region: 'classification', n: 3, title: 'Pick the threshold', topic: 'Confusion matrix, precision & recall', tagline: 'Precision, recall and the confusion matrix',
    goal: 'Eating a toxic mushroom is dangerous. Move the threshold so you **catch at least 95% of toxic ones** while flagging as few safe ones as possible.',
    realWorld: 'Medical tests and fraud systems tune this exact threshold depending on which mistake is worse.',
    hint: 'Lower the threshold until recall reaches 95%, then stop. Going lower only hurts precision.',
    notes: [
      { title: 'The confusion matrix', blocks: [
        { p: 'Four outcomes: true positives (TP), false positives (FP), false negatives (FN) and true negatives (TN).' },
        { live: 'cm', label: 'Right now' },
      ] },
      { title: 'Precision and recall', blocks: [
        { tex: `\\text{precision} = \\frac{TP}{TP + FP} \\qquad \\text{recall} = \\frac{TP}{TP + FN}` },
        { p: '**Precision**: of the ones we flagged, how many were really toxic? **Recall**: of all toxic ones, how many did we catch?' },
        { live: 'pr', label: 'Your threshold' },
      ] },
      { title: 'The trade-off', blocks: [
        { p: 'Lowering the threshold catches more toxic mushrooms (recall up) but flags more safe ones (precision down). Which mistake is worse decides where you stop.' },
      ] },
    ],
    quiz: { q: 'For a cancer screening test, which mistake is usually worse?', options: ['False positive: a healthy person gets a follow-up test', 'False negative: a sick person is told they are fine', 'Both are equally bad', 'Neither matters'], answer: 1, why: 'Missing a real case can be fatal, so screening tests favour high recall and accept more false alarms.' },
  },
];

export const levelById = (id: string) => LEVELS.find(l => l.id === id)!;
export const levelsOf = (r: RegionId) => LEVELS.filter(l => l.region === r);
export const nextLevel = (id: string) => LEVELS[LEVELS.findIndex(l => l.id === id) + 1];
