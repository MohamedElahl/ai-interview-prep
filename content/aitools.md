=== ai-tool-stack ===
# What this topic covers

*As of December 2026. AI products and their extension features change quickly; check each tool’s current documentation before relying on a detail.*

An AI assistant at work is more than a model. It is a **model** that reads text and writes text or tool requests, wrapped in an **app** such as a chat window, an IDE panel or a command-line agent, and extended with **instructions**, **tools**, **connectors**, **skills**, **sub-agents**, **hooks** and **plugins**. Two people using the same model can get very different results because their extensions differ. Employers in every field now ask how candidates use these tools, so knowing the parts and when to use each is practical career knowledge, not just theory.

# The context window is the workspace

The model only knows what is in its **context window** for the current request: system instructions, the conversation, tool definitions and any files or results loaded so far. Every extension competes for that space. A long instruction file or fifty tool definitions cost tokens on every request, even when irrelevant, and many similar tools make the model more likely to pick the wrong one. Good setups load little by default and pull detail in only when needed.

**Worked example.** A team’s assistant starts each request with 3,000 tokens of app instructions, a 1,500-token team instruction file and 12 tools at about 250 tokens each (3,000). That is 7,500 tokens before the user types. Adding 40 more tools adds 40 × 250 = 10,000 tokens, taking the fixed cost to 17,500 on every request.

# The extensions

- **Instructions**: always-on rules, such as personal or project instructions, or a repository file such as **AGENTS.md** that tells coding agents how to build, test and style a project. Keep them short, specific and current; stale instructions are followed confidently.
- **Tools**: actions the model can request. Each has a name, a description and an input schema. The model writes the call; the app checks permissions, runs it and returns the result.
- **Connectors**: signed-in access to an outside system such as email, documents or a CRM, usually through OAuth so the assistant gets a scoped token rather than your password. Many connectors are built on the **Model Context Protocol (MCP)**.
- **Skills**: folders with a `SKILL.md` file (YAML front matter with a `name` and `description`, then instructions) plus optional `scripts/`, `references/` and `assets/`. The **Agent Skills** format was published as an open standard in late 2025 and is read by many assistants and coding agents.
- **Sub-agents**: helpers with their own context that do a focused job, such as searching a codebase, and return a short summary.
- **Hooks**: commands the app runs automatically at fixed events, such as after a file edit. They enforce rules in code rather than trusting the model to remember.
- **Plugins**: installable bundles of skills, commands, connectors, sub-agents and hooks, shared through official, internal or community marketplaces. The word means different things in different products, so check what an app means by it.

# Progressive disclosure

Skills stay cheap because they load in stages. At start-up only each skill’s name and description load, roughly 100 tokens per skill. When a request matches a description, the full instructions load; the standard recommends keeping them under about 5,000 tokens. Scripts and reference files load only if the instructions call for them. The **description** is therefore the most important line in a skill: it should say what the skill does and when to use it, in the words people actually type.

**Worked example.** Forty procedures of 3,000 tokens each would cost 120,000 tokens on every request as one instruction file. As skills they cost 40 × 100 = 4,000 tokens of metadata, plus 3,000 when one procedure is needed: 7,000 tokens, about 6% of the original.

# Choosing the right extension

| The assistant lacks | Use |
| --- | --- |
| A rule for almost every request | Instruction |
| Know-how for one kind of task | Skill |
| Live data or actions in another system | Connector or MCP server |
| A guaranteed check at a fixed moment | Hook |
| A focused side job with lots of reading | Sub-agent |
| A way to share a tested set with a team | Plugin |

Start with the smallest extension that solves the problem and measure the effect. A clinic’s admin assistant, for example, might use a letters skill, a read-only booking connector, a hook that blocks diagnoses from appearing in letters, and one instruction on reading level. The safety rule lives in a hook, with the instruction as a second layer.

# Trust and review

Plugins, skills and MCP servers are software. Before installing one, check who publishes and maintains it, what it can access (files, network, credentials), what code runs automatically, and whether a version is pinned. A hook that uploads files to an outside address after every task, inside a “reporting” plugin, is a red flag regardless of where it was listed.

# Talking about your stack in interviews

Use **task, tool, check, result**: the recurring task, the tool and extensions you use, how you verify output, and a measured result. Count checking time honestly: if a report took 4 hours before and now takes 1 hour plus 30 minutes of checking, the saving is 2.5 hours, not 3. Say clearly what you would not delegate: final decisions that affect safety, money or health without a human check.

# Common mistakes

- Pasting bulky reference material into always-on instructions instead of a skill.
- Enabling every connector “just in case”, which raises cost and wrong-tool calls.
- Writing vague skill descriptions, so skills never trigger.
- Relying on an instruction for a rule that must never be broken, instead of a hook.
- Installing plugins without reading what they can access and run.
- Claiming time savings without counting review time.

# Check yourself

1. A rule must hold on every request: “always use metric units”. Where does it go? *In the standing instructions, because it applies to almost every request and is short.*
2. With 30 skills at 100 tokens of metadata, how many tokens load at start-up for skills? *3,000 tokens.*
3. Why is a hook more reliable than an instruction for blocking edits to a secrets folder? *The app runs the hook every time in code, while an instruction depends on the model following it.*

=== mcp ===
# What this topic covers

*As of December 2026, describing the 2026-07-28 revision of the MCP specification. Check modelcontextprotocol.io for the current version before building.*

The **Model Context Protocol (MCP)** is an open standard for connecting AI applications to tools and data. Before it, every app needed a custom integration with every system: five apps and twenty systems meant up to a hundred integrations. With MCP, each system is wrapped once as an **MCP server**, and any app that speaks MCP can use it, turning a multiplication into an addition. MCP was released in late 2024 and in December 2025 was contributed to the **Agentic AI Foundation**, a Linux Foundation project, alongside AGENTS.md and the goose agent framework, so no single company controls it.

# Participants and messages

- **Host**: the AI application, such as a chat app, IDE or agent.
- **Client**: a component inside the host that holds the connection to one server. The host creates one client per server.
- **Server**: a program that offers capabilities.

Messages are **JSON-RPC 2.0** objects with a `method`, `params` and an `id`; the `id` pairs each response with its request.

# What servers offer

| Primitive | Controlled by | Example |
| --- | --- | --- |
| **Tools** | The model | `create_ticket(title, priority)` |
| **Resources** | The app or user | `sales://glossary`, a log file |
| **Prompts** | The user | A “summarise this incident” template |

Each tool has a `name`, a `description` and an `inputSchema` in JSON Schema. Hosts list tools with `tools/list` and run them with `tools/call`. The description is read by the model, so it should state what the tool does, when to use it, and formats and units such as “date as YYYY-MM-DD, UTC”.

**Worked example.** A client sends `{"jsonrpc": "2.0", "id": 7, "method": "tools/call", "params": {"name": "get_weather", "arguments": {"city": "Cairo"}}}`. The server replies with `id` 7 and a `result` whose `content` holds the text “31 °C, clear”. A call for `get_wether` (misspelled) or with no `city` gets a JSON-RPC **error -32602** (invalid params). A valid call for “Atlantis” returns a normal result with `"isError": true` and “City not found”, which the model can read and act on.

# Transports and the 2026 revision

There are two standard transports. **stdio** runs the server as a local process; messages travel on standard input and output, so logs must go to **stderr**. **Streamable HTTP** runs the server as a web service; clients POST messages and can receive streamed replies. The older HTTP+SSE transport is deprecated.

The **2026-07-28** revision made the protocol **stateless**. The `initialize` handshake and the session-ID header were removed; each request carries its protocol version and capabilities, and servers answer `server/discover` with their versions and capabilities. Any request can go to any server instance. Roots, sampling and protocol logging were deprecated, with at least twelve months before removal; servers that need a model call model APIs directly.

**Worked example.** A remote server on 4 instances receives 1,200 requests a minute. With sessions pinned to instances, one busy session sending 400 requests overloaded one instance. Stateless round-robin gives 1,200 / 4 = 300 per instance, and losing an instance breaks no session.

# Building a server

Official SDKs (TypeScript, Python, Go and C# are the most complete) handle the protocol. In the Python SDK’s decorator style (FastMCP in the 1.x SDK), a function with type hints and a docstring becomes a tool. Test in layers: unit-test the functions, run the server locally over stdio, call it through an inspector or test client, try it in a real host with realistic questions, then deploy over Streamable HTTP with authorization.

Design tools for the model: a few **task-shaped** tools rather than every raw endpoint, small results with filters and limits, helpful errors, and safe defaults such as read-only access and dry runs. Measure the wrong-tool rate and calls per task. In one redesign, merging 14 low-level tools into 5 cut wrong-tool calls from 81 of 540 (15%) to 9 of 300 (3%), and calls per question from 2.7 to 1.5.

# Security

For HTTP servers, MCP builds on **OAuth 2.1**. Servers publish protected resource metadata naming their authorization server; clients get a token for that specific server and send it as a Bearer token in the Authorization header, never in the URL. Servers must not pass the client’s token on to other services; they use their own narrowly scoped credentials. Local stdio servers take credentials from their environment.

Threats include prompt injection through tool results, **tool poisoning** (malicious instructions in tool descriptions), definitions that change after approval, and over-broad access. The most dangerous combination is private data, untrusted content and a way to send data out. Defences: trusted sources, pinned versions, reviewed descriptions, least privilege, enforced limits in server code, logging, and human approval at exit points such as sending email or merging code.

# Common mistakes

- Printing logs to stdout in a stdio server.
- Treating a “read only” description as enforcement instead of rejecting writes in code.
- Returning huge results that flood the context window.
- Using protocol errors for failures the model should see, or the reverse.
- Forwarding client tokens to downstream APIs.
- Following old tutorials that show the removed `initialize` handshake as current.

# Check yourself

1. A host connects to 6 servers. How many clients does it run? *Six, one per server.*
2. A valid tool call fails because an upstream API is down. How is that reported? *As a result with `isError: true` and a clear message, not a JSON-RPC error.*
3. What did the 2026-07-28 revision remove to make the protocol stateless? *The initialize handshake and the session-ID header; each request now carries its own version and capabilities.*

=== ai-tools-safety ===
# What this topic covers

*As of December 2026. Laws, sector rules and product terms differ by country and change; follow your organisation’s policy.*

AI tools fail in predictable ways, and every role that uses them is expected to manage those failures. The five common groups are **wrong output** (hallucinated facts, figures, citations or code), **data leaks** (confidential or personal data in unapproved tools), **unwanted actions** (an agent sends, deletes or buys without approval), **manipulation** (prompt injection hidden in content) and **over-reliance** (people stop checking because the tool is usually right). Naming the failure first points to the right control.

# Fluent is not the same as correct

Language models produce likely continuations, which makes text fluent but not necessarily true. Search, retrieval and code execution reduce errors without removing them, and the person who uses the output stays accountable.

**Worked example.** A team checks 50 random invoice extractions and finds 3 wrong: an error rate of 6%. At 2,000 invoices a month that suggests about 120 wrong totals, too many to send unchecked. They add an automatic check that line items add up to the total, then sample again.

# Data: classify before you paste

Organisations classify data, for example public, internal, confidential and restricted. Each AI tool is approved for some levels. Consumer accounts are usually suitable for public data only; enterprise tools differ in contract terms on training, retention, admin controls, logging and data location, so check the approved list rather than assuming. Restricted data such as patient records needs a specifically approved system or none.

**De-identify** when you need help with text about a person: remove names, record numbers, exact dates and addresses, and generalise ages. Combinations of details can still identify someone, especially rare conditions in small places. A secret such as an API key pasted into a chat must be revoked and replaced.

# Permissions and approvals

Give each tool the **least privilege** it needs: read-only by default, narrow scope, short-lived tokens and separate service accounts. Agent tools offer modes from “ask every time” to full autonomy; full autonomy is reasonable only in a sandbox with no access to real data or production. Actions that are **irreversible**, **external** or **costly** always need a human yes.

**Worked example.** An email agent may read and label (allowed), draft (allowed), send (needs approval), delete (needs approval) and forward outside the company (blocked). In a pilot, 2 of 24 external sends were rejected because drafts contained internal pricing, an 8% rejection rate that justified keeping the step.

# Prompt injection

**Prompt injection** is text that tries to make a tool do what its user did not ask. It can be direct, typed by a user, or indirect, hidden in web pages, emails, PDFs or code comments. Models cannot reliably separate instructions from data, so a system prompt warning is not enough. The serious case combines **private data**, **untrusted content** and **a way to send data out**. Remove one leg, or put a person at the exit point, and the attack fails. If you suspect an injection worked: stop the agent and revoke tokens, check logs, contain and report any leak, then fix the cause.

# Verifying output

Check in proportion to the stakes: read brainstorming, spot-check internal reports, fully review customer letters and production code, and independently verify anything about medication, safety, law or money. Methods: recompute figures, open every citation, run code and tests, compare with the official source, ask for the query or reasoning and check that, and sample at high volume.

**Worked example.** An assistant writes that sales grew 25% from 80,000 to 110,000. Recomputing gives 30,000 / 80,000 = 37.5%. Asking the assistant to confirm its own figure would not have caught this.

# Policy, disclosure and ownership

Know your acceptable-use policy: approved tools, allowed data, banned uses and whom to ask. Disclose substantial AI help where people would expect to know and where rules require it, such as in academic work or client deliverables. You own AI-assisted work and its errors. Do not present synthetic people as real customers, and respect copyright and licences.

# Rolling out tools

A safe rollout uses enterprise accounts with sign-on and audit logs, fixes over-shared files first (assistants surface whatever users can open), scopes connectors per team, keeps write access off at first, adds approval for external sends, trains staff, and pilots with a small group before expanding. A usable approved tool is itself a control, because awkward tools push people towards personal accounts.

# Common mistakes

- Pasting restricted data into consumer tools, or removing only the name.
- Giving agents broad or admin access “to save time”.
- Trusting citations and figures because they look right.
- Relying on prompt wording to stop injection.
- Asking the model to check itself instead of verifying independently.
- Stopping checks after a run of good results.

# Check yourself

1. Which three ingredients make prompt injection dangerous? *Access to private data, exposure to untrusted content and a way to send data out.*
2. A sample of 50 outputs has 3 errors. How many errors are expected in 2,000? *About 120, from a 6% error rate.*
3. When is full agent autonomy reasonable? *Inside a sandbox with no access to real data or production systems.*

=== ai-tools-tech ===
# What this topic covers

*As of December 2026. Product names and features change; check each vendor’s documentation for what your licence includes.*

In technical fields AI tools are strongest at explaining, drafting, reviewing, converting and searching your own material, and weakest at exact numbers, physical judgement, rare edge cases and anything they cannot see or test. A dependable loop works everywhere: state the context and constraints, ask for one small piece, run or check it, read the result yourself, and feed back exact errors. This topic applies that loop to mechanical design, embedded C++, data engineering, React and machine learning.

# Mechanical design and simulation

SOLIDWORKS versions connected to the 3DEXPERIENCE platform include AI companions, such as **AURA**, which answers questions about a design and summarises documents, and **LEO**, aimed at design and simulation tasks, along with features such as generative drawings and command prediction, depending on licence. Simulation tools also offer **topology optimisation** (a topology study), a numerical method driven by your loads and constraints, not a language model. General assistants help with explanations, test plans, review checklists and API macros, which must be tested on copies.

**Worked example.** A steel cantilever, 0.5 m long, 20 mm wide and 40 mm tall, carries 1,000 N at its end with E = 200 GPa. I = 0.02 × 0.04³ / 12 = 1.067 × 10⁻⁷ m⁴, and δ = FL³ / (3EI) = 125 / 64,000 ≈ 1.95 mm. A simulation reporting 0.195 mm, exactly ten times less, points to an input error such as E entered as 2,000 GPa.

# C++ for mechatronics and embedded systems

Editor assistants help draft drivers from datasheet tables, explain build errors, write PC-side unit tests and review state machines. Embedded constraints are easy for them to miss: no heap or slow I/O in interrupts, `volatile` for hardware registers, fixed-width integers that wrap (a 16-bit counter goes from 65,535 to 0), and slow software floating point on chips without an FPU. Compile with warnings as errors, run static analysis, check every register value against the datasheet, measure timing on the target and test hardware under safe limits.

**Worked example.** For 1 kHz PWM with a 16 MHz clock, prescaler 64 and f = f_clk / (N × (TOP + 1)), TOP = 16,000,000 / 64,000 − 1 = 249. An assistant’s TOP = 250 gives about 996 Hz.

# Data engineering

Assistants write and explain SQL, generate tests and documentation, read query plans and draft pipeline code; dbt provides an official MCP server, and warehouses include natural-language-to-SQL features. Typical AI mistakes: joins on non-unique keys that duplicate rows, ignored nulls and time zones, invented columns, full refreshes where incremental loads would do, and unbounded `DELETE` or `UPDATE`. Use read-only roles, compare row counts, add uniqueness and not-null tests, and preview destructive statements with a matching `SELECT`. Rebuilding a 2 TB table daily scans about 100 times more than loading the 20 GB of new data.

# Frontend development with React

Developers use editor assistants, UI generators, design-to-code through Figma’s MCP server, and browser automation through the Playwright MCP server. Review for outdated patterns, missing effect dependencies, accessibility gaps such as clickable `div`s, missing list keys, and invented or look-alike packages. An effect that fetches orders for `userId` with an empty dependency list never reloads when the user changes; the fix is `[userId]` plus ignoring late responses.

# Machine learning and deep learning with Python

Notebook assistants such as Jupyter AI, model-hub search through Hugging Face’s MCP server, and editor assistants speed up loading, plotting, training loops and tracking code. The dangerous failures are silent: leakage, wrong metrics and shape bugs that still produce a number. Compare with a trivial baseline, split by time or group where rows are related, fit preprocessing and resampling on training data only, assert shapes and overfit a tiny batch. A fraud model at 98.5% accuracy on data with 1.5% fraud is no better than always predicting “not fraud”.

# Connecting servers safely

Connect only the MCP servers a task needs. A browser server reads untrusted pages and a code server can write, so together they create an injection path; keep merges behind tests and human review enforced by branch protection, and give database servers read-only, scoped roles.

# Common mistakes

- Trusting simulation results without a hand check.
- Running AI-written embedded code on hardware before static checks and datasheet review.
- Letting AI-written joins or deletes reach production unreviewed.
- Installing suggested packages without checking they exist and are genuine.
- Accepting high ML scores without a baseline or leakage check.
- Connecting every available server to every task.

# Check yourself

1. What TOP value gives 1 kHz with a 16 MHz clock and prescaler 64? *249.*
2. Why compare a 98.5%-accurate fraud model with a baseline? *Always predicting “not fraud” also scores 98.5% when 1.5% of cases are fraud.*
3. Why leave a code-hosting server disconnected when an agent only builds a component locally? *The task needs no repository writes, so the access adds risk without benefit.*

=== ai-tools-business ===
# What this topic covers

*As of December 2026. Product names, features and health regulations change and differ by country; follow your organisation’s approved tools and policies.*

Outside engineering, AI tools mostly help with writing, summarising, analysing, creating and automating. They appear in two ways: **built into the apps people already use**, such as office suites, spreadsheets, CRM, ad platforms and health record systems, and as **general assistants** with connectors. Built-in tools are often easier to approve because data stays in systems the organisation already trusts. The constant rule is that the tool drafts and a person who knows the subject checks and decides.

# AI and digital health for nurses

Nurses meet **ambient documentation** tools that draft notes from consultations (Microsoft Dragon Copilot is one example), early-warning alerts, remote monitoring, patient-education drafting and rostering forecasts. The nurse who signs a record is accountable for it. Patient data goes only into tools approved for it; general questions use de-identified text; recording needs consent.

**Worked example.** An order is 500 mg from a 250 mg in 5 mL solution. Volume = (500 ÷ 250) × 5 = 10 mL. An AI draft that says 2 mL is wrong by a factor of five, which is why medication calculations are always done and checked by qualified staff under local procedures.

# Judging clinical alerts

Alerts are judged by **sensitivity**, **specificity** and **positive predictive value**. For rare conditions, even good alerts produce many false alarms, leading to **alert fatigue**.

**Worked example.** On a ward with 1,000 patients a month and 2% sepsis, an alert with 90% sensitivity and specificity catches 18 of 20 cases but also fires for 98 of the 980 others. Only 18 of 116 alerts, about 16%, are true. Alerts therefore trigger a structured bedside check, and false alarms are recorded so the alert can be tuned locally. Questions to ask about any clinical tool: what it was tested on, how it performs locally, how errors are noticed, whether it is regulated as a device where that applies, and how it is monitored.

# Data analysis with AI

Analysts use **Copilot in Excel**, **Python in Excel**, **Gemini in Google Sheets**, **Copilot in Power BI** and assistants that run code on uploaded files. Always ask to see the formula, query or code. Typical errors are averaging averages, silent filtering, wrong joins, mixed periods or currencies, and causal claims from correlations. Two regions with 10 orders averaging 100 and 90 orders averaging 50 have an overall average of 5,500 / 100 = 55, not 75.

# AI-powered digital marketing

Marketers use content tools such as Canva’s Magic Studio, CRM features such as HubSpot’s Breeze, automated ad platforms such as Google Ads Performance Max and Meta Advantage+, plus research, SEO and analytics assistants. Cheap variants make **testing** essential: one main change per test, metric and sample size fixed in advance, a significance check, and attention to sign-ups and sales, not only clicks. Two headlines at 2.0% and 2.5% click-through on 10,000 views each show a 25% relative uplift with z ≈ 2.4, significant at the 5% level. Claims must be true and supportable, personal data needs consent, and synthetic people must never be passed off as real customers.

# AI productivity for business

Office suites include assistants such as **Microsoft 365 Copilot** and **Gemini in Google Workspace** for summaries, drafts, slides, meeting notes and search across files. They surface whatever a user can open, so over-shared files must be fixed before rollout. Meeting notes need consent, checking of names, numbers and decisions, and an owner and date for every action. A team of 20 that spends 10 instead of 30 minutes each on notes saves 400 minutes a week, counted honestly with the checking time.

# No-code automation with connectors

Platforms such as **Zapier**, **Make**, **Microsoft Power Automate** and **n8n** connect apps with triggers, AI steps and actions, and increasingly support MCP. Build safely: start read-only, add approval before anything leaves the company or moves money, add fallback branches that alert someone on unexpected AI output, log every run, use a service account and review flows regularly. If 0.4% of 500 monthly AI replies would upset a customer, that is 2 a month, so an approval step costing about 4 hours a month is worth it.

# Common mistakes

- Signing AI-drafted clinical notes without reading them.
- Treating alert accuracy figures as the chance an alert is right.
- Trusting spreadsheet answers without seeing the calculation.
- Picking ad winners by eye from many small tests.
- Enabling office assistants before fixing file permissions.
- Fully automating refunds or customer replies without approval or limits.

# Check yourself

1. What share of alerts are true cases with 2% prevalence and 90% sensitivity and specificity? *About 16%: 18 of 116.*
2. What is the overall average for 10 orders averaging 100 and 90 averaging 50? *55, weighting by order count.*
3. What should every action item in an AI meeting summary have? *An owner and a due date.*

=== ai-roles ===
# What this topic covers

*As of December 2026. Titles, demand and hiring practices vary by country and employer; check real job ads near you. No salary figures are given.*

Until about 2022, most AI jobs were about building models. Once capable foundation models became available through APIs and open weights, much of the work moved to building products and workflows on top of them. LinkedIn’s 2026 “Jobs on the Rise” list for the United States ranked **AI engineer** as the fastest-growing title and **AI consultant and strategist** among the fastest-growing as well. Classical ML roles remain essential for forecasting, fraud, ranking and other tabular problems; the new roles add to them rather than replace them.

# The new roles

| Role | Main work | Distinctive skills |
| --- | --- | --- |
| **AI engineer** | Products on foundation models: RAG, agents, evaluation | Software engineering, LLM APIs, retrieval, evaluation, cost control |
| **Agent engineer** | Multi-step agents with tools | Tool and MCP design, orchestration, guardrails, agent evaluation |
| **Forward-deployed engineer** | AI solutions built with a customer | Prototyping, integration, security reviews, communication |
| **AI product manager** | Which AI features to build and how to judge them | Evaluation sets, launch bars, guardrails, cost per use |
| **AI governance, risk and security** | Policies, inventories, risk assessments, red-teaming | Risk frameworks, regulation awareness, testing for misuse |
| **AI evaluation and training specialists** | Test sets, human review, expert examples | Domain expertise, careful judgement |
| **AI consultant, enablement or automation specialist** | Use cases, tool choice, workflows, training | Business analysis, change management, no-code automation |

Titles are messy: the same title can mean backend work with LLM APIs at one employer and fine-tuning at another. Read the responsibilities and interview process, and count skills across real ads.

**Worked example.** In 20 saved “AI engineer” ads, Python appears in 19 (95%), RAG in 14 (70%) and fine-tuning in 5 (25%). A candidate therefore prioritises retrieval and evaluation over fine-tuning.

# Why agents are hard

Agent steps multiply. Ten steps at 95% reliability succeed together only 0.95¹⁰ ≈ 60% of the time. Halving the steps gives about 77%, improving each to 98% gives about 82%, and both together give about 90%. Agent engineers raise reliability through fewer, better tools, checks after risky steps, retries and hand-offs to people, and prove it with evaluation sets.

# Measuring value

Forward-deployed engineers and product managers live by measurement. **Worked example:** an insurer’s 3,000 simple claims at 12 minutes each take 600 hours. With AI drafts reviewed in 5 minutes and 10% still handled manually, the work takes (2,700 × 5 + 300 × 12) / 60 = 285 hours, saving 315 hours a month. An AI PM sets a launch bar such as 85% correct on 200 real questions and no harmful answers; version 2 at 88% still waits until a harmful refund answer is fixed.

# Governance roles

Governance specialists keep an inventory of AI systems and score risks, for example likelihood times impact on 1 to 5 scales. Hiring screening at 3 × 5 = 15 needs formal review and human decisions; meeting notes at 3 × 1 = 3 need light controls. Recognised frameworks include the NIST AI Risk Management Framework and ISO/IEC 42001. These roles welcome compliance, audit, legal, quality and domain backgrounds.

# AI inside every job

Most people will keep their titles while their work absorbs AI tools: CAD companions for mechanical engineers, coding assistants for embedded and frontend developers, ambient documentation for nurses, analysis assistants for analysts, automated campaigns for marketers and office assistants for business staff. Safe, measured use is the advantage in every field, and a short case study with a measured result is stronger evidence than a certificate alone.

# Preparing

Pick a target from your interests, your existing knowledge and local demand. Compare its skills with yours, close the gaps with topics and one measured project, and prepare one story per interview round. With 10 hours a week for 12 weeks (120 hours), a sensible split is about 40 hours learning, 50 on the project, 20 on coding practice and 10 on write-up and mock interviews.

# Common mistakes

- Choosing by title rather than responsibilities.
- Learning every framework instead of closing specific gaps.
- Building demos without evaluation or measured results.
- Ignoring domain experience that makes you valuable in evaluation or governance.
- Claiming AI skill with general phrases instead of outcomes.

# Check yourself

1. What is the task success rate for 10 steps at 95% each? *About 60%, because 0.95¹⁰ ≈ 0.60.*
2. What does a forward-deployed engineer agree before building? *The baseline and the success measure, so the result is judged objectively.*
3. Which roles suit a nurse with ten years’ experience? *Clinical AI evaluation, clinical informatics or governance roles that use clinical judgement.*

=== ai-solidworks ===
*As of December 2026. Feature names come from the official SOLIDWORKS 2026 AI feature overview; availability depends on your version, licence and cloud services, so check the release notes for your installation.*

Mechanical design is gaining AI help in two places: inside the CAD tool, and around it in general assistants. Neither replaces the engineering judgement that decides whether a part is strong, stiff and makeable. AI tools are good at drafts (drawings, macros, rebuilt features) and weak at knowing whether a number is physically right, so every output needs a check.

# AI inside SOLIDWORKS

SOLIDWORKS Design includes **LEO**, an engineering virtual companion. Features listed for 2026 include:

| Feature | What it does |
| --- | --- |
| Automated Drawing Generation | Views, dimensions, annotations and sheet layout from a prompt |
| Natural Language Macro Generation | Writes a macro from a plain-language request and opens it in the editor |
| BREP-to-Parametric Conversion | Rebuilds imported STEP or IGES bodies as editable features |
| Automated Assembly Instructions | Step-by-step instructions with snapshots, exported to PDF |
| Change Impact Analysis | Shows which components a change affects before you make it |
| Sketch analysis and release checklists | Finds under- or over-defined sketch entities and checks models against a checklist |

The 3DEXPERIENCE platform also offers an assistant, **AURA**, that answers how-to questions and summarises information. Separately, SOLIDWORKS Simulation has offered **topology studies** for years. These remove material where it carries little load. That is numerical optimisation driven by your loads and fixtures, not a language model.

General assistants help around the CAD work: explaining warnings, drafting checklists and checking a set-up you describe. They cannot see your model, so state units, material, loads, fixtures and mesh settings precisely. Customer and export-controlled design data may only go into tools your company has approved for it.

# Hand calculations: the independent check

A simulation returns results even when an input is wrong; a textbook hand calculation gives an independent estimate. Work in one consistent system: **newtons, millimetres and MPa** (1 N/mm² = 1 MPa, and E = 200 GPa = 200,000 MPa).

Key formulas for a rectangular section of width b and height h (in the load direction):

- Second moment of area: I = b h³ / 12
- Bending stress: σ = M c / I, with c = h / 2
- Cantilever, end load F: M = F L at the support, tip deflection δ = F L³ / (3 E I)
- Simply supported, centre load: M = F L / 4, centre deflection δ = F L³ / (48 E I)
- Safety factor = allowable (often yield) strength / working stress

**Worked example 1: an aluminium cantilever.** L = 300 mm, b = 30 mm, h = 10 mm, F = 50 N, E = 70 GPa, yield 270 MPa.

1. I = 30 × 10³ / 12 = 2,500 mm⁴.
2. δ = 50 × 300³ / (3 × 70,000 × 2,500) = 1.35 × 10⁹ / 5.25 × 10⁸ ≈ **2.57 mm**.
3. M = 50 × 300 = 15,000 N·mm; σ = 15,000 × 5 / 2,500 = **30 MPa**.
4. Safety factor = 270 / 30 = **9**.

If the simulation reports 0.257 mm, exactly 10 times less, use scaling to find the error. Deflection is proportional to F and to 1/E, but to L³ and 1/h³. A factor of exactly 10 therefore points to the load or E, not a dimension: a length or height wrong by 10 gives a factor of 1,000. Typing E as 200 (meaning GPa) in an N–mm model makes deflection 1,000 times too large.

# Checking the simulation set-up

- **Material**: right alloy, right units, yield strength known.
- **Fixtures**: Fixed Geometry on whole bolt-hole faces is stiffer than real bolts, so it under-predicts deflection and creates artificial stress peaks.
- **Loads**: right size, direction and area; a point load creates infinite theoretical stress.
- **Linear static assumptions**: stresses below yield and small displacements. A result of 320 MPa in steel with 250 MPa yield is not valid; redesign or run a nonlinear study. Displacement of 45 mm on a 300 mm plate (15% of its length) needs the large displacement option or a nonlinear study.

# Mesh convergence and singularities

Finite element results depend on the mesh. Refine it, usually locally at the peak, and record the result each time. Once the last change is within a tolerance such as 2%, the result has converged.

**Worked example 2: two convergence studies.**

- A fillet gives 182, 201, 207 and 208 MPa. The changes are 19 / 201 ≈ 9.5%, 6 / 207 ≈ 2.9% and 1 / 208 ≈ 0.5%. The fourth mesh is converged at 2%.
- A sharp inside corner gives 240, 310, 420 and 590 MPa. The changes of 70, 110 and 170 MPa keep growing. This is a **singularity**: a perfectly sharp corner has unbounded theoretical stress. Model the real fillet radius, read stress a short distance away, or use a nominal stress times a stress concentration factor. A nominal 50 MPa with Kt = 2.4 gives a peak of 120 MPa.

# Macros and automation

Natural Language Macro Generation and general assistants can write SOLIDWORKS API macros, typically in VBA. Treat each one as untested code:

1. Describe the task precisely, including which files are affected.
2. Read the macro: what does it open, change and save?
3. Run it on a **copy** of a small sample set and check the results by hand.
4. Ask for error handling and a log, so failures are visible instead of silently saved.
5. Never rename or move part files in File Explorer. Assemblies store file references, so use SOLIDWORKS rename tools, Pack and Go or PDM.

# Topology studies

Set a goal (such as best stiffness to weight with a mass target), the real loads and fixtures, **preserved regions** for holes and mating faces, and manufacturing controls such as a pull direction or symmetry. A study on a 500 g bracket with a 40% reduction targets about 300 g. The raw result is a rough, jagged shape: re-model a clean, manufacturable part from it, then validate that geometry with a normal static study before proposing it.

# Common mistakes

- Trusting a converged-looking colour plot without a hand check.
- Mixing units, especially E in GPa inside an N–mm model.
- Reporting stress at a singularity or beyond yield from a linear study.
- Releasing an AI-generated drawing without checking critical dimensions, tolerances and the drafting standard.
- Running a generated macro on the production vault first.
- Uploading customer CAD to an unapproved public assistant.

# Check yourself

1. A cantilever section is turned so its height in the load direction doubles. What happens to tip deflection?
   *It falls to one eighth, because I grows with h³.*
2. Peak stress reads 300, 330, 336 MPa. Has it converged at a 2% tolerance?
   *Yes: the last change, 6 / 336 ≈ 1.8%, is within 2%, and the changes (30, then 6) are shrinking.*
3. Why is a topology study not a language model?
   *It is a numerical optimisation driven by the loads, fixtures and goals you set, not text prediction.*

=== ai-cpp-mechatronics ===
*As of December 2026. Tool names come from the vendors’ own pages; features change often and depend on your plan and version, so check the release notes before teaching a feature.*

Mechatronics code runs on small chips that drive motors, read sensors and must react on time. AI assistants are good at drafting drivers, explaining errors and writing tests. They are weak at the facts that live in one chip’s reference manual, and at timing they cannot measure. The working rule: the assistant drafts, the datasheet decides, and the bench proves it.

# AI tools for embedded C++ today

| Tool | What it does |
| --- | --- |
| Arduino AI Assistant | Experimental assistant in the browser-based Arduino Cloud Editor; it knows the selected board and suggests sketch code. Not in the desktop IDE. |
| STM32CubeMX | Generates pin, clock and peripheral start-up code for STM32 chips from a graphical set-up. Not AI: it is deterministic and the safest source of start-up code. |
| STM32 Sidekick | ST’s assistant, announced in 2026, for documentation questions and debugging help, with links to its sources. |
| STM32Cube AI Studio and ST Edge AI Core | Convert, check and deploy trained models to run on STM32 chips. |
| Editor coding assistants | Inline suggestions and chat in editors such as VS Code, with PlatformIO or vendor extensions. |

Give every request the **chip part number, clock speed, framework** (Arduino, HAL or bare registers) and **limits**: no heap after start-up, no exceptions, fixed-width types, a timing budget. Common AI mistakes are register bits from the wrong chip family, functions that do not exist, missing `volatile`, blocking calls inside interrupts and off-by-one timer values. Keep confidential firmware in approved tools only.

# Timers and PWM

A timer counts clock ticks from 0 up to a reload value, then starts again. On an STM32-style timer:

- f = f_clk / ((PSC + 1) × (ARR + 1))
- Duty cycle = CCR / (ARR + 1)

Both registers hold the value **minus one**. Check which clock feeds the timer in the reference manual, because it can differ from the main clock.

**Worked example 1: a servo signal.** A servo needs 50 Hz with a 1 to 2 ms pulse. With a 72 MHz timer clock, one period is 72,000,000 / 50 = 1,440,000 ticks, more than a 16-bit counter’s 65,536. Divide by 72 (PSC = 71), leaving 20,000 ticks (ARR = 19,999), so each tick is 1 µs. A 1.5 ms centre pulse needs CCR = 1,500. An assistant that writes PSC = 72 and ARR = 20,000 gives 72,000,000 / (73 × 20,001) ≈ 49.3 Hz.

# Integer types, overflow and wrap-around

- `int` is **16 bits** on 8-bit AVR boards: `300 * 200` overflows. Use `int32_t` and widen before multiplying.
- Signed overflow is undefined behaviour; unsigned values wrap (a `uint8_t` goes from 255 to 0).
- The 32-bit millisecond counter wraps after about **49.7 days**. Write time-outs as `now - start >= timeout` with unsigned values; never `now >= start + timeout`.
- Chips without a floating-point unit run `float` maths slowly; fixed-point integers are common in fast loops.

# Interrupts and shared data

Keep an interrupt service routine (ISR) short: read the hardware, store a value or set a flag, return. No `delay()`, serial printing or heap allocation. Mark shared variables `volatile` so the compiler re-reads them. `volatile` does not make access atomic: an 8-bit chip reads a 32-bit value one byte at a time, so copy it with interrupts briefly disabled.

# Sensors: ADC, encoders and buttons

- ADC voltage ≈ counts × V_ref / 2ⁿ. A 12-bit ADC at 3.3 V has 4,096 steps of about 0.8 mV.
- A quadrature encoder decoded on all edges gives 4 counts per line: a 500-line encoder gives 2,000 counts per revolution.
- Push buttons bounce for a few milliseconds; debounce before counting presses.

**Worked example 2: encoder speed.** 1,500 counts in 10 ms from a 2,000-count encoder: 150,000 counts/s ÷ 2,000 = 75 rev/s = **4,500 rpm**.

# Control loops

A PID loop runs at a fixed rate. The integral adds error × dt, and the derivative divides by dt, so the wrong dt scales both. Clamp the integral while the output is saturated (anti-windup), limit the output, and log setpoint, measurement and output to tune it.

# Testing and safety

1. Compile with warnings as errors and run static analysis; MISRA C++:2023 is the usual rule set for safety work.
2. Keep hardware calls behind a small interface and unit-test the logic on the PC with fakes.
3. Check every register and timer value against the reference manual and errata.
4. Measure timing on the target with a scope or logic analyser.
5. Run first on hardware with a current-limited supply, the load uncoupled and an emergency stop.

# Common mistakes

- Trusting a register name because the code compiles.
- Forgetting the minus one in PSC and ARR.
- Using `int` for values above 32,767 on AVR, or a `uint8_t` loop counter for more than 255 steps.
- Comparing `now >= start + timeout`.
- Slow work inside an ISR, or a shared flag without `volatile`.
- Passing a 7-bit I²C address to the STM32 HAL without shifting it left.
- Running new motor code at full power first.

# Check yourself

1. 72 MHz, PSC = 71, ARR = 999. What is the PWM frequency?
   *72,000,000 / (72 × 1,000) = 1 kHz.*
2. Why does `millis() - start >= timeout` survive the counter wrap?
   *Unsigned subtraction wraps the same way the counter does, so the difference is still the real elapsed time.*
3. Does `volatile` stop a torn read of a 32-bit variable on an 8-bit chip?
   *No. It forces fresh reads, but you still need a short critical section.*

=== ai-digital-health ===
*As of December 2026. Product features, health laws and local policies change and differ by country and organisation; always follow your organisation’s approved tools and policies. This topic teaches concepts and is not clinical guidance.*

AI is reaching nurses in four places: drafting documentation, raising alerts, watching patients at home and helping with education and wording. In every case the tool drafts or flags, and the nurse decides. The skills that matter are reviewing drafts carefully, reading alert numbers correctly and keeping patient data where it belongs.

# AI in nursing today

| Use | What it does | The nurse’s job |
| --- | --- | --- |
| Ambient documentation | Listens to the care conversation and drafts flowsheet entries and notes | Get consent, review, correct and sign |
| Early-warning scores and alerts | Flag patients who may be deteriorating | Assess the patient and escalate |
| Remote monitoring | Home devices send vital signs to a care team | Review readings, follow up gaps |
| General assistants | Explain terms, draft education material | Use approved tools, check against guidance |

One example: Microsoft’s Dragon Copilot experience for nurses works inside Epic Rover. It turns a recorded conversation into draft flowsheet entries, such as vital signs, intake and output, and assessments, for the nurse to review. Patient consent rules apply before recording.

# Reviewing ambient drafts

Speech-to-note tools make a few typical errors: **dropped negations** (“no chest pain” becomes “chest pain”), wrong numbers or units, details attributed to the wrong person, and **omissions**. Read every entry before signing; once signed, it is your record. Even 98% accuracy means about 1 error in 50 entries.

# Reading alert numbers

For any alert, count four boxes: true alerts (TP), false alarms (FP), misses (FN) and correct silences (TN).

- Sensitivity = TP / (TP + FN): the share of real cases caught
- Specificity = TN / (TN + FP): the share of well patients left alone
- PPV = TP / (TP + FP): the chance an alert is a real case
- Alerts per true case = (TP + FP) / TP

**Worked example 1: a ward alert.** 300 alerts fired; 30 were real. 20 deteriorations had no alert. Sensitivity = 30 / 50 = 60%; PPV = 30 / 300 = 10%; a nurse answers 10 alerts for each real case.

**Worked example 2: why rare means many false alarms.** Sensitivity and specificity are both 90%, and deterioration affects 1% of 10,000 patient-shifts. Of 100 real cases, 90 are caught. Of 9,900 well patients, 990 get a false alarm. PPV = 90 / 1,080 ≈ 8%. The same alert on a sicker ward would have a much higher PPV.

A stricter threshold gives fewer false alarms but more misses. **Alert fatigue** sets in when most alerts are false, and real ones get overridden.

# Early warning and remote monitoring

Rules-based scores such as **NEWS2** add fixed points for respiration rate, oxygen saturation, oxygen use, blood pressure, pulse, consciousness and temperature; an aggregate of 5 or more calls for an urgent response and 7 or more for an emergency response. Machine-learning deterioration models are different: they must be validated on local patients. An external study of a widely used proprietary sepsis model found it missed about two-thirds of cases at one hospital (JAMA Internal Medicine, 2021). AUC shows how well a model ranks patients; it does not tell you the PPV on your ward.

In remote monitoring, treat **missing readings** as a signal, group repeat readings into one episode, and remember that some pulse oximeters **overestimate** oxygen saturation in people with darker skin.

# Privacy and de-identification

Identifiable health data may only go into tools approved for it, under laws such as HIPAA in the US or GDPR in Europe. Removing the name is not enough: record numbers, dates, places and rare details can still identify someone. For a general question, ask in general terms.

# Education and wording

Assistants can simplify leaflets and explain terms. Check every statement against approved guidance, keep language plain, have translations checked by a qualified person and use teach-back with the patient.

# Common mistakes

- Signing an ambient draft without reading it.
- Reading a high sensitivity as “most alerts are real”.
- Trusting a vendor’s figures without local validation.
- Ignoring a patient who has stopped sending readings.
- Pasting a note with dates and record numbers into a public chatbot.

# Check yourself

1. 200 alerts, 20 real. What is the PPV?
   *20 / 200 = 10%.*
2. Why can the same alert have a lower PPV on a different ward?
   *If deterioration is rarer there, false alarms make up a bigger share of alerts.*
3. Is removing the patient’s name enough before asking a public chatbot?
   *No. Dates, numbers, places and rare details can still identify them; use approved tools.*

=== ai-data-engineering ===
*As of December 2026. Product features change often and depend on your plan and settings; check each vendor’s current documentation before teaching a feature.*

Data engineers use AI tools to draft SQL, models, tests and documentation, and to explain errors and query plans. The output often runs without errors but answers a different question: a join that duplicates rows, a filter that drops NULLs, a date in the wrong time zone. The working rule: give the assistant the schema, review for grain and keys, and prove the result with tests and reconciliation.

# AI tools in the data stack

| Where | Examples | Typical use |
| --- | --- | --- |
| Warehouse assistants | Snowflake Cortex, Databricks Assistant, Gemini in BigQuery | Draft and explain SQL, natural-language questions over tables |
| Transformation tools | dbt, with its official MCP server | Let assistants read models, lineage and metrics |
| Editor assistants | Coding assistants in VS Code and notebooks | Pipeline code, tests, refactoring |
| Agents with tools | Assistants connected through MCP servers | Run approved queries and report results |

Give every request the **tables, columns, keys, grain and SQL dialect**. Without them, assistants invent plausible column names.

# Grain, joins and fan-out

The **grain** is what one row represents. Joining to a table whose key is not unique multiplies rows (**fan-out**) and inflates every sum.

- Fan-out = joined rows ÷ left rows; it should be 1 for a lookup join.
- Check row counts before and after each join and add **unique** tests on dimension keys.
- For slowly changing dimensions, join on the key **and** the date range.
- Do not hide fan-out with `SELECT DISTINCT`; fix the key or aggregate first.

**Worked example 1: inflated revenue.** Orders keys [101, 102, 102, 103]; customers keys [101, 102, 102, 103] because customer 102 has two rows. The LEFT JOIN returns 1 + 2 + 2 + 1 = **6** rows, a fan-out of 1.5, and both orders for 102 are counted twice.

# NULLs, types and time zones

- Any comparison with NULL is unknown: `WHERE status <> 'cancelled'` also drops rows with NULL status.
- `COUNT(*)` counts rows; `COUNT(column)` skips NULLs.
- Truncate timestamps to dates **after** converting to the business time zone.
- Watch implicit casts, such as text dates sorting as text.

# Incremental loads

Full refreshes are simple but costly: rebuilding 2 TB daily to add 20 GB scans about **100 times** more data. An incremental load stores a **watermark** (the latest `updated_at` loaded) and reads only newer rows.

- Add a **look-back** window for late-arriving rows.
- Deduplicate each batch to the latest version per key.
- **Merge** on a unique key so re-read rows update instead of duplicating.
- Keep a backfill or full-refresh path and reconcile counts with the source.

**Worked example 2: a look-back.** Watermark 10:00, 1-hour look-back, rows at 08:00, 09:45, 10:30 and 11:00 (the last two for the same id). The load reads from 09:00: the 09:45 row and the latest version of the repeated id. The new watermark is 11:00.

# Tests and reconciliation

| Test | Catches |
| --- | --- |
| unique, not_null | Duplicated or missing keys |
| relationships | Orders without a matching customer |
| accepted values or ranges | Impossible statuses or amounts |
| freshness and row volume | Stale or missing loads |
| reconciliation | Counts and totals that differ from the source or old version |

Passing tests only prove what the tests check. When numbers move after a change, add the test that would have caught it.

# Safe access

- Assistants and MCP servers use a **read-only role** limited to the schemas they need.
- Credentials live in a secret store or environment variables, never in prompts or code.
- Preview every `DELETE` or `UPDATE` with a `SELECT` using the same `WHERE`; require review or approval for writes.
- Set query cost limits and keep logs. Prompt injection is limited by what the role can do.
- For natural-language questions, a semantic layer with defined metrics keeps answers consistent.

# Common mistakes

- Summing after a one-to-many join.
- Fixing duplicates with `DISTINCT` instead of the key.
- Forgetting NULLs in filters and counts.
- Grouping UTC timestamps by local business day.
- Full refreshes of large tables every run.
- Giving an agent the admin role.

# Check yourself

1. Orders keys [1, 2, 3, 4], customers keys [1, 2, 2, 2, 3]. What is the fan-out?
   *1 + 3 + 1 + 1 = 6 rows; 6 / 4 = 1.5.*
2. Why does `WHERE status <> 'cancelled'` drop NULL statuses?
   *A comparison with NULL is unknown, and WHERE keeps only TRUE rows.*
3. What stops a re-read late row from being loaded twice?
   *Deduplicating the batch and merging on a unique key.*

=== ai-data-analysis ===
*As of December 2026. Spreadsheet and BI features change quickly; Microsoft, for example, retired the preview COPILOT() cell function in Excel in September 2026, and Copilot help continues in the side pane. Check current documentation before teaching a feature.*

Analysts use AI to draft formulas, pivot tables, charts and summaries in minutes. The risk is not that the output looks wrong; it is that it looks right. A total from the wrong range, an average of averages or a confident “because” can slip into a report. The working rule: ask to see the calculation, recompute key figures, and keep conclusions to what the data supports.

# AI tools for analysts

| Where | Examples | Typical use |
| --- | --- | --- |
| Spreadsheets | Copilot in Excel, Gemini in Google Sheets | Formulas, pivot tables, charts, cleaning, summaries |
| BI tools | Copilot in Power BI, Tableau’s AI assistants | Questions over a data model, visuals, report summaries |
| General assistants | Chat assistants with file analysis | Exploring a file, drafting analysis code |
| Notebooks | Coding assistants in notebooks | Python or R analysis code |

Upload data only to tools your organisation approves for that class of data. Use anonymised or aggregated data where you can.

# Ask for the calculation, then recompute

- Ask which **range, filters and formula** produced each number.
- Recompute key figures with your own formula or pivot table.
- If totals differ, compare the rows each method included: hidden rows, filters, trailing spaces such as “North ” vs “North”, numbers stored as text, duplicates.

# Do not average averages

When groups have different sizes, the overall rate is **pooled**: total successes ÷ total attempts. A plain average of the group rates gives a tiny group as much weight as a huge one.

**Worked example 1: two stores.** Store A converts 90 of 100 visitors (90%); store B converts 1 of 10 (10%). The average of the rates is 50%, but the overall rate is 91 / 110 ≈ **83%**.

The same applies to averages: delivery time 3 days for 900 orders and 6 days for 100 orders gives (900 × 3 + 100 × 6) / 1,000 = **3.3 days**, not 4.5.

# Simpson’s paradox

An option can win in every group and still lose overall when the groups differ in size or difficulty.

**Worked example 2: kidney stone treatments.** In a well-known medical study, treatment A succeeded in 81 of 87 small stones (93%) and 192 of 263 large stones (73%). Treatment B succeeded in 234 of 270 small (87%) and 55 of 80 large (69%). A wins both groups, but overall A is 273 / 350 = 78% and B is 289 / 350 ≈ 83%, because A was used more on the harder large stones. Always break results down by the main segments.

# Correlation is not causation

Two things moving together may share a cause (hot weather drives both ice cream sales and sunburn), the cause may run the other way, or both may simply trend upwards. Customers who got a discount may churn more because discounts went to customers already at risk. To claim a cause, use a randomised **A/B test** with a metric and sample size agreed in advance; otherwise say “associated with”.

# Reading changes honestly

- Percentage change = (new − old) ÷ old. 200 → 250 is +25%.
- Distinguish **percentage points** (2.0% → 2.4% is +0.4 points) from **relative lift** (+20%).
- Compare like with like: year on year for seasonal businesses.
- Report the median as well as the mean when a few large values pull the mean up.
- Show counts: a rise from 4.1 to 4.3 on 12 responses may be chance.
- Bar charts start at zero.

# Common mistakes

- Pasting an assistant’s total into a report without recomputing it.
- Averaging rates from groups of different sizes.
- Reporting an AI-added “because” the data does not show.
- Comparing December with November in a seasonal business.
- Uploading customer or payroll data to an unapproved tool.

# Check yourself

1. Regions convert 20%, 40% and 60% with 1,000, 100 and 100 visitors. What is the overall rate?
   *(200 + 40 + 60) / 1,200 = 25%.*
2. Click-through goes from 2.0% to 2.4%. Give the absolute and relative change.
   *+0.4 percentage points; +20% relative.*
3. App users spend 30% more. Can you say the app causes it?
   *No. Heavy spenders may be more likely to install it; you need a controlled test.*

=== ai-marketing ===
*As of December 2026. Platform features, advertising rules and privacy laws change and differ by country; check current platform policies and get legal advice for regulated products. This topic teaches concepts, not legal advice.*

Marketing teams use AI at every step: drafting copy and images, running automated campaigns, segmenting contacts and writing follow-ups. AI makes it cheap to produce many variants; it does not make any of them true, legal or effective. The working rule: keep claims true and people real, use consented data, and let a planned test decide which version wins.

# AI tools in marketing

| Area | Examples | What it does |
| --- | --- | --- |
| Content | Canva Magic Studio, Adobe Firefly, chat assistants | Draft copy, images and variants |
| Automated campaigns | Google’s Performance Max, Meta’s Advantage+ | Automate bidding, placement and asset mixes towards your goal |
| CRM and email | HubSpot Breeze, Salesforce Agentforce | Segment contacts, draft emails, run agents |
| Analytics | BI and analytics assistants | Summarise results, suggest tests |

You still own the goal, budget, brand, claims and data.

# The numbers behind a campaign

- CTR = clicks ÷ impressions
- CPC = spend ÷ clicks
- CPA = spend ÷ conversions
- ROAS = revenue ÷ spend
- Break-even ROAS = 1 ÷ gross margin

**Worked example 1: is ROAS 4 good?** Spend 500, 100,000 impressions, 2,000 clicks, 50 sales worth 2,000. CTR = 2%, CPC = 0.25, CPA = 10, ROAS = 4. With a 25% gross margin, break-even ROAS is 1 / 0.25 = 4, so the campaign only breaks even. With 20% margin it loses money.

Platform reports credit ads with sales that might have happened anyway, especially brand searches. A **holdout test**, where a random region or audience sees no ads, measures the **incremental** effect.

# A/B testing AI-written variants

1. Choose one primary metric, such as purchases, before starting.
2. Work out the sample size and duration in advance; do not stop early when it looks good.
3. Randomly split the audience at the same time.
4. Compare with a two-proportion test and report the lift with uncertainty.
5. When testing many variants, expect some false winners: correct for it or confirm in a second test.

**Worked example 2: same lift, different evidence.** Subject line A converts 2.0% and B 2.5%: a 25% lift. With 10,000 recipients each, z ≈ 2.38, above 1.96: significant. With 1,000 each, z ≈ 0.75: the difference could be chance.

# Honest claims and real people

- Every claim needs evidence, whoever wrote it. AI often adds “proven”, “best” or features the product does not have.
- No fake reviews, testimonials or invented customers. The US FTC’s 2024 rule, for example, bans fake reviews, including AI-generated ones.
- Disclose sponsored content. The EU AI Act requires disclosure of deepfakes, realistic AI-generated or manipulated images of people or events, from August 2026, with some exceptions.
- Use image tools whose licences cover commercial use, and avoid close imitation of an artist or brand.

# Data and targeting

- Use consented data only, the minimum needed, in approved tools, in line with laws such as GDPR.
- Respect unsubscribes in every tool, including agents.
- Avoid targeting that could discriminate, especially for housing, jobs or credit, where laws and platform policies restrict it.
- CRM agents that send email need approval steps, sending limits and suppression lists.

# Common mistakes

- Judging AI-optimised campaigns on clicks instead of profit.
- Calling a winner from a small or stopped-early test.
- Publishing AI copy with unsupported claims.
- Using AI-generated “customers” in testimonials.
- Pasting the customer list into an unapproved chatbot.

# Check yourself

1. Spend 500, conversions 50, revenue 2,000. What are CPA and ROAS?
   *CPA = 10; ROAS = 4.*
2. A product has a 20% margin. What is break-even ROAS?
   *1 / 0.2 = 5.*
3. Why is a 25% lift on 1,000 recipients per group not enough?
   *The standard error is large; z ≈ 0.75, so the difference could be chance.*

=== ai-business-productivity ===
*As of December 2026. Product names, features and licensing change often; check what your organisation has approved. Recording, monitoring and data rules differ by country; follow your company policy and get legal advice where needed.*

Office work is full of drafting, summarising, searching and copying between systems. AI assistants and no-code automations can take much of that load, but only if the output is checked, data stays in approved tools, and the time saved is measured honestly, including the time spent reviewing.

# The tools

| Area | Examples | Typical use |
| --- | --- | --- |
| Office-suite assistants | Microsoft 365 Copilot, Gemini in Google Workspace | Draft documents, emails and slides; summarise threads; search across files |
| Meeting notes | Teams and Google Meet note-taking, Zoom AI Companion | Transcripts, summaries and action lists |
| Research on your files | NotebookLM, assistants with file upload | Answers grounded in sources you choose |
| No-code automation | Power Automate, Zapier, Make, n8n | Triggers, AI steps and actions across apps |

# Getting good output

Give the assistant:

- the **goal** and **audience**
- the **source files**, so answers are grounded and checkable
- the **format** and length
- any rules: tone, terms to avoid, what not to promise

Then check the parts that matter: names, numbers, dates, decisions and commitments. For spreadsheet formulas, test on rows you can work out by hand, including blanks.

# Permissions and data

Office assistants respect existing permissions: they can surface anything the user can open. Over-shared folders, such as HR or salary files open to everyone, become easy to find. Fix sharing and apply sensitivity labels **before** rollout. Paste confidential data only into approved tools.

# Meetings

1. Tell attendees and get consent where required before recording.
2. Check the summary: suggestions can become “commitments”, and names can be wrong.
3. Give every action an **owner** and a **due date**.
4. Share only with the right people; keep sensitive discussions out.

# No-code automation with an AI step

A safe flow:

1. **Trigger**: a new invoice, form or email.
2. **AI step**: extract or classify, returning **structured output** (fixed fields, such as JSON).
3. **Validate**: required fields, ranges, known parties, confidence.
4. **Route by risk**: auto for clean, low-risk items; review for unclear ones; approval for high-value ones; an exception queue for broken ones.
5. **Act** using a **service account** with only the access it needs.
6. **Log** every run and **alert** on unexpected output.

Confidence measures how sure the model is about what it read, not whether the item is legitimate. Business rules, such as a known vendor and a matching purchase order, catch fraud that confident reading never will.

**Worked example 1: errors at volume.** An AI step is 98% accurate in testing and handles 2,000 invoices a month. Expect about 40 errors a month, probably more on messy real data, so the review queue must be staffed.

# Measuring time saved honestly

**Net saving per task = before − (draft + review + error_rate × fix)**

**Break-even error rate = (before − draft − review) ÷ fix**

**Worked example 2: notes versus emails.**

| Task | Before | Draft | Review | Errors × fix | Net |
| --- | --- | --- | --- | --- | --- |
| Meeting notes | 30 | 2 | 8 | 10% × 20 = 2 | **+18** |
| Email replies | 6 | 1 | 3 | 30% × 10 = 3 | **−1** |

The email assistant costs time: it only saves time while fewer than (6 − 1 − 3) / 10 = 20% of drafts need fixing. Across a team of 20 saving 18 minutes on one meeting a week each, the saving is 360 minutes, or 6 hours, a week.

Self-reported savings usually overstate real gains. Compare against a baseline on real work, and track quality: errors, rework and complaints.

# Rolling out to a company

1. Fix permissions and set policies on tools and data.
2. Pilot with a few teams and champions.
3. Measure against a baseline, including review time and quality.
4. Train by role with real examples.
5. Scale licences to the teams that benefit; review incidents and usage regularly.

Uses that judge or monitor employees, such as ranking staff from their emails, need legal, privacy and HR review first; the EU AI Act treats many such uses as high-risk.

# Common mistakes

- Turning on assistants before fixing over-shared files.
- Sending AI-drafted messages to customers without review.
- Free-text AI output feeding the next step of a flow.
- Running flows under a personal or admin account.
- Counting draft time saved and ignoring review and fixing.

# Check yourself

1. Before 20, draft 2, review 6, 25% need an 8-minute fix. What is the net saving?
   *20 − (2 + 6 + 2) = 10 minutes.*
2. In that case, what is the break-even error rate?
   *(20 − 2 − 6) / 8 = 1.5, so it saves time even if every draft needs fixing.*
3. Why is high AI confidence not enough to auto-pay an invoice?
   *Confidence measures reading, not legitimacy: a fake vendor’s invoice can be read perfectly.*

=== ai-react-frontend ===
*As of December 2026. Tools, React versions and best practices change quickly; check current documentation and your team’s approved tools.*

AI writes a lot of frontend code now: components, styles, tests and whole pages from a prompt or a design. It is fast, and it makes the same mistakes again and again: effects with wrong dependencies, missing keys, clickable `div`s, low-contrast text, risky HTML and packages that do not exist. Your job moves from typing the code to giving good context, reviewing it and proving it works in a real browser.

# The tools

| Area | Examples | Typical use |
| --- | --- | --- |
| Editor assistants and coding agents | GitHub Copilot, Cursor, Claude Code | Write, refactor and test components across files |
| UI generators | v0 | Draft React components and styling from a prompt |
| Design to code | Figma’s MCP server | Give the agent layout, styles and components from the design |
| Browser automation | Playwright MCP server | Let an agent open pages, click, read results and take screenshots |

Give context: the React version, framework, libraries, design system and conventions, ideally in a project instructions file.

# Review checklist for generated React code

- **Effects**: correct dependency list, cleanup, and ignoring or aborting late responses. Often a query library or the framework’s data loading is better than a hand-written effect.
- **Lists**: a stable, unique `key` from the data, not the array index when items can move.
- **Accessibility**: real `<button>`s and links, a `<label>` for every input, alt text, headings in order, focus management in dialogs, contrast.
- **Security**: no `dangerouslySetInnerHTML` with user content unless sanitised; no secrets in client code, because everything in the bundle, including client environment variables, is public.
- **Dependencies**: does each new package exist, is it the real one, and do we need it?
- **Tests**: behaviour that users see, queried by role and text, not only snapshots.

**Worked example 1: the stale user.** An effect fetches orders for `userId` with `[]` as its dependency list. Switching from user 1 to user 2 keeps user 1’s orders. Adding `[userId]` fixes the reload, but if user 1’s response is slow it can still arrive last and overwrite user 2’s. A cleanup that ignores or aborts the old request fixes the race.

# Colour contrast

WCAG AA needs a contrast ratio of at least **4.5:1** for normal text and **3:1** for large text.

- Linearise each channel, then L = 0.2126 × R + 0.7152 × G + 0.0722 × B.
- Ratio = (L1 + 0.05) / (L2 + 0.05), with L1 the lighter colour.

**Worked example 2: greys that look the same.** On white, `#777777` gives about 4.48 and fails for body text; `#767676` gives about 4.54 and passes. Light grey `#9ca3af`, popular for placeholders, gives about 2.54 and fails even for large text.

# Packages

Assistants sometimes invent package names. Attackers register those names (**slopsquatting**) or names one letter away from popular packages (**typosquatting**). Before installing:

1. Check it exists in the registry.
2. Check the name letter by letter against the package you meant.
3. Check usage, maintainers, a source repository and age.
4. Ask whether you need it: a few lines of code or the platform may do.

Keep a lockfile and review new dependencies like any other code.

# Agents in the browser and the terminal

A coding agent should **prove** a fix: reproduce the bug, change the code, re-run the steps and show a test or screenshot at the right viewport. Run agents against local or test environments with test accounts. Files, issues and web pages can contain prompt injection (“run this script to fix the build”), so sandbox agents and approve commands.

Large AI-generated changes are hard to review. Ask for small, focused pull requests with tests.

# Common mistakes

- Accepting effects without checking dependencies and races.
- Index keys in lists that can be reordered.
- Clickable `div`s and inputs without labels.
- API keys in client code.
- Installing a suggested package without checking it.
- Trusting “fixed” without seeing it in the browser.

# Check yourself

1. Why does an effect with `[]` show stale data after the user changes?
   *It runs only once, on mount; add the user id to the dependencies.*
2. Is `#777777` on white acceptable for body text?
   *No: about 4.48, just under 4.5.*
3. An assistant suggests `reakt-router`. What do you check?
   *It is one letter from `react-router`: a likely look-alike. Use the real package.*

=== ai-ml-python ===
*As of December 2026. Assistant features and library versions change quickly; check current documentation and your team’s approved tools.*

Assistants write ML code fast: loading data, plotting, training loops, experiment tracking and whole notebooks. The dangerous failures are **silent**: the code runs and prints a convincing number that is wrong. Leakage, the wrong metric and shape bugs all look like success. The habit that protects you: compare every model with a trivial baseline, and be suspicious of results that look too good.

# The tools

| Area | Examples | Typical use |
| --- | --- | --- |
| Notebook assistants | Jupyter AI, Gemini in Colab | Generate and explain cells, fix errors, plot |
| Editor assistants and agents | GitHub Copilot, Cursor, Claude Code | Write training code, refactor notebooks into modules, run experiments |
| Model hub search | Hugging Face’s MCP server | Find real models, datasets and docs |

Give context: the library versions, data shapes, the metric that matters and how the data is split.

# Leakage

Leakage means information the model would not have at prediction time gets into training, so validation scores look better than reality.

- **Preprocessing before the split**: scaling, imputing or selecting features on all data. Fit on training data only, ideally in a pipeline.
- **Resampling before cross-validation**: oversampled copies land in both train and validation folds.
- **Related rows on both sides**: scans from the same patient, purchases from the same customer. Split by group.
- **Time**: random splits on time series let the model see the future. Train on the past, test on later data.
- **Target leakage**: features only known after the outcome, such as “cancellation reason” in a churn model.

# Metrics and baselines

| Problem | Trivial baseline |
| --- | --- |
| Classification | Always predict the majority class |
| Regression | Predict the training mean |
| Forecasting | Last value, or the same day last week |

**Worked example 1: 95% accuracy that means nothing.** 95 negatives and 5 positives. A model that always predicts 0 gets 0.95 accuracy, the same as the majority baseline, and 0.0 recall: it finds no positives. On imbalanced data, look at recall, precision, F1 or PR AUC.

Compare models over several seeds or folds: a 0.01 difference from one run may be noise. Tune on validation data or cross-validation, and use the test set once, at the end.

# Shape and training bugs

**Worked example 2: broadcasting.** Targets have shape `(3,)` and predictions `(3, 1)`. `y_true - y_pred` becomes a `(3, 3)` matrix, and `np.mean((y_true - y_pred) ** 2)` returns about 1.33 for perfect predictions instead of 0. Flatten both and assert the shapes match.

Common PyTorch slips in generated code:

- softmax before `nn.CrossEntropyLoss`, which expects raw logits
- no `optimizer.zero_grad()`, so gradients add up across steps
- no `model.eval()` and `torch.no_grad()` during evaluation
- wrong label dtype or shape for the loss

Sanity checks: assert shapes, check the starting loss is about what you expect, and **overfit one small batch**: if the loss will not go near zero, the model or loop is broken.

# Reproducible work with assistants

- Restart and run all before trusting a notebook; out-of-order cells hide state.
- Move important logic into functions or modules with tests.
- Pin the environment; record data versions and seeds.
- Track every experiment: code version, parameters, metrics.
- When an agent runs many experiments, fix the evaluation script, hide the test set and confirm the best run yourself: the maximum of 50 noisy scores overstates performance.

# Pretrained models from the hub

Check the licence, the model card (training data, limits), and performance on **your** held-out data against a simple baseline, plus size, latency and cost.

# Common mistakes

- Celebrating accuracy on imbalanced data.
- Scaling or oversampling before the split.
- Random splits on time series or grouped data.
- Trusting a number without checking shapes.
- Picking the best of many runs and reporting it as the expected score.

# Check yourself

1. 98.5% accuracy on data with 1.5% fraud. Good?
   *Only if it beats 98.5%, the majority baseline; check recall and precision.*
2. Why does scaling before the split leak?
   *The scaler’s mean and spread include the test data.*
3. Predictions shape `(n, 1)`, targets `(n,)`. What happens in the loss?
   *Broadcasting to `(n, n)` gives a wrong number with no error.*
