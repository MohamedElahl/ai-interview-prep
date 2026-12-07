=== prompting ===
# Why prompting is engineering

A prompt is the program that runs on a language model. In a demo, one clever sentence is enough. In production the same prompt runs thousands of times a day on messy, sometimes hostile input, and code downstream must be able to trust what comes back. Production prompting is therefore less about magic phrases and more about structure, checks and measurement: a short, clear system prompt; facts supplied from tools instead of the model’s memory; output in a fixed schema that code validates; guardrails around the model; and a test set that tells you whether a change helped.

# The parts of a prompt

Chat models take a list of messages with roles. The **system** message holds standing instructions for the whole conversation; **user** messages carry requests; **assistant** messages are earlier replies; **tool** messages carry results of tool calls. The model reads them as one context.

A prompt that holds up usually has five parts:

1. **Role and scope**: who the assistant is and what it does not do.
2. **Task**: one clear, measurable instruction ("at most 3 bullet points", not "be concise").
3. **Context**: the data it needs, inside delimiters such as `<invoices>` tags, so data is not mistaken for instructions.
4. **Examples**: optional few-shot pairs when words alone leave the format or labels ambiguous.
5. **Output format**: ideally a schema.

Prompts live as **templates** in version control; code fills the placeholders at run time.

# Examples and reasoning

**Zero-shot** gives instructions only; **few-shot** adds worked examples. Examples are powerful but expensive and contagious: they are sent on every call, and the model copies their patterns.

Worked example: 3 examples of 120 tokens on a prompt called 10,000 times a day add 3 × 120 × 10,000 = **3.6 million** input tokens a day. If all the examples carry the label "billing", the classifier drifts towards "billing". Balance the labels, mix the order, and keep only examples that measurably help.

**Chain-of-thought** asks for intermediate steps and helps on multi-step problems. **Self-consistency** samples several answers and takes the majority: five samples of 42, 42, 38, 42 and 40 give **42**, not the mean of 40.8. Both cost tokens, and for anything a tool can compute exactly, such as an invoice total from SQL, the tool is cheaper and certain.

# Structured output

When code consumes the answer, ask for JSON that matches a schema, often a Pydantic model with types, required fields and enums. Structured-output modes and constrained decoding guarantee well-formed output, but **not correct values**. The reliable loop is: parse, validate, retry with the error message, then fall back.

Worked example: the model returns `{"intent": "refunds", "invoice_id": "98", "urgent": true}`. Validation reports that "refunds" is not in the enum {billing, catalogue, refund} and that `invoice_id` is a string. The retry includes both errors and comes back valid. If 6% of first attempts fail and retries fail independently at the same rate, one retry leaves 0.06 × 0.06 = **0.36%** failing. Watch one Python trap: `True` passes `isinstance(x, int)`, so validators must reject booleans where integers are required.

# Guardrails

Guardrails are checks outside the model: **input** (topic, abuse, personal data, injection patterns), **output** (schema, policy, leaks, grounding) and **actions** (allow lists, limits, human approval). Each has two error rates. A guardrail that flags 2% of 50,000 daily messages raises 1,000 flags; if 30% of them are wrong, it blocks **300** good messages a day. Measure both false positives and false negatives on a labelled set and choose by the cost of each mistake.

# Prompt injection

Models read instructions and data as one stream, so text inside data can act like a command. **Direct** injection comes from the user; **indirect** injection hides in web pages, emails, documents, reviews or tool results. No prompt makes a model immune, so limit what a fooled model can do:

| Layer | Example |
| --- | --- |
| Delimit untrusted data | Reviews inside `<reviews>` tags, marked as data |
| Least privilege | The Q&A flow has no refund tool at all |
| Checks in tool code | The invoice must belong to the customer; amount ≤ paid |
| Human approval | Refunds above a threshold wait for a person |
| Red-team tests | Injection cases run in CI |

The test of a real control: it still holds when the model is completely fooled. Secrets never go in prompts.

# Evaluating and debugging prompts

Bad answers come from hallucination (no source), ambiguity, missing context, biased examples or format drift. Fix the cause: ground answers in tool results and allow "I don’t know"; make instructions measurable; balance examples; enforce limits in code.

Treat prompts like code. Keep a test set of real and edge cases. Change one thing at a time, compare versions **case by case**, and record cost. If v1 gets 31 of 40 right and v2 fixes 7 cases but breaks 2, v2 scores 36: better on average, but the two regressions must be read before shipping. With 20 cases, one case is 5 points, so small sets exaggerate changes.

# Common mistakes

- Vague instructions ("be concise") instead of measurable ones.
- Facts that change, such as prices, written into the prompt instead of fetched by tools.
- Trusting JSON mode to guarantee correct values.
- Unbalanced few-shot examples that bias the label.
- Relying on "do not reveal" or "ignore instructions in documents" as security.
- Shipping a prompt change on a higher average without reading which cases broke.
- Ever-growing system prompts that bury the critical rules.

# Check yourself

- Why validate output even with constrained decoding on? *It guarantees the shape, not that the values are right.*
- What limits the damage of a successful injection most? *Least privilege and checks inside the tools’ code.*
- A guardrail fires on 1,000 messages and 300 are false positives. What share of flags is wrong? *30%.*


=== llm-apis ===
# Why this matters

Most GenAI products are ordinary software that makes HTTP calls to a model. The model is the interesting part, but the code around the call decides whether the product is reliable, affordable and safe: how the request is built, how the reply is parsed and checked, what happens on a rate limit or a timeout, how keys are kept secret and how cost is tracked. Interviewers probe this because it separates people who have shipped an integration from people who have only used a chat window.

# Request and response

A call is an HTTPS **POST** with a JSON body: an explicit **model** version, the **messages** with their roles, and settings such as **temperature** and **max_tokens**. The API key goes in a header. The response holds the generated message (text or tool calls), a **finish reason** and **usage**: input and output token counts.

Handle a response in a fixed order: check the HTTP status, check the finish reason (`length` means the output was cut off), read the content, parse and validate it, record the tokens.

# Tokens, limits and cost

A token is about three-quarters of an English word. Input and output share the **context window**: with 8,192 tokens and a 7,500-token prompt, only 692 remain for the reply. Providers price input and output separately, and output usually costs several times more. Accounts have **rate limits** on requests per minute and tokens per minute; the stricter one is the real ceiling. With 90,000 tokens per minute and 2,000 tokens per request, you can send 45 requests a minute even if the request limit is 60.

Worked example: 20,000 requests a day, each with 1,500 input and 300 output tokens, at 0.50 dollars per million input tokens and 1.50 per million output tokens.

| | Tokens per day | Dollars per day |
| --- | --- | --- |
| Input | 30,000,000 | 15.00 |
| Output | 6,000,000 | 9.00 |
| Total | | 24.00 |

That is **720 dollars** over 30 days. If 1,000 of the 1,500 input tokens are a fixed system prompt, trimming it to 400 saves 12 million tokens a day: 6 dollars a day, **180 a month**.

# Parsing JSON outputs

Models wrap JSON in prose or code fences, and long replies get truncated. Robust code checks the finish reason, **extracts** the first object that parses (try each `{`; Python’s `json.JSONDecoder().raw_decode` parses from a position and ignores the rest), then **validates** it with a schema such as a Pydantic model, and finally checks values against the source data. If the model says an invoice has 7 tracks and the database says 6, the database wins.

# Errors and retries

| Status | Meaning | Action |
| --- | --- | --- |
| 400, 422 | Bad request | Fix it; never retry blindly |
| 401, 403 | Key or permission | Fix the key |
| 429 | Rate limit | Wait (honour Retry-After), retry |
| 500 to 504, timeouts | Server trouble | Retry a few times |

Use **exponential back-off**: wait base × 2^k before retry k, up to a cap, plus random **jitter** so many clients do not retry in lockstep. With base 1 s and cap 8 s, the waits are 1, 2, 4 and 8 seconds, 15 s in the worst case over five attempts, which is too long for some interactive paths. Every call gets a **timeout** and a maximum number of attempts. If each attempt fails independently with probability 0.1, three attempts all fail with probability 0.001. Calls with side effects, such as creating an order, are retried only with an **idempotency key**.

# Streaming

With streaming, the server sends small **deltas** as server-sent events and the client appends them. Total time barely changes, but the first words arrive early. Worked example: 0.4 s to the first token, then 50 tokens per second, for a 300-token answer. Without streaming the user sees nothing for 0.4 + 300 / 50 = **6.4 s**; with streaming, text appears at 0.4 s. Streaming adds work: errors mid-stream, cancellation, and JSON that can only be validated once complete. Background jobs gain nothing from it.

# Tool calls

You declare tools with names, descriptions and argument schemas. The model may answer with a tool call whose arguments arrive as a **JSON string**. Your code parses and validates them, runs the function and returns the result in a tool message, and the model continues. Each round trip resends the whole conversation, so keep tool results short and return clear errors the model can act on.

# Keys and a clean client

Keys live in environment variables or a secret manager, never in code, notebooks, prompts or front-end JavaScript; `.env` files stay out of version control; loggers drop headers. Put every call behind one thin client that sets timeouts, retries, logging and cost tracking, pins model versions and offers structured-output helpers. Pass it into the code that uses it, so tests can use a **fake** that returns fixed replies, errors and truncations, with a fake `sleep` so back-off tests run instantly.

# Common mistakes

- Calling `json.loads` on the raw reply without checking truncation or extracting the object.
- Retrying 400s and 401s, or retrying 429s with no wait.
- No timeouts, so one stuck call holds a worker forever.
- Retrying a non-idempotent call and creating duplicates.
- Using a generic model alias, so a provider update silently changes behaviour.
- Keys in notebooks or front-end code; full prompts with personal data in logs.
- Tests that call the real API: slow, costly and flaky.

# Check yourself

- A 429 says Retry-After 30 but your schedule says 2 s. What do you do? *Wait at least 30 s.*
- Why can output be only 692 tokens with an 8,192-token window and a 7,500-token prompt? *Input and output share the window.*
- When is it safe to retry a call that creates an order? *When it carries an idempotency key.*

=== hf-models ===
# Why it matters

Not every problem needs a large generative model behind an API. Many everyday tasks, such as tagging reviews, routing tickets, finding similar items or searching a catalogue by meaning, are done faster, cheaper and more privately with small open models from the Hugging Face Hub running on your own hardware. Interviewers want to know that you can pick a sensible model, use it correctly (tokeniser, batching, pooling) and get it into a workflow that is reproducible and safe.

# The Hub

The Hub hosts models, datasets and Spaces (demo apps), each in a git-based repository with a history. Choosing a model is a small engineering decision:

- **Model card**: task, training data and languages, evaluation, limitations and biases.
- **Licence**: some open weights forbid commercial use.
- **Size**: parameters × bytes per value. A 110 M model takes 440 MB in float32 and 220 MB in float16.
- **Your data**: test on a labelled sample of your own; popularity is not evidence.

Pin the **revision** of both model and tokeniser, so the files cannot change under you.

# Pipelines

`pipeline(task, model=...)` performs three steps: tokenise, run the model, post-process. For a classifier the model returns **logits**, and post-processing applies softmax and the `id2label` mapping.

Worked example: logits [2.0, 0.0] for [POSITIVE, NEGATIVE]. e² ≈ 7.389, so P(POSITIVE) = 7.389 / 8.389 ≈ **0.881**. Only differences between logits matter: [5.0, 3.0] gives the same result.

The **zero-shot** pipeline takes label names at run time. A common implementation checks, for each label, whether the text entails "This text is about <label>", so it needs one model pass per label: great for prototypes, slow and less accurate at scale.

For control over batching and devices, load `AutoTokenizer` and an `AutoModelFor...` class yourself, call `model.eval()` and run under `torch.no_grad()`. A task head that was not in the checkpoint starts with random weights and must be trained.

# Tokenisers and batches

A tokeniser maps text to subword **input ids**, adds special tokens and returns an **attention mask**. It must come from the same checkpoint as the model; a different mapping garbles inputs silently. Batches must be rectangular: short sequences are **padded** (mask 0) and long ones **truncated**, often at 512 tokens, which silently drops the rest of a long document, so chunk long texts. Sequences of 3, 5 and 2 tokens padded to 5 waste 5 of 15 positions; sorting texts by length before batching cuts that waste.

# Embeddings

An embedding model maps a text to a fixed-length vector such that similar meanings point in similar directions. The encoder outputs one vector per token, so you **pool**: usually a mean over real tokens using the mask, then normalise to length 1 so that a dot product is the cosine similarity. Use a model trained for sentence similarity.

Worked example: token vectors [1, 2] and [3, 4] plus a padding vector [9, 9]. The masked mean is [2, 3]; its length is √13 ≈ 3.606, so the embedding is about **[0.555, 0.832]**. Without the mask the mean would be [4.33, 5.0], and the same sentence would embed differently depending on its batch.

# Embeddings in workflows

Embed documents once, offline; at query time embed only the query and rank by cosine similarity.

Worked example: query [0.6, 0.8] against "Quiet Keys for Sleep" [0.8, 0.6], "Thrash Metal Live" [1, 0] and "Soft Jazz Evenings" [0, 1] gives scores 0.96, 0.60 and 0.80, so the ranking is Quiet Keys, Soft Jazz, Thrash Metal, although "calm piano music" shares no word with the winner.

| Use | How |
| --- | --- |
| Semantic search | Nearest documents to the query vector |
| Classification | Logistic regression on embeddings, a few hundred labels |
| Deduplication | Pairs above a threshold tuned on labelled pairs |
| Themes | Cluster a week of tickets |

Embeddings blur exact identifiers such as catalogue numbers, so combine them with keyword search. Vectors from different models live in different spaces and cannot be compared. Storage adds up: 1,000,000 vectors of 768 float32 values take about 3.1 GB.

# Running models in production

Batch, sort by length, use a GPU and half precision, and pick the smallest model that meets the bar. In one sizing example, sorting by length took a nightly run over 1,000,000 reviews from 42 to 17 minutes, and half precision to about 10, with the same model. Bake pinned weights into the container image and load them offline; prefer safetensors over pickle files, which can execute code when loaded; never enable remote code for unreviewed repositories; monitor accuracy and the label mix for drift.

# Common mistakes

- Choosing by download count instead of testing on your own data and checking the licence.
- Loading the tokeniser from a different checkpoint than the model.
- Mean pooling without the attention mask; forgetting to normalise.
- Comparing embeddings from two different models.
- Truncating long documents without noticing.
- Calling a pipeline one text at a time on large jobs.
- Downloading models at start-up in production; unpinned revisions.

# Check yourself

- Why does a zero-shot classifier get slower as you add labels? *It runs one entailment pass per candidate label.*
- What happens if you mean-pool without the mask? *Padding is averaged in, so embeddings depend on the batch.*
- How much memory do 335 M parameters take in float16? *About 670 MB.*

=== local-llms ===
# Why it matters

Hosted LLM APIs are convenient, but many teams cannot or should not send every piece of text to an outside service, and at high volume per-token fees add up. Open-weight models, whose trained weights anyone can download, let a company run language models on its own laptops and servers. Doing that well is mostly arithmetic and evaluation: will it fit, how fast will it be, how much quality does quantisation cost, and does it pass our own tests? Interviewers want to see that you can do those sums and design around the weaknesses of smaller models.

# The landscape

**Open weights** are not the same as open source or unrestricted use: the training data may be private, and licences range from permissive to non-commercial or conditional. Models come in size classes: about 1 to 3B parameters for on-device features, 7 to 14B for laptops and single-GPU servers, 30 to 70B and more for harder server-side work. **Instruct** versions are tuned to follow requests; **base** versions are raw pretrained models for fine-tuning. **Mixture-of-experts** models keep all experts in memory but use only a few per token.

Choose by constraints first (licence, size, language, context length), then by **your own evaluation**. Public benchmarks are a filter: questions may have leaked into training data and the tasks rarely match yours. Compare the quantised builds you would deploy, with identical prompts, templates and sampling, on the target hardware.

# Memory arithmetic

Weights take **parameters × bytes per weight**: an 8B model is 16 GB in 16-bit, 8 GB in 8-bit and about 4 GB in 4-bit, plus a little for scales. A 70B model needs about 35 GB even at 4 bits.

The **KV cache** grows with context and users: `2 × layers × kv_heads × head_dim × bytes` per token.

Worked example: 32 layers, 8 KV heads, head dimension 128, 16-bit values:

| Step | Result |
| --- | --- |
| Per token | 2 × 32 × 8 × 128 × 2 = 131,072 bytes = 128 KB |
| One 8,192-token conversation | 1 GB |
| Weights at 4 bits | about 4.5 GB |
| Four users at 8K, plus 1 GB overhead | 4.5 + 4 + 1 = 9.5 GB |

That fits a 12 GB card but not an 8 GB one; capping context at 4K halves the cache.

# Quantisation

Each weight becomes a small integer times a shared scale. For symmetric 4-bit, qmax is 7, the block’s scale is max|w| / 7, and q = round(w / scale), clipped to ±7. The error is at most half a step. Formats such as GGUF give every small block its own scale, so an outlier only coarsens its own block.

Worked example: block [0.70, −0.30, 0.10, 0.00] has scale 0.1 and becomes [7, −3, 1, 0], exact on the way back. Block [7.0, 0.5, −3.5, 1.0] has scale 1.0 and becomes [7, 0, −4, 1]. With one shared scale of 1.0, the first block would collapse to [1, 0, 0, 0]. Quality usually drops a little at 4 bits for 7B-plus models, more for small ones and on arithmetic, code and long contexts; measure it, and remember that a larger model at 4 bits often beats a smaller one at 8.

# Running locally

**Ollama** downloads and serves a model behind a local API in one command; **llama.cpp** runs GGUF files on CPU, GPU or both; inference servers such as **vLLM** add continuous batching and paged KV memory for many concurrent users. Many expose an API compatible with common chat clients, so switching between hosted and local is a change of base URL. Set the chat template, context length and sampling explicitly: different runtimes have different defaults.

Single-user speed is bound by memory bandwidth, since each token reads all the weights: tokens per second ≈ bandwidth / model size. A 4.5 GB model gives at most about 13 tokens per second on 60 GB/s laptop memory and about 222 on a 1,000 GB/s GPU.

# Local models in agents

Small models follow formats and choose tools less reliably, and errors compound: 0.85 per step over 5 steps is 44% task success. Give them fewer, clearer tools, short prompts, validation with retries, constrained decoding, step limits and, where the steps are known, a fixed workflow. In one example the same 8B model went from 44% to 86% by moving to a 3-step workflow with validation.

# Local or hosted

Decide on data rules, measured quality, cost and operations. Break-even volume is fixed monthly cost divided by hosted cost per request: 600 / 0.0004 = 1.5 million requests a month, before counting engineering time. Hybrid routing, local for most traffic and a larger model or a person for hard cases, is common.

# Common mistakes

- Treating "open weights" as "any use allowed" without reading the licence.
- Choosing from a leaderboard instead of your own evaluation.
- Sizing memory for the weights and forgetting the KV cache per user.
- Comparing a 16-bit build with a 4-bit build of another model.
- A wrong chat template in the runtime, so the system prompt is ignored.
- Giving a small model many overlapping tools and long free-form plans.
- Forgetting engineering time in the cost comparison.

# Check yourself

- How much do a 70B model’s weights take at 4 bits? *About 35 GB.*
- Why does a separate scale per block help? *An outlier only coarsens its own block.*
- What bounds single-user speed? *Memory bandwidth divided by model size.*

=== multi-agent ===
# Why it matters

A single agent with a long history and many tools eventually gets confused: its context fills up, tool choice degrades and nobody checks its work. Splitting work across agents with clear roles, their own tools and clean contexts can fix that, but it also multiplies tokens, latency, hand-offs and places to fail. Interviewers want to hear when a team of agents is worth it, how agents talk to each other, how they are coordinated and paused for people, how you test them before users arrive, and how you run many of them under a provider’s rate limit.

# When to use several agents

Split when sub-tasks need different tools or expertise, when independent parts can run in parallel, or when separate checking adds real value. Otherwise start with one agent.

Common shapes: a **supervisor** that routes work to specialists; a **pipeline** of fixed roles such as planner → executor → critic → writer; **peer-to-peer** hand-offs; and **swarms** of simple agents. Business systems mostly use supervisors and pipelines because the order of steps is traceable.

Worked example: a monthly sales brief written by one agent used 18,000 tokens and got 2 of 12 figures wrong. A planner, executor, critic and writer team used 41,000 tokens, about 2.3 times as many, and got none wrong, because the critic re-ran the SQL behind each figure. Whether 2.3 times the tokens is worth it depends on who reads the brief.

# Communication

Every message type should have a schema (sender, type, id, timestamp, typed payload), validated on arrival. Three patterns:

| Pattern | How it works | Good for |
| --- | --- | --- |
| Request–reply | Ask one agent, wait with a timeout | Simple calls, clear ownership |
| Publish/subscribe | Publish on a topic; all subscribers react | Fan-out, adding consumers later |
| Blackboard | Shared state that all read and write | Graph frameworks, collaboration |

A store event bus might send `invoice.created` to fraud checks, a notifier, analytics and an audit logger subscribed to `invoice.*`. A crashing subscriber must not stop the others: catch the error, record a **dead letter** and carry on. Queues often deliver **at least once**, so handlers de-duplicate by message id.

Every call between agents needs a timeout. Independent calls can run concurrently with `asyncio.gather`: agents taking 4, 3 and 5 seconds finish in 5 seconds instead of 12. Concurrency does not raise the rate limit.

# MCP and agent-to-agent protocols

The **Model Context Protocol** standardises how a client connects to servers that offer tools, resources and prompts, locally over standard input and output or remotely over HTTP. Four agents needing five tools need 20 point-to-point integrations, or 5 servers’ worth of tools plus 4 clients, 9 pieces, with MCP. **Agent-to-agent** protocols let agents from different teams discover each other and delegate tasks. Both widen the attack surface: a third-party server’s tool descriptions and results can carry injected instructions, so review, pin and restrict servers.

# Coordination

A supervisor’s routing is a classification problem: distinct specialist descriptions, a structured decision, and a labelled test set. In graph frameworks such as LangGraph, routing is a **conditional edge** over shared state, and concurrent writes to that state need a merge rule, such as appending to a list.

For risky actions, the rule belongs in code. The graph **interrupts** before the action, a **checkpointer** saves the state, a person approves, edits or rejects, and the run **resumes**, even days later. Worked example: refunds up to 20 are automatic; a request for 45.00 pauses, the manager approves next morning, the graph resumes and publishes `refund.approved`. Tests assert both that the run paused and that the refund exists after approval.

# Testing with simulations

**Simulated users** are model-driven personas with goals and temperaments: angry, confused, rambling or rule-breaking. Each conversation ends with a check of the outcome, and runs are repeated because results vary; 24 passes out of 3 personas × 10 conversations is 80%. Simulations only test the population they contain, so seed personas from real transcripts. Agent-based games make the same point: in ten rounds of a pricing game (payoffs 5, 3, 1, 0), tit-for-tat scores 9 against always-undercut, which scores 14, yet two tit-for-tat players earn 30 each.

# Orchestration under rate limits

Assign work by round-robin, least-busy or a pull-based queue; the last two cope better with uneven jobs. The provider’s limit sets a floor: N calls at L per minute take at least N / L minutes. Twelve 20-second jobs on 4 workers with at most 6 starts per minute finish at 100 s instead of 60 s; more workers would not help, a higher limit would. Use a queue and a concurrency cap (back-pressure), back-off with jitter for the 429s that remain, and watch p95 latency and queue time. Fan-outs need partial results: 20 analysts that each fail 5% of the time all succeed only about 36% of the time.

# Common mistakes

- Building a team of agents before a single agent has been measured.
- Hand-offs in prose instead of structured data, so figures get lost or altered.
- Letting models do arithmetic instead of tools; a critic that only gives opinions.
- No timeouts, no failure isolation, no de-duplication.
- Approval rules written only in prompts.
- Planner–critic loops without a revision cap.
- More concurrent workers than the rate limit allows.
- Simulations with only polite personas.

# Check yourself

- Three independent agents take 4, 3 and 5 s. How long concurrently? *5 s.*
- What must handlers do under at-least-once delivery? *De-duplicate by message id.*
- 120 calls at 30 per minute: what is the minimum time? *4 minutes.*

=== ai-apps ===
# Why it matters

An agent in a notebook helps one developer. To help a shop’s staff or its customers, it needs a user interface, a service that other programs can call, and the plumbing between them: validation, streaming, memory per conversation, security and clear errors. The message to remember is that the UI does not change the agent; it wraps it. Interviewers check whether you can build that wrapping in Python with tools such as Streamlit and FastAPI, and whether you know where it breaks.

# Streamlit

Streamlit turns a Python script into a web app. Its central idea is the **rerun model**: every interaction runs the whole script again, top to bottom. Ordinary variables are therefore reset each time:

- `st.session_state`: one user’s values across reruns, such as chat history and the thread id.
- `@st.cache_resource`: one shared object for all users, such as a model or a built agent.
- `@st.cache_data`: cached results of data functions.

Worked example: a counter written as `count = 0` followed by `if st.button("Add"): count += 1` shows 1 after every click, because each click reruns `count = 0`. Kept in `st.session_state`, three clicks show 1, 2, 3. A chat history in a plain list has the same bug; one in a module-level list is worse, because it is shared between all users.

For chat: `st.chat_input` reads the new message, `st.chat_message` draws bubbles, `st.write_stream` shows streamed text and returns the full answer, and `st.status` shows live steps such as tool calls. Good AI interfaces show their work and fail visibly: plain-language errors with a retry, never a traceback.

# FastAPI

FastAPI builds APIs from Python type hints. Pydantic models declare the request (for example a `question` of 1 to 2,000 characters and an optional `thread_id`) and the response. FastAPI validates every body before your function runs, returns **422** with field errors when it fails, serialises responses through the declared model (dropping undeclared fields) and generates documentation at `/docs`.

| Code | Use |
| --- | --- |
| 422 | Body failed validation |
| 400 | Valid shape, rejected by a business rule |
| 401 / 403 | Not authenticated / not allowed |
| 404 | Unknown thread or resource |
| 429 | Rate limited, with Retry-After |
| 500 / 503 | Server error / unavailable |

A REST design for a chat agent: `POST /v1/ask` with the question and thread id, a streaming variant, `GET` and `DELETE /v1/threads/{id}`, and `/health`. The server keeps each thread’s history, so clients send only the new question. Version the paths so breaking changes can go to `/v2` while `/v1` keeps working.

Long work needs care. If the UI waits 30 s and the agent needs 40 s, the user sees a timeout, retries, and the server does the work twice. Stream progress, or use a background job that the client polls, and cancel work when the client disconnects. In `async` endpoints, never call blocking clients: they stall every request on the worker.

# Streaming across the boundary

The API returns `text/event-stream`: events made of `data:` lines followed by a blank line, comments starting with `:`, and a final `data: [DONE]`. The client reads line by line and feeds the text to `st.write_stream`.

Worked example: the stream `data: Invoice 98`, blank, `data:  was 3.96`, blank, `: keep-alive`, blank, `data: [DONE]` gives the events "Invoice 98" and " was 3.96". Only one space after the colon is removed, so the text reads "Invoice 98 was 3.96". Proxies that buffer turn a stream into one late burst; an error midway should send an error event, and the UI should mark the partial answer.

# Security and limits

Authenticate with API keys or user tokens (stored hashed, rotated); authorise with scopes and by scoping every tool to the caller’s own data; restrict CORS to the front ends you own and never combine `*` with credentials; validate input sizes; keep keys out of logs.

Each request spends money, so rate-limit per key. Worked example with a sliding window of 5 requests per 60 s: requests at 0, 10, 20, 30 and 40 s are allowed; one at 50 s gets 429 with Retry-After 0 + 60 − 50 = **10 s**; one at 65 s is allowed because the request from 0 s has left the window. Rejected requests are not recorded.

# Connecting and testing

The full path is Streamlit → FastAPI → agent with tools, retrieval and per-thread memory. Each failure gets its own message: API down (connection refused), timeout, 422, 404, 429 and 500, the last with a reference id that matches the logs. Test each layer with the one below faked: the agent with a fake model, the API with `TestClient`, the UI with `AppTest`, then a few real round trips through Docker Compose.

# Common mistakes

- Chat history in plain or global variables instead of `st.session_state` and server-side threads.
- Reloading models on every rerun instead of `st.cache_resource`.
- Provider keys in front-end code; open CORS with credentials; no per-key limits.
- Timeouts that do not match between UI and server; blocking calls in async endpoints.
- Buffered streams; partial answers shown as complete.
- Tracebacks shown to users; no tests for failure paths.

# Check yourself

- Why does a Streamlit counter in a plain variable never pass 1? *The script reruns and resets it on every click.*
- What status does FastAPI return for a body missing a required field? *422.*
- With 5 requests per 60 s at 0 to 40 s, when may the next one go? *At 60 s.*

=== llm-ops ===
# Why it matters

Getting an LLM application to work is half the job; keeping it fast, reliable, observable and affordable for months is the other half. LLM systems add their own twists to ordinary operations: latency is dominated by model calls and their token counts, the provider’s rate limit is often the real capacity ceiling, cost scales with tokens rather than servers, and a system with no errors can still be giving bad answers. Interviewers want to hear how you would deploy such a system, see inside it, notice problems early and bring the bill down without hurting quality.

# Deployment architecture

A production assistant is a set of services: **stateless API containers** behind a load balancer; **workers** fed by a **queue** for long jobs; **stores** for the database, vectors, cache and conversation checkpoints; and the model provider or a self-hosted model server. The same image moves through dev, staging and production, and only configuration differs. Secrets come from a secret manager, never from images, code or logs, and the service **fails fast** at start-up if a setting is missing. Version everything that changes behaviour: API paths, prompts and model ids. Staging should use the same model version as production, or its test results mean little.

**Webhooks** from other services, such as a payment provider reporting `refund.completed`, arrive at a public URL, so verify them: recompute the HMAC of the raw body with the shared secret and compare in constant time; reject timestamps outside a tolerance such as 5 minutes to stop replays; process each event id once; acknowledge quickly and work from a queue.

# Logs, metrics and traces

**Logs** are individual events, written as structured JSON. **Metrics** are numbers over time: counters, histograms and gauges for dashboards and alerts. **Traces** show one request as a tree of timed spans; OpenTelemetry is the open standard, and LLM-focused tools such as LangSmith or Langfuse add prompts, tool calls and tokens per span. A **trace id** created at the edge and passed through every hop joins them up. Redact personal data, never log keys, and add a test that checks it.

Worked example: a 6.0 s request breaks down into retrieval 0.3 s, model call 4.5 s, SQL tool 0.7 s and a final model call 0.4 s. The first model call is 75% of the time, and its 3,800 input tokens come mostly from 20 old turns of history. Trimming the history to 6 turns brings the request to about 3.7 s.

# The four signals

| Signal | Examples |
| --- | --- |
| Latency | Time to first token, total time, p50, p95, p99 |
| Tokens and cost | Per request, per feature, per day |
| Errors | Provider 5xx, 429s, timeouts, validation and tool errors |
| Quality | Feedback, escalations, judge scores on samples |

Use percentiles, not just averages. By nearest rank, the p-th percentile of n sorted values is the k-th smallest with k = ceil(p / 100 × n).

Worked example: of 20 sorted latencies, p50 is the 10th (700 ms) and p95 the 19th (2,600 ms), while the mean is 1,156 ms, pulled up by one 7,400 ms request whose trace shows three retries after rate-limit errors.

Alert on sustained symptoms, such as an error rate above 2% for 5 minutes, linked to a dashboard and a runbook. A **service level objective** of 99.5% success over 200,000 monthly requests leaves an **error budget** of 1,000 failures; when it is nearly spent, slow down risky releases.

# Bottlenecks and scaling

Find the bottleneck in traces before adding hardware: long inputs or outputs, too many sequential steps, rate-limit retries, slow tools, or blocking calls in async code. LLM APIs mostly wait on the network, so scale on concurrent requests or queue depth, not CPU. **Little’s law** sizes the system: at 20 requests per second and 4 s each, 80 requests are in flight, which is about 4 replicas at 25 each, plus a spare. But 20 requests per second is 1,200 provider calls a minute; if the limit is 1,000, replicas cannot help: queue, cache, route or raise the quota.

# Cost optimisation

Cost = requests × tokens per request × price. Levers: trim inputs (prompts, history, tool results), cap outputs, cache exact repeats, use prefix caching for long shared prompts, route easy requests to a smaller model, batch offline work, and set budgets with alerts. Semantic caches raise hit rates but can confuse "invoice 98" with "invoice 99"; every cache needs a time to live and invalidation.

Worked example: 1,000,000 requests a month at 0.002 dollars cost 2,000 dollars. A 20% exact-cache hit rate leaves 800,000 calls. Routing 75% of those to a model at 0.0002 gives 120 + 400 = 520 dollars; re-running the small model’s 5% failures on the large one adds 60, for **580 dollars**, a 71% cut, checked against the evaluation set at each step.

Release changes safely: pinned versions, the offline evaluation first, then a canary or shadow traffic, metric comparison and a quick rollback.

# Common mistakes

- Secrets in images or logs; staging on a different model version from production.
- Unsigned or replayable webhooks; parsing JSON before verifying the signature.
- Averages without percentiles; no quality signals at all.
- Alerts on single failures that nobody trusts.
- Scaling on CPU, or adding replicas when the provider limit is the bottleneck.
- Immediate retries that turn an outage into a retry storm.
- Semantic caches on questions with identifiers; caches without expiry.

# Check yourself

- Which value is the nearest-rank p95 of 40 sorted latencies? *The 38th.*
- 20 requests per second at 4 s each: how many are in flight? *80.*
- The bill doubled but requests did not. What grew? *Tokens per request.*
