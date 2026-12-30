import { describe, it, expect, vi, afterEach } from 'vitest';
import { $, $$, byText, click, labelled, type, settle, start, go } from './helpers.js';

afterEach(() => vi.useRealTimers());
const toasts = () => $('.toasts').textContent;

describe('template and projects', () => {
  it('builds, copies, downloads and checks a README', async () => {
    const ctx = await start('build');
    click('Copy');
    expect(toasts()).toContain('Fill in at least one box first.');
    type(labelled('Project name'), 'Tool');
    type(labelled('Stack'), 'Go');
    expect($('.preview').textContent).toBe('# Tool\n\n## Stack\n\nGo\n');
    click('Copy');
    await settle();
    expect(toasts()).toContain('Copying is blocked');
    vi.stubGlobal('navigator', { clipboard: { writeText: async () => {} } });
    click('Copy');
    await settle();
    expect(toasts()).toContain('Copied.');
    vi.unstubAllGlobals();
    vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:x');
    vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});
    const save = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    click('Download README.md');
    expect(save).toHaveBeenCalled();
    click('Check this');
    go(ctx, '');
    expect($('.readme').value).toContain('# Tool');
    go(ctx, 'build');
    expect(labelled('Stack').value).toBe('Go');
  });
  it('shows shared failures and removes with undo', async () => {
    const ctx = await start('projects');
    click('Check a README');
    await ctx.store.update((d) => Object.assign(d, ctx.app.sample(Date.now())));
    go(ctx, 'projects');
    expect($$('.projects li')).toHaveLength(2);
    expect($('main').textContent).not.toContain('Ready to share');
    expect($('main').textContent).not.toContain('Failing in more than one');
    await ctx.store.update((d) => { d.projects[0].failed = [6, 7]; });
    ctx.rerender();
    expect($('main').textContent).toContain('Failing in more than one');
    byText('Remove').click();
    await settle();
    expect(ctx.store.data.projects).toHaveLength(1);
    $('.toasts button').click();
    await settle();
    expect(ctx.store.data.projects).toHaveLength(2);
  });
});
