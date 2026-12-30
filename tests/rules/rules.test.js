import { describe, it, expect } from 'vitest';
import { score, fixList } from '../../src/rules/score.js';
import { parse } from '../../src/rules/parse.js';
import { words, plain } from '../../src/rules/inline.js';
import { hasNumber } from '../../src/rules/core-rules.js';
import { findSecret } from '../../src/rules/secrets.js';
import { buildReadme } from '../../src/rules/build.js';
import { addDays } from '../../src/rules/dates.js';
import { STRONG } from '../../src/rules/samples.js';

const bad = (id, text) => score(text).fixes.some((f) => f.id === id);

describe('parsing', () => {
  it('reads headings of every style, and no code', () => {
    const doc = parse('<h1 align="center">Name</h1>\n\nSetext\n---\n\nBig\n===\n<!-- # hidden -->\n~~~\n# no\n```\n~~~\n\n    # indented\n    more\n\n### Three ###');
    expect(doc.headings.map((h) => [h.level, h.text])).toEqual([[1, 'Name'], [2, 'Setext'], [1, 'Big'], [3, 'Three']]);
    expect(doc.codes.map((c) => c.text)).toEqual(['# no\n```\n', '    # indented\n    more\n']);
    expect(parse('- item\n    still item\n---').headings).toHaveLength(1);
    expect(parse('    first line code').codes).toHaveLength(1);
  });
  it('finds images and links in every form, not in inline code', () => {
    const doc = parse('![a](x.png) <img src="y.png" alt="why"> <img> [one](u "t") [two][r] [r][] [no][zz] <a href="h">three</a> <a>four</a> http://bare.test/p `[c](d)`\n[r]: https://ref.test');
    expect(doc.images.map((i) => i.alt)).toEqual(['a', 'why', '']);
    expect(doc.links.map((l) => l.text)).toEqual(['one', 'two', 'r', 'three', 'four', 'http://bare.test/p']);
  });
  it('counts words, not marks', () => {
    expect(words(plain('**Bold** [link](x) ![i](y) <br> - it’s 38%'))).toBe(4);
    expect(words('...')).toBe(0);
  });
});

describe('rules at their edges', () => {
  it('ignores years, versions and list numbers', () => {
    for (const no of ['in 2025', 'v2 now', '1.2.3', 'version 4', 'Python 3.12']) expect(hasNumber(no)).toBe(false);
    expect(hasNumber('1.5 hours saved')).toBe(true);
  });
  it('grades 70 to 84 as Nearly there', () => {
    const text = STRONG.replace(/## Problem[\s\S]*?## Stack\n\n/, '').replace(/## Tests[\s\S]*?## Result/, '## Result');
    const result = score(text);
    expect(result.points).toBeGreaterThanOrEqual(70);
    expect(result.points).toBeLessThan(85);
    expect(result.grade).toBe('Nearly there');
  });
  it('holds the description to 40 words and the problem to 15', () => {
    expect([bad(2, `# T\n\n${'w '.repeat(40)}`), bad(2, `# T\n\n${'w '.repeat(41)}`)]).toEqual([false, true]);
    expect([bad(3, `## Problem\n\n${'w '.repeat(15)}`), bad(3, `## Problem\n\n${'w '.repeat(14)}`)]).toEqual([false, true]);
    expect(bad(8, '![build](https://img.shields.io/x)')).toBe(true);
  });
  it('wants the title first', () => {
    expect(bad(1, 'Hello\n\n# T')).toBe(true);
    expect(bad(1, '```\nx\n```\n# T')).toBe(true);
    expect(bad(1, '# A\n# B')).toBe(true);
    expect(bad(1, '<p align="center">\n![logo](l.png)\n</p>\n[![b](https://img.shields.io/x)](y)\n\n# T')).toBe(false);
  });
  it('catches placeholders, but not links, tasks or footnotes', () => {
    for (const text of ['TBD', 'lorem ipsum', '[Your Name]', '```\ngit clone github.com/your-username/x\n```']) expect(bad(13, text)).toBe(true);
    expect(bad(13, '- [ ] todo app\n- [x] done [^1] [a](b) [c][d] [12] `TODO` ![e](f.png)')).toBe(false);
  });
  it('knows secrets by their shape', () => {
    for (const key of [`AKIA${'A'.repeat(16)}`, `ghp_${'a'.repeat(36)}`, `sk-ant-${'a'.repeat(30)}`, `AIza${'a'.repeat(35)}`]) {
      expect(findSecret(`x\nkey ${key}`)).toEqual({ line: 2, start: key.slice(0, 4) });
    }
    expect(findSecret('sk-short')).toBeNull();
    expect(score(`AKIA${'A'.repeat(16)}`).points).toBeLessThanOrEqual(40);
  });
  it('checks alt text, levels, languages, link words, http and badges', () => {
    expect(bad(15, '![shot.png](s.png)')).toBe(true);
    expect(bad(16, '# a\n### b')).toBe(true);
    expect(bad(17, '```\nx\n```')).toBe(true);
    expect(bad(18, '[Click here.](x)')).toBe(true);
    expect(bad(24, '[x](http://localhost:3000) http://127.0.0.1')).toBe(false);
    expect(bad(23, '![b](https://img.shields.io/x) '.repeat(7))).toBe(true);
  });
  it('accepts a demo heading with a link, a test command and a profile', () => {
    expect(bad(7, '## Demo\n\n[watch](https://x.test)')).toBe(false);
    expect(bad(7, '## Demo\n\nsoon')).toBe(true);
    expect(bad(11, '```bash\ncargo test\n```')).toBe(false);
    expect(bad(19, '[me](https://github.com/someone)')).toBe(false);
    expect(bad(19, '[portfolio](https://x.test)')).toBe(false);
  });
  it('wants a contents list only for long pages and no walls of text', () => {
    const long = 'word '.repeat(601);
    expect([bad(21, long), bad(22, long), bad(20, 'word '.repeat(1501))]).toEqual([true, true, true]);
    expect(bad(21, `${long}\n\n- [a](#a)\n- [b](#b)\n- [c](#c)`)).toBe(false);
  });
  it('lists fixes as check boxes', () => {
    const text = fixList(score('# T\n\nTODO'));
    expect(text).toContain('- [ ] No leftover placeholder text (+4), line 3');
    expect(text).toContain('- [ ] A result (+6)\n');
  });
  it('builds only what was typed', () => {
    expect(buildReadme({})).toBe('');
    expect(buildReadme({ summary: 'S' })).toBe('S\n');
    expect(buildReadme({ title: 'T', run: 'npm start', result: '  ' })).toBe('# T\n\n## Run\n\n```bash\nnpm start\n```\n');
    expect(addDays('2027-01-01', -1)).toBe('2026-12-31');
  });
});
