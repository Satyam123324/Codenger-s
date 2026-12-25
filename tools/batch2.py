# Batch 2: judged problems that match the "500+ DSA Practice Questions" list. BANK at the bottom links them to question numbers.
import sys, bisect
from collections import Counter, OrderedDict
from functools import cmp_to_key
sys.setrecursionlimit(10000)
def bs(lines): return '\n'.join(lines) + '\n'

# ---------- Arrays ----------
def mxp(a):
    best = a[0]
    for i in range(len(a)):
        p = 1
        for j in range(i, len(a)): p *= a[j]; best = max(best, p)
    return str(best)
add('Maximum product subarray', 'medium', 'Arrays', 'LeetCode', 'First line: n. Second line: n integers (may be negative or zero). Print the largest product of any contiguous subarray.', '1 ≤ n ≤ 10^4, -10 ≤ a[i] ≤ 10 (use 64-bit integers)',
    'A negative number can turn the smallest product into the largest.|Track both the maximum and the minimum product ending at each index.',
    lambda s: mxp(nums(s)[1:]), [A([2, 3, -2, 4]), A([-2, 0, -1]), A([-2, 3, -4]), A(rarr(12, -4, 4))])
def maj_case(n):
    v = R.randint(1, 9); a = [v] * (n // 2 + 1) + rarr(n - n // 2 - 1, 1, 9); R.shuffle(a); return A(a)
add('Majority element', 'easy', 'Arrays', 'LeetCode', 'First line: n. Second line: n integers. One value appears more than n/2 times. Print it.', '1 ≤ n ≤ 10^5, the majority element always exists',
    'A hash map of counts works, but there is an O(1) memory way.|Boyer-Moore voting: keep a candidate and a counter. Equal values add one, different values subtract one.',
    lambda s: str(Counter(nums(s)[1:]).most_common(1)[0][0]), [A([3, 2, 3]), A([2, 2, 1, 1, 1, 2, 2]), maj_case(9), maj_case(15)])
add('Sort colors', 'medium', 'Arrays', 'LeetCode', 'First line: n. Second line: n numbers, each 0, 1 or 2. Sort them in increasing order in one pass if you can, and print the result.', '1 ≤ n ≤ 10^5',
    'Counting how many of each gives a two-pass solution.|For one pass keep three regions with pointers low, mid, high (Dutch national flag).',
    lambda s: fmt(sorted(nums(s)[1:])), [A([2, 0, 2, 1, 1, 0]), A([0]), A([2, 2, 2]), A([R.choice([0, 1, 2]) for _ in range(15)])])
def fmpos(a):
    s = set(a); i = 1
    while i in s: i += 1
    return str(i)
add('First missing positive', 'hard', 'Arrays', 'LeetCode', 'First line: n. Second line: n integers (may be negative or repeated). Print the smallest positive integer that does not appear.', '1 ≤ n ≤ 10^5. Aim for O(n) time and O(1) extra space.',
    'The answer is always between 1 and n+1.|Place each value v (1 ≤ v ≤ n) at index v-1 by swapping, then scan for the first index that does not match.',
    lambda s: fmpos(nums(s)[1:]), [A([1, 2, 0]), A([3, 4, -1, 1]), A([7, 8, 9, 11, 12]), A(rarr(12, -3, 12))])
add('Trapping rain water', 'hard', 'Arrays', 'LeetCode', 'First line: n. Second line: n non-negative bar heights, each of width 1. Print how many units of water are trapped between the bars after rain.', '1 ≤ n ≤ 10^5, 0 ≤ h ≤ 10^4',
    'Water above a bar = min(tallest bar to its left, tallest bar to its right) minus its own height.|Precompute prefix and suffix maximums, or use two pointers moving inward.',
    lambda s: (lambda a: str(sum(min(max(a[:i + 1]), max(a[i:])) - a[i] for i in range(len(a)))))(nums(s)[1:]),
    [A([0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]), A([4, 2, 0, 3, 2, 5]), A([3]), A(rarr(15, 0, 9))])

# ---------- Strings ----------
def lpsub(w):
    w = w.strip(); best = 1
    for i in range(len(w)):
        for j in range(i, len(w)):
            t = w[i:j + 1]
            if t == t[::-1]: best = max(best, j - i + 1)
    return str(best)
add('Longest palindromic substring (length)', 'medium', 'Strings', 'LeetCode', 'Read a lowercase word. Print the length of its longest palindromic substring.', '1 ≤ length ≤ 1000',
    'Every palindrome has a centre. Expand outward from each letter and from each gap between two letters.|Track the longest expansion.',
    lpsub, ['babad\n', 'cbbd\n', 'a\n', ''.join(R.choice('ab') for _ in range(25)) + '\n'])
def dec(s):
    st = []; cur = ''; num = 0
    for ch in s.strip():
        if ch.isdigit(): num = num * 10 + int(ch)
        elif ch == '[': st.append((cur, num)); cur = ''; num = 0
        elif ch == ']': prev, k = st.pop(); cur = prev + cur * k
        else: cur += ch
    return cur
add('Decode string', 'medium', 'Strings', 'LeetCode', 'Read an encoded string where k[text] means the text is repeated k times (it can be nested, like 3[a2[c]]). Print the decoded string.', 'Encoded length ≤ 100, the decoded length ≤ 10^5, k is a positive integer',
    'Use a stack. On "[" save the current text and the repeat count.|On "]" pop them and append the current text repeated k times to the saved text.',
    dec, ['3[a]2[bc]\n', '3[a2[c]]\n', '2[abc]3[cd]ef\n', '10[ab]\n'])
def minwin(s):
    a, b = s.split(); need = Counter(b); best = 0
    for i in range(len(a)):
        for j in range(i, len(a)):
            if not (need - Counter(a[i:j + 1])):
                if best == 0 or j - i + 1 < best: best = j - i + 1
                break
    return str(best)
add('Minimum window substring (length)', 'hard', 'Strings', 'LeetCode', 'Read two lowercase words s and t. Print the length of the shortest substring of s that contains every letter of t (with the same counts), or 0 if there is none.', '1 ≤ length ≤ 10^5',
    'Use a sliding window with a count of how many letters of t are still missing.|Grow the right end until the window is valid, then shrink the left end while it stays valid.',
    minwin, ['adobecodebanc abc\n', 'a a\n', 'a aa\n', ''.join(R.choice('abcde') for _ in range(30)) + ' abcc\n'])
add('Run-length encoding', 'easy', 'Strings', 'GFG', 'Read a lowercase word. Replace each run of equal letters by the letter followed by the run length. Example: aaabcc becomes a3b1c2.', '1 ≤ length ≤ 10^5',
    'Walk through the word and count how long the current letter repeats.|Write the letter and the count when the run ends.',
    lambda s: ''.join(k + str(len(list(g))) for k, g in itertools.groupby(s.strip())), ['aaabcc\n', 'a\n', 'abc\n', 'zzzzzzzzzzzzyy\n'])

# ---------- Hashing ----------
def topk(s):
    t = nums(s); k = t[1]; c = Counter(t[2:])
    return fmt([v for v, _ in sorted(c.items(), key=lambda x: (-x[1], x[0]))[:k]])
add('Top K frequent elements', 'medium', 'Hashing', 'LeetCode', 'First line: n and k. Second line: n integers. Print the k most frequent values, most frequent first. If two values are equally frequent, the smaller value comes first.', '1 ≤ k ≤ number of distinct values, 1 ≤ n ≤ 10^5',
    'Count each value in a hash map.|Sort the distinct values by (-count, value) and take the first k. A heap or bucket sort makes it faster.',
    topk, [KA(2, [1, 1, 1, 2, 2, 3]), KA(1, [1]), KA(3, [4, 4, 5, 5, 6, 7, 7, 7]), KA(3, rarr(16, 1, 6))])
def zsum(a):
    best = 0
    for i in range(len(a)):
        t = 0
        for j in range(i, len(a)):
            t += a[j]
            if t == 0: best = max(best, j - i + 1)
    return str(best)
add('Longest subarray with sum zero', 'medium', 'Hashing', 'GFG', 'First line: n. Second line: n integers (may be negative). Print the length of the longest contiguous subarray whose sum is 0, or 0 if none.', '1 ≤ n ≤ 10^5',
    'If two prefix sums are equal, the elements between them add up to zero.|Store the first index at which each prefix sum appeared.',
    lambda s: zsum(nums(s)[1:]), [A([15, -2, 2, -8, 1, 7, 10, 23]), A([1, 2, 3]), A([0]), A(rarr(14, -5, 5))])
def eq01(a):
    best = 0
    for i in range(len(a)):
        d = 0
        for j in range(i, len(a)):
            d += 1 if a[j] else -1
            if d == 0: best = max(best, j - i + 1)
    return str(best)
add('Largest subarray with equal 0s and 1s', 'medium', 'Hashing', 'GFG', 'First line: n. Second line: n values, each 0 or 1. Print the length of the longest contiguous subarray with the same number of 0s and 1s, or 0 if there is none.', '1 ≤ n ≤ 10^5',
    'Replace every 0 by -1. Now you need the longest subarray with sum 0.|Use the first-seen index of each prefix sum.',
    lambda s: eq01(nums(s)[1:]), [A([0, 1]), A([0, 0, 1, 0, 0, 0, 1, 1]), A([1, 1, 1]), A([R.randint(0, 1) for _ in range(16)])])

# ---------- Two pointers and sliding window ----------
add('Sliding window maximum', 'hard', 'Sliding Window', 'LeetCode', 'First line: n and k. Second line: n integers. For every window of k consecutive elements print its maximum. Print all n-k+1 values on one line.', '1 ≤ k ≤ n ≤ 10^5',
    'A deque can hold indices of useful candidates in decreasing order of value.|Remove indices that left the window from the front and smaller values from the back.',
    lambda s: (lambda t: fmt([max(t[2 + i:2 + i + t[1]]) for i in range(t[0] - t[1] + 1)]))(nums(s)), [KA(3, [1, 3, -1, -3, 5, 3, 6, 7]), KA(1, [9, 8]), KA(2, [4, 2, 12, 11, -5]), KA(4, rarr(14, -9, 9))])
def prodk(s):
    t = nums(s); k = t[1]; a = t[2:]; c = 0
    for i in range(len(a)):
        p = 1
        for j in range(i, len(a)):
            p *= a[j]
            if p < k: c += 1
            else: break
    return str(c)
add('Subarray product less than K', 'medium', 'Sliding Window', 'LeetCode', 'First line: n and k. Second line: n positive integers. Print the number of contiguous subarrays whose product is strictly less than k.', '1 ≤ n ≤ 10^5, 1 ≤ a[i] ≤ 1000, 0 ≤ k ≤ 10^6',
    'All numbers are positive, so a longer window only increases the product.|Keep a window whose product is below k. Each new right end adds (right - left + 1) subarrays.',
    prodk, [KA(100, [10, 5, 2, 6]), KA(0, [1, 2, 3]), KA(10, [1, 1, 1]), KA(60, rarr(12, 1, 9))])
def minsz(s):
    t = nums(s); n, k = t[:2]; a = t[2:]; best = 0
    for i in range(n):
        tot = 0
        for j in range(i, n):
            tot += a[j]
            if tot >= k:
                if best == 0 or j - i + 1 < best: best = j - i + 1
                break
    return str(best)
add('Minimum size subarray sum', 'medium', 'Sliding Window', 'LeetCode', 'First line: n and s. Second line: n positive integers. Print the length of the shortest contiguous subarray whose sum is at least s, or 0 if none exists.', '1 ≤ n ≤ 10^5, 1 ≤ a[i] ≤ 10^4',
    'Grow the window to the right until its sum reaches s.|Then shrink from the left as long as the sum stays at least s, tracking the shortest length.',
    minsz, [KA(7, [2, 3, 1, 2, 4, 3]), KA(4, [1, 4, 4]), KA(100, [1, 2, 3]), KA(30, rarr(14, 1, 12))])
def ones3(s):
    t = nums(s); k = t[1]; a = t[2:]; best = 0
    for i in range(len(a)):
        z = 0
        for j in range(i, len(a)):
            z += a[j] == 0
            if z > k: break
            best = max(best, j - i + 1)
    return str(best)
add('Max consecutive ones III', 'medium', 'Sliding Window', 'LeetCode', 'First line: n and k. Second line: n values, each 0 or 1. You may flip at most k zeroes to ones. Print the longest run of ones you can get.', '1 ≤ n ≤ 10^5, 0 ≤ k ≤ n',
    'Think of it as the longest window containing at most k zeroes.|Slide the window; when it has more than k zeroes, move the left end forward.',
    ones3, [KA(2, [1, 1, 1, 0, 0, 0, 1, 1, 1, 1, 0]), KA(0, [1, 0, 1]), KA(3, [0, 0, 0]), KA(2, [R.randint(0, 1) for _ in range(18)])])

# ---------- Prefix sums ----------
add('Subarray sums divisible by K', 'medium', 'Hashing', 'LeetCode', 'First line: n and k. Second line: n integers (may be negative). Print the number of contiguous subarrays whose sum is divisible by k.', '1 ≤ n ≤ 10^5, 1 ≤ k ≤ 10^4',
    'Two prefix sums with the same remainder mod k give a subarray whose sum is divisible by k.|Count how many times each remainder has appeared; remember that negative numbers need a positive remainder.',
    lambda s: (lambda t: str(sum(1 for i in range(len(t) - 2) for j in range(i, len(t) - 2) if sum(t[2 + i:3 + j]) % t[1] == 0)))(nums(s)), [KA(5, [4, 5, 0, -2, -3, 1]), KA(5, [5]), KA(3, [1, 2, 3, 4]), KA(4, rarr(14, -9, 9))])

# ---------- Binary search ----------
add('First and last position of an element', 'medium', 'Binary Search', 'LeetCode', 'First line: n and x. Second line: n integers in non-decreasing order. Print the first and last index where x appears, separated by a space, or "-1 -1" if it is absent.', '1 ≤ n ≤ 10^5',
    'Run one binary search for the leftmost position and another for the rightmost.|Or use lower bound of x and lower bound of x+1.',
    lambda s: (lambda t: (lambda a, x: '-1 -1' if x not in a else f"{bisect.bisect_left(a, x)} {bisect.bisect_right(a, x) - 1}")(t[2:], t[1]))(nums(s)),
    [KA(8, [5, 7, 7, 8, 8, 10]), KA(6, [5, 7, 7, 8, 8, 10]), KA(1, [1]), KA(4, sorted(rarr(14, 1, 7)))])
def koko(s):
    t = nums(s); h = t[1]; p = t[2:]
    for k in range(1, max(p) + 1):
        if sum(-(-x // k) for x in p) <= h: return str(k)
add('Koko eating bananas', 'medium', 'Binary Search', 'LeetCode', 'First line: n and h. Second line: n piles of bananas. Each hour you choose one pile and eat up to k bananas from it (if the pile is smaller you finish it and waste the rest of the hour). Print the smallest k that lets you finish all piles within h hours.', '1 ≤ n ≤ h ≤ 10^9, 1 ≤ pile ≤ 10^9',
    'If speed k works, any larger speed also works.|Binary search k between 1 and the largest pile, and count hours as the sum of ceil(pile / k).',
    koko, [KA(8, [3, 6, 7, 11]), KA(5, [30, 11, 23, 4, 20]), KA(6, [30, 11, 23, 4, 20]), KA(12, rarr(8, 1, 40))])
def splitarr(s):
    t = nums(s); m = t[1]; a = t[2:]
    def ok(cap):
        parts = 1; cur = 0
        for x in a:
            if cur + x > cap: parts += 1; cur = x
            else: cur += x
        return parts <= m
    lo, hi = max(a), sum(a)
    while lo < hi:
        mid = (lo + hi) // 2
        if ok(mid): hi = mid
        else: lo = mid + 1
    return str(lo)
add('Split array largest sum', 'hard', 'Binary Search', 'LeetCode', 'First line: n and m. Second line: n non-negative integers. Split the array into m non-empty contiguous parts so that the largest part sum is as small as possible. Print that smallest possible largest sum. (The same idea solves "Allocate books" and "Painter\'s partition".)', '1 ≤ m ≤ n ≤ 1000, 0 ≤ a[i] ≤ 10^6',
    'Guess the answer cap and check greedily how many parts are needed if no part may exceed cap.|The answer lies between the largest element and the total sum, so binary search on it.',
    splitarr, [KA(2, [7, 2, 5, 10, 8]), KA(2, [1, 2, 3, 4, 5]), KA(3, [1, 4, 4]), KA(4, rarr(12, 1, 30))])
def rmin(n):
    a = sorted(R.sample(range(1, 200), n)); k = R.randint(0, n - 1); return A(a[k:] + a[:k])
add('Minimum in a rotated sorted array', 'medium', 'Binary Search', 'LeetCode', 'First line: n. Second line: n distinct integers that were sorted in increasing order and then rotated. Print the smallest value.', '1 ≤ n ≤ 10^5',
    'Compare the middle element with the last element to see which half contains the minimum.|If a[mid] > a[high], the minimum is to the right of mid; otherwise it is at mid or to the left.',
    lambda s: str(min(nums(s)[1:])), [A([3, 4, 5, 1, 2]), A([4, 5, 6, 7, 0, 1, 2]), A([11]), rmin(12)])

# ---------- Sorting and intervals ----------
def mint(s):
    t = nums(s); n = t[0]; iv = sorted((t[1 + 2 * i], t[2 + 2 * i]) for i in range(n)); out = []
    for l, r in iv:
        if out and l <= out[-1][1]: out[-1][1] = max(out[-1][1], r)
        else: out.append([l, r])
    return '\n'.join(fmt(x) for x in out)
add('Merge intervals', 'medium', 'Sorting', 'LeetCode', 'First line: n. Then n lines "l r" (not necessarily sorted). Merge all overlapping intervals (intervals that touch, like [1,4] and [4,5], also merge). Print the merged intervals sorted by start, one per line.', '1 ≤ n ≤ 10^5',
    'Sort the intervals by their start.|Keep the last merged interval; if the next one starts at or before its end, extend the end, otherwise start a new one.',
    mint, ['4\n1 3\n2 6\n8 10\n15 18\n', '2\n1 4\n4 5\n', icase(8), icase(12)])
def lnum(a):
    s = sorted(map(str, a), key=cmp_to_key(lambda x, y: -1 if x + y > y + x else (1 if x + y < y + x else 0))); r = ''.join(s)
    return '0' if r.lstrip('0') == '' else r
add('Largest number from array elements', 'medium', 'Sorting', 'LeetCode', 'First line: n. Second line: n non-negative integers. Arrange them so the number formed by joining them is as large as possible. Print that number.', '1 ≤ n ≤ 10^5, 0 ≤ a[i] ≤ 10^9',
    'Sorting numerically is not enough: 9 should come before 34, and 3 should come before 30.|Put x before y when the text x+y is larger than y+x.',
    lambda s: lnum(nums(s)[1:]), [A([10, 2]), A([3, 30, 34, 5, 9]), A([0, 0]), A(rarr(8, 0, 99))])

# ---------- Linked list (list given as an array of values) ----------
def rmn(s):
    t = nums(s); n, k = t[:2]; a = t[2:]; a.pop(n - k); return fmt(a)
add('Remove Nth node from the end', 'medium', 'Linked List', 'LeetCode', 'First line: n and k. Second line: the n values of a linked list. Remove the k-th node from the end (k = 1 is the last node) and print the remaining list.', '2 ≤ n ≤ 10^5, 1 ≤ k ≤ n',
    'Use two pointers. Move the fast pointer k steps ahead first.|Then move both together; when fast reaches the end, slow is just before the node to remove.',
    rmn, ['5 2\n1 2 3 4 5\n', '2 1\n1 2\n', '2 2\n1 2\n', KA(3, rarr(9, 1, 50))])

# ---------- Stack ----------
def rpn(s):
    st = []
    for t in s.split():
        if len(t) == 1 and t in '+-*/':
            b = st.pop(); a = st.pop()
            if t == '+': st.append(a + b)
            elif t == '-': st.append(a - b)
            elif t == '*': st.append(a * b)
            else:
                q = abs(a) // abs(b); st.append(q if (a < 0) == (b < 0) else -q)
        else: st.append(int(t))
    return str(st[0])
add('Evaluate reverse Polish notation', 'medium', 'Stack & Queue', 'LeetCode', 'Read one line of space-separated tokens forming a postfix expression. Tokens are integers or the operators + - * /. Division truncates toward zero. Print the value.', 'The expression is valid, fits in 32-bit integers, and never divides by zero',
    'Push numbers on a stack. On an operator, pop two numbers, apply it and push the result.|The second number popped is the left operand.',
    rpn, ['2 1 + 3 *\n', '4 13 5 / +\n', '10 6 9 3 + -11 * / * 17 + 5 +\n', '7 -2 /\n'])
def rmk(s):
    num, k = s.split(); k = int(k); st = []
    for ch in num:
        while k and st and st[-1] > ch: st.pop(); k -= 1
        st.append(ch)
    if k: st = st[:-k]
    return ''.join(st).lstrip('0') or '0'
add('Remove K digits', 'medium', 'Stack & Queue', 'LeetCode', 'Read a non-negative number as a string, then k. Remove exactly k digits so the remaining number is as small as possible. Print it without leading zeros (print 0 if nothing remains).', 'Number length ≤ 10^5, 0 ≤ k ≤ length',
    'Whenever a digit is larger than the digit after it, removing it makes the number smaller.|Use a stack: pop bigger digits while you still have removals left.',
    rmk, ['1432219 3\n', '10200 1\n', '10 2\n', '112 1\n', '9876543210 4\n'])
def span(a):
    return fmt([next((i - j for j in range(i - 1, -1, -1) if a[j] > a[i]), i + 1) for i in range(len(a))])
add('Stock span', 'medium', 'Stack & Queue', 'GFG', 'First line: n. Second line: n daily prices. For each day print its span: the number of consecutive days ending today (including today) whose price is less than or equal to today\'s price.', '1 ≤ n ≤ 10^5',
    'The span stretches back until a strictly higher price.|A stack of (price, span) pairs lets you merge smaller spans as you go.',
    lambda s: span(nums(s)[1:]), [A([100, 80, 60, 70, 60, 75, 85]), A([10, 20, 30]), A([5]), A(rarr(14, 1, 30))])
def lvp(s):
    s = s.strip(); best = 0
    for i in range(len(s)):
        bal = 0
        for j in range(i, len(s)):
            bal += 1 if s[j] == '(' else -1
            if bal < 0: break
            if bal == 0: best = max(best, j - i + 1)
    return str(best)
add('Longest valid parentheses', 'hard', 'Stack & Queue', 'LeetCode', 'Read a string made only of ( and ). Print the length of the longest substring that is a valid, well-formed set of parentheses.', '0 ≤ length ≤ 10^5',
    'Keep a stack of indices, starting with -1 as a base.|On ")" pop; if the stack is empty push the current index, otherwise the valid length is i minus the new top.',
    lvp, ['(()\n', ')()())\n', '()(())\n', ''.join(R.choice('()') for _ in range(24)) + '\n'])

# ---------- Queue ----------
def ogrid(r, c): return f"{r} {c}\n" + ''.join(fmt([R.choice([0, 1, 1, 1, 2]) for _ in range(c)]) + '\n' for _ in range(r))
def rotor(s):
    t = nums(s); r, c = t[:2]; g = [t[2 + i * c:2 + (i + 1) * c] for i in range(r)]
    q = [(i, j) for i in range(r) for j in range(c) if g[i][j] == 2]; fresh = sum(row.count(1) for row in g); mins = 0
    while q and fresh:
        nq = []
        for x, y in q:
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                a, b = x + dx, y + dy
                if 0 <= a < r and 0 <= b < c and g[a][b] == 1: g[a][b] = 2; fresh -= 1; nq.append((a, b))
        q = nq; mins += 1
    return str(mins if fresh == 0 else -1)
add('Rotting oranges', 'medium', 'Stack & Queue', 'LeetCode', 'First line: r and c. Then r rows of c numbers: 0 empty, 1 fresh orange, 2 rotten orange. Each minute a fresh orange next to a rotten one (up, down, left, right) becomes rotten. Print the minutes until no fresh orange is left, or -1 if that never happens.', '1 ≤ r, c ≤ 100',
    'Start a breadth-first search from all rotten oranges at the same time.|Each level of the BFS is one minute. Count the fresh oranges to know if any are left over.',
    rotor, ['3 3\n2 1 1\n1 1 0\n0 1 1\n', '3 3\n2 1 1\n0 1 1\n1 0 1\n', '1 2\n0 0\n', ogrid(4, 5)])
add('Generate binary numbers from 1 to N', 'easy', 'Stack & Queue', 'GFG', 'Read n. Print the binary representation of every number from 1 to n, separated by spaces on one line. Try to generate them with a queue instead of converting each number.', '1 ≤ n ≤ 10^5',
    'Start the queue with "1". Remove a string s, print it, then add s+"0" and s+"1".|The queue produces the numbers in increasing order.',
    lambda s: fmt([bin(i)[2:] for i in range(1, int(s) + 1)]), ['1\n', '5\n', '10\n', '20\n'])

# ---------- Backtracking ----------
def subs(s):
    a = sorted(nums(s)[1:]); out = []
    for k in range(len(a) + 1):
        for c in itertools.combinations(a, k): out.append(fmt(c) if c else '-')
    return '\n'.join(out)
add('Subsets', 'medium', 'Backtracking', 'LeetCode', 'First line: n. Second line: n distinct integers. Print every subset, one per line, elements in increasing order. List shorter subsets first, and subsets of the same size in lexicographic order. Print the empty subset as -.', '1 ≤ n ≤ 8',
    'For each element decide: include it or not. That gives 2^n subsets.|Generate subsets of each size k in order by choosing indices in increasing order.',
    subs, [A([1, 2, 3]), A([5]), A([4, 1]), A(R.sample(range(1, 20), 4))])
def csum(s):
    t = nums(s); tg = t[1]; c = t[2:]; dp = [1] + [0] * tg
    for x in c:
        for v in range(x, tg + 1): dp[v] += dp[v - x]
    return str(dp[tg])
add('Combination sum', 'medium', 'Backtracking', 'LeetCode', 'First line: n and target. Second line: n distinct positive integers. Each number may be used any number of times. Print how many different combinations (order does not matter) add up to target.', '1 ≤ n ≤ 20, 1 ≤ target ≤ 40',
    'Choose candidates in a fixed order so that 2+3 and 3+2 are not counted twice.|Backtrack: either use the current candidate again, or move on to the next one.',
    csum, ['4 7\n2 3 6 7\n', '3 8\n2 3 5\n', '1 1\n2\n', '5 30\n2 3 5 7 11\n'])
KEY = {'2': 'abc', '3': 'def', '4': 'ghi', '5': 'jkl', '6': 'mno', '7': 'pqrs', '8': 'tuv', '9': 'wxyz'}
add('Letter combinations of a phone number', 'medium', 'Backtracking', 'LeetCode', 'Read a string of digits 2-9. On a phone keypad 2=abc, 3=def, 4=ghi, 5=jkl, 6=mno, 7=pqrs, 8=tuv, 9=wxyz. Print every letter combination the digits can make, in alphabetical order, one per line.', '1 ≤ length ≤ 5',
    'Build the answer one digit at a time, trying each letter of that digit.|If you try letters in order, the output is already alphabetical.',
    lambda s: '\n'.join(''.join(p) for p in itertools.product(*[KEY[d] for d in s.strip()])), ['23\n', '2\n', '79\n', '234\n'])
def wsearch(s):
    L = s.split('\n'); r, c = map(int, L[0].split()); g = [L[1 + i] for i in range(r)]; w = L[1 + r].strip()
    def go(i, j, k, seen):
        if g[i][j] != w[k]: return False
        if k == len(w) - 1: return True
        seen.add((i, j))
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            a, b = i + dx, j + dy
            if 0 <= a < r and 0 <= b < c and (a, b) not in seen and go(a, b, k + 1, seen): seen.discard((i, j)); return True
        seen.discard((i, j)); return False
    return 'YES' if any(go(i, j, 0, set()) for i in range(r) for j in range(c)) else 'NO'
def wcase(r, c, n):
    return f"{r} {c}\n" + '\n'.join(''.join(R.choice('abc') for _ in range(c)) for _ in range(r)) + '\n' + ''.join(R.choice('abc') for _ in range(n)) + '\n'
add('Word search', 'medium', 'Backtracking', 'LeetCode', 'First line: r and c. Then r rows of c lowercase letters. Then a word. Print YES if the word can be traced through neighbouring cells (up, down, left, right) without using the same cell twice, otherwise NO.', '1 ≤ r, c ≤ 6, word length ≤ 15',
    'Try every cell as the starting point and run a DFS that matches one letter at a time.|Mark a cell as used while exploring and unmark it when you backtrack.',
    wsearch, ['3 4\nabce\nsfcs\nadee\nabcced\n', '3 4\nabce\nsfcs\nadee\nsee\n', '3 4\nabce\nsfcs\nadee\nabcb\n', wcase(3, 3, 5), wcase(4, 4, 6)])

# ---------- Bit manipulation ----------
add('Power of two', 'easy', 'Bit Manipulation', 'LeetCode', 'Read n. Print YES if n is a power of two (1, 2, 4, 8, ...), otherwise NO.', '1 ≤ n ≤ 4×10^18',
    'A power of two has exactly one bit set.|n & (n - 1) clears the lowest set bit, so the result is 0 only for powers of two.',
    lambda s: 'YES' if int(s) & (int(s) - 1) == 0 else 'NO', ['1\n', '16\n', '218\n', '4611686018427387904\n', '3\n'])
add('Counting bits', 'easy', 'Bit Manipulation', 'LeetCode', 'Read n. For every number from 0 to n print how many 1 bits it has. Print all values on one line separated by spaces.', '0 ≤ n ≤ 10^5',
    'bits[i] = bits[i >> 1] + (i & 1), so each answer comes from a smaller one.|That gives an O(n) solution without counting bit by bit.',
    lambda s: fmt([bin(i).count('1') for i in range(int(s) + 1)]), ['2\n', '5\n', '16\n', '30\n'])
add('Maximum XOR of two numbers', 'medium', 'Bit Manipulation', 'LeetCode', 'First line: n. Second line: n non-negative integers. Print the largest value of a[i] XOR a[j] over all pairs i < j.', '2 ≤ n ≤ 10^5, 0 ≤ a[i] ≤ 10^9',
    'Checking all pairs works for small n.|For large n, build the answer bit by bit from the top. A binary trie makes each step fast.',
    lambda s: (lambda a: str(max(a[i] ^ a[j] for i in range(len(a)) for j in range(i + 1, len(a)))))(nums(s)[1:]), [A([3, 10, 5, 25, 2, 8]), A([0, 0]), A([14, 70, 53, 83, 49, 91, 36, 80, 92, 51, 66, 70]), A(rarr(14, 0, 1000))])

# ---------- Math ----------
def cprimes(n):
    if n < 3: return '0'
    s = bytearray([1]) * n; s[0] = s[1] = 0
    for i in range(2, int(n ** .5) + 1):
        if s[i]: s[i * i::i] = bytearray(len(range(i * i, n, i)))
    return str(sum(s))
add('Count primes', 'medium', 'Math', 'LeetCode', 'Read n. Print how many prime numbers are strictly less than n.', '0 ≤ n ≤ 10^7',
    'Testing every number one by one is slow. Use the Sieve of Eratosthenes.|Cross out multiples of each prime starting from its square.',
    lambda s: cprimes(int(s)), ['10\n', '2\n', '1000\n', '1000000\n'])
def pfac(n):
    out = []; d = 2
    while d * d <= n:
        while n % d == 0: out.append(d); n //= d
        d += 1
    if n > 1: out.append(n)
    return fmt(out)
add('Prime factorization', 'medium', 'Math', 'GFG', 'Read n. Print its prime factors in increasing order, repeated as many times as they divide n, separated by spaces.', '2 ≤ n ≤ 10^12',
    'Divide out each factor d fully before moving on to d+1.|You only need to try d up to the square root of what is left. If something > 1 remains, it is prime.',
    lambda s: pfac(int(s)), ['360\n', '97\n', '1000000007\n', '999999999989\n', '2\n'])
def ncr(s):
    n, r, p = nums(s); f = [1] * (n + 1)
    for i in range(1, n + 1): f[i] = f[i - 1] * i % p
    return str(f[n] * pow(f[r], p - 2, p) * pow(f[n - r], p - 2, p) % p)
add('nCr mod p', 'medium', 'Math', 'GFG', 'Read n, r and a prime p. Print C(n, r) modulo p.', '0 ≤ r ≤ n ≤ 10^6 < p, p = 1000000007 in every test',
    'C(n, r) = n! / (r! (n-r)!). Compute the factorials modulo p.|Division becomes multiplication by the modular inverse, found with fast exponentiation (Fermat: x^(p-2)).',
    ncr, ['5 2 1000000007\n', '10 0 1000000007\n', '1000 500 1000000007\n', '1000000 3 1000000007\n'])

# ---------- Trees (BST built by inserting values in order) ----------
def diam(v):
    root, L, Rt = bst(v); best = 0
    def h(x):
        nonlocal best
        l = h(L[x]) if x in L else 0
        r = h(Rt[x]) if x in Rt else 0
        best = max(best, l + r); return 1 + max(l, r)
    h(root); return str(best)
add('Diameter of a binary tree', 'medium', 'Trees', 'LeetCode', 'First line: n. Second line: n distinct integers inserted in order into an empty binary search tree. Print the diameter: the largest number of edges on a path between any two nodes (the path need not pass through the root).', '1 ≤ n ≤ 10^5',
    'The longest path through a node uses the heights of its left and right subtrees.|Compute heights bottom-up and keep the best left + right seen.',
    lambda s: diam(nums(s)[1:]), [A([50, 30, 70, 20, 40]), A([1, 2, 3, 4]), A([7]), bcase(15)])
add('Right side view of a tree', 'medium', 'Trees', 'LeetCode', 'First line: n. Second line: n distinct integers inserted in order into an empty binary search tree. Imagine standing on the right side. Print the values you can see from top to bottom, on one line.', '1 ≤ n ≤ 10^5',
    'You see the last node of every level.|Do a level-order traversal and keep the final value of each level.',
    lambda s: fmt([l[-1] for l in levels(nums(s)[1:])]), [A([50, 30, 70, 20, 40, 60, 80]), A([5, 3, 8, 1, 4]), A([4]), bcase(12)])

# ---------- Heap ----------
def med(a):
    out = []; cur = []
    for x in a:
        bisect.insort(cur, x); n = len(cur)
        m = cur[n // 2] if n % 2 else (cur[n // 2 - 1] + cur[n // 2]) / 2
        out.append(f"{m:.1f}")
    return ' '.join(out)
add('Median of a data stream', 'hard', 'Heap', 'LeetCode', 'First line: n. Second line: n integers arriving one by one. After each number print the median of all numbers so far, with exactly one digit after the decimal point (for example 3.0 or 2.5). Print them on one line.', '1 ≤ n ≤ 10^5',
    'Keep the smaller half in a max-heap and the larger half in a min-heap.|Keep their sizes equal (or the first one bigger by 1). The median is the top of the first heap, or the average of both tops.',
    lambda s: med(nums(s)[1:]), [A([5, 15, 1, 3]), A([2]), A([1, 2, 3, 4, 5, 6]), A(rarr(10, 1, 50))])
def sched(s):
    n, t = s.split(); n = int(n); c = Counter(t); mx = max(c.values()); cm = list(c.values()).count(mx)
    return str(max(len(t), (mx - 1) * (n + 1) + cm))
add('Task scheduler', 'medium', 'Heap', 'LeetCode', 'First line: n, the cooldown. Second line: a string of capital letters, one task per letter. Each task takes one time unit, and two equal tasks must have at least n units between them. The CPU may idle. Print the least number of time units needed to finish all tasks.', '0 ≤ n ≤ 100, 1 ≤ tasks ≤ 10^4',
    'The most frequent task decides the skeleton: (max count - 1) blocks of size n+1.|Tasks tied for the highest count add to the last block. The answer is at least the number of tasks.',
    sched, ['2\nAAABBB\n', '0\nAAABBB\n', '2\nAAAAAABCDEFG\n', '1\nAABBCC\n'])
def rooms(s):
    t = nums(s); n = t[0]; iv = sorted((t[1 + 2 * i], t[2 + 2 * i]) for i in range(n)); h = []; best = 0
    for a, b in iv:
        while h and h[0] <= a: heapq.heappop(h)
        heapq.heappush(h, b); best = max(best, len(h))
    return str(best)
add('Meeting rooms II', 'medium', 'Heap', 'LeetCode', 'First line: n. Then n lines "start end". A meeting occupies its room from start up to, but not including, end, so a meeting may start exactly when another ends. Print the minimum number of rooms needed.', '1 ≤ n ≤ 10^5',
    'Sort meetings by start time.|Keep a min-heap of end times of rooms in use. Free any room whose end time is at most the new start.',
    rooms, ['3\n0 30\n5 10\n15 20\n', '2\n7 10\n2 4\n', icase(10), icase(14)])

# ---------- Graphs ----------
def bip(s):
    t = nums(s); n, m = t[:2]; adj = [[] for _ in range(n + 1)]
    for i in range(m): u, v = t[2 + 2 * i], t[3 + 2 * i]; adj[u].append(v); adj[v].append(u)
    col = {}
    for st in range(1, n + 1):
        if st in col: continue
        col[st] = 0; q = [st]
        for x in q:
            for y in adj[x]:
                if y not in col: col[y] = 1 - col[x]; q.append(y)
                elif col[y] == col[x]: return 'NO'
    return 'YES'
add('Is the graph bipartite', 'medium', 'Graphs', 'LeetCode', 'First line: n and m. Then m lines "u v" (undirected edges, nodes 1..n). Print YES if the nodes can be split into two groups so that every edge joins different groups, otherwise NO.', '1 ≤ n ≤ 10^5, 0 ≤ m ≤ 2×10^5',
    'Try to colour the graph with two colours using BFS or DFS.|If you find an edge between two nodes of the same colour, the answer is NO.',
    bip, [G(4, [(1, 2), (2, 3), (3, 4), (4, 1)]), G(3, [(1, 2), (2, 3), (3, 1)]), G(6, edges(6, 5)), G(8, edges(8, 9))])
def dag(n, m):
    out = []
    for _ in range(m):
        u, v = sorted(R.sample(range(1, n + 1), 2)); out.append((u, v))
    return out
def topo(s):
    t = nums(s); n, m = t[:2]; adj = [[] for _ in range(n + 1)]; ind = [0] * (n + 1)
    for i in range(m): u, v = t[2 + 2 * i], t[3 + 2 * i]; adj[u].append(v); ind[v] += 1
    h = [i for i in range(1, n + 1) if ind[i] == 0]; heapq.heapify(h); out = []
    while h:
        x = heapq.heappop(h); out.append(x)
        for y in adj[x]:
            ind[y] -= 1
            if ind[y] == 0: heapq.heappush(h, y)
    return fmt(out) if len(out) == n else '-1'
add('Topological sort (smallest order)', 'medium', 'Graphs', 'GFG', 'First line: n and m. Then m lines "u v" meaning u must come before v (directed edge). Print an ordering of the nodes 1..n that respects every edge. If several orderings exist, print the one that is smallest when compared number by number. Print -1 if no ordering exists.', '1 ≤ n ≤ 10^5, 0 ≤ m ≤ 2×10^5',
    'Kahn\'s algorithm repeatedly removes nodes with no incoming edges.|Use a min-heap instead of a plain queue to always take the smallest available node.',
    topo, [G(4, [(1, 2), (1, 3), (3, 2), (2, 4)]), G(3, [(1, 2), (2, 3), (3, 1)]), G(5, [(5, 2), (5, 1), (4, 1), (4, 3)]), G(9, dag(9, 12))])
def ndt(s):
    t = nums(s); n, m, k = t[:3]; adj = [[] for _ in range(n + 1)]
    for i in range(m): u, v, w = t[3 + 3 * i:6 + 3 * i]; adj[u].append((v, w))
    d = {k: 0}; h = [(0, k)]; done = set()
    while h:
        x, u = heapq.heappop(h)
        if u in done: continue
        done.add(u)
        for v, w in adj[u]:
            if v not in d or x + w < d[v]: d[v] = x + w; heapq.heappush(h, (x + w, v))
    return str(max(d.values())) if len(d) == n else '-1'
add('Network delay time', 'medium', 'Graphs', 'LeetCode', 'First line: n, m and k. Then m lines "u v w": a signal sent from u reaches v after w time units (directed). A signal starts at node k. Print the time until all n nodes have received it, or -1 if some node never does.', '1 ≤ n ≤ 10^4, 0 ≤ m ≤ 10^5, 1 ≤ w ≤ 100',
    'This is single-source shortest paths on a directed graph.|Run Dijkstra from k. The answer is the largest distance, if every node was reached.',
    ndt, ['4 3 2\n2 1 1\n2 3 1\n3 4 1\n', '2 1 1\n1 2 1\n', '2 1 2\n1 2 1\n', G(7, [(u, v, R.randint(1, 9)) for u, v in edges(7, 12)], ' 1')])

# ---------- Dynamic programming ----------
def dw(s):
    s = s.strip(); n = len(s); dp = [0] * (n + 1); dp[0] = 1
    for i in range(1, n + 1):
        if s[i - 1] != '0': dp[i] += dp[i - 1]
        if i > 1 and 10 <= int(s[i - 2:i]) <= 26: dp[i] += dp[i - 2]
    return str(dp[n])
add('Decode ways', 'medium', 'Dynamic Programming', 'LeetCode', 'A message of capital letters was encoded as numbers: A = 1, B = 2, ..., Z = 26. Read a digit string. Print how many different messages it could decode to (0 if none).', '1 ≤ length ≤ 30',
    'dp[i] is the number of ways to decode the first i digits.|A single digit 1-9 adds dp[i-1]; a two-digit number 10-26 adds dp[i-2]. A lone 0 cannot be decoded.',
    dw, ['12\n', '226\n', '06\n', '11106\n', ''.join(R.choice('1262') for _ in range(20)) + '\n'])
add('Coin change II', 'medium', 'Dynamic Programming', 'LeetCode', 'First line: n and amount. Second line: n distinct coin values, each usable any number of times. Print the number of different combinations of coins that make the amount (order does not matter).', '1 ≤ n ≤ 300, 0 ≤ amount ≤ 5000, the answer fits in 64 bits',
    'Loop over coins in the outer loop and amounts in the inner loop so each combination is counted once.|dp[v] += dp[v - coin], with dp[0] = 1.',
    csum, ['3 5\n1 2 5\n', '1 3\n2\n', '1 10\n10\n', '4 100\n1 5 10 25\n'])
def wb(s):
    t = s.split(); w = t[0]; n = int(t[1]); d = set(t[2:2 + n]); dp = [True] + [False] * len(w)
    for i in range(1, len(w) + 1): dp[i] = any(dp[j] and w[j:i] in d for j in range(i))
    return 'YES' if dp[-1] else 'NO'
add('Word break', 'medium', 'Dynamic Programming', 'LeetCode', 'First line: a lowercase string s. Second line: n. Third line: n dictionary words. Print YES if s can be split into one or more dictionary words (words may be reused), otherwise NO.', '1 ≤ |s| ≤ 300, 1 ≤ n ≤ 1000',
    'dp[i] is true if the first i letters can be split.|dp[i] is true when some j < i has dp[j] true and s[j..i) is in the dictionary.',
    wb, ['leetcode\n2\nleet code\n', 'applepenapple\n2\napple pen\n', 'catsandog\n5\ncats dog sand and cat\n', 'aaaaab\n2\na aa\n'])
def pes(a):
    tot = sum(a)
    if tot % 2: return 'NO'
    dp = {0}
    for x in a: dp |= {v + x for v in dp}
    return 'YES' if tot // 2 in dp else 'NO'
add('Partition equal subset sum', 'medium', 'Dynamic Programming', 'LeetCode', 'First line: n. Second line: n positive integers. Print YES if the numbers can be split into two groups with the same sum, otherwise NO.', '1 ≤ n ≤ 200, 1 ≤ a[i] ≤ 100',
    'If the total is odd the answer is NO. Otherwise look for a subset with sum total/2.|That is the subset sum problem: a boolean dp over reachable sums.',
    lambda s: pes(nums(s)[1:]), [A([1, 5, 11, 5]), A([1, 2, 3, 5]), A([2]), A(rarr(10, 1, 15))])
def mps(s):
    t = nums(s); r, c = t[:2]; g = [t[2 + i * c:2 + (i + 1) * c] for i in range(r)]
    for i in range(r):
        for j in range(c):
            if i == 0 and j == 0: continue
            g[i][j] += min(g[i - 1][j] if i else 10 ** 18, g[i][j - 1] if j else 10 ** 18)
    return str(g[-1][-1])
add('Minimum path sum', 'medium', 'Dynamic Programming', 'LeetCode', 'First line: r and c. Then an r × c grid of non-negative numbers. Moving only right or down from the top-left to the bottom-right cell, print the smallest possible sum of the numbers on the path.', '1 ≤ r, c ≤ 200',
    'The cheapest way to reach a cell comes from the cell above or the cell to its left.|dp[i][j] = grid[i][j] + min(dp[i-1][j], dp[i][j-1]).',
    mps, ['3 3\n1 3 1\n1 5 1\n4 2 1\n', '1 1\n5\n', mat(4, 3), mat(5, 5)])
def lpsq(w):
    w = w.strip(); n = len(w); dp = [[0] * n for _ in range(n)]
    for i in range(n - 1, -1, -1):
        dp[i][i] = 1
        for j in range(i + 1, n): dp[i][j] = dp[i + 1][j - 1] + 2 if w[i] == w[j] else max(dp[i + 1][j], dp[i][j - 1])
    return str(dp[0][-1])
add('Longest palindromic subsequence', 'medium', 'Dynamic Programming', 'LeetCode', 'Read a lowercase word. Print the length of its longest palindromic subsequence (letters in order, not necessarily adjacent).', '1 ≤ length ≤ 1000',
    'It equals the longest common subsequence of the word and its reverse.|Or use dp[i][j] on the substring i..j: if the ends match add 2 to dp[i+1][j-1].',
    lpsq, ['bbbab\n', 'cbbd\n', 'a\n', ''.join(R.choice('abc') for _ in range(18)) + '\n'])
def cool(a):
    hold = -10 ** 9; sold = 0; rest = 0
    for x in a:
        ps = sold; sold = hold + x; hold = max(hold, rest - x); rest = max(rest, ps)
    return str(max(sold, rest))
add('Stock with cooldown', 'medium', 'Dynamic Programming', 'LeetCode', 'First line: n. Second line: n daily prices. You may buy and sell as many times as you like, holding at most one share, but after selling you cannot buy on the next day. Print the maximum profit.', '1 ≤ n ≤ 5000, 0 ≤ price ≤ 1000',
    'Track three states per day: holding a share, just sold, and resting.|hold = max(hold, rest - price), sold = hold + price, rest = max(rest, previous sold).',
    lambda s: cool(nums(s)[1:]), [A([1, 2, 3, 0, 2]), A([1]), A([6, 1, 3, 2, 4, 7]), A(rarr(12, 1, 30))])

# ---------- Greedy ----------
def gas(s):
    t = nums(s); n = t[0]; g = t[1:1 + n]; c = t[1 + n:1 + 2 * n]
    for st in range(n):
        tank = 0; ok = True
        for k in range(n):
            i = (st + k) % n; tank += g[i] - c[i]
            if tank < 0: ok = False; break
        if ok: return str(st)
    return '-1'
add('Gas station', 'medium', 'Greedy', 'LeetCode', 'First line: n. Second line: gas[i], the fuel at station i. Third line: cost[i], the fuel needed to drive from station i to the next one. The stations form a circle. Print the smallest starting index from which you can complete one full lap (starting with an empty tank), or -1 if it is impossible.', '1 ≤ n ≤ 10^5',
    'If the total gas is less than the total cost, the answer is -1.|Otherwise scan once; whenever the tank goes negative, restart from the next station.',
    gas, ['5\n1 2 3 4 5\n3 4 5 1 2\n', '3\n2 3 4\n3 4 3\n', '2\n1 1\n1 1\n', f"8\n{fmt(rarr(8, 1, 9))}\n{fmt(rarr(8, 1, 9))}\n"])
def candy(a):
    n = len(a); c = [1] * n
    for i in range(1, n):
        if a[i] > a[i - 1]: c[i] = c[i - 1] + 1
    for i in range(n - 2, -1, -1):
        if a[i] > a[i + 1]: c[i] = max(c[i], c[i + 1] + 1)
    return str(sum(c))
add('Candy', 'hard', 'Greedy', 'LeetCode', 'First line: n. Second line: n children\'s ratings in a line. Every child gets at least one candy, and a child with a higher rating than a neighbour must get more candies than that neighbour. Print the minimum total candies.', '1 ≤ n ≤ 10^5',
    'Do two passes: left to right for the left neighbour, right to left for the right neighbour.|Take the larger requirement at each position.',
    lambda s: candy(nums(s)[1:]), [A([1, 0, 2]), A([1, 2, 2]), A([5]), A(rarr(12, 1, 6))])

# ---------- Intervals ----------
def insi(s):
    t = nums(s); n = t[0]; iv = [(t[1 + 2 * i], t[2 + 2 * i]) for i in range(n)] + [(t[1 + 2 * n], t[2 + 2 * n])]; iv.sort(); out = []
    for l, r in iv:
        if out and l <= out[-1][1]: out[-1][1] = max(out[-1][1], r)
        else: out.append([l, r])
    return '\n'.join(fmt(x) for x in out)
add('Insert interval', 'medium', 'Intervals', 'LeetCode', 'First line: n. Then n lines "l r": sorted, non-overlapping intervals. Then one last line "l r": a new interval. Insert it, merging every interval it overlaps or touches, and print the result one interval per line.', '1 ≤ n ≤ 10^5',
    'Copy all intervals that end before the new one starts.|Merge every interval that overlaps (take the minimum start and maximum end), then copy the rest.',
    insi, ['2\n1 3\n6 9\n2 5\n', '5\n1 2\n3 5\n6 7\n8 10\n12 16\n4 8\n', '1\n1 5\n6 8\n', '3\n1 2\n5 6\n9 10\n3 4\n'])

# ---------- Segment tree / range queries ----------
def rsq(s):
    t = s.split(); n, q = int(t[0]), int(t[1]); a = list(map(int, t[2:2 + n])); p = 2 + n; out = []
    for _ in range(q):
        if t[p] == 'U': a[int(t[p + 1])] = int(t[p + 2])
        else: out.append(sum(a[int(t[p + 1]):int(t[p + 2]) + 1]))
        p += 3
    return '\n'.join(map(str, out))
def rcase(n, q):
    ops = []
    for _ in range(q):
        if R.random() < .5: ops.append(f"U {R.randrange(n)} {R.randint(-20, 20)}")
        else: l = R.randrange(n); ops.append(f"Q {l} {R.randint(l, n - 1)}")
    return f"{n} {q}\n{fmt(rarr(n, -20, 20))}\n" + '\n'.join(ops) + '\n'
add('Range sum query (mutable)', 'medium', 'Segment Tree', 'LeetCode', 'First line: n and q. Second line: n integers. Then q operations, each on its own line: "U i v" sets a[i] = v, and "Q l r" asks for the sum of a[l..r] (0-indexed, inclusive). Print the answer to every Q on its own line.', '1 ≤ n, q ≤ 10^5',
    'Summing a range directly is O(n) per query, too slow for many queries.|A Fenwick tree (BIT) or a segment tree gives O(log n) for both update and query.',
    rsq, ['5 4\n1 3 5 7 9\nQ 0 2\nU 1 10\nQ 0 2\nQ 1 4\n', rcase(6, 8), rcase(10, 12)])

# ---------- Design (simulated with operations) ----------
def lru(s):
    L = s.strip().split('\n'); cap, q = map(int, L[0].split()); od = OrderedDict(); out = []
    for ln in L[1:1 + q]:
        p = ln.split()
        if p[0] == 'put':
            k, v = int(p[1]), int(p[2])
            if k in od: od.move_to_end(k)
            od[k] = v
            if len(od) > cap: od.popitem(last=False)
        else:
            k = int(p[1])
            if k in od: od.move_to_end(k); out.append(od[k])
            else: out.append(-1)
    return '\n'.join(map(str, out))
def lcase(cap, q):
    ops = [(f"put {R.randint(1, 6)} {R.randint(1, 99)}" if R.random() < .5 else f"get {R.randint(1, 6)}") for _ in range(q)]
    return f"{cap} {q}\n" + '\n'.join(ops) + '\n'
add('LRU cache', 'hard', 'Design', 'LeetCode', 'First line: capacity and q. Then q operations: "put k v" stores a value, "get k" asks for it. When the cache is over capacity, remove the least recently used key (both get and put count as use). Print the result of every get on its own line (-1 if missing).', '1 ≤ capacity ≤ 1000, 1 ≤ q ≤ 10^5. Aim for O(1) per operation.',
    'You need O(1) lookup and O(1) reordering: a hash map plus a doubly linked list.|Move a key to the front on every use; evict from the back.',
    lru, ['2 9\nput 1 1\nput 2 2\nget 1\nput 3 3\nget 2\nput 4 4\nget 1\nget 3\nget 4\n', '1 4\nput 5 7\nget 5\nput 6 8\nget 5\n', lcase(3, 20), lcase(2, 25)])
def mstack(s):
    L = s.strip().split('\n'); q = int(L[0]); st = []; out = []
    for ln in L[1:1 + q]:
        p = ln.split()
        if p[0] == 'push': st.append(int(p[1]))
        elif p[0] == 'pop': st.pop()
        elif p[0] == 'top': out.append(st[-1])
        else: out.append(min(st))
    return '\n'.join(map(str, out))
def mcase(q):
    st = 0; ops = []
    for _ in range(q):
        c = R.choice(['push', 'push', 'pop', 'top', 'min'])
        if c == 'push': ops.append(f"push {R.randint(-9, 9)}"); st += 1
        elif st == 0: ops.append(f"push {R.randint(-9, 9)}"); st += 1
        elif c == 'pop': ops.append('pop'); st -= 1
        else: ops.append(c)
    return f"{q}\n" + '\n'.join(ops) + '\n'
add('Min stack', 'medium', 'Design', 'LeetCode', 'First line: q. Then q operations: "push x", "pop", "top" (print the top element) and "min" (print the smallest element currently in the stack). All operations are valid (never pop or read an empty stack). Print the results of top and min, one per line. Each operation should run in O(1).', '1 ≤ q ≤ 10^5',
    'Store with every element the smallest value up to that point.|Or keep a second stack that only changes when a new minimum arrives.',
    mstack, ['7\npush -2\npush 0\npush -3\nmin\npop\ntop\nmin\n', mcase(12), mcase(16)])
def trie(s):
    L = s.strip().split('\n'); q = int(L[0]); words = set(); out = []
    for ln in L[1:1 + q]:
        op, w = ln.split()
        if op == 'insert': words.add(w)
        elif op == 'search': out.append('YES' if w in words else 'NO')
        else: out.append('YES' if any(x.startswith(w) for x in words) else 'NO')
    return '\n'.join(out)
def tcase(q):
    ops = []
    for _ in range(q): ops.append(f"{R.choice(['insert', 'insert', 'search', 'prefix'])} {''.join(R.choice('abc') for _ in range(R.randint(1, 4)))}")
    return f"{q}\n" + '\n'.join(ops) + '\n'
add('Implement Trie', 'medium', 'Trie', 'LeetCode', 'First line: q. Then q operations: "insert w" adds a word, "search w" asks if exactly that word was inserted, "prefix p" asks if any inserted word starts with p. Print YES or NO for every search and prefix operation, one per line.', '1 ≤ q ≤ 10^5, lowercase words of length ≤ 100',
    'Each trie node has children for the next letter and a flag that a word ends here.|Search and prefix walk down the letters; search also needs the end flag.',
    trie, ['6\ninsert apple\nsearch apple\nsearch app\nprefix app\ninsert app\nsearch app\n', tcase(12), tcase(16)])

# ---------- Links between question numbers (500+ list) and judged problems ----------
BANK = {
 'Largest element': [1], 'Second largest distinct element': [2], 'Move zeroes to the end': [5], 'Rotate array to the right': [6], 'Two sum': [7],
 'Best time to buy and sell stock': [8], 'Maximum subarray': [9], 'Maximum product subarray': [10], 'Majority element': [11],
 'Product of array except self': [13], 'Sort colors': [15], 'Merge two sorted arrays': [16], 'Missing number': [17], 'First missing positive': [19],
 'Trapping rain water': [20], 'Container with most water': [21], 'Three sum unique triplets': [22], 'Spiral order of a matrix': [24],
 'Rotate a matrix by 90 degrees': [25], 'Reverse a string': [26], 'Palindrome check': [27], 'Anagram check': [28], 'Longest common prefix': [29],
 'Longest substring without repeating characters': [30], 'Longest palindromic substring (length)': [31], 'Minimum window substring (length)': [36],
 'Run-length encoding': [39], 'Roman numeral to integer': [43], 'Decode string': [50], 'Subarray sum equals K': [52], 'Longest consecutive sequence': [53],
 'Top K frequent elements': [54], 'Longest subarray with sum zero': [56], 'Largest subarray with equal 0s and 1s': [62], 'LRU cache': [65],
 'Max consecutive ones III': [75], 'Minimum size subarray sum': [79], 'Sliding window maximum': [80], 'Subarray product less than K': [82],
 'Subarray sums divisible by K': [94], 'Binary search': [106], 'First and last position of an element': [107], 'Lower bound': [108],
 'Search in rotated sorted array': [109], 'Minimum in a rotated sorted array': [111], 'Koko eating bananas': [115], 'Split array largest sum': [117, 119, 120],
 'Aggressive cows': [118], 'Count inversions': [139], 'Merge intervals': [141], 'Largest number from array elements': [142], 'Reverse a list in groups of k': [152],
 'Cycle in a linked list': [155], 'Remove Nth node from the end': [157], 'Valid parentheses': [176], 'Min stack': [177], 'Evaluate reverse Polish notation': [180],
 'Next greater element': [183], 'Daily temperatures': [185], 'Stock span': [186], 'Largest rectangle in histogram': [187], 'Remove K digits': [189],
 'Longest valid parentheses': [193], 'Rotting oranges': [199], 'Generate binary numbers from 1 to N': [205], 'Subsets': [211], 'Permutations of a word': [213],
 'Combination sum': [215], 'Generate parentheses': [218], 'Letter combinations of a phone number': [219], 'N-Queens count': [221], 'Word search': [223],
 'Power of two': [236], 'Count set bits': [237], 'Counting bits': [238], 'Single number': [239], 'Two numbers that appear once': [241], 'Maximum XOR of two numbers': [248],
 'Count primes': [257], 'GCD of two numbers': [258], 'Prime factorization': [259], 'Power with modulo': [260], 'nCr mod p': [263], 'Trailing zeros in factorial': [264],
 'Level order traversal': [279], 'Diameter of a binary tree': [283], 'Right side view of a tree': [292], 'Lowest common ancestor in a BST': [311],
 'Kth largest element': [323], 'Median of a data stream': [326], 'Task scheduler': [327], 'Meeting rooms II': [333], 'Connect ropes at minimum cost': [336],
 'Implement Trie': [341], 'Number of islands': [355], 'Connected components': [359, 360], 'Is the graph bipartite': [365], 'Topological sort (smallest order)': [366, 368],
 'Course schedule': [367], 'Shortest weighted path (Dijkstra)': [388], 'Network delay time': [389], 'Climbing stairs': [411], 'Fibonacci number': [412],
 'House robber': [413], 'Decode ways': [416], 'Coin change (fewest coins)': [417], 'Coin change II': [418], 'Jump game': [419, 493], 'Longest increasing subsequence': [421],
 'Word break': [424], 'Partition equal subset sum': [427], '0/1 Knapsack': [445], 'Longest common subsequence': [451], 'Longest palindromic subsequence': [453],
 'Edit distance': [454], 'Minimum path sum': [433], 'Stock with cooldown': [472], 'Activity selection': [491, 497], 'Gas station': [494], 'Candy': [495],
 'Minimum railway platforms': [500], 'Insert interval': [511], 'Range sum query (mutable)': [523],
}
BASE = {'Sum of two numbers', 'Even or odd', 'Factorial', 'Reverse a string', 'Palindrome check', 'Count vowels', 'Valid parentheses', 'Largest element',
        'Maximum subarray', 'Count distinct numbers', 'Two sum', 'Binary search', 'Fibonacci number', 'Climbing stairs'}
known = {p['title'] for p in P} | BASE
missing = [t for t in BANK if t not in known]
assert not missing, missing
assert all(1 <= n <= 550 for v in BANK.values() for n in v)
json.dump(BANK, open(os.path.join(os.path.dirname(__file__), '..', 'server', 'links.json'), 'w'), ensure_ascii=False)
print('linked', len({n for v in BANK.values() for n in v}), 'of 550 bank questions to judged problems')
