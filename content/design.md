=== design-cases ===
# How to use these cases

Each case applies the framework from the ML system design topic: **clarify, metrics, data, baseline, model, serving, evaluation, monitoring**. The interviewer is not looking for one correct architecture. They want to see you turn a vague goal into requirements, find the hard part of this particular problem, back your choices with rough numbers, and say what you would build first. Practise each case aloud in about 15 minutes and always end with the biggest risk.

| Case | Core difficulty | First build |
| --- | --- | --- |
| Recommendation feed | Feedback loops | Popularity baseline and impression logging |
| Card fraud | Delayed, biased labels; milliseconds | Rules and shadow scoring |
| Search ranking | Position bias | Keyword search and a judgement set |
| Ad click prediction | Calibration | Logistic regression with calibration |
| Arrival time | Asymmetric cost | Distance baseline and timestamps |
| Content moderation | Rare harm, human capacity | Hashing, rules, review tool |
| Document Q&A (RAG) | Permissions, stale text | Ingestion, retrieval, eval set |
| Driver-assistance perception | Safety, rare events, embedded | Baseline detector and slices |

# The eight cases in brief

**Recommendation feed.** About 50 items within 200 ms for millions of users. Optimise satisfied watch time or return visits, with complaints and latency as guardrails, since clicks alone reward clickbait. Several retrieval sources give a few hundred candidates; a ranking model scores them and a re-ranker adds diversity. A non-click may mean "not seen", and you only observe what the old system showed, so reserve logged exploration slots.

**Card fraud.** Decide in under 100 ms at thousands of payments a second with fraud near 0.1%. Labels arrive weeks later through disputes and declined payments are never labelled. Use rules for hard blocks, streaming counters per card and device, gradient-boosted trees, and a threshold set from costs, with step-up verification for a middle band. Roll out through shadow mode.

**Search ranking.** Return the top 10 from millions of documents in about 300 ms. Measure NDCG@10 on graded human judgements offline and search success online. Clicks carry position bias. Pipeline: query understanding, keyword plus embedding retrieval, a learning-to-rank model on the top few hundred, an optional cross-encoder on the top 30.

**Ad click prediction.** Score about 500 ads in 50 ms; ads rank by bid × probability, so **calibration** matters, not only AUC. Clicks are 1 to 2% of impressions, features are sparse categories, and downsampled negatives must be corrected. Watch log-loss and calibration by slice.

**Arrival time.** Quote a time at ordering and refresh it every 30 seconds (200,000 active orders is about 6,700 predictions a second). Lateness costs more than earliness, so predict an upper quantile or a range. Completed trips hide slow cancelled ones, and preparation timestamps are noisy.

**Content moderation.** 2,000,000 posts a day against 80,000 human reviews. Use two thresholds: automatic action when confident, human review for a middle band sized to capacity. Only flagged posts get reviewed, so a random audit of unflagged posts is the only way to estimate misses.

**Document Q&A.** Answer from 200,000 internal documents in about 5 seconds, respecting who may see what. Filter retrieval by permissions before any text reaches the model, store version metadata so superseded policies are not quoted, and evaluate retrieval and answer faithfulness separately.

**Driver-assistance perception.** A camera at 30 frames a second leaves 33 ms per frame on an embedded chip. Measure recall per class, distance and condition at a fixed false-alarm rate; fleet data skews to dry daylight, so mine rare cases. Add tracking, radar fusion and a safety monitor with graceful degradation.

# Worked example: cost-based thresholds in fraud

A false alarm costs 5 and a missed fraud 95. With a calibrated score p, flagging costs (1 − p) × 5 and approving costs p × 95. They are equal when p = 5 / 100 = 0.05, so flag above 0.05. A payment scored 0.02 costs 4.90 if flagged but only 1.90 if approved, so approve it; one scored 0.08 costs 4.60 if flagged and 7.60 if approved, so flag it. At 5,000 payments a second and a fraud rate of 1 in 1,000, about five frauds arrive every second, which is why small changes in recall matter.

# Worked example: correcting sampled click probabilities

Training kept only 10% of non-click impressions, so the model’s odds are ten times too high. Correct with p = p_model / (p_model + (1 − p_model) / 0.1). A model output of 0.10 becomes 0.10 / 9.1 ≈ 0.011; an output of 0.25 becomes 0.25 / 7.75 ≈ 0.032. If ad A bids 2.00 and ad B bids 0.50, the auction scores are 0.022 and 0.016, so A wins. Using the uncorrected outputs would overcharge advertisers and distort the comparison between ads with different bids.

# Worked example: separating RAG failures

On 200 evaluation questions, retrieval finds the source passage for 180 when it takes the top 20 and re-ranks to 5 (90%), and generation is correct and supported for 85% of those, giving about 77% end to end. Without the re-ranker retrieval falls to 75% and the end-to-end rate to about 64%. Measuring each stage tells you which one to improve.

# Common mistakes

- Jumping to a model before clarifying the goal, the users and the cost of each error.
- Choosing accuracy or clicks as the metric without a guardrail.
- Ignoring label bias: unseen items, unlabelled declines, unreviewed posts, cancelled orders.
- No baseline, so nobody knows whether the complex model earns its cost.
- Forgetting the latency budget, or adding stage times wrongly.
- Reporting one average instead of slices such as night, language or city.
- Skipping the rollout order: offline, shadow, A/B test, then monitoring.

# Check yourself

- Why must the ad model be calibrated, not just accurate at ranking? *Because the probability is multiplied by the bid and sets prices, so its value matters, not just its order.*
- Reviewers can read 80,000 of 2,000,000 posts. What share can the human band hold? *4%.*
- How do you estimate how much harm a moderation system misses? *Review a random sample of unflagged posts and scale the miss rate up.*
