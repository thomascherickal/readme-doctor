import { addDays } from '../rules/dates.js';
import { RULES } from '../rules/score.js';
import { PROJECTS } from './sample-projects.js';

// Mirrors score(): six core rules must all pass for a Pass.
const gradeOf = (score, failed) => (score >= 85 && failed.every((id) => id > 6) ? 'Pass' : score >= 70 ? 'Nearly there' : 'Needs work');

export function sample(now) {
  const today = new Date(now).toISOString().slice(0, 10);
  const project = (id, name, score, grade, failed, history, date = today) => ({ id, name, score, grade, date, failed, history, updatedAt: now, sample: true });
  const at = (back, score) => ({ date: addDays(today, -back), score });
  const more = PROJECTS.map(([name, failed, earlier, back], i) => {
    const score = 100 - failed.reduce((n, id) => n + RULES.find((r) => r.id === id).points, 0);
    const history = [...earlier.map((s, k) => at(back + 7 * (earlier.length - k), s)), at(back, score)];
    return project(`sample-${i + 3}`, name, score, gradeOf(score, failed), failed, history, addDays(today, -back));
  });
  return {
    projects: [
      project('sample-1', 'Build Cache', 100, 'Pass', [], [at(7, 69), at(0, 100)]),
      project('sample-2', 'Receipt Sorter', 69, 'Needs work', [6, 7, 8, 9, 10, 11, 19, 20], [at(0, 69)]),
      ...more,
    ],
  };
}
