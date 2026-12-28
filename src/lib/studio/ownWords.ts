/**
 * Checks that a suggested headline says nothing about the product that the seller did not say.
 * Every word must come from the seller's own text or from the short list of neutral words below.
 */

/** Words that join facts or invite the viewer, without describing the product. Keep describing words, numbers and negatives out. */
const NEUTRAL = new Set(
  `a an the and or with for of in on to at by from as is are it its this that these those you your yours we our us me my
  meet see try get find say hello here comes come take look closer discover enjoy love choose pick grab have hold bring share
  make made want need ready waiting start starts today tonight now next time moment day table home hand hands way life
  hungry yet craving treat bite wear carry go goes going up out into over around together both plus then when where why what who how
  let lets there just more than also yes please let’s`
    .split(/\s+/)
    .filter(Boolean)
);
const ENDINGS = ['s', 'es', 'd', 'ed', 'ing'];

const normal = (s: string) => s.normalize('NFKC').toLowerCase().replace(/[’‘]/g, "'");
const words = (s: string) => (normal(s).match(/[\p{L}\p{M}\p{N}]+(?:['.,][\p{L}\p{M}\p{N}]+)*/gu) ?? []).map((w) => w.replace(/'s$/, ''));

/** Same word, allowing only a simple ending: "patty" does not match "patties", but "stack" matches "stacked". */
function same(a: string, b: string): boolean {
  if (a === b) return true;
  const [short, long] = a.length < b.length ? [a, b] : [b, a];
  return short.length >= 3 && long.startsWith(short) && ENDINGS.includes(long.slice(short.length));
}

/**
 * @param facts one entry per product name, brand or feature. Words that touch in the headline must
 * come from the same entry, so "Fresh salad" and "Burger" cannot turn into "fresh burger".
 */
export function usesOnlyOwnWords(headline: string, facts: string[]): boolean {
  const known = facts.map(words);
  let own = 0;
  for (const phrase of normal(headline).split(/[.,;:!?–—|&+\n]+(?=\s|$)|\s-\s/)) {
    let before: string | null = null;
    for (const word of words(phrase)) {
      const from = known.filter((f) => f.some((k) => same(k, word)));
      if (!from.length) {
        if (!NEUTRAL.has(word)) return false;
        before = null;
        continue;
      }
      own++;
      if (NEUTRAL.has(word)) {
        before = null;
        continue;
      }
      const last = before;
      if (last && !from.some((f) => f.some((k) => same(k, last)))) return false;
      before = word;
    }
  }
  return own > 0;
}
