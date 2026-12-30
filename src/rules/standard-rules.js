import { when, fail, titled, sectionWith } from './helpers.js';
import { findSecret } from './secrets.js';

const TEST_COMMAND = /\b(npm (run )?test|yarn test|pnpm test|pytest|go test|cargo test|make test|mvn test|gradle test|dotnet test|rspec|vitest|jest|phpunit|python -m (unittest|pytest))\b/;
const DEMO = /\b(demo|live|try it|video)\b/i;
const WEAK = new Set(['here', 'click here', 'link', 'this']);
const PERSONAL = /^mailto:|linkedin\.com\/in\/|(github|twitter|x)\.com\/[^/#?]+\/?$/i;

function placeholders(doc) {
  const hit = doc.source.split(/\r?\n/).findIndex((l) => /your-username/i.test(l));
  if (hit >= 0) return fail(hit + 1);
  const at = doc.text.findIndex((line) => {
    const bare = line.replace(/`[^`]*`/g, '');
    return /\b(TODO|TBD|FIXME)\b/.test(bare) || /lorem ipsum|project name here/i.test(bare)
      // Square brackets that are not a link, a task box or a footnote.
      || /(?<![\]!])\[(?![ xX]\]|\^)[^\]]*[A-Za-z][^\]]*\](?![([:])/.test(bare);
  });
  return when(at === -1, at + 1);
}

const first = (list, bad) => {
  const found = list.find(bad);
  return when(!found, found?.line);
};

export const STANDARD = [
  [7, 'A link to a live demo or video', (d) => when(d.links.some((l) => DEMO.test(l.text))
    || titled(d, DEMO).length > 0 && sectionWith(d, DEMO, (s) => s.links.length > 0)[0] === 1),
    'Trying it beats reading about it.', '[Live demo](https://example.com/demo)'],
  [8, 'At least one image that is not a badge', (d) => when(d.images.some((i) => !i.badge)),
    'A picture is understood before any sentence.', '![The results screen showing a score of 92](docs/screenshot.png)'],
  [9, 'The stack is named', (d) => when(titled(d, /stack|built with|\btech\b|technolog/i).length > 0),
    'Recruiters search for the tools in the job posting.', '## Stack\n\nPython, FastAPI and PostgreSQL.'],
  [10, 'The approach or a trade-off', (d) => when(titled(d, /approach|design|architecture|how it works|decision|trade-?off/i).length > 0),
    'Your choices are what an interviewer asks about.', '## Approach\n\nSay what you chose, what you rejected and why.'],
  [11, 'How to run the tests', (d) => when(titled(d, /\btest(s|ing)?\b/i).length > 0 || d.codes.some((c) => TEST_COMMAND.test(c.text))),
    'Tests show you expect the code to keep working.', '## Tests\n\n```bash\nnpm test\n```'],
  [12, 'A licence is named', (d) => when(/\b(MIT|Apache|[AL]?GPL|BSD|MPL|Unlicense|CC0|CC BY|Creative Commons|ISC)\b/.test(d.text.join('\n'))),
    'Without one, nobody may reuse your work.', '## Licence\n\nMIT'],
  [13, 'No leftover placeholder text', placeholders, 'Placeholders say the page was never read over.', 'Replace it with the real words, or remove the line.'],
  [14, 'No secrets', (d) => when(!findSecret(d.source), findSecret(d.source)?.line), 'A leaked key is the fastest way to lose trust.', 'API_KEY=read-from-your-environment'],
  [15, 'Every image has useful alt text', (d) => first(d.images, (i) => !i.alt || /\.(png|jpe?g|gif|svg|webp)$/i.test(i.alt)),
    'Screen readers and broken images show only this.', '![Dashboard with three charts](chart.png)'],
  [16, 'Heading levels never skip', (d) => first(d.headings, (h) => h.level > (d.headings[d.headings.indexOf(h) - 1]?.level ?? h.level) + 1),
    'Skipped levels make the outline hard to scan.', '## Section\n\n### Part of that section'],
  [17, 'Every code block names its language', (d) => first(d.codes, (c) => c.fenced && !c.lang), 'Highlighted code is quicker to read.', '```python\nprint("hi")\n```'],
  [18, 'Link text makes sense alone', (d) => first(d.links, (l) => WEAK.has(l.text.toLowerCase().replace(/[.!]$/, ''))),
    'People scan the links, not the sentences around them.', '[Read the design notes](docs/design.md)'],
  [19, 'The author is reachable', (d) => when(titled(d, /author|contact|about/i).length > 0
    || d.links.some((l) => PERSONAL.test(l.url) || /website|portfolio|my (site|blog)/i.test(l.text))),
    'An interested recruiter needs somewhere to write.', '## Author\n\nYour name, [my website](https://example.com)'],
  [20, 'Between 150 and 1,500 words', (d, total) => when(total >= 150 && total <= 1500), 'Too short says little; too long is not read.', 'Aim for about 300 words plus code.'],
].map(([id, name, check, why, example]) => ({ id, name, check, why, example, points: 4 }));
