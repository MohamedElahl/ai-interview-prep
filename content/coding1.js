const R = String.raw;

export default [
  {
    id: 'pat-arrays', title: 'Pattern: arrays and hashing', group: 'coding',
    uses: [
      'Fraud and deduplication systems keep a hash set of seen transaction ids so each new event is checked in constant time',
      'Analytics engines compute running totals (prefix sums) so that any date-range total is one subtraction instead of a re-scan'
    ],
    tasks: [
      {
        id: 'cb-first-unique', title: 'First unique character', level: 'easy',
        prompt: `Write \`first_unique(s)\` that returns the index of the first character of \`s\` that appears exactly once in the whole string, or \`-1\` if there is none.

- Input: a string of lowercase letters, length 0 to 100,000.
- Output: an integer index.
- Aim for O(n) time.

Example: \`first_unique("loveleetcode")\` is \`2\` (the letter \`v\`).`,
        starter: R`def first_unique(s):
    # your code here
    pass

print(first_unique("loveleetcode"))  # 2
`,
        solution: R`from collections import Counter

def first_unique(s):
    counts = Counter(s)
    for i, ch in enumerate(s):
        if counts[ch] == 1:
            return i
    return -1
`,
        tests: [
          { name: 'Example', code: R`assert first_unique("loveleetcode") == 2, 'In "loveleetcode" the first letter that occurs once is "v" at index 2'` },
          { name: 'First letter is unique', code: R`assert first_unique("abcab") == 2, 'In "abcab" only "c" occurs once, at index 2'` },
          { name: 'Nothing unique', code: R`assert first_unique("aabb") == -1, 'Every letter repeats, so return -1'` },
          { name: 'Empty string', code: R`assert first_unique("") == -1, 'An empty string has no unique character'` },
          { name: 'Single character', code: R`assert first_unique("z") == 0, 'A single character is unique at index 0'` }
        ]
      },
      {
        id: 'cb-count-pairs', title: 'Count pairs with a target sum', level: 'easy',
        prompt: `Write \`count_pairs(nums, target)\` that returns how many index pairs \`i < j\` satisfy \`nums[i] + nums[j] == target\`.

- Input: a list of integers (may include negatives and repeats), length 0 to 100,000, and an integer target.
- Output: the number of pairs.
- Aim for O(n) time.

Example: \`count_pairs([1, 1, 1], 2)\` is \`3\`, because every pair of positions works.`,
        starter: R`def count_pairs(nums, target):
    # your code here
    pass

print(count_pairs([1, 1, 1], 2))  # 3
`,
        solution: R`def count_pairs(nums, target):
    seen = {}
    total = 0
    for x in nums:
        total += seen.get(target - x, 0)
        seen[x] = seen.get(x, 0) + 1
    return total
`,
        tests: [
          { name: 'Example', code: R`assert count_pairs([1, 1, 1], 2) == 3, 'Three equal values give 3 pairs'` },
          { name: 'Mixed values', code: R`assert count_pairs([1, 5, 3, 3, 3], 6) == 4, '(1,5) once and (3,3) three times make 4'` },
          { name: 'Negatives and zeros', code: R`assert count_pairs([-1, 1, 0, 0], 0) == 2, '(-1,1) and (0,0) make 2'` },
          { name: 'Empty and single', code: R`assert count_pairs([], 5) == 0 and count_pairs([4], 8) == 0, 'Fewer than two numbers means no pairs'` },
          { name: 'All equal, even count', code: R`assert count_pairs([2, 2, 2, 2], 4) == 6, 'Four equal values give 4 choose 2 = 6 pairs'` }
        ]
      },
      {
        id: 'cb-subarray-sum-k', title: 'Subarrays with sum k', level: 'medium',
        prompt: `Write \`count_subarrays(nums, k)\` that returns the number of contiguous, non-empty subarrays whose sum equals \`k\`.

- Input: a list of integers that may be negative, length 0 to 100,000, and an integer \`k\`.
- Output: the count.
- A sliding window does not work here because of the negatives. Aim for O(n) time.

Example: \`count_subarrays([1, 2, 3], 3)\` is \`2\` (the subarrays \`[1, 2]\` and \`[3]\`).`,
        starter: R`def count_subarrays(nums, k):
    # your code here
    pass

print(count_subarrays([1, 2, 3], 3))  # 2
`,
        solution: R`def count_subarrays(nums, k):
    seen = {0: 1}
    total = 0
    running = 0
    for x in nums:
        running += x
        total += seen.get(running - k, 0)
        seen[running] = seen.get(running, 0) + 1
    return total
`,
        tests: [
          { name: 'Example', code: R`assert count_subarrays([1, 2, 3], 3) == 2, '[1,2] and [3] both sum to 3'` },
          { name: 'Overlapping answers', code: R`assert count_subarrays([1, 1, 1], 2) == 2, '[1,1] appears at two positions'` },
          { name: 'Negatives and zero', code: R`assert count_subarrays([1, -1, 0], 0) == 3, '[1,-1], [0] and [1,-1,0] all sum to 0'` },
          { name: 'Longer mix', code: R`assert count_subarrays([3, 4, 7, 2, -3, 1, 4, 2], 7) == 4, 'Expected 4: [3,4], [7], [7,2,-3,1] and [1,4,2]'` },
          { name: 'Empty list', code: R`assert count_subarrays([], 0) == 0, 'No elements means no non-empty subarray'` }
        ]
      },
      {
        id: 'cb-group-anagrams', title: 'Group the anagrams', level: 'medium',
        prompt: `Write \`group_anagrams(words)\` that groups words that are anagrams of each other (same letters, any order).

- Input: a list of lowercase words (an empty string is allowed), length 0 to 10,000.
- Output: a list of groups, each a list of words. Order the groups by the first appearance of any of their words, and keep the words inside a group in their original order.

Example: \`group_anagrams(["eat", "tea", "tan", "ate", "nat", "bat"])\` is \`[["eat", "tea", "ate"], ["tan", "nat"], ["bat"]]\`.`,
        starter: R`def group_anagrams(words):
    # your code here
    pass

print(group_anagrams(["eat", "tea", "tan", "ate", "nat", "bat"]))
`,
        solution: R`def group_anagrams(words):
    groups = {}
    for w in words:
        key = "".join(sorted(w))
        groups.setdefault(key, []).append(w)
    return list(groups.values())
`,
        tests: [
          { name: 'Example', code: R`assert group_anagrams(["eat", "tea", "tan", "ate", "nat", "bat"]) == [["eat", "tea", "ate"], ["tan", "nat"], ["bat"]], 'Groups must follow first appearance, words keep their order'` },
          { name: 'Different lengths', code: R`assert group_anagrams(["ab", "ba", "abc", "cab", "bca"]) == [["ab", "ba"], ["abc", "cab", "bca"]], 'Words of different lengths are never anagrams'` },
          { name: 'Empty string', code: R`assert group_anagrams([""]) == [[""]], 'An empty string forms its own group'` },
          { name: 'Empty list', code: R`assert group_anagrams([]) == [], 'No words means no groups'` },
          { name: 'Repeated word', code: R`assert group_anagrams(["a", "b", "a"]) == [["a", "a"], ["b"]], 'Identical words belong to the same group'` }
        ]
      },
      {
        id: 'cb-longest-consecutive', title: 'Longest consecutive run', level: 'hard',
        prompt: `Write \`longest_run(nums)\` that returns the length of the longest set of values that form consecutive integers (such as 4, 5, 6, 7), no matter where they sit in the list.

- Input: an unsorted list of integers with possible repeats, length 0 to 100,000.
- Output: the length of the longest run of consecutive values.
- Aim for O(n) time. A hidden test uses 100,000 numbers, so scanning upwards from every number will time out.

Example: \`longest_run([100, 4, 200, 1, 3, 2])\` is \`4\` (the values 1, 2, 3, 4).`,
        starter: R`def longest_run(nums):
    # your code here
    pass

print(longest_run([100, 4, 200, 1, 3, 2]))  # 4
`,
        solution: R`def longest_run(nums):
    values = set(nums)
    best = 0
    for x in values:
        if x - 1 not in values:
            end = x
            while end + 1 in values:
                end += 1
            best = max(best, end - x + 1)
    return best
`,
        tests: [
          { name: 'Example', code: R`assert longest_run([100, 4, 200, 1, 3, 2]) == 4, 'The values 1, 2, 3, 4 form a run of length 4'` },
          { name: 'Duplicates and negatives', code: R`assert longest_run([9, 1, 4, 7, 3, -1, 0, 5, 8, -1, 6]) == 7, 'The values 3 to 9 form a run of length 7'` },
          { name: 'Repeats do not extend a run', code: R`assert longest_run([1, 2, 0, 1]) == 3, 'The values 0, 1, 2 give 3; the repeated 1 must not count twice'` },
          { name: 'Empty and single', code: R`assert longest_run([]) == 0 and longest_run([5]) == 1, 'Empty gives 0, a single value gives 1'` },
          { name: 'Large input (100,000 numbers)', code: R`import random
data = list(range(100000))
random.Random(1).shuffle(data)
assert longest_run(data) == 100000, 'Expected 100000; start counting only from numbers whose predecessor is missing, or this is O(n^2)'` }
        ]
      },
      {
        id: 'cb-longest-balanced', title: 'Longest balanced bit run', level: 'hard',
        prompt: `Write \`longest_balanced(bits)\` that returns the length of the longest contiguous subarray containing the same number of \`0\`s and \`1\`s.

- Input: a list of \`0\` and \`1\` values, length 0 to 100,000.
- Output: the length (0 if no balanced subarray exists).
- Aim for O(n) time. A hidden test uses 100,000 values, so checking every start and end will time out.

Example: \`longest_balanced([0, 1, 0])\` is \`2\`.`,
        starter: R`def longest_balanced(bits):
    # your code here
    pass

print(longest_balanced([0, 1, 0]))  # 2
`,
        solution: R`def longest_balanced(bits):
    first = {0: -1}
    balance = 0
    best = 0
    for i, b in enumerate(bits):
        balance += 1 if b == 1 else -1
        if balance in first:
            best = max(best, i - first[balance])
        else:
            first[balance] = i
    return best
`,
        tests: [
          { name: 'Example', code: R`assert longest_balanced([0, 1, 0]) == 2, '[0,1] or [1,0] is balanced, length 2'` },
          { name: 'Whole array', code: R`assert longest_balanced([0, 0, 1, 0, 0, 0, 1, 1]) == 6, 'Indexes 2 to 7 hold three 0s and three 1s, length 6'` },
          { name: 'No balanced run', code: R`assert longest_balanced([1, 1, 1]) == 0 and longest_balanced([]) == 0, 'All equal bits or no bits give 0'` },
          { name: 'Pair only', code: R`assert longest_balanced([0, 1]) == 2 and longest_balanced([1, 0, 0, 0]) == 2, 'The longest balanced run can be just two long'` },
          { name: 'Large input (100,000 bits)', code: R`assert longest_balanced([0] * 50000 + [1] * 50000) == 100000, 'The whole array is balanced; use prefix balances and a first-seen map'` }
        ]
      }
    ],
    quiz: [
      { q: 'A problem asks "have I already seen this value?" for each of n items. Which structure answers it in O(1) on average?', options: ['A sorted list', 'A set or dict', 'A stack', 'A linked list'], answer: 1, why: 'Hash tables give average constant-time membership tests.', level: 'easy' },
      { q: 'What is the average cost of one dict lookup in Python?', options: ['O(n)', 'O(log n)', 'O(1)', 'O(n log n)'], answer: 2, why: 'A hash table jumps straight to the bucket for a key.', level: 'easy' },
      { q: 'With prefix sums, the sum of nums[i:j] equals…', options: ['prefix[j] - prefix[i]', 'prefix[j] + prefix[i]', 'prefix[i] - prefix[j]', 'prefix[j] * i'], answer: 0, why: 'prefix[j] holds the sum of the first j items, so subtracting the first i leaves the slice.', level: 'easy' },
      { q: 'Which clue most strongly suggests a hash map?', options: ['"The array is sorted; find a pair"', '"Find a pair matching an earlier item"', '"Return the k-th largest value"', '"Visit every cell of a grid once"'], answer: 1, why: 'Matching against earlier items is a lookup, which a dict does in O(1).', level: 'easy' },
      { q: 'Why does a sliding window fail for "count subarrays with sum k" when numbers can be negative?', options: ['A window cannot shrink past a negative number', 'Adding an element may lower the sum, so shrinking has no rule', 'Negative numbers make the window run in O(n²) time', 'The window would count each subarray twice'], answer: 1, why: 'The window needs a monotonic sum; negatives break it, so use prefix sums and a map instead.', level: 'medium' },
      { q: 'In the prefix-sum-and-map solution, why do we start with seen = {0: 1}?', options: ['To avoid a KeyError on the first value', 'So subarrays that start at index 0 are counted', 'To store the array length', 'It is only a style choice'], answer: 1, why: 'The empty prefix has sum 0, and a subarray from the start needs it as its left edge.', level: 'medium' },
      { q: 'To group anagrams, which key is correct?', options: ['len(word)', 'The first letter', 'tuple(sorted(word))', 'The set of letters'], answer: 2, why: 'Sorted letters keep repeats; a set would wrongly merge "aab" and "abb".', level: 'medium' },
      { q: 'In one-pass two-sum you must check the map before inserting the current item. Why?', options: ['Inserting first makes every lookup O(n)', 'Otherwise an item could pair with itself, such as a single 3 for 6', 'The map would keep the first index, not the last', 'A dict cannot be changed while you loop over it'], answer: 1, why: 'Checking first only matches earlier items, never the same position.', level: 'medium' },
      { q: 'You want to group items by their letter counts. Why can a list not be the dict key?', options: ['Lists are too long', 'Lists are mutable and unhashable; use a tuple', 'Lists cannot hold integers', 'Dict keys must be strings'], answer: 1, why: 'Only hashable (immutable) values can be keys.', level: 'hard' },
      { q: 'For "longest subarray with equal 0s and 1s", you map 0 to -1 and track prefix balances. For each balance, which index should the map keep?', options: ['The last index', 'The first index', 'The average index', 'Every index'], answer: 1, why: 'The earliest left edge gives the longest subarray when the same balance appears again.', level: 'hard' },
      { q: 'Longest consecutive run, O(n): why only start counting at numbers whose predecessor is missing?', options: ['It saves memory, since run members leave the set', 'Each run is then walked once in total, not once per member', 'It lets the set keep the numbers in sorted order', 'It is needed so negative numbers are counted'], answer: 1, why: 'Without the guard, a run of length m is re-walked from each element, giving O(n²) on long runs.', level: 'hard' },
      { q: 'A colleague says "dict lookups are O(1)". What is the most accurate statement?', options: ['Always O(1)', 'Average O(1), worst case O(n) if many keys collide', 'O(log n) because of the tree inside', 'O(1) only for integer keys'], answer: 1, why: 'Hash collisions can degrade a lookup, which is why interviewers say "amortised" or "average".', level: 'hard' },
      { q: 'What does a Python set store?', options: ['Unique hashable values with fast membership tests', 'Values in sorted order, duplicates kept', 'Key-value pairs only', 'Items in a fixed-size array'], answer: 0, why: 'A set keeps each hashable value once and answers "is x here?" in O(1) on average.', level: 'easy' },
      { q: 'Which call counts every item of a list in one pass?', options: ['sorted(nums)', 'set(nums)', 'collections.Counter(nums)', 'nums.index(x)'], answer: 2, why: 'Counter builds a dict from each item to how often it occurs.', level: 'easy' },
      { q: 'For nums = [2, 4, 6], what is the prefix-sum array that starts with 0?', options: ['[2, 4, 6]', '[0, 2, 6, 12]', '[0, 2, 4, 6]', '[2, 6, 12, 0]'], answer: 1, why: 'Each entry is the total of the items before it: 0, 2, 2 + 4, 2 + 4 + 6.', level: 'easy' },
      { q: 'Why is hashing said to "trade memory for speed"?', options: ['It sorts the data first, which costs extra memory', 'It caches every pair, using O(n²) memory for speed', 'It copies the input so the original is not changed', 'The map costs O(n) space, but each lookup is O(1) on average'], answer: 3, why: 'Remembering what you have seen is what removes the inner loop.', level: 'easy' },
      { q: 'Which of these can be a dict key in Python?', options: ['(1, 2)', '[1, 2]', '{1, 2}', '{1: 2}'], answer: 0, why: 'Tuples of hashable values are hashable; lists, sets and dicts are mutable and are not.', level: 'easy' },
      { q: 'Two strings are anagrams when…', options: ['They share a first and a last letter', 'They have the same length', 'They contain the same letters with the same counts', 'One is the other reversed'], answer: 2, why: 'Anagrams rearrange exactly the same multiset of letters.', level: 'easy' },
      { q: 'nums = [1, 2, 3, 4] and prefix = [0, 1, 3, 6, 10]. What is sum(nums[1:3])?', options: ['6', '5', '3', '9'], answer: 1, why: 'prefix[3] − prefix[1] = 6 − 1 = 5, which is 2 + 3.', level: 'medium' },
      { q: 'You need the first character that appears exactly once in a string of length n. What does a Counter-based solution cost?', options: ['O(n²): each character is checked against all', 'O(n log n): the counts must be sorted first', 'O(1): the alphabet has a fixed size', 'O(n): one pass to count and one to scan'], answer: 3, why: 'Both passes are linear and each count lookup is O(1) on average.', level: 'medium' },
      { q: 'Count pairs i < j with nums[i] + nums[j] == target when values may repeat. In one pass, what do you add to the answer at each x?', options: ['The number of earlier values equal to target − x', '1 if target − x has been seen', 'The index of target − x', 'x itself'], answer: 0, why: 'Each earlier copy of the partner forms a different pair with the current item.', level: 'medium' },
      { q: 'Rotate [1, 2, 3, 4, 5, 6] right by 2 with three reversals. What is the result?', options: ['[3, 4, 5, 6, 1, 2]', '[6, 5, 1, 2, 3, 4]', '[5, 6, 1, 2, 3, 4]', '[2, 1, 6, 5, 4, 3]'], answer: 2, why: 'Reverse all to [6, 5, 4, 3, 2, 1], reverse the first two to [5, 6, …], then reverse the rest to [1, 2, 3, 4].', level: 'medium' },
      { q: 'You must answer 10,000 range-sum queries on a fixed list of 100,000 numbers. Best plan?', options: ['Sum each slice directly, since each is O(1)', 'Build a prefix-sum array once, then answer each query in O(1)', 'Sort the list first, then binary search each range', 'Cache each query’s answer in a dict as it comes'], answer: 1, why: 'One O(n) build replaces up to a billion additions with 10,000 subtractions.', level: 'medium' },
      { q: 'Why does "top k frequent" with frequency buckets run in O(n)?', options: ['Counter sorts the items for free', 'k is always small', 'Buckets use binary search', 'No frequency exceeds n, so there are only n + 1 buckets to walk'], answer: 3, why: 'Counting is O(n) and the bucket walk is O(n), with no comparison sort.', level: 'medium' },
      { q: 'Product of array except self for [3, 0, 2, 0]. What is the output?', options: ['[0, 6, 0, 6]', '[0, 0, 0, 6]', '[0, 0, 0, 0]', '[12, 0, 18, 0]'], answer: 2, why: 'With two zeros, every position’s product still includes at least one zero.', level: 'hard' },
      { q: 'Count subarrays whose sum is divisible by k (k > 0). What do you store in the map?', options: ['running % k', 'running − k', 'running // k', 'x % k'], answer: 0, why: 'Two prefixes with the same remainder bound a slice whose sum is a multiple of k.', level: 'hard' },
      { q: 'You group n words of length L by a tuple of 26 letter counts instead of their sorted letters. What is the time cost?', options: ['O(n · L log L), since the counts are sorted', 'O(n · L), since each word is counted in O(L)', 'O(n²), since every pair of words is compared', 'O(n · 26²), since the tuples are compared'], answer: 1, why: 'Counting letters is linear in the word, while sorting them costs L log L.', level: 'hard' },
      { q: 'Is there i ≠ j with nums[i] == nums[j] and |i − j| ≤ k? Which O(n) method fits?', options: ['Sort the values and compare each pair of neighbours', 'A set of all values, checking membership for each one', 'A nested loop that looks back at most k steps', 'A dict from value to latest index, checking the gap on a repeat'], answer: 3, why: 'The latest index gives the smallest gap to the current position, and sorting would lose the positions.', level: 'hard' },
      { q: 'nums = [1, 1, 1], k = 2. How many subarrays sum to 2, and what is seen at the end?', options: ['3, with seen = {0: 1, 1: 1, 2: 1, 3: 1}', '2, with seen = {1: 1, 2: 1, 3: 1}', '2, with seen = {0: 1, 1: 1, 2: 1, 3: 1}', '1, with seen = {0: 1, 2: 1}'], answer: 2, why: 'The prefixes 0, 1, 2, 3 each occur once, and [1, 1] appears at indexes 0–1 and 1–2.', level: 'hard' },
      { q: 'Values 0..n with one missing, and the interviewer wants O(1) extra space. Why use the sum formula instead of a set?', options: ['A set cannot hold the value 0', 'The formula runs in O(log n) time', 'A set would need the values sorted first', 'A set needs O(n) space; the sum formula needs O(1)'], answer: 3, why: 'The gap between the expected and actual totals is the missing value.', level: 'hard' }
    ],
    interview: [
      { q: 'Explain how you turn an O(n²) pair-search problem into O(n) with a hash map. Use two-sum as the example.', level: 'easy', points: [['Brute force checks every pair, O(n²)', ['every pair', 'o(n^2)', 'o(n²)', 'quadratic', 'nested']], ['Store what you have seen in a dict or set', ['hash', 'dict', 'map', 'set', 'seen']], ['Look up the complement target minus x in O(1)', ['complement', 'target -', 'lookup', 'look up']], ['One pass, O(n) time, O(n) extra space', ['one pass', 'o(n)', 'linear', 'space']]], model: 'The brute force checks every pair of positions, which is O(n squared). Instead I walk the list once and keep a hash map of values I have already seen. For each number x, the partner I need is target minus x, and I can look that up in constant time. If it is in the map I have my answer, otherwise I store x and move on. That gives one pass, linear time, and linear extra space, so I am trading memory for speed. I check the map before inserting, so a number never pairs with itself.' },
      { q: 'Walk me through counting subarrays whose sum equals k when the array has negative numbers.', level: 'medium', points: [['Sliding window fails with negatives', ['negative', 'sliding window', 'shrink']], ['Use prefix sums: sum of a slice is a difference of two prefixes', ['prefix', 'running sum', 'difference']], ['Map each prefix value to how often it occurred', ['map', 'dict', 'count', 'frequency']], ['Seed with prefix 0 once, then add seen[prefix - k] at each step', ['seed', 'zero', 'empty prefix', 'prefix - k', 'running - k']]], model: 'A sliding window needs the sum to grow when I add an element, and negatives break that, so I use prefix sums. A subarray ends at the current index and has sum k exactly when an earlier prefix equals the current prefix minus k. So I keep a dict from prefix value to how many times it occurred, seeded with zero once for the empty prefix. At each element I update the running sum, add the dict count for running minus k to the answer, then record the running sum. It is one pass, O(n) time and O(n) space.' },
      { q: 'You solved the problem with a hash map. The interviewer asks about complexity and trade-offs. What do you say?', level: 'medium', points: [['Time is O(n) average, with O(1) lookups', ['o(n)', 'linear', 'average', 'constant']], ['Space is O(n) for the map', ['space', 'memory', 'o(n)']], ['Worst case lookups can degrade with collisions', ['collision', 'worst case', 'degrade']], ['Alternative: sort and use two pointers, O(n log n) time but O(1) extra space', ['sort', 'two pointers', 'log n', 'o(1)']]], model: 'Time is linear on average because each lookup and insert is constant time on average. Space is also linear since the map can hold every element. In the worst case many keys collide and a lookup can degrade, though in practice that is rare. If memory is tight, I can sort the data first and use two pointers instead. That costs n log n time but needs almost no extra space. I would pick the hash map when speed matters and memory is fine, and the sorted approach when memory is the constraint or the data is already sorted.' },
      { q: 'How would you find the longest run of consecutive integers in an unsorted array in linear time? What can go wrong?', level: 'hard', points: [['Put all values in a set', ['set', 'hash']], ['Start only where x - 1 is missing', ['predecessor', 'x - 1', 'x-1', 'start of a run', 'missing']], ['Walk upwards while the next value exists', ['walk', 'upward', 'while', 'next', 'extend']], ['Each element is visited a constant number of times, so O(n)', ['o(n)', 'linear', 'once', 'amortis', 'amortiz']], ['Without the guard it degrades to O(n^2); sorting is O(n log n)', ['o(n^2)', 'o(n²)', 'quadratic', 'sort']]], model: 'I put all numbers in a set, which also removes duplicates. Then for each value x I check whether x minus one is in the set. If it is, x is in the middle of a run and I skip it. If not, x starts a run, so I walk upwards while the next number exists and track the length. Every number is touched at most twice overall, so it is O(n). The common mistake is to skip the start check: then every member of a long run walks the rest of it and the total becomes quadratic. Sorting is a simpler alternative at O(n log n).' },
      { q: 'What is a prefix sum, and when would you use one?', level: 'easy', points: [['A running total where prefix[i] is the sum of the first i items', ['running total', 'cumulative', 'first i', 'prefix']], ['The sum of a slice is a difference of two prefixes', ['difference', 'subtract', 'prefix[j]', 'minus']], ['O(n) to build, then O(1) per range query', ['o(1)', 'o(n)', 'query', 'constant']], ['Combined with a map it counts subarrays with a given sum', ['map', 'dict', 'subarray', 'count']]], model: 'A prefix sum is a running total: prefix of i is the sum of the first i items, with prefix of zero equal to zero. The sum of any slice from i to j is then prefix of j minus prefix of i, so after one linear pass to build the array, every range query costs constant time. I use it when I have many range-sum queries on data that does not change. It also combines with a hash map: if I store how often each prefix value has occurred, I can count subarrays that sum to k in one pass, even with negative numbers.' },
      { q: 'When would you use a set rather than a dict in a hashing solution?', level: 'easy', points: [['A set answers membership only: have I seen x?', ['membership', 'seen', 'contains', 'in the set']], ['A dict maps a key to extra data such as an index or a count', ['index', 'count', 'value', 'map']], ['Both give O(1) average lookups and O(n) space', ['o(1)', 'average', 'o(n)', 'space']], ['Examples: duplicates need a set, two-sum with indexes needs a dict', ['duplicate', 'two-sum', 'two sum', 'example']]], model: 'I use a set when the only question is whether I have seen something, for example detecting a duplicate or checking whether x plus k exists. I use a dict when I need to remember something about each key: the index where I saw it, as in two-sum, or how many times it occurred, as in counting subarrays or anagram groups. Both are hash tables, so lookups and inserts are constant time on average and both take linear extra space. Choosing the smaller structure keeps the code honest about what it actually needs.' },
      { q: 'How would you group a list of words into anagram groups, and which key would you choose?', level: 'medium', points: [['Anagrams share a canonical key', ['key', 'canonical', 'signature', 'same letters']], ['Key option one: the sorted letters as a string or tuple', ['sorted', 'sort']], ['Key option two: a tuple of 26 letter counts', ['26', 'count', 'tuple']], ['Dict from key to a list of words, one pass', ['dict', 'map', 'list', 'setdefault', 'defaultdict', 'one pass']], ['Cost: n times L log L with sorting, n times L with counts', ['log l', 'n l', 'n times l', 'complexity', 'linear']]], model: 'Words are anagrams exactly when they have the same letters with the same counts, so I give each word a canonical key and group by it. The simplest key is the sorted letters joined into a string. I keep a dictionary from key to a list of words and append each word in one pass, then return the values. With n words of length L that costs n times L log L. If words are long, a tuple of 26 letter counts is a key built in linear time, giving n times L overall. The key must be a string or tuple, because lists cannot be dictionary keys.' },
      { q: 'Walk me through finding the k most frequent elements in linear time.', level: 'medium', points: [['Count with a Counter or dict in one pass', ['counter', 'count', 'dict', 'frequency']], ['Bucket items by frequency: index f holds items seen f times', ['bucket', 'index', 'frequency']], ['There are at most n + 1 buckets because no count exceeds n', ['n + 1', 'n+1', 'exceed', 'at most n']], ['Walk buckets from high to low until k items are collected', ['high', 'highest', 'descend', 'walk', 'until k']], ['Compare: sorting O(n log n), heap O(n log k)', ['heap', 'log k', 'sort', 'n log n']]], model: 'First I count every item with a Counter, which is one linear pass. Sorting the counts would cost n log n, so instead I make a list of buckets where position f holds the items that occur exactly f times. No item can occur more than n times, so I need only n plus one buckets. Then I walk the buckets from the highest frequency down and collect items until I have k of them. Everything is linear in time and space. A heap of size k is a good alternative at n log k, especially when the counts arrive as a stream.' },
      { q: 'Find the length of the longest subarray with equal numbers of 0s and 1s. Explain your approach and its pitfalls.', level: 'hard', points: [['Map 0 to minus 1 so equal counts mean a sum of 0', ['-1', 'minus one', 'minus 1', 'balance']], ['Track the running balance as a prefix sum', ['prefix', 'running', 'balance']], ['Store the first index of each balance; a repeat means a balanced slice between them', ['first index', 'earliest', 'first time', 'repeat']], ['Seed balance 0 at index minus 1', ['seed', 'index -1', 'minus one', '-1: ', 'empty']], ['O(n) time and space; storing the last index is the classic bug', ['o(n)', 'linear', 'last index', 'bug']]], model: 'I treat each 0 as minus one and each 1 as plus one, so a slice is balanced exactly when its sum is zero. I keep a running balance and a dictionary from balance to the first index where it appeared, seeded with balance zero at index minus one so slices from the start count. When a balance repeats, the slice between its first index and now sums to zero, and its length is the difference. Keeping only the first index gives the longest span; overwriting with the last index is the usual bug. It is one pass, linear time and linear space.' },
      { q: 'Compute, for each index, the product of all the other elements without using division. Then the interviewer asks for O(1) extra space. What do you say?', level: 'hard', points: [['Division fails with zeros', ['zero', 'division', 'divide']], ['Answer is left product times right product', ['left', 'right', 'prefix', 'suffix']], ['First pass fills left products into the output', ['first pass', 'left to right', 'output']], ['Second pass multiplies in a running right product', ['running', 'right to left', 'second pass']], ['O(n) time; O(1) extra space apart from the output', ['o(1)', 'o(n)', 'extra space', 'output']]], model: 'Dividing the total product by each element breaks as soon as there is a zero, so I avoid division. The answer at i is the product of everything to its left times the product of everything to its right. In a first pass from left to right I write the left products straight into the output array. In a second pass from right to left I keep one running variable for the right product, multiply it into each output slot, and then fold in the current number. That is linear time, and apart from the output, which the question requires anyway, only one extra variable.' }
    ]
  },
  {
    id: 'pat-pointers', title: 'Pattern: two pointers and sliding window', group: 'coding',
    uses: [
      'Network monitors and rate limiters slide a time window over request logs to count events in the last N seconds without re-scanning old data',
      'Stream processors compute rolling averages and moving maxima over sensor or price data with a window that adds the newest value and drops the oldest'
    ],
    tasks: [
      {
        id: 'cb-clean-palindrome', title: 'Palindrome ignoring noise', level: 'easy',
        prompt: `Write \`is_clean_palindrome(s)\` that returns \`True\` if \`s\` reads the same forwards and backwards after you ignore every character that is not a letter or digit and ignore case.

- Input: a string of length 0 to 100,000 with any characters.
- Output: a boolean.
- Use two pointers and O(1) extra space (do not build a reversed copy).

Example: \`is_clean_palindrome("A man, a plan, a canal: Panama")\` is \`True\`.`,
        starter: R`def is_clean_palindrome(s):
    # your code here
    pass

print(is_clean_palindrome("A man, a plan, a canal: Panama"))  # True
`,
        solution: R`def is_clean_palindrome(s):
    lo, hi = 0, len(s) - 1
    while lo < hi:
        while lo < hi and not s[lo].isalnum():
            lo += 1
        while lo < hi and not s[hi].isalnum():
            hi -= 1
        if s[lo].lower() != s[hi].lower():
            return False
        lo += 1
        hi -= 1
    return True
`,
        tests: [
          { name: 'Example', code: R`assert is_clean_palindrome("A man, a plan, a canal: Panama") is True, 'Ignoring spaces, punctuation and case this is a palindrome'` },
          { name: 'Not a palindrome', code: R`assert is_clean_palindrome("race a car") is False, '"raceacar" is not a palindrome'` },
          { name: 'Only noise', code: R`assert is_clean_palindrome(" .,! ") is True, 'With nothing left to compare the answer is True'` },
          { name: 'Empty and single', code: R`assert is_clean_palindrome("") is True and is_clean_palindrome("x") is True, 'Empty and one-character strings are palindromes'` },
          { name: 'Digits count', code: R`assert is_clean_palindrome("0P") is False and is_clean_palindrome("1a2 2A1") is True, 'Digits are kept: "0p" is not a palindrome, "1a22a1" is'` }
        ]
      },
      {
        id: 'cb-dedupe-sorted', title: 'Remove duplicates in place', level: 'easy',
        prompt: `Write \`dedupe(nums)\` for a list sorted in ascending order. Modify the list in place so its first \`k\` items are the distinct values in order, and return \`k\`. What sits after position \`k\` does not matter.

- Input: a sorted list of integers, length 0 to 100,000.
- Output: the integer \`k\` (the list is changed in place).
- Use two pointers, O(n) time and O(1) extra space.

Example: for \`[1, 1, 2, 3, 3]\` return \`3\` and leave \`[1, 2, 3, ...]\` at the front.`,
        starter: R`def dedupe(nums):
    # your code here
    pass

data = [1, 1, 2, 3, 3]
k = dedupe(data)
print(k, data[:k])  # 3 [1, 2, 3]
`,
        solution: R`def dedupe(nums):
    if not nums:
        return 0
    write = 1
    for read in range(1, len(nums)):
        if nums[read] != nums[write - 1]:
            nums[write] = nums[read]
            write += 1
    return write
`,
        tests: [
          { name: 'Example', code: R`d = [1, 1, 2, 3, 3]
k = dedupe(d)
assert k == 3 and d[:k] == [1, 2, 3], 'Expected k = 3 and the first three items [1, 2, 3]'` },
          { name: 'All the same', code: R`d = [7, 7, 7, 7]
k = dedupe(d)
assert k == 1 and d[:k] == [7], 'Four equal values leave one'` },
          { name: 'Already distinct', code: R`d = [1, 2, 3]
k = dedupe(d)
assert k == 3 and d[:k] == [1, 2, 3], 'Nothing to remove'` },
          { name: 'Empty list', code: R`d = []
assert dedupe(d) == 0, 'An empty list gives 0'` },
          { name: 'Negatives', code: R`d = [-3, -3, -1, 0, 0, 0, 4]
k = dedupe(d)
assert k == 4 and d[:k] == [-3, -1, 0, 4], 'Expected [-3, -1, 0, 4]'` }
        ]
      },
      {
        id: 'cb-three-sum', title: 'Triplets that sum to zero', level: 'medium',
        prompt: `Write \`three_sum(nums)\` that returns every distinct triple of values from \`nums\` that adds up to \`0\`. Each triple uses three different positions, but two triples with the same values count once.

- Input: a list of integers, length 0 to 3,000.
- Output: a list of triples (each sorted ascending), with the list of triples also sorted ascending.
- Aim for O(n²) time.

Example: \`three_sum([-1, 0, 1, 2, -1, -4])\` is \`[[-1, -1, 2], [-1, 0, 1]]\`.`,
        starter: R`def three_sum(nums):
    # your code here
    pass

print(three_sum([-1, 0, 1, 2, -1, -4]))  # [[-1, -1, 2], [-1, 0, 1]]
`,
        solution: R`def three_sum(nums):
    nums = sorted(nums)
    out = []
    n = len(nums)
    for i in range(n - 2):
        if i > 0 and nums[i] == nums[i - 1]:
            continue
        lo, hi = i + 1, n - 1
        while lo < hi:
            s = nums[i] + nums[lo] + nums[hi]
            if s < 0:
                lo += 1
            elif s > 0:
                hi -= 1
            else:
                out.append([nums[i], nums[lo], nums[hi]])
                lo += 1
                hi -= 1
                while lo < hi and nums[lo] == nums[lo - 1]:
                    lo += 1
    return out
`,
        tests: [
          { name: 'Example', code: R`assert three_sum([-1, 0, 1, 2, -1, -4]) == [[-1, -1, 2], [-1, 0, 1]], 'Expected [[-1, -1, 2], [-1, 0, 1]]'` },
          { name: 'Repeated zeros', code: R`assert three_sum([0, 0, 0, 0]) == [[0, 0, 0]], 'Four zeros give one triple, not four'` },
          { name: 'No answer', code: R`assert three_sum([1, 2, 3]) == [] and three_sum([]) == [], 'Nothing sums to zero'` },
          { name: 'Pairs of equal values', code: R`assert three_sum([-2, 0, 1, 1, 2]) == [[-2, 0, 2], [-2, 1, 1]], 'Expected [[-2, 0, 2], [-2, 1, 1]]'` },
          { name: 'Many duplicates', code: R`assert three_sum([-4, -1, -1, 0, 1, 2, 2, 2, -4]) == [[-4, 2, 2], [-1, -1, 2], [-1, 0, 1]], 'Duplicates must not create repeated triples'` }
        ]
      },
      {
        id: 'cb-k-distinct', title: 'Longest window with at most k distinct', level: 'medium',
        prompt: `Write \`longest_k_distinct(s, k)\` that returns the length of the longest substring of \`s\` containing at most \`k\` different characters.

- Input: a string of length 0 to 100,000 and an integer \`k\` from 0 upwards.
- Output: the length.
- Aim for O(n) time.

Example: \`longest_k_distinct("eceba", 2)\` is \`3\` (the substring \`"ece"\`).`,
        starter: R`def longest_k_distinct(s, k):
    # your code here
    pass

print(longest_k_distinct("eceba", 2))  # 3
`,
        solution: R`def longest_k_distinct(s, k):
    counts = {}
    left = 0
    best = 0
    for right, ch in enumerate(s):
        counts[ch] = counts.get(ch, 0) + 1
        while len(counts) > k:
            counts[s[left]] -= 1
            if counts[s[left]] == 0:
                del counts[s[left]]
            left += 1
        best = max(best, right - left + 1)
    return best
`,
        tests: [
          { name: 'Example', code: R`assert longest_k_distinct("eceba", 2) == 3, '"ece" has two distinct letters and length 3'` },
          { name: 'One distinct', code: R`assert longest_k_distinct("aa", 1) == 2, 'Both letters are "a"'` },
          { name: 'k is zero', code: R`assert longest_k_distinct("abc", 0) == 0, 'No characters are allowed, so the length is 0'` },
          { name: 'Empty string', code: R`assert longest_k_distinct("", 3) == 0, 'Empty input gives 0'` },
          { name: 'Window must shrink', code: R`assert longest_k_distinct("aabbcc", 2) == 4 and longest_k_distinct("abcabcabc", 3) == 9, 'Check that the left edge moves when there are too many distinct letters'` }
        ]
      },
      {
        id: 'cb-min-window', title: 'Smallest window covering a pattern', level: 'hard',
        prompt: `Write \`min_window(s, t)\` that returns the shortest substring of \`s\` that contains every character of \`t\`, counting repeats (if \`t\` has two \`a\`s, the window needs two). If there is none, return \`""\`. If several windows tie, return the leftmost.

- Input: strings \`s\` (length up to 100,000) and \`t\` (length up to 1,000).
- Output: a string.
- Aim for O(len(s) + len(t)) time. A hidden test uses 100,000 characters, so checking every substring will time out.

Example: \`min_window("ADOBECODEBANC", "ABC")\` is \`"BANC"\`.`,
        starter: R`def min_window(s, t):
    # your code here
    pass

print(min_window("ADOBECODEBANC", "ABC"))  # BANC
`,
        solution: R`from collections import Counter

def min_window(s, t):
    if not t or len(t) > len(s):
        return ""
    need = Counter(t)
    missing = len(t)
    left = 0
    best_len = len(s) + 1
    best_start = 0
    for right, ch in enumerate(s):
        if need[ch] > 0:
            missing -= 1
        need[ch] -= 1
        if missing == 0:
            while need[s[left]] < 0:
                need[s[left]] += 1
                left += 1
            if right - left + 1 < best_len:
                best_len = right - left + 1
                best_start = left
            need[s[left]] += 1
            missing += 1
            left += 1
    return "" if best_len > len(s) else s[best_start:best_start + best_len]
`,
        tests: [
          { name: 'Example', code: R`assert min_window("ADOBECODEBANC", "ABC") == "BANC", 'The shortest window with A, B and C is "BANC"'` },
          { name: 'Whole string', code: R`assert min_window("a", "a") == "a", 'One character matches itself'` },
          { name: 'Repeats in t', code: R`assert min_window("a", "aa") == "" and min_window("aabdec", "abc") == "abdec", 'Counts matter: "aa" does not fit in "a", and "abdec" is the shortest window for "abc"'` },
          { name: 'Short pattern', code: R`assert min_window("ab", "b") == "b" and min_window("xyz", "q") == "", 'Return "b", and "" when a letter never occurs'` },
          { name: 'Large input (100,000 characters)', code: R`s = "a" * 99999 + "b"
assert min_window(s, "ab") == "ab", 'Expected "ab" at the very end; use a sliding window with counts, not substring checks'` }
        ]
      },
      {
        id: 'cb-exact-k-distinct', title: 'Subarrays with exactly k distinct values', level: 'hard',
        prompt: `Write \`count_exact_k(nums, k)\` that returns how many contiguous subarrays contain exactly \`k\` different values.

- Input: a list of positive integers, length 0 to 100,000, and \`k\` of 1 or more.
- Output: the count of subarrays.
- Hint: counting "at most k" is a plain sliding window. Aim for O(n) time. A hidden test uses 100,000 values, so checking every subarray will time out.

Example: \`count_exact_k([1, 2, 1, 2, 3], 2)\` is \`7\`.`,
        starter: R`def count_exact_k(nums, k):
    # your code here
    pass

print(count_exact_k([1, 2, 1, 2, 3], 2))  # 7
`,
        solution: R`def count_exact_k(nums, k):
    def at_most(m):
        counts = {}
        left = 0
        total = 0
        for right, x in enumerate(nums):
            counts[x] = counts.get(x, 0) + 1
            while len(counts) > m:
                counts[nums[left]] -= 1
                if counts[nums[left]] == 0:
                    del counts[nums[left]]
                left += 1
            total += right - left + 1
        return total
    return at_most(k) - at_most(k - 1)
`,
        tests: [
          { name: 'Example', code: R`assert count_exact_k([1, 2, 1, 2, 3], 2) == 7, 'Expected 7 subarrays with exactly 2 distinct values'` },
          { name: 'Three distinct', code: R`assert count_exact_k([1, 2, 1, 3, 4], 3) == 3, 'Expected 3: [1,2,1,3], [2,1,3] and [1,3,4]'` },
          { name: 'All equal', code: R`assert count_exact_k([1, 1], 1) == 3, 'Every subarray of [1, 1] has one distinct value'` },
          { name: 'Too few distinct or empty', code: R`assert count_exact_k([1, 2], 3) == 0 and count_exact_k([], 1) == 0, 'Not enough distinct values gives 0'` },
          { name: 'Large input (100,000 values)', code: R`nums = [1, 2] * 50000
assert count_exact_k(nums, 2) == 100000 * 99999 // 2, 'Every subarray of length 2 or more has exactly 2 distinct values: n(n-1)/2'` }
        ]
      }
    ],
    quiz: [
      { q: 'Sorted array, two pointers at the ends, and the current pair sums to more than the target. What do you do?', options: ['Move the left pointer right', 'Move the right pointer left', 'Move both outward', 'Restart with the middle'], answer: 1, why: 'Lowering the right value is the only move that can shrink a too-large sum.', level: 'easy' },
      { q: 'Which clue points to a sliding window?', options: ['"Find the k-th largest value in the array"', '"Longest or shortest contiguous range with a condition"', '"Count all subsets whose sum equals the target"', '"Find the shortest path between two graph nodes"'], answer: 1, why: 'Contiguous ranges that grow and shrink are exactly what a window tracks.', level: 'easy' },
      { q: 'What is the usual time complexity of a sliding window over n items?', options: ['O(n)', 'O(n²)', 'O(log n)', 'O(n log n)'], answer: 0, why: 'Each of the two edges only moves forward, at most n times each.', level: 'easy' },
      { q: 'Pair-sum with two pointers from both ends normally needs the array to be…', options: ['Unique', 'Sorted', 'Of even length', 'Non-negative'], answer: 1, why: 'Sorted order is what tells you which pointer to move.', level: 'easy' },
      { q: 'A sliding window contains a for loop with a while loop inside. Why is it still O(n)?', options: ['The while loop runs at most once per right step', 'The left pointer only moves forward, at most n times in all', 'The while loop exits as soon as k is reached', 'It is actually O(n²) in the worst case'], answer: 1, why: 'Total work is the sum of right moves plus left moves, each bounded by n.', level: 'medium' },
      { q: 'In "longest substring without repeating characters", what do you do when the new character is already in the window?', options: ['Clear the window and restart it at right', 'Advance the left edge until the duplicate is gone', 'Skip the new character and keep the window', 'Move the left edge back to the first copy'], answer: 1, why: 'Shrinking from the left restores validity while keeping the longest window ending here.', level: 'medium' },
      { q: 'Why does three-sum sort first and then use two pointers for each fixed first value?', options: ['It reaches O(n²) overall instead of O(n³)', 'It finds only one triple', 'It avoids using extra memory for the answer', 'It makes values positive'], answer: 0, why: 'Sorting costs O(n log n); each fixed value then needs a linear two-pointer sweep.', level: 'medium' },
      { q: 'In three-sum, why skip a first value equal to the previous one?', options: ['To save memory', 'To avoid reporting the same triple twice', 'Because sorted lists forbid repeats', 'To keep the pointers apart'], answer: 1, why: 'The same value would find the same pairs again and duplicate every triple.', level: 'medium' },
      { q: 'How do you count subarrays with exactly k distinct values using a sliding window?', options: ['One window that stops at exactly k', 'atMost(k) minus atMost(k - 1)', 'atMost(k) plus atMost(k - 1)', 'Sort the array first'], answer: 1, why: '"Exactly k" is not monotonic, but "at most k" is, and the difference removes the smaller counts.', level: 'hard' },
      { q: 'Why can a plain sliding window not find the shortest subarray with sum at least k when negatives are allowed?', options: ['A window cannot start at a negative value', 'The sum is not monotonic, so no rule says which edge to move', 'Negatives make the shortest answer always one item', 'Shrinking would skip the negative values entirely'], answer: 1, why: 'The window needs a monotonic sum; with negatives use prefix sums with a monotonic deque.', level: 'hard' },
      { q: 'In minimum window substring, why keep a single "missing" counter instead of comparing two dictionaries each step?', options: ['Python dictionaries cannot be compared with ==', 'Comparing costs O(alphabet) per step; the counter is O(1)', 'The counter lets the window use O(1) memory', 'Comparing dicts would miss repeated letters in t'], answer: 1, why: 'Updating one integer as counts cross zero keeps every step constant time.', level: 'hard' },
      { q: 'A window shrinks with "if too_many: remove(left)" instead of "while too_many". What goes wrong?', options: ['Nothing, since the next right step repairs it', 'One removal may not restore validity, so the window stays invalid', 'The loop never ends because left stops moving', 'The right edge stops moving'], answer: 1, why: 'Removing one item can leave the window still invalid (for example a long repeat of a letter); loop until valid.', level: 'hard' },
      { q: 'In fast and slow pointers on a linked list, how far does each pointer move per step?', options: ['Slow 1, fast 2', 'Both 1', 'Slow 2, fast 1', 'Slow 1, fast 3'], answer: 0, why: 'The gap grows by one each step, so inside a cycle fast must land on slow.', level: 'easy' },
      { q: 'A window runs from index left to index right, both included. What is its length?', options: ['right − left', 'right − left + 1', 'right + left', 'right − left − 1'], answer: 1, why: 'A window from 3 to 3 holds one item, so add 1.', level: 'easy' },
      { q: 'Which problem is a fixed-size window?', options: ['Longest substring without repeats', 'Shortest subarray with sum at least s', 'Maximum sum of any 4 consecutive items', 'Pair sum in a sorted array'], answer: 2, why: 'Every candidate has exactly 4 items, so the window only slides.', level: 'easy' },
      { q: 'Checking whether "racecar" is a palindrome with two pointers, how many character comparisons are made?', options: ['7', '6', '4', '3'], answer: 3, why: 'Pairs (0, 6), (1, 5) and (2, 4) are compared, then the pointers meet at the middle letter.', level: 'easy' },
      { q: 'What extra space does pair-sum with two pointers on a sorted array use?', options: ['O(n)', 'O(log n)', 'O(1)', 'O(n²)'], answer: 2, why: 'Only two indexes are stored.', level: 'easy' },
      { q: 'Removing duplicates from a sorted array in place, what does the slow pointer mark?', options: ['The largest value written so far', 'Where the next unique value will be written', 'The index of the last duplicate seen', 'The next value that the fast pointer reads'], answer: 1, why: 'The fast pointer reads; the slow one writes each new value once.', level: 'easy' },
      { q: 'Sorted [1, 2, 4, 7, 11], target 9, pointers at both ends. What is the first move?', options: ['Move lo right', 'Return [0, 4]', 'Move hi left', 'Move both pointers'], answer: 2, why: 'A sum that is too big can only shrink by lowering the right value.', level: 'medium' },
      { q: 'What is the best sum of 2 consecutive items in [5, −2, 4, 6, −1]?', options: ['10', '9', '11', '8'], answer: 0, why: 'The window sums are 3, 2, 10 and 5.', level: 'medium' },
      { q: 'What is the length of the longest substring of "dvdf" without a repeated letter?', options: ['2', '3', '4', '1'], answer: 1, why: '"vdf" has three distinct letters; the left edge jumps past the first d.', level: 'medium' },
      { q: 'Finding the k-th node from the end of a linked list in one pass uses which trick?', options: ['Reverse the list, then walk k steps from the new head', 'Move a lead pointer k ahead, then move both until it ends', 'Store each node in a dict keyed by its position', 'Move slow one step and fast two until fast ends'], answer: 1, why: 'The fixed gap of k means the trailing pointer stops k nodes from the end.', level: 'medium' },
      { q: 'Merging two sorted lists of lengths m and n with two pointers costs…', options: ['O(m · n)', 'O((m + n) log(m + n))', 'O(min(m, n))', 'O(m + n)'], answer: 3, why: 'Each step outputs one item and advances one pointer.', level: 'medium' },
      { q: 'Sorting an array of 0s, 1s and 2s in one pass (the Dutch national flag) uses how many pointers?', options: ['One', 'Two from both ends only', 'Three: low, mid and high', 'None, it counts first'], answer: 2, why: 'mid scans, low marks where the next 0 goes, high where the next 2 goes.', level: 'medium' },
      { q: 'After slow and fast pointers meet inside a cycle, how do you find where the cycle starts?', options: ['The meeting point is always the cycle’s start', 'Keep fast moving two steps until it meets slow again', 'Reset fast to the head and keep its two-step pace', 'Reset one pointer to the head; step both by one until they meet'], answer: 3, why: 'The distance from the head to the start equals the distance from the meeting point to the start, modulo the cycle length.', level: 'hard' },
      { q: 'Counting subarrays of positive numbers with product below k, how many new subarrays end at each right after the window is repaired?', options: ['right − left + 1', 'right − left', 'right + 1', 'left + 1'], answer: 0, why: 'Every start from left to right gives a valid subarray ending at right.', level: 'hard' },
      { q: 'Two-sum on an unsorted array must return the original indexes. Why is sort-plus-two-pointers awkward?', options: ['Two pointers cannot handle negative numbers', 'Sorting loses the original indexes and costs O(n log n)', 'Sorting the array takes O(n²) time in Python', 'Duplicate values make two pointers miss pairs'], answer: 1, why: 'The dict keeps positions for free in one pass.', level: 'hard' },
      { q: 'Three-sum on 3,000 numbers: about how many inner pointer steps in the worst case?', options: ['About 27 billion', 'About 9,000', 'About 4.5 million', 'About 3,000'], answer: 2, why: 'Each fixed first value sweeps the rest, about n²/2 = 4.5 million steps.', level: 'hard' },
      { q: 'Longest run of 1s in a binary array if you may flip at most k zeros. What is the window rule?', options: ['Shrink while the window holds more than k zeros', 'Shrink while it holds any 1', 'Never shrink', 'Shrink while its length exceeds k'], answer: 0, why: '"At most k zeros" stays true as the window shrinks, so it is a plain variable window.', level: 'hard' },
      { q: 'Longest substring without repeats on "abba", but the code sets left = last[ch] + 1 without max. What does it return?', options: ['2', '3', '4', '1'], answer: 1, why: 'The last a was seen at index 0, before left = 2, so left wrongly moves back and "bba" is counted.', level: 'hard' }
    ],
    interview: [
      { q: 'What is the difference between two pointers and a sliding window, and how do you recognise each?', level: 'easy', points: [['Two pointers: usually ends move inward on sorted data, or fast and slow', ['sorted', 'both ends', 'inward', 'fast', 'slow']], ['Sliding window: a contiguous range that grows and shrinks', ['contiguous', 'range', 'grow', 'shrink', 'window']], ['Clues: pair or sum in sorted data versus longest or shortest substring or subarray', ['pair', 'longest', 'shortest', 'substring', 'subarray']], ['Both are O(n) because pointers only move one way', ['o(n)', 'linear', 'forward', 'one way']]], model: 'Two pointers usually means one pointer at each end of a sorted array that move inward, or a slow and fast pair walking in the same direction. I reach for it when I see a pair or a sum in sorted data, or a palindrome check. A sliding window is a contiguous range with a left and a right edge: the right edge grows, and the left edge shrinks when the window breaks a rule. I use it for longest or shortest substring or subarray questions. Both run in linear time because the pointers only ever move forward.' },
      { q: 'Walk me through finding the longest substring with at most k distinct characters.', level: 'medium', points: [['Window with left and right edges and a count map', ['left', 'right', 'count', 'map', 'dict']], ['Add the right character and update the count', ['add', 'right character', 'increment']], ['While distinct count exceeds k, remove the left character and move left', ['while', 'shrink', 'exceed', 'remove']], ['Delete a key when its count hits zero, record the best length each step', ['zero', 'delete', 'best', 'max']], ['O(n) time, O(k) space', ['o(n)', 'o(k)', 'linear']]], model: 'I keep a dictionary of character counts for the current window and two indexes, left and right. For each right index I add that character to the counts. While the dictionary has more than k keys, I decrement the character at left, delete the key if its count reaches zero, and move left forward. After that the window is valid, so I update the best length with right minus left plus one. Each index moves forward at most n times, so it is O(n) time, and the dictionary holds at most k plus one keys, so space is O(k).' },
      { q: 'Your sliding window code has a while loop inside a for loop. The interviewer says that looks quadratic. How do you respond?', level: 'medium', points: [['Left pointer never moves backwards', ['never', 'backward', 'forward only', 'only moves forward']], ['Each element is added once and removed at most once', ['once', 'added', 'removed', 'each element']], ['So total work is about 2n, which is O(n)', ['2n', 'o(n)', 'linear', 'amortis', 'amortiz']], ['It would be quadratic only if left reset each time', ['reset', 'restart', 'o(n^2)', 'o(n²)']]], model: 'The inner loop does not restart for each right index. The left pointer only moves forward and never goes back. So every element is added to the window once and removed at most once, which means the total number of steps over the whole run is about two n. That is linear time. The analysis is amortised: some iterations do more work, but the sum is bounded. It would only be quadratic if I reset the left pointer each time, which a correct window never does.' },
      { q: 'Explain the minimum window substring problem: your approach, complexity, and the bugs you would watch for.', level: 'hard', points: [['Count what t needs, expand right until all needs are met', ['count', 'need', 'expand', 'counter']], ['Track how many requirements are still missing in O(1)', ['missing', 'formed', 'satisf', 'o(1)']], ['When valid, shrink from the left to the smallest window and record it', ['shrink', 'smallest', 'record', 'minimum']], ['O(len(s) + len(t)) time, O(alphabet) space', ['o(n', 'linear', 'space', 'alphabet']], ['Bugs: ignoring duplicate counts in t, letters not in t, and the case with no window', ['duplicate', 'repeat', 'multiplicity', 'no window', 'empty', 'not in t']]], model: 'I count the characters t needs, then expand the right edge. A counter called missing starts at the length of t and drops each time a needed character arrives, so checking validity is constant time. When missing hits zero the window is valid, so I shrink from the left while it stays valid, record the shortest, and then drop one needed character to continue. Time is linear in both strings and space is the alphabet size. The bugs I watch for are forgetting that t can repeat letters, counting letters that are not in t, and returning something sensible when no window exists.' },
      { q: 'How does a fixed-size sliding window compute every window sum in O(n)?', level: 'easy', points: [['Compute the first window sum directly', ['first window', 'initial', 'sum of the first']], ['Slide: add the item entering, subtract the item leaving', ['add', 'subtract', 'enter', 'leav']], ['Each step is O(1), giving O(n) instead of O(n times k)', ['o(1)', 'o(n)', 'n times k', 'n*k', 'nk']], ['There are n − k + 1 windows', ['n - k + 1', 'n minus k plus one', 'windows']]], model: 'I compute the sum of the first k items once. Then I slide the window one step at a time: the new item on the right is added and the item that just left on the left is subtracted. Each slide is constant work, so covering all n minus k plus one windows is linear, instead of re-adding k numbers for every window, which would be n times k. I keep the best value as I go. The same trick works for letter counts in anagram windows, averages, or counting how many windows satisfy a condition.' },
      { q: 'Explain how slow and fast pointers detect a cycle in a linked list.', level: 'easy', points: [['Slow moves one step, fast moves two', ['one step', 'two steps', 'twice', 'slow', 'fast']], ['Without a cycle, fast reaches the end first', ['end', 'none', 'null']], ['With a cycle, fast gains one node per step and must meet slow', ['meet', 'catch', 'gain', 'lap']], ['O(n) time and O(1) memory, unlike a visited set', ['o(1)', 'memory', 'set', 'o(n)']]], model: 'I start two pointers at the head. Slow moves one node per step and fast moves two. If the list has an end, fast reaches it first and there is no cycle. If there is a cycle, both pointers end up inside it, and fast closes the gap by one node every step, so it cannot jump over slow: they must meet. That takes linear time and constant memory, which beats storing every visited node in a set. To find the start of the cycle, I reset one pointer to the head and move both one step at a time until they meet.' },
      { q: 'Walk me through three-sum: find all unique triples that sum to zero.', level: 'medium', points: [['Sort the array first', ['sort']], ['Fix one value, then two pointers on the rest', ['fix', 'two pointers', 'lo', 'hi']], ['Move lo up if the sum is too small, hi down if too big', ['too small', 'too big', 'move']], ['Skip repeated values to avoid duplicate triples', ['skip', 'duplicate', 'repeat']], ['O(n squared) time, O(1) extra space apart from the output', ['o(n^2)', 'o(n²)', 'n squared', 'quadratic']]], model: 'I sort the array, which costs n log n. Then I fix each value in turn as the first member and look for a pair in the rest that sums to its negative, using two pointers from both ends. If the sum is too small I move the low pointer up, if too big I move the high pointer down, and on a match I record the triple and move both. To avoid duplicates I skip a first value equal to the previous one, and after a match I skip repeated values at both pointers. Overall it is n squared time and constant extra space beyond the output.' },
      { q: 'Explain container with most water and why moving the shorter line is correct.', level: 'medium', points: [['Area is width times the shorter height', ['width', 'shorter', 'min', 'area']], ['Start with pointers at both ends', ['both ends', 'ends', 'widest']], ['Always move the pointer at the shorter line', ['move the shorter', 'shorter line', 'smaller']], ['Keeping the shorter line can never beat the current area, so nothing is lost', ['never', 'cannot', 'limit', 'exchange', 'proof']], ['O(n) instead of O(n squared) pairs', ['o(n)', 'linear', 'pairs']]], model: 'The area between two lines is their distance times the shorter of the two heights. I start with the widest container, pointers at both ends, and record its area. Then I move the pointer at the shorter line inward. The reason: any container that keeps the shorter line has a smaller width and is still capped by that same height, so it can never beat the area I just recorded. Discarding the shorter line therefore loses nothing. Each step removes one line, so the whole search is linear instead of checking all n squared over two pairs.' },
      { q: 'Count the subarrays with exactly k distinct values. Why can a single sliding window not do it, and what do you do instead?', level: 'hard', points: [['Exactly k is not monotonic: shrinking can make a valid window invalid', ['monoton', 'not monotonic', 'exactly']], ['At most k is monotonic, so a window counts it', ['at most', 'atmost']], ['Each right adds right − left + 1 subarrays to the at-most count', ['right - left + 1', 'right minus left plus one', 'count']], ['Answer is atMost(k) minus atMost(k − 1)', ['minus', 'difference', 'k - 1', 'k minus one']], ['O(n) time, O(k) space', ['o(n)', 'o(k)', 'linear']]], model: 'A window needs a rule that stays true as it shrinks, and exactly k distinct does not: removing one item can drop the count to k minus one. At most k distinct is monotonic, so I write a helper that counts subarrays with at most k distinct values. For each right edge I repair the window by moving left while there are more than k keys, and then every start from left to right is valid, so I add right minus left plus one. The answer is atMost of k minus atMost of k minus one. Two linear passes, so linear time and order k space.' },
      { q: 'Find the shortest subarray with sum at least k when values may be negative.', level: 'hard', points: [['A plain window fails because the sum is not monotonic', ['negative', 'monoton', 'window fails']], ['Use prefix sums: a subarray sum is P[j] − P[i]', ['prefix']], ['Keep a deque of indexes with increasing prefix sums', ['deque', 'increasing', 'monotonic queue']], ['Pop the front while P[j] − P[front] ≥ k and record the length; pop the back while its prefix ≥ P[j]', ['pop', 'front', 'back', 'record']], ['Each index enters and leaves once: O(n)', ['o(n)', 'once', 'linear']]], model: 'With negatives, adding an item can lower the sum, so a plain window cannot decide when to shrink. I switch to prefix sums, where a subarray from i to j sums to P of j minus P of i. I keep a deque of indexes whose prefix sums increase. For each new j, while P of j minus the prefix at the front is at least k, I record the length and pop the front, since a later j could only give a longer answer for it. Then I pop from the back every index whose prefix is at least P of j, because j is a better left edge. Each index enters and leaves once, so it is linear.' }
    ]
  },
  {
    id: 'pat-stacks', title: 'Pattern: stacks, queues and monotonic stacks', group: 'coding',
    uses: [
      'Compilers, calculators and spreadsheet engines evaluate nested expressions with a stack, and editors use one for undo history',
      'Trading and monitoring dashboards use a monotonic deque to report the maximum of a rolling window in constant amortised time per update'
    ],
    tasks: [
      {
        id: 'cb-backspace-compare', title: 'Typed text with backspaces', level: 'easy',
        prompt: `Two people type into a text box. The character \`#\` means backspace: it deletes the previous character if there is one, and does nothing on empty text.

Write \`same_text(a, b)\` that returns \`True\` if the final text is the same for both typed strings.

- Input: two strings of lowercase letters and \`#\`, each of length 0 to 100,000.
- Output: a boolean.
- Aim for O(n) time.

Example: \`same_text("ab#c", "ad#c")\` is \`True\` (both end as \`"ac"\`).`,
        starter: R`def same_text(a, b):
    # your code here
    pass

print(same_text("ab#c", "ad#c"))  # True
`,
        solution: R`def same_text(a, b):
    def build(s):
        stack = []
        for ch in s:
            if ch == "#":
                if stack:
                    stack.pop()
            else:
                stack.append(ch)
        return stack
    return build(a) == build(b)
`,
        tests: [
          { name: 'Example', code: R`assert same_text("ab#c", "ad#c") is True, 'Both end as "ac"'` },
          { name: 'Double backspace', code: R`assert same_text("ab##", "c#d#") is True, 'Both end as the empty string'` },
          { name: 'Different', code: R`assert same_text("a#c", "b") is False, '"c" is not "b"'` },
          { name: 'Backspace on empty text', code: R`assert same_text("y#fo##f", "y#f#o##f") is True and same_text("###", "") is True, 'A backspace on empty text does nothing'` },
          { name: 'Both empty', code: R`assert same_text("", "") is True, 'Two empty strings are equal'` }
        ]
      },
      {
        id: 'cb-eval-rpn', title: 'Evaluate postfix notation', level: 'easy',
        prompt: `Write \`eval_postfix(tokens)\` that evaluates an arithmetic expression in postfix (reverse Polish) notation.

- Input: a list of strings, each an integer (possibly negative) or one of \`+\`, \`-\`, \`*\`, \`/\`. The expression is always valid. Division of integers truncates towards zero (so \`7 / -2\` is \`-3\`). Length 1 to 10,000.
- Output: the integer result.

Example: \`eval_postfix(["2", "1", "+", "3", "*"])\` is \`9\`, because \`(2 + 1) * 3\`.`,
        starter: R`def eval_postfix(tokens):
    # your code here
    pass

print(eval_postfix(["2", "1", "+", "3", "*"]))  # 9
`,
        solution: R`def eval_postfix(tokens):
    stack = []
    for tok in tokens:
        if tok in ("+", "-", "*", "/"):
            b = stack.pop()
            a = stack.pop()
            if tok == "+":
                stack.append(a + b)
            elif tok == "-":
                stack.append(a - b)
            elif tok == "*":
                stack.append(a * b)
            else:
                stack.append(int(a / b))
        else:
            stack.append(int(tok))
    return stack[0]
`,
        tests: [
          { name: 'Example', code: R`assert eval_postfix(["2", "1", "+", "3", "*"]) == 9, '(2 + 1) * 3 = 9'` },
          { name: 'Division', code: R`assert eval_postfix(["4", "13", "5", "/", "+"]) == 6, '4 + (13 / 5) = 4 + 2 = 6'` },
          { name: 'Truncate towards zero', code: R`assert eval_postfix(["7", "-2", "/"]) == -3, '7 / -2 truncates to -3, not -4'` },
          { name: 'Longer expression', code: R`assert eval_postfix(["10", "6", "9", "3", "+", "-11", "*", "/", "*", "17", "+", "5", "+"]) == 22, 'Expected 22'` },
          { name: 'Single number', code: R`assert eval_postfix(["5"]) == 5 and eval_postfix(["-3"]) == -3, 'One token is just a number'` }
        ]
      },
      {
        id: 'cb-warmer-days', title: 'Days until a warmer day', level: 'medium',
        prompt: `Write \`days_until_warmer(temps)\` that returns, for each day, how many days you must wait for a strictly warmer temperature. If there is no warmer day later, the answer for that day is \`0\`.

- Input: a list of integers, length 0 to 100,000.
- Output: a list of the same length.
- Aim for O(n) time.

Example: \`days_until_warmer([73, 74, 75, 71, 69, 72, 76, 73])\` is \`[1, 1, 4, 2, 1, 1, 0, 0]\`.`,
        starter: R`def days_until_warmer(temps):
    # your code here
    pass

print(days_until_warmer([73, 74, 75, 71, 69, 72, 76, 73]))
`,
        solution: R`def days_until_warmer(temps):
    out = [0] * len(temps)
    stack = []
    for i, t in enumerate(temps):
        while stack and temps[stack[-1]] < t:
            j = stack.pop()
            out[j] = i - j
        stack.append(i)
    return out
`,
        tests: [
          { name: 'Example', code: R`assert days_until_warmer([73, 74, 75, 71, 69, 72, 76, 73]) == [1, 1, 4, 2, 1, 1, 0, 0], 'Expected [1, 1, 4, 2, 1, 1, 0, 0]'` },
          { name: 'Rising', code: R`assert days_until_warmer([30, 40, 50, 60]) == [1, 1, 1, 0], 'Each day is followed by a warmer one except the last'` },
          { name: 'Equal temperatures', code: R`assert days_until_warmer([5, 5, 5]) == [0, 0, 0], 'Equal is not warmer'` },
          { name: 'Falling and empty', code: R`assert days_until_warmer([9, 8, 7]) == [0, 0, 0] and days_until_warmer([]) == [], 'No warmer day later means 0'` },
          { name: 'Large input (100,000 days)', code: R`n = 100000
t = list(range(n, 0, -1))
assert days_until_warmer(t) == [0] * n, 'A strictly falling series has no warmer day; do not scan forward from every day'` }
        ]
      },
      {
        id: 'cb-decode-string', title: 'Decode a repeated string', level: 'medium',
        prompt: `Write \`decode(s)\` that expands an encoded string. The form \`k[text]\` means \`text\` repeated \`k\` times, and groups can be nested.

- Input: a valid string of lowercase letters, digits and square brackets. Numbers can have several digits. The decoded result has at most 100,000 characters.
- Output: the decoded string.

Example: \`decode("3[a2[c]]")\` is \`"accaccacc"\`.`,
        starter: R`def decode(s):
    # your code here
    pass

print(decode("3[a2[c]]"))  # accaccacc
`,
        solution: R`def decode(s):
    stack = []
    current = ""
    num = 0
    for ch in s:
        if ch.isdigit():
            num = num * 10 + int(ch)
        elif ch == "[":
            stack.append((current, num))
            current, num = "", 0
        elif ch == "]":
            prev, k = stack.pop()
            current = prev + current * k
        else:
            current += ch
    return current
`,
        tests: [
          { name: 'Example', code: R`assert decode("3[a2[c]]") == "accaccacc", 'Expected "accaccacc"'` },
          { name: 'Two groups', code: R`assert decode("3[a]2[bc]") == "aaabcbc", 'Expected "aaabcbc"'` },
          { name: 'Text around groups', code: R`assert decode("2[abc]3[cd]ef") == "abcabccdcdcdef", 'Expected "abcabccdcdcdef"'` },
          { name: 'Multi-digit count', code: R`assert decode("10[x]") == "x" * 10, 'The count 10 must be read as ten, not one and zero'` },
          { name: 'No brackets, and empty', code: R`assert decode("abc") == "abc" and decode("") == "", 'Plain text and an empty string pass through'` }
        ]
      },
      {
        id: 'cb-largest-rectangle', title: 'Largest rectangle in a histogram', level: 'hard',
        prompt: `A histogram has bars of width 1 and the given heights. Write \`largest_rectangle(heights)\` that returns the area of the largest rectangle that fits inside the bars (its height is limited by the shortest bar it covers).

- Input: a list of non-negative integers, length 0 to 100,000.
- Output: the maximum area (0 for an empty list).
- Aim for O(n) time. A hidden test uses 100,000 bars, so expanding left and right from every bar will time out.

Example: \`largest_rectangle([2, 1, 5, 6, 2, 3])\` is \`10\` (heights 5 and 6, width 2).`,
        starter: R`def largest_rectangle(heights):
    # your code here
    pass

print(largest_rectangle([2, 1, 5, 6, 2, 3]))  # 10
`,
        solution: R`def largest_rectangle(heights):
    stack = []
    best = 0
    for i, h in enumerate(heights + [0]):
        start = i
        while stack and stack[-1][1] >= h:
            idx, height = stack.pop()
            best = max(best, height * (i - idx))
            start = idx
        stack.append((start, h))
    return best
`,
        tests: [
          { name: 'Example', code: R`assert largest_rectangle([2, 1, 5, 6, 2, 3]) == 10, 'Bars 5 and 6 give a 5 x 2 rectangle of area 10'` },
          { name: 'Two bars', code: R`assert largest_rectangle([2, 4]) == 4, 'Either the 4-bar alone or two 2-bars: area 4'` },
          { name: 'Empty and single', code: R`assert largest_rectangle([]) == 0 and largest_rectangle([5]) == 5, 'Empty is 0, a single bar is its height'` },
          { name: 'Valley', code: R`assert largest_rectangle([6, 2, 5, 4, 5, 1, 6]) == 12, 'The bars 2,5,4,5 give 4 x 3 = 12'` },
          { name: 'Large input (100,000 bars)', code: R`assert largest_rectangle([3] * 100000) == 300000, 'All bars equal: one rectangle across everything'` }
        ]
      },
      {
        id: 'cb-window-max', title: 'Maximum of every window', level: 'hard',
        prompt: `Write \`window_max(nums, k)\` that returns the maximum of every contiguous window of \`k\` items, from left to right.

- Input: a list of integers (length 1 to 100,000) and \`k\` with \`1 <= k <= len(nums)\`.
- Output: a list of \`len(nums) - k + 1\` maximums.
- Aim for O(n) time using a deque. A hidden test uses 100,000 numbers with a window of 50,000, so recomputing the maximum of each window will time out.

Example: \`window_max([1, 3, -1, -3, 5, 3, 6, 7], 3)\` is \`[3, 3, 5, 5, 6, 7]\`.`,
        starter: R`def window_max(nums, k):
    # your code here
    pass

print(window_max([1, 3, -1, -3, 5, 3, 6, 7], 3))
`,
        solution: R`from collections import deque

def window_max(nums, k):
    dq = deque()
    out = []
    for i, x in enumerate(nums):
        while dq and nums[dq[-1]] <= x:
            dq.pop()
        dq.append(i)
        if dq[0] <= i - k:
            dq.popleft()
        if i >= k - 1:
            out.append(nums[dq[0]])
    return out
`,
        tests: [
          { name: 'Example', code: R`assert window_max([1, 3, -1, -3, 5, 3, 6, 7], 3) == [3, 3, 5, 5, 6, 7], 'Expected [3, 3, 5, 5, 6, 7]'` },
          { name: 'Window of one', code: R`assert window_max([9, 8, 7], 1) == [9, 8, 7], 'With k = 1 the answer is the list itself'` },
          { name: 'Window is the whole list', code: R`assert window_max([1, 2, 3], 3) == [3] and window_max([4, -2], 2) == [4], 'One window covers everything'` },
          { name: 'Falling values', code: R`assert window_max([5, 4, 3, 2, 1], 2) == [5, 4, 3, 2], 'The old maximum must leave the window when it expires'` },
          { name: 'Large input (100,000 numbers)', code: R`n = 100000
k = 50000
assert window_max(list(range(n)), k) == list(range(k - 1, n)), 'For rising values each window maximum is its last item'` }
        ]
      }
    ],
    quiz: [
      { q: 'Which structure fits "match every closing bracket with the most recent unmatched opening bracket"?', options: ['Queue', 'Stack', 'Heap', 'Set'], answer: 1, why: 'Last in, first out matches the most recent opener first.', level: 'easy' },
      { q: 'Which structure gives first-in, first-out order, as used by breadth-first search?', options: ['Stack', 'Queue', 'Hash map', 'Sorted list'], answer: 1, why: 'A queue serves items in the order they arrived.', level: 'easy' },
      { q: 'What does a monotonic stack typically find?', options: ['The median of a stream of numbers', 'For each item, the next greater or smaller item', 'The k largest items in sorted order', 'All repeated items in a single pass'], answer: 1, why: 'Keeping the stack sorted lets smaller or larger items pop as soon as the answer appears.', level: 'easy' },
      { q: 'In Python, which gives O(1) removal from the front of a queue?', options: ['list.pop(0)', 'collections.deque.popleft()', 'list.remove(x)', 'sorted(list)'], answer: 1, why: 'A list shifts every item on pop(0), costing O(n); a deque does not.', level: 'easy' },
      { q: 'A monotonic stack solution has a while loop inside a for loop. Why is it O(n)?', options: ['The while loop runs at most once per item', 'Each item is pushed once and popped at most once', 'The stack never holds more than log n items', 'It is really O(n²) in the worst case'], answer: 1, why: 'Total pushes plus pops is at most 2n.', level: 'medium' },
      { q: 'In "days until a warmer day", the stack holds indexes rather than temperatures. Why?', options: ['Indexes keep the stack sorted by date', 'The position gives the distance and where to write the answer', 'Equal temperatures could not be told apart', 'Indexes use less memory than the values'], answer: 1, why: 'Popping day j at day i gives i - j, and the result goes into out[j].', level: 'medium' },
      { q: 'While decoding "3[a2[c]]", what do you push when you read "["?', options: ['Only the repeat count read so far', 'The text built so far and the repeat count', 'Only the text built so far', 'The rest of the string still to read'], answer: 1, why: 'On the matching "]" you pop them and append the repeated inner text to the saved text.', level: 'medium' },
      { q: 'A queue is built from two stacks (push into one, pop from the other, refilling only when empty). What is the amortised cost per operation?', options: ['O(n)', 'O(log n)', 'O(1)', 'O(n²)'], answer: 2, why: 'Each item moves between stacks at most once, so the total over n operations is O(n).', level: 'medium' },
      { q: 'In the largest-rectangle problem, why do many solutions append a bar of height 0 at the end?', options: ['To mark the right edge of the widest bar', 'To force every remaining bar off the stack', 'To stop the stack from ever being empty', 'To make each width start from zero'], answer: 1, why: 'The sentinel is smaller than everything, so it pops all bars still waiting.', level: 'hard' },
      { q: 'In sliding-window maximum with a deque, why store indexes rather than values?', options: ['Values are not comparable', 'You must know when the front item has left the window', 'Indexes use less memory', 'The deque requires integers'], answer: 1, why: 'The front is removed when its index is at or before i - k.', level: 'hard' },
      { q: 'For "next strictly warmer day", you pop while temps[top] < t. What goes wrong if you pop while temps[top] <= t?', options: ['Nothing, since equal days still wait together', 'Equal temperatures get an answer though not warmer', 'The loop never ends', 'Rising days are missed'], answer: 1, why: 'A day equal in temperature would wrongly be marked as having found a warmer day.', level: 'hard' },
      { q: 'Sliding-window maximum implemented with list.pop(0) instead of deque.popleft() costs…', options: ['Still O(n) overall, since pops are rare', 'Up to O(k) per pop, so O(n·k) overall', 'O(1) per pop, since the list is short', 'O(n) per pop, so O(n²) for every k'], answer: 1, why: 'Every pop(0) shifts the remaining items, which can turn a linear solution quadratic.', level: 'hard' },
      { q: 'Which operations does a stack support in O(1)?', options: ['Push and pop at the top', 'Removing the minimum', 'Searching for any value', 'Inserting in the middle'], answer: 0, why: 'A stack only touches its top.', level: 'easy' },
      { q: 'Which list methods make a Python list work as a stack?', options: ['insert(0, x) and pop(0)', 'append and pop', 'sort and index', 'extend and remove'], answer: 1, why: 'Both work at the end of the list in O(1).', level: 'easy' },
      { q: 'Is "(]" a valid bracket string?', options: ['Yes', 'Only if empty strings count', 'No: the closer ] does not match the opener (', 'Yes, because the counts are equal'], answer: 2, why: 'The most recent opener must be of the same kind as the closer.', level: 'easy' },
      { q: 'What does LIFO stand for?', options: ['Linear input, fast output', 'Least important first out', 'Lowest index first out', 'Last in, first out'], answer: 3, why: 'The item pushed most recently is the first to be popped.', level: 'easy' },
      { q: 'What does the reverse Polish expression "3 4 + 2 *" evaluate to?', options: ['14', '11', '10', '24'], answer: 0, why: '3 + 4 = 7 is pushed, then 7 × 2 = 14.', level: 'easy' },
      { q: 'A browser’s back button behaves like…', options: ['A queue', 'A heap', 'A stack', 'A set'], answer: 2, why: 'The most recently visited page is the first one you return to.', level: 'easy' },
      { q: 'What is the next greater element of each item in [2, 7, 3, 5, 4, 6, 8] (−1 if none)?', options: ['[7, 8, 4, 6, 5, 8, −1]', '[7, 8, 5, 6, 6, 8, −1]', '[7, −1, 5, 6, 6, 8, −1]', '[7, 8, 5, 6, 6, 8, 8]'], answer: 1, why: 'For example 3 is first beaten by 5 and 4 by 6, and nothing beats 8.', level: 'medium' },
      { q: 'Push 1, 2 and 3 onto a stack, pop twice, then push 4. What does the stack hold, bottom to top?', options: ['[1, 4]', '[3, 4]', '[1, 2, 4]', '[4, 1]'], answer: 0, why: 'The pops remove 3 and then 2, leaving 1 under the new 4.', level: 'medium' },
      { q: 'With "#" meaning backspace, what does "ab#c" become?', options: ['"abc"', '"c"', '"ac"', '"ab"'], answer: 2, why: 'Push a and b, pop b at the #, then push c.', level: 'medium' },
      { q: 'What is the maximum of every window of size 2 in [4, 2, 12, 3]?', options: ['[4, 2, 12]', '[12, 12, 12]', '[4, 12, 3]', '[4, 12, 12]'], answer: 3, why: 'The windows are [4, 2], [2, 12] and [12, 3].', level: 'medium' },
      { q: 'What is the previous smaller element of each item in [3, 7, 8, 4] (−1 if none)?', options: ['[−1, 3, 7, 3]', '[−1, 3, 7, 7]', '[−1, −1, 7, 3]', '[3, 7, 8, −1]'], answer: 0, why: 'Pop values at least as large as the current one; what remains on top is the answer.', level: 'medium' },
      { q: 'In stock span, why keep (price, span) pairs on the stack?', options: ['To keep the prices sorted from bottom to top', 'A popped span lets today skip every day it already covered', 'To remember the day number for each price', 'Because each span is the distance to the stack top'], answer: 1, why: 'Adding the popped spans avoids walking back day by day.', level: 'medium' },
      { q: 'What is the largest rectangle in the histogram [2, 1, 5, 6, 2, 3]?', options: ['12', '6', '10', '8'], answer: 2, why: 'The bars 5 and 6 together give height 5 over width 2.', level: 'hard' },
      { q: 'How much water is trapped by heights [0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]?', options: ['5', '7', '8', '6'], answer: 3, why: 'Each position holds min(highest on its left, highest on its right) minus its own height, and those amounts add up to 6.', level: 'hard' },
      { q: 'A queue built from two stacks: push 1, 2, 3, pop, push 4, pop. Which values do the pops return?', options: ['1, then 2', '3, then 4', '1, then 4', '3, then 2'], answer: 0, why: 'The first pop moves 3, 2, 1 to the out-stack and returns 1; the second still finds 2 there.', level: 'hard' },
      { q: 'A min stack pushes onto its second stack only values at or below the current minimum. Why "at or below" and not "below"?', options: ['It saves memory when many values are equal', 'With "below", popping one of two 3s drops the only 3 from the min stack', 'It keeps the min stack the same height as the main stack', 'It lets pop skip the comparison with the min stack'], answer: 1, why: 'Duplicate minimums each need their own entry.', level: 'hard' },
      { q: 'Asteroids [10, 2, −5]: positive moves right, negative left, the smaller explodes on contact. What survives?', options: ['[10, 2]', '[−5]', '[10, 2, −5]', '[10]'], answer: 3, why: '−5 destroys 2, then hits 10 and is destroyed itself.', level: 'hard' },
      { q: 'Sliding-window maximum over n items: at most how many pops (front and back together) happen in total?', options: ['n · k', 'n', 'k', 'n log k'], answer: 1, why: 'Each index is pushed once, so it can be popped at most once.', level: 'hard' }
    ],
    interview: [
      { q: 'When would you choose a stack over a queue, and what are the classic problems for each?', level: 'easy', points: [['Stack is last in, first out; queue is first in, first out', ['lifo', 'fifo', 'last in', 'first in']], ['Stack: brackets, undo, expression evaluation, DFS', ['bracket', 'undo', 'expression', 'dfs', 'depth']], ['Queue: BFS, scheduling, streams in order', ['bfs', 'breadth', 'schedul', 'order of arrival']], ['In Python use a list for a stack and deque for a queue', ['deque', 'list', 'append', 'popleft']]], model: 'A stack is last in, first out, so I use it when the most recent item must be handled first: matching brackets, evaluating expressions, undo history and depth-first search. A queue is first in, first out, which suits breadth-first search, task scheduling and processing events in arrival order. In Python a plain list works as a stack with append and pop, both constant time. For a queue I use collections.deque with popleft, because pop zero on a list is linear time since it shifts everything.' },
      { q: 'Explain the monotonic stack with the "next greater element" problem, and why it is O(n).', level: 'medium', points: [['Keep a stack of indexes whose answers are still unknown, in decreasing order of value', ['index', 'decreasing', 'monotonic', 'unknown', 'waiting']], ['A new bigger value pops smaller ones and resolves their answers', ['pop', 'resolve', 'bigger', 'greater', 'answer']], ['Then push the current index', ['push', 'append']], ['Each item is pushed once and popped once, so O(n)', ['once', 'o(n)', 'linear', '2n']], ['Items left on the stack have no greater element', ['left', 'remain', 'no greater', 'zero', '-1']]], model: 'I keep a stack of indexes of items still waiting for a bigger value, so their values are in decreasing order from bottom to top. When a new value arrives, I pop every index whose value is smaller; the new value is the answer for each of them. Then I push the new index. Whatever is left at the end has no greater element. The while loop inside the for loop looks quadratic, but each index is pushed once and popped at most once, so the total work is at most two n, which is linear.' },
      { q: 'Walk me through sliding window maximum using a deque. Why not just take max() of each window?', level: 'medium', points: [['Taking max of each window costs O(n·k)', ['o(n·k)', 'o(nk)', 'n * k', 'n*k', 'k each', 'recompute']], ['Deque of indexes with values in decreasing order', ['decreasing', 'index', 'indexes', 'deque']], ['Pop from the back while the new value is bigger or equal', ['back', 'pop', 'smaller', 'bigger']], ['Pop from the front when it leaves the window', ['front', 'expire', 'leaves', 'out of the window', 'popleft']], ['The front is the maximum; O(n) total', ['front', 'maximum', 'o(n)', 'linear']]], model: 'Recomputing max for every window costs about n times k, which is too slow for big inputs. Instead I keep a deque of indexes whose values are in decreasing order. For each new item I pop smaller or equal values from the back, because they can never be a maximum while the new item is in the window. Then I push the new index. If the front index has left the window, I pop it from the front. The front of the deque is always the current maximum. Each index enters and leaves once, so the whole run is linear.' },
      { q: 'Describe how you would solve the largest rectangle in a histogram. What are the complexity and the common mistakes?', level: 'hard', points: [['Brute force expands from each bar, O(n²)', ['o(n^2)', 'o(n²)', 'quadratic', 'expand', 'each bar']], ['Stack of increasing heights; a shorter bar pops taller ones', ['stack', 'increasing', 'shorter', 'pop']], ['Width is from the new left boundary to the current index', ['width', 'left boundary', 'start index', 'i -']], ['Sentinel zero or a final flush pops what is left', ['sentinel', 'flush', 'zero', 'remaining', 'end']], ['O(n) time and O(n) space; mistakes with equal heights and off-by-one widths', ['o(n)', 'linear', 'equal', 'off-by-one', 'off by one', 'width']]], model: 'The brute force expands left and right from every bar, which is quadratic. Instead I keep a stack of bars with increasing heights. When a shorter bar arrives, I pop each taller bar, compute its area using its height and the width from where it could start to the current index, and the new bar inherits the start of the last bar popped. I add a bar of height zero at the end to flush the stack. It is linear time and linear space. The mistakes I watch for are the width off by one and mishandling equal heights.' },
      { q: 'How do you check whether a string of brackets is balanced?', level: 'easy', points: [['Push every opening bracket', ['push', 'open']], ['On a closer, the top must be the matching opener; pop it', ['closer', 'closing', 'top', 'match', 'pop']], ['Fail on an empty stack or a mismatch', ['empty', 'mismatch', 'false']], ['Valid only if the stack is empty at the end', ['end', 'empty at the end', 'left over']], ['O(n) time, O(n) space', ['o(n)', 'linear']]], model: 'Brackets nest, so the one that must close next is always the most recently opened: that is a stack. I push every opening bracket. When I meet a closing bracket, the stack must not be empty and its top must be the matching opener, which I pop; otherwise I return false straight away. At the end the string is valid only if the stack is empty, because anything left was never closed. A map from each closer to its opener keeps the code short. Each character is pushed or popped once, so it is linear time and up to linear space.' },
      { q: 'Why do Python programmers use collections.deque for a queue instead of a list?', level: 'easy', points: [['list.pop(0) shifts every remaining item: O(n)', ['shift', 'pop(0)', 'o(n)']], ['deque.popleft and append are O(1)', ['popleft', 'o(1)', 'constant']], ['A queue of n items with pop(0) costs O(n squared) overall', ['n squared', 'o(n^2)', 'o(n²)', 'quadratic']], ['Used for BFS and recent-event windows', ['bfs', 'breadth', 'window', 'recent']]], model: 'A list is a dynamic array, so removing the first item with pop zero shifts every other element one place left, which is linear time. If a breadth-first search pops a hundred thousand items that way, the total cost becomes quadratic. A deque is built for both ends: append on the right and popleft on the left are constant time. So for any first-in, first-out use, such as breadth-first search, a task queue or a window of recent events, I use a deque. For a stack a plain list is fine, because append and pop work at the end.' },
      { q: 'Design a stack that returns its minimum in O(1).', level: 'medium', points: [['Keep a second stack of running minimums', ['second stack', 'two stacks', 'min stack', 'auxiliary']], ['On push, store the smaller of the new value and the current minimum', ['smaller', 'min(', 'current minimum']], ['On pop, pop both stacks together', ['pop both', 'together', 'both stacks']], ['All operations O(1), O(n) extra space', ['o(1)', 'o(n)', 'space']], ['A single variable fails once the minimum is popped', ['single variable', 'one variable', 'next minimum']]], model: 'Scanning for the minimum would be linear, so I keep a second stack alongside the main one. Each entry of the second stack is the minimum of everything at or below that height. On push I append the value to the main stack and the smaller of the value and the current minimum to the second stack. On pop I pop both. get_min just reads the top of the second stack, so every operation is constant time, at the cost of linear extra space. A single minimum variable is not enough, because once the minimum is popped you would not know the next one.' },
      { q: 'Walk me through evaluating an expression in reverse Polish notation.', level: 'medium', points: [['Read tokens left to right', ['token', 'left to right']], ['Push numbers onto a stack', ['push', 'number', 'operand']], ['On an operator, pop the right operand then the left, apply, push the result', ['pop', 'operator', 'right operand', 'second', 'order']], ['Watch operand order for minus and divide, and truncation toward zero', ['order', 'minus', 'divide', 'division', 'trunc']], ['The final stack holds one value; O(n) time', ['one value', 'final', 'o(n)']]], model: 'I read the tokens from left to right. Numbers are pushed onto a stack. When I meet an operator, I pop twice: the first pop is the right operand and the second is the left one, which matters for subtraction and division. I apply the operator and push the result. If the problem says division truncates toward zero, I use int of a divided by b rather than floor division, because floor rounds negative results down. At the end exactly one value should remain, and that is the answer. Each token is handled once, so it is linear time and space.' },
      { q: 'Implement a queue using two stacks and explain the amortised cost.', level: 'hard', points: [['Push into an in-stack', ['in-stack', 'in stack', 'inbox', 'first stack']], ['Pop from an out-stack; refill it only when it is empty by moving everything across', ['out-stack', 'out stack', 'outbox', 'refill', 'empty', 'move']], ['Moving reverses the order, so the oldest item ends on top', ['reverse', 'oldest', 'order']], ['Each item is moved at most once, so amortised O(1)', ['amortis', 'amortiz', 'once', 'o(1)']], ['A single pop can still cost O(n)', ['worst case', 'single', 'o(n)']]], model: 'I keep two stacks, in and out. Push always appends to in. Pop takes from out; if out is empty, I first move every item from in to out, which reverses them so the oldest item ends on top. The key is that I refill only when out is empty, so each item is moved from in to out exactly once in its life. Every item is therefore pushed twice and popped twice in total, which makes each operation constant time amortised. A single pop that triggers a refill can still take linear time, so if strict per-operation bounds matter I would say so.' },
      { q: 'How would you compute trapped rain water between bars, and how does a stack solution compare with two pointers?', level: 'hard', points: [['Water at a bar is min(max left, max right) minus its height', ['min', 'max left', 'max right', 'height']], ['Stack approach: keep decreasing bars; a taller bar closes a basin and fills it layer by layer', ['stack', 'decreasing', 'basin', 'layer', 'pop']], ['Two pointers: move the side with the lower max and add its water', ['two pointers', 'lower', 'left max', 'right max']], ['Both O(n) time; two pointers use O(1) space', ['o(n)', 'o(1)', 'space']], ['Example [0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1] holds 6', ['6', 'six', 'example']]], model: 'Each bar holds water up to the lower of the tallest bar to its left and the tallest to its right, minus its own height. With a stack, I keep indexes of bars in decreasing height. When a taller bar arrives, it closes a basin: I pop the bottom, and the water above it is the distance between the new bar and the bar now on top, times the lower of their heights minus the bottom height. With two pointers I move inward from the side whose running maximum is lower, because that maximum already bounds the water there. Both are linear; two pointers need only constant space. The classic example holds 6 units.' }
    ]
  },
  {
    id: 'pat-search', title: 'Pattern: binary search', group: 'coding',
    uses: [
      'Databases and search indexes keep keys in sorted order and use binary search (or B-tree descent) to find a row among billions in a few dozen steps',
      'Release engineering tools such as automated bisect find the first bad build or commit by testing the middle of the range, halving it each time'
    ],
    tasks: [
      {
        id: 'cb-search-insert', title: 'Where does it belong?', level: 'easy',
        prompt: `Write \`insert_position(nums, target)\` for a list sorted in ascending order without duplicates. Return the index of \`target\` if it is present, or the index where it would have to be inserted to keep the list sorted.

- Input: a sorted list of integers, length 0 to 100,000, and an integer target.
- Output: an index from 0 to \`len(nums)\`.
- Use binary search: O(log n) time.

Example: \`insert_position([1, 3, 5, 6], 2)\` is \`1\`.`,
        starter: R`def insert_position(nums, target):
    # your code here
    pass

print(insert_position([1, 3, 5, 6], 2))  # 1
`,
        solution: R`def insert_position(nums, target):
    lo, hi = 0, len(nums)
    while lo < hi:
        mid = (lo + hi) // 2
        if nums[mid] < target:
            lo = mid + 1
        else:
            hi = mid
    return lo
`,
        tests: [
          { name: 'Example', code: R`assert insert_position([1, 3, 5, 6], 2) == 1, '2 belongs between 1 and 3, at index 1'` },
          { name: 'Present', code: R`assert insert_position([1, 3, 5, 6], 5) == 2, '5 is at index 2'` },
          { name: 'After the end', code: R`assert insert_position([1, 3, 5, 6], 7) == 4, 'A value larger than all goes at len(nums)'` },
          { name: 'Before the start', code: R`assert insert_position([1, 3, 5, 6], 0) == 0, 'A value smaller than all goes at index 0'` },
          { name: 'Empty list', code: R`assert insert_position([], 3) == 0, 'In an empty list the position is 0'` }
        ]
      },
      {
        id: 'cb-int-sqrt', title: 'Integer square root', level: 'easy',
        prompt: `Write \`isqrt(n)\` that returns the largest integer \`r\` with \`r * r <= n\`, without using \`math.sqrt\`, \`math.isqrt\`, \`**0.5\` or any library root function.

- Input: an integer \`n\` from 0 to \`10**18\`.
- Output: the integer \`r\`.
- Use binary search on the answer: O(log n) time. Counting up one by one will never finish for large \`n\`.

Example: \`isqrt(8)\` is \`2\`.`,
        starter: R`def isqrt(n):
    # your code here
    pass

print(isqrt(8))  # 2
`,
        solution: R`def isqrt(n):
    lo, hi = 0, n
    while lo < hi:
        mid = (lo + hi + 1) // 2
        if mid * mid <= n:
            lo = mid
        else:
            hi = mid - 1
    return lo
`,
        tests: [
          { name: 'Example', code: R`assert isqrt(8) == 2, '2 * 2 = 4 <= 8 and 3 * 3 = 9 > 8'` },
          { name: 'Perfect square', code: R`assert isqrt(16) == 4, '4 * 4 = 16'` },
          { name: 'Zero and one', code: R`assert isqrt(0) == 0 and isqrt(1) == 1, 'Check the smallest inputs'` },
          { name: 'Large perfect square', code: R`assert isqrt(10**18) == 10**9, 'The root of 10**18 is 10**9'` },
          { name: 'Just below a square', code: R`assert isqrt(10**18 - 1) == 10**9 - 1, 'One less than a perfect square rounds down'` }
        ]
      },
      {
        id: 'cb-first-last', title: 'First and last position', level: 'medium',
        prompt: `Write \`find_range(nums, target)\` for a list sorted in ascending order that may contain duplicates. Return \`[first, last]\`, the first and last index of \`target\`, or \`[-1, -1]\` if it is absent.

- Input: a sorted list of integers, length 0 to 100,000, and a target.
- Output: a list of two integers.
- Use two binary searches: O(log n) time.

Example: \`find_range([5, 7, 7, 8, 8, 10], 8)\` is \`[3, 4]\`.`,
        starter: R`def find_range(nums, target):
    # your code here
    pass

print(find_range([5, 7, 7, 8, 8, 10], 8))  # [3, 4]
`,
        solution: R`def find_range(nums, target):
    def lower(x):
        lo, hi = 0, len(nums)
        while lo < hi:
            mid = (lo + hi) // 2
            if nums[mid] < x:
                lo = mid + 1
            else:
                hi = mid
        return lo
    first = lower(target)
    if first == len(nums) or nums[first] != target:
        return [-1, -1]
    return [first, lower(target + 1) - 1]
`,
        tests: [
          { name: 'Example', code: R`assert find_range([5, 7, 7, 8, 8, 10], 8) == [3, 4], '8 occupies indexes 3 and 4'` },
          { name: 'Absent', code: R`assert find_range([5, 7, 7, 8, 8, 10], 6) == [-1, -1], '6 is not in the list'` },
          { name: 'Empty list', code: R`assert find_range([], 0) == [-1, -1], 'Nothing to find in an empty list'` },
          { name: 'All the same', code: R`assert find_range([2, 2, 2], 2) == [0, 2], 'The range covers the whole list'` },
          { name: 'Single value', code: R`assert find_range([1], 1) == [0, 0] and find_range([1], 2) == [-1, -1], 'One-element lists'` }
        ]
      },
      {
        id: 'cb-rotated-search', title: 'Search a rotated list', level: 'medium',
        prompt: `A list of distinct integers that was sorted in ascending order has been rotated at an unknown position (for example \`[0, 1, 2, 4, 5, 6, 7]\` became \`[4, 5, 6, 7, 0, 1, 2]\`).

Write \`search_rotated(nums, target)\` that returns the index of \`target\`, or \`-1\` if it is absent.

- Input: a rotated list of distinct integers, length 1 to 100,000, and a target.
- Output: an index or \`-1\`.
- Use binary search: O(log n) time.

Example: \`search_rotated([4, 5, 6, 7, 0, 1, 2], 0)\` is \`4\`.`,
        starter: R`def search_rotated(nums, target):
    # your code here
    pass

print(search_rotated([4, 5, 6, 7, 0, 1, 2], 0))  # 4
`,
        solution: R`def search_rotated(nums, target):
    lo, hi = 0, len(nums) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if nums[mid] == target:
            return mid
        if nums[lo] <= nums[mid]:
            if nums[lo] <= target < nums[mid]:
                hi = mid - 1
            else:
                lo = mid + 1
        else:
            if nums[mid] < target <= nums[hi]:
                lo = mid + 1
            else:
                hi = mid - 1
    return -1
`,
        tests: [
          { name: 'Example', code: R`assert search_rotated([4, 5, 6, 7, 0, 1, 2], 0) == 4, '0 is at index 4'` },
          { name: 'Absent', code: R`assert search_rotated([4, 5, 6, 7, 0, 1, 2], 3) == -1, '3 is not in the list'` },
          { name: 'Target in the left part', code: R`assert search_rotated([4, 5, 6, 7, 0, 1, 2], 5) == 1, '5 is at index 1'` },
          { name: 'Single element', code: R`assert search_rotated([1], 0) == -1 and search_rotated([1], 1) == 0, 'One-element lists'` },
          { name: 'Two elements', code: R`assert search_rotated([3, 1], 1) == 1 and search_rotated([3, 1], 3) == 0, 'With two elements the left half can be a single item'` }
        ]
      },
      {
        id: 'cb-split-array', title: 'Split to minimise the largest part', level: 'hard',
        prompt: `Write \`min_largest_sum(nums, m)\` that splits \`nums\` into exactly \`m\` non-empty contiguous parts so that the largest part sum is as small as possible, and returns that smallest possible largest sum.

- Input: a list of positive integers, length 1 to 100,000, and \`m\` with \`1 <= m <= len(nums)\`.
- Output: the minimised largest sum.
- Binary search on the answer, with a greedy check that counts parts: O(n log(sum)). A hidden test uses 100,000 numbers, so trying every possible answer one by one will time out.

Example: \`min_largest_sum([7, 2, 5, 10, 8], 2)\` is \`18\` (parts \`[7, 2, 5]\` and \`[10, 8]\`).`,
        starter: R`def min_largest_sum(nums, m):
    # your code here
    pass

print(min_largest_sum([7, 2, 5, 10, 8], 2))  # 18
`,
        solution: R`def min_largest_sum(nums, m):
    def parts_needed(limit):
        parts, current = 1, 0
        for x in nums:
            if current + x > limit:
                parts += 1
                current = x
            else:
                current += x
        return parts
    lo, hi = max(nums), sum(nums)
    while lo < hi:
        mid = (lo + hi) // 2
        if parts_needed(mid) <= m:
            hi = mid
        else:
            lo = mid + 1
    return lo
`,
        tests: [
          { name: 'Example', code: R`assert min_largest_sum([7, 2, 5, 10, 8], 2) == 18, 'Best split is [7,2,5] and [10,8], largest sum 18'` },
          { name: 'Increasing', code: R`assert min_largest_sum([1, 2, 3, 4, 5], 2) == 9, 'Best split is [1,2,3] and [4,5], largest sum 9'` },
          { name: 'One part per item', code: R`assert min_largest_sum([1, 4, 4], 3) == 4, 'Each item alone: the largest is 4'` },
          { name: 'One part', code: R`assert min_largest_sum([5], 1) == 5 and min_largest_sum([3, 4, 5], 1) == 12, 'A single part is the total'` },
          { name: 'Large input (100,000 numbers)', code: R`assert min_largest_sum([1] * 100000, 2) == 50000, 'Two equal halves of 50,000'` }
        ]
      },
      {
        id: 'cb-kth-pair-distance', title: 'K-th smallest pair distance', level: 'hard',
        prompt: `The distance of a pair of positions \`i < j\` is \`abs(nums[i] - nums[j])\`. Write \`kth_distance(nums, k)\` that returns the \`k\`-th smallest distance among all pairs (counting from 1, and counting equal distances separately).

- Input: a list of integers, length 2 to 20,000, and \`k\` with \`1 <= k <= n * (n - 1) / 2\`.
- Output: the k-th smallest distance.
- Sort, then binary search on the distance and count pairs with two pointers: O(n log n + n log(range)). A hidden test uses 20,000 numbers (about 200 million pairs), so listing all distances will fail.

Example: \`kth_distance([1, 3, 1], 2)\` is \`2\` (the distances are 0, 2, 2).`,
        starter: R`def kth_distance(nums, k):
    # your code here
    pass

print(kth_distance([1, 3, 1], 2))  # 2
`,
        solution: R`def kth_distance(nums, k):
    a = sorted(nums)
    n = len(a)

    def pairs_within(d):
        count = 0
        left = 0
        for right in range(n):
            while a[right] - a[left] > d:
                left += 1
            count += right - left
        return count

    lo, hi = 0, a[-1] - a[0]
    while lo < hi:
        mid = (lo + hi) // 2
        if pairs_within(mid) >= k:
            hi = mid
        else:
            lo = mid + 1
    return lo
`,
        tests: [
          { name: 'Example', code: R`assert kth_distance([1, 3, 1], 2) == 2, 'Distances are 0, 2, 2; the second is 2'` },
          { name: 'Smallest', code: R`assert kth_distance([1, 3, 1], 1) == 0, 'The smallest distance is 0 (the two 1s)'` },
          { name: 'Wide gaps', code: R`assert kth_distance([1, 6, 1], 3) == 5, 'Distances are 0, 5, 5; the third is 5'` },
          { name: 'Longer list', code: R`assert kth_distance([9, 10, 7, 10, 6, 1, 5, 4, 9, 8], 18) == 2, 'Expected 2'` },
          { name: 'Large input (20,000 numbers)', code: R`nums = list(range(20000))
assert kth_distance(nums, 19999) == 1 and kth_distance(nums, 20000) == 2, 'There are 19,999 pairs at distance 1, so the 20,000th pair has distance 2'` }
        ]
      }
    ],
    quiz: [
      { q: 'Binary search needs the data (or the property being tested) to be…', options: ['Unique', 'Sorted or monotonic', 'Numeric', 'Stored in a dict'], answer: 1, why: 'Discarding half the range is only valid when the test changes from false to true once.', level: 'easy' },
      { q: 'What is the time complexity of binary search on n sorted items?', options: ['O(n)', 'O(log n)', 'O(n log n)', 'O(1)'], answer: 1, why: 'The range halves on every step.', level: 'easy' },
      { q: 'About how many steps does binary search need for 1,000,000 sorted items?', options: ['About 20', 'About 1,000', 'About 500,000', 'About 100'], answer: 0, why: 'log2 of a million is just under 20.', level: 'easy' },
      { q: 'What does bisect_left(a, x) return for a sorted list a?', options: ['The index of the last x', 'The first index where x could be inserted while keeping order', 'The number of items larger than x', 'Always -1 when x is absent'], answer: 1, why: 'It is the lower bound: the first position whose value is at least x.', level: 'easy' },
      { q: 'In "while lo < hi: mid = (lo + hi) // 2; if ok(mid): hi = mid else: lo = mid + 1", why is it lo = mid + 1 and not lo = mid?', options: ['Style only', 'lo = mid could loop forever when hi = lo + 1', 'It makes the answer larger', 'Python forbids lo = mid'], answer: 1, why: 'With mid rounded down, lo = mid would never advance when the range has two items.', level: 'medium' },
      { q: 'Which problem is solved by binary searching on the answer?', options: ['Smallest capacity so that all packages ship in D days', 'Count how many words in a text are longer than D', 'Find the D-th largest value in an unsorted list', 'Find all duplicate values in a list of length D'], answer: 0, why: 'Feasibility is monotonic: if a capacity works, every larger one works too.', level: 'medium' },
      { q: 'How do you find the first occurrence of x in a sorted list with duplicates?', options: ['Binary search for any x, then walk left one by one', 'Use the lower bound: first index with value at least x', 'Sort again', 'Use a hash set'], answer: 1, why: 'Walking left is O(n) in the worst case; the lower bound stays O(log n).', level: 'medium' },
      { q: 'In a rotated sorted list (distinct values), how do you decide which half of [lo, hi] is sorted?', options: ['Compare nums[lo] with nums[mid]', 'Compare nums[mid] with the target', 'Always the left half', 'Count the items'], answer: 0, why: 'If nums[lo] <= nums[mid], the left part has no rotation point inside it.', level: 'medium' },
      { q: 'Why do Java and C++ programmers write lo + (hi - lo) / 2 instead of (lo + hi) / 2?', options: ['It is faster', 'lo + hi can overflow a fixed-size integer', 'It rounds up', 'It avoids negative numbers'], answer: 1, why: 'Python integers do not overflow, but the safe form is a good habit.', level: 'hard' },
      { q: 'Binary search on the answer where each feasibility check is O(n) and the answer lies in a range of size R. Total cost?', options: ['O(n)', 'O(n log R)', 'O(R)', 'O(n · R)'], answer: 1, why: 'There are about log R checks, each costing O(n).', level: 'hard' },
      { q: 'You binary search on the answer but your feasibility function is not monotonic (true, false, true as the value grows). What happens?', options: ['It still works, as long as the bounds are right', 'It may return a wrong answer, since discarding half is invalid', 'It still finds the answer but takes O(n²) time', 'It raises an exception at the first false result'], answer: 1, why: 'The halving logic assumes one switch from false to true.', level: 'hard' },
      { q: 'For the k-th smallest pair distance, why is binary search on the distance better than listing all pair distances?', options: ['There are O(n²) pairs, but counting pairs within d is O(n)', 'Pair distances come out already sorted', 'It needs no sorting of the input at all', 'It lists the pairs, but in sorted order'], answer: 0, why: 'You never build the O(n²) list; you only count how many pairs have distance at most d.', level: 'hard' },
      { q: 'In [1, 3, 5, 7, 9], a search for 7 starts with lo = 0 and hi = 4. Which index is probed first?', options: ['Index 3', 'Index 2', 'Index 0', 'Index 4'], answer: 1, why: '(0 + 4) // 2 = 2.', level: 'easy' },
      { q: 'What does bisect_right(a, x) return for a sorted list a?', options: ['The index of the first item equal to x', 'The number of items below x', 'The index just after the last item equal to x', 'True if x is in a'], answer: 2, why: 'It is the insert position that keeps equal items to the left.', level: 'easy' },
      { q: 'At most about how many halvings does binary search need on 1,024 items?', options: ['10', '32', '512', '100'], answer: 0, why: '2¹⁰ = 1,024.', level: 'easy' },
      { q: 'Which sequence of test results can binary search use to find a boundary?', options: ['true, false, true, false', 'false, true, false, true', 'true, true, false, true', 'false, false, false, true, true'], answer: 3, why: 'The answer must change only once as the value grows.', level: 'easy' },
      { q: 'Which standard Python module performs binary search on a sorted list?', options: ['heapq', 'bisect', 'itertools', 'collections'], answer: 1, why: 'bisect_left and bisect_right return insert positions in O(log n).', level: 'easy' },
      { q: 'Why is binary search a poor fit for a linked list?', options: ['A linked list cannot be kept sorted', 'Comparing linked nodes is slower than values', 'Reaching the middle takes O(n) steps', 'Recursion on linked lists overflows the stack'], answer: 2, why: 'Binary search needs O(1) access to the middle element.', level: 'easy' },
      { q: 'What is the integer square root of 30 (the largest x with x² ≤ 30)?', options: ['6', '5', '4', '15'], answer: 1, why: '5² = 25 ≤ 30 and 6² = 36 > 30.', level: 'medium' },
      { q: 'For a = [1, 2, 2, 2, 3], what are bisect_left(a, 2) and bisect_right(a, 2)?', options: ['1 and 4', '1 and 3', '2 and 4', '0 and 4'], answer: 0, why: 'The 2s occupy indexes 1, 2 and 3, so the left edge is 1 and the right edge is 4.', level: 'medium' },
      { q: 'Finding the minimum of a rotated sorted list, nums[mid] > nums[hi]. Where is the minimum?', options: ['At mid, so return it', 'Left of mid, so hi = mid', 'At hi, so return it', 'Right of mid, so lo = mid + 1'], answer: 3, why: 'The drop from large to small values must lie between mid and hi.', level: 'medium' },
      { q: 'Piles [30, 11, 23, 4, 20] must be eaten within h = 6 hours. What is the minimum speed?', options: ['20', '30', '23', '24'], answer: 2, why: 'At 23 the hours are 2 + 1 + 1 + 1 + 1 = 6; at 22 the pile of 23 needs 2 hours, giving 7.', level: 'medium' },
      { q: 'What is the search range for "smallest divisor d such that the sum of ceil(x / d) is at most the threshold"?', options: ['1 to max(nums)', '0 to len(nums)', 'min(nums) to sum(nums)', '1 to the threshold'], answer: 0, why: 'At d = max(nums) every term is 1, the smallest possible sum.', level: 'medium' },
      { q: 'How do you count the occurrences of x in a sorted list in O(log n)?', options: ['Find x, then walk both ways', 'bisect_right(a, x) − bisect_left(a, x)', 'a.count(x)', 'len(set(a))'], answer: 1, why: 'Two binary searches give both edges of the block of x values.', level: 'medium' },
      { q: 'Median of two sorted arrays in O(log(min(m, n))): what is binary searched?', options: ['The median value itself in the merged list', 'The larger array', 'How many items the shorter array contributes to the left half', 'The sum of both arrays'], answer: 2, why: 'Choosing the split in the shorter array fixes the split in the other, and the check is O(1).', level: 'hard' },
      { q: 'Each feasibility check is O(n) and the answer lies between 1 and 10⁹. About how many checks are needed?', options: ['30', '10⁹', '1,000', '9'], answer: 0, why: 'log₂(10⁹) ≈ 30.', level: 'hard' },
      { q: 'Rotated sorted list with duplicates, such as [1, 1, 1, 0, 1]. Why can the search degrade to O(n)?', options: ['Equal values make the comparisons slower', 'The duplicates must be removed first, in O(n)', 'Equal ends and middle hide the sorted half, so you shrink by one', 'Both halves must be searched at every step'], answer: 2, why: 'Many equal values remove the information that halving relies on.', level: 'hard' },
      { q: 'A loop finds the LAST x with ok(x): while lo < hi: mid = (lo + hi + 1) // 2; if ok(mid): lo = mid else: hi = mid − 1. Why the + 1?', options: ['So the search also works on negative numbers', 'So mid rounds up and lo = mid makes progress', 'So index 0 is never probed by mistake', 'So the loop finds the first x instead'], answer: 1, why: 'With rounding down, mid would equal lo and the loop would never end.', level: 'hard' },
      { q: 'The rule "if nums[mid] < nums[mid + 1]: lo = mid + 1 else: hi = mid" runs on [1, 2, 1, 3, 5, 6, 4]. Which index does it return?', options: ['1', '6', '3', '5'], answer: 3, why: 'mid = 3 rises to 5, so lo = 4; mid = 5 has 6 > 4, so hi = 5; mid = 4 rises, so lo = 5.', level: 'hard' },
      { q: 'A sorted array of unknown length can only be read with get(i). How do you search it?', options: ['Read every item first to learn the length', 'Double hi until get(hi) ≥ target, then search', 'Step hi forward by 1,000 until it passes target', 'Guess a length of 2³¹ and search from the middle'], answer: 1, why: 'Doubling finds a bracket in O(log p) steps, where p is the target’s position.', level: 'hard' }
    ],
    interview: [
      { q: 'Explain binary search and the invariant you keep so that you avoid off-by-one errors.', level: 'easy', points: [['Needs sorted or monotonic data', ['sorted', 'monotonic', 'order']], ['Halve the range by comparing the middle', ['half', 'middle', 'mid', 'halving']], ['State an invariant such as the answer lies in lo to hi', ['invariant', 'answer lies', 'range', 'lo and hi', 'inclusive', 'exclusive']], ['O(log n) time, O(1) space', ['o(log n)', 'log n', 'logarithmic']], ['Move lo to mid + 1 so the loop always progresses', ['mid + 1', 'mid+1', 'progress', 'infinite']]], model: 'Binary search needs sorted or monotonic data. I compare the middle with the target and throw away the half that cannot contain the answer, which gives O of log n time and constant space. To avoid off-by-one errors I decide the invariant first, for example that the answer lies in the half-open range from lo to hi, and I keep it true. When I discard the middle I move lo to mid plus one, so the range always shrinks and the loop cannot run forever. Then I test with an empty list, one item, and a target below and above everything.' },
      { q: 'What does "binary search on the answer" mean? Use shipping packages within D days as an example.', level: 'medium', points: [['Search over possible answers, not over array positions', ['possible answers', 'answer space', 'range of answers', 'not the array']], ['Needs a feasibility check that is monotonic', ['monotonic', 'feasible', 'check', 'larger capacity']], ['Bounds: largest item to total weight', ['largest', 'maximum item', 'sum', 'total']], ['Check greedily in O(n); total O(n log range)', ['greedy', 'o(n)', 'log']]], model: 'Instead of searching an array, I search the range of possible answers. For shipping, the capacity is at least the heaviest package and at most the total weight. For a given capacity I can check in linear time, greedily, whether the packages fit in D days. If a capacity works, any larger one works too, so feasibility is monotonic and I can binary search for the smallest capacity that works. If it works I move hi to mid, otherwise lo to mid plus one. The total cost is O of n times log of the range.' },
      { q: 'How would you search for a value in a rotated sorted array, and what are the edge cases?', level: 'medium', points: [['At least one half around mid is sorted', ['one half', 'sorted half', 'one side']], ['Compare lo and mid to find which half is sorted', ['nums[lo]', 'compare', 'lo and mid', 'left half']], ['Check if the target lies in the sorted half, else go to the other', ['range', 'lies', 'within', 'other half']], ['O(log n); duplicates can force O(n)', ['o(log n)', 'duplicate', 'worst case']], ['Edge cases: single or two elements, not rotated', ['single', 'two element', 'not rotated', 'one element']]], model: 'After picking the middle, at least one half is still sorted. I compare the value at lo with the value at mid to see which half that is. If the target lies inside the range of the sorted half, I search it, otherwise I search the other half. That gives O of log n time. With duplicates I cannot always tell which half is sorted, so the worst case becomes linear. I check edge cases: one element, two elements where the left half is a single item, and a list that is not rotated at all.' },
      { q: 'You are given a monotonic condition that is expensive to evaluate and an unbounded or very large range. How do you find the boundary, and what are the trade-offs?', level: 'hard', points: [['Binary search the boundary: halve the range each time', ['binary search', 'halve', 'boundary', 'bisect']], ['If the upper bound is unknown, double until the condition flips', ['double', 'exponential', 'galloping', 'unbounded']], ['Number of expensive calls is about log of the range', ['log', 'few calls', 'number of calls']], ['Needs a monotonic condition; otherwise it can miss the answer', ['monotonic', 'wrong answer', 'not monotonic']], ['Cache or cheapen the check; consider early exit', ['cache', 'memo', 'early', 'cheap']]], model: 'I binary search the boundary where the condition flips, which needs only about log of the range evaluations, a big win when each one is expensive, like building and testing a commit. If there is no upper bound, I first double the probe point until the condition flips, which is exponential search, then binary search inside that range. The key assumption is monotonicity; if the condition is not monotonic, discarding half can hide the answer. To lower cost I cache results and make the check exit early when it already knows the outcome.' },
      { q: 'What does binary search require, and what does it cost?', level: 'easy', points: [['Sorted data or a monotonic yes/no condition', ['sorted', 'monoton', 'order']], ['Random access to the middle element', ['random access', 'index', 'middle']], ['Each comparison discards half the range', ['half', 'halv', 'discard']], ['O(log n) time; about 20 steps for a million items', ['log n', 'o(log', '20']], ['O(1) extra space when iterative', ['o(1)', 'iterative', 'space']]], model: 'Binary search needs order: either a sorted array, or more generally a yes or no condition that flips only once as the value grows. It also needs cheap random access, so I can read the middle element in constant time; that is why it suits arrays and not linked lists. Each comparison discards half of the remaining candidates, so the cost is logarithmic: a million items take about 20 steps. Written as a loop it needs only a couple of indexes, so constant extra space. The same idea works on a range of possible answers instead of an array.' },
      { q: 'How do you find the position where a value should be inserted into a sorted list?', level: 'easy', points: [['This is the lower bound: the first index with a[i] >= x', ['lower bound', 'first index', 'bisect_left', '>=']], ['Half-open range lo = 0, hi = len(a)', ['len(a)', 'half-open', 'hi = n', 'length']], ['If a[mid] < x then lo = mid + 1, else hi = mid', ['mid + 1', 'hi = mid']], ['Stop when lo == hi and return lo; works even if x is absent or larger than all items', ['lo == hi', 'return lo', 'absent', 'end']]], model: 'The insert position is the lower bound: the first index whose value is at least x. I use a half-open range, lo equals zero and hi equals the length, because the answer can be the end of the list. While lo is less than hi, I take mid; if a of mid is less than x, the answer is to the right, so lo becomes mid plus one, otherwise mid itself could be the answer, so hi becomes mid. When they meet, lo is the answer. It handles values smaller than everything, larger than everything and duplicates, and Python’s bisect_left does exactly this.' },
      { q: 'Find the first and last positions of a target in a sorted array with duplicates.', level: 'medium', points: [['Two binary searches, not find-then-walk', ['two binary', 'twice', 'two searches']], ['First position: lower bound of the target', ['lower bound', 'bisect_left', 'first']], ['Last position: lower bound of target + 1, minus one (or bisect_right − 1)', ['bisect_right', 'upper bound', 'target + 1', 'minus one']], ['Check the target is present, else return [-1, -1]', ['-1', 'not present', 'absent', 'missing']], ['O(log n); walking would be O(n) when most items equal the target', ['o(log', 'log n', 'o(n)', 'walk']]], model: 'Finding one copy and walking left and right is linear in the worst case, for example when almost every item equals the target. Instead I run two binary searches. The first position is the lower bound of the target. The last position is the lower bound of target plus one, or the upper bound, minus one. If the first position is past the end or does not hold the target, I return minus one twice. Both searches are logarithmic, so the whole thing is O(log n) with constant space, and it gives the count of the target for free.' },
      { q: 'How do you find the minimum of a rotated sorted array of distinct values?', level: 'medium', points: [['Compare nums[mid] with nums[hi]', ['nums[hi]', 'hi', 'right end', 'compare']], ['If nums[mid] > nums[hi], the minimum is right of mid: lo = mid + 1', ['mid + 1', 'right of mid', 'greater']], ['Otherwise it is at mid or to its left: hi = mid', ['hi = mid', 'left', 'at mid']], ['Stop when lo == hi; O(log n)', ['lo == hi', 'o(log', 'log n']], ['Duplicates break it: shrink hi by one when equal, worst case O(n)', ['duplicate', 'equal', 'o(n)']]], model: 'I compare the middle element with the last element of the current range. If nums of mid is greater than nums of hi, the rotation point, which is where the minimum sits, must be to the right of mid, so lo becomes mid plus one. Otherwise the stretch from mid to hi is sorted, so the minimum is at mid or to its left, and hi becomes mid. When lo equals hi I return that element. It takes logarithmic time. If duplicates are allowed, equal values hide which side is sorted, so I decrement hi by one in that case, and the worst case becomes linear.' },
      { q: 'Explain how to find the median of two sorted arrays in logarithmic time.', level: 'hard', points: [['Partition both arrays so the left halves hold half of all items', ['partition', 'split', 'left half', 'half']], ['Binary search the cut in the shorter array; the other cut follows', ['shorter', 'smaller array', 'binary search']], ['Valid when maxLeftA <= minRightB and maxLeftB <= minRightA', ['max left', 'min right', 'cross', 'condition']], ['Median from the boundary values, with infinities at the edges', ['infinit', 'boundary', 'edge', 'odd', 'even']], ['O(log(min(m, n)))', ['log(min', 'log min', 'o(log']]], model: 'Merging would be linear, so instead I look for a split. I choose how many items the shorter array puts into the left half; the number from the longer array is then fixed so the left half holds half of all items. The split is correct when the largest left item of each array is at most the smallest right item of the other. If the left part of the shorter array is too big, I move its cut left; otherwise right. That is a binary search over the shorter array, so log of the smaller length. At the edges I treat missing values as minus or plus infinity, and the median comes from the boundary values.' },
      { q: 'Your binary search loops forever on some inputs. How do you debug and fix it?', level: 'hard', points: [['Write down the invariant: what [lo, hi] means', ['invariant', 'lo, hi', 'means', 'range']], ['Check that every branch shrinks the range', ['shrink', 'progress', 'every branch']], ['Classic cause: lo = mid with mid rounded down when hi = lo + 1', ['lo = mid', 'round', 'hi = lo + 1', 'two elements']], ['Fix: use lo = mid + 1, or round mid up with (lo + hi + 1) // 2', ['mid + 1', '+ 1) // 2', 'round up']], ['Test sizes 0, 1, 2 and the target at each end', ['size', 'empty', 'one element', 'two element', 'edge']]], model: 'First I write down the invariant: what lo and hi mean, inclusive or half-open, and where the answer must lie. Then I check that every branch strictly shrinks the range. The usual culprit is lo equals mid while mid rounds down: when hi is lo plus one, mid equals lo, so nothing changes. The fix is either lo equals mid plus one, if mid is ruled out, or rounding mid up with lo plus hi plus one over two when I am searching for the last true value. I then test arrays of size zero, one and two with the target at each end and absent, which catches almost every off-by-one.' }
    ]
  },
  {
    id: 'pat-intervals', title: 'Pattern: sorting, intervals and greedy', group: 'coding',
    uses: [
      'Calendar and room-booking systems merge busy periods and count overlapping events to find free slots and the number of rooms needed',
      'Job schedulers and CDNs use greedy rules such as earliest deadline first or longest-reach-first to pick the next task or edge server'
    ],
    tasks: [
      {
        id: 'cb-can-attend', title: 'Can one person attend every meeting?', level: 'easy',
        prompt: `Write \`can_attend_all(meetings)\` that returns \`True\` if one person can attend every meeting. Each meeting is \`[start, end]\`. A meeting that ends at time \`t\` does not clash with one that starts at \`t\`.

- Input: a list of \`[start, end]\` pairs with \`start < end\`, in any order, length 0 to 100,000.
- Output: a boolean.
- Aim for O(n log n) time.

Example: \`can_attend_all([[0, 30], [5, 10], [15, 20]])\` is \`False\`.`,
        starter: R`def can_attend_all(meetings):
    # your code here
    pass

print(can_attend_all([[0, 30], [5, 10], [15, 20]]))  # False
`,
        solution: R`def can_attend_all(meetings):
    ordered = sorted(meetings)
    for i in range(1, len(ordered)):
        if ordered[i][0] < ordered[i - 1][1]:
            return False
    return True
`,
        tests: [
          { name: 'Example', code: R`assert can_attend_all([[0, 30], [5, 10], [15, 20]]) is False, '[5,10] sits inside [0,30]'` },
          { name: 'Unsorted but free', code: R`assert can_attend_all([[7, 10], [2, 4]]) is True, 'The meetings do not overlap'` },
          { name: 'Touching meetings', code: R`assert can_attend_all([[1, 2], [2, 3]]) is True, 'A meeting ending at 2 and one starting at 2 do not clash'` },
          { name: 'Empty and single', code: R`assert can_attend_all([]) is True and can_attend_all([[1, 5]]) is True, 'Zero or one meeting never clashes'` },
          { name: 'Overlap found only after sorting', code: R`assert can_attend_all([[10, 12], [1, 3], [2, 4]]) is False, '[1,3] and [2,4] overlap'` }
        ]
      },
      {
        id: 'cb-assign-cookies', title: 'Assign cookies to children', level: 'easy',
        prompt: `Each child has a greed value: the smallest cookie size that will satisfy them. Each cookie has a size and can go to at most one child, and each child gets at most one cookie.

Write \`max_content(greed, sizes)\` that returns the largest number of children that can be satisfied.

- Input: two lists of positive integers, each of length 0 to 100,000.
- Output: the count.
- Aim for O(n log n) time (sort, then a greedy sweep).

Example: \`max_content([1, 2, 3], [1, 1])\` is \`1\`.`,
        starter: R`def max_content(greed, sizes):
    # your code here
    pass

print(max_content([1, 2, 3], [1, 1]))  # 1
`,
        solution: R`def max_content(greed, sizes):
    greed = sorted(greed)
    sizes = sorted(sizes)
    child = 0
    for cookie in sizes:
        if child < len(greed) and cookie >= greed[child]:
            child += 1
    return child
`,
        tests: [
          { name: 'Example', code: R`assert max_content([1, 2, 3], [1, 1]) == 1, 'Only the child with greed 1 can be satisfied'` },
          { name: 'Plenty of cookies', code: R`assert max_content([1, 2], [1, 2, 3]) == 2, 'Both children can be satisfied'` },
          { name: 'Unsorted input', code: R`assert max_content([10, 9, 8, 7], [5, 6, 7, 8]) == 2, 'Cookies 7 and 8 satisfy the children with greed 7 and 8'` },
          { name: 'Nothing to give or nobody to feed', code: R`assert max_content([], [1]) == 0 and max_content([5], []) == 0, 'Empty lists give 0'` },
          { name: 'Cookies too small', code: R`assert max_content([4, 5], [1, 2, 3]) == 0, 'No cookie is big enough'` }
        ]
      },
      {
        id: 'cb-merge-intervals', title: 'Merge overlapping intervals', level: 'medium',
        prompt: `Write \`merge(intervals)\` that merges all overlapping intervals. Intervals \`[a, b]\` and \`[c, d]\` overlap when they share at least one point, so \`[1, 4]\` and \`[4, 5]\` merge into \`[1, 5]\`.

- Input: a list of \`[start, end]\` pairs with \`start <= end\`, in any order, length 0 to 100,000.
- Output: the merged intervals as a list of \`[start, end]\` lists sorted by start.
- Aim for O(n log n) time.

Example: \`merge([[1, 3], [2, 6], [8, 10], [15, 18]])\` is \`[[1, 6], [8, 10], [15, 18]]\`.`,
        starter: R`def merge(intervals):
    # your code here
    pass

print(merge([[1, 3], [2, 6], [8, 10], [15, 18]]))
`,
        solution: R`def merge(intervals):
    out = []
    for start, end in sorted(intervals):
        if out and start <= out[-1][1]:
            out[-1][1] = max(out[-1][1], end)
        else:
            out.append([start, end])
    return out
`,
        tests: [
          { name: 'Example', code: R`assert merge([[1, 3], [2, 6], [8, 10], [15, 18]]) == [[1, 6], [8, 10], [15, 18]], 'Expected [[1, 6], [8, 10], [15, 18]]'` },
          { name: 'Touching intervals', code: R`assert merge([[1, 4], [4, 5]]) == [[1, 5]], 'Intervals that share the point 4 merge'` },
          { name: 'One swallows the rest', code: R`assert merge([[5, 6], [1, 10], [2, 3]]) == [[1, 10]], 'The end must be the maximum of the ends, not the last end'` },
          { name: 'Empty and single', code: R`assert merge([]) == [] and merge([[1, 2]]) == [[1, 2]], 'Empty gives empty; one interval is unchanged'` },
          { name: 'Does not change the input', code: R`data = [[3, 4], [1, 2]]
assert merge(data) == [[1, 2], [3, 4]] and data == [[3, 4], [1, 2]], 'Return a new list and leave the argument alone'` }
        ]
      },
      {
        id: 'cb-min-removals', title: 'Fewest intervals to remove', level: 'medium',
        prompt: `Write \`min_removals(intervals)\` that returns the fewest intervals you must remove so that the remaining ones do not overlap. Intervals that only touch at an end (such as \`[1, 2]\` and \`[2, 3]\`) do not overlap.

- Input: a list of \`[start, end]\` pairs with \`start < end\`, length 0 to 100,000.
- Output: the number to remove.
- Aim for O(n log n) time. Hint: keep as many intervals as possible by always choosing the one that ends earliest.

Example: \`min_removals([[1, 2], [2, 3], [3, 4], [1, 3]])\` is \`1\` (remove \`[1, 3]\`).`,
        starter: R`def min_removals(intervals):
    # your code here
    pass

print(min_removals([[1, 2], [2, 3], [3, 4], [1, 3]]))  # 1
`,
        solution: R`def min_removals(intervals):
    kept = 0
    last_end = None
    for start, end in sorted(intervals, key=lambda iv: iv[1]):
        if last_end is None or start >= last_end:
            kept += 1
            last_end = end
    return len(intervals) - kept
`,
        tests: [
          { name: 'Example', code: R`assert min_removals([[1, 2], [2, 3], [3, 4], [1, 3]]) == 1, 'Remove [1,3] and the rest fit'` },
          { name: 'Identical intervals', code: R`assert min_removals([[1, 2], [1, 2], [1, 2]]) == 2, 'Keep only one of three identical intervals'` },
          { name: 'Already disjoint', code: R`assert min_removals([[1, 2], [2, 3]]) == 0, 'Touching intervals do not overlap'` },
          { name: 'Empty', code: R`assert min_removals([]) == 0, 'Nothing to remove'` },
          { name: 'One long interval', code: R`assert min_removals([[1, 100], [11, 22], [1, 11], [2, 12]]) == 2, 'Keep [1,11] and [11,22]; remove the other two'` }
        ]
      },
      {
        id: 'cb-min-rooms', title: 'Minimum meeting rooms', level: 'hard',
        prompt: `Write \`min_rooms(meetings)\` that returns the smallest number of rooms needed to hold all meetings. A room can be reused when a meeting ends at the exact time the next one starts.

- Input: a list of \`[start, end]\` pairs with \`start < end\`, length 0 to 100,000.
- Output: the number of rooms.
- Aim for O(n log n) time (sort the starts and ends, or use a heap of end times). A hidden test uses 100,000 meetings, so counting overlaps for every meeting will time out.

Example: \`min_rooms([[0, 30], [5, 10], [15, 20]])\` is \`2\`.`,
        starter: R`def min_rooms(meetings):
    # your code here
    pass

print(min_rooms([[0, 30], [5, 10], [15, 20]]))  # 2
`,
        solution: R`def min_rooms(meetings):
    starts = sorted(s for s, e in meetings)
    ends = sorted(e for s, e in meetings)
    rooms = 0
    j = 0
    for s in starts:
        if s < ends[j]:
            rooms += 1
        else:
            j += 1
    return rooms
`,
        tests: [
          { name: 'Example', code: R`assert min_rooms([[0, 30], [5, 10], [15, 20]]) == 2, '[5,10] and [15,20] can share a room, [0,30] needs another'` },
          { name: 'No overlap', code: R`assert min_rooms([[7, 10], [2, 4]]) == 1, 'One room is enough'` },
          { name: 'Back to back', code: R`assert min_rooms([[1, 5], [5, 9]]) == 1, 'A meeting starting at 5 can use the room freed at 5'` },
          { name: 'Empty and all at once', code: R`assert min_rooms([]) == 0 and min_rooms([[1, 4], [1, 4], [1, 4]]) == 3, 'No meetings need 0 rooms; three identical meetings need 3'` },
          { name: 'Large input (100,000 meetings)', code: R`meetings = [[i, i + 50000] for i in range(100000)]
assert min_rooms(meetings) == 50000, 'At any time at most 50,000 meetings overlap; count overlaps with a sweep, not pairwise'` }
        ]
      },
      {
        id: 'cb-min-taps', title: 'Fewest taps to water a garden', level: 'hard',
        prompt: `A garden is the line from \`0\` to \`n\`. There is a tap at every integer position \`0..n\`; the tap at position \`i\` waters the segment \`[i - ranges[i], i + ranges[i]]\`.

Write \`min_taps(n, ranges)\` that returns the fewest taps to open so the whole segment \`[0, n]\` is watered, or \`-1\` if that is impossible.

- Input: an integer \`n\` from 0 to 100,000 and a list \`ranges\` of \`n + 1\` non-negative integers.
- Output: the smallest number of taps, or \`-1\`.
- Aim for O(n) or O(n log n) time. A hidden test uses \`n = 100000\`, so trying all combinations or an O(n²) search will time out.

Example: \`min_taps(5, [3, 4, 1, 1, 0, 0])\` is \`1\` (the tap at position 1 waters \`[-3, 5]\`).`,
        starter: R`def min_taps(n, ranges):
    # your code here
    pass

print(min_taps(5, [3, 4, 1, 1, 0, 0]))  # 1
`,
        solution: R`def min_taps(n, ranges):
    reach = [0] * (n + 1)
    for i, r in enumerate(ranges):
        left = max(0, i - r)
        reach[left] = max(reach[left], min(n, i + r))
    taps = 0
    end = 0
    far = 0
    for i in range(n):
        far = max(far, reach[i])
        if i == end:
            if far <= i:
                return -1
            taps += 1
            end = far
    return taps
`,
        tests: [
          { name: 'Example', code: R`assert min_taps(5, [3, 4, 1, 1, 0, 0]) == 1, 'One tap at position 1 covers everything'` },
          { name: 'Impossible', code: R`assert min_taps(3, [0, 0, 0, 0]) == -1, 'Taps with range 0 water nothing'` },
          { name: 'Several taps', code: R`assert min_taps(7, [1, 2, 1, 0, 2, 1, 0, 1]) == 3, 'Expected 3 taps'` },
          { name: 'Tiny garden', code: R`assert min_taps(0, [0]) == 0 and min_taps(1, [0, 1]) == 1, 'A garden of length 0 needs no taps; length 1 needs one'` },
          { name: 'Large input (n = 100,000)', code: R`n = 100000
assert min_taps(n, [1] * (n + 1)) == 50000, 'Each tap covers length 2, so 50,000 taps cover 100,000'` }
        ]
      }
    ],
    quiz: [
      { q: 'What is almost always the first step in an interval problem?', options: ['Build a graph of overlaps', 'Sort the intervals, usually by start', 'Hash every endpoint in a set', 'Split them into halves recursively'], answer: 1, why: 'Sorted order puts neighbouring overlaps next to each other, so one pass is enough.', level: 'easy' },
      { q: 'What is a greedy algorithm?', options: ['It tries every option and keeps the best one found', 'It makes the locally best choice at each step and never revisits it', 'It stores each sub-answer so it is computed once', 'It explores choices and undoes those that fail'], answer: 1, why: 'Greedy works when local choices can be proved to lead to a global optimum.', level: 'easy' },
      { q: 'Sorting n intervals and sweeping once costs…', options: ['O(n)', 'O(n log n)', 'O(n²)', 'O(log n)'], answer: 1, why: 'The sort dominates; the sweep is linear.', level: 'easy' },
      { q: 'When are sorted intervals [a, b] and [c, d] (with a <= c) merged into one?', options: ['When c <= b', 'When c > b', 'When d == b', 'Never'], answer: 0, why: 'The next interval starts before or at the current end, so they share a point.', level: 'easy' },
      { q: 'To keep the maximum number of non-overlapping intervals, which sort order does the greedy use?', options: ['By start time, earliest first', 'By end time, earliest first', 'By length, shortest first', 'By start time, latest first'], answer: 1, why: 'Finishing earliest leaves the most room for the rest.', level: 'medium' },
      { q: 'When merging, you extend the last merged interval with end = max(last_end, new_end). Why max?', options: ['The new interval could lie entirely inside the last one', 'To sort the ends', 'To avoid duplicates', 'Because ends are always larger'], answer: 0, why: 'For [1,10] followed by [2,3], using 3 would shrink the interval.', level: 'medium' },
      { q: 'How does the sorted starts and ends sweep find the minimum meeting rooms?', options: ['A start before the earliest unused end adds a room; otherwise reuse', 'It counts the starts that fall inside the longest meeting', 'It sorts by length and gives the longest its own room', 'It adds a room whenever a start equals any end'], answer: 0, why: 'A meeting that starts before any room frees up needs a new room.', level: 'medium' },
      { q: 'In "assign cookies", which greedy is right?', options: ['Give the biggest cookie to the greediest child', 'Give each child the smallest cookie that satisfies them, moving through both sorted lists', 'Give cookies in random order', 'Give every child the biggest cookie left'], answer: 1, why: 'Wasting a big cookie on a small appetite can leave a greedier child unserved.', level: 'medium' },
      { q: 'Why does sorting by start time fail for "maximum number of non-overlapping intervals"?', options: ['A long early interval can block many short ones', 'It only fails when two intervals share a start', 'It works; the problem is the tie rule', 'Start order misses intervals that touch'], answer: 0, why: 'Taking [1,10] first allows only one interval, while [2,3] and [4,5] allow two.', level: 'hard' },
      { q: 'Coins [1, 3, 4] and amount 6. The greedy "largest coin first" gives 4 + 1 + 1. What is the lesson?', options: ['Greedy is still best, since three coins is the minimum', 'Greedy can fail without a proof; 3 + 3 is better, so use DP', 'Greedy works if you take the smallest coin first', 'Greedy works once the coins are sorted ascending'], answer: 1, why: 'A greedy rule needs a proof or you must find a counterexample.', level: 'hard' },
      { q: 'Minimum meeting rooms with a heap of end times: what is the complexity, and what edge case matters?', options: ['O(n log n); a meeting that starts exactly when another ends can reuse the room', 'O(n); touching meetings need separate rooms', 'O(n²); there is no edge case', 'O(log n); only empty input matters'], answer: 0, why: 'Sorting and heap operations are O(n log n); use start >= earliest end when popping.', level: 'hard' },
      { q: 'In the watering-garden problem, each position is first turned into the farthest right point reachable from each left edge. Why does that give O(n)?', options: ['Each tap is seen once, then one sweep jumps to the farthest reach', 'The taps are sorted by range, which is O(n) here', 'Binary search finds each next tap in O(1)', 'Each subset of taps is checked once'], answer: 0, why: 'After bucketing by left edge, one pass picks the farthest-reaching tap at each step.', level: 'hard' },
      { q: 'Do the intervals [1, 3] and [2, 5] overlap?', options: ['Yes, because 2 < 3', 'No, because 5 > 3', 'Only if touching counts', 'Only if they are sorted by end'], answer: 0, why: 'The second starts before the first ends.', level: 'easy' },
      { q: 'Merging [[1, 4], [4, 5]] when touching counts as overlap gives…', options: ['[[1, 4], [4, 5]]', '[[4, 4]]', '[[1, 5]]', '[[1, 4]]'], answer: 2, why: 'They share the point 4, so they merge into one range.', level: 'easy' },
      { q: 'Which Python call sorts a list of [start, end] pairs by end?', options: ['sorted(intervals)', 'sorted(intervals, reverse=True)', 'intervals.sort(key=len)', 'sorted(intervals, key=lambda iv: iv[1])'], answer: 3, why: 'The key picks the second item; plain sorted() orders by start first.', level: 'easy' },
      { q: 'In a sweep line, each interval becomes how many events?', options: ['One', 'Two: a +1 at the start and a −1 at the end', 'Three', 'As many as its length'], answer: 1, why: 'Adding the events in time order gives the number running at each moment.', level: 'easy' },
      { q: 'What is the overlap of [2, 6] and [4, 9]?', options: ['[2, 9]', '[4, 9]', '[2, 4]', '[4, 6]'], answer: 3, why: 'The later start and the earlier end: [max(2, 4), min(6, 9)].', level: 'easy' },
      { q: 'Can one person attend the meetings [[0, 30], [5, 10]]?', options: ['No: the second starts before the first ends', 'Yes', 'Only if the meetings are sorted', 'Yes, if touching is allowed'], answer: 0, why: '5 < 30, so the meetings clash.', level: 'easy' },
      { q: 'What does merging [[1, 10], [2, 3], [4, 5], [12, 14]] give?', options: ['[[1, 3], [4, 5], [12, 14]]', '[[1, 10], [12, 14]]', '[[1, 14]]', '[[1, 5], [12, 14]]'], answer: 1, why: '[2, 3] and [4, 5] lie inside [1, 10], and 12 > 10 starts a new range.', level: 'medium' },
      { q: 'How many rooms do [[1, 3], [3, 5], [5, 7]] need if a meeting may start the moment another ends?', options: ['3', '2', '1', '0'], answer: 2, why: 'Each meeting starts exactly when the previous one ends, so one room is reused.', level: 'medium' },
      { q: 'What is the fewest number of intervals to remove so that [[1, 2], [2, 3], [3, 4], [1, 3]] has no overlaps (touching allowed)?', options: ['0', '2', '3', '1'], answer: 3, why: 'Keeping [1, 2], [2, 3] and [3, 4] means only [1, 3] goes.', level: 'medium' },
      { q: 'Children with greed [1, 2, 3] and cookies of size [1, 1]. How many children can be satisfied?', options: ['1', '2', '3', '0'], answer: 0, why: 'Only the child with greed 1 can be fed; a cookie of size 1 is too small for the others.', level: 'medium' },
      { q: 'Insert [3, 4] into [[1, 2], [5, 6]]. What is the result?', options: ['[[1, 4], [5, 6]]', '[[1, 6]]', '[[1, 2], [3, 4], [5, 6]]', '[[1, 2], [3, 6]]'], answer: 2, why: 'It touches neither neighbour, so it is placed between them.', level: 'medium' },
      { q: 'How many arrows burst balloons [[1, 2], [3, 4], [5, 6], [7, 8]]?', options: ['1', '2', '3', '4'], answer: 3, why: 'No two balloons overlap, so each needs its own arrow.', level: 'medium' },
      { q: 'Jump game: from index i you may jump up to nums[i] steps. What is the fewest number of jumps to reach the end of [2, 3, 1, 1, 4]?', options: ['3', '2', '1', '4'], answer: 1, why: 'Jump to index 1, then 3 steps to the end; the greedy takes one jump per reachable "level".', level: 'hard' },
      { q: 'Gas station: running from start s, the tank goes negative at station i. Why can the next start be i + 1?', options: ['Any start from s to i reaches i with no more fuel, so it fails too', 'Stations after i must have more gas than those before', 'It usually works, and other starts are checked at the end', 'The total gas is negative, so no start can succeed'], answer: 0, why: 'Starting later only drops a prefix whose fuel balance was non-negative.', level: 'hard' },
      { q: 'Partition "abacdc" into as many parts as possible so each letter appears in only one part. What are the part sizes?', options: ['[1, 2, 3]', '[6]', '[2, 4]', '[3, 3]'], answer: 3, why: 'The last a is at index 2 and the last c at index 5, giving "aba" and "cdc".', level: 'hard' },
      { q: 'Meeting rooms with a min-heap of end times on [[0, 30], [5, 10], [15, 20]]. What does the heap hold at the end?', options: ['[10, 20, 30]', '[20]', '[20, 30]', '[30]'], answer: 2, why: 'At 15 the meeting ending at 10 is popped and 20 pushed, so two rooms are in use.', level: 'hard' },
      { q: 'Why does merging sort by start rather than by end?', options: ['Sorting by end needs a key, which makes it slower', 'By end, [1, 10] comes last, so [2, 3] stays apart though it overlaps', 'By end, the merged ranges come out in reverse order', 'By end, touching intervals would never be merged'], answer: 1, why: 'Sorting by start guarantees anything overlapping the current range comes next.', level: 'hard' },
      { q: 'The sweep line processes a start before an end at the same time, but touching meetings may share a room. What is the effect?', options: ['The peak count can be one too high', 'The peak count can be one too low', 'Nothing changes', 'The sort fails'], answer: 0, why: 'A meeting ending and another starting at 4 are briefly counted as running together.', level: 'hard' }
    ],
    interview: [
      { q: 'Walk me through merging overlapping intervals and give the complexity.', level: 'easy', points: [['Sort by start', ['sort', 'start']], ['Compare each interval with the last merged one', ['last', 'compare', 'previous', 'current']], ['If start is at most the last end, extend the end with max', ['max', 'extend', 'overlap', 'merge']], ['Otherwise start a new interval; O(n log n) time', ['new interval', 'append', 'o(n log n)', 'n log n']]], model: 'First I sort the intervals by start time. Then I walk through them, keeping a list of merged intervals. For each interval, if its start is at or before the end of the last merged interval, they overlap, so I extend the last end to the maximum of the two ends. I use max because the new interval can sit entirely inside the old one. Otherwise I start a new merged interval. The sort costs n log n and the sweep is linear, so the total is n log n time, and the output takes linear extra space.' },
      { q: 'How do you compute the minimum number of meeting rooms? Compare two approaches.', level: 'medium', points: [['Brute force compares every pair, O(n²)', ['o(n^2)', 'o(n²)', 'every pair', 'quadratic']], ['Min-heap of end times: pop the earliest end if it is free', ['heap', 'priority queue', 'end times', 'earliest end']], ['Sorted starts and ends with two pointers, or a sweep line of events', ['two pointers', 'sweep', 'events', 'sorted starts']], ['Both O(n log n); touching meetings can share a room', ['o(n log n)', 'n log n', 'touching', 'same time', 'back to back']]], model: 'The brute force checks every pair for overlap, which is quadratic. A better way is to sort by start and keep a min-heap of end times: if the earliest ending meeting is over by the time the next one starts, I reuse that room by popping it, then I push the new end. The heap size is the number of rooms. Another way is to sort starts and ends separately and sweep with two pointers, adding a room only when a start comes before the earliest end. Both are n log n. I make sure a meeting starting exactly at an end time can reuse the room.' },
      { q: 'Why does picking the interval that ends earliest give the maximum number of non-overlapping intervals?', level: 'medium', points: [['Sort by end time and pick greedily', ['sort', 'end time', 'earliest end', 'earliest finish']], ['An exchange argument: swapping any optimal first choice for the earliest end never hurts', ['exchange', 'swap', 'replace', 'proof']], ['It leaves the most room for the remaining intervals', ['room', 'most space', 'leaves']], ['Sorting by start or by length fails on counterexamples', ['counterexample', 'start time', 'length', 'fails']]], model: 'I sort by end time and take each interval that does not overlap the last one I kept. The reason it works is an exchange argument: in any optimal solution, if the first interval is not the one that ends earliest, I can swap it for the earliest-ending interval without causing any new overlap, because that one finishes sooner. So some optimal answer starts with the earliest end, and I can repeat the argument on the rest. Sorting by start time fails: one long interval that starts first can block many short ones. Sorting by length also has counterexamples.' },
      { q: 'How do you decide between a greedy solution and dynamic programming, and how do you convince an interviewer that a greedy is correct?', level: 'hard', points: [['Greedy needs the greedy-choice property and optimal substructure', ['greedy choice', 'optimal substructure', 'property']], ['Try to find a counterexample on small inputs first', ['counterexample', 'small input', 'brute force']], ['Prove it with an exchange argument or a stay-ahead argument', ['exchange', 'stay ahead', 'proof', 'prove']], ['If choices interact or values vary, use dynamic programming, e.g. coin change with arbitrary coins', ['dynamic programming', 'dp', 'coin', 'knapsack']], ['Compare costs: greedy is usually O(n log n), dp may be O(n·m)', ['o(n log n)', 'cost', 'complexity', 'faster']]], model: 'Greedy works when a locally best choice never prevents a globally best answer. I first try to break it: I think of small inputs and compare against brute force. Coin change with coins one, three and four and amount six breaks the largest-coin rule. If I cannot break it, I give an exchange argument: take any optimal solution and show I can swap its first choice for the greedy choice without making it worse. If choices interact, as in knapsack, I use dynamic programming instead. Greedy is usually n log n because of sorting, while dynamic programming can cost more time and memory.' },
      { q: 'When do two intervals overlap, and how do you compute their intersection?', level: 'easy', points: [['They overlap when each starts before the other ends', ['start', 'before', 'ends', 'overlap']], ['Intersection is [max of starts, min of ends]', ['max', 'min', 'later start', 'earlier end']], ['Non-empty only if that start is not after that end', ['empty', 'lo <= hi', 'not after', 'valid']], ['Ask whether touching endpoints count', ['touch', 'endpoint', 'boundary', 'inclusive']]], model: 'Two intervals overlap when each one starts before the other one ends: a start is at most b end and b start is at most a end. Their intersection starts at the later of the two starts and ends at the earlier of the two ends, so it is max of the starts to min of the ends. If that start is after that end, there is no overlap. Before coding I always ask whether touching counts: for meetings, one ending at 5 and another starting at 5 usually do not clash, but for merging closed ranges they share the point 5.' },
      { q: 'How do you check whether a person can attend all of a list of meetings?', level: 'easy', points: [['Sort meetings by start time', ['sort', 'start']], ['Compare each meeting with the previous one only', ['previous', 'adjacent', 'neighbour', 'neighbor']], ['Clash if a start is before the previous end', ['before', 'clash', 'overlap', 'less than']], ['O(n log n) time instead of checking all pairs', ['n log n', 'all pairs', 'o(n^2)', 'o(n²)']]], model: 'I sort the meetings by start time. After sorting, if any two meetings clash then some adjacent pair clashes, because a meeting that overlaps a later one also overlaps everything in between or ends after them. So I walk once through the sorted list and compare each start with the previous end; if a start is earlier than the previous end, the answer is no. Touching meetings are fine, so I use a strict less-than. The sort dominates, so it is n log n time, compared with checking all n squared pairs.' },
      { q: 'Insert a new interval into a sorted list of non-overlapping intervals.', level: 'medium', points: [['Copy intervals that end before the new one starts', ['end before', 'copy', 'before']], ['Merge every interval that overlaps: min of starts, max of ends', ['merge', 'min', 'max', 'overlap']], ['Append the merged interval, then copy the rest', ['append', 'rest', 'after']], ['O(n) because the input is already sorted', ['o(n)', 'linear', 'already sorted']], ['Edge cases: before everything, after everything, touching', ['edge', 'empty', 'touch', 'first', 'last']]], model: 'Because the list is already sorted and disjoint, I do it in one pass with three phases. First I copy every interval whose end is before the new interval’s start. Then, while the current interval starts at or before the new interval’s end, it overlaps, so I widen the new interval to the minimum start and maximum end and skip it. Then I append the merged interval and copy everything left. That is linear time. I test the new interval landing before everything, after everything, covering everything, and touching a neighbour, and I confirm with the interviewer whether touching should merge.' },
      { q: 'What is the fewest number of arrows needed to burst a set of balloons given as intervals?', level: 'medium', points: [['Sort by end', ['sort by end', 'end']], ['Shoot at the end of the first balloon not yet burst', ['shoot', 'arrow', 'end of']], ['Every balloon starting at or before that point is burst', ['starts before', 'start <=', 'burst']], ['Exchange argument: moving an arrow to the earliest end loses nothing', ['exchange', 'proof', 'loses nothing', 'earliest']], ['O(n log n)', ['n log n', 'sort']]], model: 'I sort the balloons by their right end. The first balloon must be hit by some arrow, and the best place for it is as far right as possible within that balloon, which is its end, because that can only hit more balloons later. So I shoot at that end, and every following balloon whose start is at or before it is already burst. The first balloon that starts after the arrow needs a new arrow at its own end. This is the same exchange argument as keeping the most non-overlapping intervals. Sorting dominates, so it is n log n.' },
      { q: 'Find the maximum number of intervals that overlap at any moment, for example peak concurrent calls in a day of logs.', level: 'hard', points: [['Turn each interval into a +1 start event and a −1 end event', ['event', '+1', '-1', 'plus one', 'minus one']], ['Sort events by time and keep a running total', ['sort', 'running', 'total']], ['The answer is the maximum running total', ['maximum', 'peak', 'max']], ['Tie rule: process ends before starts if touching intervals may share', ['tie', 'end before start', 'same time', 'equal']], ['O(n log n); alternatives: sorted starts and ends, or a heap', ['n log n', 'heap', 'two arrays', 'sorted starts']]], model: 'I turn every interval into two events: plus one at its start and minus one at its end. I sort the events by time and add them up in order; the running total is how many intervals are active, and the answer is the highest value it reaches. The tie rule matters: if a call ending at noon and one starting at noon should not count as overlapping, I process ends first, which happens naturally if I sort by time and then by the delta. Sorting two n events costs n log n. Two sorted arrays of starts and ends, or a min-heap of end times, give the same result.' },
      { q: 'Find the minimum number of jumps to reach the end of an array where each value is the maximum jump length from that index.', level: 'hard', points: [['Treat it like BFS by levels: each jump reaches a range of indexes', ['level', 'bfs', 'breadth', 'range']], ['Track the farthest index reachable from the current level', ['farthest', 'reach', 'max']], ['When you reach the end of the current level, take a jump and extend to farthest', ['end of the current', 'current end', 'jump']], ['Greedy is correct because any index in the level costs the same number of jumps', ['greedy', 'same number', 'correct', 'proof']], ['O(n) time, O(1) space; DP would be O(n squared)', ['o(n)', 'o(1)', 'dp', 'o(n^2)', 'n squared']]], model: 'I think of it as breadth-first search where each level is the set of indexes reachable with a given number of jumps, and those sets are contiguous ranges. I scan left to right, keeping the farthest index reachable from anything in the current level. When my index reaches the end of the current level, I must take another jump, so I count one and set the new level’s end to that farthest point. Every index inside a level costs the same number of jumps, so choosing the farthest reach never hurts. For [2, 3, 1, 1, 4] it gives 2. It is linear time and constant space, against quadratic dynamic programming.' }
    ]
  }
];
