import { h } from '../core/dom.js';
import { newId, dateStamp } from '../core/files.js';

export const MAX_PROJECTS = 3;

/** Saves the score, never the README text, so a pasted secret is not stored. */
export function pinForm(ctx, result, field) {
  const name = h('input', { maxlength: 60, value: ctx.draft.name ?? '' });
  const save = async (event) => {
    event.preventDefault();
    const title = name.value.trim();
    if (!title) return ctx.toast('Give the project a name.');
    const found = ctx.store.data.projects.find((p) => p.name === title);
    if (!found && ctx.store.data.projects.filter((p) => !p.sample).length >= MAX_PROJECTS) return ctx.toast('Three projects are pinned already. Remove one first.');
    ctx.draft.name = title;
    const date = dateStamp(ctx.now());
    await ctx.store.update((d) => {
      const record = {
        id: found?.id ?? newId(), name: title, score: result.points, grade: result.grade, date,
        failed: result.fixes.map((f) => f.id), updatedAt: ctx.now(),
        history: [...(found?.history ?? []), { date, score: result.points }].slice(-20),
      };
      d.projects = [...d.projects.filter((p) => p.id !== record.id), record];
    });
    return ctx.toast('Saved to My Three.');
  };
  return h('form', { class: 'card', onsubmit: save }, h('h2', null, 'Pin this project'),
    field('Project name', name), h('button', { type: 'submit', class: 'btn primary' }, 'Save score'));
}
