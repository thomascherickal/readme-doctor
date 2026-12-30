import { section } from './parse.js';
import { when, fail, pass, titled, sectionWith } from './helpers.js';
import { plain, words } from './inline.js';

const decoration = (line) => !plain(line.replace(/\[!\[[^\]]*\]\([^)]*\)\]\([^)]*\)/g, ' '));

function title(doc) {
  const ones = doc.headings.filter((h) => h.level === 1);
  if (ones.length !== 1) return fail(ones[1]?.line ?? 1);
  const before = doc.text.slice(0, ones[0].line - 1);
  const early = before.findIndex((line) => !decoration(line) && !/^\s*<h1/i.test(line));
  const code = doc.codes.find((c) => c.line < ones[0].line);
  return when(early === -1 && !code, early + 1 || code?.line);
}

function description(doc) {
  const [first, second] = doc.headings;
  const count = doc.paragraphs
    .filter((p) => p.line > (first?.line ?? 0) && p.line < (second?.line ?? Infinity) && !/^\s*<h1/i.test(p.text))
    .reduce((n, p) => n + p.words, 0);
  return when(count >= 8 && count <= 40, first?.line ?? 1);
}

/** Years, versions and list numbers are not results. */
export const hasNumber = (text) => /\d/.test(text
  .replace(/\b(19|20)\d\d\b/g, ' ')
  .replace(/\bv\d+(\.\d+)*\b|\b\d+\.\d+\.\d+\b|\bversion \d+(\.\d+)*/gi, ' ')
  .replace(/\b[A-Z][A-Za-z+#.]* \d+(\.\d+)+/g, ' '));

function result(doc) {
  const found = titled(doc, /result|outcome|impact|benchmark|performance/i).map((h) => ({ h, s: section(doc, h) }));
  if (found.some(({ s }) => hasNumber(s.text))) return pass();
  const worded = found.find(({ s }) => words(s.text) >= 10);
  const note = 'Never invent one. If you have no number, plain words are fine.';
  return worded ? [0.5, worded.h.line, note] : fail(found[0]?.h.line ?? null, note);
}

export const CORE = [
  [1, 'One title, first on the page', title, 'A recruiter must know in one glance what this is.', '# Faster Builds'],
  [2, 'A plain description of 8 to 40 words', description, 'It is the one sentence they are sure to read.', 'A command line tool that caches test results so builds finish sooner.'],
  [3, 'The problem is explained', (d) => sectionWith(d, /problem|why|motivation|background/i, (s) => s.words >= 15),
    'The problem shows you can see what is worth fixing.', '## Problem\n\nSay who was stuck, what it cost them and why the usual fix did not work.'],
  [4, 'How to run it, with a code block', (d) => sectionWith(d, /^(?!.*test).*(install|set ?up|getting started|quick ?start|\brun)/i, (s) => s.codes.length > 0),
    'Run steps show the project is real and finished.', '## Run\n\n```bash\nnpm install\nnpm start\n```'],
  [5, 'How to use it, with code or a picture', (d) => sectionWith(d, /usage|example|how to use|demo/i, (s) => s.codes.length > 0 || s.images.length > 0),
    'It lets them see what it does without running it.', '## Usage\n\n```bash\nbuild-cache run tests\n```'],
  [6, 'A result', result, 'A result is what separates a project from an exercise.', '## Result\n\nSay what changed, with the number you measured if you have one.'],
].map(([id, name, check, why, example]) => ({ id, name, check, why, example, points: 6 }));
