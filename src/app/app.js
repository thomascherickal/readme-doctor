import { sample } from './sample.js';
import { checkScreen } from './check.js';
import { buildScreen } from './build-form.js';
import { projectsScreen } from './projects.js';
import { RULES } from '../rules/score.js';

const fixes = (p) => (p.failed.length ? `Fix these, biggest first: ${RULES.filter((r) => p.failed.includes(r.id)).map((r) => r.name).join('; ')}.` : 'Nothing left to fix.');
/** The Sample Data tab: projects by grade, shown as My Three shows them, with the rules still failing. */
const sampleView = {
  sections: [
    { collection: 'projects', title: 'Pinned projects', groupBy: (r) => r.grade,
      item: (r) => ({ title: r.name, lines: [`${r.score} out of 100, checked ${r.date}`, `History: ${r.history.map((x) => x.score).join(', ')}`, fixes(r)] }) },
  ],
};

const common = { id: 'str', updatedAt: 'num', sample: { opt: 'bool' } };

export const app = {
  slug: 'readme-doctor',
  name: 'README Doctor',
  about: 'Score a portfolio README against 24 rules and see exactly what to fix. It goes with Chapter 5 of RECRUITED. It reads text only: it cannot tell whether a link works, whether the code runs or whether a claim is true.',
  defaults: {},
  settingsSpec: {},
  collections: {
    projects: {
      ...common, name: 'str', score: 'num', grade: 'str', date: 'str',
      failed: { list: 'num' }, history: { list: { date: 'str', score: 'num' } },
    },
  },
  labels: { projects: 'pinned projects' },
  sample,
  sampleView,
  explain: {
    what: "README Doctor scores a portfolio README against 24 rules and shows exactly what to fix first, so a recruiter who does not read code still understands the project. It reads text only: it cannot tell whether a link works, whether the code runs or whether a claim is true.",
    steps: [
      "Open Check and paste your README, or open a .md file.",
      "Read the score and the first three fixes. Tap a fix to jump to the line.",
      "Edit the text and watch the score move.",
      "Give the project a name and save its score to My Three.",
      "Use Template to start a new README from a clear outline, and copy the fix list as GitHub check boxes.",
    ],
    preview: "projects",
  },
  ai: {
    queries: [
      "What are the three most important fixes for my README right now?",
      "Write a one-paragraph summary a recruiter can read in ten seconds.",
      "Suggest a clear Install and Usage section for my project.",
      "How should I show results or numbers in a portfolio README?",
      "Rewrite my project title and tagline so the value is obvious.",
      "What screenshots or demos would make this README stronger?",
      "Explain why a README matters to recruiters who don't read code.",
      "Write a short Tech stack section without a wall of logos.",
      "How do I describe my own part in a team project honestly?",
      "What should I put in a Lessons learned section?",
    ],
  },
  routes: [
    { path: '', label: 'Check', render: checkScreen },
    { path: 'build', label: 'Template', render: buildScreen },
    { path: 'projects', label: 'My Three', render: projectsScreen },
  ],
};
