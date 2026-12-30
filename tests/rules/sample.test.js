import { describe, it, expect } from 'vitest';
import { app } from '../../src/app/app.js';
import { clean } from '../../src/core/validate.js';
import { RULES } from '../../src/rules/score.js';

const { projects } = app.sample(new Date(2027, 0, 15, 10).getTime());

describe('the sample data', () => {
  it('has ten times the original two projects, valid and marked', () => {
    expect(projects).toHaveLength(20);
    expect(new Set(projects.map((p) => p.id)).size).toBe(20);
    expect(new Set(projects.map((p) => p.name)).size).toBe(20);
    for (const p of projects) {
      expect(clean(p, app.collections.projects)).toEqual(p);
      expect(p).toMatchObject({ sample: true, id: expect.stringMatching(/^sample-/) });
      expect(p.history.at(-1)).toEqual({ date: p.date, score: p.score });
    }
  });
  it('spreads over every grade and many failing rules', () => {
    expect(new Set(projects.map((p) => p.grade))).toEqual(new Set(['Pass', 'Nearly there', 'Needs work']));
    const failed = new Set(projects.flatMap((p) => p.failed));
    expect(failed.size).toBeGreaterThanOrEqual(6);
    for (const id of failed) expect(RULES.some((r) => r.id === id)).toBe(true);
    expect(new Set(projects.map((p) => p.date)).size).toBeGreaterThanOrEqual(6);
  });
});
