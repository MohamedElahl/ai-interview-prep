// Courses for teaching mode: each course is a list of modules, each module a list of sessions.
// A session lists the site topics it draws on. Topic ids that are not loaded yet are skipped
// by js/teach.js (shown as "coming soon"), so a session may name topics before they exist.
// Session ids must be unique within a course; they appear in links (#/course/<course>/<session>).

const S = (id, title, goals, topics) => ({ id, title, goals, topics });

export const COURSES = [
  {
    id: 'agentic',
    title: 'Agentic AI and Generative AI System Developer',
    about: 'From how large language models work to agents, multi-agent teams, apps and deployment, ending in a capstone product.',
    modules: [
      { title: 'Generative AI overview', sessions: [
        S('m1-s1', 'What generative AI is and where it is used', [
          'Tell generative models apart from models that only classify or predict a number',
          'Describe in plain words how a language model produces text one token at a time',
          'Name real products built on generative AI and the limits they share'
        ], ['generative-models', 'llm-basics'])
      ] },
      { title: 'Transformers and LLM deep dive', sessions: [
        S('m2-s1', 'Transformer fundamentals', [
          'Explain what self-attention computes and why it replaced recurrence',
          'Follow the shape of a tensor through one transformer block',
          'Say why positional information has to be added'
        ], ['transformers', 'nn-basics']),
        S('m2-s2', 'Tokens, decoding and sampling', [
          'Explain how text is split into tokens and why token counts drive cost',
          'Compare greedy decoding, temperature and top-p sampling',
          'Choose decoding settings for a factual task and for a creative one'
        ], ['llm-basics', 'transformers'])
      ] },
      { title: 'LLM architecture, behaviour and debugging', sessions: [
        S('m3-s1', 'Decoder-only architecture and the training pipeline', [
          'Outline pre-training, instruction tuning and preference tuning',
          'Explain what next-token prediction does and does not teach a model',
          'Relate model size, data and compute at a high level'
        ], ['transformers', 'training', 'llm-basics']),
        S('m3-s2', 'Hallucination, bias and other limits', [
          'Explain why a fluent model can still state false facts',
          'Spot common sources of bias in training data and outputs',
          'Suggest checks that reduce harm before an answer reaches a user'
        ], ['llm-basics', 'responsible-ai']),
        S('m3-s3', 'Controlling output: structured responses', [
          'Ask a model for JSON that follows a schema',
          'Validate a reply and recover when it does not parse',
          'See how wording and examples in a prompt shift the output'
        ], ['prompting', 'llm-apis']),
        S('m3-s4', 'Debugging LLM outputs', [
          'Reproduce a failure with a fixed prompt and settings',
          'Classify a failure as a prompt, context, data or model problem',
          'Build a small test set so a fix can be checked, not guessed'
        ], ['prompting', 'agents-eval'])
      ] },
      { title: 'LLM usage and API integration', sessions: [
        S('m4-s1', 'Calling a model over an API', [
          'Read the parts of a chat request: roles, messages and parameters',
          'Handle rate limits, timeouts and retries safely',
          'Keep API keys out of code and logs'
        ], ['llm-apis', 'scraping-apis']),
        S('m4-s2', 'JSON outputs and a small integration project', [
          'Parse model replies into typed data a program can use',
          'Connect an LLM call to a simple application flow',
          'Log inputs and outputs so problems can be traced later'
        ], ['llm-apis', 'prompting'])
      ] },
      { title: 'Advanced prompting', sessions: [
        S('m5-s1', 'System prompts, guardrails and production prompts', [
          'Write a system prompt with a clear role, rules and output format',
          'Add guardrails against prompt injection and off-topic requests',
          'Version and test prompts the way code is versioned and tested'
        ], ['prompting', 'responsible-ai'])
      ] },
      { title: 'Open model hubs', sessions: [
        S('m6-s1', 'Model hubs and ready-made pipelines', [
          'Find a suitable model on a public hub and read its model card',
          'Run a task such as classification or summarisation with a pipeline',
          'Weigh model size against speed and quality'
        ], ['hf-models', 'nlp']),
        S('m6-s2', 'Embeddings in real workflows', [
          'Explain what an embedding vector captures',
          'Measure similarity between texts with cosine similarity',
          'Use embeddings for search, clustering or de-duplication'
        ], ['hf-models', 'rag', 'linear-algebra'])
      ] },
      { title: 'Open and local LLMs', sessions: [
        S('m7-s1', 'The open model landscape', [
          'Compare open-weight and hosted models on cost, privacy and control',
          'Read licences and benchmark claims with care',
          'Explain how quantisation lets a large model fit on smaller hardware'
        ], ['local-llms', 'quantization']),
        S('m7-s2', 'Running local models inside agents', [
          'Serve a model on your own machine behind a local endpoint',
          'Swap a hosted model for a local one without changing agent logic',
          'Measure speed and memory use on your own hardware'
        ], ['local-llms', 'agent-arch'])
      ] },
      { title: 'RAG and memory systems', sessions: [
        S('m8-s1', 'RAG architecture and vector databases', [
          'Draw the retrieve-then-generate pipeline end to end',
          'Explain what a vector index stores and how nearest-neighbour search works',
          'Decide when retrieval beats fine-tuning'
        ], ['rag']),
        S('m8-s2', 'Retrieval strategies and chunking', [
          'Pick a chunk size and overlap for a given document type',
          'Combine keyword and vector search',
          'Diagnose retrieval misses before blaming the model'
        ], ['rag']),
        S('m8-s3', 'Re-ranking and evaluation', [
          'Add a re-ranking step and explain what it improves',
          'Measure retrieval with recall and ranking metrics',
          'Judge answers for faithfulness to the retrieved text'
        ], ['rag', 'agents-eval', 'metrics']),
        S('m8-s4', 'Memory and long-term context', [
          'Separate short-term conversation memory from long-term stored facts',
          'Summarise or trim history to stay within the context window',
          'Decide what an assistant should remember and what it should forget'
        ], ['rag', 'agent-arch'])
      ] },
      { title: 'Agentic AI fundamentals', sessions: [
        S('m9-s1', 'What an agent is: observe, think, act', [
          'Explain how an agent differs from a single model call',
          'Trace one turn of the observe, think, act loop',
          'Name the parts every agent needs: model, tools, state and a stop rule'
        ], ['agent-arch']),
        S('m9-s2', 'Tools and API calls', [
          'Describe a tool to a model with a name, a purpose and typed arguments',
          'Validate tool arguments before running anything',
          'Return tool errors to the model in a way it can act on'
        ], ['agent-arch', 'llm-apis']),
        S('m9-s3', 'Planning and decisions', [
          'Compare planning up front with deciding one step at a time',
          'Break a task into sub-goals the agent can check off',
          'Recognise when a plan should be revised'
        ], ['agent-arch']),
        S('m9-s4', 'Building the agent loop', [
          'Implement a loop with a step limit, a budget and a clear exit',
          'Handle retries and timeouts without looping forever',
          'Log each step so a run can be replayed'
        ], ['agent-arch', 'agent-prod']),
        S('m9-s5', 'Memory in agents', [
          'Keep useful state across steps without filling the context',
          'Store and look up facts from earlier sessions',
          'Avoid leaking one user’s memory into another user’s run'
        ], ['agent-arch', 'rag']),
        S('m9-s6', 'A complete agent system', [
          'Put tools, memory and the loop together into one working agent',
          'Require approval before actions that change data or spend money',
          'Evaluate the agent on a fixed set of tasks'
        ], ['agent-prod', 'agents-eval'])
      ] },
      { title: 'Multi-agent systems', sessions: [
        S('m10-s1', 'Why use more than one agent', [
          'Explain when splitting work across agents helps and when it only adds cost',
          'Describe common team shapes: manager and workers, pipeline, debate',
          'Identify the new failure modes that come with several agents'
        ], ['multi-agent']),
        S('m10-s2', 'How agents communicate', [
          'Explain what a shared tool protocol such as MCP standardises',
          'Design the messages agents pass to each other',
          'Keep shared context small and well defined'
        ], ['multi-agent', 'agent-arch']),
        S('m10-s3', 'Coordination and hand-offs', [
          'Decide who owns each sub-task and when work is handed on',
          'Resolve conflicting answers from different agents',
          'Stop a team that is going round in circles'
        ], ['multi-agent']),
        S('m10-s4', 'Testing in simulated environments', [
          'Build a sandbox where agents can act without real side effects',
          'Script repeatable scenarios to compare versions',
          'Measure success rate, cost and time per task'
        ], ['multi-agent', 'agents-eval']),
        S('m10-s5', 'Orchestrating a whole team', [
          'Use an orchestrator to route tasks and track progress',
          'Set budgets and timeouts across the whole team',
          'Trace a request across every agent it touched'
        ], ['multi-agent', 'agent-prod']),
        S('m10-s6', 'Multi-agent project build', [
          'Plan a small multi-agent product from requirements to demo',
          'Test it against agreed scenarios before presenting',
          'Explain the design trade-offs to an audience'
        ], ['multi-agent', 'agent-prod', 'agents-eval'])
      ] },
      { title: 'AI apps and user interfaces', sessions: [
        S('m11-s1', 'A quick user interface for an AI app', [
          'Build a simple chat or form interface in Python',
          'Show progress and errors clearly while a model is working',
          'Keep per-user state separate'
        ], ['ai-apps', 'dashboards']),
        S('m11-s2', 'Backend APIs', [
          'Expose a model or agent through a typed HTTP endpoint',
          'Validate requests and return helpful error codes',
          'Stream long answers instead of making the user wait'
        ], ['ai-apps', 'model-serving']),
        S('m11-s3', 'Connecting agents to the interface', [
          'Wire the interface, the API and the agent together',
          'Show tool calls and sources so users can trust the answer',
          'Ask the user to confirm before risky actions'
        ], ['ai-apps', 'agent-prod'])
      ] },
      { title: 'Deployment and monitoring', sessions: [
        S('m12-s1', 'Deployment architecture', [
          'Choose between a managed AI service, a container and a serverless function',
          'Compare what the main cloud providers offer for AI workloads',
          'Keep secrets and configuration out of the image'
        ], ['cloud-ai-choice', 'cloud-deploy', 'azure-ai', 'aws-ai', 'gcp-ai']),
        S('m12-s2', 'Logging and monitoring', [
          'Log prompts, outputs, latency and cost for each request',
          'Watch for drift in inputs and in answer quality',
          'Set alerts that point to a cause, not only a symptom'
        ], ['llm-ops', 'mlops']),
        S('m12-s3', 'Scaling and optimisation', [
          'Cut cost with caching, batching and smaller models',
          'Scale on demand and protect the service with rate limits',
          'Measure the effect of each optimisation before keeping it'
        ], ['llm-ops', 'cloud-deploy', 'quantization'])
      ] },
      { title: 'Capstone project', sessions: [
        S('m13-s1', 'Project design and implementation', [
          'Turn a problem statement into requirements and a system diagram',
          'Plan milestones that each end in something that runs',
          'Choose how the product will be evaluated before building it'
        ], ['ml-system-design', 'agent-prod', 'ai-apps']),
        S('m13-s2', 'Final presentation and evaluation', [
          'Present the problem, the design and the results in a short talk',
          'Show evidence: test results, costs and known limits',
          'Answer technical questions about trade-offs with confidence'
        ], ['agents-eval', 'behavioral'])
      ] }
    ]
  },
  {
    id: 'datasci',
    title: 'Data Science Professional',
    about: 'Python, SQL, data analysis, visualisation and machine learning, then MLOps tools and an applied capstone.',
    modules: [
      { title: 'What data science is', sessions: [
        S('d1-s1', 'The data science role', [
          'Describe what a data scientist does day to day',
          'Separate data science from data analysis and data engineering',
          'Name the kinds of questions data can and cannot answer'
        ], ['stats', 'ml-fundamentals'])
      ] },
      { title: 'Tools for data science', sessions: [
        S('d2-s1', 'The working toolkit', [
          'Set up notebooks, an editor and a package environment',
          'Use version control to track and share work',
          'Pick the right tool for exploring, building and sharing'
        ], ['dev-tools', 'python'])
      ] },
      { title: 'Data science methodology', sessions: [
        S('d3-s1', 'From business question to deployed model', [
          'Walk through the stages from problem framing to feedback',
          'Turn a vague request into a measurable question',
          'Decide what data is needed and how success will be judged'
        ], ['ml-fundamentals', 'metrics'])
      ] },
      { title: 'Python for data science', sessions: [
        S('d4-s1', 'Python basics', [
          'Use variables, numbers, strings and expressions',
          'Read and fix simple error messages',
          'Write small programs that print clear results'
        ], ['python']),
        S('d4-s2', 'Collections', [
          'Choose between lists, tuples, dictionaries and sets',
          'Loop over and transform collections',
          'Count and group items with a dictionary'
        ], ['python', 'dsa']),
        S('d4-s3', 'Control flow, functions and classes', [
          'Write conditions and loops that handle edge cases',
          'Package logic into functions with clear inputs and outputs',
          'Model a simple object with a class'
        ], ['python']),
        S('d4-s4', 'Workshop: working with files and data', [
          'Read and write text and CSV files',
          'Load a small dataset into a table and inspect it',
          'Handle missing or malformed values'
        ], ['python', 'pandas-numpy'])
      ] },
      { title: 'Python project for data science', sessions: [
        S('d5-s1', 'Collecting data from the web', [
          'Request data from a web API and read the JSON reply',
          'Extract a table from a web page',
          'Respect rate limits and a site’s terms'
        ], ['scraping-apis', 'pandas-numpy']),
        S('d5-s2', 'Project: from raw data to a chart', [
          'Combine collected data into one clean table',
          'Plot a trend and explain what it shows',
          'Share the notebook so someone else can rerun it'
        ], ['scraping-apis', 'data-viz'])
      ] },
      { title: 'Databases and SQL', sessions: [
        S('d6-s1', 'Relational databases and first queries', [
          'Explain tables, rows, keys and relationships',
          'Select, filter and sort rows',
          'Read a schema before writing a query'
        ], ['sql', 'sql-core']),
        S('d6-s2', 'Aggregation and grouping', [
          'Summarise data with COUNT, SUM and AVG',
          'Group rows and filter groups with HAVING',
          'Handle NULL values correctly in totals'
        ], ['sql-core']),
        S('d6-s3', 'Joins', [
          'Combine tables with inner and left joins',
          'Find rows with no match',
          'Avoid duplicated rows from a bad join'
        ], ['sql', 'sql-core']),
        S('d6-s4', 'SQL from Python', [
          'Run queries from Python and load results into a table',
          'Pass values safely with parameters',
          'Decide what to compute in SQL and what in Python'
        ], ['sql', 'pandas-numpy']),
        S('d6-s5', 'Real use cases', [
          'Answer business questions with window functions',
          'Build monthly and running totals',
          'Rank items within groups'
        ], ['sql-analytics']),
        S('d6-s6', 'Workshop', [
          'Solve a set of realistic query problems in pairs',
          'Check each result against a hand calculation',
          'Explain a query out loud as in an interview'
        ], ['sql-analytics', 'sql-core']),
        S('d6-s7', 'SQL project', [
          'Design tables for a small dataset',
          'Load the data and answer a list of questions',
          'Present findings with the queries that support them'
        ], ['sql-analytics', 'data-pipelines'])
      ] },
      { title: 'Data analysis with Python', sessions: [
        S('d7-s1', 'Tables in pandas', [
          'Load, select, filter and sort a table',
          'Group and aggregate to answer a question',
          'Clean types, duplicates and missing values'
        ], ['pandas-numpy', 'feature-eng']),
        S('d7-s2', 'Arrays in NumPy', [
          'Create arrays and use vectorised operations instead of loops',
          'Use broadcasting and boolean masks',
          'Reason about array shapes before running code'
        ], ['pandas-numpy', 'linear-algebra']),
        S('d7-s3', 'Statistical analysis', [
          'Describe data with centre, spread and correlation',
          'Run and read a simple hypothesis test',
          'Explain why correlation does not prove cause'
        ], ['stats', 'probability'])
      ] },
      { title: 'Data visualisation with Python', sessions: [
        S('d8-s1', 'Plotting basics', [
          'Pick a chart type that fits the question',
          'Label axes, units and titles so a chart stands alone',
          'Avoid scales that mislead'
        ], ['data-viz']),
        S('d8-s2', 'More chart types', [
          'Show distributions, comparisons and relationships',
          'Use small multiples instead of crowded charts',
          'Choose colours that work for colour-blind readers'
        ], ['data-viz']),
        S('d8-s3', 'Interactive dashboards', [
          'Lay out a dashboard around a few key numbers',
          'Add filters that update charts through callbacks',
          'Keep a dashboard fast as data grows'
        ], ['dashboards']),
        S('d8-s4', 'Exploratory data analysis project', [
          'Plan an exploration around clear questions',
          'Find outliers and data quality problems with plots',
          'Write up findings with the charts that support them'
        ], ['data-viz', 'pandas-numpy']),
        S('d8-s5', 'Workshop', [
          'Build a dashboard from a public dataset in teams',
          'Review another team’s charts for clarity',
          'Present the dashboard in three minutes'
        ], ['dashboards', 'data-viz'])
      ] },
      { title: 'Machine learning with Python', sessions: [
        S('d9-s1', 'What machine learning is and how to measure it', [
          'Tell supervised from unsupervised learning',
          'Split data into training and test sets correctly',
          'Choose a metric that matches the business cost of errors'
        ], ['ml-fundamentals', 'metrics']),
        S('d9-s2', 'Regression', [
          'Fit a linear regression and read its coefficients',
          'Measure error with MAE and RMSE',
          'Spot under-fitting and over-fitting'
        ], ['linear-models', 'metrics']),
        S('d9-s3', 'Logistic regression and nearest neighbours', [
          'Turn scores into class decisions with a threshold',
          'Read a confusion matrix, precision and recall',
          'Explain why feature scaling matters for nearest neighbours'
        ], ['linear-models', 'metrics']),
        S('d9-s4', 'Decision trees and random forests', [
          'Explain how a tree chooses a split',
          'See why averaging many trees reduces variance',
          'Read feature importance with care'
        ], ['trees']),
        S('d9-s5', 'Naive Bayes and support vector machines', [
          'Apply Bayes’ rule to a simple classification',
          'Explain the idea of a maximum-margin boundary',
          'Choose between simple and flexible models'
        ], ['probability', 'ml-fundamentals']),
        S('d9-s6', 'Clustering', [
          'Group data with k-means and choose k',
          'Reduce dimensions to look at structure',
          'Judge whether clusters are useful, not only tidy'
        ], ['unsupervised']),
        S('d9-s7', 'Introduction to deep learning', [
          'Describe neurons, layers and activations',
          'Explain how gradient descent trains a network',
          'Know when a simpler model is the better choice'
        ], ['nn-basics', 'pytorch']),
        S('d9-s8', 'Deploying a model', [
          'Save a trained model with its preprocessing',
          'Serve predictions through a small API',
          'Validate inputs before they reach the model'
        ], ['model-serving', 'cloud-deploy']),
        S('d9-s9', 'Workshop', [
          'Build a full pipeline from raw data to a scored model',
          'Compare two models fairly with cross-validation',
          'Report results with their uncertainty'
        ], ['feature-eng', 'ml-fundamentals', 'metrics'])
      ] },
      { title: 'MLOps tools and model hubs', sessions: [
        S('d10-s1', 'Pretrained models from a hub', [
          'Find and run a pretrained model for a text task',
          'Read a model card for intended use and limits',
          'Fine-tune or adapt only when a pretrained model falls short'
        ], ['hf-models']),
        S('d10-s2', 'Experiment tracking', [
          'Log parameters, metrics and artefacts for every run',
          'Compare runs to pick the best model',
          'Make a run reproducible from its record'
        ], ['mlops']),
        S('d10-s3', 'Model packaging and the registry', [
          'Package a model with its environment',
          'Move a model through staging and production',
          'Roll back safely when a new version misbehaves'
        ], ['mlops', 'model-serving'])
      ] },
      { title: 'Applied data science capstone', sessions: [
        S('d11-s1', 'Collecting the data', [
          'Gather data from an API and from a web page',
          'Store raw data unchanged so cleaning can be redone',
          'Document where each column came from'
        ], ['scraping-apis', 'data-pipelines']),
        S('d11-s2', 'Wrangling and exploration', [
          'Clean and reshape the data for analysis',
          'Explore it with SQL queries and charts',
          'Write down the patterns worth modelling'
        ], ['pandas-numpy', 'data-viz', 'sql']),
        S('d11-s3', 'Interactive maps and dashboards', [
          'Show locations and outcomes on an interactive map',
          'Build a dashboard that lets others explore the results',
          'Pick the few views that answer the question'
        ], ['dashboards', 'data-viz']),
        S('d11-s4', 'Predictive modelling and the final report', [
          'Train and tune several classifiers',
          'Choose the best one on held-out data',
          'Present the method, results and limits to a non-technical audience'
        ], ['ml-fundamentals', 'metrics', 'linear-models', 'trees'])
      ] }
    ]
  },
  {
    id: 'aitools',
    title: 'AI Tools in Every Field',
    about: 'How AI assistants, skills, connectors, plugins and MCP servers work, how to use them safely, and one workshop per field: engineering, embedded C++, health, data, marketing, business and web.',
    modules: [
      { title: 'How AI tools work', sessions: [
        S('t1-s1', 'Inside an AI assistant', [
          'Name the parts of an assistant: model, app, instructions, tools, connectors, skills and plugins',
          'Explain why everything competes for the context window',
          'Choose the right extension for a given need'
        ], ['ai-tool-stack']),
        S('t1-s2', 'MCP: connecting AI to tools and data', [
          'Explain host, client and server, and tools, resources and prompts',
          'Read a tools/call request and its result',
          'Describe how a remote MCP server is secured'
        ], ['mcp', 'ai-tool-stack']),
        S('t1-s3', 'Using AI tools safely', [
          'Decide which data may go into which tool',
          'Set permissions and approvals for an agent',
          'Spot prompt injection and verify output in proportion to the stakes'
        ], ['ai-tools-safety'])
      ] },
      { title: 'Field workshops', sessions: [
        S('t2-s1', 'Mechanical design and simulation with SOLIDWORKS', [
          'Describe the AI features in current CAD and simulation tools',
          'Sanity-check a simulation with a hand calculation',
          'Use an assistant to draft macros and review checklists safely'
        ], ['ai-solidworks', 'ai-tools-tech']),
        S('t2-s2', 'C++ for mechatronics with AI assistants', [
          'Use a coding assistant for drivers, tests and reviews',
          'Catch embedded mistakes: interrupts, volatile, overflow and timing',
          'Check register and timer values against the datasheet'
        ], ['ai-cpp-mechatronics', 'ai-tools-tech', 'cpp-deploy']),
        S('t2-s3', 'AI and digital health for nurses', [
          'Describe ambient documentation, alerts and remote monitoring',
          'Keep patient data in approved tools and de-identify when asking for help',
          'Judge an alert with sensitivity, specificity and positive predictive value'
        ], ['ai-digital-health', 'ai-tools-business', 'ai-tools-safety']),
        S('t2-s4', 'Data engineering with AI tools', [
          'Use assistants for SQL, tests and pipeline code',
          'Catch duplicated rows, invented columns and unbounded deletes',
          'Connect an assistant to data with read-only, scoped access'
        ], ['ai-data-engineering', 'ai-tools-tech', 'data-pipelines', 'sql']),
        S('t2-s5', 'Data analysis with AI', [
          'Use spreadsheet and BI assistants and ask to see the calculation',
          'Avoid averaging averages and causal claims from correlations',
          'Recompute key figures before reporting'
        ], ['ai-data-analysis', 'ai-tools-business', 'data-viz', 'stats']),
        S('t2-s6', 'AI-powered digital marketing', [
          'Use AI for content, CRM and automated ad campaigns',
          'Run and read an A/B test of AI-written variants',
          'Keep claims true, data consented and people real'
        ], ['ai-marketing', 'ai-tools-business', 'stats']),
        S('t2-s7', 'AI productivity for business', [
          'Use office-suite assistants for summaries, drafts and meetings',
          'Build a no-code automation with an AI step and an approval',
          'Measure time saved honestly, including checking time'
        ], ['ai-business-productivity', 'ai-tools-business', 'ai-tool-stack']),
        S('t2-s8', 'Frontend development with React and AI', [
          'Use editor assistants, design-to-code and browser automation',
          'Review AI-written components for effects, keys and accessibility',
          'Check suggested packages before installing them'
        ], ['ai-react-frontend', 'ai-tools-tech']),
        S('t2-s9', 'Machine and deep learning with Python and AI', [
          'Use notebook and editor assistants for ML code',
          'Catch leakage, wrong metrics and shape bugs',
          'Compare every model with a trivial baseline'
        ], ['ai-ml-python', 'ai-tools-tech', 'ml-fundamentals', 'pytorch'])
      ] },
      { title: 'Careers', sessions: [
        S('t3-s1', 'New AI roles and how to prepare', [
          'Describe AI engineer, agent engineer, forward-deployed engineer, AI PM and governance roles',
          'Analyse job ads and find your skill gaps',
          'Plan a measured portfolio project and interview stories'
        ], ['ai-roles', 'behavioral'])
      ] }
    ]
  }
];

export default COURSES;
