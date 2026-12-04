=== pat-arrays ===
# The idea

Many array questions have an obvious answer with two nested loops: for each item, scan the others. With n = 100,000 that is about 5 billion pairs, far too slow. Hashing removes the inner loop. A **set** or **dict** remembers what you have already seen, so the question "is the partner I need somewhere earlier?" becomes one lookup that costs O(1) on average. The price is O(n) extra memory.

**Prefix sums** are the second tool. A running total turns any slice sum into a subtraction, and combined with a dict of how often each total has appeared, it counts subarrays with a given sum in one pass, even when the numbers are negative.

Reach for hashing when the question says "have I seen this?", "find a pair", "count matches", "group by", "first unique" or "duplicates". Reach for prefix sums when it says "sum of a range" or "number of subarrays with sum k".

# Template: one pass with a map

```python
seen = {}
for i, x in enumerate(nums):
    if target - x in seen:        # check first
        return [seen[target - x], i]
    seen[x] = i                    # then store
```

Check before storing, so an item never pairs with itself.

# Template: prefix sums and counts

```python
seen = {0: 1}          # the empty prefix
running = total = 0
for x in nums:
    running += x
    total += seen.get(running - k, 0)
    seen[running] = seen.get(running, 0) + 1
```

A subarray ending at the current item has sum k exactly when an earlier prefix equals `running - k`. The seed `{0: 1}` stands for "nothing taken yet" and lets subarrays that start at index 0 match.

# Worked example 1: two-sum in one pass

`nums = [3, 8, 2, 5]`, target 10.

| i | x | need = 10 − x | in seen? | seen after |
| --- | --- | --- | --- | --- |
| 0 | 3 | 7 | no | {3: 0} |
| 1 | 8 | 2 | no | {3: 0, 8: 1} |
| 2 | 2 | 8 | yes, index 1 | return [1, 2] |

The pair is found as soon as its second member arrives. Three lookups instead of up to six pair checks; on large inputs the gap is n versus n²/2.

# Worked example 2: counting subarrays with sum 3

`nums = [1, 2, -2, 3]`, k = 3, starting from `seen = {0: 1}`.

| x | running | running − k | added | total | seen after |
| --- | --- | --- | --- | --- | --- |
| 1 | 1 | −2 | 0 | 0 | {0: 1, 1: 1} |
| 2 | 3 | 0 | 1 | 1 | {0: 1, 1: 1, 3: 1} |
| −2 | 1 | −2 | 0 | 1 | {0: 1, 1: 2, 3: 1} |
| 3 | 4 | 1 | 2 | 3 | {0: 1, 1: 2, 3: 1, 4: 1} |

Answer **3**: [1, 2], [2, −2, 3] and [3]. At the last step two earlier prefixes equal 1, so two subarrays end there. A sliding window could not do this: the −2 makes the sum go down as the window grows, so there is no rule for when to shrink.

# Worked example 3: top k by frequency buckets

`nums = [3, 1, 3, 2, 3, 1, 4]`, k = 2. Count: {3: 3, 1: 2, 2: 1, 4: 1}. Put each item in the bucket for its count: bucket 3 holds 3, bucket 2 holds 1, bucket 1 holds 2 and 4. Walk from the top: **[3, 1]**. No count can exceed n, so there are n + 1 buckets and the whole method is O(n), against O(n log n) for sorting the counts.

# Complexity

| Technique | Time | Extra space |
| --- | --- | --- |
| Set or dict, one pass | O(n) average | O(n) |
| Prefix sums, then range queries | O(n) build, O(1) per query | O(n) |
| Group by sorted letters | O(n · L log L) for words of length L | O(n · L) |
| Group by 26-count tuple | O(n · L) | O(n · L) |
| Top k with buckets | O(n) | O(n) |

Dict and set lookups are O(1) on average and O(n) in the worst case when many keys collide, so say "on average" in an interview.

# Related in-place tricks

When extra memory is forbidden, the usual trade is to sort first (O(n log n)) and use two pointers. Other O(1)-space moves: rotate by k with three reversals, move zeros with a write pointer, find a missing value in 1..n by comparing n(n + 1)/2 with the actual sum, and compute "product of all others" with a left pass and a running right product instead of division.

# Classic problem types

- Two-sum and pair counting; pairs with a given difference (use a set, or a Counter when k = 0).
- Duplicates, nearby duplicates (map value to its latest index), first unique character.
- Subarray sum equals k; sums divisible by k (map the remainder); longest balanced 0/1 subarray (map 0 to −1 and store the **first** index of each balance).
- Group anagrams (key: sorted letters or a count tuple).
- Longest consecutive run: put everything in a set and start counting only at numbers whose predecessor is missing, so each run is walked once.

# Common mistakes

- **Storing before checking** in two-sum, so a single 3 pairs with itself for target 6.
- **Forgetting the `{0: 1}` seed**, which silently drops every subarray that starts at index 0.
- **Lists as keys:** they are unhashable; use a tuple.
- **Last index instead of first** when you want the longest span.
- **Sliding window on sums with negatives:** the sum is not monotonic, so use prefix sums.
- **Counting pairs with a set when duplicates matter:** use a Counter.
- Claiming O(1) lookups without "on average".

# How to talk about it

State the brute force and its cost, name the structure that removes the inner loop, code it while explaining what the map holds, test an empty list, a duplicate and a negative number, then give time and space. If the interviewer forbids extra space, offer sort plus two pointers and say what you lose (time, and the original positions).

# Check yourself

- Why is the prefix-sum map seeded with `{0: 1}`? *It is the empty prefix, the left edge of every subarray that starts at index 0.*
- nums = [1, 1, 1], k = 2: how many subarrays sum to 2? *Two: indexes 0–1 and 1–2.*
- Why does grouping by a 26-count tuple beat sorted letters for long words? *Counting a word is O(L), sorting it is O(L log L).*

=== pat-pointers ===
# The idea

Two pointers and sliding windows both replace a nested loop with pointers that **only move forward**. Because no pointer ever moves back, the total number of moves is at most about 2n, so the work is O(n) even when the code has a `while` inside a `for`.

- **Two pointers from both ends** work on **sorted** data. Looking at the smallest and largest remaining values, one comparison tells you which of them cannot be part of any answer, and you drop it. Pair sums, three-sum, palindromes, container with most water.
- **Slow and fast pointers** move in the same direction at different speeds or with a fixed gap: removing duplicates in place, detecting a cycle, finding the middle or the k-th node from the end.
- **Sliding window:** a left and right edge around a **contiguous** range. The right edge grows one item at a time; the left edge shrinks while the window breaks a rule. Longest or shortest substring or subarray with a condition.

The window only works when the rule is **monotonic**: if a window is valid, every smaller window inside it is valid too (or, for "at least" rules, every larger one). "At most k distinct" and "sum at least s with positive numbers" qualify; "exactly k distinct" and "sum equals k with negatives" do not.

# Template: variable window

```python
left = 0
best = 0
counts = {}
for right, ch in enumerate(s):
    counts[ch] = counts.get(ch, 0) + 1          # add
    while len(counts) > k:                       # repair
        counts[s[left]] -= 1
        if counts[s[left]] == 0:
            del counts[s[left]]
        left += 1
    best = max(best, right - left + 1)           # measure
```

Add, repair with `while`, then measure: the window is valid at the moment you record it.

# Template: pointers from both ends

```python
lo, hi = 0, len(a) - 1
while lo < hi:
    s = a[lo] + a[hi]
    if s == target: return [lo, hi]
    if s < target: lo += 1
    else: hi -= 1
```

# Worked example 1: shortest subarray with sum at least 7

`nums = [2, 3, 1, 2, 4, 3]`.

| right (x) | sum after adding | recorded while shrinking | left after |
| --- | --- | --- | --- |
| 0 (2) | 2 | none | 0 |
| 1 (3) | 5 | none | 0 |
| 2 (1) | 6 | none | 0 |
| 3 (2) | 8 | length 4 | 1 |
| 4 (4) | 10 | lengths 4, 3 | 3 |
| 5 (3) | 9 | lengths 3, 2 | 5 |

Answer **2** ([4, 3]). Here the rule is "sum at least 7", so the window records while it is valid and shrinks to look for something shorter. It works only because all values are positive: removing an item always lowers the sum.

# Worked example 2: at most 2 distinct letters in "eceba"

| right | char | counts after repair | left | window | best |
| --- | --- | --- | --- | --- | --- |
| 0 | e | {e: 1} | 0 | e | 1 |
| 1 | c | {e: 1, c: 1} | 0 | ec | 2 |
| 2 | e | {e: 2, c: 1} | 0 | ece | 3 |
| 3 | b | {e: 1, b: 1} | 2 | eb | 3 |
| 4 | a | {b: 1, a: 1} | 3 | ba | 3 |

At right = 3 one removal (the first e) was not enough: c was still inside, so a second removal was needed. That is why the repair step must be a `while`.

# Worked example 3: pair sum on sorted data

`[1, 3, 4, 6, 9]`, target 13: 1 + 9 = 10 (lo up), 3 + 9 = 12 (lo up), 4 + 9 = **13**. Three steps instead of 10 pairs. Each "too small" step proves that the left value cannot reach the target even with the largest partner.

# Complexity

| Pattern | Time | Extra space |
| --- | --- | --- |
| Both ends on sorted data | O(n), plus O(n log n) if you must sort | O(1) |
| Three-sum | O(n²) | O(1) beyond the output |
| Variable window | O(n) | O(k) or O(alphabet) for the counts |
| Fixed window of size k | O(n) | O(1) |
| Fast and slow pointers | O(n) | O(1) |

# Useful variations

- **Fixed window:** new sum = old sum + entering item − leaving item.
- **Exactly k distinct:** atMost(k) − atMost(k − 1), each a plain window.
- **Longest substring without repeats:** store the last index of each character and jump with `left = max(left, last[ch] + 1)`.
- **Container with most water:** always move the shorter line; keeping it can never beat the current area.
- **Negatives with "sum at least k":** prefix sums plus a monotonic deque, not a window.

# Common mistakes

- **`if` instead of `while`** when shrinking: one removal may leave the window invalid.
- **`lo <= hi`** in pair sums lets an item pair with itself: on [1, 2, 5] with target 4 it returns 2 + 2.
- **Not deleting keys at zero,** so `len(counts)` overcounts distinct letters.
- **Not skipping duplicates** in three-sum, which reports the same triple several times.
- **Using a window when values can be negative:** the sum is no longer monotonic.
- **Letting left move backwards** (missing `max`) in the last-seen-index version.
- Sorting when the question needs the original positions.

# How to talk about it

Say the brute force (every pair or every substring), then the observation that lets a pointer skip work: sorted order, or a rule that stays true as the window shrinks. Code the template, dry-run a case that forces a shrink, and finish with "each edge moves at most n times, so O(n)".

# Check yourself

- Why is a window with a `while` inside a `for` still O(n)? *The left edge only moves forward, so it moves at most n times in total.*
- What does sorted [1, 3, 4, 6, 9] with target 7 return first? *1 and 6, because 1 + 9 is too big and hi moves first.*
- How do you count subarrays with exactly k distinct values? *atMost(k) minus atMost(k − 1).*

=== pat-stacks ===
# The idea

A **stack** hands back the most recent item first (last in, first out). It fits anything that nests or must be undone in reverse: brackets, undo, expression evaluation, decoding "3[a2[c]]", backspaces. A **queue** hands back the oldest item first (first in, first out): breadth-first search, scheduling, "requests in the last 3,000 ms".

The **monotonic stack** is the interview favourite. Keep a stack of items that are still waiting for an answer, in sorted order. When a new item arrives, it resolves every waiting item it beats: pop them and record the answer. Then push the new item. It answers "next greater", "next smaller", "previous greater" (stock span) and histogram questions in O(n). It looks like a nested loop, but each item is pushed once and popped at most once, so the total work is at most 2n steps.

A **monotonic deque** adds expiry from the front, which gives the maximum or minimum of every sliding window in O(n).

# Template: next greater element

```python
out = [-1] * len(a)
stack = []                       # indexes waiting for a bigger value
for i, x in enumerate(a):
    while stack and a[stack[-1]] < x:
        out[stack.pop()] = x
    stack.append(i)
```

Store **indexes**, not values: you often need distances (days until warmer) and positions.

# Template: window maximum

```python
from collections import deque
dq, out = deque(), []
for i, x in enumerate(a):
    while dq and a[dq[-1]] <= x:  # smaller values can never be the max again
        dq.pop()
    dq.append(i)
    if dq[0] <= i - k:            # front has left the window
        dq.popleft()
    if i >= k - 1:
        out.append(a[dq[0]])
```

# Worked example 1: days until a warmer temperature

Temperatures `[73, 74, 75, 71, 69, 72, 76, 73]`, answer `out[j] = i - j`.

| i | temp | pops (answer) | stack after (indexes) |
| --- | --- | --- | --- |
| 0 | 73 | none | [0] |
| 1 | 74 | 0 (1) | [1] |
| 2 | 75 | 1 (1) | [2] |
| 3 | 71 | none | [2, 3] |
| 4 | 69 | none | [2, 3, 4] |
| 5 | 72 | 4 (1), 3 (2) | [2, 5] |
| 6 | 76 | 5 (1), 2 (4) | [6] |
| 7 | 73 | none | [6, 7] |

Result **[1, 1, 4, 2, 1, 1, 0, 0]**. Days 6 and 7 stay on the stack and keep 0. Eight pushes and six pops.

# Worked example 2: window maximum with k = 3

`[1, 3, −1, −3, 5, 3]`: the deque (as values) goes [1], [3], [3, −1], [3, −1, −3], [5], [5, 3], and the outputs are **[3, 3, 5, 5]**. When 5 arrives it removes everything smaller from the back, because none of them can be a maximum while 5 is in the window.

# Worked example 3: decoding "3[a2[c]]"

On "[" push (text so far, count) and start a fresh string; on "]" pop and rebuild. Inside, "c" becomes "cc", then "a" + "cc" = "acc", and the outer bracket gives **"accaccacc"**. Build multi-digit counts with `count = count * 10 + digit`.

# Complexity

| Problem | Time | Space |
| --- | --- | --- |
| Balanced brackets | O(n) | O(n) |
| Next greater, stock span, daily temperatures | O(n) | O(n) |
| Window maximum (deque) | O(n) | O(k) |
| Largest rectangle in a histogram | O(n) | O(n) |
| Queue from two stacks | O(1) amortised per operation | O(n) |
| Min stack | O(1) per operation | O(n) |

# Classic problem types

- Balanced brackets, backspace compare, simplify a file path, evaluate reverse Polish notation.
- Decode string, asteroid collisions.
- Next greater or smaller element, daily temperatures, stock span.
- Largest rectangle in a histogram (append a 0 bar so everything is flushed), trapping rain water.
- Sliding-window maximum, requests in the last t milliseconds, moving average.
- Design questions: min stack, queue from two stacks.

# Common mistakes

- **`<=` versus `<`** in the pop condition: for "strictly warmer", equal values must stay on the stack.
- **Pushing values when you need indexes** for distances or expiry.
- **Popping an empty stack:** always test `stack and ...` first.
- **Forgetting the leftovers:** items still on the stack at the end have no answer; set the default (−1 or 0) or flush with a sentinel.
- **`list.pop(0)`** as a queue: O(n) per pop; use `deque.popleft`.
- **Reading only the last digit** of a repeat count, so "10[x]" repeats 0 times.
- **Operand order** in reverse Polish notation: the first pop is the right operand.

# How to talk about it

State the brute force (look ahead from every item, O(n²)). Then state the invariant: what is on the stack and in which order ("indexes of days still waiting for a warmer day, temperatures decreasing"). Code the loop, test equal values and an empty input, and justify O(n) by counting pushes and pops.

# Check yourself

- Why is a monotonic stack O(n) despite the inner `while`? *Each index is pushed once and popped at most once.*
- In window maximum, why remove smaller values from the back? *They are older and smaller, so they can never be the maximum while the new value is in the window.*
- What is the next greater element array for [2, 1, 5, 3]? *[5, 5, −1, −1].*

=== pat-search ===
# The idea

Binary search works whenever **one comparison can throw away half of the candidates**. Then n candidates need only about log₂ n steps: 1,000 items take 10, a million take 20, a billion take 30.

The textbook case is a sorted array, but the real requirement is weaker: a yes/no test that changes **only once** as the value grows, like false, false, false, true, true. Binary search finds the boundary between them. That opens three families of problems:

- **Search in a sorted array:** find a value, its first or last copy, or its insert position.
- **Search in a "nearly sorted" array:** rotated lists, peaks, unimodal curves. Each probe still tells you which half to keep.
- **Search on the answer:** the question asks for the smallest speed, capacity or limit that works. If `feasible(x)` is monotonic (any larger x also works), binary search x itself. Cost: one check × log(range).

# Template: lower bound (first index with a[i] >= target)

```python
lo, hi = 0, len(a)                # half-open: the answer may be len(a)
while lo < hi:
    mid = (lo + hi) // 2
    if a[mid] < target:
        lo = mid + 1              # mid is too small, discard it
    else:
        hi = mid                  # mid might be the answer, keep it
return lo
```

# Template: smallest x that is feasible

```python
lo, hi = smallest_possible, largest_possible
while lo < hi:
    mid = (lo + hi) // 2
    if feasible(mid): hi = mid
    else: lo = mid + 1
return lo
```

Pick bounds that surely contain the answer: for splitting or shipping, `max(items)` to `sum(items)`; for eating speed, `1` to `max(piles)`.

# Worked example 1: lower bound of 4

`a = [1, 2, 4, 4, 4, 7]`, `lo = 0`, `hi = 6`.

| lo | hi | mid | a[mid] | move |
| --- | --- | --- | --- | --- |
| 0 | 6 | 3 | 4 | not < 4: hi = 3 |
| 0 | 3 | 1 | 2 | < 4: lo = 2 |
| 2 | 3 | 2 | 4 | not < 4: hi = 2 |

Answer **2**, the first 4. Finding a 4 at index 3 did not end the search; `hi = mid` kept it as a candidate while looking further left. The last 4 is the lower bound of 5 minus one: 5 − 1 = 4.

# Worked example 2: ship packages within 3 days

Weights `[3, 2, 2, 4, 1, 4]`. `days(c)` fills a day until the next package would overflow c. Range 4 to 16.

| lo | hi | mid | days(mid) | move |
| --- | --- | --- | --- | --- |
| 4 | 16 | 10 | 2 | fits: hi = 10 |
| 4 | 10 | 7 | 3 | fits: hi = 7 |
| 4 | 7 | 5 | 4 | fails: lo = 6 |
| 6 | 7 | 6 | 3 | fits: hi = 6 |

Answer **6**: [3, 2], [2, 4], [1, 4]. Four checks of O(n) each, instead of trying every capacity from 4 to 16.

# Worked example 3: rotated sorted list

Find 0 in `[4, 5, 6, 7, 0, 1, 2]`. mid = 3 (7): the left half [4..7] is sorted (4 ≤ 7) and 0 is not in it, so lo = 4. mid = 5 (1): the left half [0..1] is sorted and contains 0, so hi = 4. mid = 4: **found**. In a rotated list, one half is always sorted, and a range check on that half decides where to go.

# Complexity

| Problem | Time | Space |
| --- | --- | --- |
| Search, lower or upper bound | O(log n) | O(1) |
| First and last position | O(log n) (two searches) | O(1) |
| Search on the answer, O(n) check | O(n log range) | O(1) |
| Rotated list, distinct values | O(log n) | O(1) |
| Rotated list with duplicates | O(n) worst case | O(1) |
| Matrix flattened as one list | O(log(m · n)) | O(1) |
| Real-valued search to tolerance ε | O(log(W / ε)) checks | O(1) |

# Classic problem types

- Search insert position, first and last position, count of a value.
- Integer square root, cube root to a tolerance.
- Rotated search and rotated minimum, peak element.
- Koko eating bananas, ship within D days, split array largest sum, smallest divisor under a threshold.
- K-th smallest pair distance (sort, then search the distance with a two-pointer count).
- Median of two sorted arrays (search the split in the shorter array).

# Common mistakes

- **`lo = mid` with mid rounded down:** when hi = lo + 1, nothing changes and the loop never ends. Use `lo = mid + 1`, or round mid up when searching for the last true value.
- **Mixing inclusive and half-open bounds** in one loop.
- **Bounds that miss the answer or break the check,** such as starting a capacity search below the largest item (a package that fits in no day), or ending an insert search at `len(a) - 1`.
- **A feasibility test that is not monotonic:** discarding half can then lose the answer.
- **Find-then-walk** for the first copy: O(n) when most items are equal.
- **Comparing floats for equality:** stop on width or a fixed number of steps.

# How to talk about it

Say why the condition is monotonic ("a bigger capacity never needs more days"), state the bounds and why they contain the answer, write the loop with its invariant ("the answer is in [lo, hi]"), test sizes 0, 1 and 2, and give the cost as checks × log(range).

# Check yourself

- Why `hi = mid` but `lo = mid + 1` in the lower-bound loop? *mid may be the answer when a[mid] ≥ target, but is ruled out when a[mid] < target.*
- How many checks for a range of 10⁹ values? *About 30.*
- What capacity ships [3, 2, 2, 4, 1, 4] in 3 days? *6.*

=== pat-intervals ===
# The idea

Interval problems look hard because every range seems to interact with every other. **Sorting** fixes that: once intervals are ordered by start (or by end), only neighbours can interact, and one pass finishes the job. Sorting costs O(n log n) and usually dominates.

Many interval problems are also **greedy**: at each step make the locally best choice and never undo it. Greedy is fast and short to code, but it is only correct when you can justify it, usually with an **exchange argument**: take any optimal answer, swap its first choice for the greedy choice, and show it stays valid and no worse. If you cannot, look for a counterexample, and fall back to dynamic programming if you find one (coins [1, 3, 4] for amount 6: greedy takes 4 + 1 + 1, the best is 3 + 3).

Which sort order?

- **By start** to merge, insert, or check that meetings do not clash.
- **By end** to keep the most non-overlapping intervals, remove the fewest, or burst balloons with the fewest arrows: the earliest end leaves the most room for the rest.
- **Starts and ends separately**, or a heap of end times, or +1/−1 events, to count how many run at once (meeting rooms, peak load).

Always ask whether **touching** counts. Meetings [1, 5] and [5, 8] usually do not clash; closed ranges [1, 5] and [5, 8] share the point 5 when merging.

# Template: merge

```python
out = []
for start, end in sorted(intervals):
    if out and start <= out[-1][1]:
        out[-1][1] = max(out[-1][1], end)   # max: the new one may be inside
    else:
        out.append([start, end])
```

# Template: keep the most non-overlapping

```python
kept, last_end = 0, float("-inf")
for start, end in sorted(intervals, key=lambda iv: iv[1]):
    if start >= last_end:
        kept += 1
        last_end = end
removed = len(intervals) - kept
```

# Worked example 1: merging

`[[5, 7], [1, 4], [2, 3], [6, 9], [11, 12]]` sorted: [1, 4], [2, 3], [5, 7], [6, 9], [11, 12].

| Interval | Overlaps last? | out after |
| --- | --- | --- |
| [1, 4] | (empty) | [[1, 4]] |
| [2, 3] | yes | [[1, 4]] |
| [5, 7] | no | [[1, 4], [5, 7]] |
| [6, 9] | yes | [[1, 4], [5, 9]] |
| [11, 12] | no | [[1, 4], [5, 9], [11, 12]] |

Without `max`, [2, 3] would shrink the first range to [1, 3].

# Worked example 2: minimum meeting rooms

Meetings `[[1, 5], [2, 6], [4, 8], [6, 9], [8, 10]]`. Sorted starts [1, 2, 4, 6, 8], sorted ends [5, 6, 8, 9, 10], j points at the earliest end not yet used.

| Start | ends[j] | Action | Rooms |
| --- | --- | --- | --- |
| 1 | 5 | new room | 1 |
| 2 | 5 | new room | 2 |
| 4 | 5 | new room | 3 |
| 6 | 5 | reuse, j = 1 | 3 |
| 8 | 6 | reuse, j = 2 | 3 |

Answer **3**: between 4 and 5 three meetings run together.

# Worked example 3: keep the most

Intervals [1, 4], [3, 5], [0, 6], [5, 7], [8, 9], [5, 9] sorted by end: take [1, 4] (end 4), skip [3, 5] and [0, 6], take [5, 7] (end 7), skip [5, 9], take [8, 9]. Kept **3**, so removing **3** is the minimum. Sorting by start would take [0, 6] first and keep only 2.

# Complexity

| Problem | Time | Space |
| --- | --- | --- |
| Merge, can-attend, keep-most, arrows | O(n log n) | O(n) for the output or sort |
| Insert into an already sorted list | O(n) | O(n) |
| Meeting rooms (two arrays, heap or events) | O(n log n) | O(n) |
| Intersect two sorted lists | O(m + n) | O(m + n) for the output |
| Jump game, gas station, partition labels | O(n) | O(1) or O(alphabet) |

# Classic problem types

- Merge intervals, insert interval, interval list intersections.
- Can attend all meetings, minimum meeting rooms, peak concurrency with a sweep line.
- Non-overlapping intervals, minimum arrows, maximum number of events.
- Assign cookies (sort both, give each child the smallest cookie that fits).
- Greedy on arrays: jump game, gas station, partition labels, water the garden with the fewest taps.

# Common mistakes

- **Wrong boundary:** `<` versus `<=` decides whether touching intervals clash.
- **Forgetting `max`** when merging, so a contained interval shrinks the range.
- **Sorting by start** when the greedy needs the earliest end.
- **Wrong tie rule in a sweep:** at equal times, process ends before starts if touching may share.
- **Mutating the caller’s list** by sorting it in place; use `sorted`.
- **Trusting a greedy without a proof** or a counterexample search.

# How to talk about it

Clarify the boundary rule, state the brute force (all pairs, O(n²)), say which order you sort by and why, code the single pass, and give the complexity. For a greedy, give the exchange argument in one sentence and, if you can, the counterexample that breaks the wrong order.

# Check yourself

- Why does keeping the earliest-ending interval never hurt? *It leaves at least as much room as the first choice of any optimal answer, so it can replace it.*
- How many rooms do [[1, 3], [3, 5], [5, 7]] need if touching meetings may share? *One.*
- What is the overlap of [2, 6] and [4, 9]? *[4, 6].*