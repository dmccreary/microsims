// Mastery Math Progression MicroSim
// A small knowledge graph of math topics from 3rd-grade arithmetic to AP Calculus BC.
// Nodes are topics, arrows are prerequisites, columns are course bands.
// Learners practice a topic (active learning), master it after 3 correct answers,
// and then review it on an expanding spaced-repetition schedule.
// Export Lesson Plan writes a personalized Markdown plan
// for "The Diamond Age of Learning".

// Canvas dimensions - REQUIRED structure
let canvasWidth = 900;               // Initial width (responsive)
let drawHeight = 700;                // Drawing region height
let controlHeight = 50;              // Controls region height
let canvasHeight = drawHeight + controlHeight;
let margin = 12;
let sliderLeftMargin = 150;
let defaultTextSize = 16;

// Controls
let progressSlider, nextDayButton, exportButton, resetButton;
const DEFAULT_PROGRESS = 9;

// Layout constants (y positions inside the drawing region)
const headerTop = 66;
const rowY = [134, 216, 298, 380];
const nodeR = 15;
const legendY = 454;
const panelTop = 476;
const panelBottom = 692;

// Spaced repetition settings
const MASTERY_TARGET = 3;                // correct practice answers to master a topic
const INTERVALS = [1, 3, 7, 14, 30];     // expanding review intervals in days

// Course bands = columns (colors follow the legend of the Math Academy graph)
const BANDS = [
  { name: 'Grades 3-4', lines: ['Grades', '3-4'], color: 'lightsteelblue' },
  { name: 'Grade 5', lines: ['Grade', '5'], color: 'khaki' },
  { name: 'Prealgebra', lines: ['Pre-', 'algebra'], color: 'darksalmon' },
  { name: 'Algebra 1', lines: ['Algebra', '1'], color: 'goldenrod' },
  { name: 'Geometry', lines: ['Geom-', 'etry'], color: 'indianred' },
  { name: 'Algebra 2', lines: ['Algebra', '2'], color: 'cadetblue' },
  { name: 'Precalculus', lines: ['Pre-', 'calculus'], color: 'darkslateblue' },
  { name: 'Calculus AB', lines: ['Calculus', 'AB'], color: 'plum' },
  { name: 'Calculus BC', lines: ['Calculus', 'BC'], color: 'peru' }
];
const DARK_BANDS = [4, 5, 6, 8];   // bands whose fill needs white text and icons

// Topics in prerequisite (topological) order.
// Each topic: id, name, short label lines, band, row, prereqs, objective, activity, questions.
const TOPICS = [
  { id: 'add-sub', name: 'Multi-Digit Addition & Subtraction', lines: ['Add &', 'Subtract'], band: 0, row: 0, pre: [],
    objective: 'Add and subtract multi-digit whole numbers using place value and regrouping.',
    activity: 'Model one regrouping problem with base-ten blocks or a drawn place-value chart, then explain each carry out loud to a partner.',
    qs: [
      { q: 'What is 482 + 359?', c: ['831', '841', '731', '821'], a: 1, e: '2 + 9 = 11 (write 1, carry 1), 8 + 5 + 1 = 14 (write 4, carry 1), 4 + 3 + 1 = 8, so 841.' },
      { q: 'What is 703 - 248?', c: ['455', '465', '545', '555'], a: 0, e: 'Regroup across the zero: 703 - 248 = 455. Check: 455 + 248 = 703.' }
    ] },
  { id: 'mult-facts', name: 'Multiplication Facts', lines: ['Times', 'Tables'], band: 0, row: 1, pre: ['add-sub'],
    objective: 'Recall multiplication facts through 10 x 10 and see multiplication as repeated addition and arrays.',
    activity: 'Build arrays with counters for three facts, then play a mixed fact-deck game with a partner, retrying missed facts at the end.',
    qs: [
      { q: 'What is 7 x 8?', c: ['54', '56', '63', '48'], a: 1, e: '7 x 8 = 56: seven groups of eight, the same as eight groups of seven.' },
      { q: 'Which is the same as 6 x 4?', c: ['6 + 4', '4 + 4 + 4 + 4 + 4 + 4', '6 + 6 + 6', '64'], a: 1, e: '6 x 4 means six groups of 4, which is 4 added six times.' }
    ] },
  { id: 'fractions', name: 'Intro to Fractions', lines: ['Fractions'], band: 0, row: 2, pre: ['mult-facts'],
    objective: 'Understand a fraction as equal parts of a whole and compare simple fractions.',
    activity: 'Fold paper strips into halves, thirds, fourths and sixths, label the parts, and line them up to find equivalent fractions.',
    qs: [
      { q: 'Which fraction is larger?', c: ['1/3', '1/4', 'They are equal', 'You cannot tell'], a: 0, e: 'Thirds are bigger pieces than fourths, so 1/3 > 1/4.' },
      { q: 'Which fraction equals 1/2?', c: ['2/3', '3/6', '1/4', '2/5'], a: 1, e: '3/6 = 1/2 because 3 is half of 6.' }
    ] },
  { id: 'long-division', name: 'Long Division', lines: ['Long', 'Division'], band: 1, row: 0, pre: ['mult-facts'],
    objective: 'Divide multi-digit numbers by one-digit divisors and interpret remainders.',
    activity: 'Act out a sharing problem (96 stickers among 4 students) with grouped objects, then record each step as long division.',
    qs: [
      { q: 'What is 156 / 6?', c: ['24', '26', '25', '36'], a: 1, e: '6 x 26 = 156, so 156 / 6 = 26.' },
      { q: 'What is the remainder of 47 / 5?', c: ['2', '7', '9', '0'], a: 0, e: '5 x 9 = 45 and 47 - 45 = 2.' }
    ] },
  { id: 'fraction-ops', name: 'Fraction Operations', lines: ['Fraction', 'Ops'], band: 1, row: 1, pre: ['fractions', 'mult-facts'],
    objective: 'Add, subtract and multiply fractions using common denominators.',
    activity: 'Halve and double a recipe, justifying each fraction step with an area model.',
    qs: [
      { q: '1/2 + 1/3 = ?', c: ['2/5', '5/6', '1/6', '2/6'], a: 1, e: 'Use the common denominator 6: 3/6 + 2/6 = 5/6.' },
      { q: '2/3 x 3/4 = ?', c: ['6/7', '5/7', '1/2', '8/9'], a: 2, e: 'Multiply tops and bottoms: 6/12, which simplifies to 1/2.' }
    ] },
  { id: 'decimals', name: 'Decimals', lines: ['Decimals'], band: 1, row: 2, pre: ['fraction-ops', 'long-division'],
    objective: 'Convert between fractions and decimals and compute with decimals.',
    activity: 'Shop from a mock price list: estimate first, then compute totals and change to two decimal places.',
    qs: [
      { q: 'Which decimal equals 3/4?', c: ['0.34', '0.75', '0.43', '7.5'], a: 1, e: '3 divided by 4 is 0.75.' },
      { q: '0.6 x 0.5 = ?', c: ['3.0', '0.03', '0.3', '0.11'], a: 2, e: '6 x 5 = 30, with two decimal places in total: 0.30.' }
    ] },
  { id: 'negatives', name: 'Negative Numbers', lines: ['Negative', 'Numbers'], band: 2, row: 0, pre: ['add-sub'],
    objective: 'Add and subtract integers using a number line.',
    activity: 'Walk a number line taped across the floor, acting out temperature changes, and write each move as an equation.',
    qs: [
      { q: '-5 + 8 = ?', c: ['-13', '3', '-3', '13'], a: 1, e: 'Start at -5 and move 8 to the right: you land on 3.' },
      { q: '3 - 7 = ?', c: ['4', '-4', '10', '-10'], a: 1, e: 'Start at 3 and move 7 to the left: you land on -4.' }
    ] },
  { id: 'order-of-ops', name: 'Order of Operations', lines: ['Order of', 'Ops'], band: 2, row: 1, pre: ['mult-facts', 'negatives'],
    objective: 'Evaluate expressions using the order of operations.',
    activity: 'In pairs, write an expression that is easy to evaluate wrongly, trade, and debug each other\'s mistakes.',
    qs: [
      { q: '3 + 4 x 2 = ?', c: ['14', '11', '10', '24'], a: 1, e: 'Multiply first: 4 x 2 = 8, then 3 + 8 = 11.' },
      { q: '(6 - 2)\u00b2 = ?', c: ['32', '16', '8', '34'], a: 1, e: 'Parentheses first: 6 - 2 = 4, then 4 squared is 16.' }
    ] },
  { id: 'ratios', name: 'Ratios & Percents', lines: ['Ratios &', 'Percents'], band: 2, row: 3, pre: ['decimals'],
    objective: 'Reason with ratios, unit rates and percents.',
    activity: 'Compare two cereal boxes by price per ounce, pick the better deal, and defend it in one sentence.',
    qs: [
      { q: 'A car goes 150 miles in 3 hours. Unit rate?', c: ['45 mph', '50 mph', '53 mph', '450 mph'], a: 1, e: '150 / 3 = 50 miles per hour.' },
      { q: 'What is 20% of 45?', c: ['9', '4.5', '20', '25'], a: 0, e: '20% is 0.2, and 0.2 x 45 = 9.' }
    ] },
  { id: 'linear-eq', name: 'Linear Equations', lines: ['Linear', 'Equations'], band: 3, row: 0, pre: ['order-of-ops', 'fraction-ops'],
    objective: 'Solve one- and two-step linear equations by keeping both sides balanced.',
    activity: 'Model equations on a pan balance (real or drawn), removing the same amount from both sides and narrating each move.',
    qs: [
      { q: 'Solve 2x + 5 = 17.', c: ['x = 11', 'x = 6', 'x = 8.5', 'x = 12'], a: 1, e: 'Subtract 5 to get 2x = 12, then divide by 2: x = 6.' },
      { q: 'Solve x/3 - 2 = 4.', c: ['x = 6', 'x = 18', 'x = 2', 'x = 0'], a: 1, e: 'Add 2 to get x/3 = 6, then multiply by 3: x = 18.' }
    ] },
  { id: 'slope', name: 'Slope & Lines', lines: ['Slope &', 'Lines'], band: 3, row: 1, pre: ['linear-eq', 'ratios'],
    objective: 'Find and interpret slope and write lines in y = mx + b form.',
    activity: 'Measure a ramp or staircase, compute its slope as rise over run, and graph it next to a classmate\'s.',
    qs: [
      { q: 'Slope of the line through (1, 2) and (3, 8)?', c: ['2', '3', '6', '4'], a: 1, e: '(8 - 2) / (3 - 1) = 6 / 2 = 3.' },
      { q: 'In y = -2x + 5, what is the y-intercept?', c: ['-2', '5', '2', '-5'], a: 1, e: 'In y = mx + b, b is the y-intercept, so it is 5.' }
    ] },
  { id: 'exponents', name: 'Exponents & Polynomials', lines: ['Exponents'], band: 3, row: 2, pre: ['order-of-ops'],
    objective: 'Apply exponent rules and multiply simple polynomials.',
    activity: 'Use algebra tiles to build (x + 2)(x + 3) as a rectangle and read its area as a polynomial.',
    qs: [
      { q: 'x\u00b3 \u00b7 x\u2074 = ?', c: ['x\u00b9\u00b2', 'x\u2077', '2x\u2077', 'x'], a: 1, e: 'Same base, so add the exponents: 3 + 4 = 7.' },
      { q: '(x + 2)(x + 3) = ?', c: ['x\u00b2 + 5x + 6', 'x\u00b2 + 6', 'x\u00b2 + 6x + 5', '2x + 5'], a: 0, e: 'Distribute: x\u00b2 + 3x + 2x + 6 = x\u00b2 + 5x + 6.' }
    ] },
  { id: 'factoring', name: 'Factoring Quadratics', lines: ['Factoring'], band: 3, row: 3, pre: ['exponents'],
    objective: 'Factor quadratics and solve them with the zero-product property.',
    activity: 'Play a factor-pair puzzle: for each card find two numbers with the given product and sum, then check by expanding.',
    qs: [
      { q: 'Factor x\u00b2 + 7x + 12.', c: ['(x + 3)(x + 4)', '(x + 2)(x + 6)', '(x + 1)(x + 12)', '(x - 3)(x - 4)'], a: 0, e: '3 x 4 = 12 and 3 + 4 = 7.' },
      { q: 'Solve x\u00b2 - 9 = 0.', c: ['x = 9', 'x = 3 only', 'x = 3 or x = -3', 'x = 0'], a: 2, e: '(x - 3)(x + 3) = 0, so x = 3 or x = -3.' }
    ] },
  { id: 'pythagorean', name: 'Pythagorean Theorem', lines: ['Pythag.', 'Theorem'], band: 4, row: 1, pre: ['exponents'],
    objective: 'Use a\u00b2 + b\u00b2 = c\u00b2 to find missing sides of right triangles.',
    activity: 'Cut squares on each side of a paper right triangle and rearrange them to show the two small areas fill the large one.',
    qs: [
      { q: 'A right triangle has legs 6 and 8. Hypotenuse?', c: ['10', '14', '12', '48'], a: 0, e: '36 + 64 = 100, and the square root of 100 is 10.' },
      { q: 'Hypotenuse 13 and one leg 5. Other leg?', c: ['8', '12', '18', '10'], a: 1, e: '169 - 25 = 144, and the square root of 144 is 12.' }
    ] },
  { id: 'right-trig', name: 'Right-Triangle Trigonometry', lines: ['Right Tri.', 'Trig'], band: 4, row: 2, pre: ['pythagorean', 'ratios'],
    objective: 'Define sine, cosine and tangent as side ratios in right triangles.',
    activity: 'Use a homemade clinometer to measure the angle to the top of a flagpole, then compute its height with tangent.',
    qs: [
      { q: 'In a right triangle, sin \u03b8 equals...', c: ['adjacent / hypotenuse', 'opposite / hypotenuse', 'opposite / adjacent', 'hypotenuse / opposite'], a: 1, e: 'SOH: sine is opposite over hypotenuse.' },
      { q: '3-4-5 triangle: tan of the angle opposite side 3?', c: ['3/5', '4/5', '3/4', '4/3'], a: 2, e: 'Tangent is opposite over adjacent: 3/4.' }
    ] },
  { id: 'functions', name: 'Functions & Graphs', lines: ['Functions'], band: 5, row: 0, pre: ['slope'],
    objective: 'Use function notation and connect equations, tables and graphs.',
    activity: 'Card sort: each function appears as an equation, a table, a graph and a story; groups match the sets of four.',
    qs: [
      { q: 'If f(x) = x\u00b2 - 1, what is f(3)?', c: ['8', '5', '9', '6'], a: 0, e: '3\u00b2 - 1 = 9 - 1 = 8.' },
      { q: 'Shifting y = f(x) up by 2 gives...', c: ['y = f(x + 2)', 'y = f(x) + 2', 'y = 2f(x)', 'y = f(x - 2)'], a: 1, e: 'Adding 2 outside the function raises every output by 2.' }
    ] },
  { id: 'exp-log', name: 'Exponentials & Logarithms', lines: ['Exp &', 'Logs'], band: 5, row: 1, pre: ['exponents', 'functions'],
    objective: 'Model growth with exponential functions and use logarithms as their inverse.',
    activity: 'Fold paper repeatedly, record the layer counts, fit an exponential, and use a log to predict the folds needed to pass 1,000 layers.',
    qs: [
      { q: 'log\u2082 8 = ?', c: ['3', '4', '16', '2'], a: 0, e: '2\u00b3 = 8, so log base 2 of 8 is 3.' },
      { q: '100 cells double every hour. How many after 3 hours?', c: ['300', '600', '800', '400'], a: 2, e: '100 x 2\u00b3 = 800.' }
    ] },
  { id: 'limits', name: 'Limits', lines: ['Limits'], band: 6, row: 0, pre: ['functions', 'factoring'],
    objective: 'Estimate and compute limits from graphs, tables and algebra.',
    activity: 'Zoom in on a graph with a hole using a graphing tool, tabulate values from both sides, and agree on the limit.',
    qs: [
      { q: 'Limit as x \u2192 2 of (x\u00b2 - 4)/(x - 2)?', c: ['0', '2', '4', 'undefined'], a: 2, e: 'Factor to (x - 2)(x + 2)/(x - 2) = x + 2, which approaches 4.' },
      { q: 'Limit as x \u2192 \u221e of 1/x?', c: ['1', '0', '\u221e', '-1'], a: 1, e: 'As x grows without bound, 1/x shrinks toward 0.' }
    ] },
  { id: 'unit-circle', name: 'Unit Circle Trigonometry', lines: ['Unit', 'Circle'], band: 6, row: 2, pre: ['right-trig', 'functions'],
    objective: 'Extend sine and cosine to every angle using the unit circle and radians.',
    activity: 'Stand on a large chalk unit circle; as a partner calls angles, walk to the point and call out (cos, sin).',
    qs: [
      { q: 'cos(\u03c0) = ?', c: ['1', '0', '-1', '\u03c0'], a: 2, e: 'The point at angle \u03c0 on the unit circle is (-1, 0), so cos \u03c0 = -1.' },
      { q: '90\u00b0 in radians is...', c: ['\u03c0', '\u03c0/2', '2\u03c0', '\u03c0/4'], a: 1, e: '180\u00b0 is \u03c0 radians, so 90\u00b0 is \u03c0/2.' }
    ] },
  { id: 'derivatives', name: 'Derivatives', lines: ['The', 'Derivative'], band: 7, row: 0, pre: ['limits'],
    objective: 'Interpret the derivative as an instantaneous rate of change and apply the power rule.',
    activity: 'Film a ball rolling down a ramp, estimate its speed over shrinking time intervals, then check with the power rule.',
    qs: [
      { q: 'd/dx of x\u00b3 = ?', c: ['3x\u00b2', 'x\u00b2', '3x\u00b3', 'x\u2074/4'], a: 0, e: 'Power rule: bring down the 3 and lower the exponent by 1.' },
      { q: 'Position s(t) = t\u00b2. Velocity at t = 4?', c: ['16', '8', '4', '2'], a: 1, e: 's\'(t) = 2t, so the velocity at t = 4 is 8.' }
    ] },
  { id: 'chain-rule', name: 'Chain Rule', lines: ['Chain', 'Rule'], band: 7, row: 1, pre: ['derivatives', 'exp-log', 'unit-circle'],
    objective: 'Differentiate compositions, including trig, exponential and log functions.',
    activity: 'Model linked gears (A turns B turns C), multiply their rates to discover the chain rule, then formalize it.',
    qs: [
      { q: 'd/dx of sin(3x) = ?', c: ['cos(3x)', '3cos(3x)', '-3cos(3x)', '3sin(3x)'], a: 1, e: 'Outer derivative cos(3x) times inner derivative 3.' },
      { q: 'd/dx of e^(x\u00b2) = ?', c: ['e^(x\u00b2)', '2x \u00b7 e^(x\u00b2)', 'x\u00b2 \u00b7 e^(x\u00b2 - 1)', '2e^x'], a: 1, e: 'Outer e^(x\u00b2) times inner derivative 2x.' }
    ] },
  { id: 'integrals', name: 'Integrals', lines: ['Integrals'], band: 7, row: 2, pre: ['derivatives'],
    objective: 'Find antiderivatives and read definite integrals as accumulated area.',
    activity: 'Estimate the area under a velocity graph with Riemann rectangles on grid paper, then refine with thinner rectangles.',
    qs: [
      { q: '\u222b 2x dx = ?', c: ['x\u00b2 + C', '2x\u00b2 + C', 'x + C', '2 + C'], a: 0, e: 'The derivative of x\u00b2 is 2x, so the antiderivative is x\u00b2 + C.' },
      { q: 'Area under y = 3 from x = 0 to x = 4?', c: ['7', '12', '3', '4'], a: 1, e: 'It is a rectangle: 3 x 4 = 12.' }
    ] },
  { id: 'ftc', name: 'Fundamental Theorem of Calculus', lines: ['Fund.', 'Theorem'], band: 7, row: 3, pre: ['integrals'],
    objective: 'Evaluate definite integrals with antiderivatives and connect accumulation to rate.',
    activity: 'Fill a container at a changing rate, log the rate every 10 seconds, and compare a Riemann sum with the measured volume.',
    qs: [
      { q: '\u222b from 0 to 2 of 3x\u00b2 dx = ?', c: ['8', '12', '6', '4'], a: 0, e: 'Antiderivative x\u00b3: 2\u00b3 - 0\u00b3 = 8.' },
      { q: 'If F(x) = \u222b from 0 to x of cos t dt, F\'(x) = ?', c: ['sin x', 'cos x', '-sin x', '0'], a: 1, e: 'FTC part 1: the derivative of the accumulation is the integrand.' }
    ] },
  { id: 'parametric-polar', name: 'Parametric & Polar Curves', lines: ['Param. &', 'Polar'], band: 8, row: 1, pre: ['chain-rule', 'unit-circle'],
    objective: 'Find slopes and motion along parametric and polar curves (AP Calculus BC).',
    activity: 'Predict the number of petals of the polar rose r = cos(2\u03b8), then plot it by hand or in code to check.',
    qs: [
      { q: 'x = cos t, y = sin t traces...', c: ['a line', 'a parabola', 'the unit circle', 'a spiral'], a: 2, e: 'cos\u00b2t + sin\u00b2t = 1, so every point lies on the unit circle.' },
      { q: 'x = t\u00b2, y = t\u00b3. dy/dx = ?', c: ['3t/2', '3t\u00b2', '2t', 't/3'], a: 0, e: 'dy/dx = (dy/dt)/(dx/dt) = 3t\u00b2 / 2t = 3t/2.' }
    ] },
  { id: 'taylor-series', name: 'Taylor Series', lines: ['Taylor', 'Series'], band: 8, row: 2, pre: ['chain-rule', 'ftc'],
    objective: 'Approximate functions with Taylor polynomials and reason about series convergence (AP Calculus BC).',
    activity: 'Graph sin x with Taylor polynomials of degree 1, 3, 5 and 7 and record how far from 0 each stays within 0.01.',
    qs: [
      { q: 'The Maclaurin series for e^x begins...', c: ['1 + x + x\u00b2/2 + ...', 'x - x\u00b3/6 + ...', '1 - x\u00b2/2 + ...', '1 + 2x + 4x\u00b2 + ...'], a: 0, e: 'Every derivative of e^x is e^x and e\u2070 = 1, giving the sum of x\u207f/n!.' },
      { q: 'Does 1 + 1/2 + 1/4 + 1/8 + ... converge?', c: ['No, it grows forever', 'Yes, to 2', 'Yes, to 1', 'Yes, to 1.5'], a: 1, e: 'Geometric series with r = 1/2: the sum is 1/(1 - 1/2) = 2.' }
    ] }
];

const byId = {};
TOPICS.forEach((t, i) => { t.index = i; byId[t.id] = t; });
TOPICS.forEach(t => { t.post = TOPICS.filter(u => u.pre.includes(t.id)).map(u => u.id); });

// Learner model
let simDay = 1;
let learner = {};          // id -> {progress, mastered, masteredDay, level, nextReview, qi}
let selectedId = null;
let hoverId = null;
let quiz = null;           // {topicId, mode, qIndex, answered, chosen, correct, message}
let choiceBoxes = [];
let lastExportName = '';

function setup() {
  updateCanvasSize();
  const canvas = createCanvas(canvasWidth, canvasHeight);
  canvas.parent(document.querySelector('main'));
  textFont('Arial');

  progressSlider = createSlider(0, TOPICS.length, DEFAULT_PROGRESS, 1);
  progressSlider.parent(document.querySelector('main'));
  progressSlider.input(() => buildDemoLearner(progressSlider.value()));

  nextDayButton = createButton('Next Day');
  nextDayButton.parent(document.querySelector('main'));
  nextDayButton.mousePressed(advanceDay);

  exportButton = createButton('Export Lesson Plan');
  exportButton.parent(document.querySelector('main'));
  exportButton.mousePressed(exportLessonPlan);

  resetButton = createButton('Reset');
  resetButton.parent(document.querySelector('main'));
  resetButton.mousePressed(resetLearner);

  [progressSlider, nextDayButton, exportButton, resetButton].forEach(el => el.style('font-size', '16px'));
  positionControls();

  buildDemoLearner(DEFAULT_PROGRESS);

  describe('A knowledge graph of 25 math topics arranged in nine left-to-right columns by course band, ' +
    'from Grades 3-4 arithmetic through Algebra, Geometry, Precalculus and AP Calculus AB and BC. ' +
    'Arrows show prerequisites. Each topic shows its mastery state with a distinct shape: locked topics are gray and dashed with a padlock, ' +
    'available topics are hollow rings, in-progress topics show a partly filled pie, mastered topics are solid with a check mark, ' +
    'and topics due for spaced-repetition review have a dashed halo and a clock badge. Click a topic, or press 1 to 4, to answer a practice question in the panel below the graph. ' +
    'Controls: a Student progress slider, a Next Day button that advances the review clock, an Export Lesson Plan button that downloads a Markdown lesson plan, and a Reset button.');
}

// ---------- Learner model ----------
function blankLearner() {
  learner = {};
  TOPICS.forEach(t => {
    learner[t.id] = { progress: 0, mastered: false, masteredDay: null, level: 0, nextReview: null, qi: 0 };
  });
}

// Build a demo learner who mastered the first n topics, one every 2 days,
// passing each spaced review on time, then started the next topic.
function buildDemoLearner(n) {
  blankLearner();
  simDay = n === 0 ? 1 : 2 * n + 1;
  for (let i = 0; i < n; i++) {
    const s = learner[TOPICS[i].id];
    s.mastered = true;
    s.progress = MASTERY_TARGET;
    s.masteredDay = 2 * i + 1;
    s.level = 0;
    s.nextReview = s.masteredDay + INTERVALS[0];
    while (s.nextReview < simDay) {
      s.level = min(s.level + 1, INTERVALS.length - 1);
      s.nextReview += INTERVALS[s.level];
    }
    s.qi = 1;
  }
  // the learner has started (1 of 3) the first frontier topic
  const next = TOPICS.find(t => stateOf(t) === 'available');
  if (next && n > 0) learner[next.id].progress = 1;
  selectedId = null;
  quiz = null;
}

function resetLearner() {
  progressSlider.value(0);
  blankLearner();
  simDay = 1;
  selectedId = null;
  quiz = null;
}

function advanceDay() {
  simDay += 1;
  if (quiz && quiz.answered) quiz = null;
  if (selectedId) openTopic(selectedId, false);
}

function prereqsMastered(t) {
  return t.pre.every(p => learner[p].mastered);
}

function stateOf(t) {
  const s = learner[t.id];
  if (s.mastered) return simDay >= s.nextReview ? 'due' : 'mastered';
  if (!prereqsMastered(t)) return 'locked';
  return s.progress > 0 ? 'progress' : 'available';
}

function counts() {
  let mastered = 0, due = 0, ready = 0;
  TOPICS.forEach(t => {
    const st = stateOf(t);
    if (st === 'mastered' || st === 'due') mastered++;
    if (st === 'due') due++;
    if (st === 'available' || st === 'progress') ready++;
  });
  return { mastered, due, ready };
}

// ---------- Active learning ----------
function openTopic(id, advanceQuestion) {
  const t = byId[id];
  const st = stateOf(t);
  const s = learner[id];
  if (st === 'locked' || st === 'mastered') { quiz = null; return; }
  if (advanceQuestion && quiz && quiz.topicId === id && quiz.answered) s.qi += 1;
  if (quiz && quiz.topicId === id && !quiz.answered) return; // keep the open question
  quiz = { topicId: id, mode: st === 'due' ? 'review' : 'practice', qIndex: s.qi % t.qs.length,
           answered: false, chosen: -1, correct: false, message: '' };
}

function answer(choice) {
  if (!quiz || quiz.answered) return;
  const t = byId[quiz.topicId];
  const s = learner[t.id];
  const q = t.qs[quiz.qIndex];
  quiz.answered = true;
  quiz.chosen = choice;
  quiz.correct = choice === q.a;
  if (quiz.mode === 'practice') {
    if (quiz.correct) {
      s.progress += 1;
      if (s.progress >= MASTERY_TARGET) {
        s.mastered = true;
        s.masteredDay = simDay;
        s.level = 0;
        s.nextReview = simDay + INTERVALS[0];
        const unlocked = t.post.filter(p => prereqsMastered(byId[p])).map(p => byId[p].name);
        quiz.message = 'Mastered! First review on day ' + s.nextReview + '.' +
          (unlocked.length ? ' Unlocked: ' + unlocked.join(', ') + '.' : '');
      } else {
        quiz.message = s.progress + ' of ' + MASTERY_TARGET + ' correct toward mastery. Click the topic again for another question.';
      }
    } else {
      quiz.message = 'Still ' + s.progress + ' of ' + MASTERY_TARGET + ' toward mastery. Click the topic again to retry.';
    }
  } else {
    const oldInterval = INTERVALS[s.level];
    if (quiz.correct) {
      s.level = min(s.level + 1, INTERVALS.length - 1);
      s.nextReview = simDay + INTERVALS[s.level];
      quiz.message = 'Review passed. Interval grows from ' + oldInterval + ' to ' + INTERVALS[s.level] + ' days; next review day ' + s.nextReview + '.';
    } else {
      s.level = max(s.level - 1, 0);
      s.nextReview = simDay + INTERVALS[s.level];
      quiz.message = (oldInterval > INTERVALS[s.level]
        ? 'Review missed. Interval shortened from ' + oldInterval + ' to ' + INTERVALS[s.level] + ' day' + (INTERVALS[s.level] > 1 ? 's' : '')
        : 'Review missed. Interval stays at the 1-day minimum') + '; next review day ' + s.nextReview + '.';
    }
  }
}

// ---------- Layout ----------
function colWidth() { return (canvasWidth - 2 * margin) / BANDS.length; }
function nodeX(t) { return margin + colWidth() * (t.band + 0.5); }
function nodeY(t) { return rowY[t.row]; }

function updateCanvasSize() {
  const container = document.querySelector('main');
  if (container) {
    canvasWidth = max(640, container.offsetWidth);
  }
}

function windowResized() {
  updateCanvasSize();
  resizeCanvas(canvasWidth, canvasHeight);
  positionControls();
}

function positionControls() {
  if (!progressSlider) return;
  const y = drawHeight + 13;
  const resetW = 70, exportW = 175, nextW = 100, gap = 10;
  let x = canvasWidth - margin - resetW;
  resetButton.position(x, y); resetButton.size(resetW, 28);
  x -= gap + exportW;
  exportButton.position(x, y); exportButton.size(exportW, 28);
  x -= gap + nextW;
  nextDayButton.position(x, y); nextDayButton.size(nextW, 28);
  const sliderW = max(80, x - 2 * gap - sliderLeftMargin);
  progressSlider.position(sliderLeftMargin, drawHeight + 16);
  progressSlider.size(sliderW);
}

// ---------- Drawing ----------
function draw() {
  // Drawing region
  stroke('silver');
  strokeWeight(1);
  fill('aliceblue');
  rect(0, 0, canvasWidth, drawHeight);
  // Control region
  fill('white');
  rect(0, drawHeight, canvasWidth, controlHeight);

  hoverId = nodeAt(mouseX, mouseY);
  cursor(hoverId || choiceAt(mouseX, mouseY) >= 0 ? HAND : ARROW);

  drawTitle();
  drawBandHeaders();
  drawEdges();
  TOPICS.forEach(t => drawNode(t));
  drawStateLegend();
  drawPanel();

  // control label
  noStroke();
  fill('black');
  textSize(defaultTextSize);
  textAlign(LEFT, CENTER);
  text('Progress: ' + progressSlider.value() + '/' + TOPICS.length, margin, drawHeight + 26);
}

function drawTitle() {
  noStroke();
  fill('black');
  textAlign(CENTER, TOP);
  textStyle(BOLD);
  textSize(22);
  text('Mastery Math Progression: Grade 3 to AP Calculus BC', canvasWidth / 2, 10);
  textStyle(NORMAL);
  textSize(defaultTextSize);
  const c = counts();
  fill('dimgray');
  text('Day ' + simDay + '   \u2022   Mastered ' + c.mastered + ' of ' + TOPICS.length +
       '   \u2022   Reviews due ' + c.due + '   \u2022   Ready to learn ' + c.ready, canvasWidth / 2, 40);
}

function drawBandHeaders() {
  const w = colWidth();
  BANDS.forEach((b, i) => {
    const x = margin + w * i;
    stroke('white');
    strokeWeight(2);
    fill(b.color);
    rect(x + 2, headerTop, w - 4, 44, 6);
    noStroke();
    fill(DARK_BANDS.includes(i) ? 'white' : 'black');
    textAlign(CENTER, CENTER);
    textStyle(BOLD);
    textSize(defaultTextSize);
    text(b.lines[0], x + w / 2, headerTop + 13);
    text(b.lines[1], x + w / 2, headerTop + 32);
    textStyle(NORMAL);
  });
}

function edgeIsHighlighted(from, to) {
  const focus = selectedId || hoverId;
  return Boolean(focus) && (from.id === focus || to.id === focus);
}

function drawEdges() {
  // draw plain edges first, highlighted edges on top
  [false, true].forEach(pass => {
    TOPICS.forEach(to => {
      to.pre.forEach(pid => {
        const from = byId[pid];
        const hi = edgeIsHighlighted(from, to);
        if (hi !== pass) return;
        const done = learner[from.id].mastered;
        stroke(hi ? 'black' : (done ? 'gray' : 'silver'));
        strokeWeight(hi ? 2.5 : 1.5);
        noFill();
        drawArrow(from, to, hi);
      });
    });
  });
}

function drawArrow(from, to, hi) {
  const x1 = nodeX(from), y1 = nodeY(from), x2 = nodeX(to), y2 = nodeY(to);
  let ex, ey, angle;
  if (from.band === to.band) {
    // same column: arc around the left side of the labels
    const bulge = min(colWidth() * 0.55, x1 - nodeR - 4);
    const sx = x1 - nodeR, ex0 = x2 - nodeR;
    bezier(sx, y1, sx - bulge, y1, ex0 - bulge, y2, ex0, y2);
    ex = ex0; ey = y2;
    angle = 0;
  } else {
    const sx = x1 + nodeR, tx = x2 - nodeR - 3;
    const dx = (tx - sx) * 0.5;
    bezier(sx, y1, sx + dx, y1, tx - dx, y2, tx, y2);
    ex = tx; ey = y2;
    angle = 0;
  }
  // arrowhead pointing right into the target
  push();
  translate(ex, ey);
  rotate(angle);
  fill(hi ? 'black' : 'gray');
  noStroke();
  triangle(0, 0, -8, -4, -8, 4);
  pop();
}

function drawNode(t) {
  const x = nodeX(t), y = nodeY(t);
  const st = stateOf(t);
  const s = learner[t.id];
  const band = BANDS[t.band];
  const dark = DARK_BANDS.includes(t.band);
  drawStateIcon(x, y, nodeR, st, band.color, dark, s.progress / MASTERY_TARGET);

  if (t.id === selectedId) {
    noFill();
    stroke('black');
    strokeWeight(3);
    circle(x, y, (nodeR + 10) * 2);
  } else if (t.id === hoverId) {
    noFill();
    stroke('dimgray');
    strokeWeight(1.5);
    circle(x, y, (nodeR + 9) * 2);
  }

  // label on a translucent backing so edges never hide the text
  noStroke();
  textSize(defaultTextSize);
  textAlign(CENTER, TOP);
  textStyle(t.id === selectedId ? BOLD : NORMAL);
  const lw = Math.max(...t.lines.map(ln => textWidth(ln))) + 6;
  const backing = color('aliceblue');
  backing.setAlpha(215);
  fill(backing);
  rect(x - lw / 2, y + nodeR + 5, lw, t.lines.length * 18 + 2, 3);
  fill(st === 'locked' ? 'gray' : 'black');
  t.lines.forEach((ln, i) => text(ln, x, y + nodeR + 6 + i * 18));
  textStyle(NORMAL);
}

// Draw a mastery-state icon. States differ by fill, border style and symbol, not by color alone.
function drawStateIcon(x, y, r, st, bandColor, dark, frac) {
  const ctx = drawingContext;
  if (st === 'locked') {
    fill('gainsboro');
    stroke('gray');
    strokeWeight(1.5);
    ctx.setLineDash([3, 3]);
    circle(x, y, r * 2);
    ctx.setLineDash([]);
    drawPadlock(x, y, r);
    return;
  }
  if (st === 'available' || st === 'progress') {
    fill('white');
    stroke(bandColor);
    strokeWeight(4);
    circle(x, y, r * 2 - 2);
    if (st === 'progress' && frac > 0) {
      noStroke();
      fill(bandColor);
      arc(x, y, r * 2 - 8, r * 2 - 8, -HALF_PI, -HALF_PI + TWO_PI * frac, PIE);
    }
    noFill();
    stroke('black');
    strokeWeight(1);
    circle(x, y, r * 2 + 2);
    return;
  }
  // mastered or due: solid fill with a check mark
  if (st === 'due') {
    noFill();
    stroke('darkorange');
    strokeWeight(3);
    ctx.setLineDash([4, 3]);
    circle(x, y, (r + 6) * 2);
    ctx.setLineDash([]);
  }
  fill(bandColor);
  stroke('black');
  strokeWeight(1.5);
  circle(x, y, r * 2);
  stroke(dark ? 'white' : 'black');
  strokeWeight(3);
  noFill();
  beginShape();
  vertex(x - r * 0.45, y);
  vertex(x - r * 0.1, y + r * 0.38);
  vertex(x + r * 0.5, y - r * 0.38);
  endShape();
  if (st === 'due') drawClockBadge(x + r * 0.85, y - r * 0.85, 8);
}

function drawPadlock(x, y, r) {
  stroke('dimgray');
  strokeWeight(1.8);
  noFill();
  arc(x, y - 1, r * 0.75, r * 0.85, PI, TWO_PI);
  noStroke();
  fill('dimgray');
  rect(x - r * 0.48, y - 1, r * 0.96, r * 0.62, 2);
}

function drawClockBadge(x, y, rr) {
  fill('darkorange');
  stroke('white');
  strokeWeight(1.5);
  circle(x, y, rr * 2);
  stroke('white');
  strokeWeight(1.8);
  line(x, y, x, y - rr * 0.6);
  line(x, y, x + rr * 0.5, y);
}

function drawStateLegend() {
  const items = [
    ['locked', 'Locked'], ['available', 'Available'], ['progress', 'In progress'],
    ['mastered', 'Mastered'], ['due', 'Review due']
  ];
  const w = (canvasWidth - 2 * margin) / items.length;
  items.forEach((it, i) => {
    const cx = margin + w * i + 22;
    drawStateIcon(cx, legendY, 10, it[0], 'steelblue', true, 1 / 3);
    noStroke();
    fill('black');
    textSize(defaultTextSize);
    textAlign(LEFT, CENTER);
    text(it[1], cx + 26, legendY);
  });
}

function drawPanel() {
  const x = margin, y = panelTop, w = canvasWidth - 2 * margin, h = panelBottom - panelTop;
  fill('white');
  stroke('silver');
  strokeWeight(1);
  rect(x, y, w, h, 8);
  choiceBoxes = [];
  const pad = 14;
  noStroke();
  textAlign(LEFT, TOP);
  textSize(defaultTextSize);

  if (!selectedId) {
    const c = counts();
    const frontier = TOPICS.filter(t => ['available', 'progress'].includes(stateOf(t))).map(t => t.name);
    const due = TOPICS.filter(t => stateOf(t) === 'due').map(t => t.name);
    fill('black');
    textStyle(BOLD);
    textSize(18);
    text('Learner frontier on day ' + simDay, x + pad, y + 12);
    textStyle(NORMAL);
    textSize(defaultTextSize);
    text('Ready to learn: ' + (frontier.length ? frontier.join(', ') : 'none'), x + pad, y + 42, w - 2 * pad, 40);
    text('Reviews due: ' + (due.length ? due.join(', ') : 'none'), x + pad, y + 86, w - 2 * pad, 40);
    fill('dimgray');
    text('Click any topic to practice it. Three correct answers master a topic and unlock the topics that depend on it. ' +
         'Mastered topics come back for review after 1, 3, 7, 14 and 30 days. Use Next Day to move the clock forward.',
         x + pad, y + 130, w - 2 * pad, 80);
    return;
  }

  const t = byId[selectedId];
  const st = stateOf(t);
  const s = learner[t.id];
  const stateText = { locked: 'Locked', available: 'Available', progress: 'In progress',
                      mastered: 'Mastered', due: 'Review due' }[st];
  fill('black');
  textStyle(BOLD);
  textSize(18);
  text(t.name, x + pad, y + 10);
  const nameW = textWidth(t.name);
  textStyle(NORMAL);
  textSize(defaultTextSize);
  fill('dimgray');
  let detail = BANDS[t.band].name + '  \u2022  ' + stateText;
  if (st === 'available' || st === 'progress') detail += ' (' + s.progress + ' of ' + MASTERY_TARGET + ' correct)';
  text(detail, x + pad + nameW + 14, y + 12);

  // prerequisites line
  const preText = t.pre.length ? t.pre.map(p => byId[p].name + (learner[p].mastered ? ' [mastered]' : ' [not yet]')).join(', ') : 'none (a starting topic)';
  fill('black');
  text('Prerequisites: ' + preText, x + pad, y + 36, w - 2 * pad, 40);

  if (st === 'locked') {
    const missing = t.pre.filter(p => !learner[p].mastered).map(p => byId[p].name);
    fill('black');
    text('This topic unlocks when every prerequisite is mastered. Start with: ' + missing.join(', ') + '. ' +
         'The highlighted arrows show the path.', x + pad, y + 82, w - 2 * pad, 60);
    fill('dimgray');
    text('Export Lesson Plan writes a readiness plan for this topic.', x + pad, y + 150, w - 2 * pad, 40);
    return;
  }
  const showingFeedback = quiz && quiz.topicId === t.id && quiz.answered;
  if (st === 'mastered' && !showingFeedback) {
    fill('black');
    text('Mastered on day ' + s.masteredDay + '. Current review interval: ' + INTERVALS[s.level] + ' day' +
         (INTERVALS[s.level] > 1 ? 's' : '') + '. Next review: day ' + s.nextReview + ' (in ' + (s.nextReview - simDay) + ' day' +
         (s.nextReview - simDay > 1 ? 's' : '') + ').', x + pad, y + 82, w - 2 * pad, 50);
    fill('dimgray');
    text('Press Next Day to move the clock. When a review comes due, the topic gets a dashed halo and a clock badge.',
         x + pad, y + 130, w - 2 * pad, 50);
    return;
  }
  if (!quiz || quiz.topicId !== t.id) openTopic(t.id, false);
  if (!quiz) return;
  const q = t.qs[quiz.qIndex];
  fill('black');
  textStyle(BOLD);
  text((quiz.mode === 'review' ? 'Review question: ' : 'Practice question: ') + q.q, x + pad, y + 64, w - 2 * pad, 24);
  textStyle(NORMAL);

  // choices in a 2 x 2 grid
  const gap = 10;
  const cw = (w - 2 * pad - gap) / 2, ch = 32;
  q.c.forEach((label, i) => {
    const cx = x + pad + (i % 2) * (cw + gap);
    const cy = y + 92 + floor(i / 2) * (ch + 8);
    choiceBoxes.push({ x: cx, y: cy, w: cw, h: ch, i });
    const isRight = quiz.answered && i === q.a;
    const isWrongPick = quiz.answered && i === quiz.chosen && i !== q.a;
    const hover = !quiz.answered && mouseX > cx && mouseX < cx + cw && mouseY > cy && mouseY < cy + ch;
    fill(isRight ? 'lightcyan' : (isWrongPick ? 'mistyrose' : (hover ? 'lavender' : 'whitesmoke')));
    stroke(isRight ? 'navy' : (isWrongPick ? 'saddlebrown' : 'silver'));
    strokeWeight(isRight || isWrongPick ? 2.5 : 1);
    if (isWrongPick) drawingContext.setLineDash([6, 4]);
    rect(cx, cy, cw, ch, 6);
    drawingContext.setLineDash([]);
    noStroke();
    fill('black');
    textAlign(LEFT, CENTER);
    text((i + 1) + ')  ' + label, cx + 10, cy + ch / 2);
    if (isRight) drawMark(cx + cw - 18, cy + ch / 2, true);
    if (isWrongPick) drawMark(cx + cw - 18, cy + ch / 2, false);
  });
  textAlign(LEFT, TOP);

  const fy = y + 172;
  if (quiz.answered) {
    drawMark(x + pad + 10, fy + 10, quiz.correct);
    fill(quiz.correct ? 'navy' : 'saddlebrown');
    textStyle(BOLD);
    const head = quiz.correct ? 'Correct. ' : 'Not quite. ';
    text(head, x + pad + 26, fy + 1);
    const hw = textWidth(head) + 6;
    textStyle(NORMAL);
    fill('black');
    text(q.e, x + pad + 26 + hw, fy + 1, w - 2 * pad - 30 - hw, 22);
    fill('dimgray');
    text(quiz.message, x + pad + 26, fy + 24, w - 2 * pad - 30, 24);
  } else {
    fill('dimgray');
    text('Click an answer or press 1-4. Answering is the active-learning step: retrieval beats rereading.', x + pad, fy + 1, w - 2 * pad, 40);
  }
}

// check (correct) or cross (incorrect) badge, so feedback never relies on color alone
function drawMark(x, y, ok) {
  fill(ok ? 'navy' : 'saddlebrown');
  noStroke();
  circle(x, y, 18);
  stroke('white');
  strokeWeight(2.5);
  noFill();
  if (ok) {
    beginShape();
    vertex(x - 4.5, y);
    vertex(x - 1, y + 4);
    vertex(x + 5, y - 4);
    endShape();
  } else {
    line(x - 4, y - 4, x + 4, y + 4);
    line(x + 4, y - 4, x - 4, y + 4);
  }
}

// ---------- Interaction ----------
function nodeAt(mx, my) {
  for (const t of TOPICS) {
    const x = nodeX(t), y = nodeY(t);
    if (dist(mx, my, x, y) < nodeR + 6) return t.id;
    // label area below the node
    if (abs(mx - x) < colWidth() * 0.45 && my > y + nodeR && my < y + nodeR + 6 + t.lines.length * 18) return t.id;
  }
  return null;
}

function choiceAt(mx, my) {
  if (!quiz || quiz.answered) return -1;
  for (const b of choiceBoxes) {
    if (mx > b.x && mx < b.x + b.w && my > b.y && my < b.y + b.h) return b.i;
  }
  return -1;
}

function mousePressed() {
  if (mouseY < 0 || mouseY > drawHeight || mouseX < 0 || mouseX > canvasWidth) return;
  const id = nodeAt(mouseX, mouseY);
  if (id) {
    const same = id === selectedId;
    selectedId = id;
    openTopic(id, same);
    return;
  }
  const c = choiceAt(mouseX, mouseY);
  if (c >= 0) { answer(c); return; }
  // click on empty graph area clears the selection
  if (mouseY < legendY - 16) { selectedId = null; quiz = null; }
}

function keyPressed() {
  if (['1', '2', '3', '4'].includes(key) && quiz && !quiz.answered && selectedId === quiz.topicId) {
    answer(int(key) - 1);
  } else if ((key === 'n' || key === 'N') && selectedId) {
    openTopic(selectedId, true);
  } else if (key === 'Escape') {
    selectedId = null; quiz = null;
  }
}

// ---------- Lesson plan export ----------
function frontierTopic() {
  return TOPICS.find(t => stateOf(t) === 'due') ||
         TOPICS.find(t => stateOf(t) === 'progress') ||
         TOPICS.find(t => stateOf(t) === 'available') || null;
}

function reviewSchedule(t) {
  const s = learner[t.id];
  const out = [];
  if (s.mastered) {
    let d = s.nextReview, lvl = s.level;
    out.push('Day ' + d + ' (next scheduled review, ' + INTERVALS[lvl] + '-day interval)');
    for (let k = 0; k < 3; k++) {
      lvl = min(lvl + 1, INTERVALS.length - 1);
      d += INTERVALS[lvl];
      out.push('Day ' + d + ' (if the previous review is passed, ' + INTERVALS[lvl] + '-day interval)');
    }
  } else {
    let d = simDay;
    INTERVALS.forEach((iv, k) => {
      d += iv;
      out.push('Day ' + d + ' (review ' + (k + 1) + ', ' + iv + ' day' + (iv > 1 ? 's' : '') + (k === 0 ? ' after mastery)' : ' after the previous review)'));
    });
  }
  return out;
}

function buildLessonPlan(t) {
  const c = counts();
  const st = stateOf(t);
  const s = learner[t.id];
  const stateText = { locked: 'Locked', available: 'Available', progress: 'In progress',
                      mastered: 'Mastered', due: 'Review due' }[st];
  const due = TOPICS.filter(u => stateOf(u) === 'due').map(u => u.name);
  const frontier = TOPICS.filter(u => ['available', 'progress'].includes(stateOf(u))).map(u => u.name);
  const masteredPre = t.pre.filter(p => learner[p].mastered);
  const missingPre = t.pre.filter(p => !learner[p].mastered);
  const L = [];
  L.push('# The Diamond Age of Learning: Personalized Lesson Plan');
  L.push('');
  L.push('**Topic:** ' + t.name + ' (' + BANDS[t.band].name + ')  ');
  L.push('**Generated:** simulated day ' + simDay + ' by the Mastery Math Progression MicroSim');
  L.push('');
  L.push('## Learner Snapshot');
  L.push('');
  L.push('- Simulated day: ' + simDay);
  L.push('- Topics mastered: ' + c.mastered + ' of ' + TOPICS.length);
  L.push('- Reviews due today: ' + c.due + (due.length ? ' (' + due.join(', ') + ')' : ''));
  L.push('- Current frontier (unlocked, not yet mastered): ' + (frontier.length ? frontier.join(', ') : 'none'));
  L.push('- Status of this topic: ' + stateText + (st === 'available' || st === 'progress' ? ' (' + s.progress + ' of ' + MASTERY_TARGET + ' practice answers correct)' : ''));
  L.push('');
  L.push('## Prerequisites');
  L.push('');
  if (!t.pre.length) L.push('- None. This is a starting topic.');
  t.pre.forEach(p => L.push('- [' + (learner[p].mastered ? 'x' : ' ') + '] ' + byId[p].name + (learner[p].mastered ? ' (mastered)' : ' (not yet mastered)')));
  if (missingPre.length) {
    L.push('');
    L.push('**Readiness note:** this topic is still locked. Master ' + missingPre.map(p => byId[p].name).join(' and ') +
      ' first; the activity below can be used as a preview once they are mastered.');
  }
  L.push('');
  L.push('## Learning Objective');
  L.push('');
  L.push('The learner will be able to: ' + t.objective.charAt(0).toLowerCase() + t.objective.slice(1));
  L.push('');
  L.push('## Active-Learning Activity (about 20 minutes)');
  L.push('');
  L.push('1. **Warm-up retrieval (3 min).** ' + (masteredPre.length
    ? 'Without notes, answer one quick question on each mastered prerequisite: ' + masteredPre.map(p => byId[p].name).join(', ') + '.'
    : 'Without notes, explain in your own words what you already know about this idea.'));
  L.push('2. **Hands-on task (10 min).** ' + t.activity);
  if (st === 'due' || st === 'mastered') {
    L.push('3. **Spaced review (5 min).** Answer a review question from memory, then explain why each wrong choice is wrong. A correct review lengthens the interval; a miss shortens it.');
  } else {
    L.push('3. **Practice to mastery (5 min).** Answer practice questions until ' + MASTERY_TARGET + ' are correct, explaining each answer before checking it.');
  }
  L.push('4. **Reflect (2 min).** Write one sentence on how this topic builds on ' + (t.pre.length ? byId[t.pre[0]].name : 'what you already know') +
    (t.post.length ? ' and one guess about how it will be used in ' + byId[t.post[0]].name + '.' : '.'));
  L.push('');
  L.push('### Practice Questions');
  L.push('');
  t.qs.forEach((q, i) => {
    L.push((i + 1) + '. ' + q.q);
    q.c.forEach((ch, j) => L.push('    - ' + String.fromCharCode(65 + j) + ') ' + ch));
    L.push('    - *Answer:* ' + String.fromCharCode(65 + q.a) + '. ' + q.e);
  });
  L.push('');
  L.push('## Spaced-Repetition Review Schedule');
  L.push('');
  if (!s.mastered) L.push('If the topic is mastered today (day ' + simDay + '), review it on:');
  else L.push('This topic was mastered on day ' + s.masteredDay + '. Upcoming reviews:');
  L.push('');
  reviewSchedule(t).forEach(r => L.push('- ' + r));
  L.push('');
  L.push('Intervals expand (' + INTERVALS.join(', ') + ' days) after each passed review. A missed review steps the interval back one level, so the topic returns sooner.');
  L.push('');
  L.push('## Why This Lesson, Why Now');
  L.push('');
  const why = {
    available: 'the topic sits on the learner\'s current frontier, with every prerequisite mastered',
    progress: 'the topic sits on the learner\'s current frontier and practice on it has already started',
    due: 'the topic was chosen because its spaced-repetition review is due today',
    mastered: 'the topic is already mastered, so this is a consolidation lesson timed to its next review',
    locked: 'the topic is not unlocked yet, so the plan points the learner to the prerequisites that open it'
  }[st];
  L.push('In Neal Stephenson\'s *The Diamond Age*, Nell\'s Primer shapes each lesson around the one child using it. ' +
    'This plan is a small step toward that idea. It was generated from this learner\'s own knowledge graph rather than a fixed chapter order: ' +
    why + ', the warm-up retrieves prerequisites the learner already owns, ' +
    'and the review dates come from the learner\'s own spaced-repetition schedule. ' +
    'A learning graph plus a record of what each student has mastered is what lets an intelligent textbook move from a ' +
    'static Level 2.9 book to a Level 3 book that generates the right lesson for one learner at one moment.');
  L.push('');
  L.push('*The Diamond Age of Learning: https://thediamondageoflearning.substack.com/*');
  return L.join('\n') + '\n';
}

function exportLessonPlan() {
  const t = selectedId ? byId[selectedId] : frontierTopic();
  if (!t) return;
  const md = buildLessonPlan(t);
  lastExportName = 'lesson-plan-' + t.id + '-day-' + simDay + '.md';
  const blob = new Blob([md], { type: 'text/markdown' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = lastExportName;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
}
