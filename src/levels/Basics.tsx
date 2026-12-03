import { COL } from '../three/kit';
import { CardSort } from './CardSort';

export function Basics1() {
  return (
    <CardSort levelId="basics-1"
      buckets={[
        { id: 'rules', label: 'Rules written by a person', short: 'hand-written rules', color: COL.warn },
        { id: 'ml', label: 'Learned from examples (ML)', short: 'machine learning', color: COL.model },
      ]}
      cards={[
        { text: 'A calculator adding two numbers', answer: 'rules', why: 'Addition has one exact rule. No learning needed.' },
        { text: 'A spam filter that gets better as people mark emails as spam', answer: 'ml', why: 'It learns new spam patterns from labelled examples.' },
        { text: 'A thermostat that turns the heater on below 20°C', answer: 'rules', why: 'One simple if-rule a person wrote.' },
        { text: 'Your phone unlocking when it recognises your face', answer: 'ml', why: 'No one can write rules for every face, so it learns from examples.' },
        { text: 'Converting kilometres to miles', answer: 'rules', why: 'A fixed formula: multiply by 0.621.' },
        { text: 'A streaming app suggesting what to watch next', answer: 'ml', why: 'It learns tastes from what millions of people watched.' },
        { text: 'Calculating income tax from fixed slabs', answer: 'rules', why: 'The slabs are written in law, so they are hand-written rules.' },
        { text: 'Translating a sentence from Hindi to English', answer: 'ml', why: 'Language is too messy for rules; translators learn from millions of sentence pairs.' },
      ]} />
  );
}

export function Basics2() {
  return (
    <CardSort levelId="basics-2"
      buckets={[
        { id: 'sup', label: 'Supervised', short: 'supervised', color: COL.model },
        { id: 'unsup', label: 'Unsupervised', short: 'unsupervised', color: COL.param },
        { id: 'rl', label: 'Reinforcement', short: 'reinforcement', color: COL.classB },
      ]}
      cards={[
        { text: 'Predict house prices from past sales with known prices', answer: 'sup', why: 'Every past sale has the answer (its price): supervised.' },
        { text: 'Group shoppers into segments, with no segments given in advance', answer: 'unsup', why: 'No answers given; it finds groups itself: clustering, unsupervised.' },
        { text: 'A robot learning to walk by falling and trying again', answer: 'rl', why: 'Trial, error and reward for staying up: reinforcement.' },
        { text: 'Detect spam using emails already marked spam or not spam', answer: 'sup', why: 'Labelled examples: supervised.' },
        { text: 'Flag unusual card payments when no fraud examples exist', answer: 'unsup', why: 'It learns what "normal" looks like and flags outliers: anomaly detection, unsupervised.' },
        { text: 'A chess program that improves by playing millions of games', answer: 'rl', why: 'Winning is the reward: reinforcement.' },
        { text: 'Read handwritten digits from images labelled 0 to 9', answer: 'sup', why: 'Each image comes with its digit: supervised.' },
        { text: 'Automatically organise news articles into topics', answer: 'unsup', why: 'No topic labels given; it discovers them: unsupervised.' },
      ]} />
  );
}

export function Basics3() {
  return (
    <CardSort levelId="basics-3"
      buckets={[
        { id: 'reg', label: 'Regression (a number)', short: 'regression', color: COL.model },
        { id: 'bin', label: 'Binary (yes / no)', short: 'binary classification', color: COL.param },
        { id: 'multi', label: 'Multi-class (one of many)', short: 'multi-class', color: COL.warn },
        { id: 'label', label: 'Multi-label (several tags)', short: 'multi-label', color: COL.classB },
      ]}
      cards={[
        { text: "Tomorrow's temperature in °C", answer: 'reg', why: 'A number on a scale: regression.' },
        { text: 'Is this email spam?', answer: 'bin', why: 'Two possible answers: binary classification.' },
        { text: 'Which digit (0–9) is in this image?', answer: 'multi', why: 'Exactly one of ten classes: multi-class.' },
        { text: 'Tags for a photo: beach, sunset, dog (any number of them)', answer: 'label', why: 'Several tags can be true together: multi-label.' },
        { text: 'The selling price of a used car', answer: 'reg', why: 'A price is a number: regression.' },
        { text: 'Will this customer cancel next month?', answer: 'bin', why: 'Yes or no: binary classification.' },
        { text: 'Which language is this sentence written in?', answer: 'multi', why: 'One language out of many: multi-class.' },
        { text: 'Genres of a film (it can be comedy and romance)', answer: 'label', why: 'More than one genre can apply: multi-label.' },
        { text: 'Food delivery time in minutes', answer: 'reg', why: 'Minutes are a number: regression.' },
        { text: 'Is this tumour benign or malignant?', answer: 'bin', why: 'Two classes: binary classification.' },
      ]} />
  );
}
