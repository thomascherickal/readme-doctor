import { when } from './helpers.js';

export const POLISH = [
  [21, 'A table of contents for long pages', (d, total) => when(total <= 600 || d.links.filter((l) => l.url.startsWith('#')).length >= 3),
    'It lets a reader jump to what they came for.', '- [Problem](#problem)\n- [Run](#run)\n- [Result](#result)'],
  [22, 'No paragraph over 120 words', (d) => {
    const long = d.paragraphs.find((p) => p.words > 120);
    return when(!long, long?.line);
  }, 'A wall of text gets skipped.', 'Split it, or turn it into a short list.'],
  [23, 'No more than six badges', (d) => {
    const badges = d.images.filter((i) => i.badge);
    return when(badges.length <= 6, badges[6]?.line);
  }, 'Badges push your own words down the page.', 'Keep build, coverage and licence.'],
  [24, 'No insecure http links', (d) => {
    const bad = [...d.links, ...d.images].find((l) => /^http:\/\/(?!localhost|127\.0\.0\.1)/i.test(l.url));
    return when(!bad, bad?.line);
  }, 'Browsers warn people away from them.', 'https://example.com'],
].map(([id, name, check, why, example]) => ({ id, name, check, why, example, points: 2 }));
