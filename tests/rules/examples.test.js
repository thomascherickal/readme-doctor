import { describe, it, expect } from 'vitest';
import { score, RULES } from '../../src/rules/score.js';
import { STRONG, MIDDLING, WEAK } from '../../src/rules/samples.js';

const of = (text) => [score(text).points, score(text).grade];
const failed = (text) => score(text).fixes.map((f) => f.id);
const plainResult = STRONG.replace(/Median build time[^\n]*/, 'The team now waits far less than before and nobody clears the cache by hand.');

describe('the worked examples', () => {
  it('24 rules add up to 100 points', () => {
    expect(RULES).toHaveLength(24);
    expect(RULES.reduce((n, r) => n + r.points, 0)).toBe(100);
  });
  it('an empty box has no score', () => {
    expect(score(' \n ')).toBeNull();
  });
  it('the strong sample passes all 24 rules: 100, Pass', () => {
    expect(of(STRONG)).toEqual([100, 'Pass']);
    expect(score(STRONG).passed).toHaveLength(24);
  });
  it('a result with no number is 97, Nearly there', () => {
    expect(of(plainResult)).toEqual([97, 'Nearly there']);
    expect(score(plainResult).fixes[0].note).toContain('Never invent one');
  });
  it('without rules 7 and 9 it is 92, Pass', () => {
    const text = STRONG.replace('[Live demo](https://example.com/demo)\n\n', '').replace('## Stack\n\n', '');
    expect([...of(text), failed(text)]).toEqual([92, 'Pass', [7, 9]]);
  });
  it('without a run section it is 94, Nearly there', () => {
    const text = STRONG.replace(/## Run\n\n```bash[\s\S]*?```\n\n/, '');
    expect([...of(text), failed(text)]).toEqual([94, 'Nearly there', [4]]);
  });
  it('a private key header caps it at 40 with only four characters kept', () => {
    const result = score(`${STRONG}\n-----BEGIN RSA PRIVATE KEY-----\n`);
    expect(result.points).toBe(40);
    expect(result.secret.start).toBe('----');
  });
  it('a title inside a code block is not a heading', () => {
    expect(failed('```md\n# Fake title\n```')).toContain(1);
  });
  it('"Improved in 2025" is not a number; "Cut load time by 38%" is', () => {
    const with_ = (line) => score(`# T\n\n## Results\n\n${line}`).fixes.find((f) => f.id === 6);
    expect(with_('Improved in 2025').earned).toBe(0);
    expect(with_('Cut load time by 38%')).toBeUndefined();
  });
  it('the three samples keep their scores', () => {
    expect([of(WEAK), of(MIDDLING), of(STRONG)]).toEqual([[24, 'Needs work'], [69, 'Needs work'], [100, 'Pass']]);
  });
});
