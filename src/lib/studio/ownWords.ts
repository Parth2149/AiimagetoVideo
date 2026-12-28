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
  let lets there just more than also yes please let’s meets after got calling cravings mood lunch dinner weekend`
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

export interface Headline {
  hook: string;
  hookAccent: string;
}

/** A headline that starts or ends on one of these reads like half a sentence. */
const NO_START = new Set(['with', 'for', 'and', 'or', 'of', 'on', 'at', 'to', 'from', 'by', 'in', 'as', 'plus', 'also', 'than', 'both']);
const NO_END = new Set(['with', 'for', 'and', 'or', 'of', 'at', 'to', 'from', 'by', 'as', 'plus', 'than', 'a', 'an', 'the', 'your', 'our', 'my', 'its']);

/**
 * Drops half sentences, and moves the break between the two lines when it cuts one of the
 * seller's phrases in two: "A double / patty with cheese" becomes "A double patty / with cheese".
 */
export function readable({ hook, hookAccent }: Headline, facts: string[]): Headline | null {
  const first = hook.split(/\s+/).filter(Boolean);
  const tokens = [...first, ...hookAccent.split(/\s+/).filter(Boolean)];
  const all = words(tokens.join(' '));
  if (!all.length || NO_START.has(all[0]) || NO_END.has(all[all.length - 1])) return null;

  const phrases = facts.flatMap((f) => normal(f).split(/[.,;:!?–—|]+(?=\s|$)|\s-\s/)).map(words);
  const cutsPhrase = (at: number) => {
    const before = words(tokens.slice(0, at).join(' ')).pop();
    const after = words(tokens.slice(at).join(' '))[0];
    if (!before || !after) return true;
    return phrases.some((p) => p.some((w, i) => i > 0 && same(p[i - 1], before) && same(w, after)));
  };
  const breaks = tokens
    .map((_, i) => i)
    // Never leave a lone "A" or "The" on the first line.
    .filter((i) => i > 0 && !(i === 1 && NO_END.has(all[0])) && !cutsPhrase(i))
    .sort((a, b) => Math.abs(a - first.length) - Math.abs(b - first.length));
  if (!breaks.length) return null;
  return { hook: tokens.slice(0, breaks[0]).join(' '), hookAccent: tokens.slice(breaks[0]).join(' ') };
}

/** Openers that suit any product and so say little. Fine now and then, dull when repeated. */
const PLAIN_OPENERS = new Set(['see', 'try', 'meet', 'get', 'enjoy', 'have', 'find', 'grab', 'discover']);

/**
 * Orders headlines so each one says something new: different facts first, then different openings.
 * @param product the product name; headlines about a feature come before ones that only repeat it.
 */
export function mostVaried(headlines: Headline[], product: string, features: string[], max = 6): Headline[] {
  const productWords = words(product);
  const featureWords = features.map((f) => words(f).filter((w) => !NEUTRAL.has(w)));
  const seen = new Set<string>();
  const left = headlines
    .map(({ hook, hookAccent }) => {
      const tokens = words(`${hook} ${hookAccent}`);
      const about = featureWords.flatMap((f, i) => (f.some((k) => tokens.some((t) => same(k, t))) ? [i] : []));
      const named = productWords.some((k) => !NEUTRAL.has(k) && tokens.some((t) => same(k, t)));
      return { hook, hookAccent, about, opener: tokens[0] ?? '', topic: about.length ? about.join() : named ? 'product' : 'other', text: tokens.join(' ') };
    })
    .filter((h) => !seen.has(h.text) && seen.add(h.text));

  const topics = new Map<string, number>();
  const openers = new Map<string, number>();
  const picked: Headline[] = [];
  while (left.length && picked.length < max) {
    const score = (h: (typeof left)[number]) =>
      Math.min(h.about.length, 2) - (PLAIN_OPENERS.has(h.opener) ? 1 : 0) - 2 * (topics.get(h.topic) ?? 0) - 1.5 * (openers.get(h.opener) ?? 0);
    let best = 0;
    left.forEach((h, i) => {
      if (score(h) > score(left[best])) best = i;
    });
    const [h] = left.splice(best, 1);
    // The same thing said a third time adds nothing.
    if ((topics.get(h.topic) ?? 0) >= 2) continue;
    topics.set(h.topic, (topics.get(h.topic) ?? 0) + 1);
    openers.set(h.opener, (openers.get(h.opener) ?? 0) + 1);
    picked.push({ hook: h.hook, hookAccent: h.hookAccent });
  }
  return picked;
}
