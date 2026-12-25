export const LANGS = import.meta.env.VITE_JS_ONLY === 'true' ? [['javascript', 'JavaScript']] : [['python', 'Python'], ['javascript', 'JavaScript'], ['c', 'C'], ['cpp', 'C++'], ['java', 'Java']];

export const STARTERS = {
  python: `import sys

data = sys.stdin.read().split()
# write your code here, then print the answer
`,
  javascript: `const data = require('fs').readFileSync(0, 'utf8').split(/\\s+/).filter(Boolean);
// write your code here, then console.log the answer
`,
  c: `#include <stdio.h>

int main(void) {
    // read input with scanf, print the answer with printf
    return 0;
}
`,
  cpp: `#include <bits/stdc++.h>
using namespace std;

int main() {
    // read input with cin, print the answer with cout
    return 0;
}
`,
  java: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        // read input with sc, print the answer with System.out
    }
}
`,
};
