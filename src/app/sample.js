import { addDays } from '../rules/dates.js';

export function sample(now) {
  const today = new Date(now).toISOString().slice(0, 10);
  const project = (id, name, score, grade, failed, history) => ({ id, name, score, grade, date: today, failed, history, updatedAt: now, sample: true });
  const at = (back, score) => ({ date: addDays(today, -back), score });
  return {
    projects: [
      project('sample-1', 'Build Cache', 100, 'Pass', [], [at(7, 69), at(0, 100)]),
      project('sample-2', 'Receipt Sorter', 69, 'Needs work', [6, 7, 8, 9, 10, 11, 19, 20], [at(0, 69)]),
    ],
  };
}
