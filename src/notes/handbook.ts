// The full course handbook: worked examples, more examples and common mistakes for every topic,
// the end-to-end ML workflow, a glossary and an exam / interview question bank.
import { C, type Note } from '../curriculum';

const t = String.raw;
const m = `\\textcolor{${C.model}}{m}`;
const b = `\\textcolor{${C.param}}{b}`;

/** Extra pages added after each level's own notes in the full notebook. */
export const EXTRA: Record<string, Note[]> = {
  'basics-1': [
    { title: 'Worked example: a rule the computer learns', blocks: [
      { p: 'Students and whether they passed, with hours studied: (1 h, fail), (2 h, fail), (3 h, fail), (5 h, pass), (6 h, pass), (8 h, pass).' },
      { p: 'A simple model is a threshold: predict **pass** if hours $> \\theta$. Learning means choosing $\\theta$ with the fewest mistakes.' },
      { tex: t`\theta = 2 \Rightarrow 1 \text{ mistake}, \quad \theta = 4 \Rightarrow 0 \text{ mistakes}, \quad \theta = 7 \Rightarrow 2 \text{ mistakes}` },
      { p: 'So the learned rule is "pass if hours > 4". Nobody wrote 4 into the program: it came from the data. That is machine learning in its smallest form.' },
    ] },
    { title: 'Common mistakes', blocks: [
      { p: '**Using ML when a rule is enough.** If the logic fits in a few clear if-statements, ML only adds cost and risk.' },
      { p: '**Thinking ML understands.** A model finds statistical patterns in its training data; it can be confidently wrong on data unlike what it saw.' },
    ] },
  ],
  'basics-2': [
    { title: 'Worked example: unsupervised grouping', blocks: [
      { p: 'Clustering (k-means) puts points into $k$ groups. Each group is summarised by its **centroid**, the mean of its points.' },
      { p: 'Group A has customers spending ₹200, ₹300 and ₹400 a month:' },
      { tex: t`\mu_A = \frac{200 + 300 + 400}{3} = 300` },
      { p: 'A new customer spending ₹350 is closer to 300 than to another centroid at 1500, so they join group A. k-means repeats "assign to nearest centroid, recompute centroids" until nothing changes.' },
    ] },
    { title: 'Worked example: reinforcement reward', blocks: [
      { p: 'An agent gets rewards 1, 0 and 5 over three steps. Future rewards are worth a little less, using a discount $\\gamma = 0.9$:' },
      { tex: t`G = r_1 + \gamma r_2 + \gamma^2 r_3 = 1 + 0.9(0) + 0.81(5) = 5.05` },
      { p: 'The agent learns actions that make this total return $G$ as large as possible.' },
    ] },
    { title: 'Also worth knowing', blocks: [
      { p: '**Semi-supervised:** a few labelled examples plus many unlabelled ones. **Self-supervised:** labels are made from the data itself, such as predicting the next word. This is how large language models are pre-trained.' },
    ] },
  ],
  'basics-3': [
    { title: 'Worked example: encoding the answer', blocks: [
      { p: '**Regression:** delivery time $y = 27.5$ minutes. One number.' },
      { p: '**Binary:** spam $\\Rightarrow y = 1$, not spam $\\Rightarrow y = 0$.' },
      { p: '**Multi-class** (digits 0 to 9) uses one-hot encoding. Digit 3 becomes:' },
      { tex: t`\mathbf{y} = (0, 0, 0, 1, 0, 0, 0, 0, 0, 0)` },
      { p: '**Multi-label** (comedy, romance, horror): a romantic comedy is' },
      { tex: t`\mathbf{y} = (1, 1, 0)` },
      { p: 'One-hot has exactly one 1. Multi-label can have any number of 1s.' },
    ] },
    { title: 'Common mistakes', blocks: [
      { p: '**Numbers that are really categories.** PIN codes or product IDs are numbers, but predicting "the average PIN code" makes no sense: treat them as classes.' },
      { p: '**Ordered categories** (small / medium / large) sit in between; they are often treated as classification or as ordinal regression.' },
    ] },
  ],
  'data-1': [
    { title: 'Worked example: the data matrix', blocks: [
      { p: 'Three houses with size, rooms and age become a matrix $X$ with one row per house, plus a label vector $\\mathbf{y}$ of prices:' },
      { tex: t`X = \begin{pmatrix} 1.2 & 2 & 10 \\ 2.0 & 3 & 4 \\ 0.8 & 1 & 25 \end{pmatrix}, \qquad \mathbf{y} = \begin{pmatrix} 4.1 \\ 6.0 \\ 2.7 \end{pmatrix}` },
      { p: '$X$ has shape $n \\times d$: $n = 3$ examples, $d = 3$ features.' },
    ] },
    { title: 'Worked example: one-hot encoding a category', blocks: [
      { p: 'Models need numbers. A "city" feature with values Delhi, Mumbai and Pune becomes three 0/1 columns:' },
      { tex: t`\text{Mumbai} \rightarrow (0, 1, 0)` },
      { p: 'Do not encode them as 1, 2, 3: that would tell the model Pune is "three times" Delhi.' },
    ] },
    { title: 'Common mistakes', blocks: [
      { p: '**Target leakage:** a feature that secretly contains the answer, such as "final sale price after negotiation" when predicting the listed price. The model looks perfect in testing and fails in reality.' },
      { p: '**Ignoring missing values:** fill them (mean, median, most common value) or flag them, but decide on purpose.' },
    ] },
  ],
  'data-2': [
    { title: 'Worked example: computing r by hand', blocks: [
      { p: 'Data: $x = (1, 2, 3)$, $y = (2, 4, 5)$. Means: $\\bar{x} = 2$, $\\bar{y} = 3.67$.' },
      { tex: t`\sum (x_i - \bar{x})(y_i - \bar{y}) = (-1)(-1.67) + 0(0.33) + 1(1.33) = 3` },
      { tex: t`\sum (x_i - \bar{x})^2 = 2, \qquad \sum (y_i - \bar{y})^2 = 4.67` },
      { tex: t`r = \frac{3}{\sqrt{2 \times 4.67}} = \frac{3}{3.06} \approx 0.98` },
      { p: 'A very strong positive relationship.' },
    ] },
    { title: 'Feature scaling', blocks: [
      { p: 'Features on very different scales (size in m², age in years) slow down gradient descent and confuse distance-based models. **Standardisation** rescales each feature to mean 0 and spread 1:' },
      { tex: t`z = \frac{x - \mu}{\sigma}` },
      { p: 'Example: ages with $\\mu = 20$, $\\sigma = 5$. An age of 30 becomes $z = (30 - 20)/5 = 2$. **Min-max scaling** maps to $[0, 1]$ instead: $x\' = (x - x_{\\min}) / (x_{\\max} - x_{\\min})$.' },
    ] },
    { title: 'Common mistakes', blocks: [
      { p: '**r only sees straight lines.** $y = x^2$ on $x \\in [-1, 1]$ has $r \\approx 0$ even though $y$ depends perfectly on $x$.' },
      { p: '**Scaling with test data:** compute $\\mu$ and $\\sigma$ on the training set only, then apply them to the test set.' },
    ] },
  ],
  'data-3': [
    { title: 'Worked example: splits and folds', blocks: [
      { p: '1000 rows with an 80/20 split: 800 for training and 200 for testing.' },
      { p: 'With a **validation set** as well (70/15/15): 700 train, 150 validation (for choosing settings), 150 test (touched once, at the end).' },
      { p: '**k-fold cross-validation** with $k = 5$: split the 800 training rows into 5 folds of 160. Train 5 times, each time validating on a different fold, and average the scores:' },
      { tex: t`\text{CV score} = \frac{1}{k}\sum_{j=1}^{k} \text{score}_j` },
    ] },
    { title: 'Common mistakes', blocks: [
      { p: '**Shuffling time series.** For data ordered in time (stock prices, sales), train on the past and test on the future. A random split leaks the future into training.' },
      { p: '**Imbalanced splits.** With rare classes, use a **stratified** split so the train and test sets have the same class proportions.' },
      { p: '**Tuning on the test set.** Once you pick settings by looking at test scores, the test set is no longer an honest grade.' },
    ] },
  ],
  'reg-1': [
    { title: 'Worked example: least squares by hand', blocks: [
      { p: 'Data: $x = (1, 2, 3)$, $y = (2, 4, 5)$. The best line has a closed-form solution:' },
      { tex: t`${m} = \frac{\sum (x_i - \bar{x})(y_i - \bar{y})}{\sum (x_i - \bar{x})^2} = \frac{3}{2} = 1.5, \qquad ${b} = \bar{y} - ${m}\,\bar{x} = 3.67 - 1.5 \times 2 = 0.67` },
      { p: 'Predictions $\\hat{y} = (2.17, 3.67, 5.17)$, residuals $(-0.17, 0.33, -0.17)$:' },
      { tex: t`\text{MSE} = \frac{0.028 + 0.111 + 0.028}{3} = 0.056` },
    ] },
    { title: 'Other regression metrics', blocks: [
      { tex: t`\text{RMSE} = \sqrt{\text{MSE}}, \qquad \text{MAE} = \frac{1}{n}\sum |y_i - \hat{y}_i|` },
      { tex: t`R^2 = 1 - \frac{\sum (y_i - \hat{y}_i)^2}{\sum (y_i - \bar{y})^2}` },
      { p: 'For the example: $R^2 = 1 - 0.167 / 4.67 = 0.96$, so the line explains 96% of the variation in $y$. **RMSE** is in the same units as $y$; **MAE** is less sensitive to outliers than MSE.' },
    ] },
    { title: 'Many features', blocks: [
      { p: 'With $d$ features the line becomes a plane (or hyperplane). In matrix form, and its closed-form solution (the normal equation):' },
      { tex: t`\hat{\mathbf{y}} = X\mathbf{w}, \qquad \mathbf{w} = (X^\top X)^{-1} X^\top \mathbf{y}` },
    ] },
    { title: 'Common mistakes', blocks: [
      { p: '**Outliers** pull a squared-error line strongly toward them. Check residual plots.' },
      { p: '**Extrapolating:** a line fitted on houses of 60 to 280 m² says little about a 2000 m² mansion.' },
    ] },
  ],
  'reg-2': [
    { title: 'Worked example: one gradient step', blocks: [
      { p: 'Data $x = (1, 2, 3)$, $y = (2, 4, 5)$. Start at $m = 0$, $b = 0$ (so every $\\hat{y} = 0$) with $\\alpha = 0.1$.' },
      { tex: t`\frac{\partial\,\text{MSE}}{\partial ${m}} = -\frac{2}{3}(1 \cdot 2 + 2 \cdot 4 + 3 \cdot 5) = -16.67, \qquad \frac{\partial\,\text{MSE}}{\partial ${b}} = -\frac{2}{3}(2 + 4 + 5) = -7.33` },
      { tex: t`${m} \leftarrow 0 - 0.1(-16.67) = 1.67, \qquad ${b} \leftarrow 0 - 0.1(-7.33) = 0.73` },
      { p: 'MSE drops from 15 to about 0.11 in one step. Repeating moves $(m, b)$ toward the least-squares answer $(1.5, 0.67)$.' },
    ] },
    { title: 'Batch, stochastic and mini-batch', blocks: [
      { p: '**Batch** gradient descent uses all $n$ examples per step (accurate, slow on big data). **Stochastic (SGD)** uses one random example per step (fast, noisy). **Mini-batch** uses a small batch, typically 32 to 512, and is the standard for neural networks.' },
      { p: 'Improved optimisers such as **Momentum** and **Adam** keep a running average of past gradients to move faster along long valleys like the one you saw.' },
    ] },
    { title: 'Common mistakes', blocks: [
      { p: '**Unscaled features** make the valley long and thin, forcing a tiny learning rate. Standardise first.' },
      { p: '**Stopping too early or never:** watch the validation loss and stop when it stops improving (early stopping).' },
    ] },
  ],
  'reg-3': [
    { title: 'Worked example: why the wiggly curve fails', blocks: [
      { p: 'With $n$ points, a polynomial of degree $n - 1$ can pass through **every** point exactly, so its training error is 0, even if the points are pure noise. Its test error is usually large.' },
      { p: 'Typical numbers from the level: degree 1 has train 1.10 / test 1.25 (underfit), degree 3 has 0.10 / 0.16 (good), degree 9 has 0.00 / 6.80 (overfit).' },
    ] },
    { title: 'Regularisation', blocks: [
      { p: 'Instead of only choosing the degree, we can penalise large weights so the curve stays smooth:' },
      { tex: t`\text{Ridge (L2): } \ \mathcal{L} = \text{MSE} + \lambda \sum_j w_j^2 \qquad \text{Lasso (L1): } \ \mathcal{L} = \text{MSE} + \lambda \sum_j |w_j|` },
      { p: 'Bigger $\\lambda$ means a simpler model. Lasso can push weights to exactly 0, which also selects features.' },
    ] },
    { title: 'The bias–variance trade-off', blocks: [
      { tex: t`\mathbb{E}\big[(y - \hat{y})^2\big] = \text{Bias}^2 + \text{Variance} + \sigma^2_{\text{noise}}` },
      { p: '**Bias:** error from a model too simple to capture the pattern (underfitting). **Variance:** error from a model that changes a lot with the training sample (overfitting). The noise term cannot be removed by any model.' },
    ] },
    { title: 'How to fight overfitting', blocks: [
      { p: 'More data, a simpler model, regularisation, cross-validation for choosing settings, early stopping, and (for neural networks) dropout and data augmentation.' },
    ] },
  ],
  'cls-1': [
    { title: 'Worked example: classifying two points', blocks: [
      { p: 'A boundary with $w_1 = 1$, $w_2 = 1$, $b = -3$: predict toxic when $x_1 + x_2 - 3 > 0$.' },
      { tex: t`(1, 1): \ 1 + 1 - 3 = -1 < 0 \Rightarrow \text{safe} \qquad (2, 2): \ 2 + 2 - 3 = 1 > 0 \Rightarrow \text{toxic}` },
    ] },
    { title: 'The perceptron: learning the border', blocks: [
      { p: 'Labels $y \\in \\{-1, +1\\}$. For each misclassified point, nudge the weights toward it:' },
      { tex: t`\mathbf{w} \leftarrow \mathbf{w} + \eta\, y_i\, \mathbf{x}_i, \qquad b \leftarrow b + \eta\, y_i` },
      { p: 'If the classes can be separated by a line, the perceptron is guaranteed to find one.' },
    ] },
    { title: 'Other classifiers to know', blocks: [
      { p: '**k-nearest neighbours:** label a point by the majority of its $k$ closest training points. **Decision trees:** a series of yes/no questions on features. **Random forests:** many trees voting. **SVM:** the line with the widest margin between classes. **Neural networks:** many layers that can draw curved boundaries.' },
    ] },
  ],
  'cls-2': [
    { title: 'Worked example: sigmoid values', blocks: [
      { tex: t`\sigma(0) = 0.5, \qquad \sigma(2) = \frac{1}{1 + e^{-2}} = 0.88, \qquad \sigma(-2) = 0.12` },
      { p: 'A score of 0 means "no idea"; large positive scores mean "very likely toxic".' },
    ] },
    { title: 'Worked example: log loss', blocks: [
      { p: 'A toxic mushroom ($y = 1$):' },
      { tex: t`p = 0.9: \ -\ln 0.9 = 0.105 \qquad p = 0.5: \ -\ln 0.5 = 0.693 \qquad p = 0.1: \ -\ln 0.1 = 2.303` },
      { p: 'The confident wrong answer costs 22 times more than the confident right one.' },
    ] },
    { title: 'Gradient for logistic regression', blocks: [
      { tex: t`\frac{\partial \mathcal{L}}{\partial w_j} = \frac{1}{n}\sum_i (p_i - y_i)\, x_{ij}` },
      { p: 'The same shape as linear regression: (prediction − truth) × input. Training is gradient descent, as in Regression Valley.' },
    ] },
    { title: 'More than two classes: softmax', blocks: [
      { p: 'For $K$ classes the model outputs $K$ scores $z_k$ and turns them into probabilities that add up to 1:' },
      { tex: t`p_k = \frac{e^{z_k}}{\sum_{j} e^{z_j}}, \qquad \mathbf{z} = (2, 1, 0) \Rightarrow \mathbf{p} = (0.67, 0.24, 0.09)` },
    ] },
  ],
  'cls-3': [
    { title: 'Worked example: all the metrics', blocks: [
      { p: '100 patients: TP = 40, FP = 10, FN = 5, TN = 45.' },
      { tex: t`\text{accuracy} = \frac{40 + 45}{100} = 0.85, \qquad \text{precision} = \frac{40}{50} = 0.80, \qquad \text{recall} = \frac{40}{45} = 0.89` },
      { tex: t`F_1 = \frac{2 \cdot P \cdot R}{P + R} = \frac{2(0.80)(0.89)}{1.69} = 0.84, \qquad \text{specificity} = \frac{TN}{TN + FP} = \frac{45}{55} = 0.82` },
    ] },
    { title: 'ROC curve and AUC', blocks: [
      { p: 'Sweep the threshold from 1 to 0 and plot recall (true positive rate) against the false positive rate $FP / (FP + TN)$. The **area under the curve (AUC)** summarises the model across all thresholds: 1.0 is perfect, 0.5 is random guessing.' },
    ] },
    { title: 'Common mistakes', blocks: [
      { p: '**Accuracy on imbalanced data.** If 1% of transactions are fraud, a model that always says "not fraud" is 99% accurate and completely useless. Use precision, recall, F1 or PR-AUC.' },
      { p: '**Fixing the threshold at 0.5.** The right threshold depends on the cost of each kind of mistake.' },
    ] },
  ],
};

export const WORKFLOW: Note[] = [
  { title: 'The ML workflow, end to end', blocks: [
    { p: '**1. Frame the problem.** What exactly is predicted, for whom, and what counts as success? Is ML even needed?' },
    { p: '**2. Collect data.** Enough examples, representative of real use, labelled correctly.' },
    { p: '**3. Explore and clean.** Plot it, fix or remove errors, handle missing values and outliers.' },
    { p: '**4. Engineer features.** Encode categories, scale numbers, create useful new features, avoid leakage.' },
    { p: '**5. Split.** Train / validation / test (or cross-validation), stratified or time-based when needed.' },
    { p: '**6. Train a baseline.** Start simple (mean prediction, linear or logistic regression) so later gains are measurable.' },
    { p: '**7. Improve.** Try stronger models, tune hyperparameters on validation data, regularise.' },
    { p: '**8. Evaluate honestly.** On the untouched test set, with metrics that match the real cost of mistakes.' },
    { p: '**9. Deploy and monitor.** Real-world data drifts; watch performance and retrain when it drops.' },
  ] },
];

export const GLOSSARY: [string, string][] = [
  ['Model', 'A function with learnable parameters that maps inputs to predictions.'],
  ['Parameters (weights)', 'Numbers inside the model learned from data, such as m and b.'],
  ['Hyperparameters', 'Settings chosen by you, not learned: learning rate, polynomial degree, k in k-NN, λ.'],
  ['Feature', 'An input variable describing an example.'],
  ['Label (target)', 'The answer the model should predict.'],
  ['Loss function', 'Measures how wrong predictions are on one example or a batch; training minimises it.'],
  ['Epoch', 'One full pass of the training data through the learning algorithm.'],
  ['Gradient', 'The vector of partial derivatives; points in the direction of steepest increase of the loss.'],
  ['Learning rate (α)', 'Step size in gradient descent.'],
  ['Overfitting', 'Fitting noise in the training data; low train error, high test error.'],
  ['Underfitting', 'Model too simple; high train and test error.'],
  ['Regularisation', 'A penalty on model complexity (L1, L2, dropout) to reduce overfitting.'],
  ['Cross-validation', 'Repeated train/validate splits to estimate performance reliably.'],
  ['Decision boundary', 'Where a classifier switches from one class to another.'],
  ['Sigmoid', 'σ(z) = 1/(1 + e^(−z)); squashes a score into a probability.'],
  ['Softmax', 'Turns K scores into K probabilities that sum to 1.'],
  ['Precision', 'Of predicted positives, the fraction that are truly positive.'],
  ['Recall', 'Of actual positives, the fraction the model found.'],
  ['F1 score', 'Harmonic mean of precision and recall.'],
  ['Data leakage', 'Information from outside the training data (often the answer) sneaking into features.'],
];

export type QA = { cat: string; q: string; a: string };
export const QUESTIONS: QA[] = [
  // Fundamentals
  { cat: 'Fundamentals', q: 'Define machine learning. How is it different from traditional programming?', a: 'ML builds models that learn patterns from data instead of following hand-written rules. Traditional: rules + data → answers. ML: data + answers → rules (a model) that then produce answers for new data.' },
  { cat: 'Fundamentals', q: 'Explain supervised, unsupervised and reinforcement learning with one example each.', a: 'Supervised learns from labelled pairs (x, y), e.g. house-price prediction. Unsupervised finds structure in unlabelled data, e.g. customer clustering. Reinforcement learns actions from rewards through trial and error, e.g. a game-playing agent.' },
  { cat: 'Fundamentals', q: 'What is the difference between regression and classification?', a: 'Regression predicts a continuous number (price, temperature); classification predicts a discrete category (spam / not spam, digit 0–9).' },
  { cat: 'Fundamentals', q: 'Differentiate binary, multi-class and multi-label classification.', a: 'Binary: two classes. Multi-class: exactly one of K classes. Multi-label: any subset of K labels can be true at once (a film tagged comedy and romance).' },
  { cat: 'Fundamentals', q: 'What are parameters and hyperparameters? Give examples.', a: 'Parameters are learned from data (weights, slope m, intercept b). Hyperparameters are set before training (learning rate, number of trees, polynomial degree, regularisation strength λ).' },
  { cat: 'Fundamentals', q: 'What is a loss function? Name two for regression and one for classification.', a: 'A function measuring prediction error that training minimises. Regression: MSE, MAE (also Huber). Classification: log loss / cross-entropy (also hinge loss).' },
  { cat: 'Fundamentals', q: 'What is self-supervised learning and where is it used?', a: 'Labels are generated from the data itself (predict the next word, a masked word or a hidden patch). It is used to pre-train large language models and vision models on unlabelled data.' },
  { cat: 'Fundamentals', q: 'When should you NOT use machine learning?', a: 'When a simple deterministic rule solves the problem, when there is too little or poor-quality data, when errors are unacceptable and the system must be fully explainable, or when the cost outweighs the benefit.' },
  { cat: 'Fundamentals', q: 'What is the difference between a model and an algorithm in ML?', a: 'The algorithm is the learning procedure (e.g. gradient descent for linear regression); the model is the result of running it on data: the trained function with its learned parameters.' },
  { cat: 'Fundamentals', q: 'Compute the discounted return for rewards (2, 0, 4) with γ = 0.5.', a: 'G = 2 + 0.5(0) + 0.25(4) = 3.' },
  // Data
  { cat: 'Data & features', q: 'What are features and labels? Identify them for predicting loan default.', a: 'Features are known inputs (income, loan amount, credit history); the label is the outcome to predict (defaulted: yes/no).' },
  { cat: 'Data & features', q: 'Why do we split data into training and test sets?', a: 'To estimate performance on unseen data. Evaluating on training data rewards memorisation and gives an over-optimistic score.' },
  { cat: 'Data & features', q: 'What is the role of a validation set?', a: 'It is used to choose hyperparameters and models. The test set is kept untouched for one final, unbiased evaluation.' },
  { cat: 'Data & features', q: 'Explain k-fold cross-validation. Why use it?', a: 'Split training data into k folds; train k times, each time validating on a different fold, and average the scores. It uses data efficiently and gives a more stable estimate than a single split.' },
  { cat: 'Data & features', q: 'What is data leakage? Give an example.', a: 'When training features contain information unavailable at prediction time, often the answer itself. Example: using "days in hospital" to predict whether a patient will be admitted, or scaling with statistics computed on the full dataset including test rows.' },
  { cat: 'Data & features', q: 'Why and how do we scale features?', a: 'Different scales slow gradient descent and distort distance-based models. Standardisation: z = (x − μ)/σ. Min-max: (x − min)/(max − min). Fit the scaler on training data only.' },
  { cat: 'Data & features', q: 'A feature has mean 50 and standard deviation 10. Standardise x = 65.', a: 'z = (65 − 50)/10 = 1.5.' },
  { cat: 'Data & features', q: 'How do you handle categorical variables?', a: 'One-hot encoding for unordered categories, ordinal encoding for ordered ones, and target or frequency encoding for very many categories (carefully, to avoid leakage).' },
  { cat: 'Data & features', q: 'List ways to handle missing values.', a: 'Drop rows or columns (if few or useless), impute with mean / median / mode, use model-based imputation, or add a "was missing" indicator feature.' },
  { cat: 'Data & features', q: 'Compute Pearson r for x = (1, 2, 3) and y = (2, 4, 5).', a: 'Σdxdy = 3, Σdx² = 2, Σdy² = 4.67, so r = 3/√(2 × 4.67) ≈ 0.98.' },
  { cat: 'Data & features', q: 'Does high correlation imply causation? Explain.', a: 'No. A hidden third variable can drive both (summer increases both ice-cream sales and sunburn), or the link can be coincidence. Causation needs experiments or causal analysis.' },
  { cat: 'Data & features', q: 'What is a stratified split and when is it needed?', a: 'A split that keeps class proportions the same in train and test. Needed for imbalanced classification, so rare classes appear in both sets.' },
  // Regression
  { cat: 'Regression', q: 'Write the equation of simple linear regression and explain each term.', a: 'ŷ = mx + b: ŷ is the prediction, x the input feature, m the slope (change in ŷ per unit of x), b the intercept (prediction at x = 0).' },
  { cat: 'Regression', q: 'Why does linear regression minimise squared errors instead of plain errors?', a: 'Plain errors cancel (+3 and −3 sum to 0). Squaring makes all errors positive, penalises large errors more, and gives a smooth function with a closed-form solution.' },
  { cat: 'Regression', q: 'Fit a least-squares line to (1, 2), (2, 4), (3, 5).', a: 'x̄ = 2, ȳ = 3.67. m = 3/2 = 1.5, b = 3.67 − 1.5(2) = 0.67. So ŷ = 1.5x + 0.67.' },
  { cat: 'Regression', q: 'For that line, compute the MSE.', a: 'Predictions 2.17, 3.67, 5.17; residuals −0.17, 0.33, −0.17; MSE = (0.028 + 0.111 + 0.028)/3 ≈ 0.056.' },
  { cat: 'Regression', q: 'What do R², RMSE and MAE tell you?', a: 'R² is the fraction of variance explained (1 is perfect). RMSE is the typical error in the units of y, sensitive to outliers. MAE is the average absolute error, more robust to outliers.' },
  { cat: 'Regression', q: 'Can R² be negative? When?', a: 'Yes, on test data, when the model predicts worse than always predicting the mean of y.' },
  { cat: 'Regression', q: 'State the normal equation for linear regression. When would you avoid it?', a: 'w = (XᵀX)⁻¹Xᵀy. Avoid it with very many features (inverting a d × d matrix is costly) or when XᵀX is singular; use gradient descent instead.' },
  { cat: 'Regression', q: 'What are the assumptions of linear regression?', a: 'Linear relationship, independent errors, constant error variance (homoscedasticity), approximately normal errors (for inference), and little multicollinearity among features.' },
  { cat: 'Regression', q: 'What is multicollinearity and why is it a problem?', a: 'Features strongly correlated with each other. Coefficients become unstable and hard to interpret, although predictions may still be fine. Fix by removing features, PCA or ridge regression.' },
  { cat: 'Regression', q: 'How does polynomial regression differ from linear regression?', a: 'It adds powers of x as features (x, x², x³…) so the model can fit curves. It is still linear in its weights, so the same fitting methods apply.' },
  // Optimisation
  { cat: 'Optimisation', q: 'Explain gradient descent in simple words.', a: 'Start with any parameters, compute the slope (gradient) of the loss, take a small step downhill (opposite the gradient), and repeat until the loss stops decreasing.' },
  { cat: 'Optimisation', q: 'Write the gradient descent update rule.', a: 'θ ← θ − α ∇L(θ), where α is the learning rate and ∇L the gradient of the loss.' },
  { cat: 'Optimisation', q: 'What happens if the learning rate is too high or too low?', a: 'Too high: steps overshoot, the loss oscillates or diverges. Too low: training is very slow and can stall.' },
  { cat: 'Optimisation', q: 'Do one gradient step for y = mx + b on (1, 2), (2, 4), (3, 5) from m = b = 0 with α = 0.1.', a: '∂MSE/∂m = −(2/3)(2 + 8 + 15) = −16.67; ∂MSE/∂b = −(2/3)(11) = −7.33. New m = 1.67, b = 0.73.' },
  { cat: 'Optimisation', q: 'Compare batch, stochastic and mini-batch gradient descent.', a: 'Batch uses all data per step (stable, slow). Stochastic uses one example (fast, noisy, can escape shallow minima). Mini-batch uses small batches, balancing speed and stability, and is standard in deep learning.' },
  { cat: 'Optimisation', q: 'What is a local minimum? Is it a problem for linear regression?', a: 'A point lower than its neighbours but not the lowest overall. The MSE of linear regression is convex (a single bowl), so any minimum is the global one.' },
  { cat: 'Optimisation', q: 'What do Momentum and Adam add to plain gradient descent?', a: 'Momentum accumulates past gradients to keep moving in consistent directions and damp oscillation. Adam combines momentum with per-parameter adaptive learning rates.' },
  { cat: 'Optimisation', q: 'Why does feature scaling speed up gradient descent?', a: 'Unscaled features create a long, narrow loss valley; one learning rate is too big for one direction and too small for another. Scaling makes the valley rounder so steps go more directly to the minimum.' },
  { cat: 'Optimisation', q: 'What is early stopping?', a: 'Stop training when validation loss stops improving, which prevents the model from continuing to fit noise.' },
  { cat: 'Optimisation', q: 'What is an epoch, a batch and an iteration?', a: 'An epoch is one full pass over the training data; a batch is the subset used for one update; an iteration is one update. With 1000 rows and batch size 100, one epoch has 10 iterations.' },
  // Overfitting
  { cat: 'Overfitting & regularisation', q: 'Define overfitting and underfitting. How do you detect each?', a: 'Overfitting: low train error, high validation/test error. Underfitting: high error on both. Compare train and validation curves.' },
  { cat: 'Overfitting & regularisation', q: 'Explain the bias–variance trade-off.', a: 'Expected error = bias² + variance + irreducible noise. Simple models have high bias; flexible ones have high variance. Good models balance the two.' },
  { cat: 'Overfitting & regularisation', q: 'Compare L1 (lasso) and L2 (ridge) regularisation.', a: 'L1 adds λΣ|w| and can set weights exactly to zero (feature selection). L2 adds λΣw² and shrinks all weights smoothly without making them zero.' },
  { cat: 'Overfitting & regularisation', q: 'What happens as the regularisation strength λ increases?', a: 'Weights shrink and the model gets simpler: variance falls, bias rises. With λ too large the model underfits.' },
  { cat: 'Overfitting & regularisation', q: 'Why can a degree-9 polynomial reach zero training error on 10 points?', a: 'A degree n − 1 polynomial has n coefficients and can pass exactly through any n points, including their noise, so training error is zero while test error is usually high.' },
  { cat: 'Overfitting & regularisation', q: 'List five ways to reduce overfitting.', a: 'More training data, a simpler model, regularisation (L1/L2, dropout), early stopping, cross-validation for model selection, and data augmentation.' },
  // Classification
  { cat: 'Classification', q: 'What is a decision boundary? Write the equation of a linear one.', a: 'The surface where the predicted class changes. For two features: w₁x₁ + w₂x₂ + b = 0.' },
  { cat: 'Classification', q: 'With w = (1, 1), b = −3, classify the points (1, 1) and (2, 2).', a: '(1, 1): 1 + 1 − 3 = −1 < 0, negative class. (2, 2): 2 + 2 − 3 = 1 > 0, positive class.' },
  { cat: 'Classification', q: 'Why is it called logistic "regression" if it is used for classification?', a: 'It regresses (fits) a linear score and passes it through the logistic (sigmoid) function to output a probability; a threshold then turns that probability into a class.' },
  { cat: 'Classification', q: 'Compute σ(0), σ(2) and σ(−2).', a: '0.5, about 0.88 and about 0.12.' },
  { cat: 'Classification', q: 'Why not use MSE as the loss for logistic regression?', a: 'With the sigmoid, MSE becomes non-convex and gives weak gradients for confident wrong predictions. Log loss is convex for logistic regression and punishes confident mistakes strongly.' },
  { cat: 'Classification', q: 'Compute the log loss for one positive example predicted with p = 0.9, and with p = 0.1.', a: '−ln 0.9 ≈ 0.105 and −ln 0.1 ≈ 2.303.' },
  { cat: 'Classification', q: 'What is softmax? Compute it for scores (2, 1, 0).', a: 'It converts K scores into probabilities: pₖ = e^zₖ / Σe^zⱼ. For (2, 1, 0): (7.39, 2.72, 1)/11.11 ≈ (0.67, 0.24, 0.09).' },
  { cat: 'Classification', q: 'How does k-nearest neighbours classify a point? What is the effect of k?', a: 'It takes the majority class of the k closest training points. Small k gives a wiggly boundary (overfits); large k gives a smooth boundary (can underfit).' },
  { cat: 'Classification', q: 'Explain the perceptron learning rule.', a: 'For each misclassified point (yᵢ ∈ {−1, +1}): w ← w + ηyᵢxᵢ and b ← b + ηyᵢ. It converges if the data is linearly separable.' },
  { cat: 'Classification', q: 'Name classifiers that can learn non-linear boundaries.', a: 'k-NN, decision trees, random forests, gradient boosting, SVM with kernels, and neural networks.' },
  { cat: 'Classification', q: 'How do you extend a binary classifier to many classes?', a: 'One-vs-rest (one classifier per class), one-vs-one (one per pair of classes), or a natively multi-class model with softmax output.' },
  // Evaluation
  { cat: 'Evaluation metrics', q: 'Draw and explain the confusion matrix.', a: 'A 2 × 2 table of actual vs predicted: TP (positive, predicted positive), FN (positive, predicted negative), FP (negative, predicted positive), TN (negative, predicted negative).' },
  { cat: 'Evaluation metrics', q: 'Define precision and recall. When does each matter more?', a: 'Precision = TP/(TP + FP): matters when false alarms are costly (spam filtering). Recall = TP/(TP + FN): matters when misses are costly (cancer screening, fraud).' },
  { cat: 'Evaluation metrics', q: 'TP = 40, FP = 10, FN = 5, TN = 45. Compute accuracy, precision, recall and F1.', a: 'Accuracy 0.85, precision 0.80, recall 0.89, F1 = 2(0.80)(0.89)/(1.69) ≈ 0.84.' },
  { cat: 'Evaluation metrics', q: 'Why is accuracy misleading on imbalanced data?', a: 'With 1% positives, always predicting negative gives 99% accuracy while catching nothing. Use precision, recall, F1, PR-AUC or balanced accuracy.' },
  { cat: 'Evaluation metrics', q: 'What is the F1 score and why use the harmonic mean?', a: 'F1 = 2PR/(P + R). The harmonic mean is high only when both precision and recall are high, so a model cannot hide a terrible recall behind a great precision.' },
  { cat: 'Evaluation metrics', q: 'What does lowering the classification threshold do?', a: 'More examples are predicted positive: recall rises, precision usually falls, and false positives increase.' },
  { cat: 'Evaluation metrics', q: 'What is the ROC curve and what does AUC mean?', a: 'ROC plots the true positive rate against the false positive rate across all thresholds. AUC is the probability the model ranks a random positive above a random negative: 1 is perfect, 0.5 is random.' },
  { cat: 'Evaluation metrics', q: 'What is specificity?', a: 'TN/(TN + FP): the fraction of actual negatives correctly identified (the "recall" of the negative class).' },
  { cat: 'Evaluation metrics', q: 'Which metric would you report for a house-price model and why?', a: 'RMSE or MAE in currency units (easy to interpret), plus R² for variance explained. MAE if outliers should not dominate.' },
  // Practical
  { cat: 'Interview scenarios', q: 'Your model has 99% train accuracy and 70% test accuracy. What do you do?', a: 'It is overfitting. Get more data, simplify the model, add regularisation, use cross-validation to tune, apply early stopping, and check for train/test distribution differences or leakage.' },
  { cat: 'Interview scenarios', q: 'Both train and test accuracy are low. What do you do?', a: 'It is underfitting. Use a more flexible model, add better features, reduce regularisation, and train longer; also check label quality.' },
  { cat: 'Interview scenarios', q: 'You must detect fraud where 0.5% of transactions are fraudulent. How do you approach it?', a: 'Stratified splits; metrics like recall, precision, PR-AUC; class weights or resampling (oversampling, SMOTE, undersampling); tune the threshold by business cost; consider anomaly detection; monitor drift.' },
  { cat: 'Interview scenarios', q: 'Training loss is NaN or exploding after a few steps. Possible causes?', a: 'Learning rate too high, unscaled features, division by zero or log(0) in the loss, bad data (infinities), or exploding gradients. Lower α, scale inputs, clip gradients, check data.' },
  { cat: 'Interview scenarios', q: 'How would you explain a model\'s prediction to a non-technical manager?', a: 'Use simple feature importance or per-prediction explanations (coefficients, SHAP), show an example in plain words ("price is high mainly because of size and location"), and state the uncertainty.' },
  { cat: 'Interview scenarios', q: 'Your model worked at launch but performance dropped after six months. Why, and what do you do?', a: 'Data or concept drift: user behaviour, prices or inputs changed. Monitor input distributions and metrics, set alerts, and retrain on recent data regularly.' },
  { cat: 'Interview scenarios', q: 'Walk through the end-to-end ML workflow for predicting customer churn.', a: 'Define churn and the prediction window; collect usage, billing and support data; clean and engineer features without leakage; stratified time-aware split; baseline logistic regression; try boosting; tune on validation; evaluate with recall/precision at a business threshold; deploy, monitor and retrain.' },
  { cat: 'Interview scenarios', q: 'Why start with a simple baseline model?', a: 'It sets a reference score, catches data and pipeline bugs early, is easy to explain, and shows whether a complex model is actually worth its cost.' },
];
