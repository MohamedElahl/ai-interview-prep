=== pytorch ===
# What PyTorch gives you

PyTorch is a Python library built on two ideas. The first is the **tensor**: an n-dimensional array of numbers with a shape and a data type that can live on a CPU or a GPU. The second is **autograd**: every operation on a tensor that asks for gradients is recorded, so PyTorch can compute the derivative of a loss with respect to every weight automatically. Everything else, from layers to optimisers and data loaders, is built on these two. Most published research models and open language models are written in it, so interviews for machine learning roles expect you to read and write a training loop fluently and to debug one.

# Tensors, shapes and broadcasting

A tensor’s **shape** lists the size of each axis: a batch of 64 colour images of 32 × 32 pixels is (64, 3, 32, 32) in PyTorch’s (batch, channels, height, width) order. Its **dtype** matters too: float32 for most maths, int64 for class labels and indexes. Reductions take a `dim`, and the dim you reduce over disappears: for a (3, 4) tensor, `sum(dim=0)` gives 4 column totals and `sum(dim=1)` gives 3 row totals.

When shapes differ, PyTorch **broadcasts**: it pads the shorter shape with 1s on the left and compares axes from the right; each pair must be equal or contain a 1, which is stretched. (3, 1) plus (1, 4) gives (3, 4). The same rule produces the most common silent bug: `pred` of shape (32, 1) minus `y` of shape (32,) gives (32, 32), and the loss averages 1,024 meaningless differences while training carries on.

`view` and `reshape` change the shape without moving data where possible, `permute` reorders axes (for example (N, H, W, C) to (N, C, H, W)), and `.to(device)` moves a tensor. All tensors in one operation must be on the same device.

# Autograd

When a tensor has `requires_grad=True`, PyTorch builds a graph of the operations applied to it during the forward pass. The graph is rebuilt on every pass, so normal Python control flow works. `loss.backward()` walks the graph in reverse, applies the chain rule and **adds** each result to the `.grad` of the leaf tensors. Because gradients accumulate, a training loop clears them every step.

## Worked example: two operations by hand

With w = 3, b = 1, x = 2 and y = (w·x + b)²:

1. Forward: z = 3 × 2 + 1 = 7, y = 49.
2. dy/dz = 2z = 14.
3. dy/dw = 14 × x = 28 and dy/db = 14 × 1 = 14.
4. x was created without `requires_grad`, so `x.grad` stays None.

Calling backward a second time on a rebuilt graph without clearing would leave `w.grad` at 56. With learning rate 0.01, one plain gradient step moves w to 3 − 0.01 × 28 = 2.72.

# Modules and the training loop

A model is a class that inherits from `nn.Module`: layers are created in `__init__` and connected in `forward`. You call `model(x)`, not `model.forward(x)`, so hooks run. `nn.Linear(4, 8)` stores a weight of shape (8, 4) and 8 biases, 40 parameters.

```python
for x, y in loader:
    opt.zero_grad()
    loss = loss_fn(model(x), y)
    loss.backward()
    opt.step()
```

| Piece | Role |
| --- | --- |
| `Dataset` / `DataLoader` | One sample by index / shuffled mini-batches with workers |
| `nn.Module` | Holds layers and defines `forward` |
| Loss function | One number to minimise |
| Optimiser | Updates weights from the gradients in `.grad` |

`backward` computes gradients; `step` only uses them. An optimiser updates exactly the parameters it was built with, and parameters with `requires_grad=False` are skipped, which is how a pretrained backbone is frozen while a new head is trained.

## Worked example: sizing a layer after a convolution

Images of shape (32, 3, 32, 32) pass through `Conv2d(3, 16, kernel_size=3, padding=1)`, `MaxPool2d(2)` and `Flatten`. The convolution keeps the size: (32 + 2 × 1 − 3) / 1 + 1 = 32, giving (32, 16, 32, 32). Pooling halves it to (32, 16, 16, 16). Flattening gives 16 × 16 × 16 = 4,096 features, so the next layer is `Linear(4096, 10)`. Without padding the convolution gives 30 × 30, pooling 15 × 15, and the layer needs 16 × 15 × 15 = 3,600 inputs. The convolution itself has 16 × (3 × 3 × 3) + 16 = 448 parameters.

# Evaluation and saving

`model.eval()` switches dropout off and makes batch norm use its running statistics; `torch.no_grad()` stops graph recording. They do different things, so validation uses both, and `model.train()` switches back. For classification, `logits.argmax(dim=1)` gives one predicted class per example, and `(pred == y).float().mean()` gives accuracy.

Save `model.state_dict()`, not the pickled object. To resume training also store the optimiser state and the epoch, and load on a CPU-only machine with `map_location="cpu"`.

## Worked example: memory for training

A model with 100 million parameters in float32 needs 400 MB for weights, 400 MB for gradients and 800 MB for Adam’s two moment estimates: 1.6 GB before any activations. Activations grow with batch size and sequence length, so the usual fixes for an out-of-memory error are a smaller batch with **gradient accumulation** (for example four batches of 64 with the loss divided by 4, then one step, for an effective batch of 256), mixed precision and gradient checkpointing.

# Common mistakes

- Forgetting `zero_grad()`, so gradients grow every step and the loss climbs.
- Shape mismatches hidden by broadcasting, such as (32, 1) against (32,).
- Float labels for `CrossEntropyLoss`, or a softmax layer before it; it expects raw logits and int64 classes.
- Validating without `eval()` (noisy accuracy) or without `no_grad()` (wasted memory).
- Mixing devices, or loading a GPU checkpoint without `map_location`.
- Storing loss tensors in a list instead of `loss.item()`, which keeps every graph alive.
- Judging an imbalanced problem by accuracy: with 3% defects, a model that never flags anything scores 97%.

A good habit catches most of these: print shapes after each layer, overfit one batch of eight examples before a long run, and log training and validation loss separately.

# Check yourself

1. A tensor of shape (4, 1, 3) is added to one of shape (5, 1). What is the result’s shape? *(4, 5, 3): pad to (1, 5, 1) and stretch each 1.*
2. You call `backward()` three times without clearing, and each pass produces a gradient of 2.0. What does `.grad` hold? *6.0, because gradients accumulate.*
3. How many parameters does `nn.Linear(8, 3)` have? *27: 24 weights and 3 biases.*

=== unsupervised ===
# Learning without labels

Unsupervised learning finds structure in data that has no target column. Nobody tells the algorithm which customers belong together or which readings are unusual; it works from **similarity**, usually a distance between rows. The two workhorses are **clustering** (group similar rows) and **dimensionality reduction** (describe each row with fewer numbers). Both are used for exploration, for segmentation that a business can act on, as preprocessing before a supervised model, and for spotting anomalies.

Because there is no answer key, the hard part is not running the algorithm but judging the result: are the groups real, stable and useful?

# Distance and scaling

Euclidean distance between (1, 2) and (4, 6) is √(3² + 4²) = 5. Distances are only meaningful when features are on comparable scales.

**Worked example: what scaling does.** Customer A is 25 years old with an income of 50,000; B is 60 with 51,000; C is 26 with 58,000. Raw distances: A–B ≈ 1,001 and A–C ≈ 8,000, so A looks like B, although B is 35 years older. After standardising (age sd 15, income sd 10,000) A–B ≈ 2.34 and A–C ≈ 0.80, so A is now nearest to C. The units, not the meaning, decided the first answer. Standardise numeric features, log-transform heavily skewed ones such as spend, and never feed arbitrary category codes (1 = UK, 2 = France) into a distance as if they were numbers.

# k-means

1. Pick k starting centres.
2. Assign each point to its nearest centre.
3. Move each centre to the mean of its points.
4. Repeat until nothing changes.

It minimises **inertia**, the sum of squared distances from each point to its centre.

**Worked example: k-means by hand.** One feature, points 1, 2, 9 and 10, starting centres 0 and 12. Points 1 and 2 go to the first centre and 9 and 10 to the second. The centres move to 1.5 and 9.5. Nothing changes on the next pass, so the algorithm stops. Inertia = 0.5² × 4 = 1. In two dimensions with a poor start the same loop can take a few iterations: points may switch cluster as the centres move, until an assignment step changes nothing.

Weaknesses: you must choose k; it assumes round clusters of similar size; it is sensitive to scale and outliers, because centres are means and distances are squared; and the result depends on the start. Use `k-means++` initialisation, several restarts (`n_init`) and a fixed `random_state`.

```python
from sklearn.cluster import KMeans
km = KMeans(n_clusters=4, n_init=10, random_state=0).fit(X)
km.labels_, km.inertia_
```

# Choosing k

The best achievable inertia falls as k grows and reaches zero when every point is its own cluster, so the lowest inertia cannot be used to choose k.

- **Elbow method**: plot inertia against k and look for where the gains flatten. Inertia 1,000, 520, 300, 260, 235, 220 for k = 1 to 6 drops 48%, 42%, then only 13%, so k = 3.
- **Silhouette**: for each point, a is the mean distance to its own cluster and b the mean distance to the nearest other cluster; s = (b − a) / max(a, b), from −1 to 1. For clusters {1, 2, 3} and {8, 9}, the point 3 has a = 1.5, b = 5.5 and s ≈ 0.73. A negative value suggests the point sits in the wrong cluster.
- **Business sense**: can you name the groups, are they big enough to act on, and do they survive on a second sample?

# Other clustering methods

| Method | Good for | Watch out |
| --- | --- | --- |
| Hierarchical | A tree of merges (dendrogram), small data | Slow on large data |
| DBSCAN | Arbitrary shapes, labels noise as −1 | Choosing eps and min_samples |
| Gaussian mixture | Soft, elliptical clusters with probabilities | Assumes Gaussian shapes |

DBSCAN on 1, 2, 3, 10, 11, 12, 25 with eps = 1.5 and min_samples = 3 finds two clusters and marks 25 as noise; with min_samples = 4 no point is dense enough and everything is noise.

# PCA

PCA finds new axes, **principal components**, ordered by how much variance they capture. They are at right angles to each other and each is a linear mix of the original features. Use it to compress correlated features, to draw high-dimensional data in 2-D, and to speed up later models.

**Worked example: how many components.** Six standardised features give eigenvalues 3.0, 1.5, 0.6, 0.4, 0.3 and 0.2, which add up to about 6. The explained variance ratios are 0.50, 0.25, 0.10, 0.067, 0.05 and 0.033; cumulatively 0.50, 0.75, 0.85, 0.917, and so on. Keeping 80% needs 3 components, 90% needs 4, and a 2-D picture still shows 75% of the variance.

```python
X = StandardScaler().fit_transform(X)
pca = PCA(n_components=0.95).fit(X)
np.cumsum(pca.explained_variance_ratio_)
```

Always **standardise first**, otherwise the feature with the largest units dominates. PCA keeps variance, not usefulness: a low-variance direction can be exactly what a classifier needs.

# Anomalies without labels

Define "unusual" with domain experts, then score rows: distance to the nearest cluster centre, **Isolation Forest** (anomalies are separated by few random splits), or reconstruction error from PCA. A high score is a reason to look, not proof of fraud; review the top-ranked cases by hand.

# Judging and using the result

Profile each cluster by its feature means and sizes, check stability on a resample, and test whether acting on the groups changes a business outcome. In an RFM segmentation of 50,000 shoppers, an "at risk" group of 15,000 customers spending 600 a year holds 9.0 m of 20.34 m total spend, about 44%, which makes winning them back the first campaign to try. Customers move between segments, so recompute them regularly.

# Common mistakes

- Clustering unscaled features, or skewed features dominated by a few huge values.
- Treating category codes as numbers.
- Choosing the k with the lowest inertia.
- Reading cluster numbers as an order or as stable names between runs.
- Fitting the scaler or PCA on data you meant to hold out.
- Claiming the data "has 5 groups" because k-means was asked for 5.

# Check yourself

- Why does k-means need features on similar scales? *It uses distances, so the feature with the largest numeric range dominates.*
- A point has a = 2 and b = 8. What is its silhouette value? *(8 − 2) / 8 = 0.75.*
- Explained variance ratios are 0.6, 0.25, 0.1, 0.05. How many components reach 90%? *Three: 0.6 + 0.25 + 0.1 = 0.95.*

=== recsys ===
# The problem

A recommender ranks items for one user out of a catalogue of thousands to millions: films on a home page, products in a shop, posts in a feed. Nobody can browse the whole catalogue, so the system decides what each person sees. It is judged by what users do next (watch, buy, return tomorrow), not by how well it predicts a rating, and its own choices shape the data it later learns from. That last point makes recommenders different from most supervised problems.

# Data and its traps

**Explicit feedback** (ratings, thumbs) is clear but rare. **Implicit feedback** (clicks, views, purchases, watch time) is plentiful but ambiguous: an item the user never clicked may simply never have been shown. The interaction table is extremely sparse. A shop with 10,000 users and 2,000 items has 20 million cells; if each user touches 20 items, only 200,000 (1%) are observed. Interactions are therefore stored as (user, item, signal, time) rows, and models treat unobserved pairs as unknown, sampling a few as negatives during training.

Two more traps: **cold start** (new users and new items have no history) and **bias in the logs**. Position bias means items shown higher get more clicks whatever their quality, and popularity bias means items that were shown more get more clicks and are then shown even more.

# Main approaches

| Approach | Idea | Weakness |
| --- | --- | --- |
| Popularity | Show what is trending, perhaps per region | Not personal, but a strong baseline |
| Content-based | Items similar to what the user liked, from item features | Narrow; needs good features |
| Collaborative filtering | Users who agreed before will agree again | Cold start for new items and users |
| Matrix factorisation | Rating ≈ user vector · item vector | Needs interactions |
| Two-tower / deep | Learn embeddings from IDs, features and history | Heavier to train and serve |

Content-based scoring usually compares a user profile with each item by cosine similarity. If a user liked A = (1, 0, 1) and B = (1, 1, 0) on (action, comedy, drama), the profile is (1, 0.5, 0.5). Candidate (1, 0, 0) scores 0.82 and (0, 1, 1) scores 0.58, so the action film comes first. Hybrids combine content features with collaborative signals, which is the usual answer to cold start.

# Matrix factorisation

Each user u gets a short vector p and each item i a vector q, so that p · q predicts the interaction. Training minimises the squared error plus a regularisation term with stochastic gradient descent: for each observed rating, compute e = r − p · q, then update both vectors using their **old** values.

## Worked example: one update

p = (1, 2), q = (3, 1), r = 4, lr = 0.1, reg = 0.1. The prediction is 5, so e = −1.

- p ← p + lr (e q − reg p) = (1, 2) + 0.1 × (−3.1, −1.2) = (0.69, 1.88).
- q ← q + lr (e p − reg q) = (3, 1) + 0.1 × (−1.3, −2.1) = (2.87, 0.79).
- New prediction 0.69 × 2.87 + 1.88 × 0.79 ≈ 3.47; the squared error fell from 1 to 0.29.

Without regularisation the user update alone gives (0.7, 1.9) and a prediction of exactly 4. Regularisation keeps vectors small so that a user with three ratings does not get an extreme vector.

# Retrieval, ranking, re-ranking

Scoring every item with a rich model is far too slow. With 10 million items and a ranker costing 0.05 ms per item, one request would take 500 seconds. Large systems use a funnel:

1. **Retrieval:** cheap candidate generators (two-tower embeddings searched by approximate nearest neighbours, trending items, recent history) return a few hundred items in about 10 ms.
2. **Ranking:** a richer model with user, item and context features scores those candidates: 500 × 0.05 ms = 25 ms.
3. **Re-ranking:** remove already-seen items, add diversity and freshness, apply business rules.

An item missed by retrieval can never be ranked, so retrieval is judged by recall and ranking by NDCG or a business metric. Ranking models can be trained pointwise (predict a click), pairwise (score the positive above a sampled negative, as in BPR) or listwise (optimise the order of the whole list).

# Evaluation

Split **by time**: train on the past, test on the future. A random split leaks later behaviour into training and can double offline recall. Use top-k metrics, because users see only the top of the list.

## Worked example: one list, four metrics

The system returns [B, A, D, C, E] and the relevant items are {A, C, F}.

- Precision@5 = 2 / 5 = 0.40; recall@5 = 2 / 3 = 0.67.
- Reciprocal rank = 1 / 2 = 0.5, because the first hit is at rank 2.
- NDCG@5: DCG = 1/log2(3) + 1/log2(5) = 1.062; ideal DCG = 1 + 0.631 + 0.5 = 2.131; NDCG ≈ 0.50.

Report results **by segment** and next to a popularity baseline. A model with recall@10 of 0.30 for active users and 0.06 for new users averages 0.252 and beats popularity (0.172) overall, yet loses to it for new users (0.14). Online, confirm with an A/B test on viewing time, retention or revenue, and track coverage and diversity.

# Common mistakes

- Treating every unclicked item as a dislike.
- Random train-test splits, or evaluating with items the user already had.
- Reporting one averaged metric that hides cold-start users.
- Optimising short-term clicks and lowering long-term satisfaction.
- No exploration, so new items never gather the data needed to be recommended.
- No fallback for unknown IDs at serving time.

# Check yourself

1. Top 5 contains 2 relevant items and the user has 8 relevant items in total. What are precision@5 and recall@5? *0.4 and 0.25.*
2. Why can a recommender not score every item with its best model? *It is far too slow for large catalogues, so a cheap retrieval stage narrows the candidates first.*
3. Ranking [1, 0, 1] with binary relevance: what is NDCG@3? *DCG 1.5 over ideal 1.631, about 0.92.*

=== rl ===
# Learning by trial and reward

Supervised learning is told the right answer for each example. Reinforcement learning (RL) is not: an **agent** acts in an **environment**, observes a **state**, chooses an **action** and receives a **reward**, a single number saying how good that step was. Over many interactions it must discover a **policy**, a rule from states to actions, that maximises the long-term total reward. Two features make this hard. Rewards are often **delayed**, so the agent must work out which earlier actions deserve the credit. And the agent's own choices decide what data it sees, so it must **explore** to find out whether untried actions are better.

# Returns and discounting

The **return** from step t is G = r_t + γ r_{t+1} + γ² r_{t+2} + …, with a discount factor γ between 0 and 1. A small γ makes the agent short-sighted; γ close to 1 makes it plan far ahead. Discounting also keeps the return finite in endless tasks: a reward of 1 forever with γ = 0.9 sums to 1 / (1 − 0.9) = 10. The **Markov property** assumes the state holds everything needed to predict what happens next.

## Worked example: returns backwards

Rewards [0, 0, 1, 0, 5] with γ = 0.9. Using G = r + γG from the end: 5, then 4.5, then 1 + 4.05 = 5.05, then 4.545, then about 4.09 for the first step. One backward pass gives every step's return. With γ = 0.5 the first step's return falls to 0.5625: the distant reward of 5 matters far less.

# Values and Q-learning

The value V(s) is the expected return from state s under a policy; Q(s, a) is the expected return of taking action a in s and then following the policy. If you knew the optimal Q, acting greedily on it would be optimal. Q-learning estimates it from experience:

```python
target = r + gamma * Q[s2].max() * (1 - done)
Q[s, a] += alpha * (target - Q[s, a])
```

The bracket is the **temporal-difference (TD) error**: what happened minus what was expected. The target uses the best next action whatever the agent actually does, so Q-learning is **off-policy**. **SARSA** uses the action actually taken next, which makes it **on-policy** and more cautious when exploration is risky. At a terminal state the future term must be zero.

## Worked example: value travelling back

A corridor with cells 0 and 1 before a goal; entering the goal gives +1 and ends the episode. All Q start at 0, α = 0.5, γ = 0.9, and the agent always moves right. Episode 1: Q(0, right) stays 0 and Q(1, right) becomes 0.5. Episode 2: Q(0, right) = 0.5 × 0.9 × 0.5 = 0.225 and Q(1, right) = 0.75. Episode 3: Q(0, right) = 0.225 + 0.5 × (0.675 − 0.225) = 0.45. The reward spreads back one cell per episode, towards the true values of 0.9 and 1.

On the same step, the two methods can disagree. With Q(s, a) = 1, reward 0 and next-state values of 2.0 (greedy) and 0.0 (taken by exploration), Q-learning moves Q to 1.4 while SARSA moves it to 0.5.

# Exploration

With **ε-greedy**, the agent picks a random action with probability ε and the best-known one otherwise; ε usually decays to a small floor. **UCB** adds an uncertainty bonus √(2 ln t / n) that is large for rarely tried actions: after 100 pulls, an arm with mean 0.25 from 20 pulls scores 0.93 and beats one with mean 0.30 from 80 pulls (0.64). **Thompson sampling** keeps a belief, such as Beta(1 + successes, 1 + failures), samples from each and picks the largest.

# Bandits

A **bandit** has one state and several arms, so actions do not change the future. Headlines, adverts and some recommendations fit this. Compared with a fixed A/B/C split, a bandit wastes less traffic: with true click rates of 5%, 4% and 3% and 30,000 visitors, an even split earns 1,200 clicks against 1,500 for always showing the best, a regret of 300. A **contextual bandit** adds features such as device or time of day.

# Scaling up

| Idea | Example | Notes |
| --- | --- | --- |
| Neural network for Q | DQN | Replay buffer and target network for stability |
| Learn the policy directly | REINFORCE, PPO | Handles continuous actions; subtract a baseline to cut variance |
| Actor-critic | A policy plus a value estimate | The critic's TD error guides the actor |

Max over noisy estimates overestimates values; double Q-learning picks the action with one estimate and evaluates it with another. Learning only from logs (offline RL) risks trusting values of actions that were rarely tried.

# Reward design

Agents optimise exactly what they are paid for. A robot paid for each step closer to a goal can earn forever by stepping back and forth. **Potential-based shaping**, F = γΦ(s′) − Φ(s), stops loops from paying (with γ = 1 a loop earns exactly zero), so it speeds learning without changing the best policy.

# Common mistakes

- Bootstrapping from the next state after the episode has ended.
- Leaving ε on during evaluation, or setting it to 0 with all Q equal, so ties always pick action 0.
- Off-by-one discounting: starting the exponent at 1 halves a return with γ = 0.5.
- Trusting one seed's learning curve; results vary widely between runs.
- Celebrating a rising reward without watching the behaviour that earned it.
- Using RL where supervised learning or a bandit would do.

# Check yourself

1. Rewards [1, 1, 1, 1] with γ = 0.5: what is the return? *1 + 0.5 + 0.25 + 0.125 = 1.875.*
2. Q = 2, r = 1, γ = 0.9, max next Q = 5, α = 0.1: what is the new Q? *The target is 5.5, so Q = 2 + 0.1 × 3.5 = 2.35.*
3. Why is Q-learning off-policy? *Its target uses the best next action, not the one the exploring agent actually takes.*

=== data-viz ===
# Look before you model

Exploratory data analysis (EDA) is how you learn what a dataset really contains before anyone trusts a number from it. You check what each column means, how many rows there are, what is missing, what is duplicated and what is impossible. Visualisation is the fastest tool for this, and it is also how results reach the people who make decisions. Interviewers listen for two things: a routine you can name, and scepticism, meaning checks before conclusions.

# A first-look routine

1. **Shape and types**: rows, columns, numbers stored as text, dates stored as strings.
2. **Missing values and duplicates**: how many, where, and why.
3. **Summary statistics and distributions**: centre, spread, skew.
4. **Relationships** between variables.
5. **Outliers and impossible values**: an age of 212 is an error, not a person.
6. **Time trends and segments**: does the picture change by month, region or device?

```python
df.shape; df.info(); df.describe()
df.isna().mean().sort_values()     # share missing per column
df.duplicated().sum()              # identical rows
df["city"].value_counts()          # category counts
df["income"].plot.hist(bins=30)
```

**Worked example: a first look.** `customers.csv` has shape (500, 6). `df.isna().mean()` shows 0.04 for age, so 0.04 × 500 = 20 ages are missing. `df.duplicated().sum()` is 12, so 488 rows remain after `drop_duplicates()`. `describe()` shows a maximum age of 212. Write these findings down, and decide how to handle each, before drawing a single chart.

# Choosing the chart

A chart answers a **question**, so write the question first and the decision it informs.

| Question | Chart |
| --- | --- |
| Distribution of one variable | Histogram, box plot |
| Compare categories | Bar chart (axis from zero), horizontal and sorted when names are long |
| Change over time | Line chart |
| Relationship of two numbers | Scatter plot; add transparency or hexbins for many points |
| Parts of a whole | Stacked bar; pie only with 2 or 3 slices |
| Many series over time | Small multiples, or grey lines with one highlighted |

In matplotlib every chart needs the same finishing steps: axis labels with units, a title that states the **finding** rather than the topic, and a deliberate use of colour.

```python
fig, ax = plt.subplots()
ax.barh(regions[::-1], sales[::-1])      # largest bar on top
ax.set_xlabel("Sales (units)")
ax.set_title("East sells 2.5 times as much as West")
```

Interactive dashboards built with Plotly and Dash add filters: a **callback** takes an input, such as a dropdown value, and returns a new figure. The same design rules apply; interaction does not rescue an unclear chart.

# Statistics that mislead

- **Skew.** Incomes 20, 22, 25, 30 and 300 (thousands) have a mean of 79.4 and a median of 25. The median describes a typical person; report both for skewed data.
- **Outliers by the IQR rule.** Flag values below Q1 − 1.5·IQR or above Q3 + 1.5·IQR. Then investigate: a flagged value may be real.
- **Correlation** measures only straight-line association and is not causation. A correlation near 0 can hide a strong curve, so always plot the scatter.
- **Simpson’s paradox.** A trend in the combined data can reverse inside every group when the groups have different sizes.
- **Averages of averages.** 10 orders averaging 50 and 90 orders averaging 10 give an overall mean of (500 + 900) / 100 = 14, not 30. Weight by counts.

**Worked example: fences for a real column.** Delivery times 3, 5, 6, 7, 8, 9, 10, 11, 12, 14 and 40 minutes. The median is 9 and the mean 125 / 11 ≈ 11.4. With pandas’ default quantiles Q1 = 6.5 and Q3 = 11.5, so IQR = 5 and the fences are −1 and 19. Only 40 is flagged. Different tools compute quartiles slightly differently, so state the method when the exact fence matters.

# Honest charts

Start bar axes at zero, because bar length encodes the value. Avoid dual axes and 3D effects, keep scales consistent between panels, and label units. The **lie factor** is the size of the effect shown divided by the size of the effect in the data; aim for 1. Doubling the radius of a circle to show that sales doubled quadruples its area, a lie factor of 3. To compare series on different scales, rebase each to 100 at the start: gold 1,200 → 1,320 becomes 100 → 110, a stock index 3,000 → 3,150 becomes 100 → 105, and one honest axis shows both.

For data spanning several orders of magnitude, use a **log scale** and say so: equal distances then mean equal ratios.

# Storytelling

Start with the decision, lead with the conclusion, give each chart one message in its title, use plain business language, state uncertainty, and end with next steps. If you were unsure at first, say what you checked; that builds trust rather than losing it.

**Worked example: why did sales fall 12%?** Weekly sales fell from 1,000 to 880. Split by region: North fell from 400 to 280 (−30%) while the rest stayed at 600. A daily line for North shows zero rows on two days. North normally sells about 400 / 7 ≈ 57 a day, so two missing days explain about 114 units, close to the 120 lost. The load had failed; after reloading North shows 395 and the total 995, a fall of only 0.5%. The story is a data outage, not a demand problem.

# Reconcile before you present

Compare your total with a trusted source, report how many rows you removed and why, and check small groups before comparing their averages. Compare row counts before and after each join: 5,000 orders that become 5,300 rows after joining customers mean some customers appear twice, and the revenue is inflated. A tidy chart built on duplicated rows is worse than no chart.

# Common mistakes

- Plotting before checking duplicates, missing values and units.
- Months sorted alphabetically because they are strings.
- Comparing averages of tiny groups as if they were reliable.
- Pie charts with many slices, rainbow colours, dual axes and truncated bar axes.
- Deleting outliers without finding out whether they are real.
- Saving a matplotlib figure after `plt.show()`, which can produce a blank file.

# Check yourself

- Incomes are strongly right-skewed. Which single number best describes a typical person? *The median.*
- Q1 is 40 and Q3 is 60. What is the lower IQR fence? *40 − 1.5 × 20 = 10.*
- Desktop converts 100 of 2,000 visits and mobile 160 of 8,000. What is the overall conversion rate? *260 / 10,000 = 2.6%, not the 3.5% average of the two rates.*

=== data-pipelines ===
# What a pipeline does

A data pipeline moves data from where it is created (application databases, event streams, files from partners) to where it is used (warehouse tables, dashboards, model features), cleaning and reshaping it on the way. The hard part is rarely the transformation itself. It is making the pipeline **trustworthy**: it must run on time, survive failures and retries, notice when its input changes, and never quietly publish wrong numbers. Interviews for data and machine learning roles test exactly that judgement.

# Batch and streaming

| | Batch | Streaming |
| --- | --- | --- |
| Freshness | Hours or a day | Seconds |
| Complexity | Lower: easy to rerun and test | Higher: state, ordering, late data |
| Example | Nightly revenue report | Blocking a fraudulent card payment |

Start by asking how fresh the data must be and what a delay costs. Choose streaming only when a decision loses its value within seconds.

# ETL, ELT and storage

**ETL** transforms data before loading it. **ELT** loads raw data first and transforms it inside the warehouse with SQL, which keeps an untouched raw copy: if a transform has a bug, you fix it and rebuild from raw. A **warehouse** holds structured tables for fast analytical SQL, a **lake** holds cheap files of any shape, and a **lakehouse** adds tables with transactions and schemas on top of lake files.

Two storage ideas save most of the cost. **Partitioning** splits a table into folders, usually by date, so a query or a rerun touches only the dates it needs. **Columnar formats** such as Parquet let a query read only the columns it uses.

## Worked example: what a query reads

An events table has 365 daily partitions of 2 GB (730 GB) and 30 columns of similar size. A report on 3 columns for the last 7 days reads 7 × 2 GB = 14 GB of partitions and 10% of the columns: 1.4 GB, about 520 times less than a full scan. Over 30 days it would read 6 GB.

# Reliable by design

- **Idempotent tasks.** Running a task twice must give the same result as running it once. Overwrite the run date's partition, or upsert (MERGE) on a key; never blind-append. A table with ids 1 to 5 that receives ids 4 to 7 twice by upsert ends with 7 rows; by append, with 13.
- **Parameterise by run date.** A task for 1 March must use 1 March even when rerun on 9 March. That makes **backfills** (reruns for past dates) routine.
- **Incremental extraction.** Read only rows changed since the last successful run (a watermark on `updated_at`, or change data capture from the database log), with a small overlap to catch late commits, and move the watermark only after the load succeeds.
- **Stage, check, then publish.** Land raw data in staging, run checks, and stop with an alert when a serious check fails, so yesterday's good data stays on the dashboard.
- **Orchestration.** A DAG of tasks with dependencies, schedules, retries, timeouts and alerts.

## Worked example: a backfill and a volume check

A bug corrupted 1 to 14 March. Each daily run takes 20 minutes and the orchestrator allows 3 in parallel: 14 / 3 rounded up is 5 waves, so 100 minutes. Because each task overwrites its own partition, a date that is run twice is harmless.

For the volume check, the last seven loads averaged 200,000 rows. A ±30% band accepts 140,000 to 260,000 rows: 210,000 passes, 135,000 stops the load. Tune bands on history so alerts are rare and real.

# Data quality

Check row counts against history, duplicate keys, nulls in required columns, value ranges, referential integrity, and freshness. Quarantine bad rows with a reason instead of silently dropping them, and log the count removed at each step so a sudden change is visible.

# Streaming details

Events carry an **event time** (when it happened) that differs from processing time. Windows are computed by event time, and a **watermark** decides how long to wait for stragglers before closing a window: a longer wait is more complete but slower. Queues usually guarantee **at-least-once** delivery, so consumers deduplicate on an event id; **at-most-once** may lose messages. End-to-end exactly-once also needs an idempotent or transactional sink.

# Common mistakes

- Blind appends, so a retry doubles revenue.
- Fan-out joins: orders worth 100 and 50, with order 1 paid in two parts, sum to 250 instead of 150 unless payments are aggregated first.
- `BETWEEN` on timestamps, counting midnight in two days.
- Using `today()` inside a task, so reruns compute the wrong day.
- Moving the watermark before the load finishes, so failed rows are never read again.
- Treating a job that exits without error as proof that its data is right.
- Renamed upstream columns with no data contract, loading nulls for weeks.

# Check yourself

1. 20 million rows change by 2% a day. How many rows does an incremental extract read each day? *400,000, fifty times fewer than a full reload.*
2. Why keep the raw copy in an ELT pipeline? *So a buggy transform can be fixed and the clean tables rebuilt from the original data.*
3. A queue delivers 1,000 messages, 30 of them redeliveries. How many events remain after deduplication on event id? *970.*

=== dev-tools ===
# Why these tools matter

Software, including machine learning code, is built by teams over months. Three tools make that safe. **Git** records every change and lets several people work in parallel. The **Linux command line** is how you reach servers, read logs and automate small jobs. **Automated tests**, run by continuous integration on every change, catch mistakes before they reach users. Interviewers ask about these to find out whether you have worked in a team: they listen for safety (never destroy shared history), small steps, and automation instead of manual checks.

# Git essentials

A **commit** is a snapshot with an id, an author, a message and a parent, so history is a chain. You edit files, **stage** what belongs together with `git add`, and record it with `git commit`. A **branch** is a movable pointer to a commit; each feature gets one, so unfinished work stays off `main`.

```bash
git switch -c feature/clean-data
git add src/clean.py
git commit -m "Drop duplicate rows before splitting"
git push -u origin feature/clean-data
```

| Command | Use |
| --- | --- |
| `git status`, `git diff`, `git diff --staged` | See what changed and what is staged |
| `git log --oneline` | Compact history |
| `git merge` | Join histories with a merge commit |
| `git rebase` | Replay your commits on a new base (rewrites them) |
| `git revert` | Safe undo on shared branches: a new commit that cancels an old one |
| `git reset --hard` | Move the branch back; only for unshared work |
| `git stash`, `git reflog` | Park changes; find "lost" commits |
| `git bisect` | Binary search for the commit that broke something |

Never rebase or force-push history that others have pulled; if you must replace a branch you own, `--force-with-lease` refuses to overwrite work you have not seen.

## Worked example: a three-way merge

Git compares the common ancestor (base), ours and theirs line by line. Base has `lr = 0.01`, `epochs = 10`, `batch = 32`. Ours changes lr to 0.001 and batch to 64; theirs changes epochs to 20 and batch to 128. Lines changed on one side only merge automatically (lr = 0.001, epochs = 20). The batch line was changed differently on both sides, so it is the one conflict: you edit the file to the right value, remove the markers, `git add` and commit. Had both set batch = 64, there would be no conflict at all.

# The Linux command line

Learn `pwd`, `ls -la`, `cd`, `cat`, `head`, `tail -f`, `grep`, `find`, `less`, pipes (`|`), redirects (`>` replaces, `>>` appends, `2>&1` adds standard error), `&&` (run the next command only on success), `ssh` and `tmux`. Every command returns an **exit code**: 0 is success, anything else is failure. Permissions add r = 4, w = 2 and x = 1 for owner, group and others: `chmod 754` gives `rwxr-xr--`, and `chmod +x run.sh` makes a script executable.

Small tools chain into answers. To find the most common error in a log: `grep ERROR app.log | cut -d" " -f3 | sort | uniq -c | sort -rn`.

# Environments and reproducibility

Use one **virtual environment** per project, pin versions in `requirements.txt` or a lock file, keep secrets in environment variables or a secret manager, and list data files and `.env` in `.gitignore`. An open range such as `pandas>=1.0` lets a new release break CI without any change to your code.

# Testing

A good unit test is **fast, isolated and deterministic**. Test the normal case, then edges: empty input, a single item, `None`, a constant column. Compare floats with `pytest.approx`, check errors with `pytest.raises`, replace external services with mocks, and fix random seeds. For machine learning code, test transforms on tiny fixed inputs, check output shapes, and confirm a model can overfit one small batch. Coverage shows which lines ran, not whether the right cases were asserted.

## Worked example: bisect and flaky tests

Accuracy dropped somewhere in 100 commits. `git bisect` halves the range each time: 100, 50, 25, 13, 7, 4, 2, 1, so at most 7 tests instead of 100 (2⁷ = 128 ≥ 100). For 1,000 commits it needs 10.

A test that fails at random 2% of the time looks harmless, but over 100 CI runs the chance of at least one failure is 1 − 0.98¹⁰⁰ ≈ 87%. Rerunning until green hides the cause: look for unseeded randomness, time, ordering between tests or shared state.

# Continuous integration and review

CI runs linting and tests on every push and pull request. Keep it fast enough to wait for: 600 tests at 0.5 s split across 4 jobs, with cached packages, take about 90 s per job instead of 390 s. In review, check correctness and edge cases, tests, design and security before style, and keep pull requests small so they are read properly.

# Common mistakes

- Committing secrets or large data files; a later deletion leaves them in history.
- Rebasing shared branches, or `reset --hard` on pushed commits instead of `revert`.
- Leaving conflict markers in code, or resolving a conflict by discarding a teammate’s change.
- Tests that touch the network, the clock or each other’s state.
- Unpinned dependencies, so "works on my machine" fails in CI.
- Messages like "update" that explain nothing six months later.

# Check yourself

1. Which command undoes a bad commit that is already on the shared main branch? *`git revert` on that commit, which adds a new commit and keeps history intact.*
2. What does `cmd1 && cmd2` do if cmd1 exits with code 1? *It does not run cmd2.*
3. How many builds does `git bisect` need at most for 64 commits? *6, because 2⁶ = 64.*

=== generative-models ===
# What a generative model is

A **discriminative** model learns a decision: given an image, is it a cat? A **generative** model learns what the data itself looks like, its distribution, so it can produce new examples that resemble the training data without copying it. The idea is easy to see in a tiny case: if a town had 6 sunny, 3 rainy and 1 snowy day out of 10, a model with probabilities 0.6, 0.3 and 0.1 can generate new weather and score how likely a sequence is (sunny, sunny, rain: 0.108). Image, audio and text generators do the same job for distributions with millions of dimensions, starting from random noise so that each sample is different. The engineering questions are how to make samples realistic, varied, controllable and fast.

# The three families

| Family | Idea | Strength | Weakness |
| --- | --- | --- | --- |
| VAE | Encoder to a small latent code, decoder back | Stable, fast, smooth latent space | Blurry samples |
| GAN | Generator against a discriminator | Sharp, fast sampling | Unstable training, mode collapse |
| Diffusion | Learn to remove noise step by step | Best quality and diversity, easy to condition | Slow sampling |

Sampling cost differs by orders of magnitude: a VAE decoder or GAN generator is one network pass (milliseconds), while diffusion needs tens of passes per image. At 50 steps of 40 ms, 1,000 images take about 33 minutes.

# Variational autoencoders

The encoder outputs a mean mu and a standard deviation sigma for each latent dimension. The **reparameterisation trick** samples z = mu + sigma × eps with eps from N(0, 1), which keeps the sampling step differentiable. The loss has two parts: a **reconstruction** term, and a **KL term** 0.5 × (mu² + sigma² − 1 − ln sigma²) per dimension that pulls each code towards N(0, 1). The KL term is what makes generation possible later: draw z from N(0, 1) and decode it.

## Worked example: a VAE loss

mu = (0.5, −1), sigma = (1, 0.5). With eps = (1, −2), z = (1.5, −2). The KL is 0.125 for the first dimension and 0.5 × (1 + 0.25 − 1 + 1.386) ≈ 0.818 for the second. A reconstruction of (0.8, 0.1, 0.7) for x = (1, 0, 1) has squared error 0.14, so the loss is about 1.08. Weighting the KL by β = 0.5 gives 0.61. Too heavy a KL weight makes every code look alike (**posterior collapse**); too light, and random codes decode to nonsense.

# GANs

The **generator** turns noise into a sample; the **discriminator** scores samples from 0 (fake) to 1 (real). They are trained in turns: D to separate real from fake, G to fool D. The discriminator loss is −ln D(real) − ln(1 − D(fake)); the generator usually minimises −ln D(fake), which gives strong gradients early on. With D(real) = 0.9 and D(fake) = 0.2 the losses are 0.33 and 1.61; at the ideal end D outputs 0.5 everywhere, giving 1.39 and 0.69. Because it is a game, losses oscillate and a falling generator loss does not prove better images. Typical failures are **mode collapse** (little variety) and a discriminator so strong that the generator learns nothing; remedies include lower discriminator learning rates, label smoothing, spectral normalisation and checking input scaling.

# Diffusion models

The forward process adds Gaussian noise; a closed form jumps straight to step t:

x_t = sqrt(a_bar) × x0 + sqrt(1 − a_bar) × eps

where a_bar falls from near 1 (clean) to near 0 (pure noise). The network is trained to predict eps from x_t and t. Generation starts from noise and removes the predicted noise over many steps.

## Worked example: noising and guidance

With a_bar = 0.64, x0 = 1 and eps = 0.5: x_t = 0.8 × 1 + 0.6 × 0.5 = 1.1. With a_bar = 0.36 and eps = 1 the signal shrinks: 0.6 + 0.8 = 1.4, mostly noise.

**Classifier-free guidance** mixes a conditional and an unconditional prediction: uncond + s × (cond − uncond). With uncond = 0.2, cond = 0.5 and s = 7 the guided value is 2.3. A higher scale follows the prompt more closely but loses variety and can oversaturate, and each step needs two passes: 50 steps at 0.1 s per pass take 10 s.

**Latent diffusion** runs the process in an autoencoder's latent space: a 512 × 512 × 3 image (786,432 values) becomes a 64 × 64 × 4 grid (16,384 values), 48 times fewer per step. Faster samplers cut the number of steps.

# Multimodal models

Contrastive image-text training pulls matching image and caption embeddings together and pushes mismatches apart, using a softmax over each row of the similarity matrix. The shared space supports zero-shot classification and conditions text-to-image models. Vision-language models turn an image into embeddings that a language model reads alongside the text.

# Evaluation and risk

FID compares feature distributions of real and generated images (lower is better) but says nothing about memorisation, bias or fitness for a product. Combine it with human review of sample grids, nearest-neighbour searches against the training set, and task-specific checks. Label generated media honestly.

# Common mistakes

- Judging a GAN by its loss curve instead of its samples.
- Mismatched scaling: real images in [0, 1] against a tanh generator in [−1, 1].
- Different noise schedules in training and sampling, giving grey fog.
- Too much KL weight in a VAE, so every sample looks the same.
- Trusting a low FID as proof that a model is safe to ship.

# Check yourself

1. What is the KL term for mu = 2 and sigma = 1? *0.5 × (4 + 1 − 1 − 0) = 2.*
2. Why is diffusion sampling slow? *Each image needs many denoising passes through the network, twice per step with guidance.*
3. What does a discriminator output at the ideal end of GAN training? *About 0.5 for every sample: it cannot tell real from fake.*

=== responsible-ai ===
# What responsible AI means

A model can be accurate on average and still cause harm: it can work worse for some groups, leak personal data, make decisions nobody can explain, or keep running after the world has changed. Responsible AI is the practice of finding and limiting those harms throughout a system’s life. Its main questions are **fairness** (are groups treated equitably?), **privacy** (can individuals be identified or exposed?), **explainability** (can we say why a decision was made?) and **accountability** (who owns the system, and how is it monitored and corrected?). In interviews, a strong answer is a process with numbers, not a list of definitions.

# Where bias comes from

Bias enters at every stage. **Sampling bias**: some groups are rare in the data, so the model is worse for them. **Label bias**: the target records past human decisions that were themselves unfair. **Proxies**: features such as postcode or purchase history carry the protected attribute, so removing the attribute does not remove its effect. **Feedback loops**: the model decides whom you collect data on, so its mistakes shape the next training set.

Averages hide these problems. A model that is 96% accurate on 9,000 people in group A and 78% on 1,000 people in group B scores 94.2% overall, yet a person in group B is wrong about 5.5 times as often. So the first habit is **slice analysis**: every metric, per group, with the group attribute kept for evaluation even if it is not an input.

# Fairness metrics

| Criterion | Equal across groups | Use when |
| --- | --- | --- |
| Demographic parity | Selection rate (share approved) | Access to an opportunity matters regardless of labels |
| Equal opportunity | True positive rate | Missing a qualified person is the main harm |
| Equalised odds | True and false positive rates | Both kinds of error matter |
| Calibration | Meaning of a score | Scores are read as probabilities |

The **four-fifths rule** flags possible adverse impact when the lower selection rate is below 0.8 of the higher one.

## Worked example: one table, three verdicts

Each group has 100 applicants; 60 are qualified in A and 30 in B. The model approves 54 qualified and 6 unqualified people in A, and 27 qualified and 6 unqualified in B.

- True positive rates: 54/60 = 0.90 and 27/30 = 0.90, so equal opportunity holds.
- Selection rates: 0.60 and 0.33, ratio 0.55, so demographic parity fails the four-fifths rule.
- False positive rates: 6/40 = 0.15 and 6/70 ≈ 0.09, so equalised odds fails.

When base rates differ, calibration and equal error rates cannot all hold at once, except for a perfect predictor. Fairness is therefore a choice made with stakeholders according to the harm, then measured and documented.

# Mitigation

Bias can be reduced before, during or after training. **Pre-processing** reweighs or rebalances data: with 400 of 1,000 positive labels in group A and 100 of 500 in B, weights of about 0.83, 1.11, 1.67 and 0.83 for the four group-label cells give both groups a weighted positive share of one third. **In-processing** adds a fairness penalty to the loss. **Post-processing** adjusts decision thresholds, which may not be lawful in every setting. Every mitigation is re-measured, because it usually costs some accuracy and can move other metrics.

# Privacy

Removing names is not anonymisation: combinations of **quasi-identifiers** such as age, postcode and job are often unique. **k-anonymity** generalises them until every combination is shared by at least k people. Eight records with unique (age, postcode) pairs become k = 2 after banding ages by decade and cutting postcodes to three digits, and k = 3 if the two smallest-group records are suppressed.

**Differential privacy** adds calibrated noise so a result barely changes whether or not any one person is included. For a count, noise is drawn from a Laplace distribution with scale = sensitivity / ε.

## Worked example: noise on a count

The true count is 120 with sensitivity 1. With ε = 0.5 the scale is 2, and 95% of releases lie within about ±6 (scale × ln 20). With ε = 0.1 the scale is 10 and releases spread about ±30. Each query spends budget: three queries at ε = 0.3 cost 0.9 under basic composition. Other tools include data minimisation, pseudonymisation, access control, federated learning and defences against **membership inference**, where an overfitted model reveals who was in its training data.

# Explainability

Ask who needs the explanation. Developers want **global** insight, such as permutation importance. A person refused a loan needs a **local** reason: SHAP values add up from a baseline to the prediction (0.30 + 0.25 − 0.10 + 0.05 = 0.50), and a **counterfactual** says what would change the outcome. Attributions explain the model, not cause and effect in the world. For high-stakes decisions, a simpler interpretable model is often preferred when it performs nearly as well. A **model card** records purpose, data, per-group metrics and limits.

# Monitoring

Data drifts after launch, so per-group metrics are tracked with alert thresholds. When group B has about 400 qualified applicants a month, the standard error of its true positive rate is about 0.023, so a fall from 0.73 to 0.65 is a real change worth investigating, while gaps between groups of 25 people (standard error near 0.1) may be noise.

# Common mistakes

- Wrong denominators: true positive rate is approved-and-qualified divided by qualified, not by all applicants.
- Reporting only the overall metric.
- Assuming that dropping the protected attribute makes a model fair.
- Treating SHAP values as causal evidence.
- Judging tiny groups without uncertainty.
- Stopping checks at launch.

# Check yourself

1. Selection rates are 0.50 and 0.38. Does the four-fifths rule flag this? *Yes: 0.38 / 0.50 = 0.76, below 0.8.*
2. Groups of quasi-identifiers have sizes 5, 3, 8 and 4. What is k? *3, the size of the smallest group.*
3. Why is removing a protected attribute not enough? *Other features can act as proxies, so outcomes must still be measured per group.*

=== localization-planning ===
# Sense, plan, act

Every mobile robot, from a floor cleaner to a self-driving car, runs the same loop many times a second. **Localisation** answers "where am I?", producing a **pose** (x, y and heading in 2D). **Mapping** describes the world, and **SLAM** builds the map while localising in it. **Planning** finds a path from the pose to the goal that avoids obstacles. **Control** turns the path into steering and speed commands and keeps the robot on it despite slip, slopes and delays. Each block has its classic method, and interviews test whether you can explain the mechanism with a small numerical example and name what breaks it.

# Maps and sensors

An **occupancy grid** divides the floor into square cells, each storing the probability that it is occupied. A 60 m by 40 m warehouse at 0.1 m resolution has 600 × 400 = 240,000 cells; halving the cell size multiplies that by 4. Cells are stored in **log-odds**, L = ln(p / (1 − p)), so each sensor reading is an addition: a lidar hit might add +0.85 and a beam passing through −0.4. Starting from L = 0, the sequence hit, hit, miss, hit gives L = 2.15 and p ≈ 0.90.

Sensors fail in different ways. **Wheel odometry** is smooth but drifts (1% of 200 m is 2 m). An **IMU** measures acceleration and rotation, but integrated errors grow. **GNSS** is noisy and poor indoors. **Lidar and cameras** see the surroundings and can be matched against a map. Fusion combines them so each corrects the others.

# Localisation

A **Kalman filter** keeps the belief as a Gaussian: a mean and a variance. In one dimension, a prediction with variance P and a measurement with variance R combine with gain K = P / (P + R).

## Worked example: one Kalman update

Odometry predicts 10.0 m with variance 4; lidar measures 12.0 m with variance 1. K = 4 / 5 = 0.8, so the estimate is 10.0 + 0.8 × 2.0 = 11.6 m, and the new variance is (1 − 0.8) × 4 = 0.8, smaller than either input. With equal variances the estimate is the midpoint, 11.0 m.

A **particle filter** keeps hundreds or thousands of pose guesses. Each cycle it **predicts** (moves every particle with the motion model plus noise), **weighs** each particle by how well its expected sensor reading matches the real one, **normalises**, and **resamples** in proportion to weight when the effective sample size 1 / Σw² falls too low. Particles can cluster in several places, so a particle filter can represent "one of two identical corridors", which a single Gaussian cannot. In a corridor where four particles at 2, 3, 4 and 5 m expect wall distances of 8, 7, 6 and 5 m and the sensor reads 6 m, the weights come out at about 0.06, 0.26, 0.43 and 0.26, the estimate is 3.88 m, and the effective sample size is 3.1 of 4.

# Planning

Planners search a graph whose nodes are cells and whose edges are moves. **BFS** finds the fewest moves when all moves cost the same; **Dijkstra** finds the cheapest path when costs differ; **A\*** expands the node with the lowest f = g + h, where g is the cost so far and h estimates the cost to go. If h never overestimates (it is **admissible**), A* returns an optimal path; with h = 0 it is Dijkstra. Manhattan distance suits 4-connected grids; on 8-connected grids with diagonal cost √2, use the **octile** distance, because Manhattan overestimates (6 instead of 4.24 from (0, 0) to (3, 3)). Inflating h by ε speeds the search but only guarantees a path within ε times the optimum.

## Worked example: A* around a wall

On a grid with columns 0 to 4 and rows 0 to 2, start at (0, 0), goal (4, 0), walls at (2, 0) and (2, 1), unit moves. The optimal path climbs over the wall in 8 moves. Along it, (1, 1) has g = 2, h = 4, f = 6; (3, 2) has g = 5, h = 3, f = 8. The start's estimate of 4 was below the true 8, so the heuristic was admissible.

Before planning, obstacles are **inflated** by the robot's radius (0.3 m on a 0.1 m grid is 3 cells). Real cars cannot turn on the spot, so planners such as **Hybrid A\*** and **state lattices** search over feasible motions, and the result is smoothed. Moving obstacles need prediction and frequent replanning.

# Control

A **PID** controller computes u = Kp·e + Ki·Σe·dt + Kd·de/dt from the error e = setpoint − measurement. P reacts to the present error, I removes steady error, and D damps overshoot.

## Worked example: why the I term matters

If a motor holds speed u for command u and the controller is P only, the speed settles at v = Kp / (1 + Kp) of the target: 0.80 for Kp = 4, 0.90 for Kp = 9, 0.95 for Kp = 19. The gap shrinks but never closes, and high gains oscillate. Adding I removes it. One full step with Kp = 2, Ki = 0.5, Kd = 1, dt = 0.5, previous error 3, current error 2 and integral 1.0: the integral becomes 2.0 and the derivative −2, so u = 4 + 1 − 2 = 3.

The I term has a trap: while the motor is saturated it keeps accumulating (**windup**). With Ki = 0.5, two seconds at an average error of 0.8 store an extra command of 0.8, which causes overshoot; clamping the integral or pausing it during saturation fixes this. Tune by raising P until the response is quick, adding D to damp overshoot, then adding I for the last bit of error, changing one gain at a time.

# Common mistakes

- A heuristic that overestimates, such as Manhattan with diagonal moves.
- No visited set, so A* re-expands cells endlessly.
- The controller's error with the wrong sign, or dt in milliseconds instead of seconds.
- An overconfident sensor model that drives every particle weight to zero.
- Resampling at every step, which wipes out particle diversity.
- Integral windup when the actuator saturates.

# Check yourself

1. What is f for a cell with g = 2 at (1, 1) when the goal is (3, 2) on a 4-connected grid? *h = 2 + 1 = 3, so f = 5.*
2. Which PID term removes a constant steady-state error? *The integral term.*
3. Why can a particle filter handle "one of two identical corridors"? *Its particles can form two clusters, one per corridor, until the evidence decides.*
