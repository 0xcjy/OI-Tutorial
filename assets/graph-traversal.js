(() => {
  'use strict';
  // 标记紧贴对应语句，导出代码时去掉标记并计算行号。
  function algorithm(source, execute) {
    const lines = Object.create(null);
    const code = source.split('\n').map((s, i) => s.replace(/^(\w+)\|/, (_, tag) => {
      lines[tag] = i + 1;
      return '';
    })).join('\n');
    return { code, run(g, params, emit) {
      const { n, edges, directed, s, t, root } = g;
      const adj = Array.from({ length: n + 1 }, () => []);
      edges.forEach(([u, v], e) => {
        adj[u].push([v, e]);
        if (!directed) adj[v].push([u, e]);
      });
      const state = { visited: [], done: [], chosen: [], rows: {}, list: [], label: '' };
      function frame(tag, action, text, vars = {}, extra = {}) {
        if (!lines[tag]) throw Error(`未找到代码行 ${tag}`);
        const { u, v, e } = vars;
        emit({ ...state, event:tag, line: lines[tag], action, text, vars,
          ...(u != null && { u }), ...(v != null && { v }), ...(e != null && { edge: e }), ...extra });
      }
      execute({ n, s, t, root, adj, edges, state, frame, arr: (x = 0) => Array(n + 1).fill(x) });
    } };
  }

  const bfs = algorithm(`vector<int> bfs(const vector<vector<int>> &g, int s) {
init|  vector<int> dis(g.size(), -1);
  queue<int> q;
  dis[s] = 0;
seed|  q.push(s);
  while (!q.empty()) {
    int u = q.front();
pop|    q.pop();
loop|    for (int v : g[u]) {
check|      if (dis[v] != -1) continue;
set|      dis[v] = dis[u] + 1;
push|      q.push(v);
    }
finish|  }
end|  return dis;
}`, ({ n, s, adj, state, frame, arr }) => {
    const dis = arr(-1), q = state.list, fa = arr();
    state.label = '队列（队首在左）';
    const show = (...args) => { state.rows = {dis:dis.slice(1),fa:fa.slice(1)}; frame(...args); };
    show('init', 'start', '按边数计算最短距离，忽略边权。初始距离 −1 表示尚未到达。', { n, s });
    dis[s] = 0;
    state.visited.push(s);
    q.push(s);
    show('seed', 'write', `起点 ${s} 的距离为 0，将它加入队列。`, { s }, { u: s });
    while (q.length) {
      const u = q.shift();
      show('pop', 'step', `取出队首 ${u}，检查它的邻点。`, { u, 'dis[u]': dis[u] }, { key: true });
      for (const [v, e] of adj[u]) {
        const vars = { u, v, e };
        show('check', 'compare', dis[v] < 0 ? `沿 ${u} → ${v} 首次到达 ${v}。` : `${v} 的距离已经确定为 ${dis[v]}，跳过这条边。`, vars);
        if (dis[v] >= 0) continue;
        dis[v] = dis[u] + 1;
        fa[v] = u;
        state.chosen.push(e);
        state.visited.push(v);
        show('set', 'write', `从 ${u} 再走一步，dis[${v}] = ${dis[u]} + 1 = ${dis[v]}。`, vars);
        q.push(v);
        show('push', 'write', `${v} 加入队尾，等待处理。`, vars);
      }
      state.done.push(u);
      show('finish', 'step', `点 ${u} 的邻边已检查完。`, { u });
    }
    show('end', 'end', `队列为空，从 ${s} 可到达 ${state.done.length} 个点（含起点）。未到达的点距离为 −1。`, { s }, { result: dis.slice(1) });
  });

  const dfs = algorithm(`vector<vector<int>> g;
init|vector<int> ord, vis;
void dfs(int u) {
  vis[u] = 1;
visit|  ord.push_back(u);
  for (int v : g[u]) {
check|    if (vis[v]) continue;
call|    dfs(v);
back|  }
exit|}
vector<int> solve(int s) {
  vis.assign(g.size(), 0);
  ord.clear();
seed|  dfs(s);
end|  return ord;
}`, ({ n, s, adj, state, frame, arr }) => {
    const ord = state.visited, stack = state.list, num = arr(), exit = arr();
    state.label = '递归栈（栈顶在右）';
    const show = (...args) => { state.rows = {'访问次序':num.slice(1),'退出次序':exit.slice(1)}; frame(...args); };
    show('seed', 'start', `从 ${s} 开始，按输入边的顺序递归访问尚未到达的邻点。`, { s, n });
    function visit(u) {
      stack.push(u);
      num[u] = ord.push(u);
      show('visit', 'write', `进入 ${u}，这是第 ${num[u]} 个访问的点。`, { u }, { key: true });
      for (const [v, e] of adj[u]) {
        const vars = { u, v, e };
        show('check', 'compare', num[v] ? `检查 ${u} → ${v}，${v} 已访问，跳过。` : `检查 ${u} → ${v}，${v} 尚未访问。`, vars);
        if (num[v]) continue;
        state.chosen.push(e);
        show('call', 'step', `沿树边 ${u} → ${v} 深入，暂时保留 ${u} 的扫描位置。`, vars);
        visit(v);
        show('back', 'step', `从 ${v} 返回 ${u}，继续扫描下一条边。`, vars, {returning:true});
      }
      stack.pop();
      exit[u] = state.done.push(u);
      show('exit', 'step', `${u} 的所有邻边都已检查，退出本层递归。`, { u });
    }
    visit(s);
    show('end', 'end', `从 ${s} 出发的访问顺序为 ${ord.join(' → ')}。`, { s }, { result: ord.slice() });
  });

  const topo = algorithm(`vector<int> topo(const vector<vector<int>> &g) {
  int n = g.size() - 1;
init|  vector<int> deg(n + 1), ord;
  queue<int> q;
  for (int u = 1; u <= n; ++u)
count|    for (int v : g[u]) ++deg[v];
  for (int u = 1; u <= n; ++u)
seed|    if (!deg[u]) q.push(u);
  while (!q.empty()) {
    int u = q.front();
    q.pop();
pop|    ord.push_back(u);
    for (int v : g[u]) {
dec|      --deg[v];
push|      if (!deg[v]) q.push(v);
    }
finish|  }
cycle|  if ((int)ord.size() < n) return {};
end|  return ord;
}`, ({ n, adj, state, frame, arr }) => {
    const deg = arr(), pos = arr(), ord = [], q = state.list;
    state.label = '零入度队列（队首在左）';
    const show = (...args) => { state.rows = { deg: deg.slice(1), '输出次序': pos.slice(1) }; frame(...args); };
    show('init', 'start', '先统计入度，每条有向边都为终点增加一份依赖。', { n });
    for (let u = 1; u <= n; ++u) for (const [v, e] of adj[u]) {
      ++deg[v];
      show('count', 'write', `计入 ${u} → ${v}，点 ${v} 的入度变为 ${deg[v]}。`, { u, v, e });
    }
    for (let u = 1; u <= n; ++u) {
      if (!deg[u]) { q.push(u); state.visited.push(u); }
      show('seed', deg[u] ? 'compare' : 'write', deg[u] ? `${u} 仍有 ${deg[u]} 条入边，暂不入队。` : `${u} 没有前置依赖，加入队尾。`, { u });
    }
    while (q.length) {
      const u = q.shift();
      pos[u] = ord.push(u);
      show('pop', 'write', `取出 ${u}，放在拓扑序的第 ${pos[u]} 位。`, { u }, { key: true });
      for (const [v, e] of adj[u]) {
        --deg[v];
        state.chosen.push(e);
        show('dec', 'write', `移除依赖 ${u} → ${v}，剩余入度为 ${deg[v]}。`, { u, v, e });
        if (!deg[v]) { q.push(v); state.visited.push(v); }
        show('push', deg[v] ? 'compare' : 'write', deg[v] ? `${v} 还需等待其他前驱。` : `${v} 的入度降至 0，加入队尾。`, { u, v, e });
      }
      state.done.push(u);
      show('finish', 'step', `${u} 的出边已全部处理。`, { u });
    }
    const ok = ord.length === n;
    show(ok ? 'end' : 'cycle', 'end', ok ? `得到一组拓扑序 ${ord.join(' → ')}。` : `队列已空，只输出了 ${ord.length} 个点。剩余子图含有向环，不存在拓扑序。`, { n, cnt: ord.length }, { result: ok ? ord : [] });
  });

  const scc = algorithm(`vector<vector<int>> g;
vector<int> dfn, low, id, st;
int tim, cnt;
void tarjan(int u) {
  dfn[u] = low[u] = ++tim;
visit|  st.push_back(u);
  for (int v : g[u]) {
check|    if (!dfn[v]) {
call|      tarjan(v);
back|      low[u] = min(low[u], low[v]);
instack|    } else if (!id[v]) {
relax|      low[u] = min(low[u], dfn[v]);
    }
  }
test|  if (dfn[u] != low[u]) return;
newid|  ++cnt;
  int v;
  do {
    v = st.back();
    st.pop_back();
assign|    id[v] = cnt;
  } while (v != u);
}
vector<int> solve(int n) {
init|  tim = cnt = 0;
  st.clear();
  dfn.assign(n + 1, 0);
  low = id = dfn;
  for (int u = 1; u <= n; ++u)
seed|    if (!dfn[u]) tarjan(u);
end|  return id;
}`, ({ n, adj, state, frame, arr }) => {
    const dfn = arr(), low = arr(), id = arr(), st = state.list;
    let tim = 0, cnt = 0;
    const calls=[];
    state.label = '分量栈（栈顶在右）';
    const show = (tag, action, text, vars, extra) => {
      state.rows = { dfn: dfn.slice(1), low: low.slice(1), id: id.slice(1) };
      frame(tag, action, text, { ...vars, tim, cnt }, {calls:[...calls],returning:tag==='back',...extra});
    };
    show('init', 'start', '按点号检查所有连通区域。dfn 为访问次序，id 为分量编号，0 表示尚未分组。', { n });
    function visit(u) {
      calls.push(u);
      dfn[u] = low[u] = ++tim;
      state.visited.push(u);
      st.push(u);
      show('visit', 'write', `首次到达 ${u}，令 dfn 和 low 都为 ${tim}，压入分量栈。`, { u }, { key: true });
      for (const [v, e] of adj[u]) {
        const vars = { u, v, e };
        show('check', 'compare', `检查 ${u} → ${v}，终点${dfn[v] ? '已经' : '尚未'}访问。`, vars);
        if (!dfn[v]) {
          state.chosen.push(e);
          show('call', 'step', `沿树边递归处理 ${v}。`, vars);
          visit(v);
          calls.pop();
          const old = low[u];
          low[u] = Math.min(old, low[v]);
          show('back', 'write', `从 ${v} 返回，low[${u}] = min(${old}, ${low[v]}) = ${low[u]}。`, vars);
        } else if (!id[v]) {
          const old = low[u];
          low[u] = Math.min(old, dfn[v]);
          show('relax', 'write', `${v} 仍在分量栈中，low[${u}] = min(${old}, dfn[${v}]) = ${low[u]}。`, vars);
        } else show('instack', 'compare', `${v} 已属于分量 ${id[v]}，这条边不更新 low。`, vars);
      }
      show('test', 'compare', low[u] === dfn[u] ? `${u} 的 low 等于 dfn，可从栈顶弹出一个完整分量。` : `low[${u}] < dfn[${u}]，递归返回，但保留 ${u} 在分量栈中。`, { u });
      if (low[u] !== dfn[u]) return;
      ++cnt;
      show('newid', 'step', `建立第 ${cnt} 个分量，直到弹出 ${u} 为止。`, { u }, { key: true });
      let v;
      do {
        v = st.pop();
        id[v] = cnt;
        state.done.push(v);
        show('assign', 'write', `弹出 ${v}，记入分量 ${cnt}。`, { u, v });
      } while (v !== u);
    }
    for (let u = 1; u <= n; ++u) if (!dfn[u]) {
      show('seed', 'step', `从未访问的点 ${u} 开始搜索。`, { u });
      visit(u);
      calls.pop();
    }
    show('end', 'end', `共找到 ${cnt} 个强连通分量，id 相同的点可以互相到达。`, { n }, { result: id.slice(1) });
  });

  const lca = algorithm(`vector<vector<int>> g;
int dep[15], up[15][4];
void dfs(int u, int p) {
set|  up[u][0] = p;
  for (int j = 1; j < 4; ++j)
table|    up[u][j] = up[up[u][j - 1]][j - 1];
  for (int v : g[u]) {
check|    if (v == p) continue;
depth|    dep[v] = dep[u] + 1;
call|    dfs(v, u);
  }
back|}
int lca(int x, int y, int rt) {
init|  dep[rt] = 0;
seed|  dfs(rt, rt);
swap|  if (dep[x] < dep[y]) swap(x, y);
  for (int j = 3; j >= 0; --j)
align|    if (dep[x] - dep[y] >= (1 << j)) x = up[x][j];
same|  if (x == y) return x;
  for (int j = 3; j >= 0; --j) {
test|    if (up[x][j] == up[y][j]) continue;
jump|    x = up[x][j], y = up[y][j];
  }
end|  return up[x][0];
}`, ({ n, s, t, root, adj, state, frame, arr }) => {
    const dep = arr(-1), up = Array.from({ length: 4 }, () => arr());
    const st = state.list;
    state.label = '建树递归栈（栈顶在右）';
    function show(...args) {
      state.rows = { dep: dep.slice(1) };
      up.forEach((row,j) => { state.rows[`${1<<j} 步祖先`] = row.slice(1); });
      frame(...args);
    }
    dep[root] = 0;
    show('init', 'start', `以 ${root} 为根，求 ${s} 和 ${t} 的最近公共祖先。最多 14 个点，预处理 1、2、4、8 步祖先即可。`, { rt: root, x: s, y: t }, { u: root });
    function visit(u, p) {
      st.push(u);
      state.visited.push(u);
      up[0][u] = p;
      show('set', 'write', u === p ? '根的祖先始终取根自身，向上跳不会越界。' : `点 ${u} 的父亲是 ${p}。`, { u, p }, { key: true });
      for (let j = 1; j < 4; ++j) {
        const mid = up[j-1][u];
        up[j][u] = up[j-1][mid];
        show('table', 'write', `${u} 向上跳 ${1<<j} 步，先到 ${mid}，再跳 ${1<<(j-1)} 步到 ${up[j][u]}。`, { u, j, mid }, { v: up[j][u] });
      }
      for (const [v,e] of adj[u]) {
        const vars = { u, v, e, p };
        show('check', 'compare', v === p ? `${v} 是父亲，跳过反向边。` : `沿 ${u} → ${v} 访问孩子。`, vars);
        if (v === p) continue;
        dep[v] = dep[u] + 1;
        state.chosen.push(e);
        show('depth', 'write', `孩子 ${v} 的深度为 ${dep[u]} + 1 = ${dep[v]}。`, vars);
        show('call', 'step', `进入 ${v} 的子树。`, vars);
        visit(v,u);
      }
      st.pop();
      state.done.push(u);
      show('back', 'step', `点 ${u} 的子树处理完毕。`, { u });
    }
    show('seed', 'step', `从根 ${root} 开始填表，0 表示尚未计算的祖先。`, { u: root });
    visit(root,root);
    let x = s, y = t;
    state.label = '当前查询点 x、y';
    function query(tag, action, text, j, extra = {}) {
      state.list = [x,y];
      show(tag,action,text,{ x,y,...(j!=null && { j, '步长':1<<j }) },{u:x,v:y,...extra});
    }
    if (dep[x] < dep[y]) [x,y] = [y,x];
    query('swap','step',`令较深的点为 x。现在 x = ${x}，y = ${y}，深度差为 ${dep[x]-dep[y]}。`,null,{key:true});
    for (let j=3;j>=0;--j) {
      const d = dep[x]-dep[y], old=x;
      if (d >= (1<<j)) x=up[j][x];
      query('align',old===x?'compare':'write',old===x ? `深度差 ${d} 小于 ${1<<j}，跳过这一档。` : `从 ${old} 向上跳 ${1<<j} 步到 ${x}。`,j,{jumps:old===x?[]:[[old,x]]});
    }
    if (x===y) {
      query('same','end',`深度对齐后两点重合，最近公共祖先是 ${x}。`,null,{result:x});
      return;
    }
    query('same','compare','两点同深且不同，从大到小尝试同步向上跳。',null,{key:true});
    for(let j=3;j>=0;--j) {
      const a=up[j][x], b=up[j][y];
      query('test','compare',`向上 ${1<<j} 步分别到 ${a}、${b}，${a===b?'祖先相同，改试更小步长':'祖先不同，可以同步跳跃'}。`,j,{probes:[[x,a],[y,b]]});
      if(a===b) continue;
      const jumps=[[x,a],[y,b]];
      x=a; y=b;
      query('jump','write',`两点同步上移至 ${x}、${y}，仍在公共祖先下方。`,j,{key:true,jumps});
    }
    const ans=up[0][x];
    query('end','end',`${x}、${y} 的父亲相同，${s} 和 ${t} 的最近公共祖先是 ${ans}。`,null,{u:ans,v:ans,result:ans,jumps:[[x,ans],[y,ans]]});
  });

  Object.assign(window.labAlgorithms ||= {}, { bfs, dfs, 'topological-sort': topo, scc, lca });
})();
