=== python ===
# What interviewers check

Almost every AI interview starts with 20 to 40 minutes of Python. Interviewers want clean, correct code and a clear explanation of the trade-offs, not tricks. Behind most questions sit five ideas: which objects can change (**mutability**), how dicts and sets find things (**hashing**), where a name is looked up (**scope**), how values are produced one at a time (**iterators**), and what each operation **costs**. If you can explain those five with a tiny example each, the follow-up questions stop being frightening.

# How Python thinks about values

A variable is a name attached to an object; assignment never copies. After `b = a`, both names point to the same list, so `b.append(3)` is visible through `a`. Copy on purpose: `a.copy()` or `list(a)` copies one level, `copy.deepcopy(a)` copies everything.

Types decide what is allowed. Lists, dicts and sets can change in place; ints, floats, strings and tuples cannot. Only hashable values can be dict keys or set members (immutable built-ins such as ints, strings and tuples of hashable items), because a key whose content changed would no longer be found under its old hash.

- **Built-in structures.** `list` (ordered, mutable), `tuple` (immutable, hashable), `set` (unique, O(1) membership), `dict` (key to value, O(1) lookup, remembers insertion order).
- **Comprehensions.** `[f(x) for x in xs if cond]` is clearer and faster than a loop with `append`.
- **Generators.** A function with `yield` produces values lazily and pauses in between. Use them for large files and batching. They are single-pass.
- **`collections`.** `Counter` for counting, `defaultdict` for grouping, `deque` for queues.
- **Sorting.** `sorted(items, key=lambda x: (-x.score, x.name))` sorts by several keys at once; `sorted` returns a new list, `list.sort()` sorts in place and returns `None`.
- **Errors.** Catch the specific exception you expect; `finally` and `with` guarantee clean-up.

```python
from collections import Counter, defaultdict

counts = Counter(words)            # word -> count
top3 = counts.most_common(3)

groups = defaultdict(list)         # group rows by key
for row in rows:
    groups[row["user"]].append(row)
```

# Worked example: counting and ranking

Six words arrive: to, be, or, not, to, be. The loop `counts[w] = counts.get(w, 0) + 1` builds the dict step by step: `get` returns 0 the first time a word appears and the stored count afterwards. The result is `{"to": 2, "be": 2, "or": 1, "not": 1}`; the four counts add up to six, which is a quick sanity check.

To rank the words, sort the items with the key `(-count, word)`. The minus sign puts high counts first; the word breaks ties alphabetically, so the top item is `("be", 2)`, not `("to", 2)`. Without a tie-breaker, `max(counts, key=counts.get)` returns `"to"`, simply because it was inserted first. In an interview, say out loud how ties are broken: it is a common follow-up.

# Worked example: memory for a large file

A nightly job must clean a 20 GB CSV file on a machine with 8 GB of RAM. Reading it into a list fails. At about 200 bytes a row the file holds 20,000,000,000 / 200 = 100 million rows. Reading 100,000 rows at a time gives 1,000 chunks of about 20 MB of raw text each, so memory depends on the chunk size rather than the file size. If one chunk takes 0.6 seconds, the job takes 1,000 × 0.6 = 600 seconds, which is 10 minutes, on one process; eight processes bring it to roughly 75 seconds plus overhead. Threads would not help here, because the work is CPU-bound and the GIL lets only one thread run Python bytecode at a time.

The same job also skipped duplicate order ids with `if oid not in seen`, where `seen` was a list. Each test scans the list, so the total work grows with the square of the number of orders. Making `seen` a set makes each test O(1) on average.

# Performance talking points

- Membership in a list is O(n); in a set or dict it is O(1) on average. Many hash collisions can push a lookup towards O(n).
- `list.insert(0, x)` and `list.pop(0)` shift every item; use `collections.deque` for a queue.
- Building a string with `s += part` in a loop can copy the growing string each time; collect the parts in a list and call `"".join(parts)` once.
- The GIL stops threads running Python bytecode in parallel. Use threads for I/O, processes or vectorised numpy for CPU work.
- Vectorised numpy is often 10 to 100 times faster than a Python loop.
- Measure with a profiler (`python -m cProfile -s cumtime script.py`) before optimising; usually one or two lines dominate.

# Common mistakes

- **Mutable default arguments.** `def f(x, seen=[])` creates the list once, when the function is defined, and every call shares it. Use `seen=None` and create the list inside.
- **Assuming assignment copies.** `b = a` shares the list; `[[0] * 2] * 2` repeats one inner list twice, so changing one row changes both.
- **Changing a list while looping over it.** Removing items shifts the rest and the loop skips one. Build a new list instead.
- **Comparing floats with `==`.** `0.1 + 0.2 == 0.3` is `False`; use `math.isclose`.
- **`is` instead of `==`.** `is` tests identity; use it only for `None`, `True` and `False`.
- **Late-binding closures.** `[lambda: i for i in range(3)]` gives three functions that all return 2, because each looks up `i` when called.
- **Assigning to a global inside a function.** `x += 1` inside a function makes `x` local and raises `UnboundLocalError` unless you declare it `global` or, in a nested function, `nonlocal`.
- **`except Exception: pass`.** It hides real bugs; catch the error you expect and log the rest.

# In the interview

Say your plan before typing, name the complexity, and test with one normal case and one edge case (empty input, one item, duplicates). When asked "why?", answer in one sentence and then show a three-line example. When asked "what does it cost?", give the Big-O and the memory, and say what you would measure.

# Check yourself

- Why can a tuple be a dict key while a list cannot? *A tuple of hashable items is immutable and therefore hashable; a list can change, so its hash would no longer find it.*
- A list of 50 million ids is used for `in` checks inside a loop over 50 million orders, and the job crawls. What is the fix and why? *Use a set: each membership test drops from O(n) to O(1) on average, so the whole loop goes from quadratic to linear.*
- What does `sum(g)` return the second time it is called on the same generator `g`? *0, because the generator was exhausted by the first call and yields nothing more.*

=== dsa ===
# What interviewers check

Most AI roles ask one or two algorithm questions at easy to medium level. Recognising the pattern matters more than memorising solutions. Interviewers watch how you get from a slow but correct idea to a faster one, whether you can say what each version costs, and whether you test your code before declaring it finished. A correct O(n²) answer that you explain clearly beats a half-remembered O(n) answer that you cannot justify.

# Why the choice of structure matters

Almost every speed-up in an interview comes from one question: what work is the program repeating, and which structure removes the repetition? A nested loop that asks "have I seen this value?" repeats a scan; a set answers the same question in constant time. Re-sorting to find the largest item repeats work; a heap keeps the largest or smallest item ready. Recomputing a range sum repeats additions; prefix sums store them once. Once you see the repeated work, the pattern follows.

| Pattern | Use it when | Typical cost |
| --- | --- | --- |
| Hash map or set | "Have I seen this before?", counting, pairs | O(n) |
| Two pointers | Sorted array, pairs, in-place edits | O(n) |
| Sliding window | Best contiguous substring or subarray | O(n) |
| Stack | Matching brackets, "next greater" | O(n) |
| Binary search | Sorted data, or a yes/no answer that flips once | O(log n) |
| Heap | Top-k, streaming, merging sorted lists | O(n log k) |
| BFS / DFS | Grids, graphs, trees, shortest path in steps | O(V + E) |
| Dynamic programming | Overlapping subproblems, "count the ways", "best total" | varies |

# Complexity in one minute

- O(1) hash lookup, O(log n) binary search, O(n) one pass, O(n log n) sorting, O(n²) nested loops.
- A machine does very roughly 100 million simple steps a second. With n = 1,000,000, n log n is about 20 million steps (0.2 s) while n² is 10¹² steps (nearly three hours). With n around 100,000, O(n²) is too slow and O(n log n) is fine.
- Always give **time and space**, say what n is, and mention average against worst case where they differ: a hash map is O(1) on average and O(n) when many keys collide; quicksort is O(n log n) on average and O(n²) with consistently bad pivots.
- Count hidden costs: `x in some_list`, `list.pop(0)`, slicing and string building with `+` are all O(n), and a recursive function uses O(depth) stack space.

# Worked example: two pointers

Find two numbers that sum to 10 in the sorted array [1, 3, 4, 6, 8, 11]. The brute force tries all 15 pairs. Instead, put one pointer at each end. 1 + 11 = 12 is too big, so the right pointer moves left; 1 + 8 = 9 is too small, so the left pointer moves right; 3 + 8 = 11, too big; 3 + 6 = 9, too small; 4 + 6 = 10, found after 5 comparisons. Each comparison rules out one item for good, which is why the scan is O(n) with O(1) extra memory. If the array were not sorted, a hash map of values seen so far would give O(n) time at the cost of O(n) memory.

# Worked example: top k from a stream

Keep the 5 largest search counts from the stream 40, 10, 70, 20, 90, 30, 60, 50. Push the first five into a min-heap: its root is 10, the smallest of the current top five. 30 beats 10, so it replaces the root; 60 replaces 20; 50 replaces 30. The heap now holds 40, 50, 60, 70, 90. Each step costs O(log k), so a stream of n items costs O(n log k) time and O(k) memory. For n = 1,000,000 and k = 8 that is about 3 million heap steps, against about 20 million for sorting everything, and the heap never needs the whole stream in memory.

# Worked example: binary search

Look for 23 in [2, 5, 8, 12, 16, 23, 38, 56, 72, 91]. With lo = 0 and hi = 9 the middle index is 4, holding 16, which is too small, so lo = 5. The middle of 5 to 9 is 7, holding 56, too big, so hi = 6. The middle of 5 and 6 is 5, holding 23: found in three probes. On a billion items binary search needs about 30 probes. It also works on any yes/no question whose answer flips once, such as "is capacity c enough?".

# A method that works under pressure

1. Restate the problem and ask about constraints and edge cases.
2. Solve a small example by hand.
3. Describe the brute-force solution and its cost.
4. Find the bottleneck and remove it with one of the patterns above.
5. Code it while explaining, then dry-run an example.
6. State time and space complexity.

# Common mistakes

- **Off-by-one in binary search.** Mixing an inclusive `hi = len(a) - 1` with `while lo < hi`, or writing `lo = mid` instead of `lo = mid + 1`, which loops for ever once lo and hi are neighbours.
- **A hidden linear step inside a loop.** `if x in some_list` inside a loop over n items is O(n²); build a set first.
- **Using a list as a queue.** `pop(0)` shifts every item; use `collections.deque`.
- **Forgetting edge cases.** Empty input, one item, all items equal, negative numbers and duplicates break more solutions than clever inputs do.
- **Changing a collection while iterating over it.** Iterate over a copy or build a new one.
- **Deep recursion in Python.** The default limit is about 1,000 calls; a chain-shaped tree of 100,000 nodes needs an explicit stack.
- **Quoting only the average case.** Say when a hash map or quicksort can degrade.

# Check yourself

- Two loops compare every pair of 100,000 items. Will it finish within a second? *No: that is about 10 billion comparisons, roughly 100 seconds at 100 million steps a second.*
- Why does a min-heap, rather than a max-heap, keep the k largest items? *Its root is the smallest of the current top k, which is exactly the item to compare with and evict when a larger one arrives.*
- How many comparisons does merging [1, 3, 5] with [2, 4, 6] take? *Five: after 1, 2, 3, 4 and 5 have been taken, the left list is empty and 6 is copied without a comparison.*

=== algo-advanced ===
# What interviewers check

Graph search and dynamic programming separate medium from easy questions. They also sit underneath real systems: path planning, tracking, sequence alignment and text metrics. Interviewers want to see that you can model a problem as a graph or as a table of subproblems, pick the right algorithm for the edge weights you have, and explain the cost in terms of V (nodes), E (edges) or the number of states.

# Graph search

A graph is a set of nodes joined by edges: junctions and roads, pages and links, grid cells and their neighbours. Store it as an adjacency list, which uses O(V + E) memory, unless the graph is dense. Every search keeps a frontier of nodes to explore and a record of nodes already seen; the kind of frontier decides the order of exploration. A queue explores in layers, a stack goes deep first, and a min-heap always takes the cheapest node next.

Click cells to build walls, then run the search and watch it spread in layers.

[[demo:bfs]]

| Algorithm | Finds | Structure | Cost |
| --- | --- | --- | --- |
| BFS | Shortest path, equal edge costs | Queue | O(V + E) |
| DFS | Components, cycles, topological order | Stack or recursion | O(V + E) |
| Dijkstra | Shortest path, non-negative weights | Min-heap | O((V + E) log V) |
| A* | Shortest path to one goal, faster | Min-heap plus heuristic | Depends on heuristic |
| Bellman-Ford | Shortest path with negative weights; detects negative cycles | Repeated relaxation | O(V · E) |

```python
from collections import deque

def bfs(start, neighbours):
    dist = {start: 0}
    queue = deque([start])
    while queue:
        node = queue.popleft()
        for nxt in neighbours(node):
            if nxt not in dist:
                dist[nxt] = dist[node] + 1
                queue.append(nxt)
    return dist
```

Mark a node as seen when you push it, not when you pop it, or it can enter the queue many times. Dijkstra is correct only for non-negative weights: once a node is popped its distance is final, and a negative edge found later could still improve it. A* adds a heuristic estimate of the remaining cost; if the estimate never overestimates, the path is still optimal and far fewer nodes are expanded.

# Worked example: Dijkstra

Edges: S→A 4, S→B 1, B→A 2, B→T 5, A→T 1. Start with S at 0. Popping S sets A = 4 and B = 1. Popping B (1) improves A to 1 + 2 = 3 and sets T = 6. Popping A (3) improves T to 3 + 1 = 4. The heap still holds an old entry (4, A); its distance is larger than the best known 3, so it is skipped as stale. Popping T (4) finishes: the fastest route is S → B → A → T with cost 4. BFS would have chosen a two-edge route such as S → A → T, costing 5, because it counts edges rather than time.

# Other graph tools

- **Topological sort** orders a directed acyclic graph so every node comes after its dependencies. Kahn’s algorithm repeatedly takes a node with no incoming edges; if the output is shorter than V, there is a cycle.
- **Union-find** tracks groups with `find` and `union`, almost O(1) each with path compression and union by rank. An edge whose ends are already in the same group closes a cycle, which is how Kruskal’s minimum spanning tree skips edges.
- **Backtracking** tries a choice, recurses, and undoes the choice if it fails: puzzles, permutations, constraint problems.

# Dynamic programming

Use it when the best answer is built from best answers to smaller problems, and those smaller problems repeat. Plain recursion for Fibonacci recomputes the same values exponentially often; storing each answer once makes it linear.

1. Define the **state** (what a subproblem is).
2. Write the **transition** (how a state depends on smaller ones).
3. Set the **base cases**.
4. Fill a table bottom-up, or recurse with memoisation.

```python
# fewest coins to make each amount
best = [0] + [float("inf")] * amount
for a in range(1, amount + 1):
    for c in coins:
        if c <= a:
            best[a] = min(best[a], best[a - c] + 1)
```

The cost is the number of states times the work per state. If each row of a table only reads the row above, keep two rows and save memory.

Classic problems: coin change, longest common subsequence, edit distance, knapsack, longest increasing subsequence.

# Worked example: coin change

Coins 1, 5 and 6, amount 10. Filling the table gives best = 0, 1, 2, 3, 4, 1, 1, 2, 3, 4 for amounts 0 to 9. For 10 the options are best[9] + 1 = 5 (coin 1), best[5] + 1 = 2 (coin 5) and best[4] + 1 = 5 (coin 6), so the answer is 2: five plus five. Greedy takes the 6 first and then needs four ones, five coins in all. The table needs amount × coins = 10 × 3 = 30 small steps.

# Worked example: edit distance

Turning "cat" into "coat" fills a 4 × 5 table. Each cell takes the smallest of the cell above plus one (delete), the cell to the left plus one (insert), and the diagonal plus zero if the letters match or one if they differ. The bottom-right cell is 1: insert "o". The same table structure gives the longest common subsequence, which underlies the ROUGE-L metric.

# Where these appear in AI work

- **A-star** and Dijkstra in robot and vehicle path planning.
- **Hungarian algorithm** for matching detections to tracks.
- **Longest common subsequence** in the ROUGE-L metric.
- **Viterbi and beam search** in sequence decoding.

# Common mistakes

- Using BFS on weighted edges: fewest edges is not lowest cost.
- Using Dijkstra with negative weights; use Bellman-Ford.
- Processing stale heap entries instead of skipping entries whose distance is larger than the best known.
- An A* heuristic that overestimates, such as assuming a slower speed than the fastest possible, which can return a worse path.
- Wrong DP base cases: in coin change `best[0]` must be 0 and unreachable amounts must start at infinity, or impossible amounts look free.
- In 0/1 knapsack with a one-dimensional table, looping the weight upwards, which lets an item be used twice.
- A memo key that leaves out part of the state, or uses an unhashable list.
- Recursive DFS on deep inputs in Python, which hits the recursion limit of about 1,000 calls.

# Check yourself

- Why does BFS find the shortest path in an unweighted graph? *It explores in layers of increasing distance, so the first time it reaches a node is by a route with the fewest edges.*
- Coins 1, 3 and 4, amount 6: what do greedy and DP give? *Greedy takes 4 + 1 + 1, three coins; DP finds 3 + 3, two coins.*
- The edges 1–2, 3–4, 2–4 and 4–1 arrive in that order. Which one closes a cycle, and how does union-find notice? *4–1, because find(4) and find(1) return the same representative.*

=== sql ===
# What interviewers check

Data scientist, analyst and many ML engineer interviews include live SQL. Expect joins, grouping and one window-function question, followed by "what about ties?", "what about NULLs?" and "how would you make it faster?". Interviewers care less about syntax than about whether you know what one row of your result represents, and whether the numbers you produce are right.

# How a query really runs

SQL is written with `SELECT` first, but it runs in a different order: `FROM` and `JOIN`, then `WHERE`, then `GROUP BY`, then `HAVING`, then `SELECT`, then `ORDER BY`, then `LIMIT`. This is why you cannot use an aggregate in `WHERE`, why `HAVING` exists, and why a window function cannot be filtered in the same `SELECT`: wrap it in a subquery or a CTE.

Before writing anything, decide the **grain** of the result: one row per what? Per customer, per signup week, per order? Most wrong answers come from a join that silently changes the grain.

# Joins

- `INNER JOIN`: only rows that match on both sides.
- `LEFT JOIN`: every row from the left table; `NULL` where the right has no match.
- Find rows with no match: `LEFT JOIN ... WHERE right.id IS NULL`, or `NOT EXISTS`.
- A condition on the right table belongs in `ON`; in `WHERE` it removes the NULL rows and turns the left join into an inner join.
- If the join key is not unique on one side, rows multiply. A shipping fee of 10 on an order with 3 items sums to 30 after the join.

# Aggregation

```sql
SELECT dept, COUNT(*) AS n, AVG(salary) AS avg_salary
FROM employees
WHERE salary > 0            -- filters rows
GROUP BY dept
HAVING COUNT(*) >= 2        -- filters groups
ORDER BY avg_salary DESC;
```

Aggregates skip NULLs, except `COUNT(*)`, which counts rows. Every selected column must be grouped or aggregated.

# Worked example: joins and NULLs

Customers Ana, Ben and Cy; orders of 30, 20 and 10 for Ana, 50 for Ben, and one order of 15 for a customer id that does not exist. An inner join returns 4 rows: Ana’s three orders and Ben’s one. A left join from customers returns 5, adding Cy with NULLs. A full outer join returns 6, adding the orphan order. Summing per customer with the left join gives Ana 60, Ben 50 and Cy NULL; `COALESCE(SUM(o.amount), 0)` turns Cy’s total into 0. Counting rows on each side before and after a join is the fastest way to catch fan-out.

# Window functions

They compute across related rows without collapsing them.

```sql
SELECT name, dept, salary,
       DENSE_RANK() OVER (PARTITION BY dept ORDER BY salary DESC) AS r,
       salary - LAG(salary) OVER (PARTITION BY dept ORDER BY salary) AS gap
FROM employees;
```

- `ROW_NUMBER` never ties, `RANK` leaves gaps after ties, `DENSE_RANK` does not.
- `SUM(x) OVER (ORDER BY day)` is a running total; `ROWS BETWEEN 2 PRECEDING AND CURRENT ROW` gives a three-row moving window; `OVER ()` makes the whole table one window, handy for shares of a total.
- `LAG` and `LEAD` read the previous and next row and return NULL at the edges.

# Worked example: ties and moving averages

Salaries 90, 90, 80 and 70 get row numbers 1, 2, 3, 4; ranks 1, 1, 3, 4; dense ranks 1, 1, 2, 3. "Top 2 earners" with `RANK() <= 2` returns the two 90s, while `DENSE_RANK() <= 2` also returns the 80. The second-highest salary, the largest below the maximum, is 80. For daily sales of 100, 120, 90 and 150, the three-day moving average on day 4 is (120 + 90 + 150) / 3 = 120, and day 4’s share of the total 460 is about 0.33.

# Worked example: a retention rate

Cohort week 1 has 4 users, of whom 2 are active four weeks later: 50%. Cohort week 2 has 5 users and 1 is retained: 20%. The pooled rate is (2 + 1) / (4 + 5) = 3 / 9 ≈ 33%, not the 35% you get by averaging the two percentages. Build it with CTEs: cohorts, distinct weekly activity, a LEFT JOIN with the week condition in `ON`, then `COUNT(activity.user_id) * 1.0 / COUNT(*)` per cohort.

# Performance talking points

Index the columns you filter and join on, read the plan with `EXPLAIN`, avoid `SELECT *`, and pre-aggregate heavy dashboard queries. A function around an indexed column, as in `WHERE DATE(created_at) = ...`, hides it from the index; compare a range on the raw column instead. A composite index on (country, city) helps filters on country, but not filters on city alone. Filter partitioned tables on the partition column so most partitions are skipped. Replace large `OFFSET` paging with a keyset filter such as `WHERE id > last_seen_id`.

# Common mistakes

- `= NULL` instead of `IS NULL`; `WHERE x <> 5` silently drops rows where x is NULL.
- `NOT IN (subquery)` when the subquery can return NULL: it then returns nothing. Use `NOT EXISTS`.
- Integer division: `SUM(v) / COUNT(v)` drops the fraction in many databases; multiply by 1.0 first.
- Averaging percentages from groups of different sizes instead of pooling the counts.
- Adding up daily distinct users to get weekly distinct users.
- Forgetting ties when asked for the top n, or the NULL rows when asked for a share.

The practice tasks here run on SQLite in your browser.

# Check yourself

- Why can `WHERE` not filter on `COUNT(*)`? *Because `WHERE` runs before `GROUP BY`; filter groups with `HAVING`.*
- A column holds 4, 5, NULL and 4. What do `AVG(v)` and `AVG(COALESCE(v, 0))` return? *About 4.33 and 3.25: the first skips the NULL, the second counts it as zero.*
- A left join from 100 users to orders returns 130 rows. Is something broken? *Not necessarily: some users have several orders, so aggregate orders per user before joining if you need one row per user.*

=== stats ===
# What interviewers check

They want to know you can reason about uncertainty: describe data honestly, read an A/B test, avoid the classic traps and explain a result to someone who does not know statistics. Precise wording matters ("a p-value is not the probability the null is true"), and so does linking every number to a decision.

# Describing data

The **mean** adds everything and divides by the count; the **median** is the middle value and barely moves when one value is extreme. The **variance** is the average squared distance from the mean, and the **standard deviation** is its square root, back in the original units. There are two versions: divide by n for the population, or by n − 1 for a sample estimate. numpy’s `np.var` and `np.std` divide by n by default; pandas’ `.var()` and `.std()` divide by n − 1. Say which one you used.

**Worked example.** Daily orders 2, 4, 4, 4, 5, 5, 7, 9. Mean 40 / 8 = 5. Squared deviations 9, 1, 1, 1, 0, 0, 4, 16 add to 32. Population variance 32 / 8 = 4, standard deviation 2. Sample variance 32 / 7 ≈ 4.57, standard deviation ≈ 2.14.

# Probability

- **Rules.** For independent events multiply ("and"); for mutually exclusive events add ("or"); the complement is 1 minus the probability. For "at least one", compute 1 − P(none).
- **Bayes’ rule.** P(A | B) = P(B | A) P(A) / P(B). When the condition is rare, most positive tests are false positives even with an accurate test.
- **Expectation and variance.** E[aX + b] = aE[X] + b. Var(aX) = a² Var(X). Variances of independent variables add, even for a difference: Var(X − Y) = Var(X) + Var(Y).
- **Distributions to recognise.** Bernoulli and binomial (conversions; mean np, variance np(1 − p)), Poisson (counts per interval; variance equals the mean), normal (averages), exponential (waiting times).

**Worked example: Bayes with counts.** A mailbox is 20% spam. A filter flags 90% of spam and 5% of normal mail. Out of 1,000 emails: 200 spam, of which 180 are flagged; 800 normal, of which 40 are flagged. P(spam | flagged) = 180 / 220 ≈ 0.82. In a mailbox that is only 2% spam the same filter gives 18 / (18 + 49) ≈ 0.27. Natural frequencies make the base rate impossible to forget.

# From a sample to a claim

The **central limit theorem** says that the mean of many independent observations is approximately normal, whatever the shape of the original data, as long as its variance is finite. That is why tests and intervals on averages work. The **standard error** of a mean is sd / √n: quadruple the data to halve it.

- **Confidence interval.** A rough 95% interval is the estimate ± 1.96 standard errors. Read it as: the method captures the true value in 95% of repeated samples.
- **p-value.** The probability of data at least this extreme if the null hypothesis were true. It is not the probability that the null is true, and it says nothing about the size of the effect.
- **Errors.** Type I is a false positive (rate α). Type II is a missed effect (rate β). **Power** is 1 − β, usually planned at 80%.
- **Choosing a test.** Means of two independent groups: two-sample t-test. The same units measured twice: paired t-test. Counts in categories: chi-square. Conversion rates: a two-proportion z-test.

**Worked example: an interval and a test.** n = 100 delivery times, mean 52 minutes, sd 10, promise 50. Standard error 10 / 10 = 1. Interval 52 ± 1.96 = [50.04, 53.96]. z = (52 − 50) / 1 = 2, two-sided p ≈ 0.046. With only 25 deliveries the standard error is 2, the interval [48.1, 55.9] includes 50, and the same mean is no longer convincing.

# A/B testing

1. One **primary metric** and a minimum effect worth detecting, agreed before the test.
2. **Sample size** for that effect. A rule of thumb for 80% power at α = 0.05 is n per group ≈ 16 · p(1 − p) / d². With p = 0.05 and d = 0.01 that is 7,600; halving d to 0.005 needs 30,400, four times as many.
3. **Randomise by user**, run for full weeks, and do not stop because an early peek looks good.
4. Analyse once, report the **interval**, and check guardrail metrics such as latency and refunds.
5. Correct for multiple comparisons if you test many metrics.

**Worked example: reading a result.** 10,000 users per group convert 500 (5.0%) and 560 (5.6%). The pooled rate is 0.053, the standard error of the difference √(0.053 × 0.947 × 2 / 10,000) ≈ 0.0032, so z ≈ 1.89 and p ≈ 0.058. The 95% interval for the lift is about [−0.02%, +1.22%]. Not significant at 0.05, but mostly positive: report "probably a small gain; this sample cannot rule out zero", and note that four times the data would double z.

# Common mistakes

- **Peeking**: stopping as soon as p < 0.05 inflates false positives far beyond 5%.
- **Multiple comparisons**: with 10 independent metrics at α = 0.05 and no real effect, the chance that at least one "wins" is 1 − 0.95¹⁰ ≈ 40%. Bonferroni uses α / m for each test.
- Treating a non-significant result as proof of no effect; check the power and the interval.
- Confusing statistical and practical significance: a tiny lift can be "significant" with millions of users.
- **Simpson’s paradox**: a trend reverses when groups of different sizes are combined.
- **Survivorship bias** and **regression to the mean**: the worst shops improve next quarter even without help.
- Randomising by user but analysing page views as if they were independent, which makes results look more certain than they are.
- A sample ratio mismatch (planned 50/50, observed 52/48 on tens of thousands of users) means assignment or logging is broken; do not trust the result.

# Check yourself

- Why does a 99%-accurate test for a 1-in-100 condition give mostly false positives? *Healthy people vastly outnumber ill ones, so 5% of them outnumber 99% of the ill: about 495 against 99 in 10,000.*
- You want a confidence interval half as wide. How much more data do you need? *Four times as much, because the standard error falls with √n.*
- What is the chance of at least one six in four rolls of a fair die? *1 − (5/6)⁴ ≈ 0.52.*