// Ready-to-run Playground examples. Each one prints what it shows, runs in a few seconds in the browser,
// and links to the lesson it comes from. SQL examples create their own tables, so they run on an empty database.
export const EXAMPLES = [
  {
    id: 'pandas-sales', lang: 'py', title: 'pandas: summarise sales by region', topic: 'pandas-numpy',
    blurb: 'Group, aggregate and pivot a small sales table.',
    code: `import pandas as pd

sales = pd.DataFrame({
    "region":  ["Cairo", "Cairo", "Alex", "Alex", "Giza", "Giza", "Cairo", "Alex"],
    "product": ["Laptop", "Phone", "Laptop", "Phone", "Laptop", "Phone", "Phone", "Laptop"],
    "units":   [5, 12, 3, 9, 4, 7, 10, 6],
    "price":   [900, 300, 950, 280, 920, 310, 290, 940],
})
sales["revenue"] = sales["units"] * sales["price"]

# Total and average revenue per region, biggest first
by_region = (sales.groupby("region")["revenue"]
                  .agg(["sum", "mean", "count"])
                  .sort_values("sum", ascending=False)
                  .round(1))
print(by_region, "\\n")

# Units per region and product, as a table
print(sales.pivot_table(index="region", columns="product", values="units", aggfunc="sum"), "\\n")

# Share of total revenue per product
share = sales.groupby("product")["revenue"].sum() / sales["revenue"].sum()
print((share * 100).round(1).astype(str) + "%")
`
  },
  {
    id: 'gradient-descent', lang: 'py', title: 'Gradient descent from scratch', topic: 'linear-models',
    blurb: 'Fit a straight line with plain NumPy and watch the loss fall.',
    code: `import numpy as np

rng = np.random.default_rng(0)
x = rng.uniform(0, 10, 100)
y = 3.0 * x + 5.0 + rng.normal(0, 1.0, 100)   # true slope 3, intercept 5

w, b, lr = 0.0, 0.0, 0.01
for step in range(2001):
    pred = w * x + b
    err = pred - y
    loss = (err ** 2).mean()                  # mean squared error
    dw = 2 * (err * x).mean()                 # d loss / d w
    db = 2 * err.mean()                       # d loss / d b
    w -= lr * dw
    b -= lr * db
    if step % 400 == 0:
        print(f"step {step:4d}  loss {loss:8.3f}  w {w:.3f}  b {b:.3f}")

print(f"\\nLearned: y = {w:.2f} x + {b:.2f}   (true: y = 3 x + 5)")
`
  },
  {
    id: 'imbalanced-metrics', lang: 'py', title: 'scikit-learn: metrics on imbalanced data', topic: 'metrics',
    blurb: 'Train a classifier on rare positives, then see why accuracy misleads and how the threshold trades precision for recall.',
    code: `from sklearn.datasets import make_classification
from sklearn.model_selection import train_test_split
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import confusion_matrix, precision_score, recall_score, accuracy_score

# 3% positives, like fraud or defects
X, y = make_classification(n_samples=5000, n_features=10, weights=[0.97], random_state=0)
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.3, stratify=y, random_state=0)

model = LogisticRegression(max_iter=1000).fit(X_tr, y_tr)
proba = model.predict_proba(X_te)[:, 1]

print("Always guessing 'no':", f"{accuracy_score(y_te, [0] * len(y_te)):.1%} accuracy\\n")
for t in [0.5, 0.3, 0.1]:
    pred = (proba >= t).astype(int)
    tn, fp, fn, tp = confusion_matrix(y_te, pred).ravel()
    print(f"threshold {t}: accuracy {accuracy_score(y_te, pred):.1%}  "
          f"precision {precision_score(y_te, pred, zero_division=0):.2f}  "
          f"recall {recall_score(y_te, pred):.2f}  (TP {tp}, FP {fp}, FN {fn})")
`
  },
  {
    id: 'no-leakage', lang: 'py', title: 'scikit-learn: a pipeline without leakage', topic: 'ai-ml-python',
    blurb: 'Scale inside a pipeline so cross-validation never sees the test fold.',
    code: `from sklearn.datasets import load_breast_cancer
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import cross_val_score, StratifiedKFold

X, y = load_breast_cancer(return_X_y=True)
cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=0)

# The scaler is fitted on the training folds only, inside each split.
pipe = make_pipeline(StandardScaler(), LogisticRegression(max_iter=2000))
scores = cross_val_score(pipe, X, y, cv=cv, scoring="roc_auc")

print("ROC AUC per fold:", scores.round(3))
print(f"Mean {scores.mean():.3f} ± {scores.std():.3f}")
print("\\nFitting the scaler on all the data before splitting would leak test")
print("statistics into training and make these scores look better than reality.")
`
  },
  {
    id: 'kalman-1d', lang: 'py', title: 'Kalman filter: track a moving object', topic: 'kalman',
    blurb: 'A constant-velocity Kalman filter smooths noisy position readings.',
    code: `import numpy as np

rng = np.random.default_rng(1)
dt, n = 0.1, 60
true_pos = 2.0 * np.arange(n) * dt              # moving at 2 m/s
z = true_pos + rng.normal(0, 0.5, n)            # noisy sensor, sigma 0.5 m

F = np.array([[1, dt], [0, 1]])                 # state: [position, velocity]
H = np.array([[1, 0]])                          # we measure position only
Q = np.diag([1e-4, 1e-3])                       # process noise
R = np.array([[0.5 ** 2]])                      # measurement noise
x = np.array([[0.0], [0.0]])
P = np.eye(2) * 10

est = []
for zk in z:
    x = F @ x;  P = F @ P @ F.T + Q             # predict
    K = P @ H.T @ np.linalg.inv(H @ P @ H.T + R)
    x = x + K @ (np.array([[zk]]) - H @ x)      # update with the measurement
    P = (np.eye(2) - K @ H) @ P
    est.append(x[0, 0])

rmse = lambda a: np.sqrt(np.mean((np.array(a) - true_pos) ** 2))
print(f"Raw sensor error:    {rmse(z):.3f} m")
print(f"Kalman filter error: {rmse(est):.3f} m")
print(f"Estimated speed:     {x[1, 0]:.2f} m/s (true 2.00)")
`
  },
  {
    id: 'attention', lang: 'py', title: 'Attention from scratch', topic: 'transformers',
    blurb: 'Scaled dot-product attention in NumPy, with the weights each token gives the others.',
    code: `import numpy as np

np.set_printoptions(precision=2, suppress=True)
rng = np.random.default_rng(0)
tokens = ["the", "cat", "sat", "down"]
d = 8
X = rng.normal(size=(len(tokens), d))           # token embeddings
Wq, Wk, Wv = (rng.normal(size=(d, d)) / d for _ in range(3))

Q, K, V = X @ Wq, X @ Wk, X @ Wv
scores = Q @ K.T / np.sqrt(d)                   # how well each query matches each key

mask = np.triu(np.ones_like(scores), k=1) == 1  # causal: no looking ahead
scores[mask] = -np.inf

weights = np.exp(scores - scores.max(axis=1, keepdims=True))
weights /= weights.sum(axis=1, keepdims=True)  # softmax per row
out = weights @ V

print("Attention weights (row = token attending, column = token attended to):")
print("       " + "  ".join(f"{t:>5}" for t in tokens))
for t, row in zip(tokens, weights):
    print(f"{t:>6} " + "  ".join(f"{w:5.2f}" for w in row))
print("\\nEach row sums to 1. Output shape:", out.shape)
`
  },
  {
    id: 'int8-quant', lang: 'py', title: 'Quantise weights to INT8', topic: 'quantization',
    blurb: 'Symmetric INT8 quantisation of a weight matrix: size saved and error added.',
    code: `import numpy as np

rng = np.random.default_rng(0)
W = rng.normal(0, 0.02, size=(512, 512)).astype(np.float32)

def quantise(w):
    scale = np.abs(w).max() / 127               # one scale for the whole tensor
    q = np.clip(np.round(w / scale), -127, 127).astype(np.int8)
    return q, scale

q, scale = quantise(W)
W_back = q.astype(np.float32) * scale

x = rng.normal(size=(1, 512)).astype(np.float32)
y, y_q = x @ W, x @ W_back

print(f"Size: {W.nbytes / 1024:.0f} KB as FP32 -> {q.nbytes / 1024:.0f} KB as INT8")
print(f"Mean absolute weight error: {np.abs(W - W_back).mean():.2e}")
print(f"Output relative error:      {np.linalg.norm(y - y_q) / np.linalg.norm(y):.3%}")

# One outlier weight stretches the scale and hurts every other weight
W[0, 0] = 1.0
q2, s2 = quantise(W)
err2 = np.linalg.norm(x @ W - x @ (q2.astype(np.float32) * s2)) / np.linalg.norm(x @ W)
print(f"With one outlier weight:    {err2:.3%}  <- why per-channel scales help")
`
  },
  {
    id: 'tfidf-search', lang: 'py', title: 'Search documents with TF-IDF', topic: 'rag',
    blurb: 'The retrieval step of RAG with classic vectors: rank documents by cosine similarity.',
    code: `from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

docs = [
    "Reset your password from the account settings page.",
    "Refunds are paid back to the original card within 5 days.",
    "Our support team is available 24 hours a day by chat.",
    "To change your delivery address, open the order and press Edit.",
    "Passwords must be at least 12 characters long.",
]
query = "how do I change my password"

vec = TfidfVectorizer(stop_words="english")
D = vec.fit_transform(docs)
scores = cosine_similarity(vec.transform([query]), D)[0]

for i in scores.argsort()[::-1][:3]:
    print(f"{scores[i]:.2f}  {docs[i]}")
print("\\nTF-IDF matches exact words: 'change' pulls in the delivery document, and")
print("'passwords' does not match 'password'. Embedding models match meaning instead.")
`
  },
  {
    id: 'forecast-baseline', lang: 'py', title: 'Time series: beat the naive forecast', topic: 'timeseries',
    blurb: 'Compare naive, seasonal-naive and moving-average forecasts on a daily series.',
    code: `import numpy as np
import pandas as pd

rng = np.random.default_rng(0)
days = pd.date_range("2026-01-01", periods=140, freq="D")
weekly = np.tile([0, 4, 6, 6, 8, 18, 14], 20)            # strong weekend peaks
y = pd.Series(100 + 0.05 * np.arange(140) + weekly + rng.normal(0, 1.5, 140), index=days)

train, test = y[:-28], y[-28:]
forecasts = {
    "naive (last value)": np.repeat(train.iloc[-1], 28),
    "seasonal naive (same day last week)": np.tile(train.iloc[-7:].values, 4),
    "7-day moving average": np.repeat(train.iloc[-7:].mean(), 28),
}
scores = {name: np.abs(test.values - f).mean() for name, f in forecasts.items()}
for name, mae in scores.items():
    print(f"{name:38s} MAE {mae:5.2f}")
print(f"\\nBest baseline: {min(scores, key=scores.get)}. On weekly data, repeating")
print("last week is hard to beat. A model is only useful if it beats these.")
`
  },
  {
    id: 'bfs-grid', lang: 'py', title: 'Shortest path on a grid with BFS', topic: 'pat-graphs',
    blurb: 'Breadth-first search finds the fewest steps through a maze.',
    code: `from collections import deque

grid = [
    "S.#.....",
    ".##.###.",
    "....#...",
    "##.##.#.",
    "......#E",
]
rows, cols = len(grid), len(grid[0])
start = next((r, c) for r in range(rows) for c in range(cols) if grid[r][c] == "S")

def bfs(start):
    q, prev = deque([start]), {start: None}
    while q:
        r, c = q.popleft()
        if grid[r][c] == "E":
            path, cur = [], (r, c)
            while cur:
                path.append(cur); cur = prev[cur]
            return path[::-1]
        for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nr, nc = r + dr, c + dc
            if 0 <= nr < rows and 0 <= nc < cols and grid[nr][nc] != "#" and (nr, nc) not in prev:
                prev[(nr, nc)] = (r, c)
                q.append((nr, nc))
    return None

path = bfs(start)
print(f"Shortest path: {len(path) - 1} steps\\n")
canvas = [list(row) for row in grid]
for r, c in path[1:-1]:
    canvas[r][c] = "*"
print("\\n".join("".join(row) for row in canvas))
`
  },
  {
    id: 'sql-window', lang: 'sql', title: 'Window functions: running totals and ranks', topic: 'sql-analytics',
    blurb: 'Running total per customer and the rank of each order, without collapsing rows.',
    code: `CREATE TABLE orders (id INTEGER, customer TEXT, day TEXT, amount REAL);
INSERT INTO orders VALUES
  (1, 'Mona', '2026-03-01', 120), (2, 'Omar', '2026-03-01', 80),
  (3, 'Mona', '2026-03-04', 60),  (4, 'Omar', '2026-03-05', 200),
  (5, 'Mona', '2026-03-09', 150), (6, 'Sara', '2026-03-09', 40),
  (7, 'Omar', '2026-03-12', 30),  (8, 'Sara', '2026-03-15', 90);

SELECT customer, day, amount,
       SUM(amount) OVER (PARTITION BY customer ORDER BY day) AS running_total,
       RANK()      OVER (PARTITION BY customer ORDER BY amount DESC) AS rank_by_amount
FROM orders
ORDER BY customer, day;
`
  },
  {
    id: 'sql-top-n', lang: 'sql', title: 'Top N per group with a CTE', topic: 'sql-analytics',
    blurb: 'The best-selling product in each category, a classic interview question.',
    code: `CREATE TABLE sales (category TEXT, product TEXT, units INTEGER);
INSERT INTO sales VALUES
  ('Phones', 'A1', 120), ('Phones', 'B2', 340), ('Phones', 'C3', 95),
  ('Laptops', 'L1', 60), ('Laptops', 'L2', 75), ('Laptops', 'L3', 75),
  ('Audio', 'H1', 210), ('Audio', 'H2', 180);

WITH ranked AS (
  SELECT category, product, units,
         ROW_NUMBER() OVER (PARTITION BY category ORDER BY units DESC, product) AS rn
  FROM sales
)
SELECT category, product, units
FROM ranked
WHERE rn = 1
ORDER BY units DESC;
`
  },
  {
    id: 'sql-join-having', lang: 'sql', title: 'JOIN, GROUP BY and HAVING', topic: 'sql-core',
    blurb: 'Orders and spend for every customer, including one with no orders. Then uncomment HAVING to filter the groups.',
    code: `CREATE TABLE customers (id INTEGER, name TEXT, city TEXT);
CREATE TABLE orders (id INTEGER, customer_id INTEGER, amount REAL);
INSERT INTO customers VALUES (1, 'Mona', 'Cairo'), (2, 'Omar', 'Alex'), (3, 'Sara', 'Giza'), (4, 'Ali', 'Cairo');
INSERT INTO orders VALUES (1, 1, 120), (2, 1, 150), (3, 2, 80), (4, 2, 200), (5, 3, 40);

SELECT c.name, c.city,
       COUNT(o.id)              AS orders,
       COALESCE(SUM(o.amount), 0) AS spent
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id   -- LEFT keeps Ali, who has no orders
GROUP BY c.id, c.name, c.city
-- HAVING SUM(o.amount) > 200               -- uncomment: keep big spenders (filters groups after aggregating)
ORDER BY spent DESC;
`
  }
];
export const exampleById = id => EXAMPLES.find(e => e.id === id);
