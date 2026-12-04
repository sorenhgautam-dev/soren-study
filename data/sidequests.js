/* Side quests: IOI and IBO, a small share of study time beside the main IOAI course.
   IOAI stays the main objective. Where a side-quest topic is already taught by an IOAI lesson, `overlap` lists those
   topic ids (from data/curriculum.js) and `extra` says only what the olympiad needs on top; a loose link still teaches.
   Sources, checked 4 December 2026:
   IOI  official syllabus 2025, used unchanged for 2026 and 2027: https://ioinformatics.org/files/ioi-syllabus-2025.pdf
        version notes: https://algo.sk/ioi-syllabus/   regulations: https://github.com/ioi/regulations
        IOI 2026 contest rules: https://www.ioi2026.uz/contest-rules   grading environment: https://ioi2026.uz/grading-environment
        IOI 2027: https://ioi2027.de/
   IBO  Operational Guidelines v7.0 (5 September 2026): https://www.ibo-info.org/files/downloads/rules/IBO%20Operational%20Guidelines_v.7.pdf
        future hosts: https://www.ibo-info.org/en/contest/future-ibos.html   past papers: https://www.ibo-info.org/en/info/papers.html
   Fields: level = the IOI syllabus category (IBO: ''). check = [question, [correct option first, three wrong], explanation].
   res labels: Beginner, Advanced or Official. Inline `code` follows the lesson-text convention. */
(function () {
  'use strict';
  const IOAI = window.IOAI;

  const CSES = id => 'https://cses.fi/problemset/task/' + id;
  const BOOK = 'https://cses.fi/book/book.pdf';
  const OS = p => 'https://openstax.org/books/biology-2e/pages/' + p;
  const PAPERS = 'https://www.ibo-info.org/files/downloads/papers/';
  const T17A = PAPERS + '2017%20United%20Kingdom/IBO%202017_Theoretical%20Exam%20A.pdf';
  const T17B = PAPERS + '2017%20United%20Kingdom/IBO%202017_Theoretical%20Exam%20B.pdf';
  const T18_1 = PAPERS + '2018%20Iran/IBO%202018%20Theoretical%20exam%201.pdf';
  const T18_2 = PAPERS + '2018%20Iran/IBO%202018%20Theoretical%20exam%202.pdf';
  const GUIDE = 'https://www.ibo-info.org/files/downloads/rules/IBO%20Operational%20Guidelines_v.7.pdf';

  IOAI.QUESTS = [
    {
      id: 'ioi', short: 'IOI', name: 'International Olympiad in Informatics',
      next: 'IOI 2027, Potsdam, Germany, 12–19 September 2027',
      site: 'https://ioinformatics.org/', syllabus: 'https://ioinformatics.org/files/ioi-syllabus-2025.pdf',
      blurb: 'An algorithmic programming contest: two five-hour days of three tasks each, solved in C++ and graded automatically on hidden tests under strict time and memory limits. IOAI asks you to train models that are good enough; IOI asks for exact algorithms that are correct on every test and fast enough.',
      howToStart: [
        'Learn the C++ basics on LearnCpp.com (variables, loops, functions, vectors) and compile with g++ -std=gnu++20 -O2, the flags IOI 2026 used for grading.',
        'Read the USACO Guide’s General section, then solve the first ten CSES Introductory Problems.',
        'Take one topic below per week: read the starter, answer the three checks, then solve its CSES practice problems.',
        'Once the core is done, try past IOI tasks, listed year by year at stats.ioinformatics.org/tasks.'
      ],
      weights: null,
      weightsNote: 'IOI has no topic weights. Each topic shows its category in the official syllabus: “Included, unlimited” (assumed knowledge that may appear in statements), “Included, to be defined” (you should know it, but the statement defines it), “Included, not for task description” (the main training category: needed for solutions, never named in statements), “Outside of focus” (not expected) and “Explicitly excluded” (guaranteed not to be required).',
      sources: [
        ['IOI syllabus 2025 (official; unchanged for 2026 and 2027)', 'https://ioinformatics.org/files/ioi-syllabus-2025.pdf'],
        ['IOI syllabus page', 'https://ioinformatics.org/page/syllabus'],
        ['Syllabus maintainer’s page: version history, “no changes since the 2025 version”', 'https://algo.sk/ioi-syllabus/'],
        ['IOI Regulations (approved at IOI 2024): source text', 'https://github.com/ioi/regulations'],
        ['IOI regulations page', 'https://ioinformatics.org/page/regulations/'],
        ['IOI 2026 contest rules: “Each submitted solution must be written in C++”', 'https://www.ioi2026.uz/contest-rules'],
        ['IOI 2026 grading environment: GCC, -std=gnu++20 -O2', 'https://ioi2026.uz/grading-environment'],
        ['IOI 2027 official site: Hasso Plattner Institute, Potsdam, 12–19 September 2027', 'https://ioi2027.de/'],
        ['University of Potsdam news: HPI hosts IOI 2027', 'https://www.uni-potsdam.de/en/headlines-and-featured-stories/detail/2026-09-15-die-internationale-informatik-olympiade-kommt-nach-potsdam-hpi-richtet-ioi-2027-aus'],
        ['IOI: getting started', 'https://ioinformatics.org/page/getting-started/14']
      ],
      areas: [
        {
          name: 'Language and tools', topics: [
            {
              id: 'ioi-cpp', title: 'C++ and the competition environment',
              covers: 'C++ syntax and types, overflow, fast input and output, the IOI grader format',
              level: 'Included, unlimited',
              why: 'IOI 2026 accepted C++ only, so every other topic is written in it; the syllabus treats the basics of an allowed language as assumed knowledge.',
              overlap: ['python'],
              extra: 'The IOAI Python lesson teaches loops, functions and data structures; IOI needs the same ideas in C++. Learn static types and their limits: `int` holds values up to 2,147,483,647 (about 2.1 × 10⁹), so use `long long` (up to about 9.2 × 10¹⁸) for large sums and products. Use `vector`, pass large objects by reference (`&`), and add `ios::sync_with_stdio(false); cin.tie(nullptr);` when reading big inputs. Most IOI tasks ask you to implement a named function that the official grader calls, not a program that reads the input itself; IOI 2026 compiled solutions with GCC using `-std=gnu++20 -O2`.',
              mins: 60,
              res: [
                ['LearnCpp.com: free C++ course', 'https://www.learncpp.com/', 'Beginner'],
                ['USACO Guide: fast input and output', 'https://usaco.guide/general/fast-io', 'Beginner'],
                ['IOI 2026 contest rules (language, submissions)', 'https://www.ioi2026.uz/contest-rules', 'Official']
              ],
              practice: [
                ['CSES: Weird Algorithm (values pass 5 × 10¹⁰, so `long long`)', CSES(1068)],
                ['CSES: Missing Number', CSES(1083)],
                ['CSES: Increasing Array', CSES(1094)]
              ],
              check: [
                ['A loop adds 100,000 numbers, each up to 10⁹. Which C++ type should hold the total?',
                  ['long long', 'int', 'unsigned int', 'float'],
                  'The total can reach 10¹⁴. `int` stops at about 2.1 × 10⁹ and `unsigned int` at about 4.3 × 10⁹, so both overflow; `float` keeps only about 7 significant digits, so the sum stops being exact. `long long` reaches about 9.2 × 10¹⁸.'],
                ['According to the IOI 2026 contest rules, in which language could solutions be submitted?',
                  ['C++ only', 'C++ or Python', 'C++, Java or Python', 'Any language installed on the contest machines'],
                  'The rules said each submitted solution must be written in C++, and listed no other language. The IOI Regulations do not fix the languages: each year’s contest rules do, so check the IOI 2027 rules when they appear.'],
                ['An IOI task says: implement `int count_pairs(std::vector<int> A)`. What should your submitted file contain?',
                  ['That function (and any helpers); the official grader reads the input, calls it and prints the result', 'A `main` function that reads the input with `cin` and prints the answer', 'The function, which should also print its answer with `cout`', 'Only a `main` function, because graders always call `main`'],
                  'Your file is compiled together with the grader, which has its own `main` and calls only the specified function. Reading input or printing yourself breaks the protocol, and a second `main` will not even link.']
              ]
            },
            {
              id: 'ioi-complexity', title: 'Complexity and big-O',
              covers: 'Counting operations, big-O classes, choosing an algorithm from the input limits',
              level: 'Included, not for task description',
              why: 'Every IOI subtask is defined by its limits; reading n and the time limit tells you which complexity will pass before you write any code.',
              overlap: ['algorithm', 'o7-complexity'],
              extra: 'The IOAI algorithm lesson introduces big-O; IOI uses it as a design tool. A judge manages very roughly 10⁸ simple operations per second, so read the limits first: n ≤ 20 allows O(2ⁿ·n), n ≤ 500 allows O(n³), n ≤ 5,000 allows O(n²), and n up to about 2 × 10⁵ needs O(n log n) or O(n). Memory is limited too: 10⁸ `int`s take 400 MB. Subtasks with smaller limits mean a slower but correct solution still earns points.',
              mins: 40,
              res: [
                ['USACO Guide: time complexity', 'https://usaco.guide/bronze/time-comp', 'Beginner'],
                ['Competitive Programmer’s Handbook (CSES), chapter 2 “Time complexity”', BOOK, 'Beginner']
              ],
              practice: [
                ['CSES: Distinct Numbers', CSES(1621)],
                ['CSES: Maximum Subarray Sum', CSES(1643)],
                ['CSES: Sum of Two Values', CSES(1640)]
              ],
              check: [
                ['n ≤ 2 × 10⁵ and the time limit is 1 second. Which complexity is the safe target?',
                  ['O(n log n)', 'O(n²)', 'O(n² log n)', 'O(n³)'],
                  'n log₂ n ≈ 3.5 × 10⁶ steps, well under about 10⁸ per second. n² = 4 × 10¹⁰ is hundreds of times too slow, and the other two are worse.'],
                ['An O(n²) solution takes 0.5 s for n = 10,000. Roughly how long does it take for n = 40,000?',
                  ['8 s', '2 s', '4 s', '16 s'],
                  'Multiplying n by 4 multiplies n² by 4² = 16, so 0.5 s × 16 = 8 s. 2 s is the linear guess, and 16 s forgets that the starting time was 0.5 s.'],
                ['What is the running time of `for (int i = 0; i < n; i++) for (int j = 1; j < n; j *= 2) work();` if `work()` is O(1)?',
                  ['O(n log n)', 'O(n²)', 'O(n)', 'O(log n)'],
                  'The inner loop doubles j each time, so it runs about log₂ n times; the outer loop runs n times. Total: n · log₂ n.']
              ]
            },
            {
              id: 'ioi-stl', title: 'STL data structures',
              covers: 'vector, stack, queue, priority_queue, set, map and the cost of each operation',
              level: 'Included, to be defined',
              why: 'Stacks, queues and heaps are “to be defined” in the syllabus and balanced search trees (set, map) are “not for task description”: you are expected to use them without being told how.',
              overlap: [],
              extra: 'The C++ standard library gives you tested structures, and knowing what each operation costs is half the work. `vector` is a growable array with O(1) access; `stack` (last in, first out) and `queue` (first in, first out) push and pop in O(1); `priority_queue` is a binary heap that pushes or pops the largest element in O(log n) (add `greater<>` for the smallest). `set` and `map` are balanced search trees kept in sorted order, with O(log n) insert, erase, find and `lower_bound`, and `multiset` allows repeats. The syllabus marks hash tables as excluded, so no task requires `unordered_map`, though you may still use it.',
              mins: 50,
              res: [
                ['USACO Guide: introduction to data structures', 'https://usaco.guide/bronze/intro-ds', 'Beginner'],
                ['USACO Guide: sets and maps', 'https://usaco.guide/bronze/intro-sets', 'Beginner'],
                ['cppreference: containers library', 'https://en.cppreference.com/w/cpp/container', 'Advanced']
              ],
              practice: [
                ['CSES: Concert Tickets (multiset)', CSES(1091)],
                ['CSES: Room Allocation (priority queue)', CSES(1164)],
                ['CSES: Nearest Smaller Values (stack)', CSES(1645)]
              ],
              check: [
                ['You insert numbers and repeatedly remove the smallest. Which choice costs O(log n) per operation?',
                  ['`priority_queue<int, vector<int>, greater<int>>`', 'A sorted `vector`, since binary search finds each insert position', '`queue<int>`, since it keeps its elements in order', '`stack<int>`, since the top is always the smallest'],
                  'A min-heap pushes and pops in O(log n). In a sorted vector binary search finds the position in O(log n), but inserting there shifts up to n elements, O(n). A queue keeps arrival order, and a stack returns the last element added.'],
                ['Push 1, 2 and 3 into an empty `stack` s and an empty `queue` q, then pop once from each. What are `s.top()` and `q.front()`?',
                  ['2 and 2', '2 and 3', '3 and 1', '1 and 3'],
                  'The stack removes the last element pushed (3), leaving 2 on top. The queue removes the first element pushed (1), leaving 2 at the front.'],
                ['How does the IOI syllabus classify hash tables?',
                  ['Excluded: no task will require them, but you may still use `unordered_map`', 'Included, unlimited: every contestant must be able to implement one', 'Outside of focus: a task may need them without warning', 'Banned: solutions that use `unordered_map` score zero'],
                  '“Using and implementing hash tables” is explicitly excluded, which guarantees that no task requires them, and tasks are set so that an excluded topic should not earn extra points. The syllabus also says it does not restrict the techniques you may use.']
              ]
            }
          ]
        },
        {
          name: 'Core techniques', topics: [
            {
              id: 'ioi-sort-search', title: 'Sorting and binary search',
              covers: 'std::sort and comparators, binary search in sorted arrays, binary search on the answer',
              level: 'Included, not for task description',
              why: 'Sorting is the first step of many greedy and sweep solutions, and binary search on the answer turns hard optimisation subtasks into simple yes/no checks.',
              overlap: [],
              extra: 'Sorting puts data into an order you can exploit: `std::sort` runs in O(n log n), and a comparator lets you sort pairs or structs by any rule. Binary search finds a value in a sorted array in O(log n) by halving the range each step; `lower_bound` returns the first element ≥ x and `upper_bound` the first element > x. The bigger idea is binary search on the answer: if a yes/no check such as “can it be done within time T?” switches once from false to true as T grows (it is monotone), search for the smallest T that works, using about 30 checks for answers up to 10⁹.',
              mins: 50,
              res: [
                ['USACO Guide: introduction to sorting', 'https://usaco.guide/bronze/intro-sorting', 'Beginner'],
                ['USACO Guide: binary search', 'https://usaco.guide/silver/binary-search', 'Beginner'],
                ['CP-Algorithms: binary search', 'https://cp-algorithms.com/num_methods/binary_search.html', 'Advanced']
              ],
              practice: [
                ['CSES: Apartments', CSES(1084)],
                ['CSES: Factory Machines (binary search on the answer)', CSES(1620)],
                ['CSES: Array Division', CSES(1085)]
              ],
              check: [
                ['At most about how many comparisons does binary search need in a sorted array of 10⁶ elements?',
                  ['20', '1,000', '500,000', '6'],
                  'Each comparison halves the range, and 2²⁰ ≈ 1.05 × 10⁶, so about 20 steps suffice. 1,000 is √n, 500,000 is the average for a linear scan, and 6 confuses log₂ with log₁₀.'],
                ['For `vector<int> a = {2, 4, 4, 7, 9}`, what is `lower_bound(a.begin(), a.end(), 4) - a.begin()`?',
                  ['1', '2', '3', '0'],
                  '`lower_bound` points to the first element ≥ 4, at index 1. `upper_bound` would give index 3, the first element > 4.'],
                ['You binary search on the answer with the check “can all orders be finished within time T?”. Which property must the check have?',
                  ['Monotone: if it is true for some T, it is true for every larger T', 'It must run in O(1) time', 'The answer must be a power of two', 'The input must already be sorted'],
                  'Binary search needs the results to look like false, false, …, true, true. The check itself may take O(n); the whole search then costs O(n log R) for an answer range of size R.']
              ]
            },
            {
              id: 'ioi-prefix', title: 'Prefix sums',
              covers: 'Range sums in O(1) after O(n) preparation, 2D prefix sums, difference arrays',
              level: 'Included, not for task description',
              why: 'Range-sum queries are one of the most common building blocks in olympiad tasks, and prefix sums answer each one in constant time.',
              overlap: ['sums'],
              extra: 'The IOAI summation lesson gives the Σ notation; the technique itself is new. Build P[0] = 0 and P[i] = P[i − 1] + a[i] once in O(n); then a[l] + … + a[r] = P[r] − P[l − 1], so q queries cost O(n + q) instead of O(n·q). In 2D, S[i][j] holds the sum of the rectangle from (1, 1) to (i, j), and any rectangle follows by inclusion–exclusion. Run the idea backwards for a difference array: to add v to a[l..r], add v at l and subtract it at r + 1, then take prefix sums once at the end.',
              mins: 40,
              res: [
                ['USACO Guide: introduction to prefix sums', 'https://usaco.guide/silver/prefix-sums', 'Beginner'],
                ['Competitive Programmer’s Handbook (CSES), chapter 9 “Range queries”', BOOK, 'Advanced']
              ],
              practice: [
                ['CSES: Static Range Sum Queries', CSES(1646)],
                ['CSES: Forest Queries (2D)', CSES(1652)],
                ['CSES: Subarray Sums II', CSES(1661)]
              ],
              check: [
                ['a = [3, 1, 4, 1, 5, 9] (positions 1 to 6), so P = [0, 3, 4, 8, 9, 14, 23]. What is a[2] + a[3] + a[4] + a[5]?',
                  ['11', '10', '14', '19'],
                  'P[5] − P[1] = 14 − 3 = 11, matching 1 + 4 + 1 + 5. P[5] − P[2] = 10 drops a[2] (an off-by-one), 14 forgets to subtract, and 19 = P[6] − P[2] shifts both ends.'],
                ['There are n = 10⁵ numbers and q = 10⁵ range-sum queries. Roughly how many steps do prefix sums take, against summing each range directly?',
                  ['About 2 × 10⁵, against up to about 10¹⁰', 'About 10¹⁰ either way', 'About 1.7 × 10⁶, against about 10⁵', 'About 2 × 10⁵ either way'],
                  'Building P takes n steps and each query one subtraction: O(n + q). Summing each range directly costs up to n per query, O(n·q) = 10¹⁰ in the worst case.'],
                ['With S[i][j] the sum of the rectangle from (1, 1) to (i, j), which formula gives the sum of rows a..b and columns c..d?',
                  ['S[b][d] − S[a−1][d] − S[b][c−1] + S[a−1][c−1]', 'S[b][d] − S[a−1][d] − S[b][c−1]', 'S[b][d] − S[a][c]', 'S[b][d] − S[a−1][c−1]'],
                  'Subtracting the block above and the block to the left removes the top-left corner block twice, so it is added back once: inclusion–exclusion.']
              ]
            },
            {
              id: 'ioi-recursion', title: 'Recursion and backtracking',
              covers: 'Recursive functions, generating subsets and permutations, pruning, complete search',
              level: 'Included, not for task description',
              why: 'The concept of recursion is assumed knowledge (“Included, unlimited”); recursive backtracking is a core technique and usually wins the small subtasks.',
              overlap: [],
              extra: 'A recursive function solves a problem by calling itself on smaller inputs until it reaches a base case. Backtracking uses this to try every choice in turn: choose, recurse, undo. It lists all 2ⁿ subsets or all n! orderings, which is fast enough for about n ≤ 20 (2²⁰ ≈ 10⁶) or n ≤ 10 (10! ≈ 3.6 × 10⁶); pruning, abandoning a branch as soon as it cannot lead to a valid or better answer, often cuts the search dramatically. Each call uses stack memory, so very deep recursion can crash where a loop would not.',
              mins: 50,
              res: [
                ['USACO Guide: complete search with recursion', 'https://usaco.guide/bronze/complete-rec', 'Beginner'],
                ['Competitive Programmer’s Handbook (CSES), chapter 5 “Complete search”', BOOK, 'Beginner']
              ],
              practice: [
                ['CSES: Apple Division', CSES(1623)],
                ['CSES: Creating Strings', CSES(1622)],
                ['CSES: Chessboard and Queens', CSES(1624)]
              ],
              check: [
                ['Backtracking generates every subset of {1, 2, …, 15}. How many times does it reach the base case (a complete subset)?',
                  ['32,768', '15', '225', '1,307,674,368,000'],
                  'Each element is either in or out: 2¹⁵ = 32,768 subsets. 1,307,674,368,000 is 15!, the number of orderings, and 225 is 15².'],
                ['What does `f(4)` return? `int f(int n) { if (n <= 1) return 1; return f(n - 1) + f(n - 2); }`',
                  ['5', '3', '4', '8'],
                  'f(0) = f(1) = 1, f(2) = 2, f(3) = 3, f(4) = 5. The same values are recomputed again and again, so the number of calls grows exponentially; dynamic programming fixes that.'],
                ['Eight queens are placed row by row, and a partial board is abandoned as soon as two queens attack each other. Why is this far faster than trying all C(64, 8) ≈ 4.4 × 10⁹ placements?',
                  ['Whole branches are skipped, because no extension of an invalid partial board can be valid', 'It returns an approximate count instead of the exact answer', 'It stores every partial board in a table and reuses them', 'It sorts the queens first, so fewer placements are possible'],
                  'Pruning keeps the search exact (there are 92 solutions) but never explores a doomed board. One queen per row already cuts the space to 8⁸ ≈ 1.7 × 10⁷, and pruning cuts it much further.']
              ]
            },
            {
              id: 'ioi-greedy', title: 'Greedy algorithms',
              covers: 'Locally best choices, exchange arguments, interval scheduling, when greedy fails',
              level: 'Included, not for task description',
              why: 'Many tasks hide a short greedy solution, and the real skill is telling a correct greedy idea from a tempting wrong one.',
              overlap: [],
              extra: 'A greedy algorithm builds the answer step by step, always taking the choice that looks best now and never undoing it. It is usually a sort plus one pass, O(n log n), but it is only correct when you can justify it, often with an exchange argument: take any optimal answer and show the greedy choice can be swapped in without making it worse. Classic example: to attend the most non-overlapping events, repeatedly choose the event that ends earliest among those still possible. Before trusting a greedy idea, test it against brute force on many small random cases.',
              mins: 45,
              res: [
                ['USACO Guide: greedy algorithms with sorting', 'https://usaco.guide/silver/greedy-sorting', 'Beginner'],
                ['Competitive Programmer’s Handbook (CSES), chapter 6 “Greedy algorithms”', BOOK, 'Beginner']
              ],
              practice: [
                ['CSES: Movie Festival', CSES(1629)],
                ['CSES: Ferris Wheel', CSES(1090)],
                ['CSES: Missing Coin Sum', CSES(2183)]
              ],
              check: [
                ['Coins are worth 1, 3 and 4. Paying 6 by always taking the largest coin that fits uses how many coins, and what is the optimum?',
                  ['Greedy uses 3 (4 + 1 + 1); the optimum is 2 (3 + 3)', 'Both use 2 coins', 'Greedy uses 2; the optimum is 3', 'Both use 3 coins'],
                  'Largest-first is optimal for some coin systems but not for this one. The minimum number of coins in general needs dynamic programming.'],
                ['To attend as many non-overlapping events as possible, which greedy rule is provably optimal?',
                  ['Repeatedly pick the event that ends earliest among those that still fit', 'Repeatedly pick the shortest event', 'Repeatedly pick the event that starts earliest', 'Pick events in the order they are listed'],
                  'An exchange argument shows that finishing earliest leaves the most room. Shortest-first fails on [1, 5], [4, 7], [6, 10]: it takes [4, 7], which blocks both others. Earliest start fails on [0, 10], [1, 2], [3, 4].'],
                ['What does an exchange argument show about a greedy choice?',
                  ['Some optimal solution contains the greedy choice, so making it cannot lose', 'The greedy algorithm runs in O(n log n)', 'The optimal solution is unique', 'Brute force would give a different answer'],
                  'You take any optimal solution and swap its first choice for the greedy one without making it worse. Repeating the argument step by step shows the whole greedy solution is optimal.']
              ]
            }
          ]
        },
        {
          name: 'Dynamic programming', topics: [
            {
              id: 'ioi-dp-basics', title: 'Dynamic programming: the basics',
              covers: 'States, transitions and base cases; memoisation and bottom-up tables; counting and minimising',
              level: 'Included, not for task description',
              why: 'Dynamic programming is one of the most common techniques in olympiad tasks: it turns exponential brute force into polynomial time.',
              overlap: [],
              extra: 'Dynamic programming (DP) solves a problem by combining answers to smaller versions of it, storing each answer so it is computed only once. Define a state (what dp[x] means), a transition (how dp[x] is built from smaller states) and base cases. Example: if dp[x] is the fewest coins summing to x, then dp[0] = 0 and dp[x] = 1 + min of dp[x − c] over coins c ≤ x, filled for x = 1, 2, … in O(x × number of coins). Recursion with a memo table (top-down) and loops filling a table (bottom-up) give the same answers; bottom-up is usually faster in C++.',
              mins: 60,
              res: [
                ['USACO Guide: introduction to DP', 'https://usaco.guide/gold/intro-dp', 'Beginner'],
                ['CP-Algorithms: introduction to dynamic programming', 'https://cp-algorithms.com/dynamic_programming/intro-to-dp.html', 'Beginner'],
                ['Competitive Programmer’s Handbook (CSES), chapter 7 “Dynamic programming”', BOOK, 'Beginner']
              ],
              practice: [
                ['CSES: Dice Combinations', CSES(1633)],
                ['CSES: Minimizing Coins', CSES(1634)],
                ['CSES: Coin Combinations II', CSES(1636)]
              ],
              check: [
                ['Dice Combinations counts the ordered ways to reach a sum with throws of a six-sided die (1 + 3 and 3 + 1 differ). What is the count for sum 4?',
                  ['8', '5', '4', '6'],
                  'dp[0] = 1 and dp[s] = dp[s − 1] + … + dp[s − 6], ignoring negative indices, giving 1, 1, 2, 4, 8. The answer 5 counts unordered ways (the partitions of 4).'],
                ['Coins are 1, 5, 6 and 9. What is the fewest number of coins that make 11?',
                  ['2', '3', '4', '1'],
                  '5 + 6 = 11 uses 2 coins, and the DP finds it by trying every possible last coin. Largest-first greedy gives 9 + 1 + 1, which is 3 coins.'],
                ['With coins {1, 2} and target 3, Coin Combinations I counts ordered ways and Coin Combinations II unordered ways. What are the two counts?',
                  ['3 and 2', '2 and 3', '3 and 3', '2 and 2'],
                  'Ordered: 1+1+1, 1+2, 2+1. Unordered: {1, 1, 1} and {1, 2}. In code the difference is loop order: putting the loop over coins outside the loop over sums counts each combination once.']
              ]
            },
            {
              id: 'ioi-dp-classic', title: 'Dynamic programming: classic patterns',
              covers: '0/1 knapsack, longest increasing subsequence, grid paths, edit distance',
              level: 'Included, not for task description',
              why: 'Most new DP problems reduce to one of a few standard patterns, and recognising the pattern is often the whole insight.',
              overlap: [],
              extra: 'Learn these until you can write them from memory. 0/1 knapsack: dp[w] is the best value with capacity w; for each item, loop w downwards so the item is used at most once, O(n·W). Longest increasing subsequence: dp[i] is the longest one ending at position i, O(n²), or O(n log n) with binary search. Grid paths: dp[r][c] = dp[r − 1][c] + dp[r][c − 1], skipping blocked cells; edit distance and longest common subsequence use dp[i][j] over prefixes of two strings, O(n·m).',
              mins: 60,
              res: [
                ['USACO Guide: knapsack DP', 'https://usaco.guide/gold/knapsack', 'Advanced'],
                ['USACO Guide: longest increasing subsequence', 'https://usaco.guide/gold/lis', 'Advanced'],
                ['USACO Guide: paths on grids', 'https://usaco.guide/gold/paths-grids', 'Advanced']
              ],
              practice: [
                ['CSES: Book Shop (0/1 knapsack)', CSES(1158)],
                ['CSES: Grid Paths I', CSES(1638)],
                ['CSES: Edit Distance', CSES(1639)]
              ],
              check: [
                ['Items as (weight, value): (1, 1), (3, 4), (4, 5), (5, 7). Capacity 7, each item used at most once. What is the best total value?',
                  ['9', '8', '12', '17'],
                  '(3, 4) + (4, 5) fills the capacity exactly for 9. Greedy by value per unit weight takes (5, 7) then (1, 1), only 8. 12 = 7 + 5 needs weight 9, and 17 takes every item.'],
                ['What is the length of the longest strictly increasing subsequence of 3, 1, 4, 1, 5, 9, 2, 6?',
                  ['4', '3', '5', '6'],
                  'For example 1, 4, 5, 9 or 3, 4, 5, 6. The O(n²) DP gives dp = 1, 1, 2, 1, 3, 4, 2, 4 (longest ending at each position), so the maximum is 4.'],
                ['In 1D 0/1 knapsack, `for (int w = W; w >= wt[i]; w--) dp[w] = max(dp[w], dp[w - wt[i]] + val[i]);`. Why does w go downwards?',
                  ['So each item is used at most once; going upwards would reuse the item just added', 'Downward loops are faster in C++', 'To keep dp sorted for binary search', 'Because items are processed from heaviest to lightest'],
                  'Going down, dp[w − wt[i]] still holds the value from before item i. Going up, it may already include item i, which turns the code into the unbounded knapsack.']
              ]
            }
          ]
        },
        {
          name: 'Graphs and trees', topics: [
            {
              id: 'ioi-graphs', title: 'Graphs and how to store them',
              covers: 'Vertices and edges, directed and weighted graphs, adjacency lists and matrices, grids as graphs',
              level: 'Included, to be defined',
              why: 'Graphs model roads, networks, grids and dependencies in many IOI tasks; you must know the vocabulary, and each statement defines the exact kind of graph it uses.',
              overlap: [],
              extra: 'A graph is a set of vertices joined by edges, which may be directed (one-way) or weighted (a length or cost). Store it as an adjacency list, `vector<vector<int>> adj(n)`, which uses O(n + m) memory for n vertices and m edges and lets you loop over a vertex’s neighbours directly. An adjacency matrix uses O(n²) memory: fine for a few thousand vertices, impossible for n = 10⁵ (10¹⁰ cells). Many tasks hide a graph, and a common one is a grid where each open cell is a vertex joined to its four neighbours.',
              mins: 40,
              res: [
                ['USACO Guide: introduction to graphs', 'https://usaco.guide/bronze/intro-graphs', 'Beginner'],
                ['Competitive Programmer’s Handbook (CSES), chapter 11 “Basics of graphs”', BOOK, 'Beginner']
              ],
              practice: [
                ['CSES: Counting Rooms (a grid as a graph)', CSES(1192)],
                ['CSES: Building Roads', CSES(1666)]
              ],
              check: [
                ['An undirected graph has 6 vertices with degrees 3, 3, 2, 2, 1 and 1. How many edges does it have?',
                  ['6', '12', '5', '3'],
                  'Each edge adds 1 to the degree of both its ends, so the degrees sum to twice the number of edges: 12 ÷ 2 = 6 (the handshaking lemma).'],
                ['A graph has n = 10⁵ vertices and m = 2 × 10⁵ undirected edges. Which representation is practical?',
                  ['An adjacency list storing each edge twice: about 4 × 10⁵ entries', 'An adjacency matrix of `int`s, since C++ arrays can be any size', 'An adjacency matrix of bits, since 10¹⁰ bits is only about 1 MB', 'Neither, because the graph is too large to store'],
                  'A matrix has n² = 10¹⁰ cells: 40 GB as `int`s and still 1.25 × 10⁹ bytes as bits. The list needs only O(n + m) memory.'],
                ['A grid has 3 rows and 4 columns, all cells open, with moves up, down, left and right. How many edges does its graph have?',
                  ['17', '24', '12', '48'],
                  'Horizontal edges: 3 rows × 3 = 9. Vertical edges: 2 × 4 columns = 8. Total 17. 48 gives every cell four neighbours, ignoring the borders and counting each edge twice.']
              ]
            },
            {
              id: 'ioi-bfs-dfs', title: 'Breadth-first and depth-first search',
              covers: 'Visiting every reachable vertex, connected components, unweighted shortest paths, cycle detection',
              level: 'Included, not for task description',
              why: 'BFS and DFS are the first tools for any graph task and the base of most other graph algorithms.',
              overlap: [],
              extra: 'Both visit every vertex reachable from a start in O(n + m) time, marking vertices as visited so none is processed twice. BFS uses a queue and explores in layers of distance, so it finds the fewest-edge path to every vertex of an unweighted graph. DFS goes as deep as possible before backing up (by recursion or an explicit stack); it is the tool for cycle detection, topological order of a directed acyclic graph and most tree problems. Starting a new search from each unvisited vertex counts the connected components.',
              mins: 50,
              res: [
                ['USACO Guide: graph traversal', 'https://usaco.guide/silver/graph-traversal', 'Beginner'],
                ['CP-Algorithms: breadth-first search', 'https://cp-algorithms.com/graph/breadth-first-search.html', 'Advanced'],
                ['CP-Algorithms: depth-first search', 'https://cp-algorithms.com/graph/depth-first-search.html', 'Advanced']
              ],
              practice: [
                ['CSES: Labyrinth (BFS and path recovery)', CSES(1193)],
                ['CSES: Message Route', CSES(1667)],
                ['CSES: Building Teams (two-colouring)', CSES(1668)]
              ],
              check: [
                ['Which search finds the fewest-edge path from s to every vertex of an unweighted graph?',
                  ['BFS, because it visits vertices in order of distance from s', 'DFS, because it goes deepest first', 'Either, whatever order the neighbours are listed in', 'Neither: it always needs Dijkstra'],
                  'BFS processes every vertex at distance d before any at distance d + 1. DFS can reach a vertex first along a long detour. Dijkstra is only needed when edges have different weights.'],
                ['A graph has vertices 1 to 8 and edges 1–2, 2–3, 4–5 and 6–7. How many connected components does it have?',
                  ['4', '3', '5', '8'],
                  '{1, 2, 3}, {4, 5}, {6, 7} and the isolated vertex {8}. Forgetting isolated vertices gives 3.'],
                ['BFS runs on a graph with n vertices stored as an adjacency matrix. What is its running time?',
                  ['O(n²), because finding each vertex’s neighbours scans a whole row of n entries', 'O(n + m), the same as with adjacency lists', 'O(m log n)', 'O(n)'],
                  'The O(n + m) bound assumes adjacency lists. With a matrix every vertex checks all n possible neighbours, so the total is O(n²) whatever m is.']
              ]
            },
            {
              id: 'ioi-dijkstra', title: 'Shortest paths with Dijkstra',
              covers: 'Dijkstra’s algorithm with a priority queue, negative edges, Bellman–Ford and Floyd–Warshall',
              level: 'Included, not for task description',
              why: 'Weighted shortest paths are a standard building block; the syllabus names Dijkstra, Bellman–Ford and Floyd–Warshall.',
              overlap: [],
              extra: 'Dijkstra’s algorithm finds shortest distances from one source when no edge weight is negative. Keep a priority queue of (distance, vertex) pairs; repeatedly take the closest vertex not yet finished, fix its distance, and relax its edges: if dist[u] + w < dist[v], set dist[v] = dist[u] + w and push v. With a binary heap this takes O((n + m) log n). A negative edge can break it, because a distance already fixed might later shrink: use Bellman–Ford, O(n·m), instead, and for all pairs in a small graph Floyd–Warshall, O(n³).',
              mins: 60,
              res: [
                ['USACO Guide: shortest paths with non-negative edge weights', 'https://usaco.guide/gold/shortest-paths', 'Advanced'],
                ['CP-Algorithms: Dijkstra’s algorithm', 'https://cp-algorithms.com/graph/dijkstra.html', 'Advanced']
              ],
              practice: [
                ['CSES: Shortest Routes I', CSES(1671)],
                ['CSES: Shortest Routes II (Floyd–Warshall)', CSES(1672)],
                ['CSES: Flight Discount', CSES(1195)]
              ],
              check: [
                ['Directed edges: A→B 4, A→C 1, C→B 2, B→D 1, C→D 5. What is the shortest distance from A to D?',
                  ['4', '5', '6', '3'],
                  'Dijkstra fixes A = 0, then C = 1, then B = min(4, 1 + 2) = 3, then D = min(3 + 1, 1 + 5) = 4, along A→C→B→D. 5 is A→B→D and 6 is A→C→D.'],
                ['Why can Dijkstra’s algorithm give wrong answers when an edge weight is negative?',
                  ['A vertex’s distance is treated as final when it leaves the queue, but a negative edge found later could still shorten it', 'A priority queue cannot store negative numbers', 'Negative edges disconnect the graph', 'It never terminates on a graph with any negative edge'],
                  'The proof that the closest unfinished vertex is final assumes paths never get shorter as edges are added. Bellman–Ford handles negative edges and also detects negative cycles.'],
                ['There are 400 cities and you need the shortest distance between every pair (non-negative weights). Which choice fits best?',
                  ['Floyd–Warshall: n³ = 6.4 × 10⁷ simple steps', 'One BFS from city 1', 'One run of Dijkstra from city 1', 'Bellman–Ford from every city, O(n²·m)'],
                  'Floyd–Warshall answers all pairs quickly and is three short loops. One BFS or one Dijkstra gives distances from a single city only (and BFS ignores weights). Dijkstra from every city would also work.']
              ]
            },
            {
              id: 'ioi-trees-dsu', title: 'Trees and union–find',
              covers: 'Tree properties, rooting a tree, subtree sizes, union–find (DSU), Kruskal’s minimum spanning tree',
              level: 'Included, not for task description',
              why: 'Trees are “to be defined” and union–find “not for task description” in the syllabus; both appear constantly, from tree DP to connectivity queries.',
              overlap: [],
              extra: 'A tree is a connected graph with n vertices and exactly n − 1 edges, so exactly one path joins any two vertices; root it and one DFS gives every vertex’s parent, depth and subtree size in O(n), the start of tree DP. Union–find (disjoint set union, DSU) keeps disjoint sets with two operations, find (which set is x in?) and union (merge two sets); with path compression and union by size each operation takes almost constant amortised time. Kruskal’s minimum spanning tree sorts edges by weight and keeps each edge whose ends are still in different sets. These are graph trees, unrelated to the decision trees of the IOAI course.',
              mins: 60,
              res: [
                ['USACO Guide: introduction to tree algorithms', 'https://usaco.guide/silver/intro-tree', 'Beginner'],
                ['USACO Guide: disjoint set union', 'https://usaco.guide/gold/dsu', 'Advanced'],
                ['CP-Algorithms: disjoint set union', 'https://cp-algorithms.com/data_structures/disjoint_set_union.html', 'Advanced']
              ],
              practice: [
                ['CSES: Subordinates (subtree sizes)', CSES(1674)],
                ['CSES: Road Construction (DSU)', CSES(1676)],
                ['CSES: Road Reparation (Kruskal)', CSES(1675)]
              ],
              check: [
                ['A forest has 10 vertices and 3 connected components, each a tree. How many edges does it have?',
                  ['7', '9', '10', '3'],
                  'A tree with k vertices has k − 1 edges, so the forest has 10 − 3 = 7. A single tree on 10 vertices would have 9.'],
                ['Start with sets {1}, …, {6}, then union(1, 2), union(3, 4), union(2, 4), union(5, 6). How many sets remain, and are 1 and 3 in the same set?',
                  ['2 sets; 1 and 3 are together', '3 sets; 1 and 3 are apart', '2 sets; 1 and 3 are apart', '4 sets; 1 and 3 are together'],
                  'union(2, 4) joins {1, 2} and {3, 4} into {1, 2, 3, 4}; with {5, 6} that leaves 2 sets, and find(1) = find(3).'],
                ['Edges with weights: A–B 1, B–C 2, A–C 3, C–D 4, B–D 5. What is the total weight of the minimum spanning tree?',
                  ['7', '6', '8', '10'],
                  'Kruskal takes A–B (1) and B–C (2), skips A–C (3) because A and C are already connected, then takes C–D (4): 1 + 2 + 4 = 7. 6 uses the cycle edge A–C and leaves D out.']
              ]
            }
          ]
        },
        {
          name: 'Mathematics', topics: [
            {
              id: 'ioi-number-theory', title: 'Number theory basics',
              covers: 'gcd and Euclid’s algorithm, modular arithmetic, primes and the sieve, fast exponentiation',
              level: 'Included, not for task description',
              why: 'Modular addition, subtraction and multiplication are assumed knowledge (“Included, unlimited”), and Euclid’s algorithm, the sieve and fast exponentiation are listed techniques; modular division is explicitly excluded.',
              overlap: [],
              extra: 'Euclid’s algorithm uses gcd(a, b) = gcd(b, a mod b), with gcd(a, 0) = a, and takes O(log min(a, b)) steps (C++17 has `std::gcd`). When answers are huge, tasks ask for them modulo a number such as 10⁹ + 7: reduce after every addition and multiplication, because (a·b) mod m = ((a mod m)·(b mod m)) mod m, and multiply in `long long` to avoid overflow. The sieve of Eratosthenes finds all primes up to n in O(n log log n), and trial division up to √n tests one number. Fast exponentiation computes aᵇ mod m in O(log b) by repeated squaring.',
              mins: 50,
              res: [
                ['USACO Guide: divisibility', 'https://usaco.guide/gold/divisibility', 'Advanced'],
                ['USACO Guide: modular arithmetic', 'https://usaco.guide/gold/modular', 'Advanced'],
                ['CP-Algorithms: sieve of Eratosthenes', 'https://cp-algorithms.com/algebra/sieve-of-eratosthenes.html', 'Advanced']
              ],
              practice: [
                ['CSES: Exponentiation', CSES(1095)],
                ['CSES: Counting Divisors', CSES(1713)],
                ['CSES: Common Divisors', CSES(1081)]
              ],
              check: [
                ['What is gcd(252, 198)?',
                  ['18', '6', '36', '54'],
                  'Euclid: 252 mod 198 = 54, 198 mod 54 = 36, 54 mod 36 = 18, 36 mod 18 = 0, so the gcd is 18. 54 and 36 are intermediate remainders, not the answer.'],
                ['Let m = 10⁹ + 7. What is (10⁹ + 6)² mod m?',
                  ['1', '0', '10⁹ + 6', '36'],
                  '10⁹ + 6 ≡ −1 (mod m), and (−1)² = 1. In C++ the product, about 10¹⁸, fits in `long long` (limit about 9.2 × 10¹⁸) but not in `int`.'],
                ['How does the IOI syllabus classify modular division and modular inverses?',
                  ['Explicitly excluded: no task will require them', 'Included, unlimited: assumed knowledge', 'Included, to be defined in each statement', 'Outside of focus: a task may need them without warning'],
                  'The syllabus lists “Modular division and inverse elements” as excluded, while modular addition, subtraction and multiplication are “Included, unlimited”. Other contests, including some CSES problems, do use inverses.']
              ]
            },
            {
              id: 'ioi-counting', title: 'Counting and probability',
              covers: 'Sum and product rules, permutations, binomial coefficients, inclusion–exclusion, pigeonhole',
              level: 'Included, to be defined',
              why: 'Counting arguments are assumed knowledge and binomial coefficients are “to be defined”, while finite probability is only “outside of focus”: exact counting matters far more than probability.',
              overlap: ['prob', 'cond-prob', 'expected'],
              extra: 'The IOAI probability lessons cover events, conditional probability and expected value. IOI needs exact counting on top: the product rule, n! orderings, binomial coefficients C(n, k) built with Pascal’s rule C(n, k) = C(n − 1, k − 1) + C(n − 1, k) (an O(n²) table with no division, so it works under any modulus), inclusion–exclusion and the pigeonhole principle. Probability at IOI is limited to finite cases that turn into counting.',
              mins: 35,
              res: [
                ['USACO Guide: combinatorics', 'https://usaco.guide/gold/combo', 'Advanced'],
                ['Competitive Programmer’s Handbook (CSES), chapter 22 “Combinatorics”', BOOK, 'Advanced']
              ],
              practice: [
                ['CSES: Bit Strings', CSES(1617)],
                ['CSES: Two Knights', CSES(1072)],
                ['CSES: Trailing Zeros', CSES(1618)]
              ],
              check: [
                ['In how many ways can a team of 3 be chosen from 10 students?',
                  ['120', '720', '30', '1,000'],
                  'C(10, 3) = 10 × 9 × 8 ÷ 3! = 120. 720 counts ordered choices, and 1,000 = 10³ allows the same student more than once.'],
                ['How many integers from 1 to 100 are divisible by 2 or by 3?',
                  ['67', '83', '50', '33'],
                  'Inclusion–exclusion: 50 multiples of 2 plus 33 multiples of 3, minus the 16 multiples of 6 counted twice: 50 + 33 − 16 = 67.'],
                ['What is the smallest n such that any n integers must include two whose difference is divisible by 7?',
                  ['8', '7', '14', '6'],
                  'There are 7 possible remainders mod 7. With 8 integers two must share a remainder (pigeonhole), and their difference is divisible by 7. The seven integers 0, 1, …, 6 show that 7 is not enough.']
              ]
            }
          ]
        }
      ]
    },

    {
      id: 'ibo', short: 'IBO', name: 'International Biology Olympiad',
      next: 'IBO 2027, Warsaw, Poland, 18–25 July 2027',
      site: 'https://www.ibo-info.org/', syllabus: GUIDE,
      blurb: 'A biology contest for secondary-school students with theory papers and laboratory practicals that count equally. IOAI tests building AI models; IBO tests biological reasoning, data interpretation and lab skills, with statistics and bioinformatics tasks giving it a quantitative side.',
      howToStart: [
        'Read section 3.7 and Appendix 2 of the IBO Operational Guidelines (about six pages) to see what the theory and practical exams test.',
        'Work through a textbook, the free OpenStax Biology 2e or Campbell Biology, starting with cell biology and animal physiology, which together carry 45% of the theory weight.',
        'Each week, answer the matching questions from a past IBO theory paper (the 2017 and 2018 papers have solutions), timing yourself.',
        'Practise the practical skills: microscope drawings, a flower dissection, a dichotomous key and a chi-square test on counts you collect yourself.'
      ],
      weights: [
        ['Cell biology', '20%'],
        ['Plant anatomy and physiology', '15%'],
        ['Animal anatomy and physiology', '25%'],
        ['Ethology', '5%'],
        ['Genetics and evolution', '20%'],
        ['Ecology', '10%'],
        ['Biosystematics', '5%']
      ],
      weightsNote: 'Official and current: the theory-exam proportions in the IBO Operational Guidelines v7.0 (5 September 2026), section 3.7.3. The IBO also says it has no formal syllabus, so read them as guidance on emphasis. Theory and practical scores count equally in the final ranking (section 3.9.5); the practical exam and data analysis are covered in the last area below.',
      sources: [
        ['IBO Operational Guidelines v7.0, 5 September 2026: exams, theory proportions, practical skills', GUIDE],
        ['IBO rules and guidelines page (“the IBO currently has no syllabus”)', 'https://www.ibo-info.org/en/info/rules-guidelines.html'],
        ['IBO future competitions: IBO 2027 in Warsaw, 18–25 July 2027', 'https://www.ibo-info.org/en/contest/future-ibos.html'],
        ['IBO past exam papers', 'https://www.ibo-info.org/en/info/papers.html'],
        ['IBO Laboratory Health and Safety Regulations v1.0', 'https://www.ibo-info.org/files/downloads/rules/IBO%20Laboratory%20Health%20and%20Safety%20Regulations%20v1.0.pdf']
      ],
      areas: [
        {
          name: 'Cell biology', topics: [
            {
              id: 'ibo-cells', title: 'Cells, membranes and enzymes',
              covers: 'Prokaryotic and eukaryotic cells, organelles, membrane transport, osmosis, enzyme kinetics',
              level: '',
              why: 'Cell biology carries 20% of the theory weight, and membranes, ATP and enzymes come back in almost every physiology question.',
              overlap: [],
              extra: 'Prokaryotes (bacteria and archaea) have no nucleus and smaller 70S ribosomes; in eukaryotic cells, mitochondria and chloroplasts keep their own DNA and ribosomes, evidence that they began as engulfed bacteria (endosymbiosis). Membranes are phospholipid bilayers: small non-polar molecules diffuse straight through, ions need channels or carriers, water crosses fastest through aquaporins, and active transport such as the Na⁺/K⁺-ATPase (3 Na⁺ out and 2 K⁺ in per ATP) works against gradients. Enzymes lower activation energy; in Michaelis–Menten kinetics v = Vmax·[S] ÷ (Km + [S]), where Km is the substrate concentration that gives half of Vmax. A competitive inhibitor raises the apparent Km, while a non-competitive one lowers Vmax.',
              mins: 60,
              res: [
                ['OpenStax Biology 2e, chapter 4 “Cell structure” (Campbell: “A Tour of the Cell”)', OS('4-introduction'), 'Beginner'],
                ['OpenStax Biology 2e, chapter 5 “Structure and function of plasma membranes” (Campbell: “Membrane Structure and Function”)', OS('5-introduction'), 'Beginner'],
                ['OpenStax Biology 2e, section 6.5 “Enzymes”', OS('6-5-enzymes'), 'Beginner']
              ],
              practice: [
                ['IBO 2018 Theory 2: Q11 “Enzyme–coenzyme interaction” and Q15 “Enzyme reaction rate”', T18_2],
                ['IBO 2018 Theory 1: Q8 “Uncoupling drugs”', T18_1],
                ['OpenStax Biology 2e, chapter 4 review questions', OS('4-review-questions')]
              ],
              check: [
                ['An enzyme has Vmax = 100 µmol/min and Km = 2 mM. What is the reaction rate at [S] = 6 mM?',
                  ['75 µmol/min', '50 µmol/min', '25 µmol/min', '300 µmol/min'],
                  'v = Vmax·[S] ÷ (Km + [S]) = 100 × 6 ÷ (2 + 6) = 75. 50 is the rate at [S] = Km, and 300 forgets to add Km to [S] in the denominator.'],
                ['A competitive inhibitor is added to an enzyme reaction. What happens to the apparent Km and to Vmax?',
                  ['Km rises; Vmax is unchanged', 'Km is unchanged; Vmax falls', 'Both fall', 'Km falls; Vmax rises'],
                  'A competitive inhibitor competes for the active site, so more substrate is needed for half-maximal rate (higher apparent Km), but at very high [S] substrate outcompetes it and Vmax is still reached. A non-competitive inhibitor lowers Vmax instead.'],
                ['Red blood cells are placed in a solution with a higher water potential than their cytoplasm (a hypotonic solution). What happens?',
                  ['Water enters by osmosis, and the cells swell and may burst (haemolysis)', 'Water leaves, and the cells shrink (crenation)', 'Nothing, because membranes are impermeable to water', 'The cells pump the extra water out with ATP and keep their size'],
                  'Water moves from higher to lower water potential, here into the cells. Animal cells have no cell wall to resist the pressure, so they can burst; shrinking happens in a hypertonic solution.']
              ]
            },
            {
              id: 'ibo-molecular', title: 'Molecular biology and biotechnology',
              covers: 'DNA replication, transcription, translation, gene regulation, PCR, gel electrophoresis, restriction enzymes',
              level: '',
              why: 'Molecular biology and biotechnology are part of the cell biology area and dominate modern IBO theory and practical tasks.',
              overlap: [],
              extra: 'DNA is copied semi-conservatively and always built 5′→3′, so one strand is made continuously and the other in Okazaki fragments. Genes are transcribed into mRNA (in eukaryotes capped, given a poly-A tail and spliced to remove introns) and translated codon by codon from the start codon AUG; bacteria regulate genes in operons such as lac. In the lab, PCR doubles a target sequence each cycle, restriction enzymes cut at specific, often palindromic, sites, and gel electrophoresis separates DNA by size, with smaller fragments running further towards the positive electrode.',
              mins: 60,
              res: [
                ['OpenStax Biology 2e, chapter 14 “DNA structure and function” (Campbell: “The Molecular Basis of Inheritance”)', OS('14-introduction'), 'Beginner'],
                ['OpenStax Biology 2e, chapter 15 “Genes and proteins” (Campbell: “Gene Expression: From Gene to Protein”)', OS('15-introduction'), 'Beginner'],
                ['OpenStax Biology 2e, section 17.1 “Biotechnology” (Campbell: “DNA Tools and Biotechnology”)', OS('17-1-biotechnology'), 'Beginner']
              ],
              practice: [
                ['IBO 2018 Theory 1: Q9 “Restriction enzyme digestion” and Q13 “DNA polymerase III”', T18_1],
                ['IBO 2017 Theory A: section “Blueprints of life” (sequencing, replication fork, splicing, gene engineering)', T17A],
                ['IBO 2024 Practical 3: Molecular biology', PAPERS + '2024%20Kazakhstan/IBO2024%20Practical%203%20Molecular%20biology.pdf']
              ],
              check: [
                ['Ideal PCR starts from 10 copies of a double-stranded target. About how many copies are there after 20 cycles?',
                  ['About 1.0 × 10⁷', 'About 200', 'About 1.0 × 10⁶', 'About 4,000'],
                  'Each cycle doubles the copies: 10 × 2²⁰ = 10,485,760 ≈ 1.0 × 10⁷. 200 assumes linear growth, 1.0 × 10⁶ forgets the starting 10 copies, and 4,000 = 10 × 20². Real reactions level off as primers and nucleotides run out.'],
                ['A DNA template strand reads 3′-TAC GGA TTC-5′. What mRNA is transcribed from it, written 5′ to 3′?',
                  ['5′-AUG CCU AAG-3′', '5′-UAC GGA UUC-3′', '5′-GAA UCC GUA-3′', '5′-ATG CCT AAG-3′'],
                  'The mRNA is complementary and antiparallel to the template, with U in place of T, and it begins with the start codon AUG. The second option copies the template, the third is the right answer read backwards, and the last uses DNA’s T.'],
                ['A circular plasmid has three EcoRI sites. How many fragments does a complete EcoRI digest give?',
                  ['3', '4', '2', '6'],
                  'In a circle, k cuts give k fragments; the same three cuts in a linear molecule would give 4. Counting bands is a classic way to tell circular from linear DNA.']
              ]
            }
          ]
        },
        {
          name: 'Plant anatomy and physiology', topics: [
            {
              id: 'ibo-plant-transport', title: 'Plant structure, water and transport',
              covers: 'Tissues of roots, stems and leaves; water potential; transpiration; xylem and phloem; stomata',
              level: '',
              why: 'Plant anatomy and physiology carry 15% of the theory weight (with emphasis on seed plants), and water relations are a favourite source of calculation questions.',
              overlap: [],
              extra: 'Seed plants have three tissue systems: dermal, ground and vascular. Water moves from higher to lower water potential, Ψ = Ψs + Ψp (solute plus pressure potential, in MPa, with pure water at 0): from soil into the root, up dead xylem vessels and tracheids pulled by transpiration (cohesion–tension), and out through stomata. Phloem carries sugars in living sieve tubes from sources to sinks by pressure flow. Guard cells open the stomata when they take up K⁺ and water and swell; the hormone abscisic acid (ABA) closes them during drought.',
              mins: 50,
              res: [
                ['OpenStax Biology 2e, chapter 30 “Plant form and physiology” (Campbell: “Vascular Plant Structure, Growth, and Development”)', OS('30-introduction'), 'Beginner'],
                ['OpenStax Biology 2e, section 30.5 “Transport of water and solutes in plants” (Campbell: “Resource Acquisition and Transport in Vascular Plants”)', OS('30-5-transport-of-water-and-solutes-in-plants'), 'Beginner']
              ],
              practice: [
                ['IBO 2018 Theory 2: Q33 “Potassium acquisition” and Q40 “Sieve-tubes”', T18_2],
                ['IBO 2022 Practical 2: Plant anatomy and physiology (with answer key)', PAPERS + '2022%20Armenia/Practical%202.%20Plant%20anatomy%20and%20physiology%20%28Official%29%20IBO%202022%20%2B%20answer%20key.pdf'],
                ['IBO 2017 Theory B: “Air roots” and “Meristem oxygen”', T17B]
              ],
              check: [
                ['Cell A has Ψs = −0.7 MPa and Ψp = +0.3 MPa; neighbouring cell B has Ψs = −0.5 MPa and Ψp = +0.2 MPa. Which way does water move?',
                  ['From B to A, because Ψ is −0.3 MPa in B and −0.4 MPa in A', 'From A to B, because A has the higher pressure potential', 'No net movement, because both cells are turgid', 'From A to B, because A contains more solute'],
                  'Ψ = Ψs + Ψp gives −0.4 MPa for A and −0.3 MPa for B. Water moves towards the lower (more negative) water potential, so from B into A.'],
                ['Which tissue carries water from the roots to the leaves, and are its conducting cells alive at maturity?',
                  ['Xylem; its vessel elements and tracheids are dead', 'Phloem; its sieve tubes are dead', 'Xylem; its cells are alive and pump water upwards', 'Phloem; its companion cells pump water upwards'],
                  'Xylem conducting cells are dead, hollow tubes, and water is pulled up by transpiration, not pumped. Phloem sieve tubes are alive, supported by companion cells, and carry sugars.'],
                ['A plant is short of water. Which hormone closes its stomata, and how?',
                  ['Abscisic acid: guard cells lose K⁺ and water and become flaccid', 'Auxin: guard cells gain K⁺ and swell', 'Gibberellin: it thickens the leaf cuticle', 'Ethylene: it breaks down the guard cells'],
                  'ABA triggers ion efflux from the guard cells; water follows by osmosis, turgor falls and the pore closes. K⁺ uptake and swelling is what opens stomata.']
              ]
            },
            {
              id: 'ibo-photosynthesis', title: 'Photosynthesis and plant responses',
              covers: 'Light reactions, the Calvin cycle, photorespiration, C₄ and CAM plants, plant hormones and photoperiod',
              level: '',
              why: 'Photosynthesis links cell biology and plant physiology, and IBO questions often ask you to interpret gas-exchange or labelling experiments.',
              overlap: [],
              extra: 'In the thylakoids, light drives electrons from water (releasing O₂) through photosystems II and I, producing ATP and NADPH. The Calvin cycle in the stroma uses them to fix CO₂ with RuBisCO: 3 CO₂ give one G3P for 9 ATP and 6 NADPH. RuBisCO also reacts with O₂ (photorespiration), wasting energy in hot, dry conditions; C₄ plants separate CO₂ capture by PEP carboxylase and the Calvin cycle in space (mesophyll and bundle-sheath cells), and CAM plants separate them in time (night and day). Growth is coordinated by hormones (auxin, gibberellins, cytokinins, ethylene, ABA) and by light: phytochrome lets plants measure night length to time flowering.',
              mins: 50,
              res: [
                ['OpenStax Biology 2e, chapter 8 “Photosynthesis” (Campbell: “Photosynthesis”)', OS('8-introduction'), 'Beginner'],
                ['OpenStax Biology 2e, section 30.6 “Plant sensory systems and responses” (Campbell: “Plant Responses to Internal and External Signals”)', OS('30-6-plant-sensory-systems-and-responses'), 'Beginner']
              ],
              practice: [
                ['IBO 2018 Theory 1: Q30 “Photosynthesis” and Q35 “Kleptoplasty”', T18_1],
                ['IBO 2017 Theory B: “Photosynthetic oxygen”', T17B],
                ['IBO 2018 Practical: Plant systematics, anatomy and physiology', PAPERS + '2018%20Iran/IBO%202018_Practical%20Exam_Plant%20Systematics%2C%20Anatomy%20and%20Physiology.pdf']
              ],
              check: [
                ['How many ATP and NADPH does the Calvin cycle use to make one glucose molecule (two G3P)?',
                  ['18 ATP and 12 NADPH', '9 ATP and 6 NADPH', '12 ATP and 18 NADPH', '6 ATP and 6 NADPH'],
                  'One G3P needs 3 CO₂, 9 ATP and 6 NADPH; glucose needs two G3P (6 CO₂), so 18 ATP and 12 NADPH. 9 and 6 is the cost of a single G3P.'],
                ['A plant in light is given water labelled with the oxygen isotope ¹⁸O. Where does the label appear first?',
                  ['In the O₂ released', 'In glucose', 'In CO₂ released', 'In RuBP'],
                  'Photosystem II splits water, and its oxygen atoms leave as O₂. The oxygen in sugars comes from CO₂.'],
                ['What do C₄ plants gain by fixing CO₂ first with PEP carboxylase in mesophyll cells?',
                  ['They concentrate CO₂ around RuBisCO in bundle-sheath cells, reducing photorespiration in hot, dry conditions', 'They no longer need the light-dependent reactions', 'They fix CO₂ only at night to save water', 'They replace RuBisCO with a faster enzyme'],
                  'PEP carboxylase does not react with O₂, and the C₄ acid releases CO₂ next to RuBisCO, so RuBisCO fixes CO₂ rather than O₂. Fixing CO₂ at night describes CAM plants, and every C₄ plant still uses RuBisCO.']
              ]
            }
          ]
        },
        {
          name: 'Animal anatomy and physiology', topics: [
            {
              id: 'ibo-circulation', title: 'Circulation, gas exchange and the kidney',
              covers: 'Heart and vessels, haemoglobin and oxygen transport, lungs and gills, the nephron and osmoregulation',
              level: '',
              why: 'Animal anatomy and physiology is the largest area, 25% of the theory weight, with emphasis on vertebrates and especially humans.',
              overlap: [],
              extra: 'Mammals have a double circulation: the right heart pumps blood to the lungs, the left to the body, and cardiac output = heart rate × stroke volume. Haemoglobin binds O₂ cooperatively, giving an S-shaped dissociation curve; more CO₂, acid, heat or 2,3-BPG shifts it right (the Bohr effect), so active tissue receives more O₂, and fish gills extract O₂ efficiently by countercurrent exchange. In the kidney, the glomerulus filters plasma, the proximal tubule reabsorbs most of the filtrate (normally all glucose), the loop of Henle builds a salt gradient in the medulla, and ADH adds aquaporins to the collecting duct to concentrate urine. Clearance, U × V ÷ P (urine concentration × urine flow ÷ plasma concentration), equals the glomerular filtration rate for inulin, which is filtered but neither reabsorbed nor secreted.',
              mins: 60,
              res: [
                ['OpenStax Biology 2e, chapter 40 “The circulatory system” (Campbell: “Circulation and Gas Exchange”)', OS('40-introduction'), 'Beginner'],
                ['OpenStax Biology 2e, chapter 39 “The respiratory system”', OS('39-introduction'), 'Beginner'],
                ['OpenStax Biology 2e, chapter 41 “Osmotic regulation and excretion” (Campbell: “Osmoregulation and Excretion”)', OS('41-introduction'), 'Beginner']
              ],
              practice: [
                ['IBO 2017 Theory B: “Alveolar gases”, “Frank–Starling law”, “Animal nephrons” and “Renal filtration”', T17B],
                ['IBO 2018 Theory 2: Q31 “Electrocardiography”', T18_2],
                ['IBO 2024 Practical 1: Animal anatomy and physiology', PAPERS + '2024%20Kazakhstan/IBO2024%20Practical%201%20Animal%20anatomy%20and%20physiology.pdf']
              ],
              check: [
                ['Inulin is filtered but neither reabsorbed nor secreted. Urine inulin is 30 mg/mL, urine flow 1.0 mL/min and plasma inulin 0.25 mg/mL. What is the glomerular filtration rate?',
                  ['120 mL/min', '7.5 mL/min', '30 mL/min', '0.0083 mL/min'],
                  'Clearance = U × V ÷ P = 30 × 1.0 ÷ 0.25 = 120 mL/min, close to a typical human GFR. 7.5 multiplies by P instead of dividing, and 0.0083 inverts the formula.'],
                ['During exercise, muscles release CO₂ and acid. How does haemoglobin’s oxygen dissociation curve change?',
                  ['It shifts right, so haemoglobin releases more O₂ at the same partial pressure', 'It shifts left, so haemoglobin holds O₂ more tightly', 'It becomes a straight line', 'It does not change; only myoglobin responds'],
                  'This is the Bohr effect: CO₂ and H⁺ lower haemoglobin’s affinity for O₂, so active tissues get more oxygen. A left shift (higher affinity) is seen, for example, in fetal haemoglobin.'],
                ['A dehydrated person secretes more ADH. What is the effect on the kidney?',
                  ['More aquaporins in the collecting duct, so more water is reabsorbed and the urine is more concentrated', 'Less water is reabsorbed, so the urine is more dilute', 'The glomerulus stops filtering glucose', 'The loop of Henle stops pumping salt'],
                  'ADH inserts aquaporins into collecting-duct cells; water then leaves the duct by osmosis into the salty medulla built up by the loop of Henle.']
              ]
            },
            {
              id: 'ibo-nerves', title: 'Nerves, muscles and hormones',
              covers: 'Resting and action potentials, synapses, muscle contraction, endocrine control and feedback',
              level: '',
              why: 'Neurophysiology and endocrinology supply many of the data-rich animal physiology questions in IBO theory papers.',
              overlap: [],
              extra: 'A neuron’s resting potential, about −70 mV, comes from the Na⁺/K⁺ pump and K⁺ leak channels; an ion’s equilibrium potential follows the Nernst equation, E = 61.5 mV × log₁₀(out ÷ in) for a singly charged positive ion at 37 °C. At threshold, voltage-gated Na⁺ channels open (depolarisation), then inactivate while K⁺ channels open (repolarisation); the refractory period keeps the impulse moving one way, and myelin speeds it by saltatory conduction. At a chemical synapse, Ca²⁺ entry triggers neurotransmitter release, and in skeletal muscle Ca²⁺ binds troponin so that myosin heads can pull on actin, powered by ATP. Hormones are controlled mainly by negative feedback, such as insulin and glucagon holding blood glucose steady.',
              mins: 60,
              res: [
                ['OpenStax Biology 2e, section 35.2 “How neurons communicate” (Campbell: “Neurons, Synapses, and Signaling”)', OS('35-2-how-neurons-communicate'), 'Beginner'],
                ['OpenStax Biology 2e, chapter 37 “The endocrine system” (Campbell: “Hormones and the Endocrine System”)', OS('37-introduction'), 'Beginner'],
                ['OpenStax Biology 2e, chapter 38 “The musculoskeletal system”', OS('38-introduction'), 'Beginner']
              ],
              practice: [
                ['IBO 2017 Theory A: “Action potential propagation”, “Synaptic information processing” and “The pituitary gland”', T17A],
                ['IBO 2018 Theory 2: Q18 “Patch clamp” and Q21 “Menstrual cycle”', T18_2],
                ['IBO 2018 Theory 1: Q16 “Pain transmission”', T18_1]
              ],
              check: [
                ['Which event causes the rising phase of an action potential?',
                  ['Voltage-gated Na⁺ channels open and Na⁺ flows in', 'K⁺ flows in through leak channels', 'The Na⁺/K⁺ pump speeds up', 'Cl⁻ flows out of the cell'],
                  'Opening Na⁺ channels lets Na⁺ rush in down its gradient, driving the membrane towards the Na⁺ equilibrium potential. K⁺ flows out, not in, during repolarisation, and the pump is far too slow to make a spike.'],
                ['At 37 °C, K⁺ is 5 mM outside a neuron and 140 mM inside. Using E = 61.5 mV × log₁₀(out ÷ in), what is the K⁺ equilibrium potential?',
                  ['About −89 mV', 'About +89 mV', 'About −70 mV', 'About −39 mV'],
                  '61.5 × log₁₀(5 ÷ 140) = 61.5 × (−1.45) ≈ −89 mV. +89 mV inverts the ratio, −70 mV is the typical resting potential (less negative because of a small Na⁺ leak), and −39 mV uses 26.7 mV, the factor for natural logs, with log₁₀.'],
                ['In skeletal muscle, what does Ca²⁺ bind to start contraction?',
                  ['Troponin, which moves tropomyosin off the myosin-binding sites on actin', 'Myosin, which then hydrolyses ATP', 'Actin directly, which then shortens', 'Calmodulin, as in smooth muscle'],
                  'In skeletal muscle the switch is troponin–tropomyosin on the thin filament. Calmodulin is the Ca²⁺ sensor in smooth muscle, and actin filaments slide rather than shorten.']
              ]
            }
          ]
        },
        {
          name: 'Ethology', topics: [
            {
              id: 'ibo-behaviour', title: 'Behaviour: causes and learning',
              covers: 'Tinbergen’s four questions, innate behaviour, types of learning, communication',
              level: '',
              why: 'Ethology carries 5% of the theory weight, and IBO behaviour questions are usually experiments to interpret rather than facts to recall.',
              overlap: [],
              extra: 'Tinbergen’s four questions ask how a behaviour works (mechanism), how it develops in the individual (ontogeny), what it is for (adaptive value) and how it evolved (phylogeny); the first two are proximate causes, the last two ultimate. Fixed action patterns are innate sequences released by a sign stimulus and completed once started. Learning ranges from habituation (no longer responding to a harmless repeated stimulus) and imprinting (learning in a sensitive period) to classical conditioning, operant conditioning (reward and punishment) and insight. Honeybees signal the direction and distance of food with the waggle dance.',
              mins: 40,
              res: [
                ['OpenStax Biology 2e, section 45.7 “Behavioral biology: proximate and ultimate causes of behavior” (Campbell: “Animal Behavior”)', OS('45-7-behavioral-biology-proximate-and-ultimate-causes-of-behavior'), 'Beginner']
              ],
              practice: [
                ['IBO 2017 Theory A: “Drunk flies”, “Burrowing mice” and “Travelling sales-bees”', T17A],
                ['IBO 2018 Theory 2: Q50 “Animal personality”', T18_2],
                ['IBO 2023 Practical 3: Ecology and ethology', PAPERS + '2023%20United%20Arab%20Emirates/IBO2023%20Practical%203%20Ecology%20and%20ethology.pdf']
              ],
              check: [
                ['“Birds migrate south because shortening days trigger hormonal changes.” Which of Tinbergen’s questions does this answer?',
                  ['Mechanism, a proximate cause', 'Adaptive value, an ultimate cause', 'Phylogeny, an ultimate cause', 'Ontogeny, a proximate cause'],
                  'It explains how the behaviour is triggered inside the bird: a mechanism. “Because it lets them reach food in winter” would be adaptive value.'],
                ['A snail stops withdrawing into its shell after being touched harmlessly many times, yet still withdraws from a new stimulus. What is this?',
                  ['Habituation', 'Imprinting', 'Classical conditioning', 'A fixed action pattern'],
                  'Habituation is learning to ignore a repeated, harmless stimulus. The response to a new stimulus shows the animal is not simply tired or injured.'],
                ['A greylag goose rolls a displaced egg back to its nest and finishes the movement even if the egg is removed halfway. What is this?',
                  ['A fixed action pattern released by a sign stimulus', 'Operant conditioning', 'Insight learning', 'Habituation'],
                  'Lorenz and Tinbergen’s classic example: once released by the sight of the egg, the innate sequence runs to completion whatever happens to the egg.']
              ]
            },
            {
              id: 'ibo-social', title: 'Social behaviour and kin selection',
              covers: 'Altruism, Hamilton’s rule and inclusive fitness, eusociality, sexual selection, optimal foraging',
              level: '',
              why: 'Social behaviour connects ethology with evolution, and Hamilton’s rule gives IBO an easy source of quantitative questions.',
              overlap: [],
              extra: 'Altruism can evolve when it helps relatives who share the genes involved: Hamilton’s rule says an allele for helping spreads when r·B > C, where r is the relatedness, B the extra offspring gained by the recipient and C the offspring lost by the helper (r = 0.5 for full siblings, 0.25 for half-siblings, 0.125 for first cousins). In haplodiploid ants, bees and wasps, full sisters share r = 0.75, one classic explanation for their many sterile worker castes. Sexual selection, through mate choice and competition, explains costly ornaments, and optimal foraging theory predicts that animals maximise net energy gained per unit time.',
              mins: 40,
              res: [
                ['OpenStax Biology 2e, section 45.7 (altruism, mating systems, foraging) (Campbell: “Animal Behavior”)', OS('45-7-behavioral-biology-proximate-and-ultimate-causes-of-behavior'), 'Beginner']
              ],
              practice: [
                ['IBO 2017 Theory A: “Evolutionary genetics” (relatedness and Hamilton’s rule)', T17A],
                ['IBO 2018 Theory 1: Q45 “Predator evasion in Adélie penguins” and Q46 “Conditional cooperation”', T18_1],
                ['IBO 2018 Theory 2: Q41 “Evolution of sexual traits”', T18_2]
              ],
              check: [
                ['An allele makes an animal give up 1 offspring (C = 1) to help its full sibling. By Hamilton’s rule, how many extra offspring (B) must the sibling gain for the allele to spread?',
                  ['More than 2', 'More than 1', 'More than 0.5', 'More than 4'],
                  'With r = 0.5, r·B > C means B > 1 ÷ 0.5 = 2. More than 4 would be the requirement for a half-sibling (r = 0.25).'],
                ['In honeybees (haplodiploid, queen mated once), what is the relatedness between two worker sisters?',
                  ['0.75', '0.5', '0.25', '1'],
                  'Sisters get identical genes from their haploid father (contributing 0.5) and share half of their mother’s contribution (0.25): 0.5 + 0.25 = 0.75. If the queen mates with several males, many workers are half-sisters with r = 0.25.'],
                ['A peacock’s huge tail lowers its survival, yet the trait persists. What is the best explanation?',
                  ['Sexual selection: peahens prefer males with more elaborate tails', 'Kin selection: the tail helps relatives survive', 'Genetic drift in small populations', 'Group selection: the tail protects the whole flock'],
                  'A trait that costs survival can spread if it raises mating success enough. Drift cannot explain such a consistent, costly trait, and the tail gives relatives no benefit.']
              ]
            }
          ]
        },
        {
          name: 'Genetics and evolution', topics: [
            {
              id: 'ibo-genetics', title: 'Mendelian genetics, linkage and pedigrees',
              covers: 'Monohybrid and dihybrid crosses, sex linkage, epistasis, recombination and gene maps, pedigree analysis',
              level: '',
              why: 'Genetics and evolution carry 20% of the theory weight, and cross and pedigree problems are among the most reliably examined skills.',
              overlap: [],
              extra: 'Mendel’s laws: alleles segregate into gametes, and genes on different chromosomes assort independently, giving 3 : 1 and 9 : 3 : 3 : 1 ratios in the F₂. Departures from these ratios are clues: 9 : 7 or 9 : 3 : 4 point to interacting genes (epistasis), and too many parental types in a test cross point to linkage. Recombination frequency = recombinant offspring ÷ total offspring, and 1% recombination is about 1 map unit (centimorgan, cM). In pedigrees, X-linked recessive traits appear mostly in males, pass through carrier mothers and never go from father to son.',
              mins: 60,
              res: [
                ['OpenStax Biology 2e, section 12.3 “Laws of inheritance” (Campbell: “Mendel and the Gene Idea”)', OS('12-3-laws-of-inheritance'), 'Beginner'],
                ['OpenStax Biology 2e, section 13.1 “Chromosomal theory and genetic linkage” (Campbell: “The Chromosomal Basis of Inheritance”)', OS('13-1-chromosomal-theory-and-genetic-linkage'), 'Beginner']
              ],
              practice: [
                ['IBO 2018 Theory 2: Q1 “Linkage”, Q7 “Blood types” and Q16 “Pedigree analysis”', T18_2],
                ['IBO 2017 Theory A: “Fly eyes” (a linkage cross)', T17A],
                ['IBO 2017 Theory B: “Haemophilia” (a royal pedigree)', T17B]
              ],
              check: [
                ['A test cross AaBb × aabb gives offspring in phenotype classes AB 420, ab 410, Ab 90 and aB 80. How far apart are the two genes?',
                  ['17 map units', '83 map units', '8.5 map units', '34 map units'],
                  'The two large classes (AB, ab) are parental, so the genes are linked. Recombinants: 90 + 80 = 170 of 1,000, a recombination frequency of 17%, about 17 cM. 83 counts the parental classes instead.'],
                ['A dihybrid F₂ shows 9 purple : 7 white flowers. What does this ratio suggest?',
                  ['Two genes act in one pigment pathway, and being homozygous recessive at either gene blocks colour', 'The two genes are tightly linked', 'One gene with incomplete dominance', 'A gene on the X chromosome'],
                  'The 7 merges the 3 : 3 : 1 classes of 9 : 3 : 3 : 1: only plants with a dominant allele at both genes (9/16) make pigment (complementary gene action). Incomplete dominance of one gene gives 1 : 2 : 1.'],
                ['Two unaffected parents have a son with an X-linked recessive disorder. What is the probability that their next son is affected?',
                  ['1/2', '1/4', '0', '1'],
                  'The mother must be a carrier, and a son’s X comes from his mother, so each son has a 1/2 chance. 1/4 is the chance for the next child of unknown sex.']
              ]
            },
            {
              id: 'ibo-popgen', title: 'Population genetics and evolution',
              covers: 'Hardy–Weinberg equilibrium, natural selection, genetic drift, gene flow, speciation',
              level: '',
              why: 'Evolution is the other half of the genetics area, and Hardy–Weinberg calculations appear in almost every IBO.',
              overlap: [],
              extra: 'In a large, randomly mating population with no selection, mutation or migration, allele frequencies p and q (p + q = 1) stay constant and genotype frequencies are p², 2pq and q² (Hardy–Weinberg). Used backwards: if 1 person in 10,000 has a recessive disease, q = 0.01, p = 0.99 and carriers are 2pq ≈ 1.98% of people. Evolution is any change in allele frequencies: selection is adaptive, genetic drift is random and strongest in small populations (bottlenecks, founder effects), and gene flow makes populations more alike. New species arise when gene flow stops, for example by geographic separation (allopatric speciation), or abruptly through polyploidy, common in plants.',
              mins: 50,
              res: [
                ['OpenStax Biology 2e, section 19.1 “Population evolution” (Campbell: “The Evolution of Populations”)', OS('19-1-population-evolution'), 'Beginner'],
                ['OpenStax Biology 2e, chapter 18 “Evolution and the origin of species” (Campbell: “The Origin of Species”)', OS('18-introduction'), 'Beginner']
              ],
              practice: [
                ['IBO 2017 Theory A: “Industrial melanism” and “Butterfly eyespots”', T17A],
                ['IBO 2018 Theory 1: Q34 “Polyploidy in Veronica”, Q38 “Haldane’s rule” and Q39 “Selection in humans”', T18_1],
                ['OpenStax Biology 2e, chapter 19 review questions', OS('19-review-questions')]
              ],
              check: [
                ['In a population in Hardy–Weinberg equilibrium, 16% show a recessive phenotype. What fraction are heterozygous?',
                  ['0.48', '0.24', '0.36', '0.84'],
                  'q² = 0.16 gives q = 0.4 and p = 0.6, so 2pq = 0.48. 0.36 is p² (homozygous dominant), 0.84 is everyone with the dominant phenotype, and 0.24 forgets the factor 2.'],
                ['Which change is most likely due to genetic drift?',
                  ['A harmless allele is lost by chance from a population of 20 animals', 'Antibiotic resistance spreads in bacteria exposed to the drug', 'Two populations become more alike after migration between them', 'Dark peppered moths increase in soot-covered woods'],
                  'Drift is random change in allele frequencies, strongest in small populations. Resistance and dark moths are natural selection, and migration is gene flow.'],
                ['A sample has 50 AA, 20 Aa and 30 aa (100 individuals). Is it in Hardy–Weinberg proportions?',
                  ['No: p = 0.6, so about 36 : 48 : 16 is expected, and there are far too few heterozygotes', 'Yes, because the allele frequencies add up to 1', 'No: there are too many heterozygotes', 'Yes: p = 0.5, so 25 : 50 : 25 is expected'],
                  'p = (2 × 50 + 20) ÷ 200 = 0.6, giving expected counts 36, 48 and 16. A chi-square test gives χ² ≈ 34 with 1 degree of freedom, far above 3.84, so the population is not in equilibrium (inbreeding or population structure could cause this).']
              ]
            }
          ]
        },
        {
          name: 'Ecology', topics: [
            {
              id: 'ibo-populations', title: 'Population ecology',
              covers: 'Exponential and logistic growth, carrying capacity, life histories, mark–recapture, survivorship',
              level: '',
              why: 'Ecology carries 10% of the theory weight, and population questions are usually calculations on field data.',
              overlap: [],
              extra: 'Unlimited populations grow exponentially, dN/dt = rN; limited ones follow logistic growth, dN/dt = rN(K − N) ÷ K, which is fastest at N = K/2 and stops at the carrying capacity K. r-selected species breed fast with little parental care; K-selected species have few, well-protected young. Ecologists estimate population size by mark–recapture: mark M animals, later catch C, of which R are marked, and the Lincoln–Petersen estimate is N ≈ M·C ÷ R. Survivorship curves summarise when individuals die: type I late in life (humans), type II at a steady rate, type III mostly as young.',
              mins: 45,
              res: [
                ['OpenStax Biology 2e, section 45.1 “Population demography” (Campbell: “Population Ecology”)', OS('45-1-population-demography'), 'Beginner'],
                ['OpenStax Biology 2e, section 45.3 “Environmental limits to population growth”', OS('45-3-environmental-limits-to-population-growth'), 'Beginner']
              ],
              practice: [
                ['IBO 2017 Theory A: “Populations”, “Sea urchins” and “Wildcats”', T17A],
                ['IBO 2018 Theory 2: Q46 “Population growth” and Q49 “Dynamics of infectious diseases”', T18_2],
                ['OpenStax Biology 2e, chapter 45 review questions', OS('45-review-questions')]
              ],
              check: [
                ['Ecologists mark 60 voles and release them. Later they catch 80 voles, of which 12 are marked. What is the estimated population size?',
                  ['400', '16', '128', '4,800'],
                  'N ≈ M·C ÷ R = 60 × 80 ÷ 12 = 400: the marked fraction in the second catch (12/80) estimates the marked fraction of the population (60/N). 4,800 forgets to divide by R, and 128 simply adds the catches.'],
                ['A population grows logistically with r = 0.2 per year and K = 1,000. At what size does it grow fastest, and how fast?',
                  ['N = 500: 50 individuals per year', 'N = 1,000: 200 individuals per year', 'N = 500: 100 individuals per year', 'N = 250: 37.5 individuals per year'],
                  'rN(K − N) ÷ K is largest at N = K/2 = 500, giving 0.2 × 500 × 0.5 = 50 per year. At N = K growth is zero, 100 forgets the (K − N) ÷ K factor, and 37.5 is the correct rate at N = 250, which is not the maximum.'],
                ['Oysters release millions of eggs, and nearly all of the young die early. Which survivorship curve fits?',
                  ['Type III', 'Type I', 'Type II', 'None: oysters do not have a survivorship curve'],
                  'Type III means very high early mortality followed by better survival in the few that settle. Type I fits species with most deaths in old age, such as humans.']
              ]
            },
            {
              id: 'ibo-ecosystems', title: 'Communities and ecosystems',
              covers: 'Niches and competition, food webs, energy flow and productivity, nutrient cycles, diversity indices',
              level: '',
              why: 'Ecosystem questions test energy budgets, nutrient cycles and diversity measures, often from graphs and tables of field data.',
              overlap: ['entropy'],
              extra: 'Two species cannot share exactly the same niche indefinitely (competitive exclusion), so coexisting species partition resources. Energy flows one way: on average only about 10% passes from one trophic level to the next (roughly 5–20%), which keeps food chains short, while nutrients such as nitrogen and carbon cycle (nitrogen fixation, nitrification, denitrification). Net primary production = gross primary production − plant respiration. Diversity combines richness and evenness: Simpson’s D = Σ nᵢ(nᵢ − 1) ÷ (N(N − 1)) is the chance that two individuals picked at random are the same species (1 − D measures diversity), and the Shannon index H = −Σ pᵢ ln pᵢ is the entropy from the IOAI lesson, computed with natural logs.',
              mins: 45,
              res: [
                ['OpenStax Biology 2e, section 46.2 “Energy flow through ecosystems” (Campbell: “Ecosystems and Restoration Ecology”)', OS('46-2-energy-flow-through-ecosystems'), 'Beginner'],
                ['OpenStax Biology 2e, section 45.6 “Community ecology” (Campbell: “Community Ecology”)', OS('45-6-community-ecology'), 'Beginner']
              ],
              practice: [
                ['IBO 2018 Theory 1: Q42 “Trophic relationships”, Q43 “Competitive exclusion” and Q44 “Species diversity”', T18_1],
                ['IBO 2017 Theory A: “Eutrophication”', T17A],
                ['IBO 2017 Theory B: “Amazon biomass” and “Salt marshes”', T17B]
              ],
              check: [
                ['Producers fix 20,000 kJ m⁻² yr⁻¹. With 10% transfer between levels, how much energy reaches the tertiary consumers?',
                  ['20 kJ m⁻² yr⁻¹', '200 kJ m⁻² yr⁻¹', '2 kJ m⁻² yr⁻¹', '2,000 kJ m⁻² yr⁻¹'],
                  'Producers → primary (2,000) → secondary (200) → tertiary (20). Tertiary consumers are three transfers from the producers.'],
                ['A sample has 10 individuals of species A, 5 of B and 5 of C. Using Simpson’s D = Σ n(n − 1) ÷ (N(N − 1)), what is 1 − D?',
                  ['0.66', '0.34', '0.63', '0.38'],
                  'D = (10 × 9 + 5 × 4 + 5 × 4) ÷ (20 × 19) = 130 ÷ 380 ≈ 0.34, so 1 − D ≈ 0.66. 0.63 uses the with-replacement version 1 − Σp² = 1 − 0.375, and 0.38 is Σp² itself; always use the formula the question gives.'],
                ['Which process returns nitrogen from the soil to the atmosphere?',
                  ['Denitrification by anaerobic bacteria', 'Nitrogen fixation by Rhizobium', 'Nitrification by Nitrosomonas', 'Ammonification by decomposers'],
                  'Denitrifying bacteria reduce nitrate to N₂ gas in waterlogged, low-oxygen soil. Fixation does the reverse, and nitrification and ammonification keep nitrogen in the soil.']
              ]
            }
          ]
        },
        {
          name: 'Biosystematics', topics: [
            {
              id: 'ibo-classification', title: 'Classification and the tree of life',
              covers: 'The three domains, major groups of organisms, scientific names, dichotomous keys',
              level: '',
              why: 'Biosystematics carries 5% of the theory weight, and identification with keys is a regular practical task.',
              overlap: [],
              extra: 'Life is grouped into three domains: Bacteria, Archaea and Eukarya. Archaea look like bacteria but differ in their chemistry: their membrane lipids are ether-linked and their cell walls lack peptidoglycan. Eukaryotes include the protists (a convenient grouping, not a single lineage), fungi (chitin walls, feeding by absorption), plants and animals, and each species has a two-part Latin name, genus then species, as in Homo sapiens; the IBO guidelines say knowing scientific names should never be needed to answer a question. Practical tasks often ask you to use or build a dichotomous key, in which each step splits the remaining organisms by one visible feature.',
              mins: 45,
              res: [
                ['OpenStax Biology 2e, section 20.1 “Organizing life on Earth”', OS('20-1-organizing-life-on-earth'), 'Beginner'],
                ['OpenStax Biology 2e, chapter 27 “Introduction to animal diversity”', OS('27-introduction'), 'Beginner'],
                ['IBO Operational Guidelines, Appendix 2 III.F “Taxonomic methods”', GUIDE, 'Official']
              ],
              practice: [
                ['IBO 2018 Theory 2: Q29 “Metazoa taxonomy” and Q35 “Plant taxonomy”', T18_2],
                ['IBO 2022 Practical 1: Animal systematics and anatomy (with answer key)', PAPERS + '2022%20Armenia/Practical%201.%20Animal%20systematics%20and%20anatomy%20%28Official%29%20IBO%202022%20%2B%20answer%20key.pdf']
              ],
              check: [
                ['Which features separate Archaea from Bacteria?',
                  ['Ether-linked membrane lipids and cell walls without peptidoglycan', 'Archaea have a nucleus', 'Archaea have no ribosomes', 'Archaea live only in extreme habitats'],
                  'Both are prokaryotes with 70S ribosomes and no nucleus. Many archaea live in ordinary soils and oceans; extreme habitats are just where they were first noticed.'],
                ['A dichotomous key separates 12 species, one at each end point. How many couplets (two-way choices) does it contain?',
                  ['11', '12', '6', '24'],
                  'Each couplet splits one group into two, adding one end point. Starting from a single group, reaching 12 end points takes 12 − 1 = 11 splits.'],
                ['Which pair of features places an organism among the fungi?',
                  ['Cell walls containing chitin and absorptive heterotrophic feeding', 'Cellulose cell walls and photosynthesis', 'No cell wall and feeding by ingestion', 'Peptidoglycan cell walls and no nucleus'],
                  'Fungi digest food outside their bodies and absorb it, and their walls contain chitin. The other options describe plants, animals and bacteria.']
              ]
            },
            {
              id: 'ibo-phylogenetics', title: 'Phylogenetic trees and cladistics',
              covers: 'Reading trees, clades, monophyletic and paraphyletic groups, shared derived characters, gene trees',
              level: '',
              why: 'Tree reading appears across theory and bioinformatics tasks, and since 2026 the IBO skills list names interpreting phylogenetic trees and sequence alignments.',
              overlap: ['clustering'],
              extra: 'The IOAI clustering lesson builds trees from similarity (hierarchical clustering), and some tree methods such as UPGMA work exactly that way, but phylogenetics asks about ancestry, not just similarity. Read a tree by its branch points: two taxa are most closely related if they share the most recent common ancestor, and rotating branches changes nothing. A monophyletic group (clade) is an ancestor and all its descendants; a paraphyletic group leaves some descendants out, like traditional “reptiles” without birds. Cladistics groups taxa by shared derived characters (synapomorphies), not by shared ancestral ones, and maximum parsimony prefers the tree with the fewest character changes. In gene trees, orthologues are genes in different species separated by speciation, and paralogues are copies separated by gene duplication; the IBO does not require tree-building algorithms.',
              mins: 50,
              res: [
                ['Understanding Evolution (UC Berkeley): phylogenetic systematics', 'https://evolution.berkeley.edu/phylogenetic-systematics/', 'Beginner'],
                ['OpenStax Biology 2e, section 20.2 “Determining evolutionary relationships” (Campbell: “Phylogeny and the Tree of Life”)', OS('20-2-determining-evolutionary-relationships'), 'Beginner'],
                ['IBO Operational Guidelines, Appendix 2 VII “Bioinformatics methods”', GUIDE, 'Official']
              ],
              practice: [
                ['IBO 2018 Theory 1: Q24 and Q25 (phylogenetic position) and Q26 “Flight apparatus of birds and bats”', T18_1],
                ['IBO 2018 Theory 2: Q36 “Plant phylogenetics”', T18_2],
                ['IBO 2023 Practical 2: Bioinformatics', PAPERS + '2023%20United%20Arab%20Emirates/IBO2023%20Practical%202%20Bioinformatics.pdf']
              ],
              check: [
                ['Birds evolved from within the reptiles. A group “reptiles” containing crocodiles, lizards and turtles but not birds is…',
                  ['Paraphyletic', 'Monophyletic', 'Polyphyletic', 'A clade'],
                  'It contains the common ancestor but leaves out some of its descendants (birds), so it is paraphyletic. A clade, or monophyletic group, would have to include birds.'],
                ['Which character supports grouping humans with dogs rather than with lizards?',
                  ['Hair, a shared derived character of mammals', 'A backbone, shared by all three', 'Four limbs, shared by all three', 'Lungs, shared by all three'],
                  'Only shared derived characters (synapomorphies) define a clade. Backbones, limbs and lungs are shared ancestral characters here, so they cannot separate dogs from lizards.'],
                ['Two genes in the same species arose from a gene duplication. What are they called?',
                  ['Paralogues', 'Orthologues', 'Analogues', 'Alleles'],
                  'Duplication within a lineage gives paralogues; the same gene in two species separated by speciation gives orthologues. Alleles are versions of one gene at one locus, and analogous structures evolved independently.']
              ]
            }
          ]
        },
        {
          name: 'Practical skills and data analysis', topics: [
            {
              id: 'ibo-biostats', title: 'Biostatistics for IBO',
              covers: 'Standard error, the chi-square test, the t-test, testing Hardy–Weinberg and Mendelian ratios',
              level: '',
              why: 'The IBO skills list names mean, median, variance, standard deviation, standard error, the t-test and the chi-square test, and data analysis runs through both theory and practical tasks.',
              overlap: ['mean-median', 'var-sd', 'normal', 'cond-prob'],
              extra: 'The IOAI lessons cover mean, median, variance, standard deviation, the normal distribution and conditional probability. IBO adds hypothesis tests on biological data. The standard error of a mean, SE = s ÷ √n, says how precisely the sample mean is known. The chi-square test compares observed counts with those expected under a hypothesis (a 3 : 1 ratio, Hardy–Weinberg proportions): χ² = Σ (O − E)² ÷ E, with degrees of freedom = number of classes − 1, minus one more for each parameter estimated from the data; if χ² exceeds the critical value (3.84 for 1 degree of freedom, 5.99 for 2, at p = 0.05), reject the hypothesis. The t-test asks whether two means differ by more than their standard errors would explain.',
              mins: 50,
              res: [
                ['OpenStax Introductory Statistics 2e, section 11.2 “Goodness-of-fit test”', 'https://openstax.org/books/introductory-statistics-2e/pages/11-2-goodness-of-fit-test', 'Beginner'],
                ['IBO Operational Guidelines, Appendix 2 VI “Statistical methods”', GUIDE, 'Official']
              ],
              practice: [
                ['IBO 2018 Theory 1: Q2 “DNA barcoding” (means and standard errors)', T18_1],
                ['IBO 2018 Theory 2: Q19 “Memory performance” (reading significance)', T18_2],
                ['OpenStax Introductory Statistics 2e, chapter 11 “The chi-square distribution”', 'https://openstax.org/books/introductory-statistics-2e/pages/11-introduction']
              ],
              check: [
                ['An F₂ of 400 plants has 290 tall and 110 short. Test the hypothesis of a 3 : 1 ratio at p = 0.05.',
                  ['χ² ≈ 1.33 with 1 degree of freedom, below 3.84, so the 3 : 1 hypothesis is not rejected', 'χ² ≈ 1.33 with 2 degrees of freedom, so the hypothesis is rejected', 'χ² = 20, so the hypothesis is rejected', 'χ² ≈ 1.33, which proves the ratio is exactly 3 : 1'],
                  'Expected 300 and 100: χ² = 10² ÷ 300 + 10² ÷ 100 ≈ 0.33 + 1 = 1.33, with 2 classes − 1 = 1 degree of freedom. 20 is just the total deviation, and a test can fail to reject a hypothesis but never proves it.'],
                ['Ten leaves have a mean length of 50 mm and a standard deviation of 8 mm. What is the standard error of the mean?',
                  ['About 2.5 mm', '0.8 mm', '8 mm', '25 mm'],
                  'SE = s ÷ √n = 8 ÷ √10 ≈ 2.53 mm. 0.8 divides by n instead of √n, and 8 mm is the spread of individual leaves, not the precision of the mean.'],
                ['You test whether counts of AA, Aa and aa fit Hardy–Weinberg proportions, estimating p from the same data. How many degrees of freedom does the chi-square test have?',
                  ['1', '2', '3', '0'],
                  'Three classes give 3 − 1 = 2, and estimating p from the data removes one more, leaving 1. Using 2 makes the test too lenient.']
              ]
            },
            {
              id: 'ibo-practical', title: 'The practical exam',
              covers: 'Microscopy and biological drawing, dissection, lab techniques, experimental design',
              level: '',
              why: 'The practical exams count as much as the theory exams, and they reward hands-on skills that reading alone does not build.',
              overlap: [],
              extra: 'The practical tasks test laboratory methods: microscopy (objectives up to 45× in the guidelines) with accurate drawings, dissection of invertebrates, fish and food-animal organs, and of flowers (writing a floral formula), staining and slide preparation, chromatography, light absorbance measurements, titration, gel electrophoresis and micropipetting. Every practical also tests science process skills: forming a hypothesis, identifying and controlling variables, including controls and replicates, and recording results with sensible precision. The host announces the general practical topics at least a year ahead, and recent IBOs (2022, 2023 and 2024) each included a bioinformatics practical.',
              mins: 50,
              res: [
                ['IBO Operational Guidelines, section 3.7.2 and Appendix 2 “List of practical skills”', GUIDE, 'Official'],
                ['IBO Laboratory Health and Safety Regulations v1.0', 'https://www.ibo-info.org/files/downloads/rules/IBO%20Laboratory%20Health%20and%20Safety%20Regulations%20v1.0.pdf', 'Official']
              ],
              practice: [
                ['IBO 2018 Practical: Plant systematics, anatomy and physiology', PAPERS + '2018%20Iran/IBO%202018_Practical%20Exam_Plant%20Systematics%2C%20Anatomy%20and%20Physiology.pdf'],
                ['IBO 2022 Practical 1: Animal systematics and anatomy (with answer key)', PAPERS + '2022%20Armenia/Practical%201.%20Animal%20systematics%20and%20anatomy%20%28Official%29%20IBO%202022%20%2B%20answer%20key.pdf'],
                ['IBO 2024 Practical 2: Biochemistry', PAPERS + '2024%20Kazakhstan/IBO2024%20Practical%202%20Biochemistry.pdf']
              ],
              check: [
                ['With a ×10 eyepiece and a ×40 objective, you draw a cell that is 50 µm long as a 40 mm image. What is the magnification of your drawing?',
                  ['×800', '×400', '×80', '×8,000'],
                  'Magnification = image size ÷ actual size = 40,000 µm ÷ 50 µm = 800. ×400 is the microscope’s magnification, which is not the drawing’s; always convert both lengths to the same unit first.'],
                ['You test whether light intensity affects the rate of oxygen release by pondweed. Which is a controlled variable?',
                  ['Water temperature', 'Light intensity', 'Rate of oxygen release', 'Number of bubbles counted per minute'],
                  'Light intensity is the independent variable and the oxygen release (measured as bubbles per minute) is the dependent variable. Temperature also changes the rate, so it must be kept constant.'],
                ['Which test detects reducing sugars such as glucose?',
                  ['Fehling’s test: a brick-red precipitate on heating', 'Iodine in potassium iodide: a blue-black colour', 'Biuret test: a purple colour', 'Emulsion test with ethanol: a white cloudiness'],
                  'Fehling’s (or Benedict’s) reagent is reduced by reducing sugars to red copper(I) oxide. Iodine detects starch, biuret detects protein and the emulsion test detects lipids.']
              ]
            }
          ]
        }
      ]
    }
  ];
})();
