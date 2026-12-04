=== ml-fundamentals ===
# What interviewers check

These questions appear in every data science and AI interview, at every level. You need crisp definitions, a real example for each, and the habit of asking "how would I know?" before trusting a score.

# What learning means

In ordinary programming you write the rules. In machine learning you give examples and the computer finds the rules. A classic definition: a program learns from experience **E** for a task **T** if its performance **P** on T improves with E. For a spam filter, T is labelling emails, E is thousands of emails users have already labelled, and P is the share of new emails labelled correctly.

- **Supervised learning** has a target column. **Classification** predicts a category (spam or not); **regression** predicts a number (a price).
- **Unsupervised learning** has no target and looks for structure, such as customer segments.
- **Reinforcement learning** learns from rewards for actions, such as a robot that is rewarded for moving forward.

The data is a table: each row an instance, the columns used for prediction are the **features** X, and the column to predict is the **target** y. The values the model learns are its **parameters**; settings you choose, such as tree depth, are **hyperparameters**.

# Generalisation and splitting

The only score that matters is the score on data the model has not seen. Hold part of the data back:

- **Training set**: the model learns from it.
- **Validation set** or **cross-validation**: you compare models and tune hyperparameters on it.
- **Test set**: used once, at the end, for an honest estimate.

Stratify for imbalanced classes, split by **time** for time series (train on the past, validate on the future), and split by **group** when one patient, user or machine has many rows.

**Worked example: counting a split.** 10,000 rows. Hold out 15% as a test set: 1,500 rows. The remaining 8,500 go into 5-fold cross-validation: each fold validates on 1,700 rows and trains on 6,800, and every row is used for validation exactly once. With 10 folds each model would train on 7,650 rows.

# Bias and variance

- **High bias (underfitting).** Training and validation scores are both poor and close together. Fix with a richer model or better features; more data alone will not help.
- **High variance (overfitting).** The training score is high and the validation score much lower. Fix with more data, regularisation, a simpler model or early stopping.

Choose the model by validation error. A tree with depth 1 might score 30% training error and 31% validation; depth 4, 12% and 14%; depth 12, 1% and 22%. Depth 4 wins because its validation error is lowest; the gap only tells you what kind of problem the others have.

# Measuring a classifier

A **confusion matrix** counts true positives (TP), false positives (FP), false negatives (FN) and true negatives (TN).

- **Accuracy** = (TP + TN) / all. Misleading when classes are unequal.
- **Precision** = TP / (TP + FP): when the model says positive, how often is it right?
- **Recall** = TP / (TP + FN): of all real positives, how many did it find?
- **F1** is the harmonic mean of precision and recall; **F-beta** with beta above 1 weighs recall more.
- **ROC curve** plots the true-positive rate against the false-positive rate over all thresholds; **AUC** is the chance that a random positive scores above a random negative.

**Worked example: a 95% accuracy that means little.** 1,000 emails, 100 of them spam. TP = 80, FN = 20, FP = 30, TN = 870. Accuracy is 950 / 1,000 = 95%, but a model that never flags spam already scores 90%. Precision is 80 / 110 ≈ 0.73, recall 80 / 100 = 0.80, F1 ≈ 0.76. Which error matters more depends on the cost: in cancer screening a missed case is worse, so watch recall; for a spam filter that hides real emails, watch precision. Raising the threshold usually raises precision and lowers recall; AUC does not depend on the threshold.

# Data leakage

Leakage is training on information you will not have at prediction time. Typical causes:

- Fitting a scaler, imputer, encoder or resampler on the full dataset before splitting.
- A feature that is recorded after the outcome.
- Duplicates, or the same user, in both train and test.

The rule: split first, then fit every preprocessing step on the training fold only. A pipeline does this automatically inside cross-validation.

```python
from sklearn.pipeline import make_pipeline
model = make_pipeline(StandardScaler(), LogisticRegression())
scores = cross_val_score(model, X, y, cv=5)   # scaler refitted in each fold
```

A small demonstration: training values 10, 20, 30 and a test value 100. Scaled with training statistics the test value has z ≈ 9.8, clearly unusual. Scaled with statistics from all four values it has z ≈ 1.7 and looks ordinary. The test row changed the preprocessing, so the evaluation no longer mimics new data.

# Imbalanced classes

With 1% fraud, predicting "not fraud" every time is 99% accurate and useless. Use precision, recall and the confusion matrix, set class weights or resample the **training** data only (for example with SMOTE inside a pipeline), and choose the threshold from the cost of each error.

# Regularisation and tuning

- **L2 (ridge)** shrinks weights smoothly; **L1 (lasso)** pushes some to exactly zero, which selects features. Dropout, early stopping and augmentation play the same role in deep learning.
- **Grid search** tries every combination: 4 values of k and 2 weightings with 5-fold cross-validation is 8 × 5 = 40 fits, plus one refit. **Random search** covers large spaces more efficiently. The best cross-validation score after many trials is optimistic; confirm on the test set or use nested cross-validation.

# Common mistakes

- Tuning on the test set until it looks good.
- A random split on time-ordered data or on data with many rows per user.
- Reporting accuracy on imbalanced data.
- Celebrating a 99.9% score instead of hunting for a leak.
- Preprocessing or oversampling before the split.
- Skipping the dummy baseline.

# Model choice

Start with a simple baseline. Add complexity only when it buys a measurable gain on the metric that matters, and say how you would check it in production.

# Check yourself

- Training accuracy 99%, validation 70%. Diagnosis? *High variance (overfitting): regularise, simplify or add data.*
- TP = 40, FP = 10, FN = 20. What are precision and recall? *0.8 and about 0.67.*
- Why fit the scaler inside a pipeline? *So each fold’s scaler sees only that fold’s training rows, which prevents leakage.*

=== metrics ===
# What interviewers check

Choosing the wrong metric is a classic way to fail a case question. Interviewers want to hear you tie the metric to the **cost of each kind of error**, notice **class imbalance**, and separate the model’s **ranking** quality from the **threshold** that turns scores into decisions. Expect to compute precision, recall and F1 by hand from a small table.

# The confusion matrix

Every yes/no prediction lands in one of four cells. A **true positive** (TP) is a correct alarm, a **false positive** (FP) a false alarm, a **false negative** (FN) a miss and a **true negative** (TN) a correct all-clear. Every classification metric is a ratio of these counts.

| Metric | Formula | Answers |
| --- | --- | --- |
| Accuracy | (TP + TN) / all | How often am I right overall? |
| Precision | TP / (TP + FP) | Of what I flagged, how much was right? |
| Recall (TPR) | TP / (TP + FN) | Of the real positives, how many did I find? |
| Specificity | TN / (TN + FP) | Of the real negatives, how many did I clear? |
| F1 | 2PR / (P + R) | One number that needs both P and R |

Accuracy works when classes are balanced and errors cost the same. With 1% positives, a model that always says "no" is 99% accurate and useless. **F1** is a harmonic mean, so it is dragged down by whichever of precision and recall is weaker. **F-beta** weights recall beta times as much as precision: F2 for screening, F0.5 when false alarms hurt. F1 ignores true negatives entirely.

## Worked example: a spam filter

A test set has 200 emails, 20 of them spam. The filter flags 25, and 15 of those are spam. So TP = 15, FP = 10, FN = 5 and TN = 170.

- Accuracy = 185 / 200 = 92.5%, against 90% for a filter that never flags anything.
- Precision = 15 / 25 = 0.60 and recall = 15 / 20 = 0.75.
- F1 = 2 × 0.60 × 0.75 / 1.35 = 0.667.

A second filter flags only 5 emails, all spam: precision 1.0 but recall 0.25, so F1 = 0.5 / 1.25 = 0.40. The plain average (0.625) would have hidden how much spam it misses.

# Thresholds, ROC and PR curves

Most models output a score. The **threshold** turns it into a decision: lower it and you flag more, so recall rises and precision usually falls. The model does not choose the threshold; the cost of errors does. With calibrated probabilities, flag when p × cost(miss) > (1 − p) × cost(false alarm). If a miss costs 9 and a false alarm 1, flag when p > 0.1. If reviewers can only check 500 cases a day, the threshold is simply "the top 500".

Move the threshold and watch the confusion matrix change.

[[demo:threshold]]

The **ROC curve** plots recall against the false-positive rate (1 − specificity) at every threshold. **ROC AUC** is the probability that a random positive scores above a random negative: 0.5 is chance, 1.0 is perfect, and a value well below 0.5 means the scores are inverted. AUC only sees ranking, so it ignores the threshold and calibration.

With rare positives, the false-positive rate is relative to a huge negative class, so ROC can look excellent while most alarms are false. The **precision-recall curve** shows that directly; its random baseline is the positive rate, not 0.5.

## Worked example: AUC by counting pairs

Ten cases, sorted by score: 0.95 P, 0.85 P, 0.70 N, 0.60 P, 0.45 N, 0.40 P, 0.30 N, 0.20 N, 0.10 N, 0.05 N. There are 4 × 6 = 24 positive-negative pairs. The top two positives beat all 6 negatives, 0.60 beats 5 and 0.40 beats 4, so AUC = 21 / 24 = 0.875. At a threshold of 0.5 you flag four cases: TP = 3, FP = 1, so precision and recall are both 0.75 and the false-positive rate is 1 / 6.

# Probabilities and calibration

A model is **calibrated** if, among cases scored 0.8, about 80% are positive. Calibration matters whenever the probability drives a decision: pricing, expected cost, or a threshold derived from costs. Check it with a reliability diagram, **log-loss** (which punishes confident wrong answers) or the **Brier score**, the mean of (p − y)². Fix it on held-out data with Platt scaling or isotonic regression.

# Regression metrics

- **MAE**: average absolute error, in the target’s units, robust to outliers.
- **RMSE**: square root of the mean squared error; large errors dominate.
- **R²**: 1 − (residual sum of squares / total sum of squares). 0 equals the mean baseline; negative is worse than it.
- **MAPE** divides by the actual value, so avoid it when actuals can be zero; use MAE or a scaled error such as MASE.

## Worked example: five deliveries

Actual times 20, 30, 25, 35 and 40 minutes; errors +1, −1, +2, −2 and +10. MAE = 16 / 5 = 3.2. MSE = 110 / 5 = 22, so RMSE ≈ 4.69. The mean actual is 30, giving a total sum of squares of 250, so R² = 1 − 110 / 250 = 0.56. One bad delivery contributes 100 of the 110 squared error; fixing it alone lifts R² to 0.96. A large gap between RMSE and MAE is a quick sign of a few big misses.

# Ranking, generation and the business

For search and recommendation use **precision@k, recall@k, MRR** and **NDCG**. For text, use exact match or token F1 for short answers and human or LLM-judge review for open-ended output. For multi-class problems, **macro** averaging gives every class equal weight, while **micro** averaging is dominated by large classes.

An offline metric is a proxy. Evaluate at the **operating point** the business uses (for example, precision in the top 100 alerts), report uncertainty (on 200 test cases an accuracy of 87% has a standard error of about 2.4 points), and confirm with an A/B test on the business metric.

# Common mistakes

- Reporting accuracy on imbalanced data.
- Swapping arguments: `precision_score(y_pred, y_true)` returns recall.
- Passing hard labels to `roc_auc_score` instead of scores.
- Tuning the threshold, or picking the best of many models, on the test set.
- Oversampling (for example SMOTE) before the split, so near-copies leak into the test set.
- Trusting a model with great AUC whose probabilities are badly calibrated.

# Check yourself

- TP = 8, FP = 2, FN = 8. What are precision and recall? *Precision 0.8, recall 0.5.*
- A miss costs 20 and a false alarm 1. Above what calibrated probability should you flag? *1 / 21, about 0.05.*
- Why can ROC AUC be 0.98 while precision is 2%? *With about 1,000 negatives per positive, even a tiny false-positive rate produces far more false alarms than hits.*

=== linear-models ===
# What interviewers check

Linear models are the standard "implement it from scratch" question and the base for understanding neural networks. Interviewers want the mechanics (model, loss, gradient, penalty) and the ability to explain a coefficient in plain words.

# Linear regression

The model predicts a number as a weighted sum of the inputs. With one feature, h(x) = θ0 + θ1·x: θ1 is the slope, how much the prediction changes when x rises by one, and θ0 is the intercept, the prediction when x is zero. In matrix form, `y_hat = X @ w + b`, with one weight per feature.

Training means finding the parameters with the smallest **cost**. The usual cost is the mean squared error; many courses write it as J = (1 / 2m) Σ(prediction − y)², where the ½ only cancels the 2 that appears when differentiating and does not move the minimum. Squaring makes all errors positive and punishes large ones; **MAE**, the mean absolute error, is easier to explain ("3 minutes off on average") and less sensitive to outliers.

**Worked example: least squares by hand.** x = 1, 2, 3, 4, 5 and y = 2, 4, 5, 4, 5. The means are 3 and 4. The slope is Σ(x − x̄)(y − ȳ) / Σ(x − x̄)² = 6 / 10 = 0.6 and the intercept 4 − 0.6 × 3 = 2.2. Predictions 2.8, 3.4, 4.0, 4.6, 5.2 leave a sum of squared errors of 2.4. Always predicting the mean leaves 6, so R² = 1 − 2.4 / 6 = 0.6. For x = 6 the model predicts 5.8.

**R²** compares your errors with those of the mean: 1 is perfect, 0 is no better than the mean, and on new data it can be negative. Adding any feature never lowers the training R², so judge features on validation data.

A model is **linear in its weights**, not necessarily in the raw input. Adding x² as a column gives **polynomial regression**, a curved fit that is still a linear model and can overfit quickly at high degrees.

# Gradient descent

Picture the cost as a bowl over all possible parameter values. Gradient descent starts anywhere and repeatedly steps downhill: θ = θ − learning rate × gradient.

**Worked example: one step.** Data x = 1, 2, 3, y = 2, 4, 6, start at θ0 = θ1 = 0, learning rate 0.1, cost J = (1 / 2m) Σ error². The errors are −2, −4, −6, so J = 56 / 6 ≈ 9.33. The gradients are mean(error × x) = −28 / 3 ≈ −9.33 for θ1 and mean(error) = −4 for θ0. After one step θ1 ≈ 0.93 and θ0 = 0.4, both moving toward the true line y = 2x.

```python
for _ in range(epochs):
    err = X @ w + b - y
    w -= lr * (X.T @ err) / n
    b -= lr * err.mean()
```

- **Learning rate** too high bounces or diverges; too low crawls. Try it:

[[demo:gd]]

- **Batch** uses all data per step, **stochastic** one sample, **mini-batch** a small batch (the usual choice).
- Scale features first, so one large-valued feature does not stretch the bowl.
- The closed form `w = (XᵀX)⁻¹ Xᵀy` exists, but inverting a features-by-features matrix becomes expensive with many features.

# Logistic regression

For yes/no targets, take the linear score z and squash it with the **sigmoid**, p = 1 / (1 + e^(−z)). z = 0 gives 0.5, large positive z gives p near 1. The loss is **log-loss**, which punishes confident wrong answers heavily, and its gradient has the same shape as before: `X.T @ (p - y) / n`. The decision boundary, where z = 0, is a straight line (a hyperplane).

Coefficients act on the **log-odds**, log(p / (1 − p)). exp(coefficient) is the **odds ratio** for a one-unit increase. For more than two classes, **softmax** turns scores into probabilities that add up to 1.

**Worked example: explaining one prediction.** A churn model has z = −2 + 0.8 × complaints − 0.5 × years. A customer with 3 complaints and 2 years has z = −2 + 2.4 − 1 = −0.6, so p ≈ 0.35. Complaints push the risk up most. Each extra complaint multiplies the odds of churning by e^0.8 ≈ 2.23, and each extra year multiplies them by e^−0.5 ≈ 0.61. That last sentence is what a manager can use.

# Regularisation

- **Ridge** adds λ·Σw². It shrinks all weights and copes well with correlated features.
- **Lasso** adds λ·Σ|w|. It sets some weights to exactly zero, which selects features.
- **Elastic net** mixes both, useful for many correlated features.

With one feature and no intercept, ridge gives w = Σxy / (Σx² + λ). For x = 1, 2, 3 and y = 2, 4, 6, that is 2 when λ = 0, 1 when λ = 14 and 0.5 when λ = 42: the weight shrinks but never reaches zero. Tune λ by cross-validation and scale features first, because the penalty treats all weights alike.

# Assumptions to mention

Linearity, independent errors with constant variance, and no strong multicollinearity. Check with residual plots: a curve means a missing feature or transformation; residuals that fan out as predictions grow suggest modelling the log of the target.

# Common mistakes

- A wrong sign in the update, so the loss grows every step.
- Forgetting to scale features before gradient descent or regularisation.
- One-hot encoding every category and keeping an intercept: the columns add up to 1 and the weights are not unique. Drop one level, which becomes the baseline.
- Reading a coefficient as causal, or comparing coefficients of unscaled features.
- Using linear regression for a 0/1 target, which can predict values outside 0 to 1.
- Trusting the training R².

# Check yourself

- Predictions 3 and 5, true values 1 and 5. What is the MSE? *(4 + 0) / 2 = 2.*
- A probability of 0.8 corresponds to what odds? *0.8 / 0.2 = 4.*
- Why does lasso give exact zeros but ridge does not? *The absolute-value penalty has a corner at zero, so the optimum often lands exactly there; the squared penalty only shrinks.*

=== trees ===
# What interviewers check

Gradient-boosted trees win most tabular problems in industry, so expect to explain how a tree chooses its questions, why forests and boosting improve on a single tree, how to tune them, and how to explain what they learned.

# Decision trees

A decision tree predicts by asking yes/no questions about the features, one after another: "income above 30k?", then "age under 25?", then a prediction. Each question is a **split**, the first is the **root** and the end points are **leaves**. A classification leaf predicts the majority class (or the class shares); a regression leaf predicts the mean of its training targets.

The tree is built greedily from the top. At each node it tries candidate thresholds on every feature, usually halfway between neighbouring sorted values, and keeps the split whose children are purest:

- **Gini impurity**: 1 − Σp². 0 for a pure node, 0.5 for a 50/50 split of two classes.
- **Entropy**: −Σp·log2(p). 0 for a pure node, 1 bit for 50/50 of two classes, 2 bits for four equal classes.
- A split is scored by the **weighted** impurity of its children, each counted by its share of the samples.
- Regression trees choose the split that most reduces the squared error.

**Worked example: scoring a split.** A node holds 10 applicants, 6 repaid and 4 defaulted: Gini = 1 − (0.36 + 0.16) = 0.48. The split "income > 30k" sends 5 to the left (all repaid, Gini 0) and 5 to the right (1 repaid, 4 defaulted, Gini 1 − (0.04 + 0.64) = 0.32). Weighted Gini = 0.5 × 0 + 0.5 × 0.32 = 0.16, a decrease of 0.32. Another split with children of 4 (3 and 1, Gini 0.375) and 6 (3 and 3, Gini 0.5) scores 0.4 × 0.375 + 0.6 × 0.5 = 0.45, so the tree prefers the income split.

**Worked example: a regression split.** x = 1, 2, 3, 4 and y = 5, 6, 20, 21. Splitting at 2.5 leaves {5, 6} and {20, 21}, with a total squared error of 0.5 + 0.5 = 1; the other thresholds leave about 140.7. The leaves predict 5.5 and 20.5, so for x = 10 the tree still says 20.5: trees **cannot extrapolate** beyond the range of their training targets.

Trees need no feature scaling, handle mixed features and are easy to explain. Their weakness is **variance**: grown without limits, a tree memorises the training data, and a small change in the data can change the top splits and so the whole tree. Control it with `max_depth`, `min_samples_leaf` and pruning.

# Random forest (bagging)

Train many deep trees, each on a **bootstrap sample** (rows drawn with replacement) and with a random subset of features considered at each split (for classification often √p, so 10 of 100 features), then average them.

Why it works: if each tree has variance σ² and two trees are correlated by ρ, the average of B trees has variance ρσ² + (1 − ρ)σ² / B. With ρ = 0.3 and 100 trees that is about 0.31σ² instead of σ². More trees only shrink the second term, so adding trees does not cause overfitting; random feature subsets lower ρ.

A bootstrap sample of n rows leaves out about 1/e ≈ 37% of them. These **out-of-bag** rows give each tree a free validation set, and the forest an out-of-bag score.

# Gradient boosting

Boosting trains shallow trees **one after another**. Each new tree fits what the ensemble still gets wrong (for squared error, the residuals; in general, the negative gradient of the loss), and its output is added with a small **learning rate**.

**Worked example: two rounds.** Targets 10, 20, 30, 40, learning rate 0.5. Start from the mean, 25: residuals −15, −5, 5, 15 and MSE 125. A one-split tree predicts −10 for the first two rows and +10 for the last two. New predictions: 20, 20, 30, 30. Residuals −10, 0, 0, 10 and MSE 50. The next tree is trained on those residuals.

Key settings: learning rate and number of trees (a smaller rate needs more trees; use **early stopping** on validation data), depth, row subsampling and column subsampling. Libraries such as XGBoost, LightGBM and CatBoost also handle missing values by learning which branch they should follow.

| | Random forest | Gradient boosting |
| --- | --- | --- |
| Trees built | Independently, in parallel | Sequentially |
| Mainly reduces | Variance | Bias |
| Tuning effort | Low | Higher |
| Typical accuracy | Good | Usually best on tabular data |

# Imbalanced data

On a 99 / 1 problem a tree can predict the majority class everywhere. `class_weight="balanced"` sets each class’s weight to n / (classes × class count): with 990 normal rows and 10 failures, about 0.505 and 50. Evaluate with precision, recall and the cost of each error.

# Feature importance

Split-based importance is biased towards features with many distinct values, such as IDs. Prefer **permutation importance**: shuffle one column on validation data and measure the drop in score. A drop near zero means the model gets nothing useful from it. Correlated features share the credit, so each can look unimportant on its own. **SHAP** values give each feature’s contribution to each prediction. Importance describes the model, not causation.

# Common mistakes

- Letting a tree grow without limits and trusting its training score.
- Choosing the number of boosting rounds on the test set instead of validation data with early stopping.
- Expecting a forest to extrapolate a growing trend; predict the change or add trend features.
- Encoding categories as arbitrary integers, which creates a fake order.
- Reading split importance of an ID column as meaningful.
- Forgetting `random_state`, so results change on every run.

# Check yourself

- What is the Gini impurity of a node that is 80% class A and 20% class B? *1 − (0.64 + 0.04) = 0.32.*
- Why does a random forest overfit less than one deep tree? *Averaging many decorrelated trees cancels much of their individual variance.*
- In boosting with learning rate 0.1, the prediction is 50, the truth 60, and the next tree predicts the residual exactly. What is the new prediction? *51.*

=== feature-eng ===
# What interviewers check

On tabular data, good features usually beat a cleverer model. Interviewers ask you to write pandas live, to explain how you treat missing values and categories, and above all to show judgement: do you ask **what is known at the moment of prediction**, do you **measure** whether a feature helps, and do you think about **serving** it in production?

# pandas you must be fluent in

A DataFrame is a table of typed columns. Work on whole columns at once rather than looping over rows, and check row counts after every merge, filter and group.

```python
df["total"] = df["price"] * df["quantity"]
df.groupby("user_id")["amount"].agg(n="count", total="sum", avg="mean").reset_index()
df.merge(users, on="user_id", how="left", validate="m:1")
df["month"] = pd.to_datetime(df["ts"]).dt.month
df["prev"] = df.sort_values("ts").groupby("user_id")["amount"].shift(1)
df.pivot_table(index="user", columns="category", values="amount", aggfunc="sum", fill_value=0)
```

`agg` returns one row per group; `transform` and `shift` return one value per original row, which is what you need to put a per-user feature next to every order.

# The prediction moment

Most feature tables are built around a **cutoff date**: one row per entity per cutoff, features from strictly before the cutoff, and a label from a window after it. Stack many cutoffs (every Monday for a year, say) to get more rows and cover seasonality. Then validate the way the model will be used: train on earlier cutoffs, test on later ones, and keep all rows of one user in the same fold.

## Worked example: two rows for one user

A user ordered on 5 September (40), 18 September (25), 20 September (35) and 3 October (50). Features use the 30 days before the cutoff; the label is "ordered in the next 7 days".

| cutoff | orders counted | n_30d | spend_30d | days since last | label |
| --- | --- | --- | --- | --- | --- |
| 1 Oct | 5, 18, 20 Sep | 3 | 100 | 11 | 1 |
| 8 Oct | 18, 20 Sep, 3 Oct | 3 | 110 | 5 | 0 |

The 8 October window starts on 8 September, so the earliest order drops out. If you had computed "average spend" over the user’s whole history, the 1 October row would include the 3 October order: leakage.

# Missing values

First ask **why** a value is missing; absence is often a signal (no income given, no previous order). Then drop rows if there are few, or impute: the **median** for skewed numbers, the most frequent value or "unknown" for categories, plus an **indicator column**. Fit the fill value on training data only. For incomes of 30, 45, 1,000 and 40 (thousands) with two gaps, the median is 42.5 while the mean is 278.75; the mean would invent two wealthy customers.

# Categories

- **One-hot** for a handful of categories, especially for linear models.
- **Ordinal** codes only when there is a real order.
- **Frequency** or **target encoding** for hundreds or thousands of values, computed inside each training fold.
- The **hashing trick** for millions of values, accepting collisions; **embeddings** in deep models.

Target encoding needs **smoothing** so rare categories do not get extreme values: `(n × category_mean + m × global_mean) / (n + m)`.

## Worked example: smoothing

With a global rate of 0.10 and m = 20, category A (n = 200, mean 0.30) becomes 62 / 220 = 0.282, while category B (n = 2, mean 1.0) becomes 4 / 22 = 0.182. B’s perfect raw score rested on two rows; after smoothing it ranks below A, which is the honest answer.

# Numeric features

Scale for k-nearest neighbours, SVMs, neural networks and penalised linear models; trees do not need it. **StandardScaler** gives mean 0 and standard deviation 1, **MinMaxScaler** maps to 0 to 1, and **RobustScaler** uses the median and interquartile range so outliers matter less. Use `log(1 + x)` for long right tails with zeros. Encode cyclic values such as the hour with sine and cosine of 2π × hour / 24, so 23:00 and 00:00 end up close; you need both, because sine alone gives two hours the same value.

# Features that often help

- **Aggregates per entity:** count, sum, mean, max over a window.
- **Recency:** days since the last order. **Frequency** and **monetary** value complete the classic RFM trio.
- **Ratios and trends:** spend in the last 30 days divided by total spend.
- **Time parts:** hour, weekday, holiday. **Interactions:** price per square metre.

# Measuring a feature

Compare cross-validated scores with and without the feature on the **same folds**, and look at the per-fold differences. If the baseline AUC moves by ±0.014 across folds but the new feature wins in all five folds by an average of 0.02, that is evidence; a mean gain of 0.002 with a spread of 0.01 is not. Add feature groups one at a time and keep only what helps.

# Training and serving

The feature must be computed the same way, with the same data freshness, at training time and at prediction time. Two separate implementations drift apart; a **feature store** or shared feature code prevents this **training-serving skew**.

# Common mistakes

- Features that use the future, such as an average over all of a user’s orders.
- Fitting imputers, scalers or encoders on the full dataset before splitting.
- Join explosions from duplicate keys: 1,000 orders becoming 1,090 rows.
- Inner joins silently dropping rows; use `how="left"` and assert the row count.
- Chained assignment (`df[mask]["col"] = 1`) instead of `df.loc[mask, "col"] = 1`.
- Dates stored as strings, so "2024-10" sorts before "2024-9".
- Filling "days since last order" with 0 for new users, which says "just ordered".

# Check yourself

- Why add a missing-indicator column after imputing? *Because the fact that a value was missing can itself predict the target.*
- A category has n = 9 rows with mean 0.6, the global mean is 0.1 and m = 1. What is the smoothed encoding? *(5.4 + 0.1) / 10 = 0.55.*
- How do you build "previous order amount" without leakage? *Sort by time, group by user and `shift(1)`.*
