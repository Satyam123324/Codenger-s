"""Generates server/problems.json. Each problem has a reference solution that produces the expected output.
Run:  python tools/build_problems.py   (only needed if you edit or add problems here)"""
import json, math, random, itertools, heapq, os
from bisect import bisect_left
R = random.Random(2026)
P = []

def fmt(a): return ' '.join(map(str, a))
def nums(s): return list(map(int, s.split()))
def A(a): return f"{len(a)}\n{fmt(a)}\n"
def KA(k, a): return f"{len(a)} {k}\n{fmt(a)}\n"
def rarr(n, lo, hi): return [R.randint(lo, hi) for _ in range(n)]
def add(title, level, tag, src, stmt, cons, hints, solve, inputs):
    P.append(dict(title=title, level=level, tag=tag, source=src, statement=stmt, constraints=cons,
                  hints=hints.split('|'), tests=[dict(input=i, output=solve(i).strip()) for i in inputs]))

# ---------- Math ----------
def isp(n):
    if n < 2: return False
    i = 2
    while i * i <= n:
        if n % i == 0: return False
        i += 1
    return True
def tz(s):
    n = int(s); c = 0
    while n: n //= 5; c += n
    return str(c)
add('GCD of two numbers', 'easy', 'Math', 'GFG', 'Read two positive integers a and b. Print their greatest common divisor.', '1 ≤ a, b ≤ 10^18 (use 64-bit integers)',
    'The gcd stays the same if you replace (a, b) by (b, a mod b).|Repeat until the second number becomes 0.',
    lambda s: str(math.gcd(*nums(s))), ['12 18\n', '7 13\n', '1000000000000 250000000000\n', '48 180\n'])
add('Prime check', 'easy', 'Math', 'GFG', 'Read n. Print YES if n is a prime number, otherwise NO.', '1 ≤ n ≤ 10^9',
    'A number that is not prime has a divisor no larger than its square root.|Remember that 1 is not prime.',
    lambda s: 'YES' if isp(int(s)) else 'NO', ['2\n', '15\n', '97\n', '1000000007\n', '1\n'])
add('Trailing zeros in factorial', 'medium', 'Math', 'LeetCode', 'Read n. Print how many zeros n! (n factorial) ends with.', '0 ≤ n ≤ 10^9',
    'Every zero comes from a factor pair 2 × 5, and there are always more 2s than 5s.|Count multiples of 5, then of 25, then of 125, and so on.',
    tz, ['5\n', '25\n', '100\n', '0\n', '1000000000\n'])
add('Power with modulo', 'medium', 'Math', 'GFG', 'Read a, b and m. Print (a to the power b) mod m.', '1 ≤ a ≤ 10^9, 0 ≤ b ≤ 10^18, 2 ≤ m ≤ 10^9+7 (use 64-bit integers)',
    'Computing a^b directly overflows. Reduce mod m after each multiplication.|Square the base and halve the exponent (fast exponentiation) to need only about 60 steps.',
    lambda s: str(pow(*nums(s))), ['2 10 1000\n', '3 200 13\n', '7 1000000000000000000 1000000007\n', '5 0 7\n'])

# ---------- Arrays ----------
def sec(s):
    d = sorted(set(nums(s)[1:]), reverse=True); return str(d[1] if len(d) > 1 else -1)
add('Second largest distinct element', 'easy', 'Arrays', 'GFG', 'First line: n. Second line: n integers. Print the second largest distinct value, or -1 if there is none.', '1 ≤ n ≤ 10^5',
    'Keep track of the largest and second largest while scanning once.|Equal values count only once, so [5, 5] has no second largest.',
    sec, [A([3, 9, 2, 9, 1]), A([5, 5, 5]), A([4, 10]), A(rarr(12, -20, 20))])
def rot(s):
    t = nums(s); n, k = t[:2]; a = t[2:]; k %= n
    return fmt(a[-k:] + a[:-k]) if k else fmt(a)
add('Rotate array to the right', 'easy', 'Arrays', 'LeetCode', 'First line: n and k. Second line: n integers. Rotate the array to the right by k places and print it.', '1 ≤ n ≤ 10^5, 0 ≤ k ≤ 10^9',
    'Rotating by n places gives the same array, so only k mod n matters.|Reversing the whole array, then the first k and the last n-k elements, rotates it in place.',
    rot, ['5 2\n1 2 3 4 5\n', '3 10\n7 8 9\n', '1 5\n4\n', KA(7, rarr(9, 1, 50)).replace(' 7', ' 7', 1)])
add('Move zeroes to the end', 'easy', 'Arrays', 'LeetCode', 'First line: n. Second line: n integers. Move all zeroes to the end, keeping the order of the other numbers. Print the result.', '1 ≤ n ≤ 10^5',
    'Use a write pointer for the next non-zero value.|After copying all non-zero values, fill the rest with zeroes.',
    lambda s: (lambda a: fmt([x for x in a if x] + [0] * a.count(0)))(nums(s)[1:]),
    [A([0, 1, 0, 3, 12]), A([0, 0, 0]), A([1, 2, 3]), A([R.choice([0, 0, R.randint(1, 9)]) for _ in range(14)])])
def miss_case(n):
    m = R.randint(0, n); full = [x for x in range(n + 1) if x != m]; R.shuffle(full); return A(full)
add('Missing number', 'easy', 'Arrays', 'LeetCode', 'First line: n. Second line: n distinct integers taken from 0..n. Exactly one number from 0..n is missing. Print it.', '1 ≤ n ≤ 10^5',
    'The sum of 0..n is n(n+1)/2. Compare it with the sum of the array.|XOR of all indices and values also leaves only the missing number.',
    lambda s: str(sum(range(len(nums(s)))) + len(nums(s)) - 1 - sum(nums(s)[1:]) + 0 if False else (lambda a: sum(range(len(a) + 1)) - sum(a))(nums(s)[1:])),
    [A([3, 0, 1]), A([0]), miss_case(10), miss_case(25)])
def stock(s):
    a = nums(s)[1:]; lo = 10 ** 18; best = 0
    for x in a: lo = min(lo, x); best = max(best, x - lo)
    return str(best)
add('Best time to buy and sell stock', 'easy', 'Arrays', 'LeetCode', 'First line: n. Second line: n daily prices. Buy on one day and sell on a later day. Print the maximum profit, or 0 if no profit is possible.', '1 ≤ n ≤ 10^5, 0 ≤ price ≤ 10^4',
    'For each day, the best profit is today\'s price minus the cheapest price so far.|One pass is enough.',
    stock, [A([7, 1, 5, 3, 6, 4]), A([7, 6, 4, 3, 1]), A([2]), A(rarr(15, 1, 100))])
add('Product of array except self', 'medium', 'Arrays', 'LeetCode', 'First line: n. Second line: n integers. Print n numbers where the i-th is the product of all elements except a[i]. Try to do it without division.', '2 ≤ n ≤ 10, -9 ≤ a[i] ≤ 9 (zeroes allowed)',
    'Build a prefix product array and a suffix product array.|Answer for i = prefix before i × suffix after i.',
    lambda s: (lambda a: fmt([math.prod(a[:i] + a[i + 1:]) for i in range(len(a))]))(nums(s)[1:]),
    [A([1, 2, 3, 4]), A([-1, 1, 0, -3, 3]), A([5, 0]), A(rarr(8, -5, 5))])

# ---------- Strings ----------
add('Anagram check', 'easy', 'Strings', 'LeetCode', 'Read two lowercase words. Print YES if one is a rearrangement of the other, otherwise NO.', '1 ≤ length ≤ 10^5',
    'Anagrams have the same count of every letter.|Count letters in an array of 26 instead of sorting.',
    lambda s: 'YES' if sorted(s.split()[0]) == sorted(s.split()[1]) else 'NO', ['listen silent\n', 'rat car\n', 'a a\n', 'triangle integral\n'])
import os.path
add('Longest common prefix', 'easy', 'Strings', 'LeetCode', 'First line: n. Second line: n lowercase words separated by spaces. Print their longest common prefix, or -1 if it is empty.', '1 ≤ n ≤ 1000',
    'The prefix can never be longer than the shortest word.|Compare the words character by character until one differs.',
    lambda s: os.path.commonprefix(s.split()[1:]) or '-1', ['3\nflower flow flight\n', '3\ndog racecar car\n', '1\nsingle\n', '4\ncodenger code coder codes\n'])
def to_roman(n):
    out = ''
    for v, r in [(1000, 'M'), (900, 'CM'), (500, 'D'), (400, 'CD'), (100, 'C'), (90, 'XC'), (50, 'L'), (40, 'XL'), (10, 'X'), (9, 'IX'), (5, 'V'), (4, 'IV'), (1, 'I')]:
        while n >= v: out += r; n -= v
    return out
def from_roman(s):
    v = dict(I=1, V=5, X=10, L=50, C=100, D=500, M=1000); t = 0
    for i, ch in enumerate(s.strip()):
        t += -v[ch] if i + 1 < len(s.strip()) and v[ch] < v[s.strip()[i + 1]] else v[ch]
    return str(t)
add('Roman numeral to integer', 'easy', 'Strings', 'LeetCode', 'Read a valid Roman numeral (I, V, X, L, C, D, M). Print its integer value.', '1 ≤ value ≤ 3999',
    'A smaller symbol written before a larger one is subtracted (IV = 4).|Scan left to right and compare each symbol with the next.',
    from_roman, [to_roman(58) + '\n', to_roman(1994) + '\n', to_roman(4) + '\n', to_roman(3999) + '\n', to_roman(R.randint(1, 3999)) + '\n'])

# ---------- Hashing ----------
def subk(s):
    t = nums(s); k = t[1]; a = t[2:]
    return str(sum(1 for i in range(len(a)) for j in range(i, len(a)) if sum(a[i:j + 1]) == k))
add('Subarray sum equals K', 'medium', 'Hashing', 'LeetCode', 'First line: n and k. Second line: n integers (may be negative). Print the number of contiguous subarrays whose sum is exactly k.', '1 ≤ n ≤ 10^5, -1000 ≤ a[i] ≤ 1000',
    'Let prefix[i] be the sum of the first i elements. A subarray sums to k when two prefix sums differ by k.|Store how often each prefix sum appeared in a hash map.',
    subk, [KA(3, [1, 1, 1]).replace('3 3', '3 2'), KA(3, [1, 2, 3]), KA(0, rarr(10, -3, 3)), KA(5, rarr(16, -4, 6))])
def cons(s):
    st = set(nums(s)[1:]); best = 0
    for x in st:
        if x - 1 not in st:
            y = x
            while y + 1 in st: y += 1
            best = max(best, y - x + 1)
    return str(best)
add('Longest consecutive sequence', 'medium', 'Hashing', 'LeetCode', 'First line: n. Second line: n integers. Print the length of the longest run of consecutive values (like 4, 5, 6) that appear in the array, in any order.', '1 ≤ n ≤ 10^5',
    'Put every number in a set.|Only start counting from a number whose predecessor is not in the set.',
    cons, [A([100, 4, 200, 1, 3, 2]), A([0, 3, 7, 2, 5, 8, 4, 6, 0, 1]), A([5]), A(rarr(15, 1, 25))])

# ---------- Two pointers ----------
add('Container with most water', 'medium', 'Two Pointers', 'LeetCode', 'First line: n. Second line: n bar heights. Choose two bars; the water held is the smaller height times the distance between them. Print the maximum.', '2 ≤ n ≤ 10^5, 0 ≤ h ≤ 10^4',
    'Start with the widest pair (first and last bar).|Move the pointer at the shorter bar inward, because moving the taller one can never help.',
    lambda s: (lambda a: str(max(min(a[i], a[j]) * (j - i) for i in range(len(a)) for j in range(i + 1, len(a)))))(nums(s)[1:]),
    [A([1, 8, 6, 2, 5, 4, 8, 3, 7]), A([1, 1]), A([4, 3, 2, 1, 4]), A(rarr(20, 0, 30))])
def three(s):
    a = sorted(nums(s)[1:]); S = set(); n = len(a)
    for i in range(n):
        for j in range(i + 1, n):
            for k in range(j + 1, n):
                if a[i] + a[j] + a[k] == 0: S.add((a[i], a[j], a[k]))
    return str(len(S))
add('Three sum unique triplets', 'medium', 'Two Pointers', 'LeetCode', 'First line: n. Second line: n integers. Print how many different triplets of values add up to 0. Two triplets are the same if they have the same three values.', '3 ≤ n ≤ 3000',
    'Sort the array, fix one number, then use two pointers on the rest.|Skip repeated values so the same triplet is not counted twice.',
    three, [A([-1, 0, 1, 2, -1, -4]), A([0, 0, 0, 0]), A([1, 2, 3]), A(rarr(18, -6, 6))])

# ---------- Sliding window ----------
def lsub(s):
    w = s.strip(); last = {}; lo = 0; best = 0
    for i, ch in enumerate(w):
        if ch in last and last[ch] >= lo: lo = last[ch] + 1
        last[ch] = i; best = max(best, i - lo + 1)
    return str(best)
add('Longest substring without repeating characters', 'medium', 'Sliding Window', 'LeetCode', 'Read a lowercase word. Print the length of its longest substring in which no letter repeats.', '1 ≤ length ≤ 10^5',
    'Keep a window [left, right] and remember each letter\'s last position.|When the new letter is already inside the window, move left just past its old position.',
    lsub, ['abcabcbb\n', 'bbbbb\n', 'pwwkew\n', ''.join(R.choice('abcdef') for _ in range(30)) + '\n'])
add('Maximum sum of k consecutive elements', 'easy', 'Sliding Window', 'GFG', 'First line: n and k. Second line: n integers. Print the largest sum of any k consecutive elements.', '1 ≤ k ≤ n ≤ 10^5',
    'Compute the first window sum, then slide: add the new element, remove the old one.|Do not recompute each window from scratch.',
    lambda s: (lambda t: str(max(sum(t[2 + i:2 + i + t[1]]) for i in range(t[0] - t[1] + 1))))(nums(s)), [KA(3, [2, 1, 5, 1, 3, 2]), KA(1, [4, -2, 7]), KA(4, rarr(12, -9, 9)), KA(5, rarr(20, -50, 50))])

# ---------- Binary search ----------
add('Lower bound', 'easy', 'Binary Search', 'GFG', 'First line: n and x. Second line: n integers in non-decreasing order. Print the first index whose value is at least x, or n if there is none.', '1 ≤ n ≤ 10^5',
    'Binary search for the first position where the condition a[i] ≥ x becomes true.|When a[mid] ≥ x, the answer is mid or something to its left.',
    lambda s: (lambda t: str(bisect_left(t[2:], t[1])))(nums(s)), ['5 4\n1 2 4 4 7\n', '3 10\n1 2 3\n', '4 0\n1 2 3 4\n', '6 5\n5 5 5 5 5 5\n'])
def rotcase(n, tgt_in=True):
    a = sorted(R.sample(range(1, 200), n)); k = R.randint(0, n - 1); b = a[k:] + a[:k]
    t = R.choice(b) if tgt_in else 1000
    return f"{n} {t}\n{fmt(b)}\n"
add('Search in rotated sorted array', 'medium', 'Binary Search', 'LeetCode', 'First line: n and target. Second line: n distinct integers that were sorted in increasing order and then rotated. Print the index of target, or -1.', '1 ≤ n ≤ 10^5',
    'At every step, one half of the range is always sorted.|Check whether target lies inside the sorted half, then keep that half or the other.',
    lambda s: (lambda t: str(t[2:].index(t[1]) if t[1] in t[2:] else -1))(nums(s)), ['7 0\n4 5 6 7 0 1 2\n', '7 3\n4 5 6 7 0 1 2\n', '1 1\n1\n', rotcase(12), rotcase(9, False)])
def cows(s):
    t = nums(s); n, c = t[:2]; p = sorted(t[2:])
    def ok(d):
        cnt = 1; last = p[0]
        for x in p[1:]:
            if x - last >= d: cnt += 1; last = x
        return cnt >= c
    lo, hi = 1, p[-1] - p[0]
    while lo < hi:
        mid = (lo + hi + 1) // 2
        if ok(mid): lo = mid
        else: hi = mid - 1
    return str(lo)
add('Aggressive cows', 'hard', 'Binary Search', 'CodeChef', 'There are n stalls at distinct positions on a line and c cows to place, one per stall. Place the cows so the smallest distance between any two cows is as large as possible. Print that distance.', '2 ≤ c ≤ n ≤ 10^5, 0 ≤ position ≤ 10^9',
    'Guess the answer d and check greedily: place the next cow at the first stall at least d away.|If d works, try larger; if not, try smaller. That is a binary search on the answer.',
    cows, ['5 3\n1 2 8 4 9\n', '2 2\n5 100\n', '6 4\n' + fmt(R.sample(range(1, 60), 6)) + '\n', '10 5\n' + fmt(R.sample(range(1, 500), 10)) + '\n'])

# ---------- Sorting ----------
def msorted(s):
    L = s.split('\n'); return fmt(sorted(nums(L[1]) + nums(L[2])))
def two(a, b): return f"{len(a)} {len(b)}\n{fmt(a)}\n{fmt(b)}\n"
add('Merge two sorted arrays', 'easy', 'Sorting', 'GFG', 'First line: n and m. Next two lines: a sorted array of n integers and a sorted array of m integers. Print all n+m numbers in sorted order.', '1 ≤ n, m ≤ 10^5',
    'Use one pointer in each array and always take the smaller current value.|When one array ends, copy the rest of the other.',
    msorted, [two([1, 3, 5], [2, 4, 6]), two([1], [1]), two(sorted(rarr(6, 1, 30)), sorted(rarr(4, 1, 30))), two(sorted(rarr(10, -20, 20)), sorted(rarr(10, -20, 20)))])
add('Count inversions', 'medium', 'Sorting', 'GFG', 'First line: n. Second line: n integers. An inversion is a pair of positions i < j with a[i] > a[j]. Print the number of inversions.', '1 ≤ n ≤ 10^5 (the answer needs a 64-bit integer)',
    'Checking every pair works but takes O(n²).|During merge sort, when you take an element from the right half, every remaining left element forms an inversion with it.',
    lambda s: (lambda a: str(sum(1 for i in range(len(a)) for j in range(i + 1, len(a)) if a[i] > a[j])))(nums(s)[1:]),
    [A([2, 4, 1, 3, 5]), A([5, 4, 3, 2, 1]), A([1, 2, 3]), A(rarr(300, 1, 1000))])

# ---------- Stack and queue ----------
def nge(a):
    return fmt([next((a[j] for j in range(i + 1, len(a)) if a[j] > a[i]), -1) for i in range(len(a))])
add('Next greater element', 'medium', 'Stack & Queue', 'GFG', 'First line: n. Second line: n integers. For each element print the first larger element to its right, or -1 if none exists.', '1 ≤ n ≤ 10^5',
    'Scan from right to left and keep a stack of candidates.|Pop smaller or equal values off the stack; the top that remains is the answer.',
    lambda s: nge(nums(s)[1:]), [A([4, 5, 2, 25]), A([13, 7, 6, 12]), A([3, 3, 3]), A(rarr(16, 1, 40))])
add('Daily temperatures', 'medium', 'Stack & Queue', 'LeetCode', 'First line: n. Second line: n daily temperatures. For each day print how many days you must wait for a warmer day, or 0 if there is none.', '1 ≤ n ≤ 10^5',
    'This is the same idea as the next greater element, but you store indices.|The answer for a day is the difference between indices.',
    lambda s: (lambda a: fmt([next((j - i for j in range(i + 1, len(a)) if a[j] > a[i]), 0) for i in range(len(a))]))(nums(s)[1:]),
    [A([73, 74, 75, 71, 69, 72, 76, 73]), A([30, 40, 50, 60]), A([30, 20, 10]), A(rarr(18, 10, 40))])
def hist(s):
    a = nums(s)[1:]; best = 0
    for i in range(len(a)):
        m = a[i]
        for j in range(i, len(a)): m = min(m, a[j]); best = max(best, m * (j - i + 1))
    return str(best)
add('Largest rectangle in histogram', 'hard', 'Stack & Queue', 'LeetCode', 'First line: n. Second line: n bar heights, each bar has width 1. Print the area of the largest rectangle that fits inside the histogram.', '1 ≤ n ≤ 10^5, 0 ≤ h ≤ 10^4 (the area needs a 64-bit integer)',
    'For each bar, the widest rectangle using its height extends to the nearest smaller bar on each side.|A stack of increasing heights finds both neighbours in one pass.',
    hist, [A([2, 1, 5, 6, 2, 3]), A([2, 4]), A([6]), A(rarr(20, 0, 15))])

# ---------- Linked list (list given as an array of next pointers / values) ----------
def cyc(s):
    t = nums(s); nxt = t[1:]; seen = set(); c = 0
    while c != -1:
        if c in seen: return 'YES'
        seen.add(c); c = nxt[c]
    return 'NO'
add('Cycle in a linked list', 'medium', 'Linked List', 'LeetCode', 'A linked list has n nodes numbered 0..n-1, and node 0 is the head. First line: n. Second line: next[i] for each node, the index of the node it points to, or -1 for the end. Print YES if following the pointers from the head loops forever, otherwise NO.', '1 ≤ n ≤ 10^5',
    'A slow pointer moving one step and a fast pointer moving two steps meet if and only if there is a cycle.|If the fast pointer reaches -1, the list ends.',
    cyc, [A([1, 2, 3, 4, -1]), A([1, 2, 3, 4, 2]), A([-1]), A([0]), A([1, 2, 0])])
def rgrp(s):
    t = nums(s); n, k = t[:2]; a = t[2:]; out = []
    for i in range(0, n, k): out += a[i:i + k][::-1]
    return fmt(out)
add('Reverse a list in groups of k', 'hard', 'Linked List', 'GFG', 'First line: n and k. Second line: the n values of a linked list. Reverse the nodes in groups of k. If the last group has fewer than k nodes, reverse it too. Print the final list.', '1 ≤ k ≤ n ≤ 10^5',
    'Reverse k nodes at a time and remember the tail of the previous group.|Connect the end of each reversed group to the start of the next one.',
    rgrp, ['8 3\n1 2 3 4 5 6 7 8\n', '4 4\n1 2 3 4\n', '5 1\n1 2 3 4 5\n', KA(4, rarr(11, 1, 90))])

# ---------- Trees (a binary search tree built by inserting values in the given order) ----------
def bst(v):
    L = {}; Rt = {}; root = v[0]
    for x in v[1:]:
        c = root
        while True:
            if x < c:
                if c in L: c = L[c]
                else: L[c] = x; break
            else:
                if c in Rt: c = Rt[c]
                else: Rt[c] = x; break
    return root, L, Rt
def levels(v):
    root, L, Rt = bst(v); cur = [root]; out = []
    while cur:
        out.append(cur); nx = []
        for x in cur:
            if x in L: nx.append(L[x])
            if x in Rt: nx.append(Rt[x])
        cur = nx
    return out
def bcase(n): return A(R.sample(range(1, 100), n))
add('Height of a binary search tree', 'easy', 'Trees', 'GFG', 'First line: n. Second line: n distinct integers. Insert them one by one into an empty binary search tree (smaller values go left, larger go right). Print the height, counted as the number of nodes on the longest path from the root to a leaf.', '1 ≤ n ≤ 10^5',
    'The height of a node is 1 + the larger height of its two children.|You can also count levels with a breadth-first traversal.',
    lambda s: str(len(levels(nums(s)[1:]))), [A([50, 30, 70, 20, 40]), A([1, 2, 3, 4, 5]), A([10]), bcase(15)])
add('Level order traversal', 'medium', 'Trees', 'LeetCode', 'First line: n. Second line: n distinct integers inserted in order into an empty binary search tree. Print the tree level by level, one level per line, values from left to right separated by spaces.', '1 ≤ n ≤ 10^5',
    'Use a queue. Process exactly as many nodes as the queue holds at the start of each level.|Push the left child before the right child.',
    lambda s: '\n'.join(fmt(l) for l in levels(nums(s)[1:])), [A([50, 30, 70, 20, 40, 60, 80]), A([5, 3, 8, 1]), A([4]), bcase(10)])
def lca(s):
    t = nums(s); p, q = t[1], t[2]; root, L, Rt = bst(t[3:]); c = root
    while True:
        if p < c and q < c: c = L[c]
        elif p > c and q > c: c = Rt[c]
        else: return str(c)
def lcacase(n):
    v = R.sample(range(1, 100), n); p, q = R.sample(v, 2); return f"{n} {p} {q}\n{fmt(v)}\n"
add('Lowest common ancestor in a BST', 'medium', 'Trees', 'LeetCode', 'First line: n, p and q. Second line: n distinct integers inserted in order into an empty binary search tree. p and q are values in the tree. Print the value of their lowest common ancestor (a node counts as its own ancestor).', '2 ≤ n ≤ 10^5',
    'In a BST you do not need the whole tree. Start at the root.|If both p and q are smaller, go left; if both are larger, go right; otherwise the current node is the answer.',
    lca, ['7 2 8\n6 2 8 0 4 7 9\n', '7 2 4\n6 2 8 0 4 7 9\n', lcacase(10), lcacase(14)])

# ---------- Backtracking ----------
add('Permutations of a word', 'medium', 'Backtracking', 'LeetCode', 'Read a word of distinct lowercase letters. Print all its permutations in alphabetical order, one per line.', '1 ≤ length ≤ 6',
    'Pick one unused letter for the first position, then recurse on the rest.|Trying the letters in sorted order produces the permutations already sorted.',
    lambda s: '\n'.join(''.join(p) for p in itertools.permutations(sorted(s.strip()))), ['abc\n', 'a\n', 'dcb\n', 'abcde\n'])
def nq(n):
    cols = set(); d1 = set(); d2 = set(); cnt = 0
    def go(r):
        nonlocal cnt
        if r == n: cnt += 1; return
        for c in range(n):
            if c in cols or r - c in d1 or r + c in d2: continue
            cols.add(c); d1.add(r - c); d2.add(r + c); go(r + 1); cols.remove(c); d1.remove(r - c); d2.remove(r + c)
    go(0); return str(cnt)
add('N-Queens count', 'hard', 'Backtracking', 'LeetCode', 'Read n. Print the number of ways to place n queens on an n × n chessboard so that no two queens attack each other.', '1 ≤ n ≤ 9',
    'Place one queen per row and try each column.|Track used columns and both diagonals (row - col and row + col) to reject a square quickly.',
    lambda s: nq(int(s)), ['1\n', '4\n', '6\n', '8\n', '9\n'])
def parens(n):
    out = []
    def go(cur, o, c):
        if len(cur) == 2 * n: out.append(cur); return
        if o < n: go(cur + '(', o + 1, c)
        if c < o: go(cur + ')', o, c + 1)
    go('', 0, 0); return '\n'.join(sorted(out))
add('Generate parentheses', 'medium', 'Backtracking', 'LeetCode', 'Read n. Print every valid string made of n pairs of parentheses, in alphabetical order, one per line (the character ( comes before ).', '1 ≤ n ≤ 7',
    'You may add ( while fewer than n are used.|You may add ) only while it does not exceed the number of ( already used.',
    lambda s: parens(int(s)), ['1\n', '2\n', '3\n', '4\n'])

# ---------- Dynamic programming ----------
def knap(s):
    t = nums(s); n, W = t[:2]; w = t[2:2 + n]; v = t[2 + n:2 + 2 * n]; dp = [0] * (W + 1)
    for i in range(n):
        for c in range(W, w[i] - 1, -1): dp[c] = max(dp[c], dp[c - w[i]] + v[i])
    return str(dp[W])
def kcase(n, W): return f"{n} {W}\n{fmt(rarr(n, 1, 15))}\n{fmt(rarr(n, 1, 60))}\n"
add('0/1 Knapsack', 'medium', 'Dynamic Programming', 'GFG', 'First line: n and W. Next line: the n item weights. Next line: the n item values. Pick items (each at most once) with total weight at most W to maximise the total value. Print that value.', '1 ≤ n ≤ 1000, 1 ≤ W ≤ 10^4',
    'Let dp[c] be the best value with capacity c.|Go through the items, and for each item update capacities from W down to its weight so the item is used once.',
    knap, ['3 50\n10 20 30\n60 100 120\n', '1 5\n10\n100\n', kcase(6, 25), kcase(10, 40)])
def lcs(s):
    a, b = s.split(); dp = [[0] * (len(b) + 1) for _ in range(len(a) + 1)]
    for i in range(1, len(a) + 1):
        for j in range(1, len(b) + 1):
            dp[i][j] = dp[i - 1][j - 1] + 1 if a[i - 1] == b[j - 1] else max(dp[i - 1][j], dp[i][j - 1])
    return str(dp[-1][-1])
def rw(n): return ''.join(R.choice('abcd') for _ in range(n))
add('Longest common subsequence', 'medium', 'Dynamic Programming', 'LeetCode', 'Read two lowercase words. Print the length of their longest common subsequence (letters in the same order, not necessarily next to each other).', '1 ≤ length ≤ 1000',
    'Let dp[i][j] be the answer for the first i letters of one word and the first j of the other.|If the letters match, take dp[i-1][j-1] + 1; otherwise take the larger of dp[i-1][j] and dp[i][j-1].',
    lcs, ['abcde ace\n', 'abc def\n', 'abc abc\n', rw(14) + ' ' + rw(12) + '\n'])
def lis(a):
    dp = [1] * len(a)
    for i in range(len(a)):
        for j in range(i):
            if a[j] < a[i]: dp[i] = max(dp[i], dp[j] + 1)
    return str(max(dp))
add('Longest increasing subsequence', 'medium', 'Dynamic Programming', 'LeetCode', 'First line: n. Second line: n integers. Print the length of the longest strictly increasing subsequence.', '1 ≤ n ≤ 2500',
    'Let dp[i] be the longest increasing subsequence that ends at index i.|dp[i] = 1 + the best dp[j] over earlier j with a[j] < a[i].',
    lambda s: lis(nums(s)[1:]), [A([10, 9, 2, 5, 3, 7, 101, 18]), A([7, 7, 7]), A([1, 2, 3, 4]), A(rarr(25, 1, 50))])
def coin(s):
    t = nums(s); n, amt = t[:2]; c = t[2:]; INF = 10 ** 9; dp = [0] + [INF] * amt
    for x in range(1, amt + 1):
        for k in c:
            if k <= x: dp[x] = min(dp[x], dp[x - k] + 1)
    return str(dp[amt] if dp[amt] < INF else -1)
add('Coin change (fewest coins)', 'medium', 'Dynamic Programming', 'LeetCode', 'First line: n and amount. Second line: n coin values (each coin can be used any number of times). Print the fewest coins that make the amount, or -1 if it is impossible.', '1 ≤ n ≤ 12, 0 ≤ amount ≤ 10^4',
    'dp[x] = 1 + the smallest dp[x - coin] over coins that fit.|dp[0] is 0. Treat unreachable amounts as infinity.',
    coin, ['3 11\n1 2 5\n', '1 3\n2\n', '1 0\n1\n', '4 63\n1 5 10 21\n', '3 99\n7 13 17\n'])
def edit(s):
    a, b = s.split(); dp = [[0] * (len(b) + 1) for _ in range(len(a) + 1)]
    for i in range(len(a) + 1): dp[i][0] = i
    for j in range(len(b) + 1): dp[0][j] = j
    for i in range(1, len(a) + 1):
        for j in range(1, len(b) + 1):
            dp[i][j] = dp[i - 1][j - 1] if a[i - 1] == b[j - 1] else 1 + min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1])
    return str(dp[-1][-1])
add('Edit distance', 'hard', 'Dynamic Programming', 'LeetCode', 'Read two lowercase words. In one step you may insert, delete or replace a single letter. Print the smallest number of steps that turns the first word into the second.', '1 ≤ length ≤ 1000',
    'dp[i][j] is the cost to convert the first i letters of word one into the first j letters of word two.|When letters differ, take 1 + the minimum of delete, insert and replace.',
    edit, ['horse ros\n', 'intention execution\n', 'abc abc\n', rw(10) + ' ' + rw(13) + '\n'])
def rob(a):
    p = c = 0
    for x in a: p, c = c, max(c, p + x)
    return str(c)
add('House robber', 'medium', 'Dynamic Programming', 'LeetCode', 'First line: n. Second line: the money in n houses on a street. You cannot take from two neighbouring houses. Print the largest total you can take.', '1 ≤ n ≤ 10^5, 0 ≤ money ≤ 10^4',
    'For each house choose: skip it, or take it and skip the previous one.|You only need the best totals of the last two houses.',
    lambda s: rob(nums(s)[1:]), [A([1, 2, 3, 1]), A([2, 7, 9, 3, 1]), A([5]), A(rarr(15, 0, 40))])

# ---------- Greedy ----------
def act(s):
    t = nums(s); n = t[0]; iv = sorted([(t[1 + 2 * i], t[2 + 2 * i]) for i in range(n)], key=lambda x: (x[1], x[0])); cnt = 0; end = -1
    for a, b in iv:
        if a >= end: cnt += 1; end = b
    return str(cnt)
def icase(n):
    iv = []
    for _ in range(n): a = R.randint(0, 40); iv.append((a, a + R.randint(1, 10)))
    return f"{n}\n" + ''.join(f"{a} {b}\n" for a, b in iv)
add('Activity selection', 'medium', 'Greedy', 'GFG', 'First line: n. Then n lines, each with the start and end time of an activity. You can attend an activity that starts at or after the end of the previous one. Print the maximum number of activities you can attend.', '1 ≤ n ≤ 10^5',
    'Sort the activities by their end time.|Always pick the next activity that starts after the last chosen one ends.',
    act, ['6\n1 2\n3 4\n0 6\n5 7\n8 9\n5 9\n', '3\n1 3\n2 4\n3 5\n', icase(10), icase(15)])
def jump(a):
    far = 0
    for i, x in enumerate(a):
        if i > far: return 'NO'
        far = max(far, i + x)
    return 'YES'
add('Jump game', 'medium', 'Greedy', 'LeetCode', 'First line: n. Second line: n numbers, where a[i] is the maximum jump length from index i. You start at index 0. Print YES if you can reach the last index, otherwise NO.', '1 ≤ n ≤ 10^5, 0 ≤ a[i] ≤ 10^5',
    'Track the farthest index you can reach so far.|If you arrive at an index beyond that, you are stuck.',
    lambda s: jump(nums(s)[1:]), [A([2, 3, 1, 1, 4]), A([3, 2, 1, 0, 4]), A([0]), A(rarr(12, 0, 3))])
def plat(s):
    t = nums(s); n = t[0]; a = t[1:1 + n]; d = t[1 + n:1 + 2 * n]
    return str(max(sum(1 for j in range(n) if a[j] <= a[i] <= d[j]) for i in range(n)))
def pcase(n):
    a = rarr(n, 900, 2300); d = [x + R.randint(0, 120) for x in a]; return f"{n}\n{fmt(a)}\n{fmt(d)}\n"
add('Minimum railway platforms', 'medium', 'Greedy', 'GFG', 'First line: n. Next line: arrival times of n trains. Next line: their departure times. A train uses its platform from arrival to departure, both times included, so a train arriving exactly when another departs still needs a different platform. Print the minimum number of platforms needed.', '1 ≤ n ≤ 10^5, arrival ≤ departure',
    'Sort arrivals and departures separately.|Walk through the arrivals: add a platform for each arrival and release one for every departure that is strictly earlier.',
    plat, ['6\n900 940 950 1100 1500 1800\n910 1200 1120 1130 1900 2000\n', '3\n100 100 100\n200 200 200\n', pcase(8), pcase(12)])

# ---------- Graphs ----------
def edges(n, m, w=None):
    out = []
    for _ in range(m):
        u, v = R.sample(range(1, n + 1), 2); out.append((u, v) if w is None else (u, v, R.randint(1, w)))
    return out
def G(n, e, extra=''): return f"{n} {len(e)}{extra}\n" + ''.join(fmt(x) + '\n' for x in e)
def comp(s):
    t = nums(s); n, m = t[:2]; p = list(range(n + 1))
    def f(x):
        while p[x] != x: p[x] = p[p[x]]; x = p[x]
        return x
    for i in range(m): p[f(t[2 + 2 * i])] = f(t[3 + 2 * i])
    return str(len({f(i) for i in range(1, n + 1)}))
add('Connected components', 'easy', 'Graphs', 'GFG', 'First line: n and m (nodes numbered 1..n, m undirected edges). Then m lines "u v". Print the number of connected components.', '1 ≤ n ≤ 10^5, 0 ≤ m ≤ 2×10^5',
    'Run a DFS or BFS from every node not yet visited; each run finds one component.|A union-find structure also works.',
    comp, [G(5, [(1, 2), (2, 3), (4, 5)]), G(4, []), G(8, edges(8, 5)), G(12, edges(12, 8))])
def bfs(s):
    t = nums(s); n, m, a, b = t[:4]; adj = [[] for _ in range(n + 1)]
    for i in range(m): u, v = t[4 + 2 * i], t[5 + 2 * i]; adj[u].append(v); adj[v].append(u)
    dist = {a: 0}; q = [a]
    for x in q:
        for y in adj[x]:
            if y not in dist: dist[y] = dist[x] + 1; q.append(y)
    return str(dist.get(b, -1))
add('Shortest path in an unweighted graph', 'medium', 'Graphs', 'GFG', 'First line: n, m, s and t. Then m lines "u v" describing undirected edges. Print the smallest number of edges on a path from s to t, or -1 if there is none.', '1 ≤ n ≤ 10^5, 0 ≤ m ≤ 2×10^5',
    'Breadth-first search visits nodes in order of distance from the start.|Store the distance when you first reach a node.',
    bfs, [G(5, [(1, 2), (2, 3), (3, 5), (1, 4)], ' 1 5'), G(4, [(1, 2)], ' 1 4'), G(9, edges(9, 12), ' 1 9'), G(14, edges(14, 16), ' 2 13')])
def isl(s):
    L = s.split('\n'); r, c = map(int, L[0].split()); g = [list(L[1 + i]) for i in range(r)]; seen = set(); cnt = 0
    for i in range(r):
        for j in range(c):
            if g[i][j] == '1' and (i, j) not in seen:
                cnt += 1; st = [(i, j)]; seen.add((i, j))
                while st:
                    x, y = st.pop()
                    for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                        a, b = x + dx, y + dy
                        if 0 <= a < r and 0 <= b < c and g[a][b] == '1' and (a, b) not in seen: seen.add((a, b)); st.append((a, b))
    return str(cnt)
def gcase(r, c): return f"{r} {c}\n" + '\n'.join(''.join(R.choice('0011') for _ in range(c)) for _ in range(r)) + '\n'
add('Number of islands', 'medium', 'Graphs', 'LeetCode', 'First line: r and c. Then r lines, each a string of c characters, 1 for land and 0 for water. Land cells that touch up, down, left or right belong to the same island. Print the number of islands.', '1 ≤ r, c ≤ 300',
    'Scan the grid. When you find unvisited land, count one island and flood-fill it.|Mark visited cells so you never count them twice.',
    isl, ['4 5\n11000\n11000\n00100\n00011\n', '1 1\n0\n', gcase(5, 6), gcase(8, 8)])
def course(s):
    t = nums(s); n, m = t[:2]; adj = [[] for _ in range(n + 1)]; ind = [0] * (n + 1)
    for i in range(m): u, v = t[2 + 2 * i], t[3 + 2 * i]; adj[u].append(v); ind[v] += 1
    q = [i for i in range(1, n + 1) if ind[i] == 0]
    for x in q:
        for y in adj[x]:
            ind[y] -= 1
            if ind[y] == 0: q.append(y)
    return 'YES' if len(q) == n else 'NO'
add('Course schedule', 'medium', 'Graphs', 'LeetCode', 'First line: n and m. There are n courses (1..n). Then m lines "u v" meaning course u must be finished before course v. Print YES if all courses can be completed, otherwise NO.', '1 ≤ n ≤ 10^5, 0 ≤ m ≤ 2×10^5',
    'This asks whether the directed graph has a cycle.|Repeatedly remove nodes with no incoming edges (Kahn\'s algorithm). If some nodes remain, there is a cycle.',
    course, [G(4, [(1, 2), (2, 3), (3, 4)]), G(3, [(1, 2), (2, 3), (3, 1)]), G(5, [(1, 3), (2, 3), (3, 4), (3, 5)]), G(6, [(1, 2), (2, 3), (3, 4), (4, 2)])])
def dij(s):
    t = nums(s); n, m = t[:2]; adj = [[] for _ in range(n + 1)]
    for i in range(m): u, v, w = t[2 + 3 * i:5 + 3 * i]; adj[u].append((v, w)); adj[v].append((u, w))
    d = {1: 0}; h = [(0, 1)]; done = set()
    while h:
        x, u = heapq.heappop(h)
        if u in done: continue
        done.add(u)
        for v, w in adj[u]:
            if v not in d or x + w < d[v]: d[v] = x + w; heapq.heappush(h, (x + w, v))
    return str(d.get(n, -1))
add('Shortest weighted path (Dijkstra)', 'hard', 'Graphs', 'CodeChef', 'First line: n and m. Then m lines "u v w": an undirected road between u and v of length w. Print the length of the shortest route from node 1 to node n, or -1 if n cannot be reached.', '2 ≤ n ≤ 10^5, 0 ≤ m ≤ 2×10^5, 1 ≤ w ≤ 10^4 (use 64-bit integers)',
    'Keep a priority queue of (distance, node) and always expand the closest unfinished node.|Skip queue entries whose distance is already outdated.',
    dij, [G(5, [(1, 2, 4), (1, 3, 1), (3, 2, 2), (2, 5, 5), (3, 5, 9)]), G(4, [(1, 2, 7)]), G(8, edges(8, 12, 20)), G(12, edges(12, 20, 50))])

# ---------- Heap ----------
add('Kth largest element', 'medium', 'Heap', 'LeetCode', 'First line: n and k. Second line: n integers. Print the k-th largest element when sorted from largest to smallest (equal values count separately).', '1 ≤ k ≤ n ≤ 10^5',
    'Sorting works, but a min-heap of size k is faster.|Push each element; when the heap grows beyond k, pop the smallest. The top is the answer.',
    lambda s: (lambda t: str(sorted(t[2:], reverse=True)[t[1] - 1]))(nums(s)), [KA(2, [3, 2, 1, 5, 6, 4]), KA(4, [3, 2, 3, 1, 2, 4, 5, 5, 6]), KA(1, [7]), KA(6, rarr(14, -30, 30))])
def rope(a):
    heapq.heapify(a); cost = 0
    while len(a) > 1: x, y = heapq.heappop(a), heapq.heappop(a); cost += x + y; heapq.heappush(a, x + y)
    return str(cost)
add('Connect ropes at minimum cost', 'medium', 'Heap', 'GFG', 'First line: n. Second line: n rope lengths. Joining two ropes costs the sum of their lengths. Print the minimum total cost to join all ropes into one.', '1 ≤ n ≤ 10^4, 1 ≤ length ≤ 10^4 (use 64-bit integers)',
    'Always join the two shortest ropes first.|A min-heap gives you the two shortest quickly; push the joined rope back.',
    lambda s: rope(nums(s)[1:]), [A([4, 3, 2, 6]), A([5]), A([1, 1, 1, 1]), A(rarr(15, 1, 50))])

# ---------- Bit manipulation ----------
add('Count set bits', 'easy', 'Bit Manipulation', 'GFG', 'Read n. Print how many 1 bits its binary form has.', '0 ≤ n ≤ 10^18',
    'Look at the lowest bit with n & 1, then shift right.|n & (n - 1) removes the lowest set bit, so count how many times you can do that.',
    lambda s: str(bin(int(s)).count('1')), ['5\n', '255\n', '0\n', '1000000000000000000\n'])
def single_case(k):
    v = R.sample(range(1, 90), k + 1); a = v[:-1] * 2 + [v[-1]]; R.shuffle(a); return A(a)
add('Single number', 'easy', 'Bit Manipulation', 'LeetCode', 'First line: n. Second line: n integers where every value appears twice except one that appears once. Print that single value.', 'n is odd, 1 ≤ n ≤ 10^5',
    'x XOR x is 0 and x XOR 0 is x.|XOR all the numbers together; pairs cancel out.',
    lambda s: str(__import__('functools').reduce(lambda x, y: x ^ y, nums(s)[1:])), [A([2, 2, 1]), A([4, 1, 2, 1, 2]), A([7]), single_case(6)])
def two_case(k):
    v = R.sample(range(1, 90), k + 2); a = v[:-2] * 2 + v[-2:]; R.shuffle(a); return A(a)
def twosingle(s):
    a = nums(s)[1:]; x = __import__('functools').reduce(lambda p, q: p ^ q, a); b = x & -x; p = q = 0
    for v in a:
        if v & b: p ^= v
        else: q ^= v
    return fmt(sorted([p, q]))
add('Two numbers that appear once', 'medium', 'Bit Manipulation', 'GFG', 'First line: n. Second line: n integers where exactly two values appear once and all others appear twice. Print the two single values in increasing order.', 'n is even, 2 ≤ n ≤ 10^5',
    'XOR of everything gives x XOR y, where x and y are the two answers.|Any set bit of x XOR y separates x from y. Split the numbers into two groups by that bit and XOR each group.',
    twosingle, [A([1, 2, 3, 2, 1, 4]), A([5, 9]), two_case(5), two_case(8)])

# ---------- Matrix ----------
def mat(r, c): return f"{r} {c}\n" + ''.join(fmt(rarr(c, 1, 99)) + '\n' for _ in range(r))
def spiral(s):
    t = nums(s); r, c = t[:2]; m = [t[2 + i * c:2 + (i + 1) * c] for i in range(r)]; out = []
    while m: out += m.pop(0); m = [list(x) for x in zip(*m)][::-1]
    return fmt(out)
add('Spiral order of a matrix', 'medium', 'Matrix', 'LeetCode', 'First line: r and c. Then r rows of c integers. Print all elements in spiral order, starting at the top-left and going clockwise, on one line.', '1 ≤ r, c ≤ 100',
    'Keep four boundaries: top, bottom, left, right.|Walk along the top row, right column, bottom row and left column, shrinking each boundary after use.',
    spiral, ['3 3\n1 2 3\n4 5 6\n7 8 9\n', '1 4\n1 2 3 4\n', mat(4, 3), mat(5, 5)])
def rot90(s):
    t = nums(s); n = t[0]; m = [t[1 + i * n:1 + (i + 1) * n] for i in range(n)]
    return '\n'.join(fmt(r) for r in zip(*m[::-1]))
def sq(n): return f"{n}\n" + ''.join(fmt(rarr(n, 1, 99)) + '\n' for _ in range(n))
add('Rotate a matrix by 90 degrees', 'medium', 'Matrix', 'LeetCode', 'First line: n. Then an n × n matrix. Rotate it 90 degrees clockwise and print it, one row per line.', '1 ≤ n ≤ 100',
    'The first column read from bottom to top becomes the first row.|Transposing the matrix and then reversing each row also rotates it clockwise.',
    rot90, ['3\n1 2 3\n4 5 6\n7 8 9\n', '1\n5\n', sq(2), sq(4)])

exec(open(os.path.join(os.path.dirname(__file__), 'batch2.py'), encoding='utf8').read())
assert len({p['title'] for p in P}) == len(P)
out = os.path.join(os.path.dirname(__file__), '..', 'server', 'problems.json')
json.dump(P, open(out, 'w'), ensure_ascii=False)
from collections import Counter
print(len(P), 'problems', dict(Counter(p['tag'] for p in P)))
