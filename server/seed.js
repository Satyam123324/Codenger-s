import fs from 'node:fs';
import { Problem, Question } from './models.js';

const P = (title, level, tag, statement, constraints, hints, tests) => ({
  title, level, tag, statement, constraints, hints, tests: tests.map(([input, output]) => ({ input, output })),
});
const Q = (topic, q, options, answer, why) => ({ topic, q, options, answer, why });

export function catalog() {
  {
    const base = [
      P('Sum of two numbers', 'easy', 'Basics', 'Read two integers a and b on one line. Print their sum.', '-10^9 ≤ a, b ≤ 10^9 (use long in Java and long long in C/C++)',
        ['Read both numbers from the same line.', 'The sum can be bigger than a 32-bit int, so use a 64-bit type.'],
        [['2 3\n', '5'], ['-1 1\n', '0'], ['1000000000 1000000000\n', '2000000000']]),
      P('Even or odd', 'easy', 'Basics', 'Read an integer n. Print Even if n is even, otherwise print Odd.', '-10^9 ≤ n ≤ 10^9',
        ['Look at the remainder when n is divided by 2.', 'In some languages -3 % 2 is -1, so compare with 0 instead of checking for 1.'],
        [['4\n', 'Even'], ['7\n', 'Odd'], ['-3\n', 'Odd']]),
      P('Factorial', 'easy', 'Basics', 'Read n. Print n! (n factorial).', '0 ≤ n ≤ 12',
        ['0! is 1.', 'Multiply the numbers from 1 to n in a loop.'],
        [['5\n', '120'], ['0\n', '1'], ['10\n', '3628800']]),
      P('Reverse a string', 'easy', 'Strings', 'Read one word (no spaces). Print it reversed.', '1 ≤ length ≤ 10^5',
        ['Walk the word from the last character to the first.', 'Or swap characters from both ends, moving inward.'],
        [['abc\n', 'cba'], ['codenger\n', 'regnedoc'], ['a\n', 'a']]),
      P('Palindrome check', 'easy', 'Strings', 'Read one word. Print YES if it reads the same forwards and backwards, otherwise print NO.', '1 ≤ length ≤ 10^5',
        ['Compare the first and last characters, then move inward.', 'You can also reverse the word and compare it with the original.'],
        [['level\n', 'YES'], ['hello\n', 'NO'], ['a\n', 'YES']]),
      P('Count vowels', 'easy', 'Strings', 'Read one lowercase word. Print how many vowels (a, e, i, o, u) it has.', '1 ≤ length ≤ 10^5',
        ['Check each character one by one.', 'Keep the five vowels in a string or set to test against.'],
        [['codenger\n', '3'], ['rhythm\n', '0'], ['education\n', '5']]),
      P('Valid parentheses', 'medium', 'Strings', 'Read a string made only of ( ) [ ] { }. Print YES if every bracket is closed in the correct order, otherwise NO.', '1 ≤ length ≤ 10^5',
        ['A stack fits perfectly: the last bracket opened must be the first one closed.', 'On a closing bracket, the top of the stack must be its matching opener. At the end the stack must be empty.'],
        [['()[]{}\n', 'YES'], ['(]\n', 'NO'], ['{[()]}\n', 'YES'], ['((\n', 'NO']]),
      P('Largest element', 'easy', 'Arrays', 'First line: n. Second line: n integers. Print the largest one.', '1 ≤ n ≤ 10^5, -10^9 ≤ a[i] ≤ 10^9',
        ['Start with the first element as your answer.', 'Do not start with 0: every number can be negative.'],
        [['5\n3 9 2 7 1\n', '9'], ['3\n-5 -2 -9\n', '-2'], ['1\n4\n', '4']]),
      P('Maximum subarray', 'medium', 'Arrays', 'First line: n. Second line: n integers. Print the largest sum of any contiguous subarray.', '1 ≤ n ≤ 10^5, -10^4 ≤ a[i] ≤ 10^4',
        ['Checking every subarray works but takes O(n²).', 'At each index decide: extend the running subarray or start a new one here. Track the best sum seen.'],
        [['9\n-2 1 -3 4 -1 2 1 -5 4\n', '6'], ['1\n1\n', '1'], ['5\n5 4 -1 7 8\n', '23']]),
      P('Count distinct numbers', 'easy', 'Hashing', 'First line: n. Second line: n integers. Print how many different values appear.', '1 ≤ n ≤ 10^5',
        ['Remember what you have already seen.', 'A set stores each value only once.'],
        [['5\n1 2 2 3 3\n', '3'], ['4\n7 7 7 7\n', '1'], ['3\n1 2 3\n', '3']]),
      P('Two sum', 'medium', 'Hashing', 'First line: n and target. Second line: n integers. Print the 0-based indices i and j (i < j) of the two numbers that add up to target, separated by a space. Exactly one answer exists.', '2 ≤ n ≤ 10^5',
        ['For each value, look for target − value among the values you have already seen.', 'A hash map from value to index gives an O(n) solution.'],
        [['4 9\n2 7 11 15\n', '0 1'], ['3 6\n3 2 4\n', '1 2'], ['2 6\n3 3\n', '0 1']]),
      P('Binary search', 'easy', 'Binary Search', 'First line: n and target. Second line: n distinct integers in increasing order. Print the 0-based index of target, or -1 if it is not present.', '1 ≤ n ≤ 10^5',
        ['Compare target with the middle element and throw away the half that cannot contain it.', 'Keep low and high pointers and loop while low ≤ high.'],
        [['5 7\n1 3 5 7 9\n', '3'], ['4 2\n1 3 5 7\n', '-1'], ['1 1\n1\n', '0']]),
      P('Fibonacci number', 'easy', 'Recursion & DP', 'Read n. Print the n-th Fibonacci number, where F(0) = 0 and F(1) = 1.', '0 ≤ n ≤ 40',
        ['Each number is the sum of the previous two.', 'A loop with two variables is much faster than plain recursion.'],
        [['10\n', '55'], ['0\n', '0'], ['20\n', '6765']]),
      P('Climbing stairs', 'medium', 'Recursion & DP', 'You climb a staircase of n steps, taking 1 or 2 steps at a time. Print the number of distinct ways to reach the top.', '1 ≤ n ≤ 40',
        ['The ways to reach step n equal the ways to reach n-1 plus the ways to reach n-2.', 'That is the same pattern as Fibonacci, so you only need the last two values.'],
        [['2\n', '2'], ['3\n', '3'], ['5\n', '8'], ['10\n', '89']]),
    ];
    const extra = JSON.parse(fs.readFileSync(new URL('./problems.json', import.meta.url), 'utf8'));
    const company = JSON.parse(fs.readFileSync(new URL('./company.json', import.meta.url), 'utf8'));
    return [...base, ...extra, ...company];
  }
}
export function quizBank() {
  return [
      Q('OS', 'Which scheduling algorithm can starve long processes?', ['Round Robin', 'Shortest Job First', 'First Come First Served', 'None of these'], 1, 'Short jobs keep arriving and jump the queue, so a long job may wait forever.'),
      Q('OS', 'Which is NOT a necessary condition for deadlock?', ['Mutual exclusion', 'Hold and wait', 'Preemption', 'Circular wait'], 2, 'Deadlock needs NO preemption. Being able to preempt resources breaks deadlock.'),
      Q('DBMS', 'Which normal form removes partial dependency?', ['1NF', '2NF', '3NF', 'BCNF'], 1, '2NF requires that no non-key column depends on only part of a composite key.'),
      Q('DBMS', 'Which SQL clause filters groups after GROUP BY?', ['WHERE', 'HAVING', 'ORDER BY', 'LIMIT'], 1, 'WHERE filters rows before grouping. HAVING filters the groups.'),
      Q('CN', 'Which of these protocols is connectionless?', ['TCP', 'UDP', 'FTP', 'SMTP'], 1, 'UDP sends datagrams without setting up a connection first.'),
      Q('OOPs', 'A derived class giving its own version of a base class method is called?', ['Encapsulation', 'Method overriding', 'Abstraction', 'Method hiding of fields'], 1, 'Overriding lets the child class replace the parent behaviour (runtime polymorphism).'),
      Q('DSA', 'What is the time complexity of binary search on a sorted array?', ['O(n)', 'O(log n)', 'O(n log n)', 'O(1)'], 1, 'Each step halves the search range.'),
      Q('DSA', 'Which data structure does breadth-first search use?', ['Stack', 'Queue', 'Heap', 'Hash map'], 1, 'A queue visits nodes level by level, first in first out.'),
    ];
}

export async function seed() {
  for (const [Model, key, items] of [[Problem,'title',catalog()], [Question,'q',quizBank()]]) {
    const present = new Set(await Model.distinct(key));
    const ops = items.filter(item=>!present.has(item[key])).map(item=>({
      updateOne: { filter: { [key]:item[key] }, update: { $setOnInsert:item }, upsert:true }
    }));
    if(ops.length) await Model.bulkWrite(ops);
  }
}
