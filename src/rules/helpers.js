import { section } from './parse.js';

/** Every rule returns [points earned out of its own, line to jump to, note]. */
export const pass = () => [1, null];
export const fail = (line = null, note = '') => [0, line, note];
export const when = (ok, line, note) => (ok ? pass() : fail(line, note));
export const titled = (doc, pattern) => doc.headings.filter((h) => pattern.test(h.text));

/** Passes if any section with a matching heading satisfies the test. */
export const sectionWith = (doc, pattern, test) => {
  const found = titled(doc, pattern);
  return when(found.some((h) => test(section(doc, h))), found[0]?.line ?? null);
};
