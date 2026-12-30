const SHAPES = [
  /-----BEGIN [A-Z ]*PRIVATE KEY-----/,
  /\bAKIA[0-9A-Z]{16}\b/,
  /\b(gh[pousr]_[A-Za-z0-9]{36,}|github_pat_[A-Za-z0-9_]{22,})/,
  /\bsk-[A-Za-z0-9_-]{20,}/,
  /\bAIza[0-9A-Za-z_-]{35}/,
];

/** Reports only the line and the first four characters, never the match itself. */
export function findSecret(source) {
  const lines = source.split(/\r?\n/);
  for (let i = 0; i < lines.length; i += 1) {
    for (const shape of SHAPES) {
      const found = lines[i].match(shape);
      if (found) return { line: i + 1, start: found[0].slice(0, 4) };
    }
  }
  return null;
}
