// Seeded RNG (mulberry32): every deck, draft offer and screenshot is reproducible from one seed.
// Streams are derived per system (deck, draft, rival) so a change in one never reshuffles another.
export function createRng(seed) {
  let a = seed >>> 0 || 1;
  const next = () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    next,
    int: (n) => Math.floor(next() * n),
    range: (lo, hi) => lo + Math.floor(next() * (hi - lo + 1)),
    pick: (arr) => arr[Math.floor(next() * arr.length)],
    shuffle(arr) {
      const out = arr.slice();
      for (let i = out.length - 1; i > 0; i--) {
        const j = Math.floor(next() * (i + 1));
        [out[i], out[j]] = [out[j], out[i]];
      }
      return out;
    },
    stream(tag) {
      let h = seed >>> 0;
      for (let i = 0; i < tag.length; i++) h = (Math.imul(h ^ tag.charCodeAt(i), 2654435761)) >>> 0;
      return createRng(h);
    },
  };
}
