=== verify-loops ===
# What interviewers check

Teams that put LLMs into real products quickly learn that fluent output is not the same as correct output. Interviewers for GenAI and MLOps roles want to hear how you would make generated queries, code or designs trustworthy: which checks you would build, how a failed check turns into a repair, when you would stop retrying, and where a person must sign off.

# Models suggest, checks decide

The central idea is a division of labour. The **model proposes** a candidate: a SQL query, a function, a circuit, a JSON tool call. **Deterministic checks decide** whether it is accepted. A deterministic check gives the same verdict for the same input every time, so it can be tested, trusted and debugged. Asking the model whether its own answer is right is not such a check: it is one more prediction, and a model that misunderstood the task will often misjudge its answer in the same way.

| Generated thing | Typical checks |
| --- | --- |
| SQL | Parser, schema and allow-list, read-only guard, run on a sample database |
| Code | Compiler, linter, type checker, unit tests |
| Engineering design | Component database, design rules, simulation |
| Tool-call JSON | Schema validation, value ranges |

Only a candidate that passes reaches a user or the next system. A failure produces an error message that becomes feedback for another attempt.

# Building validators

A good validator is deterministic, specific and structured: it returns a code, a location and, where possible, the allowed values, for example `unknown_column, table=orders, allowed=[id, customer_id, total]`. Codes let the loop route failures and spot repeats; details let the generator fix the exact problem. Validators are code, so they need their own tests: a check that wrongly rejects good candidates wastes attempts, and one that wrongly accepts bad ones defeats the purpose.

Run checks **cheapest first**, like a funnel.

Worked example: parse (1 ms), schema (2 ms) and a run on a sample database (200 ms). Of 100 candidates, 10% fail parsing and 10% of the rest fail the schema check. Cheapest first costs 100 × 1 + 90 × 2 + 81 × 200 = **16,480 ms**. Running the database check first on all 100 already costs 20,000 ms. The more candidates the cheap checks reject, the bigger the saving.

# Classifying failures

Each failure belongs to a class, and each class has its own response:

- **Format:** the output does not parse. Repair with the parse error.
- **Content:** a test fails or a rule is broken. Repair the part that failed.
- **Environment:** a tool timed out or a service is down. Retry later and do not charge the attempt to the generator.
- **Specification:** the request is impossible, contradictory or ambiguous. Stop and ask a person.

Without classification, every failure triggers "try again", and the loop spends money on problems that no regeneration can solve.

# Targeted repair

A candidate usually has parts: functions, query clauses, design blocks. When one part fails, regenerate **only that part**, give the generator the exact error and the frozen passing parts as context, then re-run **all** checks, because a local change can still break an interface.

Worked example: a module has 4 functions of about 500 tokens each, each right with probability 0.9. One fails. Regenerating the whole module costs 2,000 tokens and gets all four right with probability 0.9⁴ ≈ **0.66**. Repairing only the failing function costs 500 tokens and succeeds with probability **0.9**, because the other three are already known to pass.

# Avoiding futile retries

Every loop needs a budget on attempts, time and cost. Budgets alone are crude, so also watch **progress**. Record a failure signature per attempt, such as the sorted list of failing checks, and stop when it repeats. Keep the whole history, because a loop can **oscillate**: fixing A breaks B, fixing B breaks A, and two consecutive attempts never match.

Retry maths explains the diminishing returns. If attempts were independent with success probability 0.4, the chance of success within 3 attempts is 1 − 0.6³ = **0.784**, and within 5 it is 1 − 0.6⁵ ≈ 0.922. Real failures are correlated, so real gains are smaller, and for a specification failure the chance stays at zero. When the loop stops, change strategy (a different prompt, a stronger model, a smaller sub-task) or escalate with the evidence.

# Red-teaming

Ordinary checks confirm the expected behaviour on expected inputs. A **red-team** step assumes there is a flaw and hunts for it: edge cases and property-based tests for code, injection and access attempts for SQL, worst-case temperature and tolerances for designs. A generated `final_price(price, discount_pct)` that passes tests at 10%, 25% and 50% returns 50 × (1 − 1.2) = −10 for a 120% discount. Every finding becomes a permanent deterministic check or regression test.

# Human checkpoints and traceability

Put a **human checkpoint** before irreversible or costly actions: merging to production, manufacturing, emailing customers, spending money. Show the reviewer the evidence (checks passed, what changed, red-team findings), and watch for rubber-stamping: a gate that approves everything within seconds is not a real control.

A **requirement traceability matrix** links each requirement to its checks and their latest evidence. With 6 requirements, 5 with checks and 4 passing, only 4 of 6 (67%) are verified. A pipeline can be all green while an important requirement has no check at all, so use "all must-have requirements verified" as the release gate.

# A text-to-SQL loop in numbers

Of 1,000 daily questions, 700 pass first time. Of the 300 failures, 60 are specification failures and go back to the analyst as clarifying questions. The other 240 are repairable, and each round fixes half of those still failing: 120 in round one, 60 in round two. That gives 880 accepted answers and 60 honest "could not answer" replies, for 1,360 generator calls in total.

# Common mistakes

- Treating the model’s self-assessment as verification.
- Free-text errors such as "invalid", which cannot be routed or repaired precisely.
- Retrying everything, including impossible specifications and infrastructure outages.
- Regenerating the whole output when one part failed, and breaking parts that had passed.
- Comparing only the last two attempts and missing oscillation.
- Untested validators that reject good work.
- A human gate that sees only the output, not the evidence.

# Check yourself

- Why should an environment failure not use up the generator’s attempt budget? *It says nothing about the candidate; the same candidate might pass once the tool recovers.*
- Each of 5 parts is right with probability 0.9. About how likely is a full regeneration to get all five right? *0.9⁵ ≈ 0.59, against 0.9 for repairing only the failing part.*
- A matrix shows 20 requirements, 16 with checks and 14 passing. What share is verified? *14 of 20, which is 70%.*

=== gated-automation ===
# What interviewers check

Putting a model in charge of real decisions is less about the model than about the gate around it. Interviewers want to know whether you can tell a good score from a trustworthy one, choose a threshold from a business requirement, keep leakage out of the features, roll out safely and keep records that make every decision explainable.

# Autonomy per case, not per system

A gated system picks an **autonomy level for each case**. **Automatic** means the system acts alone, logs the decision and has a sample reviewed. **Assisted** means it suggests and a person confirms or changes the suggestion. **Manual** means a person handles the case from scratch. Two thresholds on a calibrated score create the three bands, for example automatic at 0.95 or more, assisted from 0.70 to 0.95 and manual below 0.70. Risk rules can override the score: a legal complaint or a large refund stays manual however confident the model is.

Worked example: 10,000 cases a day, of which 55% are automatic, 30% assisted (2 minutes each) and 15% manual (6 minutes each). People spend 3,000 × 2 + 1,500 × 6 = 15,000 minutes, or **250 hours**, instead of 1,000 hours if every case were manual. If automatic decisions are 98% correct, about 110 of the 5,500 automatic actions a day are wrong. Whether that is acceptable is a business decision, which is why thresholds must come from requirements, not habit.

# Calibration

A threshold of 0.95 only means "about 95% right" if the model is **calibrated**: among cases scored around p, about a share p are correct. Deep networks are often **over-confident**. A **reliability diagram** bins predictions by confidence and plots accuracy against mean confidence. Points below the diagonal are over-confident, points above it are under-confident. Always show the counts, because a bin with five cases says little.

**Expected calibration error (ECE)** summarises the gaps:

```
ECE = sum over bins of (n_bin / N) × |accuracy_bin − confidence_bin|
```

Worked example: 20 predictions at confidence 0.65 with accuracy 0.60, 30 at 0.85 with 0.70, and 50 at 0.95 with 0.80. ECE = 0.2 × 0.05 + 0.3 × 0.15 + 0.5 × 0.15 = **0.13**. The gaps are absolute, so errors in different bins cannot cancel. ECE depends on the binning, so compare models with the same bins.

**Temperature scaling** divides every logit by one number T, fitted on validation data by minimising negative log-likelihood. T above 1 softens over-confident predictions. Two-class logits [2, 0] give about 0.88; at T = 2 they become [1, 0] and give about 0.73. All logits are divided by the same positive number, so the predicted class and the accuracy do not change. Platt scaling and isotonic regression are alternatives with more flexibility.

# Selective prediction and thresholds

Letting the model abstain is **selective prediction**. **Coverage** is the share automated; **selective precision** is how often those automated cases are right. Raising the threshold trades coverage for precision. To choose a threshold, agree a requirement (for example at least 90% correct), sweep candidate thresholds on held-out, time-split data, and pick the **lowest** threshold that meets it, because that automates the most. Add a margin for sampling noise, and check important segments separately: an average ECE can hide one over-confident segment. Precision need not fall steadily as the threshold drops, so check every candidate rather than stopping at the first dip.

# Let ML decide, let the LLM write

Many workflows contain a decision and some writing. A classic classifier trained on labelled history gives a fast, cheap, deterministic score that can be calibrated, thresholded and audited, so it makes the **decision**. An LLM is good at language, so it **writes**: the hand-over note, the reply, the report. It receives the decision, the score and the case fields, cites them, and a deterministic check confirms that every cited number and name matches the record. The LLM never changes the decision; a disagreement is logged for review.

# Time-zero features

Every prediction has a **time zero**, the moment the decision is made, and a feature is allowed only if it was known then. Obvious leaks are outcomes such as resolution time or the number of replies. Subtle leaks are fields overwritten later (a category corrected by an agent), aggregates over the whole dataset, and random splits that put a customer’s later records in training. Build features from event logs or point-in-time snapshots and validate with a time-based split. A model with 0.97 AUC offline and 0.80 live almost certainly leaks.

# Shadow mode and staged go-live

In **shadow mode** the model runs on live traffic and only logs what it would do. Example: of 2,000 tickets it would automate 1,200 (60% coverage), and people agreed on 1,140 (95% precision). Remember that agreement with people is only as good as the people, so sample the disagreements. Then go live in steps: assisted, automatic on 10% of eligible traffic, 50%, then 100%. Each step has entry and rollback criteria, there is a kill switch, and a random sample of automated cases stays under human review.

# Logging every decision

For each decision, log the case id, the timestamp, the model, threshold and configuration versions, the inputs as they were at time zero, the score, the decision and level, who acted (including overrides), and the later outcome. These logs support audit, daily monitoring of precision, coverage, override rate and calibration by segment, replay of new models on old inputs, and training data. Automated cases that nobody reviewed have no independent label, which is another reason to keep a review sample.

# Common mistakes

- Treating raw scores as probabilities without checking calibration.
- Fitting temperature or thresholds on training data.
- Choosing a threshold by habit (0.5 or 0.9) instead of from a requirement.
- Features that were not known at time zero; random splits.
- Going straight from offline results to full automation.
- Letting the LLM override a calibrated decision.
- Logging decisions without versions or outcomes.
- Rubber-stamped assisted mode that quietly becomes automatic.

# Check yourself

- Does temperature scaling change accuracy? *No: dividing all logits by the same positive T keeps their order, so the predicted class is unchanged.*
- A bin holds 40 predictions with mean confidence 0.9 and 28 correct. What does it show? *Over-confidence: accuracy 0.7 is 0.2 below the confidence.*
- Why choose the lowest threshold that meets the precision target? *It gives the largest coverage that still meets the requirement.*

=== embedded-perception ===
# What interviewers check

Perception and edge roles are not only about models. Interviewers want to see that you understand the software around the model: how a camera frame gets from the sensor into memory, how tasks share a small processor without missing deadlines, how time is kept consistent across sensors, how you prove the pipeline fits its latency and memory budget, and how you find out what went wrong on a device in the field.

# A layered stack

A camera that detects pedestrians on a small computer is mostly start-up code, an operating system, drivers, buffers, clocks and logs, with the learned model near the top. To keep it manageable the software is built in **layers**, each offering a defined interface to the one above:

| Layer | Contains |
| --- | --- |
| Hardware and board support | Boot, clocks, memory map, peripherals |
| Basic software | RTOS or OS behind an **OS abstraction layer** |
| Drivers | Camera interface, control bus, DMA, other sensors |
| Middleware services | Frame buffers, time base, logging, diagnostics, messaging |
| Application | Preprocessing, the model, post-processing, output |

The payoff comes when something changes. Porting to a new chip rewrites the board support, the OS abstraction layer and the camera driver, while the middleware and pipeline stay the same. The model is recompiled and re-verified, not redesigned.

# Basic software and real-time scheduling

An **RTOS** runs the highest-priority ready task. Real-time means the worst-case response is known and bounded, not that everything is fast. Application code calls an **OS abstraction layer** (create task, send to queue, lock mutex), so moving to another OS, or to a desktop for tests, means re-implementing only that layer. Beware **priority inversion**, where a low-priority task holds a mutex the high-priority task needs while a medium-priority task runs; mutexes with priority inheritance fix it.

Worked example: four tasks use 5 of 50 ms, 20 of 50 ms, 1 of 10 ms and 5 of 100 ms, giving a utilisation of 0.10 + 0.40 + 0.10 + 0.05 = **0.65**. With rate-monotonic priorities, four tasks are guaranteed to meet their deadlines if utilisation is at most 4 × (2^0.25 − 1) ≈ **0.757**, so this set is schedulable. The bound is sufficient, not necessary.

# Drivers and camera state machines

A camera driver powers the sensor in sequence, writes its configuration registers over a control bus and reads them back, sets up DMA, and delivers each frame with a timestamp and sequence number. Model it as an explicit **state machine** (off, powered, configured, streaming, recovering, error) with only legal transitions. On a fault, the driver reports a fault code, marks outputs invalid and tries a **bounded** recovery.

Worked example: at 30 fps, detecting a lost link after 3 missed frames takes about 100 ms, the reset 50 ms, reconfiguration 120 ms and the first good frame 33 ms. That is an outage of about **303 ms**, during which the system must know that perception is unavailable.

# Frame buffers and DMA

**DMA** writes frames straight into memory, so the CPU handles only pointers. Buffers come from a **pool** allocated once at start-up, each with exactly one owner at a time, passed between stages without copying (**zero-copy**). Two classic bugs are stale data in the CPU cache after a DMA write (invalidate the cache or use non-cacheable memory) and a stage reading a buffer it has already released.

A 1920 × 1080 frame has 2,073,600 pixels: about 3.1 MB in YUV 4:2:0 (1.5 bytes per pixel), 4.1 MB in YUV 4:2:2 and 6.2 MB in RGB. Four 4:2:2 buffers need about 16.6 MB, and at 30 fps one camera moves about 124 MB/s through memory.

# Timestamps and synchronisation

Fusion needs the time the light was captured, so use a **hardware timestamp at exposure**, not the software arrival time, which varies with load. Sequence numbers reveal dropped frames. Rolling-shutter sensors capture rows at different times, which skews fast objects. All sensors need one **time base**, kept continuously synchronised because clocks drift: 50 ppm is 30 ms after 10 minutes. At 30 m/s, a 20 ms timing error becomes 0.6 m of position error.

# Latency and memory budgets

End-to-end **latency** is the sum of the stage times plus queueing. If stages run on separate units they overlap, so the **frame rate** is limited by the slowest stage, which must fit in the period (33.3 ms at 30 fps). Use measured worst-case times on the target. When a stage overruns, bound the queue and keep the newest frame, counting every drop.

Worked example: stages of 33, 8, 4, 25, 6 and 4 ms give 80 ms against a 100 ms deadline (a 20% margin). The slowest stage, 33 ms, just fits the period. A new 38 ms model would break the rate even though its 93 ms latency still meets the deadline. Memory is budgeted the same way: buffers, weights, activations and stacks, with a margin.

# Logging and diagnostics

Time-critical tasks write compact binary records into a ring buffer that a low-priority task drains. When the ring is full, a record is dropped and counted; the real-time task never blocks. Keep counters (frames received, dropped, late), latency histograms per stage, health data (temperature, clock, memory high-water marks) and **fault codes** with timestamps. Raw video at about 93 MB/s cannot be recorded all the time, but metadata at 200 bytes per frame is only 6 kB/s. So log metadata always, and save a short ring of recent frames when a trigger fires.

# Where the model fits

The model is one component behind a **contract**: exact input format, an output with boxes, classes, confidences, the source frame timestamp and a validity flag, a worst-case execution time and a memory budget. It is compiled or quantised for the accelerator with fixed shapes. A timeout, plausibility checks and a degraded mode surround it, and its version appears in every output. A new model that keeps the same formats still has to be checked against the timing and memory parts of the contract on the target.

# Common mistakes

- Pipeline code that talks to the RTOS or sensor registers directly, so nothing can be ported.
- Using software arrival time as the frame timestamp; synchronising clocks only once.
- Unbounded queues that let latency grow without limit.
- Allocating memory per frame; forgetting cache invalidation after DMA.
- Logging that blocks a real-time task.
- Republishing old detections while the camera recovers.
- Budgets built from desktop averages instead of worst-case timings on the target.

# Check yourself

- Stages of 30, 10, 25 and 5 ms run on separate units at 30 fps. What are the latency and the limiting stage? *Latency 70 ms; the 30 ms stage limits the rate, and it fits the 33.3 ms period.*
- How big is a 1920 × 1080 frame in YUV 4:2:0? *2,073,600 × 1.5 = 3,110,400 bytes, about 3.1 MB.*
- Why use the hardware exposure timestamp? *Software arrival times vary with load, and at speed each millisecond of error becomes position error.*
