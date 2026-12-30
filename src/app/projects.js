import { h, button } from '../core/dom.js';
import { emptyState } from '../ui/empty.js';
import { RULES } from '../rules/score.js';
import { MAX_PROJECTS } from './pin.js';

export function projectsScreen(ctx) {
  const { projects } = ctx.store.data;
  if (!projects.length) {
    return [h('h1', null, 'My Three'), emptyState(ctx, 'No projects pinned yet',
      'Check a README, give the project a name and save its score.', 'Check a README', () => ctx.go(''))];
  }
  const shared = RULES.filter((r) => projects.filter((p) => p.failed.includes(r.id)).length > 1);
  const own = projects.filter((p) => !p.sample); // sample projects never count towards the three
  const ready = own.length === MAX_PROJECTS && own.every((p) => p.grade === 'Pass');
  const drop = async (project) => {
    await ctx.store.update((d) => { d.projects = d.projects.filter((p) => p.id !== project.id); });
    ctx.toast('Project removed.', async () => {
      await ctx.store.update((d) => d.projects.push(project));
      ctx.rerender();
    });
    ctx.rerender();
  };
  return [
    h('h1', null, 'My Three'),
    ready && h('p', { class: 'note good' }, 'Ready to share. All three pass.'),
    h('ul', { class: 'projects' }, projects.map((p) => h('li', { class: 'card' },
      h('h2', null, p.name),
      h('p', { class: 'count' }, h('strong', null, String(p.score)), `${p.grade}, checked ${p.date}`),
      h('p', { class: 'hint' }, `History: ${p.history.map((x) => x.score).join(', ')}`),
      button('Remove', () => drop(p), 'danger')))),
    shared.length > 0 && h('section', { class: 'card' }, h('h2', null, 'Failing in more than one'),
      h('ul', null, shared.map((r) => h('li', null, r.name)))),
  ];
}
