import { describe, it, expect, afterEach, vi } from 'vitest';
import { start, $, $$, settle } from './helpers.js';

afterEach(() => vi.useRealTimers());

describe('the Sample Data tab', () => {
  it('shows every project by its grade, with what is left to fix, then adds them all', async () => {
    const ctx = await start('sample-data');
    expect($$('main h2').map((h) => h.textContent)).toEqual(['Pinned projects (20)']);
    expect($$('main h3').map((h) => h.textContent.replace(/ \(\d+\)$/, ''))).toEqual(['Nearly there', 'Needs work', 'Pass']);
    expect($$('.sample-card')).toHaveLength(20);
    const card = (name) => $$('.sample-card').find((c) => c.querySelector('h4').textContent === name);
    const receipt = card('Receipt Sorter');
    expect(receipt.closest('.sample-group').querySelector('h3').textContent).toMatch(/^Needs work/);
    expect(receipt.textContent).toContain('69 out of 100, checked 2027-01-15');
    expect(receipt.textContent).toContain('History: 69');
    expect(receipt.textContent).toContain('Fix these, biggest first: ');
    expect(card('Build Cache').textContent).toContain('History: 69, 100');
    expect(card('Build Cache').textContent).toContain('Nothing left to fix.');
    $('#sample-add-all').click();
    await settle();
    expect(ctx.store.data.projects).toHaveLength(20);
  });
});
