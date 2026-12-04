// Content registry. The site loads a small index of every topic at start-up (content/index.js,
// built by tools/build-index.mjs) and fetches a topic’s full lessons, quizzes, tasks and interview
// questions only when a page needs them: call loadTopics() before using t.path steps, t.quiz,
// t.interview or a task’s prompt and code.
// To add a topic: add an object to a file in /content, a "=== topic-id ===" section to the matching
// .md file and a learning path in /content/paths; for a new file, list it in content/modules.js.
// Then run: node tools/build-index.mjs
import { MODULES } from '../content/modules.js';
import INDEX from '../content/index.js';
import { ROLES, USES } from '../content/roles.js';

export { MODULES };
export { ROLES, PROJECTS, projectById, roleById, roleTopics } from '../content/roles.js';

// "All roles" plus one entry per target job. A topic belongs to a job if the job’s roadmap lists it.
export const TRACKS = [{ id: 'all', name: 'All roles' }, ...ROLES.map(r => ({ id: r.id, name: r.title }))];

// Until a topic is loaded, its heavy fields are stand-ins that only know their size: arrays of the right
// length for lessons (title and step count) and tasks (id, title, language, level), and length-only
// objects for the quiz and interview banks, so any code that reads them too early fails loudly.
const sized = n => Object.freeze({ length: n });
export const TOPICS = INDEX.map(x => ({
  id: x.id, title: x.title, tracks: x.tracks || [], module: x.module, file: x.file, pathFile: x.pathFile || null,
  uses: x.uses || USES[x.id] || [],
  path: x.lessons.map(([title, n]) => ({ title, steps: sized(n) })),
  tasks: x.tasks.map(([id, title, lang, level]) => ({ id, title, lang, level })),
  quiz: sized(x.nq), interview: sized(x.ni), loaded: false
}));

const files = {};
const loadFile = f => files[f] ??= import(f).then(m => m.default).catch(e => { delete files[f]; throw e; });

/** Load the full content of the given topics (lessons, quiz, tasks, interview) in parallel. */
export async function loadTopics(ts) {
  const todo = [...new Set(ts.filter(t => t && !t.loaded))];
  if (!todo.length) return;
  await Promise.all(todo.map(async t => {
    const [list, paths] = await Promise.all([loadFile(`../content/${t.file}.js`), t.pathFile ? loadFile(`../content/paths/${t.pathFile}.js`) : null]);
    if (t.loaded) return;
    const full = list.find(x => x.id === t.id) || {};
    t.tasks = full.tasks || [];
    t.quiz = full.quiz || [];
    t.interview = full.interview || [];
    t.path = (paths && paths[t.id]) || [];
    t.loaded = true;
  }));
}
export const loadTopic = t => loadTopics([t]);

export const LEVELS = ['Beginner', 'Intermediate', 'Advanced', 'Expert'];
export const levelOf = (i, n) => LEVELS[Math.min(3, Math.floor(i * 4 / Math.max(n, 1)))];

export const topicById = id => TOPICS.find(t => t.id === id);
export const inTrack = (t, tr) => {
  if (tr === 'all') return true;
  const r = ROLES.find(x => x.id === tr);
  return !r || r.stages.some(st => st.topics.includes(t.id));
};

/** Look up one path step from its id "topic:lesson:step" (used by the review pile). */
export function stepById(id) {
  const [tid, li, si] = id.split(':');
  const t = topicById(tid);
  if (t && !t.loaded) throw new Error(`stepById: topic ${tid} is not loaded`);
  const s = t?.path[+li]?.steps[+si];
  return s && s.t !== 'info' ? { ...s, _id: id } : null;
}

const cache = {};
export async function loadLesson(t) {
  cache[t.file] ??= fetch(`content/${t.file}.md?v=d933c7889b`)
    .then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.text(); })
    .then(text => {
      const parts = text.split(/^===\s*([\w-]+)\s*===\s*$/m);
      const map = {};
      for (let i = 1; i < parts.length; i += 2) map[parts[i]] = parts[i + 1].trim();
      return map;
    });
  try { return (await cache[t.file])[t.id] || '*Summary coming soon.*'; }
  catch (e) { delete cache[t.file]; return 'Could not load this summary (' + e.message + '). Check your connection and reload.'; }
}
