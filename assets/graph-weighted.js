(() => {
  'use strict';
  const points = n => Array.from({length:n}, (_, i) => i + 1);
  const fmt = x => x === Infinity ? '∞' : String(x);
  function arcs(g) {
    return g.edges.flatMap(([u,v,w],edge) => {
      const a = [{u,v,w,edge}];
      if (!g.directed && u !== v) a.push({u:v,v:u,w,edge});
      return a;
    });
  }
  const cursor = ({u,v,edge}) => ({u,v,edge});
  const header = `#include<bits/stdc++.h>
using namespace std;
using ll = long long;
const ll INF = 1LL << 60;
struct Edge { int u, v; ll w; };`;
  const single = (g, emit) => {
    const dis = Array(g.n+1).fill(Infinity), fa = Array(g.n+1).fill(0);
    dis[g.s] = 0;
    function frame(line,action,text,vars,more={}) {
      emit({line,action,text,vars,rows:{dis:dis.slice(1),fa:fa.slice(1)},...more});
    }
    function finish(line,more) {
      const t = g.t || g.n;
      const path = dis[t] === Infinity ? `从 ${g.s} 无法到达 ${t}` : `从 ${g.s} 到 ${t} 的最短距离为 ${dis[t]}`;
      frame(line,'end',`${path}。距离表中的 ∞ 表示不可达。`,{s:g.s,t},
        {...more,done:points(g.n).filter(u=>dis[u]!==Infinity),result:dis.slice(1)});
    }
    return {dis,fa,frame,finish};
  };
  const dijkstra = {
    code: header + `
// adj[u] 存从 u 出发的有向边，无向边双向存储
vector<ll> dijkstra(int n, int s, const vector<vector<Edge>> &adj) {
  vector<ll> dis(n + 1, INF);
  vector<int> fa(n + 1);
  using P = pair<ll, int>;
  priority_queue<P, vector<P>, greater<P>> q;
  dis[s] = 0;
  q.push({0, s});
  while (!q.empty()) {
    auto p = q.top(); q.pop();
    ll d = p.first; int u = p.second;
    if (d != dis[u]) continue;
    for (auto e : adj[u]) {
      int v = e.v;
      if (d + e.w < dis[v]) {
        dis[v] = d + e.w; fa[v] = u;
        q.push({dis[v], v});
      }
    }
  }
  return dis;
}`,
    run(g,params,emit) {
      const {dis,fa,frame,finish}=single(g,emit), adj=Array.from({length:g.n+1},()=>[]);
      for(const e of arcs(g)) adj[e.u].push(e);
      const q=[[0,g.s]], done=[];
      const view=()=>({visited:done,done,label:'优先队列（距离，点号）',list:q.map(([d,u])=>`(${d}, ${u})`),queue:q.map(([d,u])=>({u,stale:d!==dis[u]}))});
      frame(13,'start',`起点 ${g.s} 的距离为 0，先将它放入小根堆。`,{s:g.s},{u:g.s,...view()});
      while(q.length){
        const [d,u]=q.shift();
        frame(15,'step',`弹出距离最小的记录 (${d}, ${u})。`,{u,d},{u,key:true,...view()});
        if(d!==dis[u]){
          frame(17,'compare',`距离已降到 ${dis[u]}，跳过过期记录。`,{u,d,'dis[u]':dis[u]},{u,...view()});
          continue;
        }
        done.push(u);
        frame(17,'step',`边权非负，点 ${u} 的最短距离确定为 ${d}。`,{u,d},{u,...view()});
        for(const e of adj[u]){
          const {v,w}=e, nd=d+w, better=nd<dis[v];
          const old=dis[v], state=()=>({...view(),...cursor(e),relax:{old,candidate:nd}});
          frame(20,'compare',`检查 ${u} → ${v}，${d} + (${w}) = ${nd} ${better?'<':'≥'} ${fmt(dis[v])}，${better?'可以缩短距离':'无需更新'}。`,{u,v,w,d,'dis[v]':dis[v]},state());
          if(!better) continue;
          dis[v]=nd;fa[v]=u;
          frame(21,'write',`把点 ${v} 的距离改为 ${nd}，前驱改为 ${u}。`,{u,v,w,'dis[v]':nd},state());
          q.push([nd,v]);q.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
          frame(22,'write',`将 (${nd}, ${v}) 入堆，旧记录留到弹出时检查。`,{u,v,w},state());
        }
      }
      finish(26,view());
    }
  };
  const bellman = {
    code: header + `
// 无向边拆成两条弧。空数组表示存在起点可达的负环
vector<ll> bellman(int n, int s, const vector<Edge> &a) {
  vector<ll> dis(n + 1, INF);
  vector<int> fa(n + 1);
  dis[s] = 0;
  for (int k = 1; k <= n; ++k) {
    bool ok = false;
    for (auto e : a) {
      int u = e.u, v = e.v;
      if (dis[u] == INF) continue;
      if (dis[u] + e.w >= dis[v]) continue;
      if (k == n) return {};
      dis[v] = dis[u] + e.w; fa[v] = u;
      ok = true;
    }
    if (!ok) break;
  }
  return dis;
}`,
    run(g,params,emit) {
      const {dis,fa,frame,finish}=single(g,emit), a=arcs(g);
      frame(10,'start',`令 dis[${g.s}] = 0，其他点的距离先记为 ∞。`,{s:g.s},{u:g.s});
      for(let k=1;k<=g.n;++k){
        const updated=new Set();
        const view=()=>({visited:[...updated],label:'本轮距离缩短的点',list:[...updated]});
        frame(12,'step',`第 ${k} 轮，${k===g.n?'检查是否还有边能松弛':'依次检查所有方向的边'}。`,{k,ok:false},{...view(),key:true});
        for(const e of a){
          const {u,v,w}=e, old=dis[v], candidate=dis[u]+w, state=()=>({...cursor(e),...view(),relax:{old,candidate}}), vars=()=>({k,u,v,w,'dis[u]':dis[u],'dis[v]':dis[v]});
          if(dis[u]===Infinity){
            frame(15,'compare',`尚未到达 ${u}，跳过 ${u} → ${v}。`,vars(),state());continue;
          }
          const nd=dis[u]+w, better=nd<dis[v];
          frame(16,'compare',`检查 ${u} → ${v}，${dis[u]} + (${w}) = ${nd} ${better?'<':'≥'} ${fmt(dis[v])}。`,vars(),state());
          if(!better) continue;
          if(k===g.n){
            // 仅对副本补入这一条前驱边，沿前驱链找到可达负环。
            const pred=fa.slice();pred[v]=u;
            let z=v;
            for(let i=0;i<g.n;i++)z=pred[z];
            const cycle=[];
            if(z){
              let p=z;
              do {cycle.push(p);p=pred[p];} while(p!==z);
              cycle.push(z);cycle.reverse();
            }
            frame(17,'end',`第 ${k} 轮仍可松弛，存在从 ${g.s} 可达的负环，表中数值不能作为最终距离。`,vars(),{...state(),cycle,result:null});return;
          }
          dis[v]=nd;fa[v]=u;updated.add(v);
          frame(18,'write',`更新 dis[${v}] = ${nd}，后续边立即使用新距离。`,vars(),state());
        }
        frame(21,'step',updated.size?`本轮有 ${updated.size} 个点的距离缩短，继续检查。`:'没有任何距离缩短，提前结束。',{k,ok:!!updated.size},view());
        if(!updated.size) break;
      }
      finish(23,{});
    }
  };
  const floyd = {
    code: header + `
// 无向边双向存储。空矩阵表示图中有负环
vector<vector<ll>> floyd(int n, const vector<Edge> &a) {
  vector<vector<ll>> d(n + 1, vector<ll>(n + 1, INF));
  for (int i = 1; i <= n; ++i) d[i][i] = 0;
  for (auto e : a)
    d[e.u][e.v] = min(d[e.u][e.v], e.w);
  for (int k = 1; k <= n; ++k) {
    for (int i = 1; i <= n; ++i) {
      if (d[i][k] == INF) continue;
      for (int j = 1; j <= n; ++j) {
        if (d[k][j] == INF) continue;
        ll x = d[i][k] + d[k][j];
        if (x < d[i][j]) d[i][j] = x;
      }
    }
    if (d[k][k] < 0) return {};
  }
  return d;
}`,
    run(g,params,emit) {
      const pts=points(g.n),d=pts.map(i=>pts.map(j=>i===j?0:Infinity)),done=[];
      // 每一项只保留首跳，按需展开两段路径，负环时截断重复的点。
      const next=pts.map(()=>Array(g.n).fill(0));
      const route=(u,v)=>{
        const path=[u];
        while(u!==v){u=next[u-1][v-1];if(!u||path.includes(u))return [];path.push(u);}
        return path;
      };
      const frame=(line,action,text,vars,more={})=>emit({line,action,text,vars,matrix:d,done,...more});
      frame(9,'start','点到自己的距离为 0，其他位置先填 ∞。',{n:g.n});
      for(const e of arcs(g)){
        const {u,v,w}=e,better=w<d[u-1][v-1];
        if(better){d[u-1][v-1]=w;next[u-1][v-1]=v;}
        frame(11,better?'write':'compare',`读入 ${u} → ${v}，${better?'写入边权 '+w:'保留已有的较小或相等距离'}。`,{u,v,w},cursor(e));
      }
      for(const k of pts){
        const via=d[k-1];
        frame(12,'step',`允许点 ${k} 作中转点，比较直达与经它中转的距离。`,{k},{u:k,key:true});
        for(const i of pts){
          const row=d[i-1];
          if(row[k-1]===Infinity){frame(14,'compare',`${i} 无法到达 ${k}，跳过第 ${i} 行。`,{k,i},{u:i,v:k});continue;}
          for(const j of pts){
            const state={u:i,v:j};
            if(via[j-1]===Infinity){frame(16,'compare',`${k} 无法到达 ${j}，跳过这一项。`,{k,i,j},state);continue;}
            const x=row[k-1]+via[j-1],prev=row[j-1];
            const first=route(i,k),second=route(k,j);
            state.viaPath=first.length&&second.length?[...first,...second.slice(1)]:[];
            state.relax={old:prev,candidate:x,left:row[k-1],right:via[j-1]};
            frame(18,'compare',`${i} → ${k} → ${j} 的距离为 ${row[k-1]} + (${via[j-1]}) = ${x}，${x<prev?'小于':'不小于'}原距离 ${fmt(prev)}。`,{k,i,j,x},state);
            if(x<prev){row[j-1]=x;next[i-1][j-1]=next[i-1][k-1]||next[k-1][j-1];frame(18,'write',`更新第 ${i} 行、第 ${j} 列，距离改为 ${x}。`,{k,i,j,x},state);}
          }
        }
        if(via[k-1]<0){frame(21,'end',`点 ${k} 回到自己的距离小于 0，图中存在负环。`,{k},{u:k,result:null});return;}
        done.push(k);
      }
      frame(23,'end','已考虑全部中转点。第 i 行第 j 列是从 i 到 j 的最短距离，∞ 表示不可达。',{n:g.n},{result:d});
    }
  };
  const kruskal = {
    code:header+`
int fa[15];
int find(int x) {
  return fa[x] == x ? x : fa[x] = find(fa[x]);
}
// 返回是否连通，总权值写入 ans
bool kruskal(int n, vector<Edge> a, ll &ans) {
  for (int i = 1; i <= n; ++i) fa[i] = i;
  stable_sort(a.begin(), a.end(), [](Edge x, Edge y) {
    return x.w < y.w;
  });
  ans = 0; int cnt = 0;
  for (auto e : a) {
    int x = find(e.u), y = find(e.v);
    if (x == y) continue;
    fa[y] = x;
    ans += e.w; ++cnt;
    if (cnt == n - 1) break;
  }
  return cnt == n - 1;
}`,
    run(g,params,emit) {
      const pts=points(g.n),fa=[0,...pts],chosen=[],rejected=[],order=g.edges.map(([u,v,w],edge)=>({u,v,w,edge}));
      const find=x=>fa[x]===x?x:(fa[x]=find(fa[x]));
      let ans=0;
      const frame=(line,action,text,vars={},more={})=>emit({line,action,text,vars:{...vars,ans,cnt:chosen.length},chosen,rejected,order:order.map(e=>e.edge),rows:{fa:fa.slice(1),代表:pts.map(u=>{while(fa[u]!==u)u=fa[u];return u;})},label:'按权值排序的边',list:order.map(e=>`${e.u}–${e.v} (${e.w})`),...more});
      frame(12,'start','初始化并查集，每个点各自构成一个连通块。',{}, {label:'输入顺序'});
      order.sort((a,b)=>a.w-b.w);
      frame(13,'step','按边权从小到大排序，权值相同时保留输入顺序。');
      for(const e of order){
        const {u,v,w}=e,x=find(u),y=find(v),vars={u,v,w,x,y};
        frame(18,'step',`取边 ${u} — ${v}，两个端点的代表点为 ${x} 和 ${y}。`,vars,{...cursor(e),key:true});
        if(x===y)rejected.push(e.edge);
        frame(19,'compare',x===y?'两个端点已连通，加入会成环，跳过。':'两个端点分属不同连通块，可以合并。',vars,cursor(e));
        if(x===y)continue;
        fa[y]=x;chosen.push(e.edge);ans+=w;
        frame(21,'write',`将 ${y} 合并到 ${x}，选入这条边，总权值为 ${ans}。`,vars,cursor(e));
        if(chosen.length===g.n-1)break;
      }
      const ok=chosen.length===g.n-1;
      frame(24,'end',ok?`生成树有 ${chosen.length} 条边，总权值为 ${ans}。`:'图不连通，已选边只能构成最小生成森林。',{}, {done:ok?pts:[],result:ok?ans:null});
    }
  };
  const prim = {
    code:header+`
// 无向边双向存储，从 s 出发
bool prim(int n, int s, const vector<vector<Edge>> &adj, ll &ans) {
  vector<ll> dis(n + 1, INF);
  vector<int> fa(n + 1), vis(n + 1);
  ans = 0; dis[s] = 0;
  for (int k = 1; k <= n; ++k) {
    int u = 0;
    for (int i = 1; i <= n; ++i)
      if (!vis[i] && dis[i] < dis[u]) u = i;
    if (!u) return false;
    vis[u] = 1; ans += dis[u];
    for (auto e : adj[u]) {
      int v = e.v;
      if (vis[v] || e.w >= dis[v]) continue;
      dis[v] = e.w; fa[v] = u;
    }
  }
  return true;
}`,
    run(g,params,emit) {
      const s=g.s||g.root||1,pts=points(g.n),dis=Array(g.n+1).fill(Infinity),fa=Array(g.n+1).fill(0),idx=[],done=[],chosen=[],edges=arcs(g);
      let ans=0;dis[s]=0;
      const frame=(line,action,text,vars,more={})=>emit({line,action,text,vars:{...vars,ans},rows:{dis:dis.slice(1),fa:fa.slice(1)},visited:done,done,chosen,candidates:pts.filter(v=>!done.includes(v)&&idx[v]!=null).map(v=>idx[v]),label:'已加入的点',list:done,...more});
      frame(10,'start',`从 ${s} 开始。dis 记录连接到树的最小边权，不累加路径长度。`,{s},{u:s});
      for(let k=1;k<=g.n;++k){
        let u=0;
        frame(12,'step',`第 ${k} 轮，在树外寻找连接代价最小的点。`,{k},{key:true});
        for(const i of pts){
          if(done.includes(i))continue;
          const better=dis[i]<dis[u];
          if(better)u=i;
          frame(14,'compare',`点 ${i} 的连接代价是 ${fmt(dis[i])}，${better?'暂选它':'不更新候选点'}。`,{k,i,u},{u:i});
        }
        if(!u){frame(15,'end','其余点均无法接入，图不连通，不存在生成树。',{k},{result:null});return;}
        done.push(u);ans+=dis[u];if(fa[u])chosen.push(idx[u]);
        frame(16,'write',fa[u]?`选入边 ${fa[u]} — ${u}，总权值为 ${ans}。`:`起点 ${u} 入树，不需要连接边。`,{k,u},{u,...(fa[u]?{v:fa[u],edge:idx[u]}:{})});
        for(const e of edges){
          if(e.u!==u)continue;
          const {v,w}=e,inside=done.includes(v),better=!inside&&w<dis[v];
          frame(19,'compare',`检查 ${u} — ${v}，${inside?'终点已在树内，跳过':`边权 ${w} ${better?'<':'≥'} ${fmt(dis[v])}`}。`,{k,u,v,w},cursor(e));
          if(!better) continue;
          dis[v]=w;fa[v]=u;idx[v]=e.edge;
          frame(20,'write',`点 ${v} 暂时通过 ${u} 接入，最小连接代价为 ${w}。`,{k,u,v,w},cursor(e));
        }
      }
      frame(23,'end',`所有点已加入，最小生成树总权值为 ${ans}。`,{n:g.n},{result:ans});
    }
  };
  Object.assign(window.labAlgorithms ||= {}, {dijkstra,'bellman-ford':bellman,floyd,kruskal,prim});
})();
