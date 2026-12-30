import { sample } from './sample.js';
import { checkScreen } from './check.js';
import { buildScreen } from './build-form.js';
import { projectsScreen } from './projects.js';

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
  routes: [
    { path: '', label: 'Check', render: checkScreen },
    { path: 'build', label: 'Template', render: buildScreen },
    { path: 'projects', label: 'My Three', render: projectsScreen },
  ],
};
