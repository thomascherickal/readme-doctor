export const FIELDS = [
  ['title', 'Project name'], ['summary', 'One-sentence description'], ['problem', 'Problem'], ['approach', 'Approach'],
  ['stack', 'Stack'], ['result', 'Result'], ['link', 'Link'], ['run', 'Run steps (commands)'], ['test', 'Test steps (commands)'],
];

const COMMANDS = new Set(['run', 'test']);
const HEADINGS = { problem: 'Problem', approach: 'Approach', stack: 'Stack', result: 'Result', link: 'Link', run: 'Run', test: 'Tests' };

/** Only what the person typed. An empty answer becomes nothing at all. */
export function buildReadme(answers) {
  const out = [];
  const value = (key) => (answers[key] ?? '').trim();
  if (value('title')) out.push(`# ${value('title')}`);
  if (value('summary')) out.push(value('summary'));
  for (const [key, heading] of Object.entries(HEADINGS)) {
    const text = value(key);
    if (text) out.push(`## ${heading}`, COMMANDS.has(key) ? `\`\`\`bash\n${text}\n\`\`\`` : text);
  }
  return out.length ? `${out.join('\n\n')}\n` : '';
}
