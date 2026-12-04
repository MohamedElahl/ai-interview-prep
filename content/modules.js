// The list of content modules, in the order the home page shows them.
// Each id is a topic file content/<id>.js with its summaries in content/<id>.md.
// PATH_FILES lists the learning-path files in content/paths/.
// After adding or changing content, run: node tools/build-index.mjs
export const MODULES = [
  { id: 'foundations', title: 'Foundations' },
  { id: 'datasci', title: 'Data science with Python' },
  { id: 'math', title: 'Maths for ML' },
  { id: 'coding', title: 'Coding interview practice' },
  { id: 'ml', title: 'Core machine learning' },
  { id: 'dl', title: 'Deep learning' },
  { id: 'sequence', title: 'Time series and sequence models' },
  { id: 'genai', title: 'GenAI and LLMs' },
  { id: 'agents', title: 'AI agents' },
  { id: 'agentic', title: 'Building GenAI and agent systems' },
  { id: 'production', title: 'MLOps and system design' },
  { id: 'deploy', title: 'Deployment: C++, GPU, ECU and cloud' },
  { id: 'cloud', title: 'Cloud AI platforms and deployment' },
  { id: 'aitools', title: 'AI tools at work: skills, connectors, plugins and MCP' },
  { id: 'special', title: 'Computer vision and NLP' },
  { id: 'fusion', title: 'Sensor fusion and perception' },
  { id: 'perception3d', title: '3D perception and open-vocabulary vision' },
  { id: 'research', title: 'Research track: event vision, forecasting and uncertainty' },
  { id: 'systems', title: 'Lessons from real AI systems' },
  { id: 'career', title: 'Interview skills and job search' },
  // Topics added from course curricula; each sets `group` to appear in the module it belongs to.
  { id: 'extra', title: 'More topics' },
  { id: 'coding1', title: 'Coding patterns' },
  { id: 'coding2', title: 'Coding patterns' },
  { id: 'sqlbank', title: 'SQL practice' },
  { id: 'design', title: 'System design cases' }
];

// Modules that only group topics from other files and have no topic file of their own.
export const NO_FILE = ['coding'];

export const PATH_FILES = ['foundations', 'ml', 'dl', 'sequence', 'genai', 'agents', 'production', 'deploy', 'special', 'fusion',
  'career', 'extra1', 'extra2', 'math', 'coding1', 'coding2', 'sqlbank', 'design', 'perception3d', 'research', 'cloud', 'datasci',
  'agentic', 'systems', 'aitools', 'aitools2', 'aitools3', 'aitools4'];
