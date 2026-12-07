=== pat-trees ===
# The idea

A tree is **a node plus smaller trees**. That one sentence is the whole method: if you know the answer for an empty tree, and you know how to combine a node’s value with the answers for its two subtrees, recursion does the rest. Most tree questions are one of two shapes:

- **Bottom-up (post-order):** the node needs its children’s answers first. Height, size, diameter, balanced check, maximum path sum, house robber.
- **Top-down (pre-order):** the node needs information from above. BST bounds, path sums with a remaining target, depth of each node.

When the question is about **levels** or the **nearest** node, use breadth-first search with a queue instead.

Visiting every node once costs O(n). Recursion uses stack space equal to the height h: about log n for a balanced tree, n for a chain. Python’s default recursion limit of about 1,000 frames means a deep chain needs an explicit stack.

# Template: bottom-up

```python
def solve(node):
    if node is None:
        return BASE            # 0 for height, (0, 0) for robber pairs
    left = solve(node.left)
    right = solve(node.right)
    return combine(node.val, left, right)
```

# Template: top-down with bounds

```python
def check(node, low, high):
    if node is None:
        return True
    if not (low < node.val < high):
        return False
    return check(node.left, low, node.val) and check(node.right, node.val, high)
```

# Template: level order

```python
out, queue = [], deque([root] if root else [])
while queue:
    level = []
    for _ in range(len(queue)):        # exactly one level
        node = queue.popleft()
        level.append(node.val)
        if node.left: queue.append(node.left)
        if node.right: queue.append(node.right)
    out.append(level)
```

# Worked example 1: maximum path sum

Tree: root 2; left −5; right 4 with children −1 and 3. `down(node)` returns the best chain going down from the node through at most one child, clamped at 0; at each node a global best tries the path that bends there.

| Node | Left chain | Right chain | Bends here | down(node) |
| --- | --- | --- | --- | --- |
| −5 | 0 | 0 | −5 | −5 |
| −1 | 0 | 0 | −1 | −1 |
| 3 | 0 | 0 | 3 | 3 |
| 4 | 0 | 3 | 7 | 7 |
| 2 | 0 | 7 | **9** | 9 |

Answer 9 (2 → 4 → 3). The parent receives a **one-sided** chain, because a path cannot fork. Start the best at the root’s value, not 0, so an all-negative tree returns its largest node.

# Worked example 2: BST validation

Root 5; left 3 with children 1 and 6; right 8. The bounds for node 6 are (3, 5): it is in the right subtree of 3 but the left subtree of 5. 6 > 5, so the tree is **not** a BST, even though 6 is correctly larger than its parent 3. Checking only parent and child misses this.

# Worked example 3: house robber on a tree

Root 4; left 1 with children 2 and 3; right 5. Each call returns (take, skip): leaves give (2, 0), (3, 0), (5, 0); node 1 gives (1, 5); the root gives take = 4 + 5 + 0 = 9 and skip = 5 + 5 = 10. Answer **10** (houses 2, 3, 5). Returning both states from one call keeps it O(n).

# Complexity

| Task | Time | Space |
| --- | --- | --- |
| Any single traversal | O(n) | O(h) recursive, O(width) for BFS |
| Search, insert in a BST | O(h) | O(1) iterative |
| Validate a BST | O(n) | O(h) |
| Diameter, balanced check, path sums | O(n) | O(h) |
| Serialise and rebuild | O(n) | O(n) |

# Classic problem types

- Depth, size, balanced check, diameter, invert or mirror a tree.
- Path sum to a target, maximum path sum, house robber on a tree.
- Validate a BST, k-th smallest, lowest common ancestor (BST and general).
- Level order, right side view, zigzag order, minimum depth (BFS stops at the first leaf).
- Serialise and deserialise; build from pre-order and in-order.

# Common mistakes

- **No base case** for `None`, or a base value that breaks the formula (use −∞ for a maximum, 0 for a height).
- **Checking a BST only against direct children** instead of passing bounds down.
- **Returning a two-sided path to the parent** in path-sum problems.
- **Recomputing subtrees**, for example calling height at every node or visiting grandchildren separately: return everything the parent needs in one call.
- **Treating a node with one child as a leaf** in root-to-leaf questions.
- **Deep recursion in Python** on a skewed tree of thousands of nodes.

# How to talk about it

Say what your function returns for a node, handle the empty tree, solve both subtrees, combine, and state O(n) time and O(h) space. Then test an empty tree, a single node and a chain, and mention the iterative version for very deep trees.

# Check yourself

- Why does a BST check pass bounds down instead of comparing with children? *A deep node must respect every ancestor, not just its parent.*
- What does in-order traversal of a BST produce? *The values in sorted order.*
- In maximum path sum, why does a call return only one side to its parent? *A path through the parent can continue down only one branch.*

=== pat-graphs ===
# The idea

A graph is a set of **nodes** joined by **edges**. Roads, friendships, course prerequisites, grid cells and words that differ by one letter are all graphs, so the first step in a graph question is to say out loud what the nodes and edges are. Then most questions fall into four tools:

- **Fewest steps** in an unweighted graph: **BFS**, which explores in layers, so the first time it reaches a node it has used the fewest edges.
- **Explore, count groups, detect cycles:** **DFS** (or BFS) with a visited set.
- **Order with dependencies:** **topological sort**, which exists only if the directed graph has no cycle.
- **Groups that merge over time:** **union-find**.

For weighted edges, BFS is wrong because it counts edges, not cost: use **Dijkstra** (non-negative weights) with a min-heap.

Store graphs as **adjacency lists**: O(V + E) memory, and BFS or DFS then cost O(V + E). A matrix costs O(V²), which is a trillion cells for a million users.

# Template: BFS

```python
from collections import deque
dist = {start: 0}
queue = deque([start])
while queue:
    node = queue.popleft()
    for nxt in adj[node]:
        if nxt not in dist:           # mark when pushed
            dist[nxt] = dist[node] + 1
            queue.append(nxt)
```

# Template: Kahn’s topological sort

```python
indeg = {v: 0 for v in nodes}
for u in nodes:
    for v in adj[u]:
        indeg[v] += 1
queue = deque(v for v in nodes if indeg[v] == 0)
order = []
while queue:
    u = queue.popleft()
    order.append(u)
    for v in adj[u]:
        indeg[v] -= 1
        if indeg[v] == 0:
            queue.append(v)
has_cycle = len(order) < len(nodes)
```

# Template: union-find

```python
def find(x):
    while parent[x] != x:
        parent[x] = parent[parent[x]]    # path halving
        x = parent[x]
    return x
```

Union attaches the smaller tree’s root under the larger one. With both tricks each operation is nearly constant time.

# Worked example 1: BFS distances

Undirected edges A–B, A–C, B–D, C–D, D–E, starting at A.

| Pop | Pushed (distance) | Queue after |
| --- | --- | --- |
| A | B (1), C (1) | B, C |
| B | D (2) | C, D |
| C | none | D |
| D | E (3) | E |
| E | none | empty |

When C is popped, D is already marked, so it is not queued twice. That is why nodes are marked on **push**, not on pop.

# Worked example 2: course order

Edges 0 → 1, 0 → 2, 1 → 3, 2 → 3; in-degrees [0, 1, 1, 2]. The queue starts with 0. Popping 0 frees 1 and 2; popping 1 lowers 3 to 1; popping 2 lowers 3 to 0 and queues it. Output **0, 1, 2, 3**: all four nodes, so no cycle. Add 3 → 0 and no node starts at in-degree 0: the output is empty and the cycle is reported.

# Worked example 3: union-find

Five nodes; edges (0, 1), (2, 3), (1, 3), (0, 2). The first three each merge two groups (5 → 4 → 3 → 2). For (0, 2) both finds return 0, so the edge is **redundant**: it closes a cycle. The final groups are {0, 1, 2, 3} and {4}.

# Complexity

| Algorithm | Time | Space |
| --- | --- | --- |
| BFS, DFS, flood fill | O(V + E) | O(V) |
| Topological sort (Kahn or DFS) | O(V + E) | O(V) |
| Union-find, m operations | about O(m) | O(V) |
| Dijkstra with a binary heap | O((V + E) log V) | O(V + E) |
| Grid of m × n cells | O(m · n) | O(m · n) |

# Classic problem types

- Number of islands, flood fill, rotting oranges and distance to the nearest exit (multi-source BFS).
- Shortest path in a grid or maze, word ladder (wildcard buckets).
- Course schedule and build order (topological sort), cycle detection with three colours.
- Redundant connection, number of provinces, accounts merge (union-find).
- Network delay and cheapest route (Dijkstra), bipartite check (two-colouring).

# Common mistakes

- **Marking visited on pop** in BFS, so the same node is queued many times.
- **A plain visited set for directed cycles:** a diamond reaches a node twice without a cycle; track nodes on the current path.
- **Forgetting disconnected parts:** start a search from every unvisited node.
- **BFS on weighted edges,** or Dijkstra with negative weights.
- **Recursive DFS on a huge component** in Python: RecursionError; use an explicit stack.
- **Comparing every pair of words** in a word ladder instead of using buckets.

# How to talk about it

State the model ("nodes are cells, edges join neighbouring land"), name the tool and why it fits, write the template, and give O(V + E). Mention an edge case: a disconnected graph, a self-loop, a repeated edge or a cycle.

# Check yourself

- Why does BFS find the fewest edges? *It explores in layers, so it reaches each node first along a shortest path.*
- How does Kahn’s algorithm detect a cycle? *Fewer nodes are output than exist, because nodes on a cycle never reach in-degree 0.*
- When does union-find report an edge as redundant? *When both endpoints already have the same root.*

=== pat-heaps ===
# The idea

A **heap** (priority queue) keeps the smallest item, or the largest, at the top. Reading the top is O(1); pushing a new item or popping the top is O(log n). It does not keep everything sorted, and that is exactly why it is cheap: it only promises that every parent is no bigger than its children.

Reach for a heap whenever you repeatedly need **"the best remaining item"** while items arrive or leave:

- the **k largest or smallest** values, or the k most frequent or closest items;
- **merging** k sorted lists or streams;
- **scheduling**: the meeting that ends first, the task with the highest priority, the next event in time;
- **shortest paths** with weights (Dijkstra);
- the **running median** with two heaps.

Python’s `heapq` works on a plain list and is a **min-heap**. For a max-heap push negated keys. Push tuples `(priority, counter, item)` so ties never compare the items.

# How the list stores the tree

The heap is a complete binary tree stored level by level: the children of index i are at 2i + 1 and 2i + 2, its parent at (i − 1) // 2. A push appends and **sifts up**; a pop moves the last item to the root and **sifts down**. Both travel at most the height, log₂ n.

# Template: k largest with a size-k min-heap

```python
import heapq
heap = []
for x in stream:
    if len(heap) < k:
        heapq.heappush(heap, x)
    elif x > heap[0]:
        heapq.heapreplace(heap, x)   # pop the weakest, push x
# heap[0] is the k-th largest
```

The root is the weakest of the kept values, so a new value matters only if it beats it. Cost O(n log k) and O(k) memory, against O(n log n) and O(n) for sorting.

# Template: two heaps for a median

```python
lower, upper = [], []          # lower is a max-heap (negated)
def add(x):
    if not lower or x <= -lower[0]:
        heapq.heappush(lower, -x)
    else:
        heapq.heappush(upper, x)
    if len(lower) > len(upper) + 1:
        heapq.heappush(upper, -heapq.heappop(lower))
    elif len(upper) > len(lower):
        heapq.heappush(lower, -heapq.heappop(upper))
```

The median is the root of `lower` when it is bigger, otherwise the average of both roots.

# Worked example 1: the list after each push

| Push | Swaps | List |
| --- | --- | --- |
| 5 | none | [5] |
| 3 | with 5 | [3, 5] |
| 8 | none | [3, 5, 8] |
| 1 | with 5, then with 3 | [1, 3, 8, 5] |

The list is not sorted, but heap[0] is the minimum. Popping returns 1: the last item 5 moves to the root and sinks below 3, leaving [3, 5, 8].

# Worked example 2: third largest of [5, 1, 8, 3, 9, 2]

| Read | Action | Heap (size 3) |
| --- | --- | --- |
| 5, 1, 8 | push | [1, 5, 8] |
| 3 | 3 > 1: replace root | [3, 5, 8] |
| 9 | 9 > 3: replace root | [5, 9, 8] |
| 2 | 2 < 5: ignore | [5, 9, 8] |

Answer: the root, **5**.

# Worked example 3: running median

Stream 5, 15, 1, 3: medians **5, 10, 5, 4**. After 3 arrives the lower half holds [1, 3, 5], two more than the upper half [15], so 5 moves up; the median is (3 + 5) / 2 = 4.

# Complexity

| Operation or task | Cost |
| --- | --- |
| Peek | O(1) |
| Push, pop, heapreplace | O(log n) |
| heapify of n items | O(n) |
| k largest of n | O(n log k) time, O(k) space |
| Merge k lists, N items | O(N log k) |
| Running median | O(log n) per item, O(1) to read |
| Dijkstra | O((V + E) log V) |

# Classic problem types

- Kth largest element, kth largest in a stream, top k frequent, k closest points.
- Merge k sorted lists, smallest range covering k lists.
- Meeting rooms (heap of end times), task scheduler, reorganise a string.
- Last stone weight, running median, network delay (Dijkstra).

# Common mistakes

- **Wrong heap type for top k:** the k largest need a min-heap of size k, not a max-heap of everything.
- **Forgetting to negate back** after using negated keys.
- **Ties that compare items:** add a counter.
- **Treating the heap list as sorted:** only heap[0] is guaranteed.
- **Removing from the middle:** heapq cannot; use lazy deletion.
- **Stale Dijkstra entries** processed again instead of skipped.

# How to talk about it

Say what the heap holds and what its top means ("a min-heap of the k best so far, so the top is the weakest kept"), give the push and pop rule, then the cost in terms of the heap’s size (log k, not log n), and compare with sorting.

# Check yourself

- Why use a min-heap to keep the k largest values? *Its root is the weakest kept value, the one to replace.*
- What does heapify cost? *O(n).*
- What does a max-heap of [10, 4, 4] leave after smashing stones? *2.*

=== pat-dp ===
# The idea

**Dynamic programming** solves a problem from the answers to smaller versions of itself and **stores each answer** so it is computed once. It applies when two things are true:

- **Overlapping subproblems:** a plain recursion asks the same smaller question many times. Naive fib(5) computes fib(2) three times and fib(1) five times; fib(40) makes over 300 million calls.
- **Optimal substructure:** the best answer is built from best answers to the smaller questions.

Typical wording: "number of ways", "minimum cost", "maximum value", "longest", "can it be done". Greedy is tempting for these, but often wrong: with coins [1, 3, 4] and amount 6, largest-first takes 4 + 1 + 1, while 3 + 3 uses two coins. DP tries every choice at every step but reuses results, so it stays polynomial.

# Four steps

1. **State:** say in words what `dp[i]` (or `dp[i][j]`) means.
2. **Transition:** how a state follows from smaller states.
3. **Base cases** and the fill order.
4. **Answer:** which cell, or the best over all cells.

Cost = number of states × work per state. Edit distance: n × m states, O(1) each. Coin change: amount × number of coins.

# Top-down and bottom-up

```python
from functools import lru_cache
@lru_cache(maxsize=None)
def ways(n):                      # top-down
    if n <= 1:
        return 1
    return ways(n - 1) + ways(n - 2)

def ways_bottom_up(n):            # bottom-up, O(1) space
    a, b = 1, 1
    for _ in range(n - 1):
        a, b = b, a + b
    return b
```

Top-down is closest to the recurrence and computes only the states it needs. Bottom-up avoids Python’s recursion limit and makes it easy to keep only the last row.

# Worked example 1: fewest coins

Coins [1, 3, 4], amount 6. `best[a] = min(best[a − c] + 1)` over coins c ≤ a, with `best[0] = 0`.

| a | 0 | 1 | 2 | 3 | 4 | 5 | 6 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| best | 0 | 1 | 2 | 1 | 1 | 2 | 2 |

best[6] = best[3] + 1 = 2 (3 + 3). Greedy would have said 3. The table has 7 states with 3 options each.

# Worked example 2: counting coin combinations

Coins [1, 2, 5], amount 5, `ways[0] = 1`, coin loop **outside**:

| After coin | 0 | 1 | 2 | 3 | 4 | 5 |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 1 | 1 | 1 | 1 | 1 | 1 |
| 2 | 1 | 1 | 2 | 2 | 3 | 3 |
| 5 | 1 | 1 | 2 | 2 | 3 | 4 |

Four combinations. With the loops swapped, the same code counts ordered sequences and gives 9.

# Worked example 3: longest increasing subsequence

`[3, 1, 4, 1, 5, 9, 2, 6]`, `dp[i]` = longest increasing subsequence ending at i: [1, 1, 2, 1, 3, 4, 2, 4]. The answer is the **maximum**, 4 (3, 4, 5, 9). This is O(n²); keeping the smallest tail for each length and binary searching gives O(n log n).

# Common shapes

| Shape | State | Example |
| --- | --- | --- |
| Line | dp[i] over a prefix | stairs, house robber, decode ways, word break |
| Grid | dp[r][c] | unique paths, minimum path sum |
| Two strings | dp[i][j] over two prefixes | LCS, edit distance |
| Interval | dp[i][j] over s[i..j] | longest palindromic subsequence |
| Capacity | dp[c] | 0/1 knapsack, coin change, subset sum |

# Complexity

| Problem | Time | Space |
| --- | --- | --- |
| Stairs, house robber | O(n) | O(1) |
| Coin change | O(amount × coins) | O(amount) |
| LCS, edit distance | O(n · m) | O(min(n, m)) with two rows |
| 0/1 knapsack | O(n · W) | O(W) |
| LIS | O(n²), or O(n log n) | O(n) |

# Common mistakes

- **No clear state:** if you cannot say what dp[i] means in one sentence, the transition will be wrong.
- **Wrong base case,** such as ways[0] = 0, which zeroes every count.
- **Returning dp[−1] when the answer is the maximum over all i** (LIS).
- **Loop order:** for combinations the coin loop goes outside; for 0/1 knapsack the capacity loop runs downwards.
- **Infinity leaking out:** return −1 when best[amount] is still infinite.
- **Deep recursion** in a memoised solution on n = 100,000: switch to bottom-up.

# How to talk about it

Start with the brute-force recursion and point out the repeated calls. Define the state in words, give the transition and base cases, estimate states × work, then say whether you would write it top-down or bottom-up and how to cut the memory to one or two rows.

# Check yourself

- What two properties make DP applicable? *Overlapping subproblems and optimal substructure.*
- Why does the 0/1 knapsack loop capacity downwards? *So each item is counted at most once.*
- How many ways are there to climb 5 steps taking 1, 2 or 3 at a time? *13.*

=== pat-backtracking ===
# The idea

**Backtracking** builds a solution one choice at a time. After each choice it explores everything that can follow, then **undoes** the choice and tries the next option. It is a depth-first walk over a tree of partial solutions: the root is the empty solution, each edge is a choice, and each leaf is a complete candidate.

Use it when you must **list** or **search** all arrangements: subsets, permutations, combinations, placements (n-queens, sudoku), paths in a grid (word search), or strings that follow rules (valid parentheses). The search space is usually exponential, 2ⁿ subsets or n! permutations, so the craft is in **pruning**: abandoning a partial solution as soon as it cannot lead to a valid answer. Pruning does not change the worst case, but it often removes most of the tree.

Backtracking differs from brute force in that it checks rules **while building**, not after. Generating all 8 binary strings of length 3 and then filtering is brute force; refusing to place a 1 after a 1 is backtracking.

# Template: choose, explore, un-choose

```python
def go(state):
    if complete(state):
        result.append(state.path[:])     # a copy
        return
    for choice in options(state):
        if not valid(choice, state):
            continue                     # prune
        apply(choice, state)             # choose
        go(state)                        # explore
        undo(choice, state)              # un-choose
```

Whatever `apply` changes, `undo` must restore, in reverse order.

# Variants

- **Subsets:** at index i, skip or take `nums[i]`; record at the end. 2ⁿ results.
- **Combinations:** loop from a `start` index so you never go back to earlier items; pass `i + 1` for "each item once", `i` for "reuse allowed".
- **Permutations:** a `used` array, or swapping in place. n! results.
- **Duplicates in the input:** sort and skip a value equal to the previous one at the same level, or pick by value from a Counter.

# Worked example 1: subsets of [1, 2]

`go(i)`: skip first, then take.

| Path of decisions | current at record |
| --- | --- |
| skip 1, skip 2 | [] |
| skip 1, take 2 | [2] |
| take 1, skip 2 | [1] |
| take 1, take 2 | [1, 2] |

Four subsets, 2². If you append `current` instead of a copy, all four entries become the same list and end as [[], [], [], []].

# Worked example 2: combination sum

Candidates [2, 3, 5] (sorted), target 8, reuse allowed.

| Path | Remainder | Result |
| --- | --- | --- |
| [2, 2, 2, 2] | 0 | record |
| [2, 2, 3] | 1 | break: 3 > 1 |
| [2, 3, 3] | 0 | record |
| [2, 5] | 1 | break |
| [3, 5] | 0 | record |
| [5] | 3 | break: 5 > 3 |

Answer [[2, 2, 2, 2], [2, 3, 3], [3, 5]]. The start index stops [3, 2, 3] from appearing as a second copy of [2, 3, 3]; sorting lets one failed candidate end the whole loop.

# Worked example 3: no "11" in a binary string

Length 3: from "1" the branch "11" is cut at once, which also removes "110" and "111"; from "01" the branch "011" is cut. Results 000, 001, 010, 100, 101: 5 of 8, and the counts for lengths 1, 2, 3, 4 are 2, 3, 5, 8.

# Complexity

| Problem | Results | Typical cost |
| --- | --- | --- |
| Subsets | 2ⁿ | O(n · 2ⁿ) with copies |
| Permutations | n! | O(n · n!) |
| Combinations of k from n | C(n, k) | O(k · C(n, k)) |
| Valid parentheses, n pairs | Catalan number | about 4ⁿ / n^1.5 |
| Word search, length L | yes or no | O(m · n · 3^L) |
| N-queens | 2 for n = 4, 92 for n = 8 | far below n^n with column and diagonal sets |

# Common mistakes

- **Appending the working list** instead of a copy.
- **Forgetting to undo** a change (a visited mark, a count, a used flag), which poisons every later branch.
- **Duplicate results** from not using a start index, or not skipping repeated values after sorting.
- **Pruning too late:** checking the rule only at the leaves.
- **Exploring visited cells** in grid searches; mark on entry, restore on exit.
- **Recomputing the same state** many times: if states repeat, add memoisation (and the problem may really be DP).

# How to talk about it

Describe the decision tree ("at each level I choose the next digit"), say what is recorded and when, name the pruning rule, and give the size of the search space. Mention how you avoid duplicates and that you copy the path when recording.

# Check yourself

- Why pass `i` rather than `i + 1` in combination sum? *It lets the same candidate be used again without going back to earlier ones.*
- How many distinct permutations does [1, 1, 2] have? *3.*
- What does pruning change: the worst case or the typical case? *Usually only the typical case; the worst case stays exponential.*