=== llm-basics ===
# What interviewers check

GenAI skills are in demand across many roles, including remote ones. You need to explain how LLMs work without hand-waving: what happens to the text, why the model sometimes invents things, and what you would change to make it cheaper, faster or more reliable.

# The one idea everything rests on

A large language model was trained on a single task: **given some text, predict the next token**. Played over a large part of the internet, that game forces the model to pick up grammar, facts, styles and reasoning patterns, because all of them help it predict better. Chat, summarising, translation, coding and tool use are all this same next-token game with different inputs.

Two consequences follow, and interviewers like to hear both:

- The model produces the most **plausible** continuation, not a verified one. That is why it can be fluent and wrong.
- The model knows only what was in its training data, up to its **knowledge cut-off**, plus whatever you put in the prompt.

# From text to text

1. **Tokenise.** Text is split into sub-word tokens with byte-pair encoding. One token is about four characters of English, so 100 tokens is roughly 75 words. Arabic and many other languages often need more tokens for the same meaning, so they cost more and fit less.
2. **Embed.** Each token id becomes a vector.
3. **Transform.** A stack of transformer layers lets every token look at the earlier tokens through **self-attention** and build a meaning that depends on context.
4. **Predict.** The last layer outputs a score, a **logit**, for every token in the vocabulary. A softmax turns the scores into probabilities.
5. **Sample.** One token is chosen and appended. The whole sequence goes through the model again. This repeats until a stop token or the output limit.

The prompt is processed in one parallel pass, but output tokens come one at a time. That is why long answers are slow and why output tokens usually cost more.

# Attention in one paragraph

Each token makes a **query**, a **key** and a **value** vector. To update a token, its query is compared with the keys of the other tokens; a softmax turns the scores into weights that add up to 1; the new vector is the weighted sum of the values. In "the trophy did not fit in the suitcase because it was too big", the word "it" gives most of its weight to "trophy". Attention runs in parallel on a GPU, but the score matrix is n by n, so doubling the context roughly quadruples that part of the work.

# Decoding settings

- **Temperature** divides the logits before the softmax. Below 1 sharpens the distribution, above 1 flattens it.
- **Top-k** keeps the k most likely tokens. **Top-p** keeps the smallest set whose probabilities add up to p.
- Use 0 to 0.3 for extraction, classification and code; around 0.7 to 1 for brainstorming.

Worked example. Logits [2, 1, 0]:

| Temperature | Probabilities |
| --- | --- |
| 0.5 | 0.87, 0.12, 0.02 |
| 1.0 | 0.67, 0.24, 0.09 |
| 2.0 | 0.51, 0.31, 0.19 |

Try it: move the sliders and watch the distribution change.

[[demo:sampling]]

# From base model to chat assistant

1. **Pre-training** on huge text gives a base model that completes text.
2. **Supervised fine-tuning** on instruction and answer pairs teaches it to follow instructions.
3. **Preference tuning** (human or model rankings of answers) makes replies more helpful and safer.
4. At run time a **chat template** turns the system, user and assistant messages into one token sequence. The model is **stateless**: the application resends the whole conversation on every turn.

# Adapting a model

| Approach | What changes | Use when |
| --- | --- | --- |
| Prompting | Only the input | Always try first |
| RAG | Adds retrieved context | The model lacks private or fresh knowledge |
| Fine-tuning (LoRA) | A small set of weights | You need a style, a format or a cheaper small model |

LoRA freezes the original weights and trains two thin matrices for each weight matrix it adapts. For a 4,096 by 4,096 matrix at rank 8 that is 2 × 4,096 × 8 = 65,536 trainable values instead of about 16.8 million. Fine-tuning is good at behaviour and format, poor at adding facts that change.

# Prompting practices that work

- State the **role**, the **task**, the **context**, the **constraints** and the **output format**.
- Give a few examples when the format matters; they cost input tokens on every call.
- Put long documents first and the question last.
- Allow "I do not know", and ask for a quote or citation you can check in code.
- Ask for structured output and validate it.

# Cost and latency, worked through

Made-up prices: 0.50 per million input tokens, 1.50 per million output tokens. 10,000 requests a day with 1,600 input and 300 output tokens each:

- Input: 16 million tokens → 8.00
- Output: 3 million tokens → 4.50
- Total: 12.50 a day

Levers: cache the stable prompt prefix, shorten prompts, cap output length, route easy requests to a smaller model, stream the answer so the first words appear early, batch offline work.

# Common mistakes

- Parsing JSON without checking the **stop reason**: a reply cut off by the output limit is never valid JSON.
- Tests that compare exact wording although sampling varies it. Test properties instead.
- Expecting temperature 0 to stop hallucination. It changes how the model picks, not what it knows.
- Putting secrets in the system prompt and asking the model not to reveal them.
- Choosing a model by a 2-point difference on a small test set.

# Check yourself

- Why are output tokens slower than input tokens? *The prompt is read in one parallel pass; each output token needs another pass.*
- A 1,000-word English document is roughly how many tokens? *About 1,330.*
- When is fine-tuning the wrong tool? *When the problem is missing or changing facts; use retrieval.*

# Limits to mention

Hallucination, a fixed context window, a knowledge cut-off, cost and latency per token, sensitivity to wording, and weaker use of details buried in the middle of very long prompts.

=== rag ===
# What interviewers check

Retrieval-augmented generation is the most common GenAI system in production. Expect a design question ("walk me through a RAG pipeline"), a tuning question ("how do you choose chunk size?") and a debugging question ("it gives bad answers, what do you do?").

# Why retrieval at all

A model answering from memory is sitting a closed-book exam: it may misremember, and it knows nothing private or recent. RAG makes it open-book. First **find** the passages that answer the question, then ask the model to answer **using only them** and to cite them.

Benefits: answers grounded in your documents, sources the user can check, and knowledge you can update by re-indexing, with no training.

# The pipeline

**Offline (indexing)**

1. Load and clean documents. Parse tables and headings carefully; bad parsing is the most common silent bug.
2. Split into chunks, for example 300 to 800 tokens with 10 to 20 percent overlap, preferably on headings and paragraphs.
3. Embed each chunk and store the vector with metadata: source, page, date, version, language, access rights.

**Online (query)**

1. Rewrite the question if it depends on the chat ("and for the M5?" becomes a standalone question).
2. Embed it with the **same** embedding model.
3. Retrieve the top-k chunks by cosine similarity. **Hybrid search** adds keyword matching (BM25) for exact names, codes and numbers.
4. Filter by metadata (permissions, current version) and **re-rank** with a cross-encoder.
5. Build the prompt: instructions, retrieved context with source labels, then the question.
6. Generate an answer with citations, and check it in code where you can.

```python
def cosine(a, b):
    return a @ b / (np.linalg.norm(a) * np.linalg.norm(b))
```

# Embeddings and similarity, worked through

An embedding model maps text to a vector so that similar meanings land close together. Cosine similarity compares directions and ignores length.

Query q = [1, 2, 0]:

| Doc | Vector | Cosine with q |
| --- | --- | --- |
| A | [2, 4, 0] | 1.00 |
| B | [0, 1, 1] | 0.63 |
| C | [3, 0, 4] | 0.27 |

A is longer than q but points the same way, so it is a perfect match. At scale, an approximate nearest-neighbour index such as HNSW finds the closest vectors without comparing against every one.

# Chunking, worked through

A 2,000-token policy, 400-token chunks, 50 tokens of overlap: a chunk starts every 350 tokens (0, 350, 700, 1,050, 1,400, 1,750), so 6 chunks. Smaller chunks are precise but lose context; larger chunks mix topics into one vector and waste prompt tokens. Pick the size by measuring recall on your own questions.

# Hybrid search and re-ranking

Dense vectors match meaning and paraphrases but blur exact strings such as "X-4471-B". BM25 matches exact words but not synonyms. Run both and merge with **reciprocal rank fusion**: each document scores the sum of 1 / (60 + rank) over the lists. Then a cross-encoder reads the query and each candidate together and re-scores the top 20 to 50, keeping the best few.

# What goes wrong and the usual fix

| Symptom | Likely cause | Fix |
| --- | --- | --- |
| Right document never retrieved | Chunking, parsing or embedding model | Fix parsing, change chunk size, hybrid search, query rewriting |
| Retrieved but ranked low | Weak ranking | Add a re-ranker, retrieve more candidates |
| Retrieved, answer still wrong | Generation | Tighter prompt, less noise in context, stronger model |
| Answer ignores sources | No grounding instruction | "Answer only from the context", require citations |
| Outdated answers | Old versions still indexed | Re-index on change, filter by version or date |
| Users see restricted text | No access filter | Filter by permission in the retrieval layer |

Always print the retrieved chunks for a failing question before tuning anything.

# Evaluate the two stages separately

Build a **gold set**: real questions, each with the passages that answer it, plus some questions the documents cannot answer.

- **Retrieval:** recall@k (is the right chunk in the top k?) and MRR (the average of 1 / rank).
- **Generation:** faithfulness to sources, answer relevance, correctness, and correct refusals.

Worked example with five questions whose right chunk came back at ranks 1, 3, missing, 2 and 7: recall@3 = 3/5 = 0.6, recall@10 = 0.8, MRR ≈ 0.40.

# Common mistakes

- Query and documents embedded with different models, or the index not rebuilt after switching models.
- A gold set written by the document authors, which is easier than real questions.
- Raising top-k until the key passage is buried in noise.
- Enforcing access rules in the prompt instead of in retrieval.
- Tuning the prompt when the right chunk was never retrieved.

# Check yourself

- Recall@5 is 0.95 but answers are wrong. Which stage do you look at? *Generation.*
- Why add a metadata filter when the question already names the product? *Filters are exact; similarity is approximate.*
- What must happen when you change the embedding model? *Re-embed every chunk.*

# Design points to raise

Access control at retrieval time, keeping the index fresh, caching, cost per query, latency of re-ranking and multilingual data (Arabic and English).

=== agents-eval ===
# What interviewers check

Teams want engineers who can ship LLM features reliably. That means tool use, structured output, evaluation and safety. The thread through every answer: **model output is untrusted until checked**, whether it is a tool call, a JSON object or a score from a judge.

# Tool calling

1. You describe tools: name, description, JSON schema of arguments.
2. The model returns a structured call instead of text.
3. Your code validates and runs it.
4. The result goes back to the model, labelled with the call id. Repeat until it answers.

Worked example: "Do I need an umbrella in Alexandria tomorrow?" The model asks for `get_forecast(city="Alexandria", day="tomorrow")`, your code returns a 70% chance of rain, and a second model call writes "Yes, a 70% chance of rain". Two model calls, one tool call, and the model never touched the weather service itself.

An **agent** is this loop with the model choosing the next step. A **workflow** is a fixed sequence of calls. Prefer a workflow when the steps are known: it is cheaper and more predictable.

# Writing tools the model uses well

- A specific name and a description of what it does, when to use it and **when not to**.
- A strict schema: types, `required` fields, `enum` for allowed values, an example per field.
- Short results, and error messages that say how to fix the call.
- Independent calls can run in parallel; results are matched to requests by id.

# Structured output and validation

When code consumes the answer, ask for JSON that follows a schema, then validate it. If validation fails, retry once or twice with the exact errors ("quantity: expected an integer, got 'twelve'"), then hand the case to a person. Valid JSON can still hold wrong values, so content still needs evaluation.

# Making agents reliable

- Few, well-described tools.
- Validate arguments and return errors to the model so it can recover. Never swallow an error into an empty result.
- Cap steps, time and spend; detect repeated identical calls.
- Log every step as a trace.
- Ask a person before irreversible actions.

# Evaluation

- Build a test set from real cases, including failures and adversarial inputs.
- Keep a **held-out** set you never tune on.
- **Reference metrics:** exact match, token F1, schema validity.
- **LLM as judge:** a clear rubric, checked against human labels.
- Run each case several times, because outputs vary.
- Run the suite on every prompt or model change. Track quality, latency and cost together.

Token F1, worked through: prediction "the red car", reference "a red car". Two of three tokens overlap, so precision and recall are both 2/3 and F1 = 0.67.

Comparing versions, worked through: on 50 cases version 1 passes 41 and version 2 passes 45. Case by case, version 2 fixed 6 and broke 2. Read the 2 it broke before shipping; one case is 2 percentage points, so small sets are noisy.

# Judges and their biases

Judges prefer longer answers, their own style and the first answer shown. Controls: a precise rubric, both orders in pairwise comparisons, low temperature, a different model from the one being judged, and regular agreement checks with humans. On imbalanced data report agreement **per class** or a chance-corrected measure such as Cohen’s kappa; a judge that always says "good" can agree 90% of the time and be useless.

# Safety

- **Prompt injection.** Text the model reads can contain instructions. Treat tool output and documents as data, never as commands. Direct injection comes from the user; indirect injection hides in pages, emails or files.
- **Least privilege.** Give tools only the access they need; the step that reads untrusted text should not hold dangerous tools.
- **Confirmation.** Show the user irreversible actions, such as sending an email, before they happen.
- **Privacy.** Keep personal data out of prompts and logs where you can.

A control is real only if it still works when the model is completely fooled.

# Common mistakes

- The tool result is never sent back, so the model asks again.
- `json.loads` crashes on malformed arguments; an unknown tool name raises a KeyError.
- No step limit, so a confused model loops until a timeout.
- Tuning the prompt on the same cases you report.
- A judge model never compared with human labels.

# Check yourself

- Who executes a tool call? *Your code; the model only requests it.*
- Why repeat each evaluation case several times? *Sampling makes results vary from run to run.*
- What stops an injected "send the files" instruction most reliably? *A confirmation step or the absence of a send tool, enforced in code.*

# Useful vocabulary

MCP (a standard way to expose tools to models), function calling, structured outputs, guardrails, tracing, golden set, regression tests, red-teaming.
