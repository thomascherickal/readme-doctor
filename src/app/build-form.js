import { h, fill, button, field } from '../core/dom.js';
import { download, copyText } from '../core/files.js';
import { FIELDS, buildReadme } from '../rules/build.js';

export function buildScreen(ctx) {
  ctx.answers ??= {};
  const preview = h('pre', { class: 'pre preview' });
  const draw = () => fill(preview, buildReadme(ctx.answers) || 'Your README appears here as you type.');
  const inputs = FIELDS.map(([key, label]) => {
    const el = h(['title', 'link'].includes(key) ? 'input' : 'textarea', {
      rows: 3, value: ctx.answers[key] ?? '',
      oninput: () => {
        ctx.answers[key] = el.value;
        draw();
      },
    });
    return field(label, el);
  });
  const need = (fn) => () => (buildReadme(ctx.answers) ? fn(buildReadme(ctx.answers)) : ctx.toast('Fill in at least one box first.'));
  draw();
  return [
    h('h1', null, 'Template'),
    h('p', { class: 'lead' }, 'The five headings from the book, plus run and test steps. Empty boxes are left out, and nothing is made up.'),
    h('div', { class: 'pair' },
      h('section', { class: 'card' }, inputs),
      h('section', { class: 'card' }, h('h2', null, 'Preview'), preview,
        h('div', { class: 'row' },
          button('Copy', need(async (text) => ctx.toast((await copyText(text)) ? 'Copied.' : 'Copying is blocked in this browser.')), 'primary'),
          button('Download README.md', need((text) => download('README.md', text, 'text/markdown'))),
          button('Check this', need((text) => {
            ctx.draft = { text };
            ctx.go('');
          }))))),
  ];
}
