// Maps each internal "concept" (a specific skill our question generators produce)
// to the real, live Khan Academy unit that teaches it. Used for remediation: when a
// player keeps missing a concept, we link them to the actual KA lesson instead of
// just repeating more auto-generated questions.
//
// URLs verified live as of June 2026. KA occasionally reshuffles unit slugs --
// if a link 404s, the course-level URL (one level up) is a safe fallback.

export type ConceptId =
  | 'add_sub_20'
  | 'word_problems_add_sub'
  | 'skip_counting'
  | 'mul_div_basic'
  | 'arrays_word_problems'
  | 'multiples_sequences'
  | 'decimals_add_sub'
  | 'multi_digit_add_sub'
  | 'fractions_like_denom'
  | 'money_word_problems'
  | 'percentages'
  | 'discounts'
  | 'negative_numbers'
  | 'order_of_operations'
  | 'ratios'
  | 'linear_equations_add'
  | 'linear_equations_mul'
  | 'exponents'
  | 'rate_distance'
  | 'square_roots';

export interface KhanConcept {
  id: ConceptId;
  label: string;
  /** Short, kid-friendly description of what they should brush up on. */
  blurb: string;
  /** Direct link to the most specific matching KA unit/practice set. */
  url: string;
  /** The broader KA course, used as a safe fallback link. */
  courseUrl: string;
}

export const KHAN_CONCEPTS: Record<ConceptId, KhanConcept> = {
  add_sub_20: {
    id: 'add_sub_20',
    label: 'Addition & subtraction within 20',
    blurb: 'Brush up on adding and subtracting numbers up to 20.',
    url: 'https://www.khanacademy.org/math/cc-1st-grade-math/cc-1st-add-subtract',
    courseUrl: 'https://www.khanacademy.org/math/early-math/cc-early-math-add-sub-20',
  },
  word_problems_add_sub: {
    id: 'word_problems_add_sub',
    label: 'Addition & subtraction word problems',
    blurb: 'Practice turning story problems into addition or subtraction.',
    url: 'https://www.khanacademy.org/math/cc-1st-grade-math/cc-1st-add-subtract/cc-1st-word-problems-within-20',
    courseUrl: 'https://www.khanacademy.org/math/cc-1st-grade-math',
  },
  skip_counting: {
    id: 'skip_counting',
    label: 'Skip counting',
    blurb: 'Practice counting by 2s, 5s, and 10s.',
    url: 'https://www.khanacademy.org/math/cc-2nd-grade-math/cc-2nd-place-value/cc-2nd-skip-counting',
    courseUrl: 'https://www.khanacademy.org/math/cc-2nd-grade-math',
  },
  mul_div_basic: {
    id: 'mul_div_basic',
    label: 'Multiplication & division facts',
    blurb: 'Review basic multiplication and division facts.',
    url: 'https://www.khanacademy.org/math/cc-third-grade-math/3rd-basic-multiplication',
    courseUrl: 'https://www.khanacademy.org/math/cc-third-grade-math/intro-to-multiplication',
  },
  arrays_word_problems: {
    id: 'arrays_word_problems',
    label: 'Multiplication with arrays',
    blurb: 'Practice using arrays (rows & columns) to multiply.',
    url: 'https://www.khanacademy.org/math/cc-third-grade-math/intro-to-multiplication/multiplication-with-arrays',
    courseUrl: 'https://www.khanacademy.org/math/cc-third-grade-math/intro-to-multiplication',
  },
  multiples_sequences: {
    id: 'multiples_sequences',
    label: 'Patterns & multiples',
    blurb: 'Practice spotting number patterns and multiples.',
    url: 'https://www.khanacademy.org/math/cc-third-grade-math/arithmetic-patterns-and-problem-solving',
    courseUrl: 'https://www.khanacademy.org/math/cc-third-grade-math',
  },
  decimals_add_sub: {
    id: 'decimals_add_sub',
    label: 'Adding & subtracting decimals',
    blurb: 'Review lining up decimal points to add and subtract.',
    url: 'https://www.khanacademy.org/math/cc-fifth-grade-math/imp-addition-and-subtraction-3',
    courseUrl: 'https://www.khanacademy.org/math/cc-fifth-grade-math',
  },
  multi_digit_add_sub: {
    id: 'multi_digit_add_sub',
    label: 'Multi-digit addition & subtraction',
    blurb: 'Practice regrouping with bigger numbers.',
    url: 'https://www.khanacademy.org/math/cc-fourth-grade-math/imp-addition-and-subtraction',
    courseUrl: 'https://www.khanacademy.org/math/cc-fourth-grade-math',
  },
  fractions_like_denom: {
    id: 'fractions_like_denom',
    label: 'Adding fractions (same denominator)',
    blurb: 'Practice adding fractions that already share a denominator.',
    url: 'https://www.khanacademy.org/math/cc-fifth-grade-math/imp-fractions-3',
    courseUrl: 'https://www.khanacademy.org/math/cc-fifth-grade-math',
  },
  money_word_problems: {
    id: 'money_word_problems',
    label: 'Money & making change',
    blurb: 'Practice working with money and making change.',
    url: 'https://www.khanacademy.org/math/cc-second-grade-math/cc-2nd-money-and-time',
    courseUrl: 'https://www.khanacademy.org/math/cc-second-grade-math',
  },
  percentages: {
    id: 'percentages',
    label: 'Percentages',
    blurb: 'Review how to find a percent of a number.',
    url: 'https://www.khanacademy.org/math/cc-sixth-grade-math/x0267d782:cc-6th-rates-and-percentages',
    courseUrl: 'https://www.khanacademy.org/math/cc-sixth-grade-math',
  },
  discounts: {
    id: 'discounts',
    label: 'Discounts & percent word problems',
    blurb: 'Practice sale-price and discount word problems.',
    url: 'https://www.khanacademy.org/math/cc-sixth-grade-math/x0267d782:cc-6th-rates-and-percentages/cc-6th-percent-word-problems',
    courseUrl: 'https://www.khanacademy.org/math/cc-sixth-grade-math',
  },
  negative_numbers: {
    id: 'negative_numbers',
    label: 'Negative numbers',
    blurb: 'Review adding positive and negative numbers.',
    url: 'https://www.khanacademy.org/math/cc-seventh-grade-math/cc-7th-negative-numbers-add-and-subtract',
    courseUrl: 'https://www.khanacademy.org/math/cc-seventh-grade-math',
  },
  order_of_operations: {
    id: 'order_of_operations',
    label: 'Order of operations',
    blurb: 'Review the order to solve multi-step expressions in.',
    url: 'https://www.khanacademy.org/math/cc-sixth-grade-math/cc-6th-arithmetic-operations',
    courseUrl: 'https://www.khanacademy.org/math/cc-sixth-grade-math',
  },
  ratios: {
    id: 'ratios',
    label: 'Ratios',
    blurb: 'Practice ratios and equivalent ratios.',
    url: 'https://www.khanacademy.org/math/cc-sixth-grade-math/cc-6th-ratios-prop-topic',
    courseUrl: 'https://www.khanacademy.org/math/cc-sixth-grade-math',
  },
  linear_equations_add: {
    id: 'linear_equations_add',
    label: 'One-step equations (addition)',
    blurb: 'Practice solving for x in addition/subtraction equations.',
    url: 'https://www.khanacademy.org/math/cc-eighth-grade-math/cc-8th-solving-equations',
    courseUrl: 'https://www.khanacademy.org/math/cc-eighth-grade-math',
  },
  linear_equations_mul: {
    id: 'linear_equations_mul',
    label: 'One-step equations (multiplication)',
    blurb: 'Practice solving for x in multiplication/division equations.',
    url: 'https://www.khanacademy.org/math/cc-eighth-grade-math/cc-8th-solving-equations',
    courseUrl: 'https://www.khanacademy.org/math/cc-eighth-grade-math',
  },
  exponents: {
    id: 'exponents',
    label: 'Exponents',
    blurb: 'Review what exponents mean and how to compute them.',
    url: 'https://www.khanacademy.org/math/cc-eighth-grade-math/cc-8th-numbers-operations',
    courseUrl: 'https://www.khanacademy.org/math/cc-eighth-grade-math',
  },
  rate_distance: {
    id: 'rate_distance',
    label: 'Rate, time & distance',
    blurb: 'Practice rate word problems (speed × time = distance).',
    url: 'https://www.khanacademy.org/math/cc-eighth-grade-math/cc-8th-linear-equations-functions',
    courseUrl: 'https://www.khanacademy.org/math/cc-eighth-grade-math',
  },
  square_roots: {
    id: 'square_roots',
    label: 'Square roots',
    blurb: 'Review how to find square roots of perfect squares.',
    url: 'https://www.khanacademy.org/math/cc-eighth-grade-math/cc-8th-numbers-operations/cc-8th-roots',
    courseUrl: 'https://www.khanacademy.org/math/cc-eighth-grade-math',
  },
};
