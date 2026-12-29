掌握数组和循环后，可以从[二分查找](binary-search.html)开始，也可以根据已学的知识选择以下路线。

- **查找与最优化**：[二分查找](binary-search.html) 利用数组的有序性缩小查找范围。[二分答案](binary-answer.html) 把同样的思路用于最优化问题，前提是能判断一个候选值是否可行，且判断结果具有单调性。
- **区间求和与修改**：先学习[前缀和与差分](prefix-sum.html)，分别处理静态区间求和与批量修改。若查询和修改交替进行，可以进一步学习[树状数组](fenwick.html)，根据下标的二进制表示推导每次操作涉及的区间。
- **数对与连续区间**：先学习[双指针](two-pointers.html)，理解何时可以排除一批数对，再学习[滑动窗口](sliding-window.html)，用两个同向移动的端点寻找满足条件的最短区间。
- **线性数据结构**：先学[栈与队列](stack.html)，比较元素何时取出；两端都要操作时用[双端队列](deque.html)，每次要取当前最优元素时用[堆与优先队列](heap.html)。找两侧最近的更大或更小位置时用[单调栈](monotone-stack.html)；区间一直向右移动，只问最值时用[单调队列](monotone-queue.html)。
- **平衡树**：要在插入、删除之后继续查询排名或第几小，可以学习 [Treap](treap.html) 和 [Splay](splay.html)。Treap 用随机优先级控制树形；Splay 在访问后旋转结点，不需要随机数。两篇也分别用分裂、合并和两次伸展定位序列中的区间。
- **图论与搜索**：先学[图的存储与遍历](graph.html)，掌握怎样保存顶点之间的关系，再对照[深度优先搜索](dfs.html)与[广度优先搜索](bfs.html)。遇到先修依赖时学[拓扑排序](topological-sort.html)；最短路按下表选择。若道路不断增加、只需询问两点是否连通，可以用[并查集](dsu.html)。
- **动态规划**：从[状态与转移](dp.html)入手，区分求最优值和数方案。按物品选择规则决定如何转移时，学[背包问题](knapsack.html)；按先后次序取出不必连续的元素时，先分清是对单序列求[最长上升子序列](lis.html)，还是对双序列求[最长公共子序列](lcs.html)。

- **树上问题**：从[树形 DP](tree-dp.html)学习怎样把各棵子树的结果合并，再用它求[树的直径](tree-diameter.html)。若操作涉及两点间的路径，只需在全部操作后统计时用[树上差分](tree-difference.html)；修改和查询交替出现时，学[树链剖分](hld.html)。
- **有向图建模**：先学[强连通分量](scc.html)，再用它求解 [2-SAT](two-sat.html) 中「两个条件至少一个成立」的约束。若边有容量限制，从[网络流](flow.html)的增广路入手，再学 [Dinic 算法](dinic.html)怎样在同一轮分层中多次增广。
- **字符串匹配**：匹配一个模式串时，对照 [KMP](kmp.html) 与 [Z 函数](z-function.html)记录的长度；同时匹配多个模式串时，再学 [AC 自动机](ac-automaton.html)怎样把字典树与失配回退结合起来。

- **区间维护与历史版本**：先学[分块](block-decomposition.html)，看整块和零散元素怎样分别处理；需要查询旧版本时学[可持久化数据结构](persistent.html)，再对照[主席树](persistent-segment.html)和[整体二分](parallel-binary-search.html)如何求静态区间第 k 小。
- **计算几何**：先读[基础几何](geometry-basic.html)，再用[叉积与方向](cross-product.html)判断三点的转向，最后看[凸包](convex-hull.html)怎样用转向决定是否保留一个点。

- **离线分治**：理解[分治](divide.html)中如何在归并时统计逆序对后，学 [CDQ 分治](cdq.html)怎样在合并时统计跨区间的贡献。如果操作有已知的有效时间段，先学[可撤销并查集](rollback-dsu.html)，再读[线段树分治](segment-tree-divide.html)，处理既加边又删边的连通性询问。
- **树上路径统计**：先学习[树的重心](centroid-node.html)怎样控制删点后各块的规模，再用[点分治](centroid.html)给路径分组。
- **树上高级结构**：在[树上差分](tree-difference.html)之后学习[树上差分进阶](tree-difference-advanced.html)的点权与边权路径加法；需要在线维护复杂路径信息时学习[树链剖分进阶](hld-advanced.html)。若每次只给少量关键点，使用[虚树](virtual-tree.html)压缩一次树上问题；若每个点只有一条出边，学习[基环树与函数图](functional-graph.html)。子树统计则可用[树上启发式合并](dsu-on-tree.html)，动态最近点查询可用[点分树](point-tree.html)。
- **数论工具**：先学[扩展欧几里得与线性丢番图方程](exgcd.html)，再按模数是否互质选择[模运算与逆元](mod-inverse.html)或[中国剩余定理](crt.html)。若题目只涉及异或和，学习[异或线性基](linear-basis.html)维护可表示集合。
- **线段树专题**：要在指定横坐标求多条直线或线段的最大值，用[李超线段树](li-chao.html)；要将区间内超过上限的元素截断并查询区间和，用[吉司机线段树](segment-tree-beats.html)。
- **几何点对**：求最远点对时，可以先做凸包，再用[旋转卡壳](rotating-calipers.html)筛选候选点；求[最近点对](closest-pair.html)则对全部点分治，不能只看凸包。
- **字符串的子串结构**：用[后缀数组与 LCP](suffix-array.html)按字典序整理后缀，或用[后缀自动机](sam.html)统计不同子串及其出现次数。若关心子串是否为回文，可学 [Manacher](manacher.html) 怎样计算各中心的回文半径。

**图论算法怎么选**

| 题目要你做什么 | 先检查什么 | 建议阅读 |
| --- | --- | --- |
| 判断从起点能否走到某点，或找出所有可达点 | 是否按边的方向走；只问可达，不要求最短 | [深度优先搜索](dfs.html)或[广度优先搜索](bfs.html) |
| 求最少走几条边 | 边无权，或每一步的代价是同一个正数 | [广度优先搜索](bfs.html) |
| 给有先后依赖的任务排顺序 | 每项依赖约束两个任务的先后；有向环意味着无解 | [拓扑排序](topological-sort.html) |
| 从一个起点出发，最小化权为 1 的边数 | 所有边权都在 0 和 1 中 | [0-1 BFS](zero-one-bfs.html) |
| 从一个起点出发，求最小边权和 | 边权可以不同，但不能有负权边 | [Dijkstra 算法](dijkstra.html) |
| 从一个起点出发，求允许负边的最短路 | 先区分哪些点会受到源点可达负权环的影响 | [Bellman–Ford 与 SPFA](bellman-ford.html) |
| 一次求很多点对的最短路 | 顶点数较少；允许负权边，但若从起点经负权环可到终点，则该点对没有有限的最短距离 | [Floyd 算法](floyd.html) |

若还不确定题目中的对象该作顶点还是边，先看[图的存储与遍历](graph.html)。

@difficulty

下方标有难度的专题可以直接阅读，其余专题暂时只列出名称。

@roadmap
