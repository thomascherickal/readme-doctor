/** Turns Markdown into headings, code, images, links and paragraphs. Code never counts as text. */
import { inline, plain, words } from './inline.js';

const FENCE = /^ {0,3}(`{3,}|~{3,})\s*([^`\s]*)/;

function split(source) {
  const lines = source.replace(/<!--[\s\S]*?-->/g, (c) => c.replace(/[^\n]/g, '')).split(/\r?\n/);
  const codes = [];
  let open = null;
  const text = lines.map((line, i) => {
    const fence = line.match(FENCE);
    if (open) {
      if (fence && fence[1].startsWith(open.mark) && !fence[2]) open = null;
      else open.text += `${line}\n`;
      return '';
    }
    if (fence) {
      open = { mark: fence[1], lang: fence[2], text: '', line: i + 1, fenced: true };
      codes.push(open);
      return '';
    }
    // An indented block after a blank line is code too.
    if (/^( {4}|\t)/.test(line) && (i === 0 || !lines[i - 1].trim() || codes.at(-1)?.end === i)) {
      if (codes.at(-1)?.end === i) Object.assign(codes.at(-1), { end: i + 1, text: `${codes.at(-1).text}${line}\n` });
      else codes.push({ lang: '', text: `${line}\n`, line: i + 1, end: i + 1 });
      return '';
    }
    return line;
  });
  return { text, codes };
}

export function parse(source) {
  const { text, codes } = split(source);
  const headings = [];
  const paragraphs = [];
  let current = null;
  const heading = (level, title, line) => headings.push({ level, text: plain(title), line });
  text.forEach((line, i) => {
    const atx = line.match(/^ {0,3}(#{1,6})\s+(.*?)\s*#*$/) ?? line.match(/^\s*<h([1-6])[^>]*>(.*?)<\/h\1>/i);
    const setext = line.match(/^ {0,3}(=+|-+)\s*$/);
    if (atx) heading(atx[1].startsWith('#') ? atx[1].length : Number(atx[1]), atx[2], i + 1);
    if (setext && current) {
      paragraphs.pop();
      heading(setext[1][0] === '=' ? 1 : 2, current.text, current.line);
    }
    if (atx || setext || !line.trim()) {
      current = null;
      return;
    }
    const item = /^\s*([-*+]|\d+\.|\|)/.test(line);
    if (current && !item) current.text += ` ${line.trim()}`;
    else paragraphs.push((current = { text: line.trim(), line: i + 1 }));
  });
  for (const p of paragraphs) p.words = words(plain(p.text));
  return { source, text, codes, headings, paragraphs, ...inline(text) };
}

/** Everything under a heading, up to the next one at the same level or higher. */
export function section(doc, heading) {
  const next = doc.headings.find((h) => h.line > heading.line && h.level <= heading.level);
  const inside = (x) => x.line > heading.line && x.line < (next?.line ?? Infinity);
  const under = doc.paragraphs.filter(inside);
  return {
    words: under.reduce((n, p) => n + p.words, 0),
    text: under.map((p) => plain(p.text)).join('\n'),
    codes: doc.codes.filter(inside),
    images: doc.images.filter(inside),
    links: doc.links.filter(inside),
  };
}
