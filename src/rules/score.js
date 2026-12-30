import { parse } from './parse.js';
import { CORE } from './core-rules.js';
import { STANDARD } from './standard-rules.js';
import { POLISH } from './polish-rules.js';
import { findSecret } from './secrets.js';
import { words, plain } from './inline.js';

export const RULES = [...CORE, ...STANDARD, ...POLISH];
export const SECRET_CAP = 40;

/** Returns null for an empty box: there is nothing to score yet. */
export function score(source) {
  if (!source.trim()) return null;
  const doc = parse(source);
  const total = words(plain(doc.text.join('\n')));
  const results = RULES.map(({ check, ...rule }) => {
    const [share, line, note] = check(doc, total);
    return { ...rule, earned: share * rule.points, line, note };
  });
  const secret = findSecret(source);
  const sum = results.reduce((n, r) => n + r.earned, 0);
  const points = secret ? Math.min(sum, SECRET_CAP) : sum;
  const coreFull = results.slice(0, CORE.length).every((r) => r.earned === r.points);
  const grade = points >= 85 && coreFull ? 'Pass' : points >= 70 ? 'Nearly there' : 'Needs work';
  const fixes = results.filter((r) => r.earned < r.points).sort((a, b) => (b.points - b.earned) - (a.points - a.earned) || a.id - b.id);
  return { points, grade, secret, fixes, passed: results.filter((r) => r.earned === r.points) };
}

export const fixList = (result) =>
  result.fixes.map((f) => `- [ ] ${f.name} (+${f.points - f.earned})${f.line ? `, line ${f.line}` : ''}`).join('\n');
