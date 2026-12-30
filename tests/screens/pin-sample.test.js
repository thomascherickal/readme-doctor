import { describe, it, expect } from 'vitest';
import { $, click, labelled, type, settle, start, go } from './helpers.js';

describe('pinning beside sample projects', () => {
  it('lets you pin three of your own while sample projects are loaded', async () => {
    const ctx = await start();
    await ctx.store.update((d) => { d.projects.push(...ctx.app.sample(ctx.now()).projects); });
    click('Strong example');
    for (const name of ['A', 'B', 'C', 'D']) {
      type(labelled('Project name'), name);
      $('form').dispatchEvent(new Event('submit', { cancelable: true }));
      await settle();
    }
    expect(ctx.store.data.projects.filter((p) => !p.sample).map((p) => p.name)).toEqual(['A', 'B', 'C']);
    expect($('.toasts').textContent).toContain('Three projects are pinned already.');
    go(ctx, 'projects');
    expect($('main').textContent).toContain('Ready to share. All three pass.');
  });
});
