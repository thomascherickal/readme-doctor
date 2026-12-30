/** Images, links and plain words within lines that are not code. */
const BADGE = /shields\.io|badgen\.net|\/badge[./?]|badge\.svg/i;
const attr = (tag, name) => tag.match(new RegExp(`\\b${name}\\s*=\\s*["']([^"']*)["']`, 'i'))?.[1];

export const plain = (text) => text
  .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
  .replace(/\[([^\]]*)\](\([^)]*\)|\[[^\]]*\])/g, '$1')
  .replace(/<[^>]+>/g, ' ')
  .replace(/^\s*([-*+>]|\d+\.)\s+/gm, '')
  .replace(/[*_`~|#]/g, ' ')
  .replace(/\s+/g, ' ')
  .trim();

export const words = (text) => (text.match(/[\p{L}\p{N}][\p{L}\p{N}'’.,%-]*/gu) ?? []).length;

export function inline(lines) {
  const images = [];
  const links = [];
  const refs = new Map();
  for (const line of lines) {
    const def = line.match(/^ {0,3}\[([^\]^]+)\]:\s*(\S+)/);
    if (def) refs.set(def[1].toLowerCase(), def[2]);
  }
  lines.forEach((raw, i) => {
    if (/^ {0,3}\[[^\]]+\]:/.test(raw)) return;
    // Inline code is not a link.
    let line = raw.replace(/`[^`]*`/g, (c) => ' '.repeat(c.length));
    const image = (alt, url) => images.push({ alt: alt.trim(), url, line: i + 1, badge: BADGE.test(url) });
    line = line.replace(/!\[([^\]]*)\]\(\s*([^)\s]*)[^)]*\)/g, (all, alt, url) => (image(alt, url), 'IMG'));
    line = line.replace(/<img\b[^>]*>/gi, (tag) => (image(attr(tag, 'alt') ?? '', attr(tag, 'src') ?? ''), 'IMG'));
    const link = (text, url) => links.push({ text: text.replace(/<[^>]+>/g, '').trim(), url, line: i + 1 });
    line = line.replace(/\[((?:[^\][]|\[[^\]]*\])*)\]\(\s*([^)\s]*)[^)]*\)/g, (all, text, url) => (link(text, url), ' '));
    line = line.replace(/\[([^\]]+)\]\[([^\]]*)\]/g, (all, text, ref) => {
      const url = refs.get((ref || text).toLowerCase());
      return url ? (link(text, url), ' ') : all;
    });
    line = line.replace(/<a\b[^>]*>(.*?)<\/a>/gi, (tag, text) => (link(text, attr(tag, 'href') ?? ''), ' '));
    for (const [url] of line.matchAll(/https?:\/\/[^\s<>)"']+/g)) link(url, url);
  });
  return { images, links };
}
