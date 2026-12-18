// src/core/questions/questionBank.js
// Procedural question generator — 100 questions, 10 types, 10 worlds
// Topic: Measurement using Length, Mass and Volume (Grade 4)
import { BADGES } from '../../config/worlds.config.js';

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function shuffleArray(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

// Conversion units (metric)
const UNITS = [
  { category: 'length', big: 'cm', small: 'mm', factor: 10 },
  { category: 'length', big: 'm',  small: 'cm', factor: 100 },
  { category: 'length', big: 'km', small: 'm',  factor: 1000 },
  { category: 'mass',   big: 'kg', small: 'g',  factor: 1000 },
  { category: 'volume', big: 'l',  small: 'ml', factor: 1000 },
];

function pickUnit(diff, variant = 'standard') {
  let pool;
  if (variant === 'larger') {
    if (diff === 1) pool = UNITS.filter((u) => u.factor === 100);
    else if (diff === 2) pool = UNITS.filter((u) => u.factor === 100 || u.factor === 1000);
    else pool = UNITS.filter((u) => u.factor === 1000);
  } else {
    if (diff === 1) pool = UNITS.filter((u) => u.factor === 10);
    else if (diff === 2) pool = UNITS.filter((u) => u.factor === 10 || u.factor === 100);
    else pool = UNITS;
  }
  return pick(pool.length ? pool : UNITS);
}

function generateConversion(diff, variant = 'standard') {
  const unit = pickUnit(diff, variant);
  let value;
  if (variant === 'larger') {
    value = diff === 1 ? randInt(2, 6) : diff === 2 ? randInt(4, 10) : randInt(5, 15);
  } else {
    value = diff === 1 ? randInt(2, 9) : diff === 2 ? randInt(2, 9) : randInt(2, 12);
  }
  return { unit, value, factor: unit.factor, result: value * unit.factor };
}

function generateDistractors(correct, min, max) {
  const opts = new Set([correct]);
  const offsets = shuffleArray([1, 2, 3, -1, -2, -3, 5, -5]);
  for (const off of offsets) {
    if (opts.size >= 4) break;
    const candidate = correct + off;
    if (candidate >= min && candidate <= max) opts.add(candidate);
  }
  while (opts.size < 4) opts.add(randInt(min, Math.max(max, correct + 10)));
  return shuffleArray([...opts]);
}

// Grade 4 realistic conversion distractors (e.g. off-by-zero / wrong factor)
function generateConversionDistractors(value, factor, result) {
  const opts = new Set([result]);
  const candidates = shuffleArray([
    value * 10,
    value * 100,
    value * 1000,
    value * 10000,
    result >= 100 ? Math.round(result / 10) : result + 10,
    (value + 1) * factor,
    value > 2 ? (value - 1) * factor : (value + 2) * factor,
    value + factor,
  ]);
  for (const c of candidates) {
    if (opts.size >= 4) break;
    if (Number.isInteger(c) && c > 0 && c !== result) opts.add(c);
  }
  let bump = factor;
  while (opts.size < 4) {
    opts.add(result + bump);
    bump += factor;
  }
  return shuffleArray([...opts]);
}

function generateStepDistractors(correct, step, min, max) {
  const opts = new Set([correct]);
  const offsets = shuffleArray([1, 2, -1, -2, 3, -3].map((o) => o * step));
  for (const off of offsets) {
    if (opts.size >= 4) break;
    const c = correct + off;
    if (c >= min && c <= max) opts.add(c);
  }
  while (opts.size < 4) opts.add(correct + step * randInt(1, 6));
  return shuffleArray([...opts]);
}

function generateFactorDistractors(correct) {
  const pool = [10, 100, 1000, 60, 24, 12].filter((f) => f !== correct);
  const picked = shuffleArray(pool).slice(0, 3);
  return shuffleArray([correct, ...picked]);
}

const NAMES = [
  'Emma', 'James', 'Oliver', 'Sophie', 'Lucas', 'Mia', 'Noah',
  'Ava', 'Ethan', 'Grace', 'Henry', 'Lily', 'Zara', 'Chloe', 'Kabir', 'Ella',
];

const WORD_OBJECTS = [
  { category: 'length', obj: 'ribbon',   emoji: '🎀' },
  { category: 'length', obj: 'rope',     emoji: '🪢' },
  { category: 'length', obj: 'cloth',    emoji: '🧵' },
  { category: 'length', obj: 'wire',     emoji: '🔌' },
  { category: 'mass',   obj: 'rice',     emoji: '🍚' },
  { category: 'mass',   obj: 'sugar',    emoji: '🍬' },
  { category: 'mass',   obj: 'flour',    emoji: '🌾' },
  { category: 'mass',   obj: 'potatoes', emoji: '🥔' },
  { category: 'volume', obj: 'water',    emoji: '💧' },
  { category: 'volume', obj: 'juice',    emoji: '🧃' },
  { category: 'volume', obj: 'milk',     emoji: '🥛' },
];

const REPEAT_CONTEXTS = [
  { unit: 'cm', obj: 'strips of paper', emoji: '📏' },
  { unit: 'm',  obj: 'ropes',           emoji: '🪢' },
  { unit: 'g',  obj: 'chocolate bars',  emoji: '🍫' },
  { unit: 'kg', obj: 'bags of rice',    emoji: '🍚' },
  { unit: 'ml', obj: 'cups of juice',   emoji: '🧃' },
  { unit: 'l',  obj: 'bottles of water', emoji: '💧' },
];

function eachRangeFor(unit) {
  switch (unit) {
    case 'cm': return [2, 20];
    case 'm':  return [2, 9];
    case 'g':  return [10, 90];
    case 'kg': return [2, 9];
    case 'ml': return [50, 250];
    case 'l':  return [2, 9];
    default:   return [2, 9];
  }
}

const CANON = { mm: 1, cm: 10, m: 1000, km: 1000000, g: 1, kg: 1000, ml: 1, l: 1000 };
const COMPARE_UNITS = {
  length: ['mm', 'cm', 'm', 'km'],
  mass: ['g', 'kg'],
  volume: ['ml', 'l'],
};

function randomMeasurement(units) {
  const unit = pick(units);
  let qty;
  if (CANON[unit] === 1) qty = randInt(50, 950);
  else if (CANON[unit] <= 1000) qty = randInt(1, 9);
  else qty = randInt(1, 5);
  return { qty, unit, canon: qty * CANON[unit] };
}

function generateCompareSet(category) {
  const units = COMPARE_UNITS[category];
  const list = [];
  let attempts = 0;
  while (list.length < 4 && attempts < 50) {
    attempts++;
    const m = randomMeasurement(units);
    if (!list.some((x) => x.canon === m.canon)) list.push(m);
  }
  while (list.length < 4) {
    const m = randomMeasurement(units);
    if (!list.some((x) => x.canon === m.canon)) list.push(m);
  }
  return list;
}

function genQ1(id, diff) {
  const { unit, value, factor, result } = generateConversion(diff);
  return {
    id, type: 'conversion_diagram', world: 0, difficulty: diff,
    value, factor, result, unitBig: unit.big, unitSmall: unit.small, category: unit.category,
    missingSlot: 'result',
    questionText: 'Look at the diagram. What is the result?',
    visual: 'diagram',
    hint1: `There are ${value} ${unit.big}. Each ${unit.big} equals ${factor} ${unit.small}.`,
    hint2: `Multiply ${value} × ${factor} to convert to ${unit.small}.`,
    explanation: `${value} × ${factor} = ${result}. So ${value} ${unit.big} = ${result} ${unit.small}.`,
    options: generateConversionDistractors(value, factor, result),
    correctAnswer: result,
  };
}

function genQ2(id, diff) {
  const { unit, value, factor, result } = generateConversion(diff);
  const findResult = Math.random() > 0.5;
  return {
    id, type: 'conversion_sentence_blank', world: 0, difficulty: diff,
    value, factor, result, unitBig: unit.big, unitSmall: unit.small, category: unit.category,
    missingSlot: findResult ? 'result' : 'value',
    questionText: findResult
      ? `${value} ${unit.big} × ${factor} = ___ ${unit.small}`
      : `___ ${unit.big} × ${factor} = ${result} ${unit.small}`,
    visual: 'sentence',
    hint1: findResult ? `Multiply ${value} × ${factor}.` : `What number times ${factor} makes ${result}?`,
    hint2: findResult ? `Each ${unit.big} equals ${factor} ${unit.small}.` : `Divide ${result} by ${factor}.`,
    explanation: `${value} × ${factor} = ${result}. So ${value} ${unit.big} = ${result} ${unit.small}.`,
    options: findResult
      ? generateConversionDistractors(value, factor, result)
      : generateDistractors(value, 1, 20),
    correctAnswer: findResult ? result : value,
  };
}

function genQ3(id, diff) {
  const categoryPool = diff === 1 ? ['length'] : diff === 2 ? ['length', 'mass'] : ['length', 'mass', 'volume'];
  const category = pick(categoryPool);
  let value, max, unitLabel, step, instrumentName;
  if (category === 'length') { max = 20; value = randInt(1, 19); unitLabel = 'cm'; step = 1; instrumentName = 'ruler'; }
  else if (category === 'mass') { max = 10; value = randInt(1, 9); unitLabel = 'kg'; step = 1; instrumentName = 'scale'; }
  else { max = 1000; value = randInt(1, 19) * 50; unitLabel = 'ml'; step = 50; instrumentName = 'container'; }
  return {
    id, type: 'reading_instrument', world: 0, difficulty: diff,
    category, value, max, unitLabel, missingSlot: 'none',
    questionText: `What ${category} does the ${instrumentName} show (in ${unitLabel})?`,
    visual: 'instrument',
    hint1: `Look carefully at where the ${category === 'length' ? 'arrow' : category === 'mass' ? 'needle' : 'liquid level'} points.`,
    hint2: 'Count the marks from zero up to the pointer.',
    explanation: `The reading shows ${value} ${unitLabel}.`,
    options: generateStepDistractors(value, step, step, max),
    correctAnswer: value,
  };
}

function genQ4(id, diff) {
  const item = pick(WORD_OBJECTS);
  const candidateUnits = UNITS.filter((u) => u.category === item.category);
  const unit = pick(candidateUnits);
  const value = diff === 1 ? randInt(2, 6) : diff === 2 ? randInt(3, 9) : randInt(4, 15);
  const result = value * unit.factor;
  const name = pick(NAMES);
  let questionText;
  if (item.category === 'length') questionText = `${name}'s ${item.obj} is ${value} ${unit.big} long. How many ${unit.small} is that?`;
  else if (item.category === 'mass') questionText = `${name} has a bag of ${item.obj} weighing ${value} ${unit.big}. How many ${unit.small} is that?`;
  else questionText = `${name} has a bottle of ${item.obj} holding ${value} ${unit.big}. How many ${unit.small} is that?`;
  return {
    id, type: 'word_problem', world: 0, difficulty: diff,
    value, factor: unit.factor, result, unitBig: unit.big, unitSmall: unit.small, category: item.category,
    missingSlot: 'result',
    questionText, visual: 'none', itemEmoji: item.emoji, characterName: name, objectName: item.obj,
    hint1: `${name} has ${value} ${unit.big}.`,
    hint2: `${value} × ${unit.factor} = ?`,
    explanation: `${value} × ${unit.factor} = ${result}. That's ${result} ${unit.small}.`,
    options: generateConversionDistractors(value, unit.factor, result),
    correctAnswer: result,
  };
}

function genQ5(id, diff) {
  const ctx = pick(REPEAT_CONTEXTS);
  const [lo, hi] = eachRangeFor(ctx.unit);
  const value = diff === 1 ? randInt(2, 4) : diff === 2 ? randInt(3, 6) : randInt(4, 8);
  const each = randInt(lo, hi);
  const total = value * each;
  const repeated = Array(value).fill(each).join(' + ');
  const step = each >= 50 ? 50 : each >= 10 ? 10 : 1;
  return {
    id, type: 'repeated_measurement_addition', world: 0, difficulty: diff,
    value, factor: each, result: total, unitBig: ctx.unit, unitSmall: ctx.unit, category: 'same-unit',
    missingSlot: 'result',
    questionText: `${repeated} ${ctx.unit} = ___, which is the same as ${value} × ${each} = ___`,
    visual: 'grid', itemEmoji: ctx.emoji,
    hint1: `Add ${each} ${ctx.unit} a total of ${value} times.`,
    hint2: 'Repeated addition and multiplication give the same total.',
    explanation: `${repeated} = ${total} ${ctx.unit}, and ${value} × ${each} = ${total} ${ctx.unit}.`,
    options: step > 1
      ? generateStepDistractors(total, step, step, Math.max(total * 2, 100))
      : generateDistractors(total, 1, Math.max(total * 2, 50)),
    correctAnswer: total,
  };
}

function genQ6(id, diff) {
  const { unit, value, factor, result } = generateConversion(diff);
  const isTrue = Math.random() > 0.5;
  const wrongCandidates = [
    value * (factor === 1000 ? 100 : 1000),
    value * (factor === 10 ? 100 : 10),
    result + factor,
  ].filter((x) => x !== result && x > 0);
  const wrongResult = pick(wrongCandidates);
  const displayResult = isTrue ? result : wrongResult;
  return {
    id, type: 'true_false', world: 0, difficulty: diff,
    value, factor, result: displayResult, unitBig: unit.big, unitSmall: unit.small, category: unit.category,
    missingSlot: 'none',
    questionText: `Is this correct? ${value} ${unit.big} = ${displayResult} ${unit.small}`,
    visual: 'sentence',
    hint1: `Multiply ${value} × ${factor} and compare to ${displayResult}.`,
    hint2: `${value} × ${factor} actually equals ${result}.`,
    explanation: `${value} × ${factor} = ${result} ${unit.small}, so the statement is ${isTrue ? 'True ✓' : 'False ✗'}.`,
    options: ['True', 'False'],
    correctAnswer: isTrue ? 'True' : 'False',
  };
}

function genQ7(id, diff) {
  const category = pick(['length', 'mass', 'volume']);
  const set = generateCompareSet(category);
  const findMax = Math.random() > 0.5;
  const sorted = [...set].sort((a, b) => (findMax ? b.canon - a.canon : a.canon - b.canon));
  const correct = sorted[0];
  const options = shuffleArray(set).map((m) => `${m.qty} ${m.unit}`);
  const correctAnswer = `${correct.qty} ${correct.unit}`;
  const smallestUnit = COMPARE_UNITS[category][0];
  const breakdown = set.map((m) => `${m.qty} ${m.unit} = ${m.canon} ${smallestUnit}`).join(', ');
  return {
    id, type: 'compare_measurements', world: 0, difficulty: diff,
    category, missingSlot: 'none',
    questionText: `Which of these is the ${findMax ? 'greatest' : 'smallest'} ${category}?`,
    visual: 'compare',
    hint1: 'Convert them all to the same unit before comparing.',
    hint2: `Change everything to ${smallestUnit}, then compare the numbers.`,
    explanation: `${correctAnswer} is the ${findMax ? 'greatest' : 'smallest'} (${breakdown}).`,
    options,
    correctAnswer,
  };
}

function genQ8(id, diff) {
  const { unit, value, factor, result } = generateConversion(diff);
  return {
    id, type: 'find_value', world: 0, difficulty: diff,
    value, factor, result, unitBig: unit.big, unitSmall: unit.small, category: unit.category,
    missingSlot: 'value',
    questionText: `___ ${unit.big} × ${factor} = ${result} ${unit.small}. How many ${unit.big}?`,
    visual: 'sentence',
    hint1: `${factor} × ? = ${result}.`,
    hint2: `Divide ${result} by ${factor}.`,
    explanation: `${value} × ${factor} = ${result}, so there are ${value} ${unit.big}.`,
    options: generateDistractors(value, 1, 20),
    correctAnswer: value,
  };
}

function genQ9(id, diff) {
  const { unit, value, factor, result } = generateConversion(diff, 'larger');
  return {
    id, type: 'larger_conversions', world: 0, difficulty: diff,
    value, factor, result, unitBig: unit.big, unitSmall: unit.small, category: unit.category,
    missingSlot: 'result',
    questionText: `${value} ${unit.big} × ${factor} = ___ ${unit.small}`,
    visual: 'sentence',
    hint1: `Break it down: ${value} × ${factor} is ${factor} added ${value} times.`,
    hint2: 'Count the zeros carefully when multiplying by 100 or 1,000.',
    explanation: `${value} × ${factor} = ${result}. So ${value} ${unit.big} = ${result} ${unit.small}.`,
    options: generateConversionDistractors(value, factor, result),
    correctAnswer: result,
  };
}

function genQ10(id, diff) {
  const { unit, value, factor, result } = generateConversion(diff);
  return {
    id, type: 'find_factor', world: 0, difficulty: diff,
    value, factor, result, unitBig: unit.big, unitSmall: unit.small, category: unit.category,
    missingSlot: 'factor',
    questionText: `${value} ${unit.big} × ___ = ${result} ${unit.small}. What is the conversion factor?`,
    visual: 'sentence',
    hint1: `${value} × ? = ${result}.`,
    hint2: `How many ${unit.small} make one ${unit.big}?`,
    explanation: `${value} × ${factor} = ${result}, so the conversion factor is ${factor}.`,
    options: generateFactorDistractors(factor),
    correctAnswer: factor,
  };
}

const DISTRIBUTION = [
  ['conversion_diagram',             genQ1,  [5, 3, 2]],
  ['conversion_sentence_blank',      genQ2,  [4, 4, 2]],
  ['reading_instrument',             genQ3,  [5, 3, 2]],
  ['word_problem',                   genQ4,  [3, 4, 3]],
  ['repeated_measurement_addition',  genQ5,  [4, 3, 3]],
  ['true_false',                     genQ6,  [5, 3, 2]],
  ['compare_measurements',           genQ7,  [4, 4, 2]],
  ['find_value',                     genQ8,  [3, 4, 3]],
  ['larger_conversions',             genQ9,  [3, 4, 3]],
  ['find_factor',                    genQ10, [3, 4, 3]],
];

export function generateSessionQuestions() {
  let all = [];
  let counter = 1;
  for (const [type, genFn, [e, m, h]] of DISTRIBUTION) {
    for (let i = 0; i < e; i++) all.push(genFn(`${type}_${counter++}`, 1));
    for (let i = 0; i < m; i++) all.push(genFn(`${type}_${counter++}`, 2));
    for (let i = 0; i < h; i++) all.push(genFn(`${type}_${counter++}`, 3));
  }
  all = shuffleArray(all);
  all.forEach((q, idx) => { q.world = Math.floor(idx / 10); });
  return all;
}

export const BADGE_TESTS = {
  first_group:        (s) => s.totalScore > 0,
  hot_streak:         (s) => s.maxStreak >= 5,
  array_star:         (s) => s.simulateDone,
  measurement_master: (s) => s.totalQuestions > 0 && s.totalScore / s.totalQuestions >= 0.8,
  perfect_groups:     (s) => s.worldResults.some((w) => w && w.correct === w.total),
  boss_slayer:        (s) => s.bossWon,
  full_journey:       (s) => s.reflectDone,
};

export function checkBadges(sessionState) {
  return BADGES.filter((b) => (BADGE_TESTS[b.id] ? BADGE_TESTS[b.id](sessionState) : false));
}

export function scoreAnswer({ isCorrect, isFirstTry, streak }) {
  if (!isCorrect) return { xp: 0, newStreak: 0 };
  let xp = isFirstTry ? 10 : 5;
  const newStreak = streak + 1;
  if (newStreak >= 5 && newStreak % 5 === 0) xp += 5;
  return { xp, newStreak };
}

export function calcStars(correctCount, totalCount = 10) {
  const pct = totalCount > 0 ? correctCount / totalCount : 0;
  if (pct >= 0.9) return 3;
  if (pct >= 0.7) return 2;
  if (pct >= 0.5) return 1;
  return 0;
}

export function isWorldUnlocked() {
  return true;
}
