import { h, button, field } from '../core/dom.js';
import { copyText } from '../core/files.js';
import { fixList } from '../rules/score.js';
import { pinForm } from './pin.js';

/** Puts the cursor on a line of the box and brings it into view. */
export function goToLine(box, line) {
  const start = box.value.split('\n').slice(0, line - 1).join('\n').length + (line > 1 ? 1 : 0);
  box.focus();
  box.setSelectionRange(start, box.value.indexOf('\n', start) < 0 ? box.value.length : box.value.indexOf('\n', start));
  box.scrollTop = Math.max(0, (line - 3) * 24);
}

export function report(ctx, result, box) {
  const copy = async () => ctx.toast((await copyText(fixList(result))) ? 'Fix list copied.' : 'Copying is blocked in this browser.');
  const tone = { Pass: 'good', 'Nearly there': 'warn', 'Needs work': 'bad' }[result.grade];
  return [
    result.secret && h('p', { class: 'note bad alarm', role: 'alert' },
      `This looks like a secret key (it starts "${result.secret.start}", line ${result.secret.line}). Remove it, and revoke the key, because it stays in the Git history.`),
    h('section', { class: `card hero ${tone}` },
      h('p', { class: 'count' }, h('strong', null, String(result.points)), 'out of 100'),
      h('p', { class: 'grade' }, result.grade)),
    result.fixes.length > 0 && h('section', { class: 'card' }, h('h2', null, 'Fix these, biggest first'),
      h('ol', { class: 'fixes' }, result.fixes.map((f) => h('li', null,
        button(`${f.name} (+${f.points - f.earned})`, () => goToLine(box, f.line ?? 1), 'fix'),
        h('p', null, f.why, f.line ? ` Line ${f.line}.` : ''),
        f.note && h('p', { class: 'hint' }, f.note),
        h('pre', { class: 'pre' }, f.example)))),
      button('Copy as check boxes', copy)),
    h('details', { class: 'card' }, h('summary', null, `Rules passed (${result.passed.length})`),
      h('ul', null, result.passed.map((r) => h('li', null, r.name)))),
    pinForm(ctx, result, field),
  ];
}
