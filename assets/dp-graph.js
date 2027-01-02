(() => {
  'use strict';
  const check=(ok,msg)=>{if(!ok)throw Error(msg);};
  const points=n=>Array.from({length:n},(_,i)=>i+1);
  const table=(r,c,v=null)=>Array.from({length:r},()=>Array(c).fill(v));
  const fmt=x=>x===Infinity?'∞':String(x);
  const cost=x=>x<0?`(${x})`:String(x);
  const pathText=path=>path.join(' → ');
  const source=(at,label,best=true)=>({at,label,best});
  const edgeFormat='每行一条边，不允许自环或重边。';
  const weightedFormat='边权为 −99 到 99 的整数。';
  function read(input,id) {
    const tsp=id==='bitmask-dp',directed=id==='dag-dp',tree=!tsp&&!directed;
    const limit=tsp?6:10;
    check(typeof input==='string'&&input.trim()&&input.length<=3000,'请输入图数据，最多 3000 个字符。');
    const lines=input.trim().split(/\r?\n/).map(s=>s.trim().split(/\s+/));
    function row(i,k){
      const a=lines[i];
      check(a?.length===k&&a.every(x=>/^[+-]?\d+$/.test(x)&&Number.isSafeInteger(+x)),`第 ${i+1} 行需要 ${k} 个整数。`);
      return a.map(Number);
    }
    const [n,m]=row(0,2);
    check(n>=1&&n<=limit,`点数 n 应在 1 到 ${limit} 之间。`);
    check(m>=0&&m<=n*(n-1)/(directed?1:2),'边数 m 超出范围。');
    if(tree)check(m===n-1,'树必须有 n−1 条边。');
    const offset=id==='tree-dp'?2:1;
    check(lines.length===offset+m,`请核对首行及数据行数，应有 ${offset+m} 行。`);
    const ids=points(n),adj=Array.from({length:n+1},()=>[]),deg=Array(n+1).fill(0);
    const w=offset===2?[0,...row(1,n)]:[];
    check(w.every(x=>Math.abs(x)<=99),'点权应在 −99 到 99 之间。');
    for(let i=offset;i<lines.length;i++){
      const [u,v,d=1]=row(i,tree?2:3);
      check(u>=1&&u<=n&&v>=1&&v<=n,`第 ${i+1} 行点号应在 1 到 ${n} 之间。`);
      check(u!==v,`第 ${i+1} 行包含自环。`);
      check(!adj[u].some(e=>e.v===v),`第 ${i+1} 行包含重复边。`);
      check(Math.abs(d)<=99,`第 ${i+1} 行边权应在 −99 到 99 之间。`);
      adj[u].push({v,d});deg[v]++;
      if(!directed)adj[v].push({v:u,d});
    }
    if(tree){
      const seen=new Set([1]);
      for(const u of seen)for(const {v} of adj[u])seen.add(v);
      check(seen.size===n,'树必须连通，请检查是否有孤立点或环。');
    }
    if(directed){
      const left=deg.slice(),q=ids.filter(u=>!left[u]);
      for(const u of q)for(const {v} of adj[u])if(!--left[v])q.push(v);
      check(q.length===n,'输入图中存在有向环，无法按拓扑序计算最长路。');
    }
    return {n,ids,adj,w,deg};
  }
  // 从代码上的行锚点生成高亮映射，页面仅展示去掉锚点的 C++。
  function lesson(id,sample,format,body,solve){
    const lines=new Map();
    const code=('#include<bits/stdc++.h>\nusing namespace std;\nusing ll = long long;\n'+body).split('\n').map((line,i)=>line.replace(/ *@(\w+)$/,(_,key)=>{
      check(!lines.has(key),'代码行标记重复。');lines.set(key,i+1);return '';
    })).join('\n');
    return {sample,format,code,run(input,mode,emit){
      const g=read(input,id);
      function make(rows,cols,strip){
        const grid=table(rows.length,cols.length);
        const show=(key,action,phase,text,info={})=>{
          check(lines.has(key),'未找到对应代码行。');
          emit({grid,rows,cols,strip,active:[],chosen:[],route:[],path:[],vars:{},from:[],line:lines.get(key),text,phase,action,meaning:text,...info});
        };
        return {grid,show};
      }
      solve(g,make);
    }};
  }

  const independent=lesson('tree-dp',`7 6
5 4 3 6 1 7 2
1 2
1 3
2 4
2 5
3 6
3 7`,
    '首行 n m，1 ≤ n ≤ 10。第二行按点号给出 n 个整数点权（−99 至 99），随后 m 行 u v 为无向树边。以 1 为根，相邻点不能同时选，可选空集。',
    `// g 是双向邻接表，w 是点权。每次从空的 ans 开始。
vector<int> g[11], ans;
ll w[11], f[11][2];
void dfs(int u, int p) {
  f[u][0] = 0; f[u][1] = w[u]; @init
  for (int v : g[u]) if (v != p) {
    dfs(v, u); @go
    f[u][0] += max(f[v][0], f[v][1]); @skip
    f[u][1] += f[v][0]; @take
  }
}
void pick(int u, int p, bool par) {
  bool take = !par && f[u][1] > f[u][0]; @choose
  if (take) ans.push_back(u); @push
  for (int v : g[u]) if (v != p) pick(v, u, take);
}
ll solve() {
  dfs(1, 0); @start
  pick(1, 0, false); @recover
  return max(f[1][0], f[1][1]); @end
}`,
    ({ids,adj,w},make)=>{
      const {grid,show}=make(ids.map(u=>`点 ${u}`),['不选','选'],w.slice(1));
      const chosen=[],path=[],why=ids.map(()=>[[],[]]);
      const meaning=(u,t)=>`在点 ${u} 的子树中，${t?'选':'不选'}点 ${u} 时的最大点权和。`;
      show('start','start','确定状态','以 1 为根。每个点存两个答案，只禁止父子同时入选。',{key:true,u:1});
      function dfs(u,p){
        const i=u-1,dp=grid[i];dp[0]=0;dp[1]=w[u];
        show('init','write','进入子树',`暂时只看点 ${u}，不选得 0，选它得 ${w[u]}。`,{u,cell:[i,1],vars:{u,p,w:w[u]},active:[i],key:true,meaning:meaning(u,1)});
        for(const {v} of adj[u])if(v!==p){
          show('go','step','先算孩子',`先处理点 ${v} 的整棵子树，再把它的贡献交给点 ${u}。`,{u,v,route:[u,v],vars:{u,v},active:[v-1]});
          dfs(v,u);
          const [a,b]=grid[v-1],base=dp[0],best=Math.max(a,b);
          const candidates=[source([v-1,0],`不选 ${v} 得 ${a}`,a>=b),source([v-1,1],`选 ${v} 得 ${b}`,b>a)];
          show('skip','compare','比较孩子状态',`不选 ${u} 时，可自由选择孩子 ${v} 的状态。取 max(${a}, ${b}) = ${best}。`,{u:v,v:u,route:[v,u],cell:[i,0],from:candidates,vars:{u,v,a,b},meaning:meaning(u,0)});
          dp[0]+=best;why[i][0].push(...candidates);
          show('skip','write','累加自由选择',`点 ${u} 不选，加入孩子 ${v} 的最优贡献，${base} + ${best} = ${dp[0]}。`,{u:v,v:u,cell:[i,0],from:why[i][0],vars:{u,v,原值:base,贡献:best},meaning:meaning(u,0)});
          const prev=dp[1];dp[1]+=a;
          why[i][1].push(source([v-1,0],`选 ${u} 时，孩子 ${v} 只能不选，贡献 ${a}`));
          show('take','write','排除相邻点',`选 ${u} 必须放弃 ${v}，总和从 ${prev} 变为 ${prev} + ${a} = ${dp[1]}。`,{u:v,v:u,route:[v,u],cell:[i,1],from:why[i][1],vars:{u,v,原值:prev,贡献:a},meaning:meaning(u,1)});
        }
      }
      dfs(1,0);
      const result=Math.max(...grid[0]);
      show('recover','step','还原方案',`根没有父亲，最大点权和为 max(${grid[0].join(', ')}) = ${result}。从根向下还原，并列时优先不选。`,{u:1,key:true});
      function pick(u,p,par){
        const i=u-1,t=Number(!par&&grid[i][1]>grid[i][0]);
        if(t)chosen.push(u);path.push([i,t]);
        show(t?'push':'choose','step','还原方案',par?`父亲 ${p} 已选，因此点 ${u} 不能选。`:`点 ${u} 不选得 ${grid[i][0]}，选择得 ${grid[i][1]}，本次${t?'选取':'跳过'}它。`,{u,path,chosen,cell:[i,t],meaning:meaning(u,t),from:why[i][t],vars:{u,par,take:!!t},active:[i]});
        for(const {v} of adj[u])if(v!==p)pick(v,u,!!t);
      }
      pick(1,0,false);
      const solution=chosen.length?'选取点 '+chosen.join('、'):'不选任何点';
      show('end','end','最优独立集',`${solution}，最大点权和为 ${result}。`,{result,solution,path,chosen,active:chosen.map(u=>u-1),vars:{ans:result}});
    });

  const reroot=lesson('rerooting',`6 5
1 2
1 3
2 4
2 5
5 6`,
    '首行 n m，1 ≤ n ≤ 10，随后 m 行 u v 为无向树边。边长为 1。先以 1 为根，再求每个点到全树各点的距离和。',
    `// g 为树的双向邻接表。down 只计子树，ans 计全树。
int n, sz[11];
ll down[11], ans[11];
vector<int> g[11];
void dfs1(int u, int p) {
  sz[u] = 1; down[u] = 0; @init
  for (int v : g[u]) if (v != p) {
    dfs1(v, u); @desc
    sz[u] += sz[v]; @size
    down[u] += down[v] + sz[v]; @add
  }
}
void dfs2(int u, int p) {
  for (int v : g[u]) if (v != p) {
    ans[v] = ans[u] + n - 2 * sz[v]; @shift
    dfs2(v, u); @next
  }
}
void solve() {
  dfs1(1, 0); @start
  ans[1] = down[1]; @root
  dfs2(1, 0); @again
} @end`,
    ({n,ids,adj},make)=>{
      const {grid,show}=make(ids.map(u=>`点 ${u}`),['子树大小','子树距离和','全树距离和'],ids);
      const sub=ids.map(u=>[u]);
      show('start','start','第一遍 DFS','从 1 出发，先自底向上计算子树大小和子树内距离和。',{key:true,u:1});
      function first(u,p){
        const i=u-1,dp=grid[i],sizes=[],sums=[];dp[0]=1;dp[1]=0;
        show('init','write','初始化子树',`点 ${u} 自己占一个位置，到自身的距离为 0。`,{u,cell:[i,0],vars:{u,p},key:true});
        for(const {v} of adj[u])if(v!==p){
          show('desc','step','递归下降',`沿 ${u} → ${v} 进入子树。`,{u,v,route:[u,v],vars:{u,v}});
          first(v,u);sub[i].push(...sub[v-1]);
          const [size,d]=grid[v-1];dp[0]+=size;
          sizes.push(source([v-1,0],`子树 ${v} 含 ${size} 个点`));
          show('size','write','汇总大小',`把点 ${v} 的 ${size} 个子树成员计入 ${u}，现在共 ${dp[0]} 个点。`,{u:v,v:u,chosen:sub[i],cell:[i,0],from:sizes,vars:{u,v},meaning:`以 1 为根时，点 ${u} 的子树含自身的点数。`});
          const prev=dp[1];dp[1]+=d+size;
          sums.push(source([v-1,1],`子树 ${v} 内原有的距离和 ${d}`),source([v-1,0],`额外经过父边 ${size} 次`));
          show('add','write','累加距离',`从 ${u} 到 ${v} 子树内每个点都多走一步，${prev} + ${d} + ${size} = ${dp[1]}。`,{u:v,v:u,route:[v,u],cell:[i,1],from:sums,vars:{u,v},meaning:`点 ${u} 到其子树内所有点的距离和。`});
        }
      }
      first(1,0);grid[0][2]=grid[0][1];
      show('root','write','确定根答案',`根 1 的子树就是整棵树，距离和为 ${grid[0][2]}。`,{u:1,cell:[0,2],from:[source([0,1],'根的子树包含全部点')],key:true});
      show('again','step','第二遍 DFS','沿父边向下换根。子树内的点各近一步，子树外的点各远一步。',{u:1,key:true});
      function second(u,p){
        for(const {v} of adj[u])if(v!==p){
          const i=v-1,sz=grid[i][0],a=grid[u-1][2],ans=a+n-2*sz;
          const info={u,v,route:[u,v],chosen:sub[i],active:sub[i].map(x=>x-1),vars:{u,v,变近:sz,变远:n-sz},cell:[i,2],from:[source([u-1,2],`父结点距离和 ${a}`),source([i,0],`减 ${sz}，再加 ${n-sz}`)],meaning:`从点 ${v} 到树中所有点的距离和。`};
          show('shift','compare','按父边换根',`从 ${u} 移到 ${v}，子树内 ${sz} 个点变近，另 ${n-sz} 个点变远。`,{...info,key:true});
          grid[i][2]=ans;
          show('shift','write','写入全树距离和',`${a} − ${sz} + ${n-sz} = ${ans}。继续以 ${v} 的答案计算下一层。`,info);
          second(v,u);
        }
      }
      second(1,0);
      const result=grid.map(row=>row[2]),min=Math.min(...result),chosen=ids.filter(u=>result[u-1]===min);
      const solution=`点 ${chosen.join('、')} 的距离和最小，为 ${min}`;
      show('end','end','全部换根完成',`按点号顺序的距离和为 ${result.join('、')}。${solution}。`,{result,solution,chosen,path:chosen.map(u=>[u-1,2]),vars:{最小值:min}});
    });

  const tour=lesson('bitmask-dp',`5 8
1 2 4
1 3 7
1 5 3
2 3 2
2 4 6
3 4 5
3 5 9
4 5 1`,
    `首行 n m，1 ≤ n ≤ 6，随后 m 行 u v w 为无向带权边。${edgeFormat}${weightedFormat}从 1 出发，每个其他点恰好经过一次，再回到 1。`,
    `// w 数组无边处为 INF，点 i 对应第 i−1 位。
const ll INF = 1LL << 60;
ll w[7][7], f[64][7];
int pre[64][7];
vector<int> route;
ll solve(int n) {
  int all = (1 << n) - 1;
  for (int s = 1; s <= all; ++s)
    fill(f[s], f[s] + n + 1, INF); @start
  f[1][1] = 0; @init
  route.clear();
  if (n == 1) { route.push_back(1); return 0; } @single
  for (int s = 3; s <= all; s += 2) { @mask
    for (int v = 2; v <= n; ++v) {
      int bit = 1 << (v - 1);
      if (!(s & bit)) continue;
      int t = s ^ bit; @remove
      for (int u = 1; u <= n; ++u) {
        if (f[t][u] == INF || w[u][v] == INF) continue; @skip
        ll x = f[t][u] + w[u][v]; @cost
        if (x < f[s][v]) { @compare
          f[s][v] = x; pre[s][v] = u; @write
        }
      }
    }
  }
  ll ans = INF;
  int v = 0;
  for (int u = 2; u <= n; ++u) {
    if (f[all][u] == INF || w[u][1] == INF) continue; @miss
    ll x = f[all][u] + w[u][1]; @close
    if (x < ans) { ans = x; v = u; } @best
  }
  if (!v) return INF; @fail
  for (int s = all; v; ) {
    route.push_back(v); @trace
    int u = pre[s][v];
    s ^= 1 << (v - 1); v = u;
  }
  reverse(route.begin(), route.end()); @reverse
  route.push_back(1);
  return ans; @end
}`,
    ({n,ids,adj},make)=>{
      const full=(1<<n)-1,bits=s=>s.toString(2).padStart(n,'0'),bit=u=>1<<(u-1);
      const {grid,show}=make(Array.from({length:1<<(n-1)},(_,i)=>bits(2*i+1)),ids.map(i=>`终点 ${i}`),ids);
      const at=(s,u)=>[s>>1,u-1],pre=table(full+1,n+1,0),f=table(full+1,n+1,Infinity);
      const w=table(n+1,n+1,Infinity);
      for(const u of ids)for(const {v,d} of adj[u])w[u][v]=d;
      const members=s=>ids.filter(u=>s&bit(u));
      const maskInfo=s=>({mask:s,chosen:members(s),active:members(s).map(u=>u-1)});
      const meaning=(s,v)=>`从 1 出发，只访问 {${members(s).join('、')}} 中的点且各一次，最后停在 ${v} 的最小代价。`;
      function partial(s,u){
        const path=[];
        while(u){path.push(u);const p=pre[s][u];s^=bit(u);u=p;}
        return path.reverse();
      }
      show('start','start','二进制表示集合','最低位对应点 1。每条路线都包含起点，只列出最低位为 1 的集合。空白表示尚未计算或不合法，∞ 表示不可达。',{key:true,...maskInfo(1),u:1});
      f[1][1]=grid[0][0]=0;
      show('init','write','起点状态',`集合 ${bits(1)} 中只有点 1，尚未走边，代价为 0。`,{...maskInfo(1),u:1,cell:[0,0],vars:{s:1},meaning:meaning(1,1)});
      if(n===1){show('single','end','单点回路','只有起点 1，无需走边，总代价为 0。',{result:0,solution:'停留在点 1',route:[1],path:[[0,0]],...maskInfo(1),u:1});return;}
      for(let s=3;s<=full;s+=2){
        show('mask','step','枚举集合',`S = ${bits(s)}，包含点 ${members(s).join('、')}。依次尝试除起点外的各个终点。`,{...maskInfo(s),key:true,vars:{s}});
        for(let v=2;v<=n;v++)if(s&bit(v)){
          const t=s^bit(v),cell=at(s,v),sources=[];
          const state={...maskInfo(s),cell,meaning:meaning(s,v),vars:{s,t,v}};
          for(const u of members(t)){
            if(!Number.isFinite(f[t][u])||!Number.isFinite(w[u][v]))continue;
            const x=f[t][u]+w[u][v],better=x<f[s][v];
            if(better){pre[s][v]=u;f[s][v]=x;for(const a of sources)a.best=false;}
            sources.push(source(at(t,u),`经 ${u} 到 ${v}，${f[t][u]} + ${cost(w[u][v])} = ${x}`,better));
            show('compare','compare','尝试最后一条边',`从 ${bits(s)} 去掉点 ${v} 得 ${bits(t)}。经 ${u} 到 ${v} 的代价为 ${x}，${better?'是目前最小值':'没有更优'}。`,{...state,u,v,route:[...partial(t,u),v],from:sources,vars:{s,t,u,v,x}});
          }
          const u=pre[s][v];grid[s>>1][v-1]=u?f[s][v]:'∞';
          show(u?'write':'skip','write','确定状态',u?`保留前驱 ${u}，到达 ${v} 的最小代价为 ${f[s][v]}。`:`没有可达的前驱能沿边进入 ${v}，该状态记为 ∞。`,{...state,u:u||v,...(u?{v,route:partial(s,v)}:{}),from:sources});
        }
      }
      let ans=Infinity,last=0;
      for(let u=2;u<=n;u++){
        const x=f[full][u]+w[u][1],ok=Number.isFinite(x),better=x<ans;
        if(better){ans=x;last=u;}
        show(!ok?'miss':better?'best':'close','compare','闭合回路',!ok?`无法遍历所有点后从 ${u} 返回 1，跳过。`:`从 ${u} 返回 1，总代价 ${f[full][u]} + ${cost(w[u][1])} = ${x}，${better?'更新最优回路':'保留已有回路'}。`,{...maskInfo(full),u,key:u===2,cell:at(full,u),vars:{u,ans:fmt(ans)},meaning:meaning(full,u),...(ok?{v:1,route:[...partial(full,u),1]}:{})});
      }
      if(!last){show('fail','end','无法闭合','没有从 1 出发、恰好访问其余每个点一次再回到 1 的路线。',{result:null,solution:'无可行回路',...maskInfo(full)});return;}
      const route=[1],path=[];
      let s=full,v=last;
      while(v){
        const u=pre[s][v];path.push(at(s,v));route.unshift(v);
        show('trace','step','沿前驱回溯',u?`终点 ${v} 的最优前驱为 ${u}，去掉 ${v} 并回到前一个状态。`:'回到起点，回溯结束。',{...maskInfo(s),path,route,key:v===last,u:v,...(u?{v:u}:{}),cell:at(s,v),vars:{s,v,前驱:u},meaning:meaning(s,v),from:u?[source(at(s^bit(v),u),`通过 ${u} 到达 ${v}`)]:[]});
        s^=bit(v);v=u;
      }
      const solution=pathText(route);
      show('end','end','最短回路',`最短回路为 ${solution}，总代价 ${ans}。`,{result:ans,solution,route,path,...maskInfo(full),vars:{ans}});
    });

  const dag=lesson('dag-dp',`6 8
1 3 2
1 4 3
2 3 4
2 4 -2
3 5 5
4 5 2
4 6 6
5 6 1`,
    `首行 n m，1 ≤ n ≤ 10，随后 m 行 u v w 表示从 u 指向 v 的边。${edgeFormat}${weightedFormat}图必须无环。起终点任选，允许只选一个点，长度为 0。`,
    `// g[u] 保存出边 (v, w)，deg 是入度的副本。
vector<pair<int, ll>> g[11];
ll f[11];
int pre[11];
vector<int> path;
ll solve(int n, vector<int> deg) {
  queue<int> q;
  for (int u = 1; u <= n; ++u) {
    f[u] = 0; pre[u] = 0; @init
    if (!deg[u]) q.push(u); @start
  }
  int t = 1;
  while (!q.empty()) {
    int u = q.front(); q.pop(); @pop
    if (f[u] > f[t]) t = u; @best
    for (auto e : g[u]) {
      int v = e.first;
      ll x = f[u] + e.second; @cost
      if (x > f[v]) { @compare
        f[v] = x; pre[v] = u; @write
      }
      if (!--deg[v]) q.push(v); @enqueue
    }
  }
  path.clear();
  for (int u = t; u; u = pre[u]) path.push_back(u); @trace
  reverse(path.begin(), path.end());
  return f[t]; @end
}`,
    ({n,ids,adj,deg},make)=>{
      const {grid,show}=make(['最长路','剩余入度'],ids.map(u=>`点 ${u}`),ids);
      const q=[],pre=Array(n+1).fill(0),done=[],why=ids.map(()=>[]),f=grid[0];
      const meaning=v=>`以点 ${v} 结尾的最长路径长度，允许从 ${v} 本身出发。`;
      show('init','start','允许任意起点','每个点都可以单独作为长度为 0 的路径。先将所有入度为 0 的点入队。',{key:true});
      f.fill(0);grid[1]=deg.slice(1);
      for(const u of ids)if(!deg[u])q.push(u);
      const queue=()=>q.join('、')||'空';
      show('start','write','初始化队列',`初始队列为 ${queue()}。入度为 0 表示没有尚未处理的前驱。`,{vars:{队列:queue()},active:q.map(u=>u-1)});
      let t=1;
      while(q.length){
        const u=q.shift();done.push(u);
        show('pop','step','按拓扑序取点',`点 ${u} 的所有前驱均已处理，长度 ${f[u-1]} 已经确定。`,{key:true,chosen:done,u,cell:[0,u-1],from:why[u-1],active:[u-1],vars:{u,队列:queue()},meaning:meaning(u)});
        if(f[u-1]>f[t-1]){
          t=u;show('best','write','更新最佳终点',`点 ${u} 的最长路为 ${f[u-1]}，成为当前最优终点。`,{chosen:done,u,cell:[0,u-1],from:why[u-1],vars:{t,ans:f[t-1]},meaning:meaning(u)});
        }
        for(const {v,d} of adj[u]){
          const x=f[u-1]+d,i=v-1,better=x>f[i];
          const from=why[i];
          if(better)for(const c of from)c.best=false;
          from.push(source([0,u-1],`从 ${u} 进入，${f[u-1]} + ${cost(d)} = ${x}`,better));
          const state={u,v,chosen:done,active:[u-1,i],cell:[0,i],from,meaning:meaning(v),route:[u,v],vars:{u,v,x,队列:queue()}};
          show('compare','compare','尝试延长路径',`从 ${u} 经过权值 ${d} 的边到达 ${v}，${x} ${better?'>':'≤'} ${f[i]}，${better?'更新长度和前驱':'保留原方案'}。`,state);
          if(better){f[i]=x;pre[v]=u;show('write','write','保存前驱',`把点 ${v} 的最长路更新为 ${x}，记下前驱 ${u}。`,state);}
          grid[1][i]=--deg[v];if(!deg[v])q.push(v);
          show('enqueue','write','消除依赖',`点 ${v} 的剩余入度为 ${deg[v]}，${deg[v]?'仍需等待其他前驱':'进入队尾'}。`,{u,v,chosen:done,cell:[1,i],active:q.map(z=>z-1),vars:{v,队列:queue()},meaning:`点 ${v} 尚未处理的入边数。`});
        }
      }
      const route=[],path=[];
      for(let u=t;u;u=pre[u]){
        route.unshift(u);path.push([0,u-1]);
        show('trace','step','还原最长路径',pre[u]?`点 ${u} 的前驱是 ${pre[u]}，沿记录回溯。`:`点 ${u} 没有前驱，得到路径的起点。`,{key:u===t,u,cell:[0,u-1],path,route,from:why[u-1],vars:{u,前驱:pre[u]},meaning:meaning(u),chosen:route});
      }
      const result=f[t-1],solution=pathText(route);
      show('end','end','最长路径',`一条最长路径为 ${solution}，边权和为 ${result}。`,{result,solution,path,route,chosen:route,active:route.map(u=>u-1),vars:{t,ans:result}});
    });
  Object.assign(window.dpLabs ||= {},{'tree-dp':independent,rerooting:reroot,'bitmask-dp':tour,'dag-dp':dag});
})();
