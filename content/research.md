=== event-vision ===
# What interviewers check

Event cameras appear in research labs, drone detection, robotics and automotive pre-development. Interviewers want to hear how the sensor works, what its output looks like, how you turn that output into something a network can use, and where it fails. Numbers help: microsecond timestamps, a dynamic range quoted above 120 dB, and the trail length of a moving object in a long window.

# How an event camera works

A frame camera exposes all pixels for the same time and reads out a full image at a fixed rate. An event camera, also called a dynamic vision sensor, has no frames. Each pixel independently remembers the **log brightness** at its last event. When the current log brightness differs from that memory by more than a **contrast threshold** C, the pixel emits an **event** and resets its memory. Because the comparison is in log units, the pixel reacts to relative change: doubling the light counts the same in a dark corner as in sunlight.

An event is four numbers: **(x, y, t, p)**, the pixel position, a timestamp usually in microseconds, and the **polarity**, ON for brighter and OFF for darker. The output is an asynchronous stream sorted by time. Moving edges produce many events; a still scene seen by a still camera produces almost none.

Worked example: brightness at one pixel rises from 100 to 300 units and C = 0.25. The log change is ln 3 ≈ 1.10, which crosses the threshold 4 times (1.10 / 0.25 = 4.4), so the pixel fires **4 ON events**. The reverse change would give 4 OFF events.

Polarity also carries direction. When a dark object moves across a bright background, its leading edge darkens pixels (OFF) and its trailing edge reveals the background again (ON).

# Why engineers want them

- **Latency.** A change is reported within microseconds to about a millisecond. At 15 m/s a target moves about 0.5 m during one 33 ms video frame, but only about 1.5 cm in 1 ms.
- **Dynamic range.** Often quoted above 120 dB (a brightness ratio of a million to one) against about 60 dB (a thousand to one) for typical frame cameras, so a bright sky and dark trees work in one view.
- **Little motion blur.** There is no exposure time during which an edge smears.
- **Sparse data** in quiet scenes, which saves bandwidth and power.

The data rate depends on the scene. Eight million events per second at 8 bytes each is 64 MB/s, more than greyscale 720p video at 30 fps (about 28 MB/s). Event data is only cheap when the scene is.

# From events to network inputs

Most detectors and pretrained backbones expect images, so the stream is usually converted:

| Representation | What it stores | Keeps |
| --- | --- | --- |
| Count frame | Events per pixel in a window | Activity |
| Polarity frame | ON and OFF counts, or their signed sum | Contrast sign |
| Voxel grid | B time bins, events split between neighbouring bins | Coarse timing |
| Time surface | Most recent timestamp per pixel, decayed | Recency and direction |

Windows are either a **fixed duration**, easy to align with video labels, or a **fixed number of events**, which adapts to activity. Short windows are sparse and noisy; long windows let a moving object leave a trail of speed × window, for example 2 px/ms × 33 ms = 66 px.

Worked example, voxel grid: a window from 0 to 40 ms with B = 5 bins. An ON event at 13 ms has normalised time 4 × 13 / 40 = 1.3, so bin 1 receives 0.7 and bin 2 receives 0.3. The total weight stays 1, and a tiny shift in time changes the tensor only slightly.

When accumulating in numpy, use `np.add.at(frame, (y, x), values)`. The tempting `frame[y, x] += values` silently counts a repeated pixel only once, and busy pixels are exactly the ones that repeat.

# Detection and tracking

A practical recipe is to accumulate short windows, train a standard detector on them with labels in the same coordinates, and pass detections to a Kalman-filter tracker. Against a static background a moving drone or ball becomes a compact blob on an almost empty frame, even in poor light. Rotors and other periodic motion produce dense, regular events: a two-blade rotor at 6,000 rpm passes a pixel 200 times per second.

For fusion with an RGB camera, align both **in space** (calibration or a beam splitter) and **in time**. End each event window at the timestamp of the labelled RGB frame; a 4 ms clock offset at 2 px/ms already moves the label by 8 px.

# Pitfalls

- **Silence.** A static target in front of a static camera disappears. A hovering drone produces few events apart from its rotors, so trackers must coast and fusion with RGB helps.
- **Noise.** Background activity grows in low light; hot pixels fire constantly; mains-powered lights flicker at 100 or 120 Hz.
- **Ego-motion.** On a moving platform every edge fires, so the background is no longer silent and rates rise sharply.
- **Saturation.** Very busy scenes exceed readout bandwidth, delaying or dropping events.

A neighbourhood filter keeps an event only if an adjacent pixel fired within a short time, which removes isolated noise. It can also remove a real target that covers one or two pixels, so check filters on labelled small targets.

# Common mistakes

- Accumulating with fancy indexing, so repeated pixels are undercounted.
- Mixing microseconds and milliseconds in window lengths.
- Swapping x and y, or treating polarity 0 and 1 as −1 and +1 inconsistently.
- Summing ON and OFF into one channel when activity alternates, so it cancels.
- Training with one window length and deploying with another.
- Forgetting that stopped objects vanish.

# Check yourself

- Brightness falls from 400 to 100 with C = 0.25. How many events, of which polarity? *ln 4 ≈ 1.39, so 5 OFF events.*
- Why can a polarity-sum frame look empty over a spinning propeller? *ON and OFF events at the same pixels cancel; use separate channels or counts.*
- What does a voxel grid keep that a count frame loses? *Coarse timing, so the order and direction of motion inside the window.*

=== trajectory-forecasting ===
# What interviewers check

Forecasting questions test whether you can define the task precisely, choose honest metrics, build leak-free data, respect strong simple baselines and recognise when a gain is real. Expect to compute ADE and FDE by hand, explain why constant velocity is hard to beat, and describe how you would evaluate manoeuvres and multiple futures.

# The task

A tracker estimates where an object is now; a forecaster predicts where it will be. The input is the recent track over the **observation horizon**, and the output is a sequence of future positions over the **prediction horizon**. Horizons are given in seconds and converted with the frame rate. At 30 fps, observing 0.4 s is 12 steps, and predicting 0.4 s and 0.8 s is 12 and 24 steps, so each sample needs 36 consecutive tracked positions. Results are reported per horizon because errors grow quickly with time.

# Metrics

At each step the **displacement error** is the Euclidean distance between predicted and true positions.

- **ADE**: the mean error over all forecast steps (and samples).
- **FDE**: the error at the last step, averaged over samples.
- **mIoU**: when forecasting boxes, the mean intersection over union over the horizon, which also checks size.

Worked example: true future (10, 0), (20, 0), (30, 0); predicted (10, 0), (20, 3), (34, 3). Errors are 0, 3 and √(4² + 3²) = 5, so **ADE = 2.67** and **FDE = 5**.

Units and definitions matter. A pixel error at 640 × 360 is twice as large, relative to the scene, as the same pixel error at 1280 × 720. An ADE on box corners is not an ADE on centres. If a table shows FDE smaller than ADE while errors should grow along the path, suspect swapped columns or a different metric.

# Baselines

**Constant position** keeps the object still; **constant velocity** (CV) extends the latest velocity. Over short horizons objects have inertia, so CV is surprisingly strong, and a learned model is interesting only by how much it beats it. A **CV Kalman filter** gives a better velocity than two raw points: filter the observed track, then run only predict steps over the horizon. The mean follows a straight line and the covariance grows each step. Tune its noise settings on validation forecast error.

Worked example: observed (0, 0), (2, 1), (4, 1), (7, 2). Using the last step, v = (3, 1) and the forecast two steps ahead is (13, 4). Averaging over three steps, v = (7, 2) / 3 and the forecast is about (11.67, 3.33). Short windows react faster; longer ones resist noise.

CV fails on manoeuvres. Under an ignored constant acceleration a, its error after time t is ½at². With a = 2 m/s², that is 0.16 m at 0.4 s and 0.64 m at 0.8 s: doubling the horizon quadruples the error.

# Learned forecasters

An **LSTM encoder–decoder** reads the history into a hidden state and rolls out the future, often feeding back its own predictions. A **Transformer** embeds each step with a positional encoding, attends over all of them, and can output all future steps at once, which avoids compounding errors. Useful habits for both:

- predict **offsets** from the last observed position;
- give **velocities** as inputs;
- predict a **residual** on top of a CV or Kalman forecast, so the network learns only what physics misses;
- fit normalisation on training data only.

An autoregressive decoder trained only on ground-truth previous steps meets its own errors for the first time at test: this exposure bias can make errors snowball.

# Data and leakage

Samples are windows cut from long sequences with a small stride. With 36-step windows and stride 3, neighbouring windows share 33 positions. A random window split puts near-copies of training samples in the test set, so the model looks far better than it will be on new recordings. **Split by sequence**, keep validation sequences for tuning and checkpoint selection, and touch the test set once.

# Evaluate where it matters

Overall averages are dominated by easy, smooth motion. Report **manoeuvre segments** separately, for example windows where the true future deviates from the CV forecast by more than a threshold.

| Model | Straight (900) | Manoeuvre (100) | Overall |
| --- | --- | --- | --- |
| CV | 10 | 60 | 15.0 |
| A | 9 | 66 | 14.7 |
| B | 11 | 45 | 14.4 |

Both models beat CV overall, but only B helps on manoeuvres, which is what a collision-avoidance planner needs.

# Multiple futures

From the same history an object might turn left, turn right or continue. A single forecast trained with squared error predicts the average, which can match none of them. Multi-future models output K hypotheses. **minADE_K** and **minFDE_K** score the closest one. They fall as K grows, even with random extra guesses, so compare at the same K and state the convention: some benchmarks take each minimum independently, others report the ADE of the hypothesis with the best FDE. Add probability-aware measures, such as likelihood or the coverage of calibrated regions.

# Common mistakes

- Random window splits instead of sequence splits.
- Mixing metrics, resolutions or sample sets in one column.
- Missing or untuned constant-velocity and Kalman baselines.
- Only overall numbers; nothing on manoeuvres.
- One seed, and gains smaller than the run-to-run spread.
- minADE at large K compared with single-output models.

# Check yourself

- Errors grow linearly from 1 px to 12 px over 12 steps. ADE and FDE? *6.5 and 12.*
- Why does a random window split flatter results? *Overlapping windows put near-copies of training samples into the test set.*
- Hypothesis A has ADE 4, FDE 9; B has ADE 5, FDE 6. Independent minimums? *minADE 4 and minFDE 6, from different hypotheses.*

=== conformal-prediction ===
# What interviewers check

Safety-minded teams ask how you would put an honest margin around a prediction. You should be able to run split conformal prediction by hand, including the n + 1 correction, state the guarantee and its assumption, explain why coverage and size are both reported, and adapt the method to multi-step forecasts and to drift.

# The idea

A point forecast says where a drone will be; a planner also needs to know how far off it could be. Many models produce uncertainty, but a Kalman covariance or a predicted variance is right only if the model’s assumptions hold, and in practice such regions are often overconfident. **Conformal prediction** sets the size of prediction regions from real errors on held-out data, and guarantees coverage under one main assumption: calibration and test data are exchangeable, for example drawn independently from the same distribution.

# Split conformal, step by step

1. Train any model on the **training** set.
2. On a separate **calibration** set of n examples, compute a **nonconformity score** for each, for example the absolute error, or the Euclidean error of a 2D position.
3. Sort the scores and take the k-th smallest, with **k = ⌈(n + 1)(1 − α)⌉**. Call it q̂.
4. For a new input, the region is every value whose score would be at most q̂: the interval ŷ ± q̂, or a disc of radius q̂ around a 2D forecast.

Worked example: nine calibration errors, sorted, are 4, 6, 7, 9, 10, 12, 15, 18 and 25 px. For α = 0.2, k = ⌈10 × 0.8⌉ = 8, so q̂ = 18 px and each forecast gets a disc of area π × 18² ≈ 1,018 px². For α = 0.1, k = 9 and q̂ = 25 px. For α = 0.05, k = ⌈9.5⌉ = 10 > 9, so no finite radius works and more calibration data is needed.

# Why n + 1, and what is guaranteed

Add the new test point to the n calibration points. If all n + 1 are **exchangeable**, for example independent draws from one distribution, the test score is equally likely to take any of the n + 1 ranks. It is at most the k-th calibration score exactly when its rank is at most k, which has probability k / (n + 1). Choosing k as above makes this at least 1 − α:

**P(Y_test in region) ≥ 1 − α**, for any model and any error distribution.

With continuous scores and no ties, coverage is also at most 1 − α + 1 / (n + 1). For n = 19 and α = 0.1, k = 18 and coverage is exactly 18 / 20 = 0.90. A plain 90th percentile of the 19 values interpolates near the 17.2th value and under-covers.

The guarantee is **marginal**: averaged over test examples. It says nothing about each kind of input and nothing about region size. It also fails if calibration and test data differ.

# Coverage and size

Report both. **Coverage** checks validity; **size** (mean width, radius or area) checks usefulness. A region as large as the image always covers and never helps, so compare sizes only among methods that reach the target. Measured coverage is itself noisy: its standard error is about √(c(1 − c)/m), roughly one percentage point for 1,000 test points at 90%, and overlapping windows from few sequences make the effective m smaller.

Conformal calibration does not make a weak model good, but it turns a better model into smaller valid regions: a model with smaller errors gets a smaller q̂.

# What breaks it

- **Distribution shift:** new conditions, targets or sensors.
- **Leakage:** calibration errors measured on training data are too small.
- **Correlation:** many overlapping windows from a few sequences behave like few examples.
- **Selection:** picking α or the score after looking at test coverage.

Always slice coverage by groups such as speed or distance. Worked example: 800 slow windows covered at 98% and 200 fast windows at 58% average to exactly 90%, yet fast targets escape 42% of the time. **Group-conditional (Mondrian) calibration** gives each group its own threshold and guarantee.

# Adaptive regions

Any score that is fixed before calibration (not fitted to the calibration data) keeps the guarantee, so design scores that adapt. A **normalised score** divides the error by a predicted difficulty σ̂(x), such as a learned error estimate or a Kalman standard deviation; the radius becomes q̂ × σ̂(x). With q̂ = 1.8, a forecast with σ̂ = 5 px gets 9 px and one with σ̂ = 30 px gets 54 px. **Conformalised quantile regression** calibrates learned lower and upper quantiles in the same spirit.

# Multi-step forecasts

Errors grow with the horizon, so calibrate a radius **per step** or per reported horizon. Each step then has its own marginal guarantee, but these do not combine: five independent 90% steps hold together only about 0.9⁵ ≈ 59% of the time. For **joint** coverage of the whole path, use Bonferroni (α / T per step, conservative) or calibrate one score per trajectory, maxₜ eₜ / σₜ, which uses the real correlation between steps and usually gives smaller regions.

# Drift: adaptive conformal inference

When conditions drift, **ACI** updates a running level after each outcome: αₜ₊₁ = αₜ + γ(α − errₜ), with errₜ = 1 after a miss. With α = 0.1 and γ = 0.05, one miss moves αₜ from 0.1 to 0.055, so the next region is wider; each hit raises it by only 0.005. The long-run miss rate is pushed towards α. ACI needs the true outcomes, which a forecaster receives a moment later, and γ trades reaction speed against stability.

# Common mistakes

- np.quantile without the n + 1 correction.
- Calibrating on training data.
- Claiming per-input or per-group coverage from a marginal guarantee.
- Comparing region sizes between methods with different coverage.
- Presenting per-step regions as whole-path regions.
- Choosing α after looking at the test set.

# Check yourself

- n = 99 and α = 0.05: which score is the threshold? *The 95th smallest, since ⌈100 × 0.95⌉ = 95.*
- Method A covers 95% with large regions, B 88% with small ones, target 90%. Which is better? *A; B is not valid at this target, so its size does not count.*
- One ACI step from αₜ = 0.1 after a miss, with γ = 0.01? *0.1 + 0.01 × (0.1 − 1) = 0.091.*

=== research-methods ===
# What interviewers check

Research roles, and many applied ones, probe judgement more than knowledge: how you read, how you design a fair experiment, whether you can tell a real gain from noise, and whether your tables can be trusted. Expect questions like "How did you know your improvement was real?" and "Tell me about a result that did not reproduce."

# Reading papers efficiently

Read in passes. The **first pass** (five to ten minutes) covers the title, abstract, figures, main table and conclusion, and ends in a decision: drop, keep for later, or read now. The **second pass** (about an hour) covers the method, data, split, metric and baselines, and asks whether the numbers support the claim. The **third pass** is for the few papers you will build on: details and assumptions, well enough to re-implement them.

Worked example: 30 candidate papers. A first pass at 8 minutes each takes 4 hours, a second pass on the best 8 takes about 8 hours, and a third pass on 2 takes about 10 hours, around 22 hours in total instead of about 150 for reading everything deeply.

For each paper you keep, write a short note under its reference number: the claim, the data and split, the **exact metric** behind each number, and the limitations. Most comparison mistakes come from recalling a number months later without its definition.

# A numbered reference list

Keep **one** numbered list for the whole project and cite by number everywhere, so [3] always means the same source. Append new sources instead of inserting them, so numbers stay stable. Note what each reference is used for: dataset, metric, baseline or method. Every copied number, implemented method, dataset and metric definition carries a citation.

Before sharing a draft, check two things automatically: every cited number exists in the list, and every listed reference is cited. Example: text citing [1], [3, 5] and [6–7] against a list of 1 to 6 has **7 missing** and **2 and 4 unused**.

# Designing experiments

Start from a written question with its metric and data, and decide in advance what counts as a positive answer. Include **simple baselines** (constant velocity, a tuned Kalman filter), the **strongest method you can run**, and a **control**: the same model without your change, with the same data, budget and tuning effort. Change one thing at a time. If a new network with new inputs is compared with an old network with old inputs, you cannot tell which change helped.

**Ablations** remove one component at a time from the full method. Read them against the noise: if removing a component costs 6.8 px with a spread of about 1 px, it matters; if removing another costs 0.7 px, about one standard deviation, the effect is unclear; and if removing a third **improves** results, that is a finding to report, not hide.

# Seeds, noise and fair claims

Training is random, so run at least three seeds and report **mean ± sample standard deviation** (divide by n − 1). Worked example: 16.1, 15.5 and 15.8 px give a mean of 15.8 and deviations 0.3, −0.3 and 0, so the sample variance is 0.18 / 2 = 0.09 and the result is **15.8 ± 0.3**. A rival at 15.6 ± 0.4 is not clearly better; one at 14.2 ± 0.2 is.

With few test sequences, show **per-sequence** results, compare methods **paired** on the same samples, and use leave-one-sequence-out or a bootstrap over sequences for intervals. Trying many variants and reporting the best test score selects lucky noise; choose on validation and confirm once on test.

# Honest results tables

Tables often mix your measurements with numbers copied from papers. Tag every row:

| Row | Numbers from | Method from |
| --- | --- | --- |
| Copied Kalman result reported by [4], defined in [7] | [4] | [7] |
| Your re-implementation of [5] | this work | [5] |
| Your new method | this work | this work |

Put numbers in one column only if they share the **metric, units, split and samples**. Box and centre errors, different resolutions or different test samples go in separate blocks labelled indicative. Bold winners only within comparable rows, and say where your method loses.

Worked example of a fix: a draft shows a published LSTM at 120 px and "our LSTM" at 40 px and claims a threefold gain. The notes reveal that the published value is a box error on the paper’s own samples, while ours is a centre error on our own windows. The corrected table separates the blocks, tags every row and withdraws the claim with a short note. The fair comparison left is against your own baselines.

Also check copied numbers for internal consistency. If a paper reports FDE below ADE for every model although errors grow with the horizon, do not compare with those numbers until the inconsistency is explained.

# Reproducibility and leakage

Keep code in version control and record the commit with every result; keep settings in config files with logged seeds; store split files listing which sequences are in each set; record library versions and hardware; write results from scripts, never by hand.

Leakage checklist: split by sequence, subject or time rather than by overlapping window; fit normalisation on training data only; tune and pick checkpoints on validation; remove duplicates across splits; touch the test set once. In one typical case an impossible 6 px result became 15 px after a sequence split, 15.2 px after refitting the scaler on training data, and 15.9 px after picking the checkpoint on validation.

# Correcting mistakes

When you find an error in results you have shared, tell people promptly, say exactly what was wrong and which conclusions change, fix the cause and rerun what depended on it, record the correction visibly, and add a check so it cannot recur. A result that does not reproduce in your setting should be reported as exactly that, with the differences listed, not as proof that the original paper is wrong.

# Common mistakes

- Comparing different metrics, resolutions or samples as if they were the same.
- Missing or untuned simple baselines.
- One seed, and differences inside the noise reported as wins.
- Window-level splits, scalers fitted on all data, test-set tuning.
- Broken citations and silently replaced numbers.

# Check yourself

- You re-implement the method of [5]. How is the row tagged? *Numbers from this work, method from [5].*
- Three seeds give 15.0, 15.6 and 14.4. Mean and sample std? *15.0 and 0.6.*
- Which split prevents leakage between overlapping windows? *A split by sequence, so every window of a recording is in one set.*
