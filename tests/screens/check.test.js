import { describe, it, expect, vi, afterEach } from 'vitest';
import { $, $$, byText, click, labelled, type, settle, start, go } from './helpers.js';
import { STRONG } from '../../src/rules/samples.js';

afterEach(() => vi.useRealTimers());
const box = () => $('.readme');
const points = () => $('.count strong')?.textContent;
const toasts = () => $('.toasts').textContent;

describe('checking', () => {
  it('scores after a pause, from examples and from a file', async () => {
    await start();
    expect($('main').textContent).toContain('Paste a README to see its score');
    click('Try an example');
    expect(points()).toBe('24');
    click('Strong example');
    expect(points()).toBe('100');
    click('Weak example');
    type(box(), '# T');
    expect(points()).toBe('24');
    await settle();
    expect(points()).not.toBe('24');
    type(box(), '');
    await settle();
    expect(points()).toBeUndefined();
    const file = $('input[type=file]');
    file.dispatchEvent(new Event('change'));
    Object.defineProperty(file, 'files', { value: [{ text: async () => STRONG }] });
    file.dispatchEvent(new Event('change'));
    await settle();
    expect(points()).toBe('100');
  });
  it('jumps to the line, copies fixes and warns about secrets', async () => {
    await start();
    type(box(), `# T\n\nTODO\n-----BEGIN PRIVATE KEY-----`);
    await settle();
    expect($('.alarm').textContent).toContain('it starts "----", line 4');
    [...$$('.btn.fix')].find((b) => b.textContent.startsWith('No leftover')).click();
    expect(box().value.slice(box().selectionStart, box().selectionEnd)).toBe('TODO');
    [...$$('.btn.fix')].find((b) => b.textContent.startsWith('No secrets')).click();
    expect(box().value.slice(box().selectionStart)).toContain('BEGIN');
    [...$$('.btn.fix')].find((b) => b.textContent.startsWith('A result')).click();
    expect(box().selectionStart).toBe(0);
    click('Copy as check boxes');
    await settle();
    expect(toasts()).toContain('Copying is blocked');
    vi.stubGlobal('navigator', { clipboard: { writeText: async () => {} } });
    click('Copy as check boxes');
    await settle();
    expect(toasts()).toContain('Fix list copied.');
    vi.unstubAllGlobals();
  });
  it('pins up to three projects without storing the text', async () => {
    const ctx = await start();
    const pin = async (name) => {
      type(labelled('Project name'), name);
      $('form').dispatchEvent(new Event('submit', { cancelable: true }));
      await settle();
    };
    click('Strong example');
    await pin(' ');
    expect(toasts()).toContain('Give the project a name.');
    for (const name of ['A', 'B', 'C', 'D']) await pin(name);
    expect(toasts()).toContain('Three projects are pinned already.');
    click('Weak example');
    await pin('A');
    click('Strong example');
    await pin('A');
    expect(ctx.store.data.projects.map((p) => p.name)).toEqual(['B', 'C', 'A']);
    expect(ctx.store.data.projects[2].history).toHaveLength(3);
    expect(JSON.stringify(ctx.store.data)).not.toContain('Build Cache');
    go(ctx, 'projects');
    expect($('main').textContent).toContain('Ready to share. All three pass.');
  });
  it('fills from sample data and empties with it', async () => {
    const ctx = await start();
    byText('Try sample data').click();
    await settle();
    expect(points()).toBe('69');
    click('Remove sample data');
    await settle();
    go(ctx, '');
    expect(box().value).toBe('');
  });
});
