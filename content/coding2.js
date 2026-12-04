const R = String.raw;

const TREE = R`from collections import deque

class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right

def build_tree(vals):
    """Build a binary tree from a level-order list; None marks a missing child."""
    if not vals or vals[0] is None:
        return None
    root = TreeNode(vals[0])
    queue = deque([root])
    i = 1
    while queue and i < len(vals):
        node = queue.popleft()
        if i < len(vals) and vals[i] is not None:
            node.left = TreeNode(vals[i])
            queue.append(node.left)
        i += 1
        if i < len(vals) and vals[i] is not None:
            node.right = TreeNode(vals[i])
            queue.append(node.right)
        i += 1
    return root

`;

export default [
  {
    id: 'pat-trees', title: 'Pattern: trees and recursion', group: 'coding',
    uses: [
      'File systems and the browser DOM are trees; tools that search, copy or size a folder walk them recursively, node by node',
      'Database indexes (B-trees) and decision-tree models answer a query by descending from the root, so lookups cost the height of the tree rather than the number of items'
    ],
    tasks: [
      {
        id: 'cb-trees-depth', title: 'Maximum depth', level: 'easy',
        prompt: `Write \`max_depth(root)\` that returns the number of nodes on the longest path from the root down to a leaf.

- \`root\` is a \`TreeNode\` (or \`None\` for an empty tree).
- An empty tree has depth 0; a single node has depth 1.
- The tree has up to 50,000 nodes and is not extremely lopsided.

Example: \`build_tree([3, 9, 20, None, None, 15, 7])\` has depth 3.`,
        starter: TREE + R`def max_depth(root):
    # your code here
    pass

print(max_depth(build_tree([3, 9, 20, None, None, 15, 7])))
`,
        solution: TREE + R`def max_depth(root):
    if root is None:
        return 0
    return 1 + max(max_depth(root.left), max_depth(root.right))
`,
        tests: [
          { name: 'Empty tree', code: R`assert max_depth(None) == 0, 'An empty tree has depth 0'` },
          { name: 'Single node', code: R`assert max_depth(build_tree([1])) == 1, 'A single node has depth 1'` },
          { name: 'Example tree', code: R`assert max_depth(build_tree([3, 9, 20, None, None, 15, 7])) == 3, 'Expected 3 for [3, 9, 20, None, None, 15, 7]'` },
          { name: 'Lopsided tree', code: R`assert max_depth(build_tree([1, None, 2, None, 3, None, 4])) == 4, 'A chain of four nodes has depth 4'` },
          { name: 'Large complete tree', code: R`assert max_depth(build_tree(list(range(1, 2**15)))) == 15, 'A complete tree with 32767 nodes has depth 15'` }
        ]
      },
      {
        id: 'cb-trees-has-path-sum', title: 'Root-to-leaf sum', level: 'easy',
        prompt: `Write \`has_path_sum(root, target)\` that returns \`True\` if some path from the root down to a **leaf** has node values adding up to \`target\`.

- A leaf is a node with no children. A path that stops at a node that still has a child does not count.
- Values may be negative or zero.
- An empty tree has no path, so the answer is \`False\`.

Example: in \`build_tree([5, 4, 8, 11, None, 13, 4, 7, 2, None, None, None, 1])\`, the path 5, 4, 11, 2 sums to 22, so \`has_path_sum(tree, 22)\` is \`True\`.`,
        starter: TREE + R`def has_path_sum(root, target):
    # your code here
    return False

print(has_path_sum(build_tree([5, 4, 8, 11, None, 13, 4, 7, 2, None, None, None, 1]), 22))
`,
        solution: TREE + R`def has_path_sum(root, target):
    if root is None:
        return False
    if root.left is None and root.right is None:
        return root.val == target
    rest = target - root.val
    return has_path_sum(root.left, rest) or has_path_sum(root.right, rest)
`,
        tests: [
          { name: 'Example path exists', code: R`t = build_tree([5, 4, 8, 11, None, 13, 4, 7, 2, None, None, None, 1])
assert has_path_sum(t, 22) is True, 'The path 5, 4, 11, 2 sums to 22'` },
          { name: 'No such path', code: R`t = build_tree([5, 4, 8, 11, None, 13, 4, 7, 2, None, None, None, 1])
assert has_path_sum(t, 100) is False, 'No root-to-leaf path sums to 100'` },
          { name: 'Must end at a leaf', code: R`assert has_path_sum(build_tree([1, 2]), 1) is False, 'The root has a child, so the path 1 alone does not end at a leaf'` },
          { name: 'Empty tree', code: R`assert has_path_sum(None, 0) is False, 'An empty tree has no path, even for target 0'` },
          { name: 'Negative values', code: R`assert has_path_sum(build_tree([-2, None, -3]), -5) is True, 'The path -2, -3 sums to -5'` }
        ]
      },
      {
        id: 'cb-trees-validate-bst', title: 'Is it a binary search tree?', level: 'medium',
        prompt: `Write \`is_valid_bst(root)\` that returns \`True\` if the tree is a valid binary search tree.

- For every node, **all** values in its left subtree are strictly smaller and **all** values in its right subtree are strictly larger.
- Duplicates are not allowed, so equal values make the tree invalid.
- An empty tree is valid. The tree has up to 50,000 nodes and depth under 800.

Example: \`[2, 1, 3]\` is valid; \`[5, 1, 4, None, None, 3, 6]\` is not, because 3 sits in the right subtree of 5.`,
        starter: TREE + R`def is_valid_bst(root):
    # your code here
    return True

print(is_valid_bst(build_tree([5, 1, 4, None, None, 3, 6])))
`,
        solution: TREE + R`def is_valid_bst(root):
    def check(node, low, high):
        if node is None:
            return True
        if (low is not None and node.val <= low) or (high is not None and node.val >= high):
            return False
        return check(node.left, low, node.val) and check(node.right, node.val, high)
    return check(root, None, None)
`,
        tests: [
          { name: 'Simple valid tree', code: R`assert is_valid_bst(build_tree([2, 1, 3])) is True, '[2, 1, 3] is a valid BST'` },
          { name: 'Wrong child', code: R`assert is_valid_bst(build_tree([5, 1, 4, None, None, 3, 6])) is False, '4 is smaller than the root 5 but sits on its right'` },
          { name: 'Deep violation', code: R`assert is_valid_bst(build_tree([5, 4, 6, None, None, 3, 7])) is False, '3 is in the right subtree of 5, so it must be larger than 5'` },
          { name: 'Duplicates', code: R`assert is_valid_bst(build_tree([2, 2, 2])) is False, 'Equal values are not allowed'` },
          { name: 'Empty and single', code: R`assert is_valid_bst(None) is True and is_valid_bst(build_tree([7])) is True, 'An empty tree and a single node are valid'` }
        ]
      },
      {
        id: 'cb-trees-max-path-sum', title: 'Best path sum', level: 'medium',
        prompt: `Write \`max_path_sum(root)\` that returns the largest sum of any path in the tree.

- A path is a chain of connected nodes that goes along parent-child links. It may start and end at any node and does not have to pass through the root, but each node appears at most once.
- It must contain at least one node. Values can be negative.
- The tree has up to 30,000 nodes and depth under 800.

Example: \`build_tree([-10, 9, 20, None, None, 15, 7])\` gives 42 (the path 15, 20, 7).`,
        starter: TREE + R`def max_path_sum(root):
    # your code here
    return root.val

print(max_path_sum(build_tree([-10, 9, 20, None, None, 15, 7])))
`,
        solution: TREE + R`def max_path_sum(root):
    best = [root.val]

    def down(node):
        # best sum of a chain that starts at node and goes downwards
        if node is None:
            return 0
        left = max(down(node.left), 0)
        right = max(down(node.right), 0)
        best[0] = max(best[0], node.val + left + right)
        return node.val + max(left, right)

    down(root)
    return best[0]
`,
        tests: [
          { name: 'Small tree', code: R`assert max_path_sum(build_tree([1, 2, 3])) == 6, '2 + 1 + 3 = 6'` },
          { name: 'Path avoids the root', code: R`assert max_path_sum(build_tree([-10, 9, 20, None, None, 15, 7])) == 42, 'The path 15, 20, 7 sums to 42'` },
          { name: 'Single negative node', code: R`assert max_path_sum(build_tree([-3])) == -3, 'The path must contain at least one node'` },
          { name: 'All negative', code: R`assert max_path_sum(build_tree([-2, -1])) == -1, 'Pick the single best node, -1'` },
          { name: 'Bend in the middle', code: R`assert max_path_sum(build_tree([1, -2, 3, 4, 5, -6, 2])) == 9, 'The path 5, -2, 1, 3, 2 sums to 9; a negative node in the middle can still be worth crossing'` }
        ]
      },
      {
        id: 'cb-trees-rob-tree', title: 'Robbing a tree of houses', level: 'hard',
        prompt: `Houses form a binary tree and each node holds the money in one house. Two houses that are directly linked (parent and child) have an alarm: you cannot take both.

Write \`rob(root)\` that returns the maximum money you can take.

- Values are non-negative integers; an empty tree gives 0.
- The tree can hold up to 70,000 nodes.
- A solution that re-solves the same subtrees many times will be far too slow on a large tree.

Example: \`build_tree([3, 2, 3, None, 3, None, 1])\` gives 7 (take 3 + 3 + 1).`,
        starter: TREE + R`def rob(root):
    # your code here
    return 0

print(rob(build_tree([3, 2, 3, None, 3, None, 1])))
`,
        solution: TREE + R`def rob(root):
    def go(node):
        # returns (best if node is taken, best if node is skipped)
        if node is None:
            return (0, 0)
        l_take, l_skip = go(node.left)
        r_take, r_skip = go(node.right)
        take = node.val + l_skip + r_skip
        skip = max(l_take, l_skip) + max(r_take, r_skip)
        return (take, skip)
    return max(go(root))
`,
        tests: [
          { name: 'Example', code: R`assert rob(build_tree([3, 2, 3, None, 3, None, 1])) == 7, 'Take 3 (root), 3 and 1 for 7'` },
          { name: 'Skip the root', code: R`assert rob(build_tree([3, 4, 5, 1, 3, None, 1])) == 9, 'Take 4 + 5 for 9, not the root'` },
          { name: 'Empty tree', code: R`assert rob(None) == 0, 'An empty tree gives 0'` },
          { name: 'Chain', code: R`assert rob(build_tree([2, 1, None, 7, None, 1])) == 9, 'In the chain 2, 1, 7, 1 take 2 and 7 for 9'` },
          { name: 'Large complete tree', code: R`assert rob(build_tree([1] * (2**16 - 1))) == 43690, 'A complete tree of 65535 ones: take every second level from the leaves up, 43690. A solution that re-solves subtrees is too slow here'` }
        ]
      },
      {
        id: 'cb-trees-lca-queries', title: 'Many ancestor queries', level: 'hard',
        prompt: `Write \`lca_queries(root, queries)\` where every node value in the tree is distinct and \`queries\` is a list of \`(a, b)\` pairs of values that exist in the tree. Return a list with the value of the **lowest common ancestor** of each pair.

- The lowest common ancestor of \`a\` and \`b\` is the deepest node that has both of them in its subtree. A node counts as its own descendant, so the answer for \`(5, 5)\` is 5.
- The tree can have up to 70,000 nodes and there can be up to 20,000 queries.
- Searching the whole tree afresh for every query is too slow.

Example: in \`build_tree([3, 5, 1, 6, 2, 0, 8, None, None, 7, 4])\`, the pair \`(6, 4)\` gives 5 and the pair \`(5, 1)\` gives 3.`,
        starter: TREE + R`def lca_queries(root, queries):
    # your code here
    return []

t = build_tree([3, 5, 1, 6, 2, 0, 8, None, None, 7, 4])
print(lca_queries(t, [(6, 4), (5, 1)]))
`,
        solution: TREE + R`def lca_queries(root, queries):
    parent = {root.val: None}
    depth = {root.val: 0}
    queue = deque([root])
    while queue:
        node = queue.popleft()
        for child in (node.left, node.right):
            if child is not None:
                parent[child.val] = node.val
                depth[child.val] = depth[node.val] + 1
                queue.append(child)
    result = []
    for a, b in queries:
        while depth[a] > depth[b]:
            a = parent[a]
        while depth[b] > depth[a]:
            b = parent[b]
        while a != b:
            a = parent[a]
            b = parent[b]
        result.append(a)
    return result
`,
        tests: [
          { name: 'Example queries', code: R`t = build_tree([3, 5, 1, 6, 2, 0, 8, None, None, 7, 4])
assert lca_queries(t, [(6, 4), (5, 1), (7, 4), (0, 8)]) == [5, 3, 2, 1], 'Expected [5, 3, 2, 1]'` },
          { name: 'Node is its own ancestor', code: R`t = build_tree([3, 5, 1, 6, 2, 0, 8, None, None, 7, 4])
assert lca_queries(t, [(5, 4), (5, 5), (3, 7)]) == [5, 5, 3], 'An ancestor of the other node (or the node itself) is the answer'` },
          { name: 'Single node', code: R`assert lca_queries(build_tree([9]), [(9, 9)]) == [9], 'One node: the answer is that node'` },
          { name: 'Large tree, many queries', code: R`import random
random.seed(7)
n = 2**16 - 1
t = build_tree(list(range(1, n + 1)))
qs = [(random.randint(1, n), random.randint(1, n)) for _ in range(20000)]
def expect(a, b):
    while a != b:
        if a > b:
            a //= 2
        else:
            b //= 2
    return a
assert lca_queries(t, qs) == [expect(a, b) for a, b in qs], 'Wrong answer on a large tree (or too slow: do not search the tree again for every query)'` }
        ]
      }
    ],
    quiz: [
      { q: 'Which traversal of a binary search tree visits the values in sorted order?', options: ['In-order (left, node, right)', 'Pre-order (node, left, right)', 'Post-order (left, right, node)', 'Level-order'], answer: 0, why: 'Everything smaller lies in the left subtree and everything larger in the right, so left, node, right yields ascending order.', level: 'easy' },
      { q: 'In a recursive function on a tree, what is the usual base case?', options: ['The node is the root', 'The node has two children', 'The node is None (or a leaf)', 'The depth equals the height'], answer: 2, why: 'Recursion stops when it walks off the tree, which is a missing child, so every call can assume it has a real node.', level: 'easy' },
      { q: 'What is the time complexity of visiting every node of a binary tree with n nodes once?', options: ['O(log n)', 'O(n)', 'O(n log n)', 'O(n²)'], answer: 1, why: 'Each node is entered once and does a constant amount of work.', level: 'easy' },
      { q: 'Which structure does an iterative level-order traversal use?', options: ['A stack', 'A queue', 'A heap', 'A hash set'], answer: 1, why: 'A first-in, first-out queue processes all nodes of one level before the next level.', level: 'easy' },
      { q: 'A recursive DFS runs on a tree of height h. How much extra space does the call stack use?', options: ['O(1)', 'O(h)', 'O(n) always', 'O(log n) always'], answer: 1, why: 'The stack holds one frame per level on the current path, so it is the height, which is n for a chain and about log n for a balanced tree.', level: 'medium' },
      { q: 'A validity check for a BST compares each node only with its direct children. What goes wrong?', options: ['It is too slow', 'It misses a deeper node that breaks the rule for an ancestor', 'It rejects valid trees', 'It cannot handle the empty tree'], answer: 1, why: 'The rule applies to the whole subtree, so you must pass down lower and upper bounds from the ancestors.', level: 'medium' },
      { q: 'You need each node’s answer to depend on the answers for its children. Which traversal order fits?', options: ['Pre-order', 'Post-order', 'Reverse level-order only', 'Any order works the same'], answer: 1, why: 'Post-order handles both children before the node, so their results are ready when you combine them.', level: 'medium' },
      { q: 'Why does the tree house-robber problem return a pair (take, skip) from each call?', options: ['So the caller can print both totals', 'So grandchildren are not solved again, keeping it O(n)', 'So the recursion depth stays at O(log n)', 'So negative house values are handled'], answer: 1, why: 'Returning both states lets the parent combine them directly, instead of calling the same subtrees again, which would be exponential.', level: 'medium' },
      { q: 'A tree of 200,000 nodes is a single long chain and you use plain recursion in Python. What happens?', options: ['It works, O(n)', 'It raises RecursionError, so use an explicit stack or a loop', 'It runs in O(log n)', 'Python grows the stack automatically'], answer: 1, why: 'The default limit is about 1000 frames, so a depth of 200,000 fails; an iterative DFS with your own stack avoids it.', level: 'hard' },
      { q: 'In the maximum path sum problem, what should a recursive call return to its parent?', options: ['The best path through this node using both children', 'The best downward chain starting at this node, using at most one child', 'The sum of the whole subtree', 'The maximum value in the subtree'], answer: 1, why: 'A path that bends at this node cannot continue up to the parent, so only a one-sided chain is extended; the two-sided sum updates a global best.', level: 'hard' },
      { q: 'About how large does the queue get in a BFS over a complete binary tree with n nodes?', options: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'], answer: 2, why: 'The last level holds about n/2 nodes, so a breadth-first queue can be linear while a depth-first stack stays logarithmic.', level: 'hard' },
      { q: 'Finding the lowest common ancestor of two values in a BST is easier than in a general tree because:', options: ['BSTs are always balanced, so the depth is small', 'You walk down from the root and stop where the values split', 'You can hash each value to its ancestor list', 'Their in-order list gives the ancestor directly'], answer: 1, why: 'Comparing against the node value tells you which way both targets lie, so the first node where they diverge is the answer in O(h).', level: 'hard' },
      { q: 'What is a leaf in a tree?', options: ['A node with no children', 'The root', 'A node with one child', 'Any node at the deepest level only'], answer: 0, why: 'A leaf has no left and no right child.', level: 'easy' },
      { q: 'In which order does a pre-order traversal visit a node and its subtrees?', options: ['Left, node, right', 'Node, left, right', 'Left, right, node', 'Level by level'], answer: 1, why: 'Pre means the node comes before its subtrees.', level: 'easy' },
      { q: 'What is the maximum depth of a tree with only a root?', options: ['0', '2', '1', 'Undefined'], answer: 2, why: 'Counting nodes on the longest path, one node gives depth 1.', level: 'easy' },
      { q: 'In a binary search tree, where are values smaller than a node’s value?', options: ['In its right subtree', 'Anywhere', 'Only in its parent', 'In its left subtree'], answer: 3, why: 'Every value in the left subtree is smaller and every value in the right subtree larger.', level: 'easy' },
      { q: 'At most how many nodes can level d of a binary tree hold, counting the root as level 0?', options: ['2ᵈ', 'd', 'd²', '2d'], answer: 0, why: 'Each level can double the previous one: 1, 2, 4, 8, …', level: 'easy' },
      { q: 'A tree with n nodes has how many edges?', options: ['n', 'n − 1', 'n + 1', '2n'], answer: 1, why: 'Every node except the root has exactly one edge to its parent.', level: 'easy' },
      { q: 'BST: root 5, left 3 with children 2 and 4, right 7. What does in-order traversal give?', options: ['5, 3, 2, 4, 7', '2, 4, 3, 7, 5', '2, 3, 4, 5, 7', '5, 3, 7, 2, 4'], answer: 2, why: 'In-order on a BST visits values in sorted order.', level: 'medium' },
      { q: 'Same tree (root 5, left 3 with children 2 and 4, right 7). What does pre-order give?', options: ['5, 3, 2, 4, 7', '2, 3, 4, 5, 7', '3, 2, 4, 5, 7', '5, 7, 3, 4, 2'], answer: 0, why: 'Node first, then the whole left subtree, then the right.', level: 'medium' },
      { q: 'Same tree (root 5, left 3 with children 2 and 4, right 7). What does post-order give?', options: ['2, 3, 4, 7, 5', '5, 3, 7, 2, 4', '7, 4, 2, 3, 5', '2, 4, 3, 7, 5'], answer: 3, why: 'Both subtrees finish before their node: 2, 4, then 3; 7; then 5.', level: 'medium' },
      { q: 'Searching that BST for 4, which nodes are visited?', options: ['5, 3, 4', '5, 7, 4', '2, 3, 4', 'All five'], answer: 0, why: '4 < 5 goes left to 3, and 4 > 3 goes right to 4.', level: 'medium' },
      { q: 'For the diameter of a binary tree, what does each recursive call return, and what does it update?', options: ['It returns the diameter and updates the height', 'It returns its height and updates a best value with left height + right height', 'It returns the node count only', 'It returns a list of paths'], answer: 1, why: 'The longest path through a node uses both child heights, but the parent can extend only one side.', level: 'medium' },
      { q: 'In that BST (root 5, left 3 with children 2 and 4, right 7), what is the lowest common ancestor of 2 and 4?', options: ['5', '2', '3', '4'], answer: 2, why: '2 and 4 split at node 3: one goes left, the other right.', level: 'medium' },
      { q: 'Inserting 1, 2, 3, 4, 5 in that order into an empty BST gives which shape and search cost?', options: ['A balanced tree, O(log n)', 'A chain of height 5, so search costs O(n)', 'A complete tree of height 3', 'A tree with two leaves'], answer: 1, why: 'Each new value is larger, so it always goes right.', level: 'hard' },
      { q: 'How do you find the k-th smallest value in a BST in O(h + k)?', options: ['Collect all values and sort them', 'Search for k as a key', 'Iterative in-order traversal that stops after k pops', 'Level-order traversal'], answer: 2, why: 'In-order yields values in sorted order, so the k-th pop is the answer.', level: 'hard' },
      { q: 'A pre-order serialisation writes a marker for every empty child. How many markers does a tree with n nodes produce?', options: ['n − 1', 'n', '2n', 'n + 1'], answer: 3, why: 'n nodes have 2n child slots and n − 1 of them hold real nodes.', level: 'hard' },
      { q: 'Checking whether a tree is height-balanced, why return the height (or −1 for unbalanced) instead of calling height() at every node?', options: ['It visits each node once, O(n), not recomputing heights', 'It needs less stack space, O(1) instead of O(h)', 'It avoids recursion, which height() needs', 'It also works for trees with negative values'], answer: 0, why: 'Calling height at every node recomputes subtrees, up to O(n²) on a chain.', level: 'hard' },
      { q: 'A tree has pre-order [3, 9, 20, 15, 7] and in-order [9, 3, 15, 20, 7]. What is the root’s right child?', options: ['9', '20', '15', '7'], answer: 1, why: 'The root is 3; in-order puts 15, 20, 7 on its right, and the next of those in pre-order is 20.', level: 'hard' },
      { q: 'An iterative pre-order traversal with an explicit stack pushes the right child before the left. Why?', options: ['The right child is always smaller than the left', 'Pushing right first keeps the stack smaller', 'The stack pops the latest push first, so left comes next', 'It is needed only when the tree is a BST'], answer: 2, why: 'Last in, first out reverses the push order.', level: 'hard' }
    ],
    interview: [
      { q: 'How do you decide between recursion and an iterative approach for a tree problem?', level: 'easy', points: [['Recursion is the natural fit for tree shapes', ['natural', 'recurs', 'simple', 'readable']], ['Deep trees can overflow the call stack', ['stack', 'overflow', 'depth', 'limit']], ['An explicit stack or queue replaces the call stack', ['explicit', 'own stack', 'queue', 'iterative']], ['Space is height for DFS, width for BFS', ['height', 'width', 'space']]], model: 'Recursion mirrors the shape of a tree, so I start there: handle the empty node, solve the two subtrees, combine. The risk is depth. In Python the limit is around a thousand frames, so a skewed tree with hundreds of thousands of nodes needs an explicit stack for depth-first work, or a queue for level order. I also remember the space cost: a depth-first walk needs space proportional to the height, while a breadth-first walk needs space proportional to the widest level.' },
      { q: 'Explain how you would check that a binary tree is a valid binary search tree.', level: 'medium', points: [['Compare against bounds, not only the parent', ['bound', 'range', 'min', 'max', 'low', 'high']], ['Pass bounds down, tightening them on each side', ['down', 'tighten', 'left', 'right']], ['Or check that in-order is strictly increasing', ['in-order', 'inorder', 'sorted', 'increasing']], ['O(n) time, O(h) space', ['o(n)', 'o(h)', 'linear', 'height']]], model: 'The tempting mistake is to compare each node only with its children. That misses a value deep in a subtree that breaks an ancestor’s rule. Instead I carry a lower and an upper bound down the recursion. Going left, the current value becomes the new upper bound; going right, it becomes the lower bound. Every node must lie strictly between its bounds. An alternative is an in-order walk that checks each value is larger than the previous one. Both visit each node once, so O(n) time and O(h) space, and I would ask whether duplicates are allowed.' },
      { q: 'Walk me through the maximum path sum problem and its complexity.', level: 'hard', points: [['Post-order: compute children first', ['post-order', 'postorder', 'children first', 'bottom']], ['Return the best one-sided chain to the parent', ['one side', 'one-sided', 'chain', 'downward', 'single branch']], ['Update a global answer with both sides at each node', ['global', 'both', 'bend', 'update']], ['Ignore negative branches, O(n) time', ['negative', 'zero', 'o(n)', 'linear']]], model: 'I solve it bottom-up. For each node I compute the best downward chain from the left child and from the right child, and I clamp negatives to zero because skipping a bad branch is always allowed. The best path that bends at this node is its value plus both clamped chains, and I use that to update a global maximum. But to the parent I can only return the node value plus the better single side, since a path cannot fork upwards. Each node is visited once, so O(n) time and O(h) space. The edge case is an all-negative tree, so I initialise the best with the root value, not zero.' },
      { q: 'You get a tree problem where the same subtrees seem to be solved many times. What do you do?', level: 'hard', points: [['Notice the overlap, for example parent and grandchild calls', ['overlap', 'repeat', 'same subtree', 'grandchild']], ['Return extra state from each call (tree DP)', ['pair', 'tuple', 'state', 'two values', 'dp']], ['Or memoise by node', ['memo', 'cache', 'dictionary']], ['Turns exponential into O(n)', ['exponential', 'o(n)', 'linear']]], model: 'That is a sign of tree dynamic programming. In the house robber on a tree, a naive recursion calls the grandchildren from the parent and again from the children, which grows exponentially with depth. The fix is to make each call return everything the parent needs, here a pair: best when this node is taken and best when it is skipped. The parent then combines two pairs in constant time. Memoising by node works too, but returning state is leaner and avoids a dictionary. The result is O(n) time and O(h) space, and I would test it on a complete tree with tens of thousands of nodes to confirm it is fast.' },
      { q: 'Explain pre-order, in-order and post-order traversal, and how they differ from level-order.', level: 'easy', points: [['Pre-order: node, then left, then right', ['pre-order', 'preorder', 'node first']], ['In-order: left, node, right; sorted on a BST', ['in-order', 'inorder', 'sorted']], ['Post-order: children before the node, used to combine results', ['post-order', 'postorder', 'children first', 'combine']], ['Level-order is BFS with a queue, level by level', ['level', 'queue', 'bfs', 'breadth']], ['All are O(n) time', ['o(n)', 'linear']]], model: 'All three depth-first orders visit every node once and differ only in when the node itself is handled. Pre-order handles the node before its subtrees, which suits copying a tree or passing information down. In-order handles the left subtree, then the node, then the right; on a binary search tree that gives the values in sorted order. Post-order handles both children first, which is what you need when a node’s answer combines its children’s answers, such as height. Level-order is different: it is breadth-first, uses a queue, and visits nodes level by level. All are linear time.' },
      { q: 'What is a binary search tree, and what does searching it cost?', level: 'easy', points: [['Left subtree smaller, right subtree larger, at every node', ['left', 'smaller', 'right', 'larger', 'every node']], ['Search compares and goes left or right, one level per step', ['compare', 'go left', 'go right', 'one level']], ['Cost is O(h), the height', ['o(h)', 'height']], ['Balanced: h is about log n; a chain from sorted inserts: h = n', ['balanced', 'log n', 'chain', 'sorted insert', 'skew']], ['Self-balancing trees keep it logarithmic', ['self-balanc', 'red-black', 'avl', 'balanced tree']]], model: 'A binary search tree keeps an ordering rule at every node: everything in the left subtree is smaller than the node, and everything in the right subtree is larger. To search, I compare the target with the current node and go left or right, so each step goes down one level and the cost is proportional to the height. If the tree is balanced, the height is about log n. If values were inserted in sorted order, the tree degenerates into a chain and search becomes linear. Self-balancing trees such as red-black or AVL trees keep the height logarithmic.' },
      { q: 'How do you compute the diameter of a binary tree?', level: 'medium', points: [['Diameter is the longest path between any two nodes, in edges', ['longest path', 'any two nodes', 'edges']], ['The longest path bends at some node: left height plus right height', ['bend', 'left height', 'right height', 'plus']], ['One post-order pass returns heights and updates a global best', ['post-order', 'one pass', 'global', 'best']], ['Return 1 + max(left, right) to the parent, not the sum', ['1 + max', 'one plus', 'not the sum', 'single side']], ['O(n) time, O(h) space', ['o(n)', 'o(h)']]], model: 'The diameter is the number of edges on the longest path between any two nodes. That path has a highest node where it bends, and its length there is the height of the left subtree plus the height of the right subtree. So I write one post-order function that returns a node’s height, and at each node, before returning, I update a global best with left height plus right height. To the parent I return one plus the larger child height, because a path through the parent can only continue down one side. Each node is visited once: linear time and stack space equal to the height.' },
      { q: 'Return the values of a binary tree level by level, as a list of lists.', level: 'medium', points: [['BFS with a queue starting from the root', ['queue', 'bfs', 'breadth', 'deque']], ['Process exactly len(queue) nodes per level', ['len(queue)', 'size of the queue', 'level size', 'per level']], ['Append children for the next level', ['children', 'append', 'next level']], ['Handle the empty tree', ['empty', 'none']], ['O(n) time; queue holds up to the widest level, about n/2', ['o(n)', 'widest', 'n/2', 'width']]], model: 'I use breadth-first search with a deque. If the root is empty I return an empty list. Otherwise I put the root in the queue and loop while the queue is not empty. At the start of each round I read the queue’s length, which is exactly the number of nodes on the current level, pop that many nodes, record their values in a new list, and append their children. After the round, that list is one level. Every node is pushed and popped once, so it is linear time. The queue holds at most one level, which for a complete tree is about half the nodes.' },
      { q: 'Design functions to serialise a binary tree to a string and rebuild it.', level: 'hard', points: [['Pre-order traversal with a marker for empty children', ['pre-order', 'preorder', 'marker', 'null', 'none', '#']], ['Markers make the shape unambiguous without in-order', ['ambiguous', 'unambiguous', 'shape', 'unique']], ['Deserialise by reading tokens in the same order with an iterator', ['iterator', 'same order', 'token', 'next(']], ['O(n) both ways; n + 1 markers', ['o(n)', 'n + 1', 'linear']], ['Deep trees: use an explicit stack or level-order to avoid recursion limits', ['recursion', 'stack', 'level-order', 'deep']]], model: 'I serialise with a pre-order traversal: write the node’s value, then the left subtree, then the right, and write a marker such as a hash sign for every missing child. Those markers fix the shape, so one traversal is enough and no in-order list is needed. To rebuild, I split the string into tokens and read them through an iterator in the same pre-order: a marker returns None, otherwise I create a node and build its left and then its right child. Both directions are linear and the string has n plus one markers. For very deep trees I would use level-order or an explicit stack to avoid recursion limits.' },
      { q: 'Find the lowest common ancestor of two nodes in a general binary tree, not a BST.', level: 'hard', points: [['Post-order search returns the node if it is p or q', ['post-order', 'return the node', 'p or q', 'found']], ['If both left and right return non-null, the current node is the LCA', ['both', 'left and right', 'current node', 'split']], ['Otherwise pass up whichever side is non-null', ['pass up', 'non-null', 'whichever', 'one side']], ['O(n) time, O(h) space', ['o(n)', 'o(h)']], ['In a BST you can instead walk down by comparing values in O(h)', ['bst', 'compare', 'walk down', 'values']]], model: 'Without ordering I cannot tell which side to search, so I do one post-order pass. The function returns the current node if it is p or q, None if it reaches an empty child, and otherwise asks both subtrees. If both the left and the right call return something, p and q are on different sides, so the current node is their lowest common ancestor. If only one side returns something, I pass that up. Each node is visited once, linear time and height-sized stack. In a binary search tree it is simpler: walk down from the root, going left or right while both values are on the same side.' }
    ]
  },
  {
    id: 'pat-graphs', title: 'Pattern: graphs: BFS, DFS, topological sort, union-find', group: 'coding',
    uses: [
      'Build systems and package managers sort tasks and dependencies topologically, so a library is always built after the libraries it needs, and a cycle is reported as an error',
      'Social networks and network monitoring use union-find and BFS to group connected accounts or machines and to count the hops between two of them'
    ],
    tasks: [
      {
        id: 'cb-graphs-count-islands', title: 'Count the islands', level: 'easy',
        prompt: `Write \`count_islands(grid)\`. \`grid\` is a list of equal-length strings made of \`'1'\` (land) and \`'0'\` (water).

- An island is a group of land cells connected up, down, left or right (not diagonally).
- Return how many islands there are. An empty grid has 0.
- The grid can be up to 300 by 300, so a fully land grid is one huge island. Plain recursion would be too deep.

Example: \`["11000", "11000", "00100", "00011"]\` has 3 islands.`,
        starter: R`def count_islands(grid):
    # your code here
    return 0

print(count_islands(["11000", "11000", "00100", "00011"]))
`,
        solution: R`def count_islands(grid):
    if not grid:
        return 0
    rows, cols = len(grid), len(grid[0])
    seen = [[False] * cols for _ in range(rows)]
    count = 0
    for r in range(rows):
        for c in range(cols):
            if grid[r][c] == '1' and not seen[r][c]:
                count += 1
                seen[r][c] = True
                stack = [(r, c)]
                while stack:
                    y, x = stack.pop()
                    for ny, nx in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
                        if 0 <= ny < rows and 0 <= nx < cols and grid[ny][nx] == '1' and not seen[ny][nx]:
                            seen[ny][nx] = True
                            stack.append((ny, nx))
    return count
`,
        tests: [
          { name: 'Example grid', code: R`assert count_islands(["11000", "11000", "00100", "00011"]) == 3, 'Expected 3 islands'` },
          { name: 'Empty grid', code: R`assert count_islands([]) == 0, 'An empty grid has no islands'` },
          { name: 'All water', code: R`assert count_islands(["000", "000"]) == 0, 'No land means no islands'` },
          { name: 'Diagonals do not connect', code: R`grid = ["10" * 20 if i % 2 == 0 else "01" * 20 for i in range(40)]
assert count_islands(grid) == 800, 'A checkerboard of 1600 land cells has 800 separate islands because diagonals do not join'` },
          { name: 'Huge single island', code: R`assert count_islands(["1" * 200] * 200) == 1, 'A 200 by 200 grid of land is one island (avoid deep recursion)'` }
        ]
      },
      {
        id: 'cb-graphs-hops', title: 'Fewest hops', level: 'easy',
        prompt: `Write \`fewest_hops(n, edges, src, dst)\`. The graph has \`n\` nodes numbered \`0\` to \`n - 1\` and undirected edges given as pairs \`(a, b)\`.

- Return the smallest number of edges on a path from \`src\` to \`dst\`.
- Return \`0\` if they are the same node and \`-1\` if there is no path.
- \`n\` can be up to 100,000.

Example: with \`n = 6\` and edges \`[(0,1),(1,2),(0,3),(3,4),(4,2),(2,5)]\`, the answer from 0 to 5 is 3 (0, 1, 2, 5).`,
        starter: R`def fewest_hops(n, edges, src, dst):
    # your code here
    return -1

print(fewest_hops(6, [(0, 1), (1, 2), (0, 3), (3, 4), (4, 2), (2, 5)], 0, 5))
`,
        solution: R`from collections import deque

def fewest_hops(n, edges, src, dst):
    adj = [[] for _ in range(n)]
    for a, b in edges:
        adj[a].append(b)
        adj[b].append(a)
    dist = [-1] * n
    dist[src] = 0
    queue = deque([src])
    while queue:
        node = queue.popleft()
        if node == dst:
            return dist[node]
        for nxt in adj[node]:
            if dist[nxt] == -1:
                dist[nxt] = dist[node] + 1
                queue.append(nxt)
    return -1
`,
        tests: [
          { name: 'Example', code: R`assert fewest_hops(6, [(0, 1), (1, 2), (0, 3), (3, 4), (4, 2), (2, 5)], 0, 5) == 3, 'The shortest route is 0, 1, 2, 5 which is 3 hops'` },
          { name: 'Same node', code: R`assert fewest_hops(3, [(0, 1)], 2, 2) == 0, 'A node is zero hops from itself'` },
          { name: 'Not connected', code: R`assert fewest_hops(4, [(0, 1), (2, 3)], 0, 3) == -1, 'There is no path between the two components'` },
          { name: 'Ring', code: R`assert fewest_hops(5, [(0, 1), (1, 2), (2, 3), (3, 4), (4, 0)], 0, 3) == 2, 'Going backwards round the ring takes 2 hops'` },
          { name: 'Long chain', code: R`n = 50000
edges = [(i, i + 1) for i in range(n - 1)]
assert fewest_hops(n, edges, 0, n - 1) == n - 1, 'A chain of 50000 nodes needs 49999 hops (avoid recursion)'` }
        ]
      },
      {
        id: 'cb-graphs-course-order', title: 'Course schedule', level: 'medium',
        prompt: `There are \`n\` courses numbered \`0\` to \`n - 1\`. Each pair \`(a, b)\` in \`prereqs\` means you must finish course \`b\` before course \`a\`.

Write \`course_order(n, prereqs)\` that returns a list of all \`n\` courses in an order that respects every pair, or an empty list \`[]\` if no such order exists (because of a cycle).

- Any valid order is accepted.
- \`n\` can be up to 50,000 with up to 100,000 pairs.

Example: \`course_order(4, [(1, 0), (2, 0), (3, 1), (3, 2)])\` can return \`[0, 1, 2, 3]\`.`,
        starter: R`def course_order(n, prereqs):
    # your code here
    return list(range(n))

print(course_order(4, [(1, 0), (2, 0), (3, 1), (3, 2)]))
`,
        solution: R`from collections import deque

def course_order(n, prereqs):
    adj = [[] for _ in range(n)]
    indegree = [0] * n
    for a, b in prereqs:
        adj[b].append(a)
        indegree[a] += 1
    queue = deque(i for i in range(n) if indegree[i] == 0)
    order = []
    while queue:
        node = queue.popleft()
        order.append(node)
        for nxt in adj[node]:
            indegree[nxt] -= 1
            if indegree[nxt] == 0:
                queue.append(nxt)
    return order if len(order) == n else []
`,
        tests: [
          { name: 'Diamond', code: R`def valid(order, n, pre):
    if sorted(order) != list(range(n)):
        return False
    pos = {c: i for i, c in enumerate(order)}
    return all(pos[b] < pos[a] for a, b in pre)
pre = [(1, 0), (2, 0), (3, 1), (3, 2)]
assert valid(course_order(4, pre), 4, pre), 'The order must list every course once, with prerequisites first'` },
          { name: 'Cycle', code: R`assert course_order(2, [(0, 1), (1, 0)]) == [], 'Two courses that need each other cannot be ordered: return []'` },
          { name: 'No prerequisites', code: R`assert sorted(course_order(3, [])) == [0, 1, 2], 'With no pairs every course appears once'` },
          { name: 'Self dependency', code: R`assert course_order(1, [(0, 0)]) == [], 'A course that needs itself is a cycle'` },
          { name: 'Long chain', code: R`n = 20000
pre = [(i + 1, i) for i in range(n - 1)]
assert course_order(n, pre) == list(range(n)), 'A chain has exactly one valid order, 0 to n-1'` }
        ]
      },
      {
        id: 'cb-graphs-redundant-edge', title: 'The edge that closes a cycle', level: 'medium',
        prompt: `Nodes are numbered from 1. The list \`edges\` holds undirected edges \`[a, b]\` that are added one after another.

Write \`first_cycle_edge(edges)\` that returns the first edge, as a list \`[a, b]\`, whose addition connects two nodes that were already connected (so it closes a cycle). Return \`[]\` if no edge does.

- A repeated edge such as \`[1, 2]\` twice also closes a cycle.
- There can be up to 100,000 edges, so checking connectivity with a fresh search after each edge is too slow.

Example: \`[[1, 2], [2, 3], [3, 4], [1, 4], [1, 5]]\` gives \`[1, 4]\`.`,
        starter: R`def first_cycle_edge(edges):
    # your code here
    return []

print(first_cycle_edge([[1, 2], [2, 3], [3, 4], [1, 4], [1, 5]]))
`,
        solution: R`def first_cycle_edge(edges):
    parent = {}
    size = {}

    def find(x):
        if x not in parent:
            parent[x] = x
            size[x] = 1
        root = x
        while parent[root] != root:
            root = parent[root]
        while parent[x] != root:
            parent[x], x = root, parent[x]
        return root

    for a, b in edges:
        ra, rb = find(a), find(b)
        if ra == rb:
            return [a, b]
        if size[ra] < size[rb]:
            ra, rb = rb, ra
        parent[rb] = ra
        size[ra] += size[rb]
    return []
`,
        tests: [
          { name: 'Triangle', code: R`assert first_cycle_edge([[1, 2], [1, 3], [2, 3]]) == [2, 3], 'The edge [2, 3] closes the triangle'` },
          { name: 'Cycle in the middle', code: R`assert first_cycle_edge([[1, 2], [2, 3], [3, 4], [1, 4], [1, 5]]) == [1, 4], 'The first cycle is closed by [1, 4]'` },
          { name: 'No cycle', code: R`assert first_cycle_edge([[1, 2], [2, 3], [3, 4]]) == [], 'A path has no cycle: return []'` },
          { name: 'Repeated edge', code: R`assert first_cycle_edge([[1, 2], [3, 4], [1, 2]]) == [1, 2], 'The same edge twice closes a cycle of two'` },
          { name: 'Large graph', code: R`n = 60000
edges = [[i, i + 1] for i in range(1, n)] + [[1, n]]
assert first_cycle_edge(edges) == [1, n], 'The last edge joins the two ends of a long chain'` }
        ]
      },
      {
        id: 'cb-graphs-word-ladder', title: 'Word ladder', level: 'hard',
        prompt: `Write \`ladder_length(begin, end, words)\`. You start at the word \`begin\` and want to reach \`end\`. In each step you change exactly one letter, and every word you step onto must be in the list \`words\` (the start word does not have to be).

- Return the number of words in the shortest sequence, counting both \`begin\` and \`end\`. Return \`0\` if it is impossible.
- All words have the same length (up to 8) and \`begin\` differs from \`end\`.
- \`words\` can hold up to 20,000 words, so comparing every pair of words is too slow.

Example: \`ladder_length("hit", "cog", ["hot", "dot", "dog", "lot", "log", "cog"])\` is 5 (hit, hot, dot, dog, cog).`,
        starter: R`def ladder_length(begin, end, words):
    # your code here
    return 0

print(ladder_length("hit", "cog", ["hot", "dot", "dog", "lot", "log", "cog"]))
`,
        solution: R`from collections import deque, defaultdict

def ladder_length(begin, end, words):
    allowed = set(words)
    if end not in allowed:
        return 0
    buckets = defaultdict(list)
    for w in allowed | {begin}:
        for i in range(len(w)):
            buckets[w[:i] + '*' + w[i + 1:]].append(w)
    seen = {begin}
    queue = deque([(begin, 1)])
    while queue:
        word, steps = queue.popleft()
        if word == end:
            return steps
        for i in range(len(word)):
            key = word[:i] + '*' + word[i + 1:]
            for nxt in buckets[key]:
                if nxt not in seen:
                    seen.add(nxt)
                    queue.append((nxt, steps + 1))
            buckets[key] = []
    return 0
`,
        tests: [
          { name: 'Example', code: R`assert ladder_length("hit", "cog", ["hot", "dot", "dog", "lot", "log", "cog"]) == 5, 'hit, hot, dot, dog, cog is 5 words'` },
          { name: 'End word missing', code: R`assert ladder_length("hit", "cog", ["hot", "dot", "dog", "lot", "log"]) == 0, 'The end word must be in the list'` },
          { name: 'One step', code: R`assert ladder_length("ab", "ac", ["ac"]) == 2, 'One letter change gives a sequence of 2 words'` },
          { name: 'Unreachable', code: R`assert ladder_length("aaa", "ccc", ["aab", "abb", "ccc"]) == 0, 'No chain of single changes reaches ccc'` },
          { name: 'Large word list', code: R`from itertools import product
words = [''.join(p) for p in product('abcde', repeat=6)]
assert ladder_length('aaaaaa', 'eeeeee', words) == 7, 'Six letters differ, so the shortest chain has 7 words. Comparing all pairs of 15625 words is too slow: group words by pattern such as "a*cde"'` }
        ]
      },
      {
        id: 'cb-graphs-all-connected', title: 'When is everyone connected?', level: 'hard',
        prompt: `People are numbered \`0\` to \`n - 1\`. Each log entry \`(time, a, b)\` says that \`a\` and \`b\` became friends at that time. Entries come in no particular order. Friendship is mutual and friends of friends are connected.

Write \`all_connected_time(n, logs)\` that returns the earliest time at which everyone is connected to everyone else (directly or through others), or \`-1\` if that never happens.

- If \`n\` is 1, the answer is 0.
- \`n\` can be up to 60,000 and there can be up to 150,000 log entries. Re-running a search after every entry is too slow.

Example: \`all_connected_time(4, [(3, 0, 1), (5, 2, 3), (4, 1, 2)])\` is 5.`,
        starter: R`def all_connected_time(n, logs):
    # your code here
    return -1

print(all_connected_time(4, [(3, 0, 1), (5, 2, 3), (4, 1, 2)]))
`,
        solution: R`def all_connected_time(n, logs):
    if n == 1:
        return 0
    parent = list(range(n))
    size = [1] * n

    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x

    groups = n
    for time, a, b in sorted(logs):
        ra, rb = find(a), find(b)
        if ra != rb:
            if size[ra] < size[rb]:
                ra, rb = rb, ra
            parent[rb] = ra
            size[ra] += size[rb]
            groups -= 1
            if groups == 1:
                return time
    return -1
`,
        tests: [
          { name: 'Example', code: R`assert all_connected_time(4, [(3, 0, 1), (5, 2, 3), (4, 1, 2)]) == 5, 'The last link that joins the groups happens at time 5'` },
          { name: 'Never connected', code: R`assert all_connected_time(3, [(1, 0, 1)]) == -1, 'Person 2 never gets a friend'` },
          { name: 'One person', code: R`assert all_connected_time(1, []) == 0, 'A single person is already connected to everyone'` },
          { name: 'Unsorted with redundant links', code: R`logs = [(9, 0, 2), (2, 1, 2), (4, 0, 1), (7, 3, 2), (1, 3, 3)]
assert all_connected_time(4, logs) == 7, 'The link (7, 3, 2) is what finally joins person 3'` },
          { name: 'Large input', code: R`import random
random.seed(3)
n = 60000
first = [(i * 7919) % 99991 + 1 for i in range(n - 1)]
logs = [(first[i], i, i + 1) for i in range(n - 1)] + [(first[i] + 200000, i, i + 1) for i in range(0, n - 1, 1)]
random.shuffle(logs)
assert all_connected_time(n, logs) == max(first), 'Expected the largest time among the chain links'` }
        ]
      }
    ],
    quiz: [
      { q: 'Which structure does breadth-first search use to find the fewest edges between two nodes?', options: ['A queue', 'A stack', 'A max-heap', 'A sorted list'], answer: 0, why: 'A queue processes nodes in order of distance, so the first time you reach a node is by a shortest path.', level: 'easy' },
      { q: 'What is the time complexity of BFS or DFS on a graph with V nodes and E edges stored as adjacency lists?', options: ['O(V)', 'O(V + E)', 'O(V * E)', 'O(E log V)'], answer: 1, why: 'Each node is visited once and each edge is looked at once or twice.', level: 'easy' },
      { q: 'A topological order exists for a directed graph only if:', options: ['It is connected', 'It has no cycle', 'It is a tree', 'All edges have weights'], answer: 1, why: 'A cycle would require a node to come before itself, so only acyclic graphs (DAGs) can be ordered.', level: 'easy' },
      { q: 'What two operations does union-find provide?', options: ['push and pop', 'find the group of an item and merge two groups', 'insert and delete the minimum', 'sort and search'], answer: 1, why: 'Find returns a representative of the item’s group and union joins two groups.', level: 'easy' },
      { q: 'In Kahn’s algorithm for topological sort, how do you detect a cycle?', options: ['A node is pushed onto the queue twice', 'The output has fewer than n nodes when the queue empties', 'The queue never empties and the loop runs forever', 'Some node ends with an in-degree above its start'], answer: 1, why: 'Nodes on a cycle never reach in-degree zero, so they are never output.', level: 'medium' },
      { q: 'In BFS, when should you mark a node as visited?', options: ['When you pop it from the queue', 'When you push it onto the queue', 'After finishing all its neighbours', 'Only for the start node'], answer: 1, why: 'Marking on push stops the same node being queued many times, which would waste time and can blow up the queue.', level: 'medium' },
      { q: 'You need the shortest path between two cities where every road has a different length. Plain BFS is wrong because:', options: ['It cannot reach every city on a road map', 'It minimises the number of edges, not the total weight', 'It visits cities in alphabetical order', 'It needs the roads sorted by length first'], answer: 1, why: 'BFS counts hops; with different weights you need Dijkstra, which uses a priority queue.', level: 'medium' },
      { q: 'A problem asks you to merge groups as pairs arrive and repeatedly ask whether two items are in the same group. Which tool fits best?', options: ['Union-find', 'A max-heap', 'Binary search', 'A trie'], answer: 0, why: 'Union-find answers both merge and same-group questions in almost constant time.', level: 'medium' },
      { q: 'Union-find with path compression and union by size has a cost per operation of about:', options: ['O(n)', 'O(log n) exactly', 'O(alpha(n)), nearly constant', 'O(n log n)'], answer: 2, why: 'The inverse Ackermann function grows so slowly that it is under 5 for any realistic input.', level: 'hard' },
      { q: 'Counting islands on a 1000 by 1000 grid with a recursive DFS in Python fails on an all-land grid because:', options: ['The grid is too wide', 'The recursion depth reaches about a million frames', 'DFS cannot find connected cells', 'Memory for the visited array runs out first'], answer: 1, why: 'A single island makes the recursion as deep as the island is large, so use an explicit stack or BFS.', level: 'hard' },
      { q: 'To detect a cycle in a directed graph with DFS you need more than a visited set because:', options: ['Reaching a node twice is not a cycle; track the current path', 'A visited set misses self-loops, which need special care', 'The visited set grows too large on directed graphs', 'Directed edges must be reversed before the search'], answer: 0, why: 'A diamond reaches a node twice without a cycle, so you need three states: unvisited, on the current path and finished.', level: 'hard' },
      { q: 'A graph has V = 10,000 nodes and E = 20,000 edges. Compared with an adjacency matrix, an adjacency list for BFS uses:', options: ['More memory, since each list stores pointers', 'Far less memory (V + E, not V²) and faster scans', 'The same memory, since both store every edge', 'Less memory, but a slower BFS overall'], answer: 1, why: 'A matrix needs 100 million cells and scanning a row costs V even for a node with 2 neighbours.', level: 'hard' },
      { q: 'In an undirected graph stored as adjacency lists, an edge between u and v appears in how many lists?', options: ['One', 'Two: u’s and v’s', 'None', 'All of them'], answer: 1, why: 'Each endpoint lists the other as a neighbour.', level: 'easy' },
      { q: 'What is the in-degree of a node in a directed graph?', options: ['The number of edges leaving it', 'Its distance from the start', 'The number of edges arriving at it', 'The number of its neighbours’ neighbours'], answer: 2, why: 'In-degree counts incoming edges, which Kahn’s algorithm reduces to zero.', level: 'easy' },
      { q: 'Which structure does an iterative depth-first search use?', options: ['A stack', 'A queue', 'A heap', 'A sorted list'], answer: 0, why: 'Popping the most recent node goes deep before going wide.', level: 'easy' },
      { q: 'Which cells are the four neighbours of grid cell (r, c)?', options: ['(r + 1, c + 1) and the other diagonals', '(r, c) only', '(r + 2, c), (r − 2, c), (r, c + 2), (r, c − 2)', '(r − 1, c), (r + 1, c), (r, c − 1), (r, c + 1)'], answer: 3, why: 'Up, down, left and right, checked against the grid’s bounds.', level: 'easy' },
      { q: 'A connected undirected graph with no cycles is called…', options: ['A tree', 'A heap', 'A complete graph', 'A bipartite cycle'], answer: 0, why: 'It has exactly n − 1 edges and one path between any two nodes.', level: 'easy' },
      { q: 'Dijkstra’s algorithm needs the edge weights to be…', options: ['All equal', 'Integers', 'Non-negative', 'Sorted'], answer: 2, why: 'With a negative edge a node that was already settled could still get cheaper.', level: 'easy' },
      { q: 'Undirected edges 1–2, 2–3 and 4–5, plus a node 6 with no edges. How many connected components?', options: ['2', '4', '6', '3'], answer: 3, why: 'The groups are {1, 2, 3}, {4, 5} and {6}.', level: 'medium' },
      { q: 'On an empty 3 × 3 grid, how many steps does BFS need from the top-left cell to the bottom-right cell, moving up, down, left or right?', options: ['4', '2', '3', '9'], answer: 0, why: 'Two steps down and two steps right; BFS reaches it in the fourth layer.', level: 'medium' },
      { q: 'Edges a → b, a → c, b → d, c → d. Which order is NOT a valid topological order?', options: ['a, b, c, d', 'a, c, b, d', 'a, d, b, c', 'Both of the first two are invalid'], answer: 2, why: 'd needs b and c first, so it cannot come second.', level: 'medium' },
      { q: 'Every minute, fresh oranges next to a rotten one rot. How do you find when all are rotten?', options: ['A separate BFS from each fresh orange', 'One BFS with all rotten oranges queued at the start', 'A separate BFS from each rotten orange', 'Union-find over the fresh oranges'], answer: 1, why: 'A multi-source BFS spreads one layer per minute from every rotten orange together.', level: 'medium' },
      { q: 'Is the undirected triangle 0–1, 1–2, 2–0 bipartite?', options: ['Yes', 'Only if directed', 'Yes, with colours 0, 1, 0', 'No: an odd cycle cannot be two-coloured'], answer: 3, why: 'Colouring around a cycle of length 3 forces two neighbours to share a colour.', level: 'medium' },
      { q: 'Edges A → B (4), A → C (1), C → B (2), B → D (1). What is the shortest distance from A to D?', options: ['4', '5', '3', '6'], answer: 0, why: 'A → C → B costs 3, beating the direct 4, and B → D adds 1.', level: 'medium' },
      { q: 'Why can Dijkstra give a wrong answer when some edge weights are negative?', options: ['Negative keys overflow the heap and crash', 'A settled node could later get cheaper via a negative edge', 'Each node must be pushed many times, so it is slow', 'It loops forever on any negative edge'], answer: 1, why: 'The greedy "smallest distance is final" rule needs non-negative weights; use Bellman-Ford instead.', level: 'hard' },
      { q: 'What does Dijkstra’s algorithm cost with a binary heap and adjacency lists?', options: ['O(V + E)', 'O(V · E)', 'O((V + E) log V)', 'O(V²) always'], answer: 2, why: 'Each edge can push one heap entry, and each push or pop costs log V.', level: 'hard' },
      { q: 'Counting islands with union-find on an m × n grid: what is the initial count, and how does it change?', options: ['Start at the land cells; subtract one per successful union', 'Start at 0 and add one for each union', 'Start at m × n and subtract one per union', 'Start at the land cells; subtract one per land edge'], answer: 0, why: 'Each merge of two different groups removes one island from the count.', level: 'hard' },
      { q: 'When cloning a graph, why keep a dict from each original node to its copy?', options: ['To return the copies in sorted order', 'To store each edge once, not twice', 'To count the edges of the original graph', 'Cycles would cause duplicate copies or endless recursion'], answer: 3, why: 'The dict both marks a node as visited and gives back its existing copy.', level: 'hard' },
      { q: 'Edge weights are only 0 or 1. Which method finds shortest paths in O(V + E)?', options: ['Plain BFS that ignores the weights', 'A deque: 0-edges to the front, 1-edges to the back', 'Dijkstra with a heap, which is O(V + E) here', 'DFS that keeps the cheapest path found'], answer: 1, why: '0-1 BFS keeps the deque ordered by distance without a heap.', level: 'hard' },
      { q: 'Detecting a cycle in an undirected graph with DFS, why must you ignore the edge back to the parent?', options: ['The parent has not been visited yet', 'The parent is always grey, so it is skipped', 'Every undirected edge would look like a cycle', 'Skipping it halves the edges the search checks'], answer: 2, why: 'The edge you arrived on is listed in both directions, but it is not a cycle.', level: 'hard' }
    ],
    interview: [
      { q: 'When do you choose BFS and when DFS for a graph problem?', level: 'easy', points: [['BFS for fewest edges or levels', ['shortest', 'fewest', 'level', 'distance', 'layer']], ['DFS for exploring everything, components, cycles, ordering', ['explore', 'component', 'cycle', 'topolog', 'backtrack']], ['Both are O(V + E)', ['v + e', 'v+e', 'linear']], ['Memory differs: queue width versus stack depth', ['memory', 'space', 'queue', 'stack', 'depth']]], model: 'I use BFS when the answer is about the fewest steps, because it explores in layers and the first time it reaches a node is the shortest route in an unweighted graph. I use DFS when I need to explore everything: counting components, detecting cycles, producing a topological order, or backtracking. Both run in O(V plus E). The memory differs: BFS holds a whole frontier, which can be wide, while DFS holds the current path, which can be deep, and in Python I would use an explicit stack for very deep graphs.' },
      { q: 'Explain how topological sort works and how it detects a cycle.', level: 'medium', points: [['Order nodes so every edge points forward', ['before', 'edge', 'dependency', 'forward']], ['Kahn: repeatedly remove nodes with in-degree zero', ['in-degree', 'indegree', 'kahn', 'zero']], ['Or DFS and reverse the finishing order', ['dfs', 'finish', 'reverse', 'post']], ['Fewer nodes than n means a cycle; O(V + E)', ['cycle', 'fewer', 'o(v', 'linear']]], model: 'A topological sort lists the nodes of a directed acyclic graph so that every dependency comes before the things that need it. With Kahn’s algorithm I compute each node’s in-degree, queue the nodes with in-degree zero, and repeatedly pop one, output it and lower its neighbours’ in-degrees, queueing any that reach zero. If the output has fewer than n nodes, the rest sit on a cycle, so no order exists. A DFS version outputs nodes in reverse finishing order. Either way the cost is O(V plus E).' },
      { q: 'What is union-find, and how do path compression and union by size make it fast?', level: 'medium', points: [['Tracks disjoint groups with find and union', ['disjoint', 'group', 'find', 'union', 'component']], ['Each group has a root representative in a parent array', ['parent', 'root', 'representative']], ['Path compression flattens the tree during find', ['compress', 'flatten', 'shortcut']], ['Union by size or rank keeps trees shallow; near constant time', ['size', 'rank', 'shallow', 'alpha', 'ackermann', 'constant']]], model: 'Union-find tracks which items belong to the same group. Each item points to a parent, and a group is a tree whose root is its representative. Find follows parents to the root, and union links one root under the other. Two tricks make it fast: path compression, where find points every node it passes straight at the root, and union by size, where the smaller tree goes under the larger so trees stay shallow. Together they make each operation nearly constant, the inverse Ackermann function. I reach for it when edges arrive over time and I keep asking whether two items are connected, or how many groups remain.' },
      { q: 'You are given a large list of word pairs and need the shortest transformation between two words. How do you keep it from being quadratic?', level: 'hard', points: [['Model words as nodes, one-letter changes as edges', ['node', 'edge', 'graph', 'one letter']], ['Use BFS for the shortest sequence', ['bfs', 'shortest', 'breadth']], ['Group words by wildcard patterns to find neighbours', ['pattern', 'wildcard', 'bucket', 'group', 'hash']], ['Cost about n times word length rather than n squared', ['n squared', 'n^2', 'quadratic', 'length', 'linear']]], model: 'I treat each word as a node and connect words that differ in exactly one letter, then run BFS from the start word because it gives the fewest steps. The expensive part is finding neighbours: comparing every pair of words is quadratic. Instead I build a dictionary from wildcard patterns, such as the word with one position replaced by a star, to the words that share it. Words in the same bucket are neighbours, so each word costs the word length times a lookup, and the total is about n times the length. I also clear a bucket after using it so it is not scanned again.' },
      { q: 'How do you represent a graph in code, and when would you choose an adjacency matrix over adjacency lists?', level: 'easy', points: [['Adjacency lists: dict or list of neighbour lists', ['adjacency list', 'dict', 'neighbour', 'neighbor']], ['Lists use O(V + E) memory and suit sparse graphs', ['o(v + e)', 'sparse', 'memory']], ['Matrix uses O(V squared) memory but O(1) edge checks', ['matrix', 'v squared', 'o(v^2)', 'o(v²)', 'o(1)']], ['Choose a matrix only for small or dense graphs', ['dense', 'small']], ['Grids are implicit graphs: neighbours computed on the fly', ['grid', 'implicit']]], model: 'Usually I use adjacency lists: a dictionary or list where each node maps to the nodes it connects to, plus weights if needed. That takes memory proportional to nodes plus edges, which suits real graphs because they are mostly sparse, like a social network where each person has a few hundred friends. An adjacency matrix takes V squared memory but answers "is there an edge between u and v" in constant time, so I would only pick it for small or dense graphs. For grids I often build no structure at all and compute the four neighbours of a cell on the fly.' },
      { q: 'How do you count the islands in a grid of land and water?', level: 'easy', points: [['Scan every cell', ['scan', 'every cell', 'loop']], ['On unvisited land, count one island and flood fill it', ['flood', 'fill', 'count']], ['Flood fill with BFS or DFS over four neighbours', ['bfs', 'dfs', 'neighbour', 'neighbor']], ['Mark cells visited (or sink them) so each is processed once', ['mark', 'visited', 'sink']], ['O(m times n) time; use an explicit stack or queue for big grids', ['o(m', 'm times n', 'stack', 'queue', 'recursion']]], model: 'I scan the grid cell by cell. When I find land that I have not visited, that is a new island, so I add one to the count and flood fill from it: a BFS or DFS over the four neighbours that marks every connected land cell as visited, or overwrites it with water. Because each cell is marked once, the whole scan is linear in the number of cells, m times n. On a large all-land grid a recursive DFS in Python would hit the recursion limit, so I use a queue or an explicit stack for the fill.' },
      { q: 'Explain Dijkstra’s algorithm and its complexity.', level: 'medium', points: [['Shortest paths from one source with non-negative weights', ['non-negative', 'source', 'weight']], ['Min-heap of (distance, node); pop the smallest', ['heap', 'priority', 'smallest', 'min']], ['Relax edges: if dist[u] + w < dist[v], update and push', ['relax', 'update', 'dist[u] + w', 'shorter']], ['Skip stale heap entries whose distance is outdated', ['stale', 'outdated', 'skip', 'lazy']], ['O((V + E) log V) with a binary heap', ['log v', 'o((v + e)', 'e log v']]], model: 'Dijkstra finds shortest paths from one source when all weights are non-negative. I keep a distance table, initially infinite except the source at zero, and a min-heap of distance and node pairs. I pop the node with the smallest distance; that distance is final, because any other route would have to go through a node that is already at least as far. Then I relax its edges: if the distance to u plus the weight is smaller than the known distance to v, I update it and push the new pair. Old entries for the same node become stale and are skipped when popped. With a binary heap it costs V plus E times log V.' },
      { q: 'How do you check whether an undirected graph is bipartite?', level: 'medium', points: [['Two-colour the graph so every edge joins different colours', ['two colour', 'two-colour', 'colour', 'color']], ['BFS or DFS, giving each neighbour the opposite colour', ['bfs', 'dfs', 'opposite']], ['A neighbour with the same colour means not bipartite', ['same colour', 'same color', 'conflict']], ['Start from every uncoloured node to cover all components', ['component', 'every node', 'disconnected']], ['Equivalent to having no odd cycle; O(V + E)', ['odd cycle', 'o(v + e)']]], model: 'A graph is bipartite if I can split the nodes into two sides so that every edge goes across. I try to two-colour it. For each node that has no colour yet, which covers disconnected parts, I give it colour zero and run a BFS: every neighbour without a colour gets the opposite colour and is queued, and if a neighbour already has the same colour as the current node, the graph is not bipartite. This fails exactly when there is a cycle of odd length, such as a triangle. Each node and edge is processed once, so it is V plus E.' },
      { q: 'Detect a cycle in a directed graph using DFS. Why is a visited set not enough?', level: 'hard', points: [['Three states: unvisited, on the current path, finished', ['three', 'colour', 'color', 'grey', 'gray', 'on the path', 'state']], ['An edge to a node on the current path is a cycle', ['back edge', 'current path', 'grey', 'gray']], ['An edge to a finished node is fine (a diamond)', ['finished', 'black', 'diamond', 'two paths']], ['Run from every unvisited node', ['every', 'unvisited', 'all nodes']], ['O(V + E); iterative stack for deep graphs, or Kahn’s algorithm instead', ['o(v + e)', 'iterative', 'kahn']]], model: 'In a directed graph, reaching a node twice does not mean a cycle: in a diamond, a points to b and c, and both point to d, so d is reached twice with no loop. So I track three states. Unvisited nodes are white; when I enter a node it turns grey, meaning it is on the current path; when all its edges are done it turns black. Meeting a grey node means I have found an edge back into my own path, which is a cycle. Meeting a black node is fine. I start a DFS from every white node. It is linear in nodes plus edges, and Kahn’s algorithm is an iterative alternative.' },
      { q: 'In a grid with walls, empty cells and several exits, compute each empty cell’s distance to its nearest exit.', level: 'hard', points: [['Running BFS from every cell is too slow', ['every cell', 'too slow', 'each cell', 'quadratic']], ['Multi-source BFS: put all exits in the queue at distance 0', ['multi-source', 'all exits', 'multiple sources', 'together']], ['Expand layer by layer; the first time a cell is reached is its shortest distance', ['layer', 'first time', 'shortest']], ['Skip walls and already-set cells', ['wall', 'skip', 'visited', 'already']], ['O(m times n) time and space', ['o(m', 'm times n', 'linear']]], model: 'Running a BFS from each empty cell would repeat almost the same work for every cell, which is quadratic in the grid size. Instead I reverse the question and start from the exits. I put every exit into the queue at distance zero and run one breadth-first search. Each layer moves one step further from the nearest exit, so the first time I reach an empty cell, its distance is final, and I never touch it again. Walls are skipped. Cells never reached stay at infinity or minus one. Every cell enters the queue at most once, so it is linear in the number of cells.' }
    ]
  },
  {
    id: 'pat-heaps', title: 'Pattern: heaps and top-k', group: 'coding',
    uses: [
      'Operating-system and job schedulers keep tasks in a priority queue, so the most urgent task is always the next one popped in O(log n)',
      'Search and recommendation systems keep only the k best candidates in a small heap while scanning millions of scored items, instead of sorting all of them'
    ],
    tasks: [
      {
        id: 'cb-heaps-kth-largest', title: 'The k-th largest score', level: 'easy',
        prompt: `Write \`kth_largest(nums, k)\` that returns the k-th largest value in the list (counting duplicates, so \`[7, 7, 7]\` with \`k = 2\` gives 7).

- \`1 <= k <= len(nums)\` and \`nums\` can hold 200,000 numbers.
- Aim for O(n log k): keep a heap of size k rather than sorting everything.

Example: \`kth_largest([3, 2, 1, 5, 6, 4], 2)\` is 5.`,
        starter: R`def kth_largest(nums, k):
    # your code here
    return None

print(kth_largest([3, 2, 1, 5, 6, 4], 2))
`,
        solution: R`import heapq

def kth_largest(nums, k):
    heap = []
    for x in nums:
        if len(heap) < k:
            heapq.heappush(heap, x)
        elif x > heap[0]:
            heapq.heapreplace(heap, x)
    return heap[0]
`,
        tests: [
          { name: 'Example', code: R`assert kth_largest([3, 2, 1, 5, 6, 4], 2) == 5, 'The 2nd largest of [3, 2, 1, 5, 6, 4] is 5'` },
          { name: 'Duplicates count', code: R`assert kth_largest([3, 2, 3, 1, 2, 4, 5, 5, 6], 4) == 4, 'Sorted descending: 6, 5, 5, 4, ... so the 4th is 4'` },
          { name: 'Single value', code: R`assert kth_largest([1], 1) == 1, 'One value, k = 1'` },
          { name: 'Negatives', code: R`assert kth_largest([-1, -5, -3], 3) == -5, 'The 3rd largest of three values is the smallest, -5'` },
          { name: 'Large input', code: R`import random
random.seed(1)
nums = list(range(200000))
random.shuffle(nums)
assert kth_largest(nums, 100) == 199900, 'The 100th largest of 0..199999 is 199900'` }
        ]
      },
      {
        id: 'cb-heaps-last-stone', title: 'Smashing stones', level: 'easy',
        prompt: `Write \`last_stone(stones)\` for this game. Each turn, take the two heaviest stones with weights \`x <= y\` and smash them together:

- if \`x == y\`, both are destroyed;
- otherwise the stone of weight \`y - x\` is put back.

Return the weight of the last remaining stone, or \`0\` if no stones are left. The list can be empty.

Example: \`last_stone([2, 7, 4, 1, 8, 1])\` is 1.`,
        starter: R`def last_stone(stones):
    # your code here
    return 0

print(last_stone([2, 7, 4, 1, 8, 1]))
`,
        solution: R`import heapq

def last_stone(stones):
    heap = [-s for s in stones]
    heapq.heapify(heap)
    while len(heap) > 1:
        y = -heapq.heappop(heap)
        x = -heapq.heappop(heap)
        if y != x:
            heapq.heappush(heap, -(y - x))
    return -heap[0] if heap else 0
`,
        tests: [
          { name: 'Example', code: R`assert last_stone([2, 7, 4, 1, 8, 1]) == 1, 'Expected 1'` },
          { name: 'One stone', code: R`assert last_stone([5]) == 5, 'A single stone is never smashed'` },
          { name: 'Equal pair', code: R`assert last_stone([5, 5]) == 0, 'Equal stones destroy each other'` },
          { name: 'Empty', code: R`assert last_stone([]) == 0, 'No stones gives 0'` },
          { name: 'Chain of smashes', code: R`assert last_stone([10, 4, 3]) == 3, '10 and 4 leave 6; then 6 and 3 leave 3'` }
        ]
      },
      {
        id: 'cb-heaps-top-frequent', title: 'Most frequent words', level: 'medium',
        prompt: `Write \`top_frequent(words, k)\` that returns the \`k\` most frequent words as a list.

- Order by count, highest first. Words with the same count are ordered alphabetically.
- If there are fewer than \`k\` distinct words, return all of them. An empty input gives an empty list.
- The input can hold 100,000 words with thousands of distinct values.

Example: \`top_frequent(["a", "b", "a", "c", "b", "a"], 2)\` is \`["a", "b"]\`.`,
        starter: R`def top_frequent(words, k):
    # your code here
    return []

print(top_frequent(["a", "b", "a", "c", "b", "a"], 2))
`,
        solution: R`import heapq
from collections import Counter

def top_frequent(words, k):
    counts = Counter(words)
    best = heapq.nsmallest(k, counts.items(), key=lambda kv: (-kv[1], kv[0]))
    return [w for w, _ in best]
`,
        tests: [
          { name: 'Example', code: R`assert top_frequent(["a", "b", "a", "c", "b", "a"], 2) == ["a", "b"], 'a appears 3 times and b twice'` },
          { name: 'Ties alphabetical', code: R`assert top_frequent(["b", "a", "c"], 2) == ["a", "b"], 'All counts are 1, so alphabetical order decides'` },
          { name: 'k larger than distinct', code: R`assert top_frequent(["x", "y", "x"], 5) == ["x", "y"], 'Return all distinct words when k is too big'` },
          { name: 'Empty', code: R`assert top_frequent([], 3) == [], 'No words gives an empty list'` },
          { name: 'Large input', code: R`import random
random.seed(5)
words = []
for j in range(300):
    words += ['w%d' % j] * (j + 1)
random.shuffle(words)
assert top_frequent(words, 3) == ['w299', 'w298', 'w297'], 'The word w299 appears 300 times, w298 299 times, and so on'` }
        ]
      },
      {
        id: 'cb-heaps-meeting-rooms', title: 'How many meeting rooms?', level: 'medium',
        prompt: `Write \`min_rooms(intervals)\` where each interval is \`[start, end]\` for a meeting. Return the smallest number of rooms needed so that no two meetings in the same room overlap.

- A meeting that ends at time 5 and one that starts at time 5 can share a room.
- Intervals are not sorted. There can be up to 100,000 of them and \`start < end\`.
- An empty list needs 0 rooms.

Example: \`min_rooms([[0, 30], [5, 10], [15, 20]])\` is 2.`,
        starter: R`def min_rooms(intervals):
    # your code here
    return 0

print(min_rooms([[0, 30], [5, 10], [15, 20]]))
`,
        solution: R`import heapq

def min_rooms(intervals):
    ends = []
    for start, end in sorted(intervals):
        if ends and ends[0] <= start:
            heapq.heapreplace(ends, end)
        else:
            heapq.heappush(ends, end)
    return len(ends)
`,
        tests: [
          { name: 'Example', code: R`assert min_rooms([[0, 30], [5, 10], [15, 20]]) == 2, 'The first meeting overlaps both others, which do not overlap each other'` },
          { name: 'No overlap, unsorted', code: R`assert min_rooms([[7, 10], [2, 4]]) == 1, 'The meetings do not overlap'` },
          { name: 'Touching meetings', code: R`assert min_rooms([[1, 5], [5, 8]]) == 1, 'A meeting may start at the moment another ends'` },
          { name: 'Empty', code: R`assert min_rooms([]) == 0, 'No meetings need no rooms'` },
          { name: 'Large input', code: R`intervals = [[i, i + 3] for i in range(100000)]
assert min_rooms(intervals) == 3, 'At any moment three meetings are running'` }
        ]
      },
      {
        id: 'cb-heaps-running-median', title: 'Running median', level: 'hard',
        prompt: `Numbers arrive one at a time. Write \`running_medians(nums)\` that returns a list with the median of the numbers seen so far after each arrival.

- The median of an odd count is the middle value; for an even count it is the average of the two middle values.
- Return numbers that compare equal to the true median (for example \`4\` or \`4.0\`).
- There can be up to 200,000 numbers. Re-sorting or inserting into a sorted list every time is too slow.

Example: \`running_medians([5, 15, 1, 3])\` is \`[5, 10, 5, 4.0]\`.`,
        starter: R`def running_medians(nums):
    # your code here
    return []

print(running_medians([5, 15, 1, 3]))
`,
        solution: R`import heapq

def running_medians(nums):
    low = []   # max-heap (negated): the smaller half
    high = []  # min-heap: the larger half
    out = []
    for x in nums:
        if not low or x <= -low[0]:
            heapq.heappush(low, -x)
        else:
            heapq.heappush(high, x)
        if len(low) > len(high) + 1:
            heapq.heappush(high, -heapq.heappop(low))
        elif len(high) > len(low):
            heapq.heappush(low, -heapq.heappop(high))
        if len(low) > len(high):
            out.append(-low[0])
        else:
            out.append((-low[0] + high[0]) / 2)
    return out
`,
        tests: [
          { name: 'Example', code: R`assert running_medians([5, 15, 1, 3]) == [5, 10, 5, 4], 'Expected [5, 10, 5, 4]'` },
          { name: 'One number', code: R`assert running_medians([2]) == [2], 'A single number is its own median'` },
          { name: 'Empty', code: R`assert running_medians([]) == [], 'No numbers gives an empty list'` },
          { name: 'Descending input', code: R`assert running_medians([4, 3, 2, 1]) == [4, 3.5, 3, 2.5], 'Expected [4, 3.5, 3, 2.5]'` },
          { name: 'Large input', code: R`c = 100000
nums = [c]
for j in range(1, 100000):
    nums += [c + j, c - j]
assert len(nums) == 199999
nums.append(c + 100000)
expected = [c if i % 2 == 0 else c + 0.5 for i in range(len(nums))]
assert running_medians(nums) == expected, 'The medians alternate between 100000 and 100000.5 (two heaps keep this fast)'` }
        ]
      },
      {
        id: 'cb-heaps-network-delay', title: 'Signal delay', level: 'hard',
        prompt: `A network has nodes \`1\` to \`n\`. Each directed edge \`(u, v, w)\` carries a signal from \`u\` to \`v\` in \`w\` time units. A signal starts at node \`src\`.

Write \`network_delay(n, edges, src)\` that returns the time when **every** node has received the signal (the largest of the shortest travel times), or \`-1\` if some node is never reached.

- All \`w\` are positive integers. \`n\` can be up to 50,000 and there can be up to 100,000 edges, in any order.
- Repeating a relaxation pass over all edges until nothing changes is too slow.

Example: \`network_delay(4, [(2, 1, 1), (2, 3, 1), (3, 4, 1)], 2)\` is 2.`,
        starter: R`def network_delay(n, edges, src):
    # your code here
    return -1

print(network_delay(4, [(2, 1, 1), (2, 3, 1), (3, 4, 1)], 2))
`,
        solution: R`import heapq

def network_delay(n, edges, src):
    adj = [[] for _ in range(n + 1)]
    for u, v, w in edges:
        adj[u].append((v, w))
    dist = [None] * (n + 1)
    heap = [(0, src)]
    while heap:
        d, node = heapq.heappop(heap)
        if dist[node] is not None:
            continue
        dist[node] = d
        for nxt, w in adj[node]:
            if dist[nxt] is None:
                heapq.heappush(heap, (d + w, nxt))
    reached = dist[1:]
    if any(x is None for x in reached):
        return -1
    return max(reached)
`,
        tests: [
          { name: 'Example', code: R`assert network_delay(4, [(2, 1, 1), (2, 3, 1), (3, 4, 1)], 2) == 2, 'Node 4 hears after 1 + 1 = 2'` },
          { name: 'Unreachable node', code: R`assert network_delay(2, [(1, 2, 1)], 2) == -1, 'Node 1 can never be reached from node 2'` },
          { name: 'Single node', code: R`assert network_delay(1, [], 1) == 0, 'The source already has the signal'` },
          { name: 'Longer route is faster', code: R`assert network_delay(3, [(1, 2, 10), (1, 3, 1), (3, 2, 2)], 1) == 3, 'Node 2 is reached via node 3 in 3, not directly in 10'` },
          { name: 'Large graph', code: R`import random
random.seed(11)
n = 50000
edges = [(i, i + 1, 2) for i in range(1, n)] + [(i, i + 2, 3) for i in range(1, n - 1)]
random.shuffle(edges)
d = [0] * (n + 1)
d[1] = 0
d[2] = 2
for i in range(3, n + 1):
    d[i] = min(d[i - 1] + 2, d[i - 2] + 3)
assert network_delay(n, edges, 1) == d[n], 'Wrong delay on a large graph (use a heap, not repeated passes over all edges)'` }
        ]
      }
    ],
    quiz: [
      { q: 'What does Python’s heapq module give you by default?', options: ['A max-heap in a list', 'A min-heap in a list', 'A sorted linked list', 'A balanced search tree'], answer: 1, why: 'heappop returns the smallest item; for a max-heap you push negated values.', level: 'easy' },
      { q: 'What is the cost of pushing one item onto a heap of n items?', options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'], answer: 1, why: 'The item moves up at most the height of the tree, which is about log n.', level: 'easy' },
      { q: 'Which call reads the smallest item of a min-heap without removing it?', options: ['heap[0]', 'heap[-1]', 'heapq.peek(heap)', 'min(heap)'], answer: 0, why: 'The root of the heap is stored at index 0 and is read in O(1).', level: 'easy' },
      { q: 'A problem asks for the 10 highest-scoring items out of a stream of 50 million. What do you keep?', options: ['All 50 million items, sorted', 'A min-heap of size 10', 'A max-heap of all items', 'A hash set'], answer: 1, why: 'A min-heap of size k holds the k best so far and its root is the weakest of them, so each new item costs O(log k).', level: 'easy' },
      { q: 'What is the total cost of finding the k largest of n values with a size-k heap?', options: ['O(n)', 'O(n log k)', 'O(k log n)', 'O(n log n)'], answer: 1, why: 'Each of n items causes at most one push or replace costing O(log k).', level: 'medium' },
      { q: 'To get the k largest values with a heap of size k, which kind of heap do you use?', options: ['A max-heap, popping the largest k times', 'A min-heap, so the smallest of the current top k is easy to evict', 'Two max-heaps', 'A heap is the wrong tool'], answer: 1, why: 'The root is the item to throw away when a better one arrives, and in a min-heap the root is the smallest of the k kept.', level: 'medium' },
      { q: 'What is the cost of turning an existing list of n items into a heap with heapq.heapify?', options: ['O(n)', 'O(n log n)', 'O(log n)', 'O(n^2)'], answer: 0, why: 'Sifting down from the bottom level is linear overall, cheaper than n separate pushes.', level: 'medium' },
      { q: 'You push tuples (priority, task) and two tasks have the same priority. What can go wrong?', options: ['Nothing, since heapq keeps equal items in order', 'Python compares the tasks, which may raise TypeError', 'The heap keeps only one of the two tasks', 'The two tasks come out in a random order'], answer: 1, why: 'Tuples compare element by element, so add a unique counter as the second element to break ties.', level: 'medium' },
      { q: 'For the running median, why use two heaps?', options: ['A max-heap of the low half and a min-heap of the high half expose the middle', 'One heap holds the odd positions and the other the even positions', 'One heap stores duplicates so the other stays unique', 'Two heaps sort the stream in O(n), faster than one'], answer: 0, why: 'Keeping the halves balanced means the median is at one or both roots, in O(log n) per insertion.', level: 'hard' },
      { q: 'Dijkstra’s algorithm with a binary heap on V nodes and E edges has time complexity:', options: ['O(V + E)', 'O((V + E) log V)', 'O(V * E)', 'O(V^2 log V) always'], answer: 1, why: 'Each edge can push one entry costing O(log V), and each node is settled once.', level: 'hard' },
      { q: 'Dijkstra’s algorithm gives wrong answers when the graph contains:', options: ['Cycles', 'Negative edge weights', 'Parallel edges', 'Disconnected nodes'], answer: 1, why: 'It assumes that a node popped with the smallest distance is final, which a later negative edge can break.', level: 'hard' },
      { q: 'You need the k-th smallest of n numbers once, and n is small and fixed. Which is simplest and fine?', options: ['Sort and index, O(n log n)', 'A segment tree', 'A trie', 'Union-find'], answer: 0, why: 'A heap helps for streams, large n with small k or repeated queries, but for a one-off on small input sorting is the clearest answer.', level: 'hard' },
      { q: 'In a min-heap stored as a Python list, where is the smallest item?', options: ['At the end', 'In the middle', 'At index 0', 'Anywhere'], answer: 2, why: 'heap[0] is always the root.', level: 'easy' },
      { q: 'In a list-based heap, where are the children of the item at index i?', options: ['At 2i + 1 and 2i + 2', 'At i + 1 and i + 2', 'At i // 2', 'At 2i and 3i'], answer: 0, why: 'Level by level storage puts each node’s children at those positions.', level: 'easy' },
      { q: 'In a list-based heap, where is the parent of the item at index i (i > 0)?', options: ['i − 1', '(i − 1) // 2', '2i', 'i // 3'], answer: 1, why: 'It reverses the 2i + 1 and 2i + 2 rule.', level: 'easy' },
      { q: 'What does heapq.heappop cost on a heap of n items?', options: ['O(1)', 'O(n)', 'O(n log n)', 'O(log n)'], answer: 3, why: 'The last item moves to the root and sinks at most the height of the tree.', level: 'easy' },
      { q: 'What does heapq.nlargest(3, [4, 1, 7, 3, 9]) return?', options: ['[9, 7, 4]', '[4, 7, 9]', '[1, 3, 4]', '[9, 7, 4, 3]'], answer: 0, why: 'It returns the three largest values, largest first.', level: 'easy' },
      { q: 'What shape does a binary heap have?', options: ['A sorted array of values', 'A complete binary tree in an array', 'A linked list of sorted nodes', 'A balanced binary search tree'], answer: 1, why: 'Every level is full except possibly the last, which fills from the left.', level: 'easy' },
      { q: 'After heapq.heapify(h) with h = [5, 3, 8, 1], what is h[0]?', options: ['5', '3', '1', '8'], answer: 2, why: 'heapify makes the smallest value the root.', level: 'medium' },
      { q: 'You push 4, 1 and 3 as negated values into heapq for a max-heap. What does the first pop give after negating back?', options: ['1', '3', '−4', '4'], answer: 3, why: '−4 is the smallest key, which is the largest original value.', level: 'medium' },
      { q: 'Merging k sorted lists with N items in total using a heap of the current heads costs…', options: ['O(N log k)', 'O(N log N)', 'O(N k)', 'O(k log N)'], answer: 0, why: 'Each of the N items is pushed and popped once in a heap of at most k entries.', level: 'medium' },
      { q: 'For minimum meeting rooms, a min-heap holds the end times of meetings in progress. What does its root tell you?', options: ['The longest meeting', 'The earliest time a room becomes free', 'The number of rooms', 'The latest start'], answer: 1, why: 'If the next meeting starts at or after the root, that room can be reused.', level: 'medium' },
      { q: 'Words a, b, a, c, b, a: which are the 2 most frequent?', options: ['b and c', 'a and c', 'a and b', 'Only a'], answer: 2, why: 'Counts are a 3, b 2, c 1.', level: 'medium' },
      { q: 'A min-heap of size 2 tracks the 2nd largest value of a stream. After 4, 5, 8 and 2 arrive, what is the answer?', options: ['5', '4', '8', '2'], answer: 0, why: 'The heap keeps 5 and 8; its root 5 is the 2nd largest.', level: 'medium' },
      { q: 'Why is heapify O(n) rather than O(n log n)?', options: ['It skips half the items, which are never placed', 'It uses counting sort, which runs in O(n)', 'It only sifts the root, which is O(log n)', 'Most nodes are near the bottom and sink only a little'], answer: 3, why: 'Half the nodes are leaves that do not move, a quarter move at most one level, and so on.', level: 'hard' },
      { q: 'Running median with the lower half allowed one extra item: after 5 numbers, how big are the halves?', options: ['3 and 2', '2 and 3', '5 and 0', '4 and 1'], answer: 0, why: 'Sizes differ by at most one, and the lower half takes the extra item.', level: 'hard' },
      { q: 'heapq cannot remove an arbitrary item efficiently. What is the usual workaround?', options: ['Remove it with list.remove, which is O(1)', 'Lazy deletion: mark it removed and skip it at the top', 'Swap it with heap[0] and pop, which is O(1)', 'Set its priority to zero so it sinks out'], answer: 1, why: 'Skipping marked items at pop time keeps each operation O(log n) amortised.', level: 'hard' },
      { q: 'Rows and columns of an n × n matrix are sorted. Using a heap seeded with the first column, what does finding the k-th smallest cost?', options: ['O(n²)', 'O(k log n)', 'O(n log k)', 'O(k)'], answer: 1, why: 'k pops, each followed by at most one push, on a heap of at most n entries.', level: 'hard' },
      { q: 'With a lazy Dijkstra, a node is popped a second time with a larger distance than recorded. What should happen?', options: ['Update its neighbours again', 'Stop the algorithm', 'Skip it, because it is a stale entry', 'Push it back'], answer: 2, why: 'Only the entry matching dist[node] is current; older entries are leftovers.', level: 'hard' },
      { q: 'Can "aaabc" be rearranged so that no two neighbours are equal?', options: ['No, a appears 3 times', 'Yes, for example "abaca"', 'Only as "aaabc"', 'Yes, but only with two a’s removed'], answer: 1, why: 'The limit for n = 5 is (5 + 1) // 2 = 3, so three a’s fit at positions 0, 2 and 4.', level: 'hard' }
    ],
    interview: [
      { q: 'What is a heap and what operations is it good at?', level: 'easy', points: [['A tree stored in an array where each parent is smaller (or larger) than its children', ['parent', 'complete', 'array', 'tree']], ['Peek the min or max in O(1)', ['o(1)', 'peek', 'root']], ['Push and pop in O(log n)', ['log n', 'push', 'pop']], ['Not good for arbitrary search or sorted iteration', ['search', 'sorted', 'arbitrary', 'lookup']]], model: 'A heap is a complete binary tree stored in an array where every parent is no larger than its children in a min-heap, or no smaller in a max-heap. The extreme item is always at the root, so I can read it in constant time, and pushing or popping costs O(log n). Building from a list with heapify is linear. It is the right structure for a priority queue. It is not good for searching an arbitrary value or iterating in sorted order, because only the root is guaranteed to be the extreme.' },
      { q: 'How would you find the k most frequent items in a very large stream, and what is the complexity?', level: 'medium', points: [['Count with a hash map', ['hash', 'counter', 'dictionary', 'map']], ['Keep a heap of size k of the best counts', ['heap of size k', 'size k', 'min-heap', 'min heap']], ['O(n log k) rather than O(n log n)', ['n log k', 'log k']], ['Memory: distinct items for counts; mention approximate sketches for huge cardinality', ['memory', 'distinct', 'sketch', 'approximate']]], model: 'First I count occurrences with a hash map. Then I scan the counts with a min-heap capped at size k: if the heap is not full I push, otherwise I replace the root when the new count is higher. That costs O(n log k) instead of sorting everything in O(n log n), and the heap needs only k entries. The counting still needs memory for each distinct item, so for a huge number of distinct items I would mention an approximate approach such as a count-min sketch. I would also settle how ties are broken.' },
      { q: 'Explain how to keep the median of a stream up to date.', level: 'hard', points: [['Max-heap for the lower half, min-heap for the upper half', ['max-heap', 'min-heap', 'two heaps', 'lower', 'upper', 'half']], ['Rebalance so sizes differ by at most one', ['balance', 'size', 'differ']], ['Median at the roots', ['root', 'top', 'peek']], ['O(log n) per insert, O(1) to read', ['log n', 'o(1)']]], model: 'I use two heaps. A max-heap holds the smaller half of the numbers and a min-heap holds the larger half. For each new number I push it to the correct side, then rebalance so the sizes differ by at most one. If one heap is larger, its root is the median; if they are equal, the median is the average of the two roots. Each insertion costs O(log n) and reading the median is constant. Sorting after every arrival would cost O(n log n) each time, and inserting into a sorted list is O(n) because of shifting.' },
      { q: 'When would you use Dijkstra with a heap, and what are its limits?', level: 'hard', points: [['Shortest path with non-negative weights', ['non-negative', 'weight', 'shortest']], ['Pop the closest unsettled node, relax its edges', ['relax', 'closest', 'smallest', 'pop']], ['O((V + E) log V) with a binary heap', ['log v', 'e log', 'v + e']], ['Fails with negative edges; BFS suffices if unweighted', ['negative', 'bellman', 'bfs', 'unweighted']]], model: 'I use Dijkstra to find shortest paths from one source when all edge weights are non-negative. I keep a heap of candidate distances; each time I pop the smallest, if that node is not yet settled I fix its distance and push the better distances of its neighbours. With a binary heap the cost is O of V plus E times log V. If every edge has the same cost, plain BFS is simpler and faster. With negative edges Dijkstra can be wrong, and I would switch to Bellman-Ford, accepting a cost of V times E.' },
      { q: 'Compare a heap with a sorted list for keeping track of the smallest item while items keep arriving.', level: 'easy', points: [['Heap: push and pop O(log n), peek O(1)', ['log n', 'push', 'pop', 'peek']], ['Sorted list: insert is O(n) because items shift', ['o(n)', 'shift', 'insert']], ['Heap only orders the root, not everything', ['root', 'not sorted', 'partial']], ['Choose a heap when you repeatedly need the best item', ['repeatedly', 'best', 'next', 'priority']], ['A sorted list is fine if you need full order once', ['once', 'sort', 'full order']]], model: 'A heap keeps only a partial order: the smallest item is always at the root, so peeking is constant time, and pushing or popping costs log n because an item moves at most the height of the tree. A sorted list keeps full order, but inserting a new item into the middle shifts everything after it, which is linear. So when items keep arriving and I repeatedly need the current best, such as the next task or the closest event, a heap wins. If I only need everything in order once at the end, sorting once is simpler and just as fast.' },
      { q: 'How do you use Python’s heapq as a max-heap, and how do you handle ties between items?', level: 'easy', points: [['heapq is a min-heap only', ['min-heap', 'min heap', 'smallest']], ['Push negated keys and negate again when popping', ['negat', 'minus', '-x']], ['Push tuples (priority, counter, item)', ['tuple', 'counter', 'priority']], ['The counter avoids comparing items that cannot be compared and keeps arrival order', ['compare', 'typeerror', 'tie', 'arrival', 'stable']]], model: 'Python’s heapq only provides a min-heap, so for a max-heap I push the negated key and negate it again when I pop. For records I push tuples, and tuples compare item by item, so if two priorities are equal Python moves on to the next item. If that is a dict or a custom object it may raise a TypeError, and even if it works it orders ties arbitrarily. So I push priority, then an increasing counter, then the item. The counter breaks ties in arrival order and Python never needs to compare the items themselves.' },
      { q: 'Walk me through merging k sorted lists into one sorted list.', level: 'medium', points: [['Push the first item of each list into a min-heap', ['first item', 'head', 'push']], ['Store (value, list index, position) so you know where to continue', ['list index', 'position', 'tuple', 'which list']], ['Pop the smallest, append it, push the next item from the same list', ['pop', 'next item', 'same list']], ['O(N log k) time, O(k) heap space', ['n log k', 'log k', 'o(k)']], ['Compare: concatenating and sorting is O(N log N)', ['concatenat', 'n log n', 'sort everything']]], model: 'I put the first item of each non-empty list into a min-heap, as a tuple of value, list index and position, so I know where each value came from. Then I repeatedly pop the smallest value, append it to the output and push the next item from the same list if there is one. The heap never holds more than k entries, so each push and pop costs log k, and with N items in total the whole merge is N log k. Concatenating everything and sorting would cost N log N, and the heap version also works when the lists are streams too large to load at once.' },
      { q: 'Find the k points closest to the origin from a large list of points.', level: 'medium', points: [['Use squared distance; no square root needed', ['squared', 'square root', 'x*x', 'x * x']], ['Max-heap of size k (negated distances)', ['max-heap', 'max heap', 'size k', 'negat']], ['Push each point; pop the farthest when the heap exceeds k', ['pop', 'exceed', 'farthest']], ['O(n log k) time, O(k) space', ['n log k', 'o(k)']], ['Alternatives: sorting O(n log n), quickselect average O(n)', ['sort', 'quickselect', 'average']]], model: 'Distance order is the same as squared distance order, so I skip the square root. I keep a max-heap of size k, using negated squared distances with heapq. For each point I push it, and if the heap now holds more than k points, I pop the farthest one. At the end the heap holds the k closest. That is n log k time and only k points of memory, which works on a stream. Sorting all points is simpler but n log n and needs all of them in memory, and quickselect gives linear time on average if I can modify the array.' },
      { q: 'Design a task scheduler that always runs the highest-priority task and lets callers change a task’s priority or cancel it.', level: 'hard', points: [['Heap of (priority, counter, task id)', ['heap', 'priority', 'counter']], ['A dict from task id to its current entry', ['dict', 'map', 'entry', 'task id']], ['Change or cancel by marking the old entry stale (lazy deletion)', ['lazy', 'stale', 'mark', 'removed']], ['Pop skips stale entries until a live one appears', ['skip', 'until', 'live', 'valid']], ['O(log n) amortised per operation; rebuild if stale entries pile up', ['log n', 'amortis', 'amortiz', 'rebuild', 'compact']]], model: 'I keep a heap of priority, counter and task id, with priorities negated if larger means more urgent, and a dictionary from task id to its current heap entry. heapq cannot delete from the middle, so to change a priority I mark the old entry as removed and push a new entry; to cancel I just mark it. When the scheduler pops, it discards marked entries until it finds a live one. Each push and pop is log n, and each stale entry is popped at most once, so the cost is log n amortised. If cancelled entries ever dominate the heap, I rebuild it from the live entries in linear time.' },
      { q: 'Why does building a heap with heapify take linear time, while pushing n items one by one takes n log n?', level: 'hard', points: [['heapify sifts down from the last parent to the root', ['sift down', 'last parent', 'bottom up', 'bottom-up']], ['About half the nodes are leaves and do no work', ['half', 'leaves', 'leaf']], ['A node at height h moves at most h levels; few nodes are high', ['height', 'few', 'levels']], ['Sum of n/2^(h+1) times h is O(n)', ['sum', 'series', 'o(n)', 'linear']], ['n pushes each sift up up to log n levels', ['push', 'sift up', 'n log n']]], model: 'Pushing items one by one sifts each new item up from the bottom, and a late item can travel all log n levels, giving n log n. Heapify works the other way: it starts at the last parent and sifts each node down towards the leaves. About half of the nodes are leaves and do nothing, a quarter can move at most one level, an eighth at most two, and so on. Only the root can move the full height. Adding up n over two to the h plus one, times h, gives a series bounded by a constant times n, so heapify is linear.' }
    ]
  },
  {
    id: 'pat-dp', title: 'Pattern: dynamic programming', group: 'coding',
    uses: [
      'Spell checkers, diff tools and DNA alignment compute edit distance or longest common subsequence with a table, so two long texts are compared without trying every alignment',
      'Resource planning such as budget allocation, cutting stock or choosing ads for a fixed space is a knapsack-style table that finds the best total value under a limit'
    ],
    tasks: [
      {
        id: 'cb-dp-stair-ways', title: 'Climbing stairs, three step sizes', level: 'easy',
        prompt: `A staircase has \`n\` steps. You can climb 1, 2 or 3 steps at a time.

Write \`stair_ways(n)\` that returns the number of different sequences of moves that reach the top exactly.

- \`n\` is between 0 and 60. For \`n = 0\` there is 1 way (do nothing).
- The answer can be large; Python integers handle it.
- A plain recursion that recomputes the same values will be too slow for \`n = 40\`.

Example: \`stair_ways(3)\` is 4 (1+1+1, 1+2, 2+1, 3).`,
        starter: R`def stair_ways(n):
    # your code here
    return 0

print(stair_ways(3))
`,
        solution: R`def stair_ways(n):
    ways = [0] * (n + 1)
    ways[0] = 1
    for i in range(1, n + 1):
        for step in (1, 2, 3):
            if i >= step:
                ways[i] += ways[i - step]
    return ways[n]
`,
        tests: [
          { name: 'Zero steps', code: R`assert stair_ways(0) == 1, 'There is one way to climb zero steps: do nothing'` },
          { name: 'One and two', code: R`assert stair_ways(1) == 1 and stair_ways(2) == 2, 'n = 1 gives 1 way and n = 2 gives 2'` },
          { name: 'Example', code: R`assert stair_ways(3) == 4, 'n = 3 gives 1+1+1, 1+2, 2+1, 3'` },
          { name: 'Five steps', code: R`assert stair_ways(5) == 13, 'ways(5) = ways(4) + ways(3) + ways(2) = 7 + 4 + 2'` },
          { name: 'Large n', code: R`assert stair_ways(40) == 23837527729, 'stair_ways(40) should be 23837527729 (store results instead of recomputing)'` }
        ]
      },
      {
        id: 'cb-dp-max-loot', title: 'No two neighbours', level: 'easy',
        prompt: `A street has houses in a row, each holding some money. You may take from any set of houses as long as no two **adjacent** houses are both chosen.

Write \`max_loot(houses)\` that returns the largest total you can take.

- \`houses\` is a list of non-negative integers and can be empty (answer 0).
- It can hold up to 100,000 houses, so avoid deep recursion.

Example: \`max_loot([2, 7, 9, 3, 1])\` is 12 (houses 2, 9 and 1).`,
        starter: R`def max_loot(houses):
    # your code here
    return 0

print(max_loot([2, 7, 9, 3, 1]))
`,
        solution: R`def max_loot(houses):
    take, skip = 0, 0
    for money in houses:
        take, skip = skip + money, max(take, skip)
    return max(take, skip)
`,
        tests: [
          { name: 'Example', code: R`assert max_loot([2, 7, 9, 3, 1]) == 12, 'Take 2, 9 and 1 for 12'` },
          { name: 'Empty street', code: R`assert max_loot([]) == 0, 'No houses, no money'` },
          { name: 'One house', code: R`assert max_loot([5]) == 5, 'Take the only house'` },
          { name: 'Skip the middle', code: R`assert max_loot([1, 2, 3, 1]) == 4, 'Take 1 and 3'` },
          { name: 'Long street', code: R`assert max_loot([1] * 100000) == 50000, 'Every second house of 100000 gives 50000'` }
        ]
      },
      {
        id: 'cb-dp-coin-change', title: 'Fewest coins', level: 'medium',
        prompt: `Write \`fewest_coins(coins, amount)\` that returns the smallest number of coins that add up to exactly \`amount\`, or \`-1\` if it cannot be done.

- \`coins\` is a list of distinct positive integers and you have an unlimited supply of each.
- \`amount\` is between 0 and 20,000. For \`amount = 0\` the answer is 0.
- Greedy (always take the biggest coin) is not always correct.

Example: \`fewest_coins([1, 2, 5], 11)\` is 3 (5 + 5 + 1).`,
        starter: R`def fewest_coins(coins, amount):
    # your code here
    return -1

print(fewest_coins([1, 2, 5], 11))
`,
        solution: R`def fewest_coins(coins, amount):
    INF = float('inf')
    best = [0] + [INF] * amount
    for a in range(1, amount + 1):
        for c in coins:
            if c <= a and best[a - c] + 1 < best[a]:
                best[a] = best[a - c] + 1
    return best[amount] if best[amount] != INF else -1
`,
        tests: [
          { name: 'Example', code: R`assert fewest_coins([1, 2, 5], 11) == 3, '5 + 5 + 1 uses 3 coins'` },
          { name: 'Impossible', code: R`assert fewest_coins([2], 3) == -1, 'Only even totals can be made with a coin of 2'` },
          { name: 'Zero amount', code: R`assert fewest_coins([1], 0) == 0, 'Amount 0 needs no coins'` },
          { name: 'Greedy fails', code: R`assert fewest_coins([1, 3, 4], 6) == 2, '3 + 3 is better than 4 + 1 + 1'` },
          { name: 'Large amount', code: R`assert fewest_coins([1, 5, 10, 25, 50, 100], 10000) == 100, '100 coins of 100 make 10000'` }
        ]
      },
      {
        id: 'cb-dp-edit-distance', title: 'Edit distance', level: 'medium',
        prompt: `Write \`edit_distance(a, b)\` that returns the fewest single-character operations needed to turn string \`a\` into string \`b\`. The operations are: insert a character, delete a character, replace a character.

- Both strings can be empty and are up to 600 characters long.
- The answer for an empty string and a string of length m is m.

Example: \`edit_distance("kitten", "sitting")\` is 3 (replace k with s, replace e with i, insert g).`,
        starter: R`def edit_distance(a, b):
    # your code here
    return 0

print(edit_distance("kitten", "sitting"))
`,
        solution: R`def edit_distance(a, b):
    prev = list(range(len(b) + 1))
    for i in range(1, len(a) + 1):
        cur = [i] + [0] * len(b)
        for j in range(1, len(b) + 1):
            if a[i - 1] == b[j - 1]:
                cur[j] = prev[j - 1]
            else:
                cur[j] = 1 + min(prev[j - 1], prev[j], cur[j - 1])
        prev = cur
    return prev[len(b)]
`,
        tests: [
          { name: 'Example', code: R`assert edit_distance("kitten", "sitting") == 3, 'Expected 3'` },
          { name: 'Empty string', code: R`assert edit_distance("", "abc") == 3 and edit_distance("abc", "") == 3, 'Turning "" into "abc" takes 3 insertions'` },
          { name: 'Identical', code: R`assert edit_distance("same", "same") == 0, 'Equal strings need no edits'` },
          { name: 'Longer words', code: R`assert edit_distance("intention", "execution") == 5, 'Expected 5'` },
          { name: 'Long strings', code: R`assert edit_distance("ab" * 300, "ba" * 300) == 2, 'Delete the first a and add an a at the end: 2 edits'` }
        ]
      },
      {
        id: 'cb-dp-longest-increasing', title: 'Longest increasing subsequence', level: 'hard',
        prompt: `Write \`longest_increasing(nums)\` that returns the length of the longest **strictly increasing subsequence** of the list. A subsequence keeps the original order but may skip elements.

- \`nums\` can be empty (answer 0) and can hold up to 150,000 integers.
- An O(n^2) table will be too slow; an O(n log n) method exists.

Example: \`longest_increasing([10, 9, 2, 5, 3, 7, 101, 18])\` is 4 (for example 2, 3, 7, 18).`,
        starter: R`def longest_increasing(nums):
    # your code here
    return 0

print(longest_increasing([10, 9, 2, 5, 3, 7, 101, 18]))
`,
        solution: R`from bisect import bisect_left

def longest_increasing(nums):
    tails = []  # tails[i] = smallest last value of an increasing subsequence of length i + 1
    for x in nums:
        i = bisect_left(tails, x)
        if i == len(tails):
            tails.append(x)
        else:
            tails[i] = x
    return len(tails)
`,
        tests: [
          { name: 'Example', code: R`assert longest_increasing([10, 9, 2, 5, 3, 7, 101, 18]) == 4, 'Expected 4'` },
          { name: 'Empty', code: R`assert longest_increasing([]) == 0, 'An empty list has length 0'` },
          { name: 'Equal values are not increasing', code: R`assert longest_increasing([7, 7, 7, 7]) == 1, 'Strictly increasing: equal values do not count'` },
          { name: 'Decreasing', code: R`assert longest_increasing([5, 4, 3, 2, 1]) == 1, 'Any single element is a subsequence of length 1'` },
          { name: 'Large ascending input', code: R`assert longest_increasing(list(range(150000))) == 150000, 'The whole list is increasing. O(n^2) is too slow for 150000 values'` }
        ]
      },
      {
        id: 'cb-dp-segment-count', title: 'Ways to split a string into words', level: 'hard',
        prompt: `Write \`segment_count(s, words)\` that returns the number of different ways to split the string \`s\` into a sequence of words from the list \`words\` (words can be reused).

- Two splits are different if they cut the string at different places.
- An empty string has exactly 1 way. If no split exists, return 0.
- \`s\` is up to 200 characters and \`words\` has up to 50 distinct lowercase words. The count can be huge, so trying every split by recursion is too slow.

Example: \`segment_count("catsanddog", ["cat", "cats", "and", "sand", "dog"])\` is 2 (cat sand dog and cats and dog).`,
        starter: R`def segment_count(s, words):
    # your code here
    return 0

print(segment_count("catsanddog", ["cat", "cats", "and", "sand", "dog"]))
`,
        solution: R`def segment_count(s, words):
    vocab = set(words)
    lengths = sorted({len(w) for w in vocab})
    ways = [0] * (len(s) + 1)
    ways[0] = 1
    for i in range(1, len(s) + 1):
        for n in lengths:
            if n <= i and ways[i - n] and s[i - n:i] in vocab:
                ways[i] += ways[i - n]
    return ways[len(s)]
`,
        tests: [
          { name: 'Example', code: R`assert segment_count("catsanddog", ["cat", "cats", "and", "sand", "dog"]) == 2, 'cat sand dog and cats and dog'` },
          { name: 'Three ways', code: R`assert segment_count("pineapplepenapple", ["apple", "pen", "applepen", "pine", "pineapple"]) == 3, 'Expected 3 different splits'` },
          { name: 'Impossible', code: R`assert segment_count("catsandog", ["cats", "dog", "sand", "and", "cat"]) == 0, 'No split covers the whole string'` },
          { name: 'Empty string', code: R`assert segment_count("", ["a"]) == 1, 'The empty string has one split, using no words'` },
          { name: 'Exponentially many splits', code: R`a, b = 1, 1
for _ in range(79):
    a, b = b, a + b
assert segment_count("a" * 80, ["a", "aa"]) == b, 'Splitting 80 letters into a and aa has 37889062373143906 ways; count them with a table, do not list them'` }
        ]
      }
    ],
    quiz: [
      { q: 'Which two properties make a problem suitable for dynamic programming?', options: ['Overlapping subproblems and optimal substructure', 'A sorted input and a graph', 'Recursion and a loop', 'Only integer inputs'], answer: 0, why: 'The same smaller problems recur, and the best answer is built from best answers to smaller ones.', level: 'easy' },
      { q: 'What is memoisation?', options: ['Sorting the input first', 'Caching the result of each subproblem so it is computed once', 'Replacing recursion with a stack', 'Compressing the input'], answer: 1, why: 'A dictionary or array stores answers by their state, turning repeated work into a lookup.', level: 'easy' },
      { q: 'Which phrasing most often signals DP?', options: ['"Sort the list"', '"Count the number of ways" or "find the minimum cost"', '"Find a value in a sorted array"', '"Reverse the string"'], answer: 1, why: 'Counting ways, minimising a cost, maximising a value or finding a longest sequence typically decompose into smaller subproblems.', level: 'easy' },
      { q: 'What is the first thing to define when you design a DP solution?', options: ['The state: what each subproblem means', 'The base cases for the smallest input', 'The order in which to fill the table', 'Whether to use recursion or a loop'], answer: 0, why: 'Once you know exactly what dp[i] or dp[i][j] means, the recurrence and base cases follow.', level: 'easy' },
      { q: 'Naive recursive Fibonacci takes exponential time. Memoising it makes it:', options: ['O(n)', 'O(log n)', 'O(n^2)', 'Still exponential'], answer: 0, why: 'There are only n distinct states and each is computed once with constant work.', level: 'medium' },
      { q: 'DP time complexity is usually estimated as:', options: ['Number of states times the work per state', 'Depth of the recursion times the input size', 'Number of base cases times the input size', 'Size of the answer times the input size'], answer: 0, why: 'Edit distance has n times m states with constant work each, so O(nm).', level: 'medium' },
      { q: 'A bottom-up table where row i depends only on row i - 1 can usually be shrunk to:', options: ['Two rows (or one), reducing space', 'A hash set', 'A heap', 'No change is possible'], answer: 0, why: 'You keep only the previous row, so space drops from O(nm) to O(m).', level: 'medium' },
      { q: 'You want the fewest coins for a total, with arbitrary coin values. Why is a greedy choice of the largest coin unsafe?', options: ['Greedy takes O(amount²) time to pick coins', 'A locally best coin can block the best total', 'Greedy fails whenever a coin of 1 exists', 'Greedy cannot handle more than three coins'], answer: 1, why: 'Greedy has no way to undo a choice, while DP compares every option for each amount.', level: 'medium' },
      { q: 'The O(n log n) method for longest increasing subsequence keeps:', options: ['A sorted list of the smallest tail for each length, using bisect', 'A heap of all the values, popped in order', 'A sorted list of the largest tail for each length', 'A stack of the values that are still increasing'], answer: 0, why: 'The tails list is always sorted, so bisect finds the position to improve in O(log n).', level: 'hard' },
      { q: 'A top-down memoised solution passes small tests but raises RecursionError on n = 100,000. What is the fix?', options: ['Use a bigger dictionary for the cache', 'Convert to a bottom-up loop', 'Add more base cases near the top', 'Clear the cache after each call'], answer: 1, why: 'Recursion depth equals the chain of dependent states; an iterative table has no call stack to overflow.', level: 'hard' },
      { q: 'In 0/1 knapsack with a one-dimensional array of capacities, why do you loop over capacity from high to low?', options: ['To save memory', 'So each item is used at most once', 'To sort the items', 'To allow repeats'], answer: 1, why: 'Going downwards means dp[c - weight] has not yet been updated by the current item; going upwards would reuse the item, giving the unbounded version.', level: 'hard' },
      { q: 'A DP over a string of length n with a state (i, j) takes O(n^2) memory. For n = 100,000, which is the sound reaction?', options: ['Accept it, since memory is cheap at that size', 'Find a smaller state or a rolling array; 10^10 cells will not fit', 'Use memoised recursion, which stores fewer cells', 'Store the table as a dict to save memory'], answer: 1, why: 'Ten billion cells is far beyond memory, so the problem needs a better formulation, such as LIS in O(n log n) or a two-row table.', level: 'hard' },
      { q: 'In "climbing stairs", what does dp[i] usually mean?', options: ['The number of ways to reach step i', 'The height of step i', 'The cost of step i', 'Whether step i exists'], answer: 0, why: 'The state is a count of ways, built from the steps just below.', level: 'easy' },
      { q: 'Steps of 1 or 2 at a time: how many ways are there to climb 4 steps?', options: ['4', '6', '5', '8'], answer: 2, why: 'The counts go 1, 1, 2, 3, 5, like Fibonacci.', level: 'easy' },
      { q: 'Which standard decorator adds memoisation to a recursive Python function?', options: ['@property', '@functools.lru_cache', '@staticmethod', '@dataclass'], answer: 1, why: 'It stores results keyed by the arguments.', level: 'easy' },
      { q: 'In bottom-up DP, in which order do you fill the table?', options: ['Any order, since each cell is filled once', 'Largest state first, then work downwards', 'Row by row, whatever the dependencies', 'So every state’s dependencies come first'], answer: 3, why: 'A cell can only combine answers that already exist.', level: 'easy' },
      { q: 'Which transition solves house robber on a line (no two adjacent houses)?', options: ['dp[i] = dp[i − 1] + nums[i]', 'dp[i] = max(dp[i − 1], dp[i − 2] + nums[i])', 'dp[i] = nums[i] + nums[i − 1]', 'dp[i] = min(dp[i − 1], nums[i])'], answer: 1, why: 'Either skip house i, or take it with the best from two houses back.', level: 'easy' },
      { q: 'An LCS table includes an extra row and column for empty prefixes. For strings of lengths 5 and 7, how many cells is that?', options: ['35', '12', '42', '48'], answer: 3, why: '(5 + 1) × (7 + 1) = 48.', level: 'easy' },
      { q: 'How many paths go from the top-left to the bottom-right of a 3 × 3 grid, moving only right or down?', options: ['6', '9', '4', '3'], answer: 0, why: 'Choose which 2 of the 4 moves are right: C(4, 2) = 6.', level: 'medium' },
      { q: 'What is the fewest number of coins that make 11 from [1, 2, 5]?', options: ['4', '3', '2', '5'], answer: 1, why: '5 + 5 + 1.', level: 'medium' },
      { q: 'What is the edit distance between "cat" and "cut"?', options: ['0', '2', '1', '3'], answer: 2, why: 'One substitution, a to u.', level: 'medium' },
      { q: 'What is the length of the longest common subsequence of "abcde" and "ace"?', options: ['2', '5', '1', '3'], answer: 3, why: 'a, c and e appear in order in both.', level: 'medium' },
      { q: 'House robber on the line [6, 1, 2, 7]: what is the best total?', options: ['13', '9', '8', '16'], answer: 0, why: 'Take 6 and 7, which are not adjacent.', level: 'medium' },
      { q: 'Digits map 1 → A … 26 → Z. In how many ways can "226" be decoded?', options: ['2', '3', '4', '1'], answer: 1, why: '2 2 6, 22 6 and 2 26.', level: 'medium' },
      { q: 'For "count ways to make an amount", the amount loop is outside and the coin loop inside. What does the table count?', options: ['Combinations, each counted once', 'The fewest coins for each amount', 'Ordered sequences of coins', 'Only the ways using every coin'], answer: 2, why: 'Every amount may end with any coin, so each order is a separate way.', level: 'hard' },
      { q: 'Longest palindromic subsequence of a string s: which state fits?', options: ['dp[i] over prefixes only', 'dp[i][j] for the substring s[i..j]', 'dp[c] for each character', 'A single counter'], answer: 1, why: 'The answer for s[i..j] depends on s[i + 1..j − 1] and its neighbours.', level: 'hard' },
      { q: '0/1 knapsack with n items and capacity W runs in O(n · W). Why is this called pseudo-polynomial?', options: ['It is exponential in the number of items n', 'It only works when W is smaller than n', 'It ignores the values, so it is approximate', 'Its time grows with W’s value, not its digits'], answer: 3, why: 'The running time grows with the value of W, which can be exponential in its number of digits.', level: 'hard' },
      { q: 'What is the edit distance between "kitten" and "sitting"?', options: ['3', '2', '4', '5'], answer: 0, why: 'Substitute k → s and e → i, then insert g.', level: 'hard' },
      { q: 'Word break: can "applepie" be split into words from {apple, pie, app}? Which state decides it?', options: ['No; dp[i] counts the letters matched so far', 'Yes; dp[i] says the length-i prefix splits, and dp[8] is True', 'Yes, but only by greedily taking the longest word', 'No; taking "app" first leaves "lepie", which fails'], answer: 1, why: 'dp[5] is True from "apple", and "pie" then makes dp[8] True.', level: 'hard' },
      { q: 'A space-optimised LCS keeps only two rows. How much memory does it need for strings of lengths n and m?', options: ['O(n · m)', 'O(n + m) per row', 'O(min(n, m))', 'O(max(n, m)²)'], answer: 2, why: 'Each row has one cell per character of the string chosen for the columns.', level: 'hard' }
    ],
    interview: [
      { q: 'What is dynamic programming and how do you know a problem needs it?', level: 'easy', points: [['Overlapping subproblems', ['overlap', 'repeat', 'same subproblem']], ['Optimal substructure', ['optimal substructure', 'built from', 'smaller']], ['Store results to avoid recomputation', ['memo', 'cache', 'table', 'store']], ['Phrasings such as count the ways, minimum or maximum', ['ways', 'minimum', 'maximum', 'longest', 'cost']]], model: 'Dynamic programming solves a problem by combining answers to smaller versions of itself and storing each answer so it is computed once. I look for two signs: the same subproblems come up again and again, and the best answer can be built from best answers to smaller pieces. The wording helps too: count the ways, minimum cost, maximum value, longest sequence. If a brute-force recursion branches repeatedly into the same arguments, that is the cue to add a cache or a table.' },
      { q: 'Walk me through how you would solve the minimum number of coins problem.', level: 'medium', points: [['Define dp[a] as the fewest coins for amount a', ['dp[', 'state', 'fewest', 'define']], ['Recurrence: 1 + min of dp[a - coin]', ['min', 'recurrence', 'transition', 'a - coin']], ['Base case dp[0] = 0 and unreachable as infinity', ['base', 'zero', 'infinity', 'unreachable']], ['O(amount times coins) time, O(amount) space; greedy fails', ['amount', 'coins', 'o(', 'greedy']]], model: 'I define dp of a as the fewest coins that make amount a. The base case is dp of zero equals zero, and every other entry starts at infinity to mean unreachable. For each amount I try every coin that fits and take one plus dp of a minus that coin, keeping the minimum. The answer is dp of the target, or minus one if it is still infinity. Time is amount times the number of coins and space is the amount. I would point out that greedy fails, for example with coins one, three and four for a total of six.' },
      { q: 'Explain top-down memoisation versus bottom-up tabulation and when you prefer each.', level: 'medium', points: [['Top-down is recursion plus a cache', ['recurs', 'cache', 'memo']], ['Bottom-up fills a table in dependency order', ['table', 'loop', 'iterative', 'order']], ['Top-down computes only needed states and is easier to write', ['only needed', 'easier', 'natural', 'lazy']], ['Bottom-up avoids recursion limits and allows space reduction', ['recursion limit', 'stack', 'space', 'rolling']]], model: 'Top-down starts from the original problem, recurses into smaller ones and caches results. It is quick to write because it follows the recurrence directly and it only computes states that are actually reached. Bottom-up fills a table in an order where every dependency is already filled. It avoids recursion limits, which matters in Python, and often lets me keep only the last row to save space. I usually write the recurrence top-down to get it right, then convert to a table if the depth is large or memory is tight.' },
      { q: 'How would you make a longest increasing subsequence solution faster than O(n squared)?', level: 'hard', points: [['The O(n squared) table compares each element with all earlier ones', ['n squared', 'n^2', 'quadratic', 'table']], ['Keep the smallest tail value for each subsequence length', ['tail', 'smallest', 'length']], ['Tails stay sorted, so binary search finds where each number goes', ['binary search', 'bisect', 'sorted']], ['Result is the length of tails; O(n log n)', ['n log n', 'length of']]], model: 'The standard table sets dp of i to one plus the best dp of any smaller earlier value, which is O of n squared. To speed it up I keep a list where entry k is the smallest possible last value of an increasing subsequence of length k plus one. That list is always sorted. For each number I binary search for the first tail that is not smaller than it and replace that tail, or append if none exists. The length of the list at the end is the answer. Each number costs a binary search, so the total is O of n log n. The list is not itself a valid subsequence, which I would say to avoid confusion.' },
      { q: 'Explain how to count the ways to climb n stairs taking 1 or 2 steps at a time.', level: 'easy', points: [['The last move was a 1-step or a 2-step', ['last move', 'last step', 'one or two']], ['ways(n) = ways(n − 1) + ways(n − 2)', ['n - 1', 'n-1', 'n minus one', 'plus']], ['Base cases ways(0) = 1 and ways(1) = 1', ['base', 'ways(0)', 'one way']], ['It is the Fibonacci recurrence; naive recursion is exponential', ['fibonacci', 'exponential']], ['Bottom-up with two variables: O(n) time, O(1) space', ['two variables', 'o(1)', 'o(n)', 'bottom-up', 'bottom up']]], model: 'I look at the last move. To stand on step n, I arrived either from step n minus one with a single step or from step n minus two with a double step, and those two groups do not overlap. So the number of ways is ways of n minus one plus ways of n minus two, with one way to be at step zero and one way to reach step one. That is the Fibonacci recurrence. Plain recursion recomputes the same values exponentially often, so I fill it bottom-up, keeping just the last two values: linear time and constant space.' },
      { q: 'Solve house robber on a street: no two adjacent houses may both be robbed.', level: 'easy', points: [['At each house: skip it or take it', ['skip', 'take', 'choice']], ['best[i] = max(best[i − 1], best[i − 2] + nums[i])', ['max', 'i - 2', 'two back', 'i-2']], ['Base cases for the first one or two houses', ['base', 'first house', 'empty']], ['Only two previous values are needed: O(1) space', ['two variables', 'o(1)', 'prev']], ['Circle variant: run twice, without the first and without the last house', ['circle', 'first and last', 'twice']]], model: 'At each house I have two options. If I skip it, the best so far is the best up to the previous house. If I rob it, I add its money to the best up to two houses back, because its neighbour must be skipped. So best of i is the maximum of best of i minus one and best of i minus two plus the current house. I only ever need the last two values, so I keep two variables: linear time and constant space. If the houses stand in a circle, the first and last are neighbours, so I run the line version twice, once without each end, and take the better.' },
      { q: 'Walk me through computing the edit distance between two words.', level: 'medium', points: [['State dp[i][j]: edits to turn the first i letters into the first j letters', ['dp[i][j]', 'first i', 'prefix']], ['Equal letters: copy the diagonal', ['equal', 'diagonal', 'same letter']], ['Otherwise 1 + min of insert, delete, replace', ['insert', 'delete', 'replace', 'substitut', 'min']], ['Base row and column: i deletions or j insertions', ['base', 'row', 'column', 'empty']], ['O(n · m) time; O(min(n, m)) space with two rows', ['o(n', 'n times m', 'two rows', 'space']]], model: 'Let dp of i and j be the fewest edits to turn the first i letters of the first word into the first j letters of the second. If either prefix is empty, the answer is the length of the other, which gives the first row and column. If the letters at i and j match, nothing new is needed, so I copy the diagonal value. Otherwise I take one plus the minimum of three moves: delete from the first word, insert into it, or replace one letter, which are the cells above, to the left and on the diagonal. Filling the table costs n times m, and keeping two rows cuts memory to the shorter length.' },
      { q: 'Count the paths from the top-left to the bottom-right of a grid with obstacles, moving only right or down.', level: 'medium', points: [['paths[r][c] = paths[r − 1][c] + paths[r][c − 1]', ['above', 'left', 'r - 1', 'c - 1', 'plus']], ['Obstacle cells have 0 paths', ['obstacle', 'zero', '0 paths', 'blocked']], ['Start cell has 1 path unless blocked', ['start', 'one path', 'blocked']], ['First row and column carry 1 only until the first obstacle', ['first row', 'first column', 'until']], ['O(m · n) time; one row of memory is enough', ['o(m', 'one row', 'single row', 'm times n']]], model: 'Every path into a cell arrives from the cell above or the cell to the left, so the count for a cell is the sum of those two counts. Obstacles get zero, which automatically stops paths from passing through them. The start gets one unless it is blocked. Along the first row and column there is only one way to move, so the count stays one until the first obstacle and zero after it, which the general rule handles if I treat outside cells as zero. Filling row by row is m times n time, and since each row only needs the row above, I can keep a single array updated in place.' },
      { q: 'Explain the 0/1 knapsack DP and why the one-dimensional version loops over capacity backwards.', level: 'hard', points: [['State dp[c]: best value within capacity c using the items so far', ['dp[c]', 'capacity', 'best value']], ['Transition: dp[c] = max(dp[c], dp[c − w] + v)', ['max', 'c - w', 'plus v', 'take']], ['Loop items outside, capacities inside', ['items outside', 'outer loop', 'each item']], ['Backwards so dp[c − w] still refers to the previous item set: each item used once', ['backward', 'high to low', 'downward', 'once', 'reuse']], ['O(n · W) time, pseudo-polynomial; forwards gives the unbounded version', ['o(n', 'n times w', 'pseudo', 'unbounded']]], model: 'The two-dimensional state is the best value using the first i items within capacity c: either skip item i, or take it and add its value to the best for capacity c minus its weight using the earlier items. I can compress this to one array indexed by capacity, looping over items outside. The inner loop must run from high capacity to low: then when I read dp of c minus w, it has not yet been updated for the current item, so the item is used at most once. Looping upwards would let the item be added again, which is the unbounded knapsack. It is n times W, pseudo-polynomial because W is a number, not an input length.' },
      { q: 'Given a string and a dictionary, decide whether the string can be split into dictionary words.', level: 'hard', points: [['State ok[i]: the prefix of length i can be split', ['prefix', 'ok[i]', 'dp[i]', 'length i']], ['ok[0] = True for the empty prefix', ['empty', 'ok[0]', 'dp[0]', 'true']], ['ok[i] is True if some j < i has ok[j] and s[j:i] in the dictionary', ['j < i', 's[j:i]', 'in the dictionary', 'set']], ['Limit j to the longest word length to speed it up', ['longest word', 'max length', 'limit']], ['O(n squared) checks (each slice costs up to L); greedy longest-match fails', ['n squared', 'o(n^2)', 'o(n²)', 'greedy']]], model: 'I let ok of i mean that the first i characters can be split into dictionary words, with ok of zero true for the empty prefix. Then ok of i is true if there is some earlier split point j where ok of j is true and the slice from j to i is a dictionary word, which I check in a set. The answer is ok of n. That is about n squared slice checks, and I can limit j to the last L positions, where L is the longest word length. A greedy approach that always takes the longest matching word fails, for example when a long first word leaves a remainder that cannot be split.' }
    ]
  },
  {
    id: 'pat-backtracking', title: 'Pattern: backtracking', group: 'coding',
    uses: [
      'Constraint solvers for timetables, sudoku-style puzzles and configuration problems try a choice, check the rules, and undo it when a rule breaks',
      'Regular-expression engines and parsers try one alternative at a time and step back to the last choice when a match fails'
    ],
    tasks: [
      {
        id: 'cb-backtrack-subsets', title: 'All subsets', level: 'easy',
        prompt: `Write \`all_subsets(nums)\` that returns every subset of a list of distinct integers, as a list of lists.

- Include the empty subset and the full list. The order of the subsets and of the numbers inside each one does not matter.
- \`nums\` has up to 12 items, so there are up to 4096 subsets.

Example: \`all_subsets([1, 2])\` gives \`[[], [1], [2], [1, 2]]\` in any order.`,
        starter: R`def all_subsets(nums):
    # your code here
    return []

print(all_subsets([1, 2]))
`,
        solution: R`def all_subsets(nums):
    result = []
    current = []

    def go(i):
        if i == len(nums):
            result.append(current[:])
            return
        go(i + 1)              # skip nums[i]
        current.append(nums[i])
        go(i + 1)              # take nums[i]
        current.pop()

    go(0)
    return result
`,
        tests: [
          { name: 'Empty input', code: R`assert all_subsets([]) == [[]], 'The only subset of an empty list is the empty subset'` },
          { name: 'One item', code: R`assert sorted(sorted(s) for s in all_subsets([5])) == [[], [5]], 'Expected [] and [5]'` },
          { name: 'Three items', code: R`got = sorted(sorted(s) for s in all_subsets([1, 2, 3]))
assert got == [[], [1], [1, 2], [1, 2, 3], [1, 3], [2], [2, 3], [3]], 'Expected the 8 subsets of [1, 2, 3]'` },
          { name: 'Copies, not references', code: R`got = all_subsets([1, 2, 3])
assert len(got) == 8 and all(isinstance(s, list) for s in got) and [] in got, 'Append a copy of the current list; otherwise every subset ends up empty'` },
          { name: 'Twelve items', code: R`got = all_subsets(list(range(12)))
assert len(got) == 4096 and len({tuple(sorted(s)) for s in got}) == 4096, '12 items give 4096 different subsets'` }
        ]
      },
      {
        id: 'cb-backtrack-no-adjacent-ones', title: 'Binary strings with no two 1s in a row', level: 'easy',
        prompt: `Write \`no_adjacent_ones(n)\` that returns all binary strings of length \`n\` that do not contain two \`'1'\` characters next to each other, in ascending (alphabetical) order.

- \`1 <= n <= 16\`.
- Build the strings choice by choice and stop a branch as soon as it would put two 1s together.

Example: \`no_adjacent_ones(3)\` is \`["000", "001", "010", "100", "101"]\`.`,
        starter: R`def no_adjacent_ones(n):
    # your code here
    return []

print(no_adjacent_ones(3))
`,
        solution: R`def no_adjacent_ones(n):
    result = []
    chars = []

    def go():
        if len(chars) == n:
            result.append(''.join(chars))
            return
        chars.append('0')
        go()
        chars.pop()
        if not chars or chars[-1] != '1':
            chars.append('1')
            go()
            chars.pop()

    go()
    return result
`,
        tests: [
          { name: 'One character', code: R`assert no_adjacent_ones(1) == ["0", "1"], 'Expected ["0", "1"]'` },
          { name: 'Two characters', code: R`assert no_adjacent_ones(2) == ["00", "01", "10"], '"11" has two 1s in a row'` },
          { name: 'Example', code: R`assert no_adjacent_ones(3) == ["000", "001", "010", "100", "101"], 'Expected 5 strings in ascending order'` },
          { name: 'Order and count', code: R`got = no_adjacent_ones(6)
assert len(got) == 21 and got == sorted(got), 'Length 6 has 21 valid strings, listed in ascending order'` },
          { name: 'Length sixteen', code: R`got = no_adjacent_ones(16)
assert len(got) == 2584 and all('11' not in s and len(s) == 16 for s in got), 'Length 16 has 2584 valid strings'` }
        ]
      },
      {
        id: 'cb-backtrack-distinct-permutations', title: 'Distinct permutations', level: 'medium',
        prompt: `Write \`distinct_permutations(nums)\` that returns every different ordering of a list that may contain repeated numbers.

- Two orderings that look the same must appear only once. For \`[1, 1, 2]\` that gives three results, not six.
- The order of the results does not matter.
- \`nums\` has up to 8 items. An empty list has one permutation, the empty list.

Example: \`distinct_permutations([1, 1, 2])\` gives \`[[1, 1, 2], [1, 2, 1], [2, 1, 1]]\` in any order.`,
        starter: R`def distinct_permutations(nums):
    # your code here
    return []

print(distinct_permutations([1, 1, 2]))
`,
        solution: R`from collections import Counter

def distinct_permutations(nums):
    counts = Counter(nums)
    result = []
    current = []

    def go():
        if len(current) == len(nums):
            result.append(current[:])
            return
        for value in list(counts):
            if counts[value] > 0:
                counts[value] -= 1
                current.append(value)
                go()
                current.pop()
                counts[value] += 1

    go()
    return result
`,
        tests: [
          { name: 'Example', code: R`assert sorted(distinct_permutations([1, 1, 2])) == [[1, 1, 2], [1, 2, 1], [2, 1, 1]], 'Expected the three different orderings'` },
          { name: 'All different', code: R`got = sorted(distinct_permutations([1, 2, 3]))
assert got == [[1, 2, 3], [1, 3, 2], [2, 1, 3], [2, 3, 1], [3, 1, 2], [3, 2, 1]], 'Expected all 6 orderings'` },
          { name: 'Empty', code: R`assert distinct_permutations([]) == [[]], 'The empty list has one permutation: the empty list'` },
          { name: 'All equal', code: R`assert distinct_permutations([2, 2, 2]) == [[2, 2, 2]], 'Only one different ordering exists'` },
          { name: 'Eight items with repeats', code: R`got = distinct_permutations([1, 1, 2, 2, 3, 3, 4, 4])
assert len(got) == 2520 and len({tuple(p) for p in got}) == 2520, '8!/(2!2!2!2!) = 2520 different orderings, none repeated'` }
        ]
      },
      {
        id: 'cb-backtrack-combination-sum', title: 'Combinations that reach a target', level: 'medium',
        prompt: `Write \`combination_sum(candidates, target)\` that returns all different combinations of numbers from \`candidates\` that add up to \`target\`.

- \`candidates\` are distinct positive integers and each can be used any number of times.
- Combinations are lists in non-decreasing order, and \`[2, 3]\` and \`[3, 2]\` count as the same combination. Return each once, in any order.
- Return \`[]\` if there is none. \`target\` is up to 40.

Example: \`combination_sum([2, 3, 6, 7], 7)\` is \`[[2, 2, 3], [7]]\`.`,
        starter: R`def combination_sum(candidates, target):
    # your code here
    return []

print(combination_sum([2, 3, 6, 7], 7))
`,
        solution: R`def combination_sum(candidates, target):
    nums = sorted(candidates)
    result = []
    current = []

    def go(start, remaining):
        if remaining == 0:
            result.append(current[:])
            return
        for i in range(start, len(nums)):
            if nums[i] > remaining:
                break
            current.append(nums[i])
            go(i, remaining - nums[i])
            current.pop()

    go(0, target)
    return result
`,
        tests: [
          { name: 'Example', code: R`assert sorted(combination_sum([2, 3, 6, 7], 7)) == [[2, 2, 3], [7]], 'Expected [[2, 2, 3], [7]]'` },
          { name: 'Three combinations', code: R`assert sorted(combination_sum([2, 3, 5], 8)) == [[2, 2, 2, 2], [2, 3, 3], [3, 5]], 'Expected three combinations'` },
          { name: 'None possible', code: R`assert combination_sum([2], 1) == [], 'No combination of 2s makes 1'` },
          { name: 'Reuse', code: R`assert combination_sum([1], 3) == [[1, 1, 1]], 'A number may be used several times'` },
          { name: 'No duplicates in a larger case', code: R`got = combination_sum([2, 3, 5, 7], 30)
ways = [1] + [0] * 30
for c in (2, 3, 5, 7):
    for a in range(c, 31):
        ways[a] += ways[a - c]
assert len(got) == ways[30] and len({tuple(g) for g in got}) == len(got) and all(sum(g) == 30 for g in got), 'Each different combination must appear exactly once (expected %d)' % ways[30]` }
        ]
      },
      {
        id: 'cb-backtrack-n-queens', title: 'Count the queen placements', level: 'hard',
        prompt: `Write \`count_queens(n)\` that returns the number of ways to place \`n\` queens on an \`n\` by \`n\` chessboard so that no two queens attack each other (no two share a row, column or diagonal).

- \`1 <= n <= 10\`.
- Trying every placement of n queens is far too slow for \`n = 10\`. Place one queen per row and abandon a partial placement the moment it is attacked.

Example: \`count_queens(4)\` is 2.`,
        starter: R`def count_queens(n):
    # your code here
    return 0

print(count_queens(4))
`,
        solution: R`def count_queens(n):
    cols = set()
    diag1 = set()   # row - col
    diag2 = set()   # row + col

    def place(row):
        if row == n:
            return 1
        total = 0
        for col in range(n):
            if col in cols or (row - col) in diag1 or (row + col) in diag2:
                continue
            cols.add(col)
            diag1.add(row - col)
            diag2.add(row + col)
            total += place(row + 1)
            cols.remove(col)
            diag1.remove(row - col)
            diag2.remove(row + col)
        return total

    return place(0)
`,
        tests: [
          { name: 'One queen', code: R`assert count_queens(1) == 1, 'One queen on a 1 by 1 board: 1 way'` },
          { name: 'No solution', code: R`assert count_queens(2) == 0 and count_queens(3) == 0, 'Boards 2 and 3 have no solution'` },
          { name: 'Four queens', code: R`assert count_queens(4) == 2, 'The 4 by 4 board has 2 solutions'` },
          { name: 'Eight queens', code: R`assert count_queens(8) == 92, 'The classic 8 by 8 board has 92 solutions'` },
          { name: 'Ten queens', code: R`assert count_queens(10) == 724, 'The 10 by 10 board has 724 solutions (prune early, do not try all placements)'` }
        ]
      },
      {
        id: 'cb-backtrack-equal-groups', title: 'Split into equal groups', level: 'hard',
        prompt: `Write \`can_split(nums, k)\` that returns \`True\` if the list of positive integers can be divided into \`k\` groups (every number used exactly once) where all groups have the same sum.

- \`nums\` has up to 16 items and \`1 <= k <= 6\`.
- If the total is not divisible by \`k\`, or one number is larger than the target sum, the answer is \`False\`.
- The search must prune: a plain try-every-group search takes tens of seconds on some inputs.

Example: \`can_split([4, 3, 2, 3, 5, 2, 1], 4)\` is \`True\` (groups 5, 1+4, 2+3, 2+3).`,
        starter: R`def can_split(nums, k):
    # your code here
    return False

print(can_split([4, 3, 2, 3, 5, 2, 1], 4))
`,
        solution: R`def can_split(nums, k):
    total = sum(nums)
    if total % k:
        return False
    target = total // k
    items = sorted(nums, reverse=True)
    if items[0] > target:
        return False
    groups = [0] * k

    def place(i):
        if i == len(items):
            return True
        tried = set()
        for g in range(k):
            if groups[g] in tried or groups[g] + items[i] > target:
                continue
            tried.add(groups[g])
            groups[g] += items[i]
            if place(i + 1):
                return True
            groups[g] -= items[i]
        return False

    return place(0)
`,
        tests: [
          { name: 'Example', code: R`assert can_split([4, 3, 2, 3, 5, 2, 1], 4) is True, 'Groups: 5, 1+4, 2+3, 2+3'` },
          { name: 'Sum not divisible', code: R`assert can_split([1, 2, 3, 4], 3) is False, 'The total 10 cannot be split into 3 equal sums'` },
          { name: 'Number too big', code: R`assert can_split([10, 10, 10], 2) is False, 'The total 30 gives a target of 15, but 10 + 10 > 15 and each 10 alone is short'` },
          { name: 'One group', code: R`assert can_split([5], 1) is True, 'A single group always works'` },
          { name: 'Hard impossible case', code: R`assert can_split([2, 9, 2, 7, 7, 7, 2, 2, 9, 9, 4, 3, 7, 6, 9], 5) is False, 'The total is 85 so each group needs 17, but no split works. Sort in descending order and skip groups with the same current sum, otherwise the search is far too slow'` }
        ]
      }
    ],
    quiz: [
      { q: 'What are the three steps inside each backtracking loop?', options: ['Sort, search, return', 'Choose, explore, un-choose (undo)', 'Split, merge, sort', 'Read, write, close'], answer: 1, why: 'You make a choice, recurse to explore what follows, then undo the choice so the next option starts from the same state.', level: 'easy' },
      { q: 'Which kind of task is typical for backtracking?', options: ['Finding the maximum of a list', 'Generating all subsets, permutations or valid arrangements', 'Looking up a key in a hash map', 'Sorting numbers'], answer: 1, why: 'Backtracking builds candidates step by step and is used when you must list or search a space of arrangements.', level: 'easy' },
      { q: 'How many subsets does a set of n distinct items have?', options: ['n', 'n squared', '2^n', 'n!'], answer: 2, why: 'Each item is either in or out, giving 2 times 2 and so on, n times.', level: 'easy' },
      { q: 'How many permutations does a list of n distinct items have?', options: ['2^n', 'n!', 'n^2', 'n log n'], answer: 1, why: 'There are n choices for the first place, n - 1 for the second and so on.', level: 'easy' },
      { q: 'What does pruning mean in backtracking?', options: ['Removing duplicate results after the search', 'Abandoning a partial solution that cannot lead to an answer', 'Caching the answer for each repeated state', 'Undoing the last choice after each branch'], answer: 1, why: 'Cutting a branch early skips every completion below it, which can turn an impossible search into a fast one.', level: 'medium' },
      { q: 'You append the current list to the results without copying it, then keep modifying it. What happens?', options: ['Nothing, since append makes a copy', 'All stored results are one list and end up identical', 'Python raises an error on the next append', 'Only the last result is kept in the list'], answer: 1, why: 'Lists are references, so store current[:] or list(current) at the moment you record a result.', level: 'medium' },
      { q: 'To generate distinct permutations of [1, 1, 2] without duplicates, a clean approach is to:', options: ['Generate all 6 and remove duplicates afterwards', 'Count the remaining copies of each value and only pick a value while its count is above zero', 'Sort the result', 'Use recursion depth 1'], answer: 1, why: 'Choosing by value rather than by position never produces the same ordering twice, and no work is wasted.', level: 'medium' },
      { q: 'In combination-sum with reusable candidates, why do you pass the same start index (not start + 1) into the recursive call?', options: ['So the same number may be used again', 'So earlier numbers can be used again', 'So each number is used exactly once', 'So the results come out sorted'], answer: 0, why: 'Staying at index i lets the same candidate repeat, while moving forward only prevents going back to smaller candidates, so each combination appears once.', level: 'medium' },
      { q: 'The N-queens search with one queen per row and sets for columns and diagonals visits far fewer states than trying all placements because:', options: ['It uses more memory', 'Rows are never repeated and attacked squares are rejected immediately', 'It uses iteration instead of recursion', 'The board is smaller'], answer: 1, why: 'Without pruning there are about n^n placements; the conflict checks cut off most branches early.', level: 'hard' },
      { q: 'What is the worst-case time of generating all permutations of n items and copying each one into the results?', options: ['O(n)', 'O(n log n)', 'O(n * n!)', 'O(2^n)'], answer: 2, why: 'There are n! permutations and recording each costs O(n) to copy.', level: 'hard' },
      { q: 'Partitioning numbers into k equal-sum groups tries each number in each group. Which trick avoids the most repeated work?', options: ['Sort descending; skip a group whose sum equals one already tried', 'Sort ascending so small numbers fill the groups first', 'Try the groups in a random order on each call', 'Fill one group completely before the next one'], answer: 0, why: 'Groups with the same sum are interchangeable, so trying them again explores identical subtrees, and large numbers first fail fast.', level: 'hard' },
      { q: 'A backtracking solution passes all small tests but times out on one input with many repeated states (for example a word search on a large grid). What is the most promising fix?', options: ['Add memoisation or use DP if states repeat', 'Raise the recursion limit for the big input', 'Store the results in a set, not a list', 'Copy the grid at each step of the search'], answer: 0, why: 'If different choice paths lead to the same state, cache the answer for it; if no states repeat, stronger pruning is what helps.', level: 'hard' },
      { q: 'How many ways are there to choose 2 items from 4 distinct items, ignoring order?', options: ['6', '8', '12', '4'], answer: 0, why: '4 × 3 / 2 = 6.', level: 'easy' },
      { q: 'In "choose, explore, un-choose", what does the un-choose step do?', options: ['Saves a copy of the current result', 'Undoes the last choice so the next option starts clean', 'Removes the last result from the list', 'Stops the search once a result is found'], answer: 1, why: 'Each sibling branch must see the state as it was before the choice.', level: 'easy' },
      { q: 'Generating subsets with go(i), which skips or takes nums[i], when is a subset recorded?', options: ['When i == 0', 'After every take', 'When i == len(nums)', 'When the subset is non-empty'], answer: 2, why: 'A decision has then been made for every item.', level: 'easy' },
      { q: 'In which order does backtracking explore its search tree?', options: ['Breadth-first', 'Randomly', 'By cost', 'Depth-first'], answer: 3, why: 'It follows one choice as deep as it can before undoing it.', level: 'easy' },
      { q: 'Which expression makes a copy of the list current?', options: ['current', 'current[:]', 'current.pop()', 'current.clear()'], answer: 1, why: 'Slicing the whole list creates a new list with the same items.', level: 'easy' },
      { q: 'How many strings of length 3 can be built from the letters a and b?', options: ['6', '9', '8', '3'], answer: 2, why: 'Two choices at each of three positions: 2³ = 8.', level: 'easy' },
      { q: 'How many subsets of [1, 2, 3] contain the value 1?', options: ['4', '3', '8', '2'], answer: 0, why: 'Fix 1 as taken; the other two items give 2² = 4 choices.', level: 'medium' },
      { q: 'How many distinct permutations does [1, 1, 2] have?', options: ['6', '2', '3', '4'], answer: 2, why: '3! / 2! = 3: 112, 121 and 211.', level: 'medium' },
      { q: 'Candidates [2, 3, 6, 7] may be reused. Which combinations sum to 7?', options: ['[7] only', '[2, 2, 3] and [7]', '[2, 2, 3], [3, 2, 2] and [7]', '[2, 5] and [7]'], answer: 1, why: 'Order does not matter, so [2, 2, 3] counts once.', level: 'medium' },
      { q: 'How many valid strings of 3 pairs of parentheses are there?', options: ['6', '3', '8', '5'], answer: 3, why: '((())), (()()), (())(), ()(()) and ()()().', level: 'medium' },
      { q: 'Phone keys 2 = abc and 3 = def. How many letter combinations does "23" give?', options: ['9', '6', '5', '3'], answer: 0, why: '3 letters times 3 letters.', level: 'medium' },
      { q: 'How many ways are there to place 4 non-attacking queens on a 4 × 4 board?', options: ['1', '2', '4', '0'], answer: 1, why: 'Only two placements work, and they mirror each other.', level: 'medium' },
      { q: 'In combination sum, why sort the candidates first?', options: ['So the results come out in sorted order', 'So duplicate candidates are removed', 'So the same index can be passed again', 'Once one exceeds the remainder, all later ones do'], answer: 3, why: 'Sorting turns "skip this one" into "skip all the rest".', level: 'hard' },
      { q: 'Word search for a word of length L on an m × n grid: what is a worst-case bound on the work?', options: ['O(m · n · 3^L)', 'O(m · n)', 'O(L²)', 'O(4^(m · n))'], answer: 0, why: 'From each start cell, every step after the first has at most 3 unvisited directions.', level: 'hard' },
      { q: 'How many distinct subsets does [1, 2, 2] have?', options: ['8', '6', '5', '4'], answer: 1, why: '[], [1], [2], [1, 2], [2, 2] and [1, 2, 2]; the two 2s are indistinguishable.', level: 'hard' },
      { q: 'A sudoku solver chooses which empty cell to fill next. Which choice prunes best?', options: ['The top-left empty cell', 'A random cell', 'The cell with the fewest allowed digits', 'The cell with the most allowed digits'], answer: 2, why: 'A cell with one or two options branches least and fails fastest.', level: 'hard' },
      { q: 'How many valid strings of 4 pairs of parentheses are there?', options: ['8', '16', '12', '14'], answer: 3, why: 'The counts follow the Catalan numbers 1, 2, 5, 14.', level: 'hard' },
      { q: 'In how many ways can "aab" be split into palindromes?', options: ['1', '2', '3', '4'], answer: 1, why: '["a", "a", "b"] and ["aa", "b"]; "ab" and "aab" are not palindromes.', level: 'hard' }
    ],
    interview: [
      { q: 'What is backtracking and how is it different from brute force?', level: 'easy', points: [['Build a solution step by step with choices', ['step', 'choice', 'incremental', 'build']], ['Undo the last choice when stuck', ['undo', 'back', 'revert', 'un-choose']], ['Prune partial solutions that cannot succeed', ['prune', 'abandon', 'invalid', 'cut']], ['Still exponential in the worst case', ['exponential', 'worst', '2^n', 'n!']]], model: 'Backtracking builds a solution one choice at a time. After each choice it checks whether the partial solution can still lead to a valid answer. If not, it abandons that branch, undoes the last choice and tries the next option. Plain brute force generates every full candidate and checks it afterwards, whereas backtracking prunes early, which skips whole groups of candidates. The worst case is still exponential, for example two to the n for subsets or n factorial for permutations, so I explain what pruning I rely on.' },
      { q: 'Write down the template of a backtracking function and explain where bugs usually appear.', level: 'medium', points: [['Base case: record a result when the solution is complete', ['base case', 'complete', 'record', 'append']], ['Loop over choices, check validity, choose, recurse, undo', ['loop', 'choose', 'recurse', 'undo']], ['Copy the current path when saving it', ['copy', 'reference', 'slice']], ['Undo must restore all state; avoid duplicates with a start index or counts', ['restore', 'duplicate', 'start index', 'count']]], model: 'The function takes the current partial solution. If it is complete, I save a copy of it, and I stress the copy because otherwise every saved result points at one list that keeps changing. Otherwise I loop over the options. For each valid one I choose it, recurse, then undo it so the state is exactly as before. The common bugs are forgetting to copy, forgetting to undo one piece of state, such as a visited flag or a running sum, and producing duplicates. I avoid duplicates with a start index for combinations or by counting values for permutations with repeats.' },
      { q: 'How would you count the ways to place n queens on an n by n board, and how do you make it fast?', level: 'hard', points: [['One queen per row, choose a column', ['row', 'column']], ['Track used columns and both diagonals in sets', ['diagonal', 'set', 'row - col', 'row + col']], ['Reject a square immediately if attacked', ['reject', 'prune', 'attacked', 'conflict']], ['Roughly n factorial or less in practice; bitmasks speed it further', ['factorial', 'bitmask', 'bits', 'symmetry']]], model: 'I place one queen per row, so rows never clash. For each row I try every column, and I keep three sets: used columns, used row-minus-column diagonals and used row-plus-column diagonals. A square is allowed only if it is in none of them, which is a constant-time check. When I place a queen I add to the sets, recurse to the next row, and remove it afterwards. Reaching the last row counts one solution. The search is bounded by n factorial but pruning shrinks it enormously, and for bigger boards I could use bitmasks or mirror symmetry to halve the work.' },
      { q: 'A backtracking solution is too slow. What do you look at first?', level: 'hard', points: [['Prune earlier with a cheaper validity check', ['prune', 'early', 'check', 'bound']], ['Order choices so failures happen sooner, such as largest first', ['order', 'sort', 'largest', 'first']], ['Skip symmetric or duplicate branches', ['duplicate', 'symmetr', 'same', 'skip']], ['If states repeat, memoise or switch to dynamic programming', ['memo', 'dynamic', 'repeat', 'cache']]], model: 'I first ask where the branches are wasted. Can I reject a partial solution sooner, for example by comparing the remaining total with what is still needed? Can I order the choices so impossible cases fail high in the tree, such as placing the largest numbers first? Are there duplicate or symmetric branches I can skip, like two empty groups with the same sum? Finally I check whether different paths reach the same state. If they do, I add memoisation or move to dynamic programming, because that changes the complexity class, while pruning only improves constants in the worst case.' },
      { q: 'How do you generate all subsets of a list of distinct numbers, and how many are there?', level: 'easy', points: [['Each item is either taken or skipped', ['take', 'skip', 'include', 'exclude']], ['Recurse on the index; record when every item is decided', ['index', 'record', 'base case', 'len(nums)']], ['Undo the take after exploring it', ['undo', 'pop', 'un-choose']], ['There are 2 to the n subsets', ['2 to the n', '2^n', '2**n', 'two to the']], ['O(n times 2 to the n) including copies', ['copy', 'n times', 'n * 2']]], model: 'Each item is either in a subset or not, so I write a recursive function over the index. At index i I first skip the item and recurse, then append it to the current list, recurse, and pop it again to undo the choice. When the index reaches the end, every item has been decided, so I record a copy of the current list. With n items there are two to the n subsets, and copying each takes up to n steps, so the total is n times two to the n. An iterative version works too: start with the empty set and, for each item, add a copy of every existing subset with the item appended.' },
      { q: 'Why must you append a copy of the working list when recording a result?', level: 'easy', points: [['The working list keeps changing as choices are made and undone', ['changing', 'mutat', 'modif', 'undone']], ['Appending it stores a reference, not a snapshot', ['reference', 'same object', 'snapshot']], ['All results end up equal to its final state, often empty', ['final state', 'empty', 'all the same']], ['Use current[:] or list(current)', ['[:]', 'list(', 'copy']]], model: 'The working list is shared by the whole search: I append a choice, recurse, then pop it. If I append that list itself to the results, I store a reference to the same object, not a snapshot. Every later change shows up in every stored entry, and at the end they all show the list’s final state, which is usually empty. For subsets of one and two I would get four empty lists. Appending current with a full slice, or list of current, takes a snapshot at that moment, which is what I want.' },
      { q: 'Generate all valid strings of n pairs of parentheses.', level: 'medium', points: [['Build the string one character at a time', ['one character', 'build', 'append']], ['Add "(" while fewer than n opens have been used', ['open', 'fewer than n', 'less than n']], ['Add ")" only while closes are fewer than opens', ['close', 'fewer than open', 'less than open']], ['Record when the length is 2n; every recorded string is valid', ['2n', 'length', 'valid']], ['Count is the Catalan number: 5 for n = 3, 14 for n = 4', ['catalan', '5', '14']]], model: 'I build the string one character at a time and keep two counts: opens used and closes used. I may add an opening bracket while fewer than n have been used, and a closing bracket only while closes are fewer than opens, because otherwise some prefix would close more than it opened. When the string reaches length two n, it is guaranteed valid, so I record it. Those two rules prune every invalid branch early, so nothing is generated and then rejected. The number of results is the Catalan number: five for three pairs, fourteen for four.' },
      { q: 'Find all combinations of candidates that sum to a target when each candidate may be reused.', level: 'medium', points: [['Sort the candidates', ['sort']], ['Recurse with a start index to avoid reordered duplicates', ['start index', 'start', 'duplicate', 'order']], ['Pass the same index to allow reuse', ['same index', 'reuse', 'pass i']], ['Stop when the remainder is 0 (record) or a candidate exceeds it (break)', ['remainder', 'zero', 'break', 'exceed']], ['Undo after each recursive call', ['pop', 'undo', 'un-choose']]], model: 'I sort the candidates and recurse with a start index, a current list and the remaining amount. When the remainder is zero I record a copy. Otherwise I loop from the start index onwards; if a candidate is bigger than the remainder I break, since every later one is bigger too. For a candidate that fits, I append it, recurse with the same index so it may be reused, and pop it afterwards. The start index means I never go back to earlier candidates, so two then three and three then two are not both produced. For candidates two, three and five with target eight it finds three combinations.' },
      { q: 'Does a word exist in a grid of letters, moving between adjacent cells without reusing a cell? Explain your search and pruning.', level: 'hard', points: [['Start a DFS from every cell matching the first letter', ['every cell', 'first letter', 'start']], ['Move to four neighbours that match the next letter', ['neighbour', 'neighbor', 'four', 'next letter']], ['Mark the cell as used during the path and restore it after', ['mark', 'restore', 'visited', 'un-mark', 'undo']], ['Prune: mismatched letter, out of bounds, letter counts the grid cannot supply', ['prune', 'mismatch', 'bounds', 'count', 'frequency']], ['Worst case O(m · n · 3^L)', ['3^l', '3 to the', 'm times n', 'exponential']]], model: 'I try every cell whose letter matches the first letter of the word and run a depth-first search from it. At each step I check the bounds and that the cell matches the next letter, then mark the cell as used, for example by overwriting it with a hash sign, explore its four neighbours, and restore the letter on the way back so other paths can use it. Before searching I can check that the grid has enough of each letter, and start from the rarer end of the word. In the worst case it is m times n start cells, times three to the length of the word, since a path cannot turn straight back.' },
      { q: 'How would you write a sudoku solver, and how do you keep it fast?', level: 'hard', points: [['Backtrack over empty cells, trying digits 1 to 9', ['empty cell', 'digit', 'try', 'backtrack']], ['Keep sets for each row, column and box for O(1) validity checks', ['set', 'row', 'column', 'box', 'o(1)']], ['Undo the digit and the set entries when a branch fails', ['undo', 'remove', 'restore']], ['Choose the cell with the fewest candidates first', ['fewest', 'most constrained', 'minimum remaining']], ['Return as soon as one solution is found', ['first solution', 'return true', 'stop']]], model: 'I treat it as backtracking over the empty cells. For speed I keep a set of used digits for each row, column and three by three box, so checking whether a digit fits is constant time. At each step I pick the empty cell with the fewest allowed digits, because it branches the least and exposes contradictions early. For each allowed digit I place it, add it to the three sets, and recurse; if the recursion fails I remove it again. When no empty cells remain I return true and stop, since a puzzle needs only one solution. Choosing the most constrained cell usually cuts the search by orders of magnitude.' }
    ]
  },
];
