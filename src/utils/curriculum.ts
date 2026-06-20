import type { GradeBand } from '../types';
import type { ConceptId } from '../data/khanAcademy';

export interface Question {
  prompt: string;
  answer: number;
  options: number[];
  concept: ConceptId;
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function withDistractors(answer: number, spread: number, decimals = 0): number[] {
  const distractors = new Set<number>();
  let guard = 0;
  while (distractors.size < 3 && guard < 50) {
    guard++;
    const delta = (Math.random() * spread * 2 - spread) || spread * 0.5;
    let candidate = answer + delta;
    if (decimals > 0) candidate = Math.round(candidate * 10 ** decimals) / 10 ** decimals;
    else candidate = Math.round(candidate);
    if (candidate > 0 && candidate !== answer && !distractors.has(candidate)) {
      distractors.add(candidate);
    }
  }
  let pad = 1;
  while (distractors.size < 3) {
    const candidate = answer + pad;
    if (candidate !== answer && !distractors.has(candidate)) distractors.add(candidate);
    pad++;
  }
  return shuffle([answer, ...Array.from(distractors)]);
}

function randInt(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

// ---------- Grades 1-2 ----------
const NAMES_1_2 = ['Mia', 'Leo', 'Sam', 'Ava', 'Noah', 'Zoe', 'Kai', 'Ruby'];
const THINGS_1_2 = ['stickers', 'marbles', 'crayons', 'shells', 'cookies', 'balloons'];

function g1_2_addSub(difficulty: number): Question {
  const max = Math.min(8 + difficulty * 3, 20);
  const op = Math.random() < 0.6 || max < 4 ? '+' : '-';
  if (op === '+') {
    const a = randInt(1, max);
    const b = randInt(1, max);
    const answer = a + b;
    return { prompt: `${a} + ${b} = ?`, answer, options: withDistractors(answer, 3), concept: 'add_sub_20' };
  }
  const a = randInt(5, max);
  const b = randInt(1, a);
  const answer = a - b;
  return { prompt: `${a} - ${b} = ?`, answer, options: withDistractors(answer, 3), concept: 'add_sub_20' };
}

function g1_2_wordProblem(difficulty: number): Question {
  const max = Math.min(6 + difficulty * 2, 15);
  const name = randInt(0, 1) ? NAMES_1_2[randInt(0, NAMES_1_2.length - 1)] : NAMES_1_2[randInt(0, NAMES_1_2.length - 1)];
  const thing = THINGS_1_2[randInt(0, THINGS_1_2.length - 1)];
  const a = randInt(1, max);
  const b = randInt(1, max);
  const gives = Math.random() < 0.5;
  if (gives) {
    const answer = a + b;
    return {
      prompt: `${name} has ${a} ${thing} and gets ${b} more. How many now?`,
      answer,
      options: withDistractors(answer, 3),
      concept: 'word_problems_add_sub',
    };
  }
  const start = a + b;
  return {
    prompt: `${name} has ${start} ${thing} and gives away ${b}. How many left?`,
    answer: a,
    options: withDistractors(a, 3),
    concept: 'word_problems_add_sub',
  };
}

function g1_2_skipCount(difficulty: number): Question {
  const step = pick([2, 5, 10], difficulty);
  const start = step * randInt(1, 4);
  const seq = [start, start + step, start + step * 2];
  const answer = start + step * 3;
  return {
    prompt: `${seq.join(', ')}, __?`,
    answer,
    options: withDistractors(answer, step * 1.5),
    concept: 'skip_counting',
  };
}

function pick<T>(arr: T[], seedHint = 0): T {
  return arr[(Math.floor(Math.random() * arr.length) + seedHint) % arr.length];
}

// ---------- Grade 3 ----------
function g3_mulDiv(difficulty: number): Question {
  const max = Math.min(5 + difficulty, 12);
  const op = Math.random() < 0.6 ? '\u00d7' : '\u00f7';
  if (op === '\u00d7') {
    const a = randInt(2, max);
    const b = randInt(2, max);
    const answer = a * b;
    return { prompt: `${a} \u00d7 ${b} = ?`, answer, options: withDistractors(answer, Math.max(4, a)), concept: 'mul_div_basic' };
  }
  const b = randInt(2, max);
  const answer = randInt(2, max);
  const a = b * answer;
  return { prompt: `${a} \u00f7 ${b} = ?`, answer, options: withDistractors(answer, 3), concept: 'mul_div_basic' };
}

function g3_wordProblem(difficulty: number): Question {
  const rows = randInt(2, 4 + difficulty);
  const cols = randInt(2, 6 + difficulty);
  const answer = rows * cols;
  return {
    prompt: `A sticker sheet has ${rows} rows of ${cols} stickers. How many stickers total?`,
    answer,
    options: withDistractors(answer, Math.max(4, cols)),
    concept: 'arrays_word_problems',
  };
}

function g3_sequence(difficulty: number): Question {
  const factor = randInt(3, 6 + difficulty);
  const seq = [factor, factor * 2, factor * 3];
  const answer = factor * 4;
  return { prompt: `${seq.join(', ')}, __? (multiples of ${factor})`, answer, options: withDistractors(answer, factor), concept: 'multiples_sequences' };
}

// ---------- Grades 4-5 ----------
function g4_5_decimal(difficulty: number): Question {
  const a = Math.round((randInt(10, 50 + difficulty * 10) + Math.random()) * 10) / 10;
  const b = Math.round((randInt(10, 50 + difficulty * 10) + Math.random()) * 10) / 10;
  const subtract = Math.random() < 0.4 && a > b;
  const answer = Math.round((subtract ? a - b : a + b) * 10) / 10;
  return {
    prompt: subtract ? `${a} - ${b} = ?` : `${a} + ${b} = ?`,
    answer,
    options: withDistractors(answer, 4, 1),
    concept: 'decimals_add_sub',
  };
}

function g4_5_multiDigit(difficulty: number): Question {
  const max = 50 + difficulty * 25;
  const a = randInt(20, max);
  const b = randInt(20, max);
  const subtract = Math.random() < 0.4 && a > b;
  const answer = subtract ? a - b : a + b;
  return {
    prompt: subtract ? `${a} - ${b} = ?` : `${a} + ${b} = ?`,
    answer,
    options: withDistractors(answer, 6),
    concept: 'multi_digit_add_sub',
  };
}

function g4_5_fraction(difficulty: number): Question {
  const denom = pick([4, 5, 6, 8, 10], difficulty);
  const a = randInt(1, denom - 2);
  const b = randInt(1, denom - a);
  const answer = a + b;
  return {
    prompt: `${a}/${denom} + ${b}/${denom} = ?/${denom}`,
    answer,
    options: withDistractors(answer, 2).filter((n) => n > 0 && n < denom * 2),
    concept: 'fractions_like_denom',
  };
}

function g4_5_money(difficulty: number): Question {
  const price = randInt(2, 8 + difficulty) * 0.25 + randInt(1, 5);
  const rounded = Math.round(price * 100) / 100;
  const paid = Math.ceil(rounded) + randInt(0, 3);
  const answer = Math.round((paid - rounded) * 100) / 100;
  return {
    prompt: `An item costs $${rounded.toFixed(2)}. You pay with $${paid}. Change = ?`,
    answer,
    options: withDistractors(answer, 1.5, 2),
    concept: 'money_word_problems',
  };
}

// ---------- Grades 6-7 ----------
function g6_7_percent(difficulty: number): Question {
  const pct = pick([10, 20, 25, 50, 75], difficulty);
  const base = randInt(2, 8 + difficulty) * 4;
  const answer = (pct / 100) * base;
  return { prompt: `${pct}% of ${base} = ?`, answer, options: withDistractors(answer, Math.max(4, base * 0.1)), concept: 'percentages' };
}

function g6_7_discount(difficulty: number): Question {
  const pct = pick([10, 20, 25, 50], difficulty);
  const price = randInt(10, 40 + difficulty * 10);
  const answer = price - (pct / 100) * price;
  return {
    prompt: `A $${price} jacket is ${pct}% off. Sale price = ?`,
    answer,
    options: withDistractors(answer, Math.max(3, price * 0.08)),
    concept: 'discounts',
  };
}

function g6_7_integers(difficulty: number): Question {
  const a = randInt(-12 - difficulty, -1);
  const b = randInt(1, 12 + difficulty);
  const answer = a + b;
  return { prompt: `${a} + ${b} = ?`, answer, options: withDistractors(answer, 5), concept: 'negative_numbers' };
}

function g6_7_orderOfOps(difficulty: number): Question {
  const a = randInt(2, 9 + Math.floor(difficulty / 3));
  const b = randInt(2, 9);
  const c = randInt(2, 9);
  const answer = a + b * c;
  return { prompt: `${a} + ${b} \u00d7 ${c} = ?`, answer, options: withDistractors(answer, Math.max(5, b * c * 0.2)), concept: 'order_of_operations' };
}

function g6_7_ratio(difficulty: number): Question {
  const ratioA = randInt(2, 6);
  const ratioB = randInt(2, 6);
  const multiplier = randInt(2, 5 + difficulty);
  const totalA = ratioA * multiplier;
  const answer = ratioB * multiplier;
  return {
    prompt: `${ratioA} : ${ratioB} is equivalent to ${totalA} : ?`,
    answer,
    options: withDistractors(answer, Math.max(3, ratioB)),
    concept: 'ratios',
  };
}

// ---------- Grade 8 ----------
function g8_linear(difficulty: number): Question {
  const x = randInt(2, 10 + difficulty * 2);
  const b = randInt(1, 15);
  const sum = x + b;
  return { prompt: `x + ${b} = ${sum}, x = ?`, answer: x, options: withDistractors(x, 4), concept: 'linear_equations_add' };
}

function g8_linearMul(difficulty: number): Question {
  const x = randInt(2, 9 + difficulty);
  const coeff = randInt(2, 6);
  const product = coeff * x;
  return { prompt: `${coeff}x = ${product}, x = ?`, answer: x, options: withDistractors(x, 3), concept: 'linear_equations_mul' };
}

function g8_exponent(difficulty: number): Question {
  const base = randInt(2, 5);
  const exp = difficulty > 3 ? 3 : randInt(2, 3);
  const answer = base ** exp;
  return { prompt: `${base}^${exp} = ?`, answer, options: withDistractors(answer, Math.max(4, answer * 0.3)), concept: 'exponents' };
}

function g8_slope(difficulty: number): Question {
  const rate = randInt(2, 8 + difficulty);
  const hours = randInt(2, 6);
  const answer = rate * hours;
  return {
    prompt: `A car travels ${rate} miles per hour for ${hours} hours. Distance = ?`,
    answer,
    options: withDistractors(answer, Math.max(5, rate)),
    concept: 'rate_distance',
  };
}

function g8_sqrt(difficulty: number): Question {
  const root = randInt(2, 9 + Math.floor(difficulty / 2));
  const answer = root;
  const square = root * root;
  return { prompt: `\u221a${square} = ?`, answer, options: withDistractors(answer, 3), concept: 'square_roots' };
}

const GENERATORS: Record<GradeBand, ((d: number) => Question)[]> = {
  g1_2: [g1_2_addSub, g1_2_addSub, g1_2_wordProblem, g1_2_skipCount],
  g3: [g3_mulDiv, g3_mulDiv, g3_wordProblem, g3_sequence],
  g4_5: [g4_5_decimal, g4_5_multiDigit, g4_5_fraction, g4_5_money],
  g6_7: [g6_7_percent, g6_7_discount, g6_7_integers, g6_7_orderOfOps, g6_7_ratio],
  g8: [g8_linear, g8_linearMul, g8_exponent, g8_slope, g8_sqrt],
};

const CONCEPT_GENERATORS: Record<ConceptId, (d: number) => Question> = {
  add_sub_20: g1_2_addSub,
  word_problems_add_sub: g1_2_wordProblem,
  skip_counting: g1_2_skipCount,
  mul_div_basic: g3_mulDiv,
  arrays_word_problems: g3_wordProblem,
  multiples_sequences: g3_sequence,
  decimals_add_sub: g4_5_decimal,
  multi_digit_add_sub: g4_5_multiDigit,
  fractions_like_denom: g4_5_fraction,
  money_word_problems: g4_5_money,
  percentages: g6_7_percent,
  discounts: g6_7_discount,
  negative_numbers: g6_7_integers,
  order_of_operations: g6_7_orderOfOps,
  ratios: g6_7_ratio,
  linear_equations_add: g8_linear,
  linear_equations_mul: g8_linearMul,
  exponents: g8_exponent,
  rate_distance: g8_slope,
  square_roots: g8_sqrt,
};

/** Generate a question that drills one specific concept (used for targeted remediation rounds). */
export function generateConceptQuestion(concept: ConceptId, difficulty = 1): Question {
  return CONCEPT_GENERATORS[concept](difficulty);
}

export function generateCurriculumQuestion(band: GradeBand, difficulty: number): Question {
  const generators = GENERATORS[band];
  const fn = generators[Math.floor(Math.random() * generators.length)];
  return fn(difficulty);
}

export function generatePlacementQuestions(): { band: GradeBand; question: Question }[] {
  return [
    { band: 'g1_2', question: g1_2_addSub(1) },
    { band: 'g3', question: g3_mulDiv(1) },
    { band: 'g4_5', question: g4_5_multiDigit(1) },
  ];
}
