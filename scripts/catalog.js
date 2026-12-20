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
    t('persistent', '可持久化数据结构'), t('hash-table', '哈希表'), t('block-decomposition', '分块'), t('mo-algorithm', '莫队算法'),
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
    t('dfs-order', 'DFS 序与欧拉序'), t('tree-difference', '树上差分'), t('dsu-on-tree', '树上启发式合并'), t('centroid-node', '树的重心'),
    t('dijkstra', 'Dijkstra 算法'), t('bellman-ford', 'Bellman–Ford 与 SPFA'), t('floyd', 'Floyd 算法'), t('zero-one-bfs', '0-1 BFS'),
    t('kruskal', 'Kruskal 与 Prim'), t('kruskal-tree', 'Kruskal 重构树'), t('dinic', 'Dinic 算法'), t('hungarian', '匈牙利算法'), t('blossom', '带花树算法')
  ]],
  ['字符串', 'case-sensitive', [
    t('kmp', '字符串匹配与 KMP'), t('z-function', 'Z 函数'), t('trie', '字典树'), t('ac-automaton', 'AC 自动机（Aho–Corasick）'),
    t('rolling-hash', '字符串哈希'), t('sam', '后缀自动机'),
    t('suffix-array', '后缀数组'), t('lcp', '最长公共前缀'), t('manacher', 'Manacher'), t('palindromic-tree', '回文自动机'),
    t('minimal-rotation', '最小表示法'), t('lyndon', 'Lyndon 分解')
  ]],
  ['数学', 'sigma', [
    t('gcd', '最大公约数'), t('exgcd', '扩展欧几里得算法'), t('fast-power', '快速幂'), t('mod-inverse', '逆元'),
    t('sieve', '素数筛法'), t('factorization', '质因数分解'), t('euler-totient', '欧拉函数'), t('mobius', '莫比乌斯函数'),
    t('crt', '中国剩余定理'), t('combination', '排列与组合'), t('lucas', 'Lucas 定理'), t('matrix', '矩阵快速幂'),
    t('polynomial', '多项式'), t('fft', '快速傅里叶变换（FFT）'), t('ntt', '数论变换（NTT）'), t('gaussian', '高斯消元'), t('game-theory', '组合博弈'),
    t('linear-basis', '异或线性基'), t('mobius-inversion', '莫比乌斯反演'), t('harmonic', '数论分块'), t('du-sieve', '杜教筛'),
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
  { name: '入门', description: '会使用数组、条件判断和循环，就能跟着例子理解基本步骤。' },
  { name: '基础', description: '需要掌握一种新的组织数据或扫描序列的方法，并能解释每一步的作用。' },
  { name: '提高', description: '需要自己设计判断条件、状态或合并规则，并说明它们为什么正确。' },
  { name: '进阶', description: '需要综合运用多项前置知识，推导相互关联的操作规则，例如树状数组的查询与修改。' },
  { name: '高阶', description: '需要理解较抽象的结构及其性质，并能分析多步构造的正确性与总开销。' }
];

export function difficulty(name) {
  const i = levels.findIndex(level => level.name === name);
  if (i < 0) throw Error(`未定义的教程难度：${name}`);
  return { ...levels[i], rank: i + 1, label: `L${i + 1} ${name}` };
}

export const pages = [
  { id: 'binary-search', file: 'binary-search.html', section: '算法基础', title: '二分查找', english: 'Binary Search', level: '入门', prereq: '数组、循环', time: 11, tags: 'Binary Search 折半查找 有序数组', summary: '在有序数组中查找目标值，并用二分查找确定它的插入位置。', tip: '更新区间端点时，先判断中间元素是否还可能是答案。' },
  { id: 'prefix-sum', file: 'prefix-sum.html', section: '算法基础', title: '前缀和与差分', english: 'Prefix Sum and Difference', level: '基础', prereq: '数组、循环', time: 14, tags: '区间和 前缀和 差分 数组 二维前缀和', summary: '用前缀和快速查询区间和，用差分记录多次区间加法。', tip: '计算区间 [l, r] 的和时，应减去前 l − 1 项的和，保留第 l 项。' },
  { id: 'two-pointers', file: 'two-pointers.html', section: '算法基础', title: '双指针', english: 'Two Pointers', level: '基础', prereq: '数组、循环、排序', time: 13, tags: '双指针 有序数组 对撞指针 同向指针 数对', summary: '在有序数组中查找和为给定值的两个数，并统计差为给定值的数对。', tip: '每次移动指针前，先确定这一步会排除哪些数对，以及它们为什么不可能满足条件。' },
  { id: 'graph', file: 'graph.html', section: '图论', title: '图的存储与遍历', english: 'Graph Representation and Traversal', level: '基础', prereq: '数组、循环、排序', time: 22, tags: '图论 有向图 无向图 带权图 边表 邻接矩阵 邻接表 链式前向星 图遍历', summary: '比较边表、邻接矩阵和邻接表，并在同一张图上对照两种遍历顺序。', tip: '先想主要操作是逐边处理、判断两点间有无边，还是枚举邻居。' },
  { id: 'bfs', file: 'bfs.html', section: '搜索', title: '广度优先搜索', english: 'Breadth-First Search', level: '基础', prereq: '数组、循环；网格示例用到二维数组', time: 24, tags: 'BFS 广度优先搜索 队列 图遍历 邻接表 连通分量 无权最短路 路径还原 最短路计数 网格', summary: '用队列分层遍历图，判断哪些点可达、求无权最短路，并把同一方法用于网格。', tip: '第一次发现一个点就记录距离和来路，再将它入队。' },
  { id: 'dfs', file: 'dfs.html', section: '搜索', title: '深度优先搜索', english: 'Depth-First Search', level: '基础', prereq: '数组、递归、图的存储', time: 23, tags: 'DFS 深度优先搜索 递归 显式栈 进入序 退出序 连通分量 反图', summary: '沿未访问的分支深入，走不通再回退；用递归或显式栈记录进入和退出的顺序。', tip: '进入顶点时就标记它；显式栈还要记住每层下一条该扫描的边。' },
  { id: 'sliding-window', file: 'sliding-window.html', section: '算法基础', title: '滑动窗口', english: 'Sliding Window', level: '提高', prereq: '数组、循环、双指针', time: 14, tags: '滑动窗口 双指针 最短连续区间 区间和 逛画展', summary: '移动区间的左右端点，求区间和达到指定值或包含所有类别的最短区间。', tip: '缩短区间前要先记录当前答案，再更新移出元素对应的和或出现次数。' },
  { id: 'binary-answer', file: 'binary-answer.html', section: '算法基础', title: '二分答案', english: 'Binary Search on the Answer', level: '提高', prereq: '二分查找、整数除法', time: 12, tags: '二分答案 单调性 可行性 切绳 砍树', summary: '当可行性随候选值单调变化时，用二分查找求最大或最小可行值。', tip: '先证明可行值位于哪一侧，再根据要找的边界确定区间的更新方式。' },
  { id: 'dsu', file: 'dsu.html', section: '数据结构', title: '并查集', english: 'Disjoint Set Union', level: '提高', prereq: '数组、循环、递归、排序', time: 16, tags: '并查集 DSU 路径压缩 按大小合并 连通性 修复公路', summary: '合并不相交的集合，快速判断两个元素是否已经连通。', tip: '先找出两个元素所在集合的根，只在根不同的时候合并。' },
  { id: 'knapsack', file: 'knapsack.html', section: '动态规划', title: '背包问题', english: 'Knapsack Problems', level: '提高', prereq: '数组、循环、枚举', time: 32, tags: '背包问题 0-1 背包 01背包 完全背包 多重背包 二进制拆分 分组背包 动态规划 恰好装满', summary: '按取用次数和分组约束区分四类背包，推导各自的转移，并统计恰好装满的方案数。', tip: '先判断物品能选几次、同组是否互斥，再确定转移读取上一轮还是当前轮。' },
  { id: 'topological-sort', file: 'topological-sort.html', section: '图论', title: '拓扑排序', english: 'Topological Sort', level: '提高', prereq: '有向图、邻接表、队列', time: 23, tags: '拓扑排序 Kahn DAG 有向无环图 入度 队列 判环 唯一性 杂务', summary: '用入度安排有先后依赖的任务，判断是否有环、顺序是否唯一。', tip: '队列里存的是所有先修条件都已经处理完的点，不是刚在图上遇到的点。' },
  { id: 'dijkstra', file: 'dijkstra.html', section: '图论', title: 'Dijkstra 算法', english: 'Dijkstra’s Algorithm', level: '进阶', prereq: '邻接表、广度优先搜索、优先队列', time: 29, tags: 'Dijkstra 迪杰斯特拉 非负权 单源最短路 松弛 小根堆 堆优化 反图', summary: '在非负权图上求单源最短路，对比直接扫描和小根堆选点。', tip: '堆里的是入堆时的距离；取出后先检查它是否仍等于当前记录。' },
  { id: 'fenwick', file: 'fenwick.html', section: '数据结构', title: '树状数组', english: 'Fenwick Tree', level: '进阶', prereq: '数组、前缀和与差分、二进制', time: 17, tags: '树状数组 Fenwick BIT lowbit 单点修改 区间求和 区间加', summary: '在数组发生单点修改后，仍能快速查询任意区间的元素之和。', tip: '每个位置存一个以它为右端点的区间和；查询时向左取不重叠的区间。' },
  { id: 'sam', file: 'sam.html', section: '字符串', title: '后缀自动机', english: 'Suffix Automaton', level: '高阶', prereq: '字符串、集合、有向图', time: 36, tags: 'SAM Suffix Automaton endpos 后缀链接 clone 克隆 不同子串', summary: '用有向图表示字符串的全部子串，统计不同子串的个数和出现次数。', tip: '区分字符转移和后缀链接：前者对应在末尾添加字符，后者对应取后缀。' },
  { id: 'roadmap', file: 'roadmap.html', section: '学习路线', title: '学习路线', time: 4, tip: '不必按目录顺序读完。能独立解决一个小问题，就可以试着往前走一步。' },
  { id: 'home', file: 'index.html', section: '首页', title: '首页' }
];

export const topicURL = id => pages.find(p => p.id === id)?.file ?? `roadmap.html#${id}`;
