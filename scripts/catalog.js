// 大分类显示在顶栏，小分类显示在当前页面的侧栏。没有教程正文的主题只作为目录名称。
const t = (id, title) => [id, title];

export const groups = [
  ['算法基础', 'layers', [
    t('complexity', '时间与空间复杂度'),
    t('enumeration', '枚举与模拟'), t('sort', '排序'), t('binary-search', '二分查找'),
    t('prefix-sum', '前缀和与差分'), t('two-pointers', '双指针'), t('sliding-window', '滑动窗口'), t('recursion', '递归'), t('divide', '分治'),
    t('greedy', '贪心'), t('discretization', '离散化'), t('randomization', '随机化'), t('inclusion-exclusion', '容斥原理'),
    t('bitwise', '位运算'), t('binary-lifting', '倍增'), t('ternary-search', '三分法'), t('binary-answer', '二分答案'),
    t('merge-sort', '归并排序与逆序对'), t('parallel-binary-search', '整体二分'), t('cdq', 'CDQ 分治')
  ]],
  ['数据结构', 'boxes', [
    t('stack', '栈与队列'), t('deque', '双端队列'), t('monotone-stack', '单调栈'), t('monotone-queue', '单调队列'), t('linked-list', '链表'),
    t('heap', '堆与优先队列'), t('dsu', '并查集'), t('fenwick', '树状数组'), t('segment-tree', '线段树'), t('segment-tree-beats', '吉司机线段树'),
    t('segment-tree-divide', '线段树分治'), t('li-chao', '李超线段树'), t('segment-merge', '线段树合并与分裂'),
    t('sparse-table', 'ST 表'), t('cartesian-tree', '笛卡尔树'), t('treap', 'Treap'), t('splay', 'Splay'), t('binary-trie', '01 字典树'),
    t('persistent', '可持久化数据结构'), t('hash-table', '哈希表'), t('block-decomposition', '分块'), t('mo-algorithm', '莫队算法'), t('dsu-on-tree', '树上启发式合并'), t('hld-advanced', '树链剖分进阶'),
    t('lct', 'Link-Cut Tree'), t('hld', '树链剖分'), t('persistent-segment', '主席树'), t('mergeable-heap', '可并堆'),
    t('rollback-dsu', '可撤销并查集'), t('weighted-dsu', '带权并查集'), t('bitset', '位集与 bitset'), t('odt', '珂朵莉树')
  ]],
  ['动态规划', 'network', [
    t('dp', '状态与转移'), t('knapsack', '背包问题'), t('lis', '最长上升子序列'), t('lcs', '最长公共子序列'),
    t('interval-dp', '区间 DP'), t('tree-dp', '树形 DP'), t('dag-dp', 'DAG 上的 DP'), t('digit-dp', '数位 DP'),
    t('bitmask-dp', '状压 DP'), t('probability-dp', '概率与期望 DP'), t('monotone-queue-dp', '单调队列优化 DP'),
    t('convex-hull-trick', '斜率优化'), t('divide-conquer-dp', '分治优化 DP'), t('knuth-optimization', '四边形不等式与 Knuth 优化'), t('cdq-dp', 'CDQ 分治优化'),
    t('linear-dp', '线性 DP'), t('rerooting', '换根 DP'), t('profile-dp', '插头 DP'), t('sos-dp', '高维前缀和与 SOS DP'), t('wqs', 'WQS 二分')
  ]],
  ['搜索', 'scan-search', [
    t('dfs', '深度优先搜索'), t('bfs', '广度优先搜索'), t('backtracking', '回溯'), t('flood-fill', '洪水填充'),
    t('bidirectional-search', '双向搜索'), t('ida-star', 'IDA*'), t('a-star', 'A*'), t('meet-in-middle', '折半搜索'), t('pruning', '搜索剪枝')
  ]],
  ['图论', 'waypoints', [
    t('graph', '图的存储与遍历'), t('topological-sort', '拓扑排序'), t('scc', '强连通分量'), t('two-sat', '2-SAT'),
    t('path', '最短路'), t('difference-constraints', '差分约束'), t('mst', '最小生成树'), t('bipartite', '二分图'),
    t('matching', '二分图匹配'), t('flow', '网络流'), t('min-cost-flow', '最小费用最大流'), t('cut', '割与最小割'),
    t('bridge', '割点、桥与双连通分量'), t('euler', '欧拉图'), t('tree-diameter', '树的直径'), t('centroid', '点分治'),
    t('virtual-tree', '虚树'), t('functional-graph', '基环树与函数图'), t('tree-hash', '树哈希'), t('lca', '最近公共祖先（LCA）'),
    t('dfs-order', 'DFS 序与欧拉序'), t('tree-difference', '树上差分'), t('tree-difference-advanced', '树上差分进阶'), t('centroid-node', '树的重心'), t('point-tree', '点分树'),
    t('dijkstra', 'Dijkstra 算法'), t('bellman-ford', 'Bellman–Ford 与 SPFA'), t('floyd', 'Floyd 算法'), t('zero-one-bfs', '0-1 BFS'),
    t('kruskal', 'Kruskal 与 Prim'), t('kruskal-tree', 'Kruskal 重构树'), t('dinic', 'Dinic 算法'), t('hungarian', '匈牙利算法'), t('blossom', '带花树算法')
  ]],
  ['字符串', 'case-sensitive', [
    t('kmp', '字符串匹配与 KMP'), t('z-function', 'Z 函数'), t('trie', '字典树'), t('ac-automaton', 'AC 自动机（Aho–Corasick）'),
    t('rolling-hash', '字符串哈希'), t('sam', '后缀自动机'),
    t('suffix-array', '后缀数组与 LCP'), t('manacher', 'Manacher'), t('palindromic-tree', '回文自动机'),
    t('minimal-rotation', '最小表示法'), t('lyndon', 'Lyndon 分解')
  ]],
  ['数学', 'sigma', [
    t('gcd', '最大公约数'), t('exgcd', '扩展欧几里得与线性丢番图方程'), t('fast-power', '快速幂'), t('mod-inverse', '模运算与逆元'),
    t('sieve', '素数筛法'), t('factorization', '质因数分解'), t('euler-totient', '欧拉函数'), t('mobius', '莫比乌斯函数'),
    t('crt', '中国剩余定理'), t('combination', '排列与组合'), t('lucas', 'Lucas 定理'), t('matrix', '矩阵快速幂'),
    t('polynomial', '多项式'), t('fft', '快速傅里叶变换（FFT）'), t('ntt', '数论变换（NTT）'), t('gaussian', '高斯消元'), t('game-theory', '组合博弈'),
    t('linear-basis', '异或线性基'), t('harmonic', '数论分块'), t('du-sieve', '杜教筛'),
    t('catalan', '卡特兰数'), t('stirling', '斯特林数'), t('generating-function', '生成函数'), t('probability', '概率与期望'),
    t('fwt', '快速沃尔什变换（FWT）'), t('lagrange', '拉格朗日插值'), t('sg', 'SG 函数与 Nim 游戏')
  ]],
  ['计算几何', 'ruler', [
    t('geometry-basic', '基础几何'), t('cross-product', '叉积与方向'), t('convex-hull', '凸包'), t('rotating-calipers', '旋转卡壳'),
    t('half-plane', '半平面交'), t('closest-pair', '最近点对'), t('circle', '圆与直线'), t('pick-theorem', '皮克定理')
  ]]
];

// 难度以掌握正文主算法所需的知识和推理为准，不按练习题的最高难度定级。
export const levels = [
  { name: '入门', description: '能跟踪数组和循环，理解枚举范围或区间端点怎样变化。' },
  { name: '基础', description: '能掌握一种新的基本操作规则，跟踪直线执行或单次调用的状态。' },
  { name: '提高', description: '能用已有基本操作组织查找、遍历或拆分，并处理常见边界。' },
  { name: '综合', description: '能说明一套状态、选择或查询规则为何正确，并独立组合基础操作。' },
  { name: '进阶', description: '能综合若干基础算法或数据结构，推导状态、转移、顺序或选取条件。' },
  { name: '深入', description: '能推导相互依赖的状态或操作，独立写对回退、下传、试跳等容易出错的细节。' },
  { name: '高阶', description: '能综合多种方法并维护多层约束，例如递归分组时同时保持计数、顺序和剩余名次。' },
  { name: '专题', description: '能独立推导抽象结构的多步构造，或证明整串操作的均摊开销。' }
];

export function difficulty(name) {
  const i = levels.findIndex(level => level.name === name);
  if (i < 0) throw Error(`未定义的教程难度：${name}`);
  return { ...levels[i], rank: i + 1, label: `L${i + 1} ${name}` };
}

export const pages = [
  { id: 'complexity', file: 'complexity.html', section: '算法基础', title: '时间与空间复杂度', english: 'Time and Space Complexity', level: '入门', prereq: '循环、数组', time: 19, tags: '时间 空间 复杂度 大 O 循环 调用栈', summary: '从执行次数和同时占用的空间估算算法开销，比较顺序、嵌套和每轮减半的循环。', tip: '空间复杂度看同时占用的最大空间，不是程序累计申请的空间。' },
  { id: 'enumeration', file: 'enumeration.html', section: '算法基础', title: '枚举与模拟', english: 'Enumeration and Simulation', level: '入门', prereq: '数组、循环、条件判断', time: 20, tags: '枚举 模拟 数对 状态 计数', summary: '枚举所有候选并判断条件，或按题意逐步更新状态，得到过程结束时的结果。', tip: '枚举先确定每种候选出现一次；模拟先确定同一步内的更新顺序。' },
  { id: 'binary-search', file: 'binary-search.html', section: '算法基础', title: '二分查找', english: 'Binary Search', level: '入门', prereq: '数组、循环', time: 11, tags: 'Binary Search 折半查找 有序数组', summary: '在有序数组中查找目标值，并用二分查找确定它的插入位置。', tip: '更新区间端点时，先判断中间元素是否还可能是答案。' },
  { id: 'recursion', file: 'recursion.html', section: '算法基础', title: '递归', english: 'Recursion', level: '基础', prereq: '函数、数组', time: 18, tags: '递归 函数 调用栈 终止条件 递归深度', summary: '把问题交给规模更小的同类调用，写出终止条件，并跟踪函数返回时怎样得到答案。', tip: '检查每次调用是否缩小了规模，以及最小规模是否无需再次调用。' },
  { id: 'prefix-sum', file: 'prefix-sum.html', section: '算法基础', title: '前缀和与差分', english: 'Prefix Sum and Difference', level: '基础', prereq: '数组、循环', time: 14, tags: '区间和 前缀和 差分 数组 二维前缀和', summary: '用前缀和快速查询区间和，用差分记录多次区间加法。', tip: '计算区间 [l, r] 的和时，应减去前 l − 1 项的和，保留第 l 项。' },
  { id: 'stack', file: 'stack.html', section: '数据结构', title: '栈与队列', english: 'Stack and Queue', level: '基础', prereq: '数组、循环', time: 23, tags: '栈 队列 先进先出 后进先出 后缀表达式 约瑟夫', summary: '比较后进先出与先进先出的取出顺序，用数组实现栈和队列。', tip: '先想新加入与最早加入的元素，哪一个应该先被取出。' },
  { id: 'sort', file: 'sort.html', section: '算法基础', title: '排序', english: 'Sorting', level: '基础', prereq: '数组、循环', time: 22, tags: '排序 插入排序 选择排序 冒泡排序 比较 稳定性 sort', summary: '比较常见排序方法，按指定顺序排列元素，并判断同键元素是否需要保留原顺序。', tip: '先确定比较哪些字段；相等的元素是否要保留原顺序，取决于题意。' },
  { id: 'bitwise', file: 'bitwise.html', section: '算法基础', title: '位运算', english: 'Bitwise Operations', level: '基础', prereq: '二进制、整数类型', time: 21, tags: '位运算 二进制 按位与 按位或 异或 取反 移位 掩码', summary: '逐位计算整数，用一个整数记录若干开关，并检查移位次数与整数类型。', tip: '构造掩码时用无符号整数，并保证移位次数小于类型位宽。' },
  { id: 'gcd', file: 'gcd.html', section: '数学', title: '最大公约数', english: 'Greatest Common Divisor', level: '基础', prereq: '整数除法、余数', time: 19, tags: '最大公约数 GCD 欧几里得算法 辗转相除 最小公倍数', summary: '用余数保持公约数不变，计算最大公约数并处理最小公倍数相关的题目。', tip: '用余数替换时先检查除数是否为零；算最小公倍数时先除后乘。' },
  { id: 'two-pointers', file: 'two-pointers.html', section: '算法基础', title: '双指针', english: 'Two Pointers', level: '提高', prereq: '数组、循环、排序', time: 13, tags: '双指针 有序数组 对撞指针 同向指针 数对', summary: '在有序数组中查找和为给定值的两个数，并统计差为给定值的数对。', tip: '每次移动指针前，先确定这一步会排除哪些数对，以及它们为什么不可能满足条件。' },
  { id: 'graph', file: 'graph.html', section: '图论', title: '图的存储与遍历', english: 'Graph Representation and Traversal', level: '提高', prereq: '数组、循环、排序', time: 22, tags: '图论 有向图 无向图 带权图 边表 邻接矩阵 邻接表 链式前向星 图遍历', summary: '比较边表、邻接矩阵和邻接表，并在同一张图上对照两种遍历顺序。', tip: '先想主要操作是逐边处理、判断两点间有无边，还是枚举邻居。' },
  { id: 'bfs', file: 'bfs.html', section: '搜索', title: '广度优先搜索', english: 'Breadth-First Search', level: '提高', prereq: '数组、循环；网格示例用到二维数组', time: 24, tags: 'BFS 广度优先搜索 队列 图遍历 邻接表 连通分量 无权最短路 路径还原 最短路计数 网格', summary: '用队列分层遍历图，判断哪些点可达、求无权最短路，并把同一方法用于网格。', tip: '第一次发现一个点就记录距离和来路，再将它入队。' },
  { id: 'dfs', file: 'dfs.html', section: '搜索', title: '深度优先搜索', english: 'Depth-First Search', level: '提高', prereq: '数组、递归、图的存储', time: 23, tags: 'DFS 深度优先搜索 递归 调用栈 进入序 退出序 连通分量 反图', summary: '沿未访问的分支深入，走不通再回退；用递归记录进入和退出的顺序。', tip: '进入顶点时就标记它；递归返回后，从刚才那条边的下一条继续扫描。' },
  { id: 'deque', file: 'deque.html', section: '数据结构', title: '双端队列', english: 'Deque', level: '提高', prereq: '数组、栈与队列', time: 19, tags: '双端队列 deque 环形数组 循环队列 字符串反转', summary: '用环形数组维护两端的插入和删除，并在字符串反转时交换两端的含义。', tip: '头下标和当前长度一起确定两端，也能区分队空与队满。' },
  { id: 'discretization', file: 'discretization.html', section: '算法基础', title: '离散化', english: 'Coordinate Compression', level: '提高', prereq: '排序、二分查找', time: 19, tags: '离散化 坐标压缩 排名 去重 值域', summary: '把分散的数值映射到连续编号，保留大小与相等关系。', tip: '相同值分配相同编号；编号之差不等于原数值之差。' },
  { id: 'divide', file: 'divide.html', section: '算法基础', title: '分治', english: 'Divide and Conquer', level: '提高', prereq: '递归、数组', time: 21, tags: '分治 递归 子问题 合并', summary: '分解问题、递归求解各部分，再按原问题的要求合并结果。', tip: '合并前检查是否有跨过分界的候选，不能只比较两半各自的答案。' },
  { id: 'linked-list', file: 'linked-list.html', section: '数据结构', title: '链表', english: 'Linked List', level: '提高', prereq: '数组、循环', time: 23, tags: '链表 单链表 双向链表 前驱 后继 哨兵', summary: '用结点编号记录相邻关系，在已知位置插入和删除，并比较单向与双向链表。', tip: '改链接之前先保存还要用到的邻居编号。' },
  { id: 'flood-fill', file: 'flood-fill.html', section: '搜索', title: '洪水填充', english: 'Flood Fill', level: '提高', prereq: '二维数组、广度优先搜索', time: 21, tags: '洪水填充 连通块 四邻接 八邻接 边界 填涂', summary: '按相邻规则找出连通的格子，统计连通块，或识别与边界相隔的区域。', tip: '先确定题目是否允许走对角线，再确定哪些格子可以进入。' },
  { id: 'trie', file: 'trie.html', section: '字符串', title: '字典树', english: 'Trie', level: '提高', prereq: '数组、字符串', time: 22, tags: '字典树 Trie 前缀 字符串 查找', summary: '用同一条路径保存共同前缀，区分完整单词和前缀，并处理重复查询。', tip: '沿完整路径走到底，只说明前缀存在；还要检查终点是否记录了单词。' },
  { id: 'fast-power', file: 'fast-power.html', section: '数学', title: '快速幂', english: 'Binary Exponentiation', level: '提高', prereq: '整数运算、位运算', time: 20, tags: '快速幂 二进制 指数 模运算', summary: '用指数的二进制表示减少乘法次数，计算整数幂或它的余数。', tip: '每次只处理指数的最低位，再将底数平方。' },
  { id: 'sparse-table', file: 'sparse-table.html', section: '数据结构', title: 'ST 表', english: 'Sparse Table', level: '综合', prereq: '数组、前缀和', time: 21, tags: 'ST 表 Sparse Table 静态区间查询 RMQ 区间最值', summary: '预处理长度为二的幂的区间，用两个允许重叠的区间回答静态最值查询。', tip: '区间可以重叠，是因为同一元素重复参与不会改变最值。' },
  { id: 'backtracking', file: 'backtracking.html', section: '搜索', title: '回溯', english: 'Backtracking', level: '综合', prereq: '递归、数组', time: 23, tags: '回溯 排列 搜索 栈 撤销 剪枝 八皇后', summary: '逐步选择并检查限制，递归返回后撤销当前选择，继续尝试同层的其他候选。', tip: '返回上一层时，将本次选择修改的每一项状态恢复。' },
  { id: 'sliding-window', file: 'sliding-window.html', section: '算法基础', title: '滑动窗口', english: 'Sliding Window', level: '综合', prereq: '数组、循环、双指针', time: 14, tags: '滑动窗口 双指针 最短连续区间 区间和 逛画展', summary: '移动区间的左右端点，求区间和达到指定值或包含所有类别的最短区间。', tip: '缩短区间前要先记录当前答案，再更新移出元素对应的和或出现次数。' },
  { id: 'binary-answer', file: 'binary-answer.html', section: '算法基础', title: '二分答案', english: 'Binary Search on the Answer', level: '综合', prereq: '二分查找、整数除法', time: 12, tags: '二分答案 单调性 可行性 切绳 砍树', summary: '当可行性随候选值单调变化时，用二分查找求最大或最小可行值。', tip: '先证明可行值位于哪一侧，再根据要找的边界确定区间的更新方式。' },
  { id: 'dsu', file: 'dsu.html', section: '数据结构', title: '并查集', english: 'Disjoint Set Union', level: '综合', prereq: '数组、循环、递归、排序', time: 16, tags: '并查集 DSU 路径压缩 按大小合并 连通性 修复公路', summary: '合并不相交的集合，快速判断两个元素是否已经连通。', tip: '先找出两个元素所在集合的根，只在根不同的时候合并。' },
  { id: 'topological-sort', file: 'topological-sort.html', section: '图论', title: '拓扑排序', english: 'Topological Sort', level: '综合', prereq: '有向图、邻接表、队列', time: 23, tags: '拓扑排序 Kahn DAG 有向无环图 入度 队列 判环 唯一性 杂务', summary: '用入度安排有先后依赖的任务，判断是否有环、顺序是否唯一。', tip: '队列里存的是所有先修条件都已经处理完的点，不是刚在图上遇到的点。' },
  { id: 'dp', file: 'dp.html', section: '动态规划', title: '状态与转移', english: 'States and Transitions', level: '综合', prereq: '数组、循环、枚举', time: 23, tags: '动态规划 DP 状态 转移 不可达 计数 过河卒', summary: '从重复子问题出发设计状态、初值和计算顺序，分别求最优值和方案数。', tip: '问一问：走到同一个状态的两种历史，之后还能做的选择是否一样？' },
  { id: 'heap', file: 'heap.html', section: '数据结构', title: '堆与优先队列', english: 'Heap and Priority Queue', level: '综合', prereq: '栈与队列、数组、完全二叉树', time: 27, tags: '堆 优先队列 小根堆 大根堆 建堆 合并果子 动态中位数', summary: '用二叉堆实现优先队列，推导上浮、下沉和线性建堆，并维护动态中位数。', tip: '堆只限制父子之间的大小关系，不保证同一层或整个数组有序。' },
  { id: 'monotone-stack', file: 'monotone-stack.html', section: '数据结构', title: '单调栈', english: 'Monotone Stack', level: '综合', prereq: '栈与队列、数组', time: 22, tags: '单调栈 最近更大 最近更小 矩形 玉蟾宫', summary: '在线性时间内找左右第一个满足大小关系的位置，并用左右边界求最大矩形。', tip: '先区分是给刚弹出的旧位置写答案，还是给当前的位置读栈顶作为答案。' },
  { id: 'greedy', file: 'greedy.html', section: '算法基础', title: '贪心', english: 'Greedy Algorithms', level: '综合', prereq: '排序、循环', time: 25, tags: '贪心 交换论证 区间调度', summary: '从局部选择构造全局最优解，用交换论证和反例检验策略。', tip: '先证明选择不会排除所有最优解，再写排序规则。' },
  { id: 'bipartite', file: 'bipartite.html', section: '图论', title: '二分图', english: 'Bipartite Graphs', level: '综合', prereq: '无向图、广度优先搜索', time: 22, tags: '二分图 二染色 奇环', summary: '给无向图染两种颜色，判断相邻点能否都异色，并说明染色失败时如何找出奇数长度的环。', tip: '图不连通时，每个尚未染色的顶点都可能是新起点。' },
  { id: 'sieve', file: 'sieve.html', section: '数学', title: '素数筛法', english: 'Prime Sieves', level: '综合', prereq: '整除、数组', time: 23, tags: '素数 埃氏筛 线性筛 最小质因子', summary: '对比埃氏筛和线性筛，求一段整数内的素数并记录最小质因子。', tip: '埃氏筛从当前素数的平方开始标记；线性筛枚举的素数等于当前数的最小质因子时，标记后停止内层循环。' },
  { id: 'dfs-order', file: 'dfs-order.html', section: '图论', title: 'DFS 序与欧拉序', english: 'DFS Order and Euler Tour', level: '综合', prereq: '树、深度优先搜索', time: 23, tags: 'DFS序 欧拉序 子树区间 进出时间', summary: '区分首次访问序和回到父结点时也记录的欧拉序，将树上关系转成区间问题。', tip: '判断是否需要重复记录结点，再选择遍历序列。' },
  { id: 'geometry-basic', file: 'geometry-basic.html', section: '计算几何', title: '基础几何', english: 'Basic Geometry', level: '综合', prereq: '平面坐标、四则运算', time: 24, tags: '坐标 向量 点积 距离 投影 精度', summary: '用坐标和向量计算长度、夹角与投影，区分整数判断和近似计算。', tip: '只比较距离大小时，可以先比较距离的平方。' },
  { id: 'cross-product', file: 'cross-product.html', section: '计算几何', title: '叉积与方向', english: 'Cross Product and Orientation', level: '综合', prereq: '坐标、向量减法', time: 24, tags: '叉积 转向 共线 线段相交', summary: '用二维叉积判断依次经过三个点时是左转、右转还是共线，并处理线段相交。', tip: '先写清两条向量的起点和终点；交换顺序会改变符号。' },
  { id: 'exgcd', file: 'exgcd.html', section: '数学', title: '扩展欧几里得与线性丢番图方程', english: 'Extended Euclidean Algorithm', level: '综合', prereq: '最大公约数、递归、整数除法', time: 28, tags: '扩展欧几里得 exgcd 线性丢番图 方程 逆元', summary: '求出 ax+by=gcd(a,b) 的一组系数，并判断和构造整数线性方程的解。', tip: '先检查 gcd 是否整除右端，再用通解处理边界或范围限制。' },
  { id: 'mod-inverse', file: 'mod-inverse.html', section: '数学', title: '模运算与逆元', english: 'Modular Inverses', level: '综合', prereq: '最大公约数、快速幂、整数除法', time: 27, tags: '模运算 逆元 费马小定理 扩展欧几里得 组合数', summary: '区分逆元存在条件，比较扩展欧几里得和费马方法，并预处理组合数。', tip: '只有 a 与模数互质时，a 才有模逆元。' },
  { id: 'knapsack', file: 'knapsack.html', section: '动态规划', title: '背包问题', english: 'Knapsack Problems', level: '进阶', prereq: '数组、循环、枚举', time: 32, tags: '背包问题 0-1 背包 01背包 完全背包 多重背包 二进制拆分 分组背包 动态规划 恰好装满', summary: '按取用次数和分组约束区分四类背包，推导各自的转移，并统计恰好装满的方案数。', tip: '先判断物品能选几次、同组是否互斥，再确定转移读取上一轮还是当前轮。' },
  { id: 'lis', file: 'lis.html', section: '动态规划', title: '最长上升子序列', english: 'Longest Increasing Subsequence', level: '进阶', prereq: '状态与转移、二分查找', time: 25, tags: 'LIS 最长上升子序列 最长不下降子序列 最小尾值 合唱队形', summary: '先按结尾位置设计动态规划，再用二分查找加速，求最长的严格上升或非降子序列并还原下标。', tip: '最小尾值数组用于比较，不一定本身就是一条子序列。' },
  { id: 'lcs', file: 'lcs.html', section: '动态规划', title: '最长公共子序列', english: 'Longest Common Subsequence', level: '进阶', prereq: '状态与转移、二维数组', time: 24, tags: 'LCS 最长公共子序列 二维动态规划 回溯 滚动数组 排列', summary: '在两段前缀之间计算最长公共子序列，回溯还原答案，并处理两个排列的特例。', tip: '两个末字符不相等时，公共子序列至少要舍去其中一个。' },
  { id: 'monotone-queue', file: 'monotone-queue.html', section: '数据结构', title: '单调队列', english: 'Monotone Queue', level: '进阶', prereq: '双端队列、前缀和与差分', time: 23, tags: '单调队列 双端队列 区间最值 滑动窗口 切蛋糕', summary: '从队首删除过期下标，从队尾删除被取代的候选，维护区间最值。', tip: '保存下标，便于用窗口左端点判断候选是否过期；队首下标对应的值就是所求最值。' },
  { id: 'zero-one-bfs', file: 'zero-one-bfs.html', section: '图论', title: '0-1 BFS', english: '0-1 Breadth-First Search', level: '进阶', prereq: '广度优先搜索、双端队列、Dijkstra 的松弛', time: 22, tags: '01 BFS 双端队列 零权边 单源最短路 电路维修', summary: '在只有 0 和 1 两种权值的图上，用双端队列按距离顺序求单源最短路。', tip: '只在距离严格变小时入队：通过权为 0 的边更新就加入队首，通过权为 1 的边更新就加入队尾。' },
  { id: 'binary-lifting', file: 'binary-lifting.html', section: '算法基础', title: '倍增', english: 'Binary Lifting', level: '进阶', prereq: '数组、二进制、树的父子关系', time: 24, tags: '倍增 第k级祖先 函数迭代', summary: '预先记录每个位置走 1、2、4、8 等步的终点，再组合这些结果走完指定步数。', tip: '每次跳跃都从上一次到达的位置出发。' },
  { id: 'dag-dp', file: 'dag-dp.html', section: '动态规划', title: 'DAG 上的 DP', english: 'DP on DAGs', level: '进阶', prereq: '拓扑排序、状态与转移', time: 25, tags: '有向无环图 拓扑序 路径计数 最长路', summary: '沿拓扑序计算路径数和最优路径，区分初值与不可达状态。', tip: '先写清哪些顶点能作为起点，再给状态设初值。' },
  { id: 'block-decomposition', file: 'block-decomposition.html', section: '数据结构', title: '分块', english: 'Block Decomposition', level: '进阶', prereq: '数组、区间求和', time: 30, tags: '分块 根号分治 区间加 区间求和', summary: '把数组按相邻位置分块，用块的汇总值快速处理整块，逐项处理两端的零散元素。', tip: '先区分查询完全覆盖哪些块、只覆盖哪些块的一部分。' },
  { id: 'dijkstra', file: 'dijkstra.html', section: '图论', title: 'Dijkstra 算法', english: 'Dijkstra’s Algorithm', level: '进阶', prereq: '邻接表、广度优先搜索、优先队列', time: 29, tags: 'Dijkstra 迪杰斯特拉 非负权 单源最短路 松弛 小根堆 堆优化 反图', summary: '在非负权图上求单源最短路，对比直接扫描和小根堆选点。', tip: '堆里的是入堆时的距离；取出后先检查它是否仍等于当前记录。' },
  { id: 'floyd', file: 'floyd.html', section: '图论', title: 'Floyd 算法', english: 'Floyd–Warshall Algorithm', level: '进阶', prereq: '有向图、二维数组、状态与转移', time: 28, tags: 'Floyd 全源最短路 负权环 中转点 灾后重建 最小环', summary: '每轮新增一个允许经过的中转点，更新所有点对的最短距离，并用同样的转移处理分时询问和最小环。', tip: '最外层枚举中转点；只有从起点到中转点、从中转点到终点的两段都可达，才计算距离之和。' },
  { id: 'mst', file: 'mst.html', section: '图论', title: '最小生成树', english: 'Minimum Spanning Tree', level: '进阶', prereq: '无向带权图、贪心、并查集、堆', time: 30, tags: '最小生成树 Kruskal Prim 割性质', summary: '比较 Kruskal 和 Prim 怎样选边，求无向连通图中总边权最小的生成树。', tip: '允许相同边权；边权和确定不代表生成树唯一。' },
  { id: 'interval-dp', file: 'interval-dp.html', section: '动态规划', title: '区间 DP', english: 'Interval DP', level: '进阶', prereq: '状态与转移、前缀和', time: 29, tags: '区间DP 区间长度 分割 石子合并', summary: '按区间长度从短到长递推，用分界点或端点决定如何转移。', tip: '先说明状态代表哪一段以及何时可以直接求值。' },
  { id: 'tree-dp', file: 'tree-dp.html', section: '动态规划', title: '树形 DP', english: 'Tree DP', level: '进阶', prereq: '有根树、深度优先搜索、状态与转移', time: 28, tags: '树形DP 树上动态规划 子树 后序 最大权独立集', summary: '先求孩子子树的答案，再按父子约束合并状态；区分选与不选当前结点。', tip: '先写清状态是否选了子树根，再推导每个孩子允许使用的状态。' },
  { id: 'tree-diameter', file: 'tree-diameter.html', section: '图论', title: '树的直径', english: 'Tree Diameter', level: '进阶', prereq: '有根树、广度优先搜索、深度优先搜索、动态规划', time: 27, tags: '树的直径 最长路径 两次遍历 负权 树形DP', summary: '比较两次遍历与树形 DP 求最长路径的方法，区分非负边权和负权情形。', tip: '两次遍历依赖非负边权；用 DP 合并时，两条向下的分支不能来自同一个孩子。' },
  { id: 'z-function', file: 'z-function.html', section: '字符串', title: 'Z 函数', english: 'Z Function', level: '进阶', prereq: '字符串、数组、半开区间', time: 25, tags: 'Z函数 扩展KMP 字符串匹配 公共前缀 Z区间', summary: '求每个后缀与原串的最长公共前缀，并用已有的匹配区间减少字符比较。', tip: '从旧答案复制长度时，先限制在当前已知相等的区间内。' },
  { id: 'crt', file: 'crt.html', section: '数学', title: '中国剩余定理', english: 'Chinese Remainder Theorem', level: '进阶', prereq: '扩展欧几里得、同余、模运算', time: 31, tags: 'CRT 中国剩余定理 同余方程 非互质 合并', summary: '合并多个同余方程，覆盖模数互质与不互质时的相容判定。', tip: '非互质模数必须先检查两个余数之差是否被 gcd 整除。' },
  { id: 'fenwick', file: 'fenwick.html', section: '数据结构', title: '树状数组', english: 'Fenwick Tree', level: '深入', prereq: '数组、前缀和与差分、二进制', time: 17, tags: '树状数组 Fenwick BIT lowbit 单点修改 区间求和 区间加', summary: '在数组发生单点修改后，仍能快速查询任意区间的元素之和。', tip: '每个位置存一个以它为右端点的区间和；查询时向左取不重叠的区间。' },
  { id: 'matching', file: 'matching.html', section: '图论', title: '二分图匹配', english: 'Bipartite Matching', level: '深入', prereq: '图的存储与遍历、深度优先搜索', time: 36, tags: '二分图 最大匹配 极大匹配 匹配边 增广路 完美匹配', summary: '用增广路重新分配已有配对，求二分图的最大匹配，并用它判断矩阵能否排出全黑主对角线。', tip: '在同一轮搜索中，先标记右部点，再递归为它的旧搭档寻找新位置。' },
  { id: 'segment-tree', file: 'segment-tree.html', section: '数据结构', title: '线段树', english: 'Segment Tree', level: '深入', prereq: '数组、递归、分治', time: 33, tags: '线段树 区间和 单点修改 区间加 懒标记 下传', summary: '用树结点保存不同区间的信息，支持单点和区间修改，并推导标记下传。', tip: '访问子结点之前确认父结点有没有尚未下传的标记。' },
  { id: 'lca', file: 'lca.html', section: '图论', title: '最近公共祖先（LCA）', english: 'Lowest Common Ancestor', level: '深入', prereq: '树、深度优先搜索、倍增', time: 29, tags: 'LCA 最近公共祖先 倍增 欧拉序 RMQ 树上距离', summary: '用倍增或欧拉序上的区间最小深度找最近公共祖先，并计算树上距离。', tip: '先把两个点调到同一深度；它们相遇时立即返回。' },
  { id: 'kmp', file: 'kmp.html', section: '字符串', title: '字符串匹配与 KMP', english: 'Knuth–Morris–Pratt', level: '深入', prereq: '字符串、数组', time: 29, tags: 'KMP 前缀函数 border 失配回退 重叠匹配', summary: '用已经匹配部分的公共前后缀确定失配后的位置，找出模式串的全部出现位置。', tip: '找到一次完整匹配后，继续保留同时也是后缀的最长真前缀，避免漏掉重叠的匹配位置。' },
  { id: 'tree-difference', file: 'tree-difference.html', section: '图论', title: '树上差分', english: 'Tree Difference', level: '深入', prereq: '树、最近公共祖先、差分', time: 28, tags: '树上差分 点差分 边差分 路径计数 LCA', summary: '在路径端点和公共祖先留下增减记录，最后按子树汇总，求每个点或每条边的总增量。', tip: '先区分最后要统计点还是边；两种差分在公共祖先附近扣减的位置不同。' },
  { id: 'scc', file: 'scc.html', section: '图论', title: '强连通分量', english: 'Strongly Connected Components', level: '深入', prereq: '有向图、深度优先搜索、栈', time: 30, tags: '强连通分量 SCC Tarjan Kosaraju 缩点', summary: '把有向图中互相可达的点分组，再把每组缩成一个点得到有向无环图。', tip: '更新搜索信息前，区分目标点是未访问、仍在分量栈中，还是已分到某个分量。' },
  { id: 'bitmask-dp', file: 'bitmask-dp.html', section: '动态规划', title: '状压 DP', english: 'Bitmask DP', level: '深入', prereq: '位运算、状态与转移、枚举', time: 29, tags: '状压DP 子集 掩码 状态压缩', summary: '用二进制位记录一个小集合，按已选元素设计状态和转移。', tip: '先估算集合数和每个集合要检查的转移数，再决定能否使用状态压缩。' },
  { id: 'mo-algorithm', file: 'mo-algorithm.html', section: '数据结构', title: '莫队算法', english: 'Mo’s Algorithm', level: '深入', prereq: '排序、离线询问、双指针', time: 29, tags: '莫队 分块 离线 区间查询', summary: '重排静态区间询问，复用端点相近的区间状态，并按原顺序输出答案。', tip: '只有区间两端增删一个元素的代价足够小时，减少端点移动才有用。' },
  { id: 'bellman-ford', file: 'bellman-ford.html', section: '图论', title: 'Bellman–Ford 与 SPFA', english: 'Bellman–Ford and SPFA', level: '深入', prereq: '有向带权图、最短路、队列', time: 30, tags: 'Bellman Ford SPFA 负权边 负权环 松弛', summary: '对比扫描所有边和按队列处理更新的两种做法，求单源最短路并识别可达负权环。', tip: '不可达点不能作为松弛的起点；队列版不保证更好的最坏复杂度。' },
  { id: 'bridge', file: 'bridge.html', section: '图论', title: '割点、桥与双连通分量', english: 'Articulation Points, Bridges and Biconnected Components', level: '深入', prereq: '无向图、深度优先搜索', time: 30, tags: '割点 桥 双连通分量 dfn low 重边', summary: '用 DFS 的访问次序判断删点或删边会不会使原连通分量分裂，再区分点双与边双。', tip: '无向图中跳过的是进入当前点的那条边，不是所有连向父结点的边。' },
  { id: 'rerooting', file: 'rerooting.html', section: '动态规划', title: '换根 DP', english: 'Rerooting DP', level: '深入', prereq: '树形 DP、树的父子关系', time: 30, tags: '换根DP 树形DP 子树 距离和', summary: '先算一个根的答案，再从父结点推到孩子，得到以每个点为根的结果。', tip: '换到相邻点后，先分别计算边两侧的贡献怎样变。' },
  { id: 'convex-hull', file: 'convex-hull.html', section: '计算几何', title: '凸包', english: 'Convex Hull', level: '深入', prereq: '排序、叉积与方向', time: 30, tags: '凸包 Andrew 单调链 共线', summary: '按坐标排序并用叉积判断转向，分别构造凸包的下边界和上边界。', tip: '先约定边上的共线点要不要保留，再决定叉积为零时是否弹出。' },
  { id: 'tree-difference-advanced', file: 'tree-difference-advanced.html', section: '图论', title: '树上差分进阶', english: 'Advanced Tree Difference', level: '深入', prereq: '树上差分、LCA、DFS 序', time: 32, tags: '树上差分 路径加 点权 边权', summary: '区分点权和边权路径加法的端点记录，扩展到逐点统计路径贡献。', tip: '先确定最后汇总的是点还是边，再决定 LCA 附近的扣减位置。' },
  { id: 'functional-graph', file: 'functional-graph.html', section: '图论', title: '基环树与函数图', english: 'Functional Graphs', level: '深入', prereq: '图的存储、倍增、环', time: 36, tags: '函数图 基环树 环上倍增 拓扑剥离 跳跃', summary: '分解每个点恰有一条出边的图，分别处理树枝、环和沿出边跳跃。', tip: '先判断两点最终到达的环是否相同。目标在环上时，从起点的入环点计算偏移。' },
  { id: 'dsu-on-tree', file: 'dsu-on-tree.html', section: '数据结构', title: '树上启发式合并', english: 'DSU on Tree', level: '深入', prereq: '树形 DP、DFS 序、子树', time: 34, tags: '树上启发式合并 DSU on Tree 颜色统计 轻重儿子', summary: '保留重儿子子树的统计，清除轻儿子统计，在 O(n log n) 时间内统计各子树的颜色频次。', tip: '先处理轻儿子并清空，再保留重儿子，最后加入所有轻子树和当前点。' },
  { id: 'linear-basis', file: 'linear-basis.html', section: '数学', title: '异或线性基', english: 'XOR Linear Basis', level: '深入', prereq: '位运算、线性代数直觉、贪心', time: 32, tags: '线性基 异或 最大异或 可表示 第k小', summary: '用按最高位消元的基向量表示异或集合，求最大值、可表示性和第 k 小异或值。', tip: '插入向量时从最高位向下消元；求第 k 小前，先消去各基向量中更低的主元位，再按主元位升序排列。' },
  { id: 'li-chao', file: 'li-chao.html', section: '数据结构', title: '李超线段树', english: 'Li Chao Tree', level: '深入', prereq: '线段树、一次函数、区间分解', time: 35, tags: '李超线段树 直线 线段 单点最值', summary: '用线段树维护有效范围不同的直线，在指定横坐标查询最大值。', tip: '保留中点取值较大的直线，再判断另一条直线在哪个子区间仍有机会取胜。' },
  { id: 'treap', file: 'treap.html', section: '数据结构', title: 'Treap', english: 'Treap', level: '高阶', prereq: '二叉树、递归、堆的父子约束', time: 38, tags: 'Treap FHQ 无旋Treap 平衡树 二叉搜索树 随机优先级 旋转 分裂 合并 排名 区间翻转', summary: '用键值确定搜索顺序，用随机优先级确定树形；对照旋转式 Treap 与 FHQ Treap，维护动态排名和可翻转的序列。', tip: '按键值合并两棵树前，先确认左树的所有键值都小于右树的所有键值。' },
  { id: 'parallel-binary-search', file: 'parallel-binary-search.html', section: '算法基础', title: '整体二分', english: 'Overall Binary Search', level: '高阶', prereq: '二分答案、树状数组、递归', time: 36, tags: '整体二分 并行二分 离线 区间第k小 值域 稳定划分 回滚', summary: '把多条询问放在一起计数，按答案范围分组，求区间第 k 小或最早达标的时间。', tip: '询问进右组时只扣本询问在左半数到的元素个数；回滚计数，不恢复扣过的名次。' },
  { id: 'hld', file: 'hld.html', section: '数据结构', title: '树链剖分', english: 'Heavy-Light Decomposition', level: '高阶', prereq: 'DFS 序、线段树、子树大小', time: 36, tags: '树链剖分 重链 轻边 路径查询 路径修改', summary: '把树上路径拆成少量连续区间，用线段树完成路径和子树操作。', tip: '两点不在同一条链时，先处理链顶更深的一侧，不比较端点深度。' },
  { id: 'two-sat', file: 'two-sat.html', section: '图论', title: '2-SAT', english: '2-Satisfiability', level: '高阶', prereq: '有向图、强连通分量、拓扑排序、逻辑或与否定', time: 33, tags: '2SAT 2-SAT 蕴含图 强连通分量 布尔约束', summary: '把「两个条件至少一个成立」转为有向图中的蕴含关系，用强连通分量判断是否有解并构造赋值。', tip: '输出赋值前，先弄清程序编号顺序是否与缩点后的拓扑序一致。' },
  { id: 'flow', file: 'flow.html', section: '图论', title: '网络流', english: 'Network Flow', level: '高阶', prereq: '有向图、广度优先搜索、二分图匹配的增广思想', time: 37, tags: '网络流 最大流 最小割 残量网络 增广路 Edmonds Karp', summary: '从容量和流量守恒出发，用残量网络增广，解释最大流为什么等于最小割。', tip: '反向残量表示可以撤回多少已送出的流量，不是原图新加了一条边。' },
  { id: 'dinic', file: 'dinic.html', section: '图论', title: 'Dinic 算法', english: 'Dinic’s Algorithm', level: '高阶', prereq: '网络流、广度优先搜索、深度优先搜索', time: 37, tags: 'Dinic 最大流 分层图 阻塞流 当前弧 残量网络', summary: '先按残量网络中的距离分层，再固定层号后沿逐层递增的边增广多次，避免反复做同样的搜索。', tip: '当前弧只在本轮分层有效；重新分层后要从各点的第一条弧开始。' },
  { id: 'ac-automaton', file: 'ac-automaton.html', section: '字符串', title: 'AC 自动机（Aho–Corasick）', english: 'Aho–Corasick Automaton', level: '高阶', prereq: '字典树、KMP、广度优先搜索', time: 38, tags: 'AC自动机 Aho Corasick 多模式匹配 fail 失败链接', summary: '在字典树上构造失配回退规则，用一次文本扫描统计多个模式串的出现。', tip: '同一位置可能结束多个模式串；不要只统计当前结点自身标记的模式。' },
  { id: 'persistent', file: 'persistent.html', section: '数据结构', title: '可持久化数据结构', english: 'Persistent Data Structures', level: '高阶', prereq: '树、线段树、递归', time: 36, tags: '可持久化 版本 路径复制 可持久化数组', summary: '只复制修改位置所在路径上的结点，使旧版本仍可查询，也能从指定版本继续修改。', tip: '从哪个版本出发，就用哪个版本的根；未修改的子树可以共用。' },
  { id: 'persistent-segment', file: 'persistent-segment.html', section: '数据结构', title: '主席树', english: 'Persistent Segment Tree', level: '高阶', prereq: '线段树、可持久化数据结构、离散化', time: 36, tags: '主席树 可持久化线段树 区间第k小 前缀版本', summary: '用两个前缀版本的计数相减得到区间计数，再在值域上寻找第 k 小。', tip: '比较两个版本左子树的计数之差，不是只看较晚版本的计数。' },
  { id: 'difference-constraints', file: 'difference-constraints.html', section: '图论', title: '差分约束', english: 'Difference Constraints', level: '高阶', prereq: 'Bellman–Ford、负权环、不等式', time: 36, tags: '差分约束 最短路 负环 可行解', summary: '把两个变量之差的不等式改写成带权边，用路径约束求可行解。', tip: '写清约束是哪一个变量的上界，再决定连边方向。' },
  { id: 'digit-dp', file: 'digit-dp.html', section: '动态规划', title: '数位 DP', english: 'Digit DP', level: '高阶', prereq: '状态与转移、整数的十进制表示', time: 36, tags: '数位DP 上界 前导零 区间计数', summary: '从高位到低位选择数字，记录是否仍受上界约束，并统计满足条件的整数。', tip: '先规定前导零和整数 0 是否需要计入。' },
  { id: 'monotone-queue-dp', file: 'monotone-queue-dp.html', section: '动态规划', title: '单调队列优化 DP', english: 'Monotone Queue Optimization for DP', level: '高阶', prereq: '动态规划、单调队列', time: 36, tags: '单调队列优化DP 滑动窗口 转移', summary: '把部分转移改写成连续范围内的最值，用单调队列删除过期或不再有用的候选。', tip: '先从转移式写出候选有效的范围，再决定何时入队、出队。' },
  { id: 'centroid-node', file: 'centroid-node.html', section: '图论', title: '树的重心', english: 'Tree Centroid', level: '高阶', prereq: '有根树、深度优先搜索、子树大小', time: 23, tags: '树的重心 树中心 连通块', summary: '找出删去后最大连通块最小的结点，说明一棵树何时有两个重心。', tip: '删去结点后，父亲所在的一侧也可能是最大连通块。' },
  { id: 'rollback-dsu', file: 'rollback-dsu.html', section: '数据结构', title: '可撤销并查集', english: 'Rollback Disjoint Set Union', level: '高阶', prereq: '并查集、按大小合并、栈', time: 25, tags: '可撤销并查集 回滚 快照 版本树', summary: '记录每次合并改过的父结点和集合大小，按相反顺序撤销修改。', tip: '查找根时不要压缩路径，避免产生没有记录的修改。' },
  { id: 'manacher', file: 'manacher.html', section: '字符串', title: 'Manacher', english: 'Manacher’s Algorithm', level: '高阶', prereq: '字符串、数组、区间端点', time: 30, tags: 'Manacher 马拉车 回文 奇偶半径 镜像', summary: '复用已知回文区间内的对称信息，在线性时间内求出各中心的回文半径。', tip: '从对称中心复制半径时，先限制在已知回文区间内。' },
  { id: 'rotating-calipers', file: 'rotating-calipers.html', section: '计算几何', title: '旋转卡壳', english: 'Rotating Calipers', level: '高阶', prereq: '凸包、叉积、点到直线的距离', time: 31, tags: '旋转卡壳 凸包直径 对踵点 最小宽度', summary: '沿凸包推进对侧支撑点，求最远点对或最小宽度。', tip: '遇到距离相等的相邻对侧顶点，检查支撑线是否贴着整条边。' },
  { id: 'closest-pair', file: 'closest-pair.html', section: '计算几何', title: '最近点对', english: 'Closest Pair of Points', level: '高阶', prereq: '分治、归并排序、平面坐标', time: 31, tags: '平面最近点对 分治 条带 距离平方', summary: '按横坐标分组，按纵坐标合并，只在分界线附近比较可能更近的点对。', tip: '递归改变点的顺序之前，先保存用于划分的横坐标。' },
  { id: 'cdq', file: 'cdq.html', section: '算法基础', title: 'CDQ 分治', english: 'CDQ Divide and Conquer', level: '高阶', prereq: '分治、归并排序、树状数组', time: 37, tags: 'CDQ分治 三维偏序 离线询问 树状数组', summary: '在递归合并时统计左半对右半的贡献，把三维偏序计数转成归并和前缀查询。', tip: '先约定相等的点和相等坐标如何处理，再写归并中的比较条件。' },
  { id: 'segment-tree-divide', file: 'segment-tree-divide.html', section: '数据结构', title: '线段树分治', english: 'Divide and Conquer on a Segment Tree', level: '高阶', prereq: '线段树、深度优先搜索、可撤销并查集', time: 37, tags: '线段树分治 离线动态连通性 时间线段树 回滚', summary: '把修改的有效时间段拆到线段树结点，进入结点时应用修改，离开时撤销。', tip: '每次递归记住进入结点前的并查集状态，退出时恢复。' },
  { id: 'suffix-array', file: 'suffix-array.html', section: '字符串', title: '后缀数组与 LCP', english: 'Suffix Array and Longest Common Prefix', level: '高阶', prereq: '字符串、字典序、计数排序', time: 39, tags: '后缀数组 SA LCP height 倍增 Kasai 不同子串', summary: '按字典序排列所有后缀，计算相邻后缀的最长公共前缀，并据此查询任意两个后缀的公共前缀长度。', tip: '区分排序后的名次与后缀在原串里的起点。' },
  { id: 'centroid', file: 'centroid.html', section: '图论', title: '点分治', english: 'Centroid Decomposition', level: '高阶', prereq: '树的重心、深度优先搜索、分治', time: 38, tags: '点分治 重心分解 路径统计 树上距离', summary: '选重心将树分成较小的连通块，先统计经过重心的路径，再递归处理其余路径。', tip: '经过当前重心的路径，两端不能都在删去重心后的同一个连通块里。' },
  { id: 'min-cost-flow', file: 'min-cost-flow.html', section: '图论', title: '最小费用最大流', english: 'Minimum-Cost Maximum Flow', level: '高阶', prereq: '网络流、Bellman–Ford、Dijkstra', time: 42, tags: '最小费用最大流 费用流 残量费用 最短增广路 势函数', summary: '在最大化流量的前提下最小化总费用，用残量最短路决定怎样增广。', tip: '撤回一单位原边流量要扣回原来的费用，所以反向残量边的费用取相反数。' },
  { id: 'hld-advanced', file: 'hld-advanced.html', section: '数据结构', title: '树链剖分进阶', english: 'Advanced Heavy-Light Decomposition', level: '高阶', prereq: '树链剖分、线段树、DFS 序', time: 39, tags: '树链剖分 最大子段和 路径合并 正向 反向', summary: '在线维护树上路径的最大子段和，处理分链查询时区间信息的方向。', tip: '反向经过一段链时，必须交换最大前缀和最大后缀。' },
  { id: 'virtual-tree', file: 'virtual-tree.html', section: '图论', title: '虚树', english: 'Virtual Tree', level: '高阶', prereq: 'LCA、DFS 序、栈', time: 34, tags: '虚树 关键点 LCA DFS序 关键点树', summary: '只保留给定关键点及其必要 LCA，把一次树上查询压缩到关键点规模。', tip: '按 DFS 序排序关键点，再用相邻点的 LCA 补齐虚树节点。' },
  { id: 'point-tree', file: 'point-tree.html', section: '图论', title: '点分树', english: 'Centroid Tree', level: '高阶', prereq: '点分治、树的重心、树的遍历', time: 36, tags: '点分树 重心分解 动态最近点 距离查询', summary: '保留点分治层级，支持动态标记与查询离某个点最近的已标记点。', tip: '更新和查询都沿点分树祖先走，并用原树距离合并候选。' },
  { id: 'sam', file: 'sam.html', section: '字符串', title: '后缀自动机', english: 'Suffix Automaton', level: '专题', prereq: '字符串、集合、有向图', time: 36, tags: 'SAM Suffix Automaton endpos 后缀链接 clone 克隆 不同子串', summary: '用有向图表示字符串的全部子串，统计不同子串的个数和出现次数。', tip: '区分字符转移和后缀链接：前者对应在末尾添加字符，后者对应取后缀。' },
  { id: 'splay', file: 'splay.html', section: '数据结构', title: 'Splay', english: 'Splay Tree', level: '专题', prereq: '二叉搜索树、二叉树旋转、对数', time: 39, tags: 'Splay 伸展树 平衡树 旋转 单旋 同向双旋 异向双旋 均摊复杂度 区间翻转', summary: '通过旋转把访问的结点移到根，分析一系列操作的总开销，并把序列中的一段转成可整体翻转的子树。', tip: '同向双旋先转父结点；异向双旋先转目标结点。每次旋转都要更新父子关系和子树大小。' },
  { id: 'segment-tree-beats', file: 'segment-tree-beats.html', section: '数据结构', title: '吉司机线段树', english: 'Segment Tree Beats', level: '专题', prereq: '线段树、懒标记、区间和', time: 37, tags: 'Segment Tree Beats 区间取最小值 严格次大值 区间和', summary: '维护最大值、严格次大值和最大值次数，支持区间取最小值及区间求和。', tip: '新上限等于严格次大值时，必须递归更新并重新合并。' },
  { id: 'roadmap', file: 'roadmap.html', section: '学习路线', title: '学习路线', time: 4, tip: '不必按目录顺序读完。能独立解决一个小问题，就可以试着往前走一步。' },
  { id: 'animations', file: 'animations.html', section: '动画广场', title: '动画广场', tags: '算法可视化 动画 自定义数据 演示' },
  { id: 'home', file: 'index.html', section: '首页', title: '首页' }
];

export const topicURL = id => pages.find(p => p.id === id)?.file ?? `roadmap.html#${id}`;

export const labs = [
  ['bubble-sort', '冒泡排序', '排序', 'sort', '比较相邻元素，把最大值逐轮送到右端。'],
  ['selection-sort', '选择排序', '排序', 'sort', '扫描未排序区间，选出最小值放到开头。'],
  ['insertion-sort', '插入排序', '排序', 'sort', '移动比当前值大的元素，找到插入位置。'],
  ['quick-sort', '快速排序', '排序', 'divide', '跟踪基准值与指针，递归划分左右区间。'],
  ['merge-sort', '归并排序', '排序', 'divide', '将序列拆分，再借助辅助数组逐段合并。'],
  ['heap-sort', '堆排序', '排序', 'heap', '先建大根堆，取出堆顶后重新调整。'],
  ['binary-search', '二分查找', '查找', 'binary-search', '在升序数组中找到第一个不小于目标的元素。'],
  ['two-pointers', '双指针', '查找', 'two-pointers', '从两端向中间移动，寻找和为目标值的一对数。'],
  ['prefix-sum', '前缀和', '区间统计', 'prefix-sum', '累加前缀，用两个前缀的差求区间和。'],
  ['monotone-stack', '单调栈', '数据结构', 'monotone-stack', '观察压栈与弹栈，找出右侧首个更大元素。']
].map(([id,title,group,lesson,desc]) => ({id,title,group,lesson,desc}));

labs.push(...[
  ['bfs','BFS 广度优先搜索','按层扩展队列，统计起点到各点的最少边数。'],
  ['dfs','DFS 深度优先搜索','沿边递归探索，观察调用栈和回溯顺序。'],
  ['dijkstra','Dijkstra 最短路','从优先队列取出最近点，逐边松弛非负权路径。'],
  ['bellman-ford','Bellman-Ford 最短路','逐轮扫描边，观察负权边和可达负环。'],
  ['floyd','Floyd 多源最短路','枚举中转点，观察每对顶点之间的距离矩阵。'],
  ['kruskal','Kruskal 最小生成树','按边权从小到大尝试连接不同的连通块。','mst'],
  ['prim','Prim 最小生成树','从起点出发，每次选一条最轻的跨界边。','mst'],
  ['topological-sort','拓扑排序','依次取出入度为零的点，判断有向图中是否存在环。'],
  ['scc','Tarjan 强连通分量','跟踪访问次序和 low 值，观察分量栈如何弹出。'],
  ['lca','LCA 最近公共祖先','选定树根，用倍增法对齐深度并向上试跳。']
].map(([id,title,desc,lesson=id])=>({id,title,desc,lesson,group:'图论',graph:true})));

labs.push(...[
  ['dsu','并查集','合并集合，沿父指针查找并压缩路径。'],
  ['heap','二叉堆','观察大根堆插入上浮、删除堆顶与下沉。'],
  ['fenwick','树状数组','追踪 lowbit 跳跃与区间求和。'],
  ['segment-tree','线段树','从建树到单点修改，分解区间并回传答案。'],
  ['lazy-tree','懒标记线段树','观察区间加、标记下传和区间合并。','segment-tree'],
  ['trie','字典树 Trie','逐字符插入、删除，比较前缀与整词计数。'],
  ['bst','二叉搜索树 BST','按键查找、插入和删除，用中序遍历核对顺序。','treap'],
  ['treap','Treap 随机平衡树','观察随机优先级、旋转、分裂与合并。'],
  ['splay','Splay 伸展树','跟踪单旋、双旋和访问后的树根变化。'],
  ['persistent-segment','主席树','对比两个历史版本，沿复制路径查询第 k 小。'],
  ['hld','树链剖分','观察重链、DFS 序和线段树如何协同处理路径。'],
  ['virtual-tree','虚树','自选关键点，观察相邻 LCA、祖先栈与路径压缩。']
].map(([id,title,desc,lesson=id])=>({id,title,desc,lesson,group:'数据结构',structure:true})));

labs.push(...[
  ['knapsack-01','0-1 背包','比较取与不取，找出正序更新重复使用物品的第一步。','knapsack'],
  ['lcs','最长公共子序列 LCS','沿匹配格回溯，在两个字符串中同时标出对应字符。','lcs'],
  ['interval-dp','区间 DP · 石子合并','枚举分割点，按最优合并树还原相邻石堆的合并顺序。'],
  ['tree-dp','树形 DP · 舞会','对比选与不选，沿树边汇总子树贡献并还原邀请名单。'],
  ['triangle-dp','数字三角形','从底层向上比较两条路径，沿最优方向回到塔底。','dp'],
  ['grid-dp','网格路径 DP','放置障碍，观察上方和左方的路径数如何累加。','dp'],
  ['knapsack-full','完全背包','追踪同一行的状态依赖，理解正序枚举容量。','knapsack'],
  ['knapsack-multi','多重背包','比较限量枚举和二进制拆分，还原每件物品的选取次数。','knapsack'],
  ['lis','最长上升子序列 LIS','逐个比较前驱，区分严格递增和非严格递增。','lis'],
  ['rerooting','换根 DP','从子树累加到全树换根，计算每个点到其余点的距离和。'],
  ['bitmask-dp','状压 DP · 旅行商','把已访问顶点映射到二进制集合，找出最短巡回路线。'],
  ['digit-dp','数位 DP','跟踪上界、前导零和记忆化，统计相邻数位不同的正整数。'],
  ['queue-dp','单调队列优化 DP','移动候选窗口，淘汰过期和较差的跳跃方案。','monotone-queue-dp'],
  ['dag-dp','DAG 上的 DP','按拓扑序更新各点的最长距离，沿前驱还原路径。']
].map(([id,title,desc,lesson=id])=>({id,title,desc,lesson,group:'动态规划',dp:true})));
