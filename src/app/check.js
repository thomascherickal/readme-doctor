import { h, fill, button, field } from '../core/dom.js';
import { loadSample } from '../ui/empty.js';
import { score } from '../rules/score.js';
import { STRONG, MIDDLING, WEAK } from '../rules/samples.js';
import { report } from './report.js';

export function checkScreen(ctx) {
  const hasSample = ctx.store.data.projects.some((p) => p.sample);
  // The example text comes and goes with the sample data.
  if (hasSample && !ctx.draft?.text) ctx.draft = { text: MIDDLING, sample: true };
  if (!hasSample && ctx.draft?.sample) ctx.draft = null;
  ctx.draft ??= { text: '' };
  const out = h('div', { class: 'stack' });
  let timer = null;
  const box = h('textarea', { rows: 14, value: ctx.draft.text, spellcheck: 'false', class: 'readme' });
  const draw = () => {
    const result = score(ctx.draft.text);
    fill(out, result
      ? report(ctx, result, box)
      : h('section', { class: 'card empty' }, h('h2', null, 'Paste a README to see its score'),
        h('p', null, 'You get a score out of 100, the fixes worth the most first, and an example for each.'),
        h('div', { class: 'row' }, button('Try an example', () => set(WEAK), 'primary'))));
  };
  const set = (text) => {
    ctx.draft = { text };
    box.value = text;
    draw();
  };
  box.addEventListener('input', () => {
    ctx.draft = { text: box.value };
    clearTimeout(timer);
    timer = setTimeout(() => {
      draw();
      ctx.announce(`Score ${score(box.value)?.points ?? 'cleared'}.`);
    }, 300);
  });
  ctx.onLeave(() => clearTimeout(timer));
  const file = h('input', {
    type: 'file', accept: '.md,.markdown,text/markdown,text/plain',
    onchange: async () => {
      if (file.files[0]) set(await file.files[0].text());
    },
  });
  draw();
  return [
    h('h1', null, 'Check'),
    h('div', { class: 'pair' },
      h('section', { class: 'card' }, field('Your README, in Markdown', box), field('Or open a .md file', file),
        h('div', { class: 'row' }, button('Weak example', () => set(WEAK)), button('Strong example', () => set(STRONG)))),
      out),
    !ctx.store.data.projects.length && h('p', null, button('Try sample data', () => loadSample(ctx))),
    h('p', { class: 'hint' }, 'It reads text only. It cannot tell whether a link works, whether the code runs or whether a claim is true.'),
  ];
}
