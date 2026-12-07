=== mlops ===
# What interviewers check

Companies hire people who can ship. A model that only lives in a notebook helps nobody, so interviewers ask how you would deploy it, how you would know it still works next month, and what you would do when it quietly gets worse. They listen for four ideas without prompting: **reproducibility**, **safe release**, **monitoring** and **ownership**.

# The lifecycle

Data, training, evaluation, packaging, deployment, monitoring and retraining form a loop, not a line. MLOps is the practice of making each step repeatable and, where it pays, automated, in the same way DevOps did for ordinary software. Start small: version everything and automate the step that hurts most, rather than building a platform on day one.

# Reproducibility

A result you cannot rebuild is a result you cannot trust or debug. Four things must be recorded for every run:

- **Code** in Git, as a commit.
- **Data** as a versioned snapshot (DVC or a data catalogue).
- **Configuration**: hyperparameters, seeds, feature lists.
- **Environment**: a container image with pinned library versions.

An **experiment tracker** stores parameters, metrics and artefacts per run; a **model registry** stores approved versions and which one is live. **Lineage** links each model back to its commit, snapshot and pipeline version, so a bug in a cleaning step becomes a query ("which models used it?") rather than a guess.

Worked example: model v7 has AUC 0.842. Re-running its recorded commit, snapshot v14, config and image gives 0.842 again. Swapping only the snapshot to v15 gives 0.851. Because only the data changed, the difference is due to the data.

# Serving patterns

| Pattern | Use when | Example |
| --- | --- | --- |
| Batch | Predictions can be precomputed | Nightly churn scores |
| Online API | Response needed in milliseconds | Fraud check at payment |
| Streaming | Continuous events | Sensor anomaly detection |
| Edge | No network, privacy, or hard real time | In-vehicle perception |

A typical online stack is a small web service inside a container, on Kubernetes or a managed endpoint. Load the model once at start-up, validate inputs, preprocess exactly as in training, and log the inputs, model version, prediction and a request id for every call.

# Latency percentiles

Averages hide pain, so teams track p50, p95 and p99. Worked example: 20 sorted latencies, 12, 13, 13, 14, 14, 15, 15, 15, 16, 16, 17, 17, 18, 18, 19, 20, 22, 25, 90 and 400 ms. With the nearest-rank rule (position ⌈p × n⌉), p50 is the 10th value, **16 ms**; p95 is the 19th, **90 ms**; p99 is the 20th, **400 ms**. The mean is 789 ÷ 20 = **39.45 ms**, more than twice what a typical user waited.

# Safe releases

- **Shadow:** the new model runs on live traffic, but its answers are only logged, so no user sees them.
- **Canary:** a small share of traffic goes to it, with alerts and a fast rollback.
- **A/B test:** measure the business effect of each version.
- An **evaluation gate** in CI/CD blocks promotion if the candidate is worse than production on a fixed evaluation set, overall and per slice.

Size a canary with arithmetic: 5% of 2,000,000 daily transactions is 100,000; at a 0.1% fraud rate that is 100 frauds a day, so seeing 500 takes 5 days plus label delay.

# Monitoring and drift

Monitor four layers: the **service** (latency, errors, throughput), the **data** (schema, nulls, ranges, row counts, drift), the **predictions** (score distribution, flag rate) and the **outcome** (real accuracy once labels arrive). Each alert needs a threshold, an owner and a runbook.

**Data drift** is a change in the inputs; **concept drift** is a change in the relation between inputs and target. The **population stability index** measures input drift: PSI = Σ (a − e) × ln(a / e) over bins, with e the training share and a the live share. Below 0.1 is usually stable, above 0.25 is significant.

Worked example: training shares 0.5, 0.3, 0.2 and live shares 0.3, 0.3, 0.4 give (−0.2) × ln(0.6) = 0.102, then 0, then 0.2 × ln(2) = 0.139. PSI = **0.241**: close to the line, so investigate the upstream change before retraining.

When labels are late (loan defaults, chargebacks), watch input drift, the score distribution and proxy metrics in the meantime, and let labels **mature** before training on them.

# Two failure modes to name

- **Training-serving skew:** a feature is computed differently online and offline, for example SQL in training and Python in serving with different null handling. Define each feature once, or use a feature store, and log online features to compare.
- **Leakage:** training data contains information not available at prediction time. A point-in-time join takes the latest feature value **at or before** each event; joining today’s values leaks the future.

# Choosing a threshold by cost

With 2,000 frauds among 2,000,000 daily transactions, a miss costing 100 and a false alarm costing 2: threshold A catches 1,600 and flags 6,000 (4,400 false alarms), costing 40,000 + 8,800 = **48,800**; threshold B catches 1,800 and flags 20,000 (18,200 false alarms), costing 20,000 + 36,400 = **56,400**. The model is the same; the business decision is the threshold.

# Common mistakes

- Fitting a scaler or encoder on all rows before the split.
- Random splits on time-ordered data.
- Serving features in a different order or unit from training.
- Watching only the mean latency or only overall accuracy, so tails and weak slices hide.
- Auto-promoting a model whose gate scored it on data from the same broken pipeline.
- Alerts with no owner, which become noise and are ignored.

# Check yourself

- Live AUC is far below offline AUC. What do you suspect first? *Leakage or training-serving skew: compare the features seen online with those used in training.*
- Why can a candidate with better overall recall still fail the gate? *A slice, such as new customers, may have dropped more than the gate allows.*
- Labels arrive in 60 days. What do you monitor until then? *Input drift, the score distribution and proxy metrics such as the flag rate.*

=== edge-deploy ===
# What interviewers check

Automotive, robotics and IoT teams need models that run on small processors with hard deadlines. Interviewers listen for budgets stated as numbers, quick arithmetic done aloud, and the habit of measuring on the real device before promising anything. A model that is fast on a laptop GPU tells you little about a camera chip.

# Why run on the device

Four reasons push inference to the edge: **latency** (no network round trip), **connectivity** (it works with no signal), **privacy** (raw data stays local) and **cost** (no per-request cloud bill across millions of devices).

Worked example: a camera at 30 frames per second with 100 KB frames produces 3 MB/s, about **10.8 GB per hour**. Running the model locally and sending a 1 KB event each second sends about **3.6 MB per hour**, 3,000 times less.

# The constraints

- Limited flash and RAM, often no GPU, sometimes no floating-point unit.
- Power and heat: sustained load can cause **thermal throttling**.
- Real-time deadlines: **worst-case execution time** (WCET) matters, not the average.
- Coding standards (MISRA C) and process standards (ASPICE, ISO 26262) in vehicles.

Write the budget down first: latency per frame (30 fps leaves about 33 ms), RAM, flash, power and an accuracy floor.

# Making a model smaller and faster

| Technique | What it does | Typical gain |
| --- | --- | --- |
| Quantisation | Float32 to int8 | About 4× smaller, faster |
| Pruning | Removes weights or channels | Real speed-up only when structured or with sparse support |
| Distillation | Small student learns from a large teacher | Large |
| Efficient architecture | Depthwise separable convolutions, smaller input | Large |

A depthwise separable convolution splits a 3×3 convolution into one 3×3 filter per input channel plus a 1×1 convolution. From 32 to 64 channels that is 3·3·32 + 32·64 = 2,336 weights instead of 18,432. On a 56 × 56 output the work falls from about 57.8 million to about 7.3 million multiply-accumulates, a factor of 7.9.

# Quantisation in brief

```
q = round(x / scale) + zero_point      # clip to [-128, 127]
x ≈ (q - zero_point) * scale
```

Worked example: an activation in the range −1.0 to 3.0 gets scale 4 ÷ 255 ≈ 0.01569 and zero point round(−128 + 63.75) = −64. The value 0.5 becomes round(31.875) − 64 = −32, and dequantises to 0.01569 × 32 ≈ 0.502. Real zero maps exactly to −64.

- **Post-training quantisation** needs a small, representative calibration set to find activation ranges.
- **Quantisation-aware training** simulates rounding during training; use it when post-training loses too much.
- **Per-channel** weight scales beat one per-tensor scale when channels have very different ranges.

# Getting to the target

- Export through ONNX, then TensorRT, TFLite (LiteRT), OpenVINO or a vendor toolchain. Each supports only certain operators, so design the model with the target in mind.
- For microcontrollers, generate C code. Tree models become nested `if` statements or tables.
- **Back-to-back testing:** the same inputs through the reference and the converted version must agree within a tolerance, and the final decisions must agree too. An output of 0.501 that becomes 0.497 is only 0.004 apart, yet it flips a 0.5 threshold.
- Then re-measure accuracy on the full validation set, sliced by condition.

# What to measure on the device

Flash, RAM, stack, worst-case and sustained latency, power, and accuracy after conversion. Peak RAM is usually the largest pair of tensors alive at once: a 112 × 112 × 32 input and a 56 × 56 × 64 output hold 602,112 values, about 0.6 MB in int8 and 2.4 MB in float32.

Time the **whole pipeline**: capture, resize, colour conversion, inference and postprocessing. Preprocessing on a slow CPU often costs more than the network.

# Real time

A late answer is a wrong answer. Pre-allocate memory, bound every loop, fix input sizes, pin threads and test under sustained load at the worst temperature. Keep a margin: with a 33 ms deadline and a 20% margin, the worst case must stay below 26.4 ms. A mean of 14 ms with a maximum of 31 ms fails.

Base timing logic on timestamps, not frame counts. An alert that needs 45 frames (1.5 s at 30 fps) fires after 2.25 s if throttling drops the rate to 20 fps.

# Common mistakes

- Colour order (RGB or BGR), layout (channels first or last), normalisation or resize method different from training.
- Calibration data that misses a condition, such as night images.
- Benchmarking the network alone and promising the frame rate of the whole product.
- Reporting average latency instead of worst case and sustained latency.
- Unstructured pruning that leaves dense kernels doing the same work.
- Updating devices in place, so a power cut leaves no working model.

# A good interview story

"The model was accurate but too slow. I measured, found the bottleneck, applied these changes, verified equivalence and met the timing budget." Bring numbers.

# Check yourself

- A 90 MB float32 model must fit in 12 MB of flash. Is int8 quantisation enough? *No: it gives about 22.5 MB, so you also need a smaller architecture, pruning or distillation.*
- Outputs match within tolerance, yet accuracy fell. What else do you compare? *Final decisions near the threshold, and accuracy on the full validation set by slice.*
- Why can latency rise after ten minutes? *Thermal throttling lowers the clock speed under sustained load.*

=== ml-system-design ===
# What interviewers check

Mid-level and senior interviews include a 45-minute open design question: "Design a recommendation feed", "Design fraud detection". There is no single right answer. Interviewers score **structure** (a clear path), **trade-offs** (what each choice costs), **depth** where they probe, and **communication** (thinking aloud and inviting corrections). Naming a model in the first minute is the most common way to lose points.

# A framework you can reuse

1. **Clarify.** Goal, users, scale, latency, constraints. Ask before designing.
2. **Metrics.** One business metric, one offline metric, guardrails.
3. **Data.** Sources, labels, freshness, privacy, biases.
4. **Baseline.** Rules or a simple model. State what it would achieve.
5. **Model.** Features, architecture, training, why this over alternatives.
6. **Serving.** Batch or online, latency budget, caching, cost.
7. **Evaluation.** Offline split that respects time, then an A/B test.
8. **Monitoring and iteration.** Drift, feedback loops, retraining.

Spend the first five minutes on steps 1 and 2. Say your assumptions aloud so the interviewer can correct them early.

# Baselines earn their place

A baseline ships fast, sets the bar and shows whether complexity is worth it. Worked example: popular items reach recall@10 of 0.18, logistic regression 0.22 and a deep model 0.24 at ten times the serving cost. Logistic regression delivers two thirds of the total gain; the deep model must justify the last 0.02 in an A/B test.

# Labels and their biases

Labels can be explicit (people label), implicit (clicks, purchases) or delayed (fraud confirmed weeks later). Watch for selection bias: a lender that approved 6,000 of 10,000 applicants has no outcome for the other 40%, so a model trained on approvals only has never seen how rejected applicants behave. Click data has position bias, because users can only click what was shown.

# Patterns worth knowing

- **Two-stage retrieval and ranking** for search and recommendations.
- **Feature store** for consistent offline and online features.
- **RAG** for question answering over documents, with permission-aware retrieval.
- **Human in the loop** for high-risk decisions and for labelling.
- **Cascade:** a cheap model handles easy cases, an expensive one the rest.

Worked example of a two-stage budget of 200 ms: 40 ms network, 10 ms retrieval of 500 candidates, 30 ms feature fetch, 5 batches of 100 at 8 ms (40 ms) for ranking, 5 ms for rules: **125 ms** in total. Ranking all 10 million items the same way would take 800 seconds.

Stages multiply. If retrieval captures 70% of what the user would watch and the ranker puts 60% of that in the top 10, the system shows 0.42. Raising retrieval to 85% gives 0.51, more than raising the ranker to 70% (0.49).

# Back-of-envelope numbers

A day has 86,400 seconds. Fifty million requests a day is about 579 per second; at three times for peak, 1,736. With 100 per replica and 30% headroom, 23 replicas. Twenty million 256-dimension float32 embeddings take 20.48 GB; int8 cuts that to 5.12 GB. Caches change the arithmetic: with 2 ms hits and 50 ms misses, an 80% hit rate gives 11.6 ms on average, a 50% hit rate 26 ms.

# Evaluation

Offline metrics (recall@k, NDCG, AUC) on a **time-based split** filter ideas cheaply. NDCG rewards putting the most relevant items first: grades 2, 3, 0 give DCG 2 + 3 ÷ log₂3 = 3.893 against an ideal 4.262, so NDCG ≈ 0.913. Online, an **A/B test** on the business metric decides, with **guardrails** such as latency and complaints, run long enough to cover weekly cycles and novelty effects.

# Trade-offs to discuss

- Accuracy against latency and cost.
- Freshness against complexity (batch or streaming).
- Precision against recall, tied to the cost of each error.
- Build against buy.

# Common mistakes

- Naming a model before asking about the goal, scale and cost of errors.
- No baseline, so nobody knows whether the complex model helps.
- Accuracy as the metric for a rare class.
- Random splits on time-ordered data.
- Forgetting cold start for new users and items.
- Capacity planned for the average instead of the peak.
- Feedback loops: training only on what the model chose to show. Add exploration and log propensities.
- Cache keys that ignore part of the input, so users see each other’s results.

# Common questions

Recommendation feed, search ranking, fraud detection, demand forecasting, document question answering, content moderation, and for automotive roles a perception or driver-monitoring pipeline.

# Closing well

Summarise the design, name the biggest risk and say what you would build first.

# Check yourself

- Retrieval recall is 0.6 and the ranker is excellent. What limits the system? *Retrieval: the ranker can only reorder what it receives.*
- Offline NDCG rose but the A/B test is flat. Why might that be? *The offline metric is a weak proxy, or the logged data is biased by the old model.*
- How many requests per second is 8.64 million a day? *100 on average, before allowing for peaks.*

