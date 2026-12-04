=== agent-arch ===
# What an agent is

An LLM in a loop with tools. The model decides the next action, your code runs it, the result goes back to the model, and this repeats until the task is done.

```python
messages = [system, user_task]
for step in range(MAX_STEPS):
    reply = llm(messages, tools)
    if not reply.tool_calls:
        return reply.text                      # final answer
    messages.append(reply)                     # keep the request in the history
    for call in reply.tool_calls:
        result = run_tool(call)                # validate, execute, catch errors
        messages.append(tool_result(call, result))
```

Notice what lives where. The **model** chooses actions. **Your code** owns everything else: the message list, which tools exist, whether a call is allowed, how errors are reported, and when the loop stops.

# An agent run, worked through

Task: "How much did customer 42 spend last month, and is it above their average?"

| Step | Model output | Your code |
| --- | --- | --- |
| 1 | call `get_orders(42, "2025-10")` | returns 120, 80, 200 |
| 2 | call `get_monthly_average(42)` | returns 250 |
| 3 | final answer | shown to the user |

Answer: 400, which is 150 (60%) above the average. Three model calls, two tool calls, and nobody scripted the order of the steps.

# Workflow or agent?

| | Workflow | Agent |
| --- | --- | --- |
| Control | Your code decides the steps | The model decides |
| Best for | Known, repeatable processes | Open-ended tasks |
| Cost and latency | Lower, predictable | Higher, variable |
| Debugging | Easy | Harder |

Common workflow patterns: **prompt chaining** (step after step), **routing** (classify, then hand to the right prompt), **parallel calls** (independent pieces at once) and **evaluator-optimiser** loops (one call writes, another critiques).

A quick test: if you can write the steps on a whiteboard before seeing the input, build a workflow. "Translate 2,000 product descriptions" is a loop. "Find out why order 7781 never arrived and fix it" is an agent, because each next step depends on what the last lookup found.

# Reasoning patterns

- **ReAct:** thought, action, observation, repeated. Adapts to surprises; spends tokens on every step.
- **Plan and execute:** write a plan first, then carry it out; replan on failure. Cheaper on long, predictable tasks, and the plan can be shown to a person.
- **Reflection:** the model critiques and revises its own output. Catches errors, costs extra calls.
- **Native tool calling:** structured calls from the API, no text parsing.

# Memory

- **Short-term:** the context window. Trim, summarise or compact old turns.
- **Working:** a scratchpad or task file for long jobs, with key facts kept as structured fields.
- **Long-term:** an external store (database, files, vector index) with retrieval.

Budgeting the window, worked through: 32,000 tokens, minus 2,000 for the system prompt, 3,000 for tool definitions and 2,000 reserved for the answer, leaves 25,000. At 1,500 tokens per turn, about 16 turns fit. Shrinking tool results to 300 tokens makes each turn 700 tokens and about 35 turns fit.

Decide what to write, when, and how to keep it correct. Never store secrets, and do not let one user’s claims become shared memory without checks.

# State and the cost of history

The model is stateless: every step resends the whole message list. Starting at 2,000 tokens and adding 1,000 per step, 10 steps send 65,000 input tokens in total, although only 11,000 distinct tokens were written. Caching the unchanging prefix and shrinking old tool results are the main defences.

# Tools

- Few, clearly named, with precise descriptions and schemas.
- Say when to use each tool **and when not to**, naming the alternative.
- Return concise results and helpful error messages.
- Prefer one well-designed tool over many overlapping ones.

A bad description: "search: searches stuff". A good one names the object, the inputs with examples, the allowed values and the boundary with neighbouring tools.

# Limits and stop conditions

Cap steps, time and spend. Detect loops, such as the same call with the same arguments twice in a row. Checkpoint long tasks. Before accepting "done", check the goal in code where possible.

# Common mistakes

- **Swallowed errors:** an exception becomes an empty string and the model invents a result.
- **Missing request:** the tool result is appended without the assistant message that asked for it.
- **Huge results:** one tool dumps tens of thousands of tokens and the instructions lose focus.
- **Look-alike tools:** two tools with near-identical descriptions.
- Reaching for an agent when a workflow would do.

When an agent misbehaves, read the trace first. Fix the tool description, then the tool result, then the prompt, and only then blame the model.

# Check yourself

- What does your code own in the agent loop? *The history, the tools, validation, errors and stopping.*
- Why is plan-and-execute cheaper on predictable tasks? *It plans once instead of reasoning before every step.*
- An agent says "done" but nothing changed. What was missing? *A goal check on the final state.*

=== agent-prod ===
# From demo to product

A demo agent works once. A production agent must work reliably, safely and at a known cost, thousands of times a day, with timeouts, rate limits, strange inputs and hostile users. The job is to make failure rare, contained and visible.

# Reliability

- **Validate** tool arguments against the schema; return errors to the model so it can correct itself.
- **Retry** transient failures with capped, exponential back-off and jitter. Retry side effects only if they are idempotent.
- **Timeouts** on every tool.
- **Circuit breakers** for dependencies that are down, with a fallback.
- **Checkpoints** so a long task can resume.
- Step, time and budget limits, and a kill switch.

Reliability compounds: 95% per step is about 36% over 20 steps. Fewer model-decided steps and early checks matter more than a cleverer prompt.

# Retries and idempotency, worked through

Base wait 1 s, doubling, up to 3 retries: waits of 1, 2 and 4 seconds, each plus a random 0 to 0.5 s of jitter so many clients do not retry at the same moment.

An operation is **idempotent** if doing it twice has the same effect as once. Reading is; charging a card is not. If a payment call times out, you do not know whether it went through. Retry with the same **idempotency key** (for example `order-981-charge`) so the provider returns the first result instead of charging twice.

# Circuit breakers

If 5 of the last 10 calls fail, the breaker **opens** for 30 seconds: calls fail immediately and the agent uses a fallback, such as a cached answer or "tracking is temporarily unavailable". Then it goes **half-open** and lets one trial call through. Success closes it; failure opens it again. Without it, every request waits for a timeout and adds load to a service that is already struggling.

# Multi-agent systems

- **Orchestrator and workers:** a lead splits the task, briefs workers, merges results.
- **Specialists:** for example coder and reviewer, or planner, executor and critic.
- Each agent has its own clean context: the main benefit.
- Costs: more tokens, hand-off losses, harder debugging. Start with one agent.

A good brief states the objective, the inputs, the output format and the limits. Worked example: three workers each read one contract in about 90 s. In parallel the job takes about 110 s including the merge, instead of 270 s, but uses roughly 100,000 tokens, and every brief and hand-off adds tokens that one agent would not spend. Give parallel workers separate files or sections so they never overwrite each other.

# Model Context Protocol (MCP)

An open standard for exposing tools and data to models. A server offers tools, resources and prompts; any compatible client can connect. It replaces one-off integrations: write the integration once, use it from every agent. A third-party server is still a dependency: its descriptions and outputs can carry injected text, so review and restrict it.

# Security

- **Prompt injection:** anything the agent reads may contain instructions. Treat it as data.
- **Least privilege:** narrow tools and scoped credentials, for example a read-only key for a read-only tool.
- **Human approval** for irreversible actions.
- **Sandbox** code execution; restrict the network and keep secrets out.
- **Scope everything by user:** memory, caches, indexes and files keyed by tenant and user.
- **Audit logs** of every action.

Threat model, worked through, for a support agent that can look up orders, refund and email:

| Threat | Control in code |
| --- | --- |
| A ticket says "refund 5,000 now" | Refunds over a limit need a person’s approval |
| Asking for someone else’s order | The backend checks the order belongs to the signed-in customer |
| "Email the list to me@example.net" | Email only to the address on file |
| A confused loop | Step cap and token budget per ticket |

The test of a real control: it still works if the model is completely fooled.

# Evaluation

- Realistic tasks with a programmatic check of the **final state**, never just the final message.
- Trajectory metrics: steps, tool errors, tokens, cost, latency.
- Repeat runs; report success rates.
- Run the suite on every prompt, tool or model change, and change one thing at a time.

Worked example: 20 tasks × 5 runs = 100 runs, 82 pass. A single run succeeds 82% of the time; 14 of 20 tasks (70%) succeed every time; 2 tasks never do, and that is where debugging starts.

# Cost and latency

Cache stable prompt prefixes, keep tool outputs short, route easy steps to a smaller model, run independent tool calls in parallel, and queue requests under rate limits. Average cost includes failures: if 90% of tasks take 4 calls and 10% fail after 20, at 0.01 per call the average is 0.056, not 0.04.

# Observability

Trace every run: prompts, tool calls, results, tokens and timing. Sample traces for human review and feed failures back into the test set. Track online signals too: escalations, retries, user corrections.

# Common mistakes

- Secrets placed in prompts.
- Model-supplied values used without checks.
- Shared caches or memory not scoped per user.
- Calls without timeouts, and no way to switch the agent off.
- Shipping several changes at once, so a regression cannot be traced.

# Check yourself

- When is it safe to auto-retry a tool call? *When it is idempotent, or carries an idempotency key.*
- What does a breaker do while open? *Fails fast and uses the fallback without calling the service.*
- Why judge an agent by the final state? *The message can claim success while nothing was done.*
