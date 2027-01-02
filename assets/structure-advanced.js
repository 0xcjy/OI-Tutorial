(() => {
  'use strict';
  // 行标记只在生成脚本中存在，代码面板只显示 C++。
  function program(src) {
    const index = {};
    const code = src.split('\n').map((s,i) => s.replace(/^@(\w+) /, (_,key) => {
      if (index[key]) throw Error(`重复行标记 ${key}`);
      index[key] = i+1;
      return '';
    })).join('\n');
    return {code, line(key) {
      if (!index[key]) throw Error(`未知行标记 ${key}`);
      return index[key];
    }};
  }
  function check(ok,text) { if (!ok) throw Error(text); }
  function integer(s,lo,hi,name='数值') {
    check(/^[-+]?\d+$/.test(s) && +s>=lo && +s<=hi,`${name}应为 ${lo} 至 ${hi} 的整数。`);
    return +s;
  }
  function parts(s) { return s.trim() ? s.trim().split(/\s+/) : []; }
  function instructions(ops,commands,fn) {
    check(Array.isArray(ops) && ops.length<=40,'每次最多执行 40 条操作。');
    ops.forEach((s,i)=>{
      const [cmd,...args]=parts(s);
      const pattern=commands.find(x=>x.split(' ')[0]===cmd);
      try {
        check(pattern,'未知操作，请按指令列表输入。');
        if (cmd!=='build') check(parts(pattern).length===args.length+1,`正确格式为 ${pattern}。`);
        fn(i+1,cmd,args);
      } catch(e) { throw Error(`第 ${i+1} 条操作：${e.message}`); }
    });
  }
  const common=`#include<bits/stdc++.h>
using namespace std;`;
  const binaryCode=`${common}
int rt, tot, ch[70][2], fa[70];
int val[70], cnt[70], sz[70];
void pull(int u) {
  sz[u] = sz[ch[u][0]] + sz[ch[u][1]] + cnt[u];
}
void linkTo(int p, int d, int u) {
  if (p) ch[p][d] = u;
  else rt = u;
  if (u) fa[u] = p;
}
void rot(int x) {
  int y = fa[x], z = fa[y], d = (ch[y][1] == x);
  linkTo(z, ch[z][1] == y, x);
  linkTo(y, d, ch[x][!d]);
@rotate   linkTo(x, !d, y);
  pull(y); pull(x);
}`;
  const treapCode=`
unsigned seed = 97;
int pri[70];
void adjust(int x) {
@up   while (fa[x] && pri[x] < pri[fa[x]]) rot(x);
}
void del(int x) {
  while (ch[x][0] || ch[x][1]) {
    int l = ch[x][0], r = ch[x][1];
@down     rot(!r || (l && pri[l] <= pri[r]) ? l : r);
  }
  int p = fa[x];
@drop   linkTo(p, ch[p][1] == x, 0);
  for (; p; p = fa[p]) pull(p);
}
// 返回两棵树的根，调用时先断开待递归的子树。
pair<int,int> split(int u, int x) {
  if (!u) return {0,0};
@split   int d = val[u] <= x;
  int v = ch[u][d];
@cut   ch[u][d] = fa[v] = 0;
  auto t = split(v, x);
@join   linkTo(u, d, d ? t.first : t.second);
  pull(u);
  return d ? make_pair(u,t.second) : make_pair(t.first,u);
}
int merge(int a, int b) {
  if (!a || !b) return a + b;
@merge   int d = pri[a] <= pri[b];
  int u = d ? a : b, v = ch[u][d];
  ch[u][d] = fa[v] = 0;
  int w = d ? merge(v,b) : merge(a,v);
@attach   linkTo(u, d, w);
  pull(u);
  return u;
}`;
  const splayCode=`
void adjust(int x) {
  while (fa[x]) {
    int y = fa[x], z = fa[y];
@double     if (z) rot((ch[z][1] == y) == (ch[y][1] == x) ? y : x);
@single     rot(x);
  }
}
void del(int x) {
  adjust(x);
  int a = ch[x][0], b = ch[x][1];
@drop   fa[a] = fa[b] = 0;
  if (!a) { rt = b; return; }
  rt = a;
@max   while (ch[a][1]) a = ch[a][1];
  adjust(a);
@attach   linkTo(a, 1, b);
  pull(a);
}`;
  function ordered(splay) {
    const {code,line}=program(binaryCode+(splay?splayCode:treapCode)+`
// 插入和删除共用搜索路径。
void change(int x, bool ins) {
  int u = rt, p = 0;
@search   while (u && val[u] != x) {
    p = u; u = ch[u][x > val[u]];
  }
  if (!u && !ins) { ${splay?'if (p) adjust(p); ':''}return; }
  if (!u) {
@new     u = ++tot; val[u] = x;${splay?'':`
    seed = (seed * 48271ULL) % 2147483647;
    pri[u] = seed % 997;`}
    linkTo(p, x > val[p], u);
  } else if (!ins && cnt[u] == 1) {
    del(u); return;
  }
@count   cnt[u] += ins ? 1 : -1;
  for (int v = u; v; v = fa[v]) pull(v);
  adjust(u);
}
// 返回结点编号，rank 返回小于 x 的个数加一。
int query(string op, int x) {
  int u = rt, ${splay?'p = 0, ':''}ans = 0, r = 1;
  while (u) {
@query     ${splay?'p = u; ':''}int s = sz[ch[u][0]], d;
    if (op == "kth") {
@kth       if (s < x && x <= s + cnt[u]) { ans = u; break; }
      d = x > s; if (d) x -= s + cnt[u];
    } else if (op == "prev" || op == "next") {
@bound       d = op == "prev" ? val[u] < x : val[u] <= x;
      if (d == (op == "prev")) ans = u;
    } else {
@rank       if (x == val[u]) { ans = u; r += s; break; }
      d = x > val[u]; if (d) r += s + cnt[u];
    }
    u = ch[u][d];
  }${splay?'\n  if (ans || p) adjust(ans ? ans : p);':''}
@answer   return op == "rank" ? r : ans;
}`);
    const commands=['insert x','erase x','find x','rank x','kth k','prev x','next x',...(splay?[]:['split x','merge'])];
    return { code,commands,initial:'50 30 70 20 40 60 80',sample:splay?'insert 35\nfind 50\nerase 30\nkth 3':'insert 35\nsplit 40\nmerge\nerase 30\nrank 60',run(initial,ops,emit){
      const vals=parts(initial), pool=new Set();
      check(vals.length<=24,'初始最多 24 个数。');
      let op=0,root=null,seed=97,uid=0,halves=null;
      const sz=u=>u?.size||0, pull=u=>{u.size=sz(u.c[0])+sz(u.c[1])+u.cnt;};
      function fix(u) {while(u){pull(u);u=u.p;}}
      function link(p,d,u){if(p)p.c[d]=u;else root=u;if(u)u.p=p;}
      function show(k,text,on=[],vars={},action='step',result,rotation) {
        const nodes=[],edges=[];
        for (const u of pool) {
          nodes.push({id:u.id,label:String(u.x),sub:`×${u.cnt}  sz:${u.size}`,...(!splay&&{tag:`优先级 ${u.pri}`})});
          u.c.forEach((v,j)=>{if(v)edges.push([u.id,v.id,j?'右':'左']);});
        }
        emit({op,line:line(k),phase:k,rotation,text,vars,nodes,edges,active:on.filter(Boolean).map(u=>u.id),action,key:action==='swap'||action==='end'||k==='new',...(result!==undefined&&{result:String(result)}),title:halves?'左树 ≤ 分界值，右树 > 分界值':splay?'Splay 伸展树':'Treap 小根堆'});
      }
      function rot(u,kind,msg,target=u){
        const p=u.p,z=p.p,d=+(p.c[1]===u);
        const rotation={up:u.id,down:p.id,above:z?.id,branch:u.c[1-d]?.id,target:target.id,left:Boolean(d),msg};
        show(kind,`${msg}，${u.x} 将升到 ${p.x} 的位置。`,[u,p],{x:u.x,y:p.x},'compare',undefined,rotation);
        link(z,+(z?.c[1]===p),u);link(p,d,u.c[1-d]);link(u,1-d,p);pull(p);pull(u);
        show('rotate',`${d?'左':'右'}旋后，${p.x} 成为 ${u.x} 的${d?'左':'右'}孩子，更新两个子树大小。`,[u,p],{x:u.x,y:p.x},'swap',undefined,rotation);
      }
      function adjust(u){
        while(u?.p){
          if (!splay){if(u.pri>=u.p.pri)break;rot(u,'up','孩子的优先级数值更小');continue;}
          const p=u.p,z=p.p;
          if(z){const same=(z.c[1]===p)===(p.c[1]===u);rot(same?p:u,'double',same?'Zig-Zig 同向，先转父亲':'Zig-Zag 异向，先转当前点',u);}
          rot(u,'single',z?'完成双旋的第二步':'Zig 单旋');
        }
      }
      function remove(u){
        if(splay){
          adjust(u);let [a,b]=u.c;pool.delete(u);if(a)a.p=null;if(b)b.p=null;root=a||b;
          show('drop',`删除根 ${u.x}，分离左右子树。`,[a,b],{},'write');
          if(!a)return;
          while(a.c[1]){show('max','沿右孩子寻找左树的最大值。',[a]);a=a.c[1];}
          adjust(a);link(a,1,b);pull(a);show('attach','左树最大值成为根，接回右树。',[a,b],{},'write');
        }else{
          while(u.c.some(Boolean)){
            const [a,b]=u.c;rot(!b||(a&&a.pri<=b.pri)?a:b,'down','让优先级数值较小的孩子上升，待删点下沉');
          }
          link(u.p,+(u.p?.c[1]===u),null);pool.delete(u);fix(u.p);
          show('drop',`删除叶子 ${u.x}，更新祖先大小。`,[u.p],{},'write');
        }
      }
      function modify(x,ins){
        let u=root,p=null;
        while(u && u.x!==x){p=u;show('search',`${x} ${x<u.x?'<':'>'} ${u.x}，向${x<u.x?'左':'右'}找。`,[u],{x},'compare');u=u.c[+(x>u.x)];}
        if(!u&&!ins){if(splay)adjust(p);return '未找到';}
        if(!u){
          check(pool.size<14,'最多显示 14 个不同的键值。');seed=seed*48271%2147483647;
          u={id:++uid,x,c:[null,null],cnt:1,size:1,p,pri:seed%997};pool.add(u);link(p,+(x>p?.x),u);fix(u);
          show('new',`新建键值 ${x}${splay?'':`，优先级 ${u.pri}`}。`,[u],{x},'write');
        }else if(!ins&&u.cnt===1){remove(u);return '已删除';}
        else{u.cnt+=ins?1:-1;fix(u);show('count',`${x} 的出现次数变为 ${u.cnt}。`,[u],{x},'write');}
        adjust(u);return ins?'已插入':'已删除';
      }
      function split(u,x){
        if(!u)return [null,null];
        const d=+(u.x<=x),v=u.c[d];
        show('split',`${u.x} 归入${d?'左':'右'}树，继续拆分${d?'右':'左'}孩子。`,[u],{x},'compare');
        u.c[d]=null;if(v)v.p=null;pull(u);show('cut','暂时断开递归处理的子树。',[u,v],{},'write');
        const [a,b]=split(v,x);link(u,d,d?a:b);pull(u);show('join','把同一侧的部分接回，更新大小。',[u],{},'write');
        return d?[u,b]:[a,u];
      }
      function merge(a,b){
        if(!a||!b)return a||b;
        const d=+(a.pri<=b.pri),u=d?a:b,v=u.c[d];
        show('merge',`比较两棵树的根，选 ${u.x} 作新根。`,[a,b],{},'compare');
        u.c[d]=null;if(v)v.p=null;pull(u);
        const w=d?merge(v,b):merge(a,v);link(u,d,w);pull(u);show('attach',`合并结果接到 ${u.x} 的${d?'右':'左'}侧。`,[u,w],{},'write');return u;
      }
      function query(cmd,x){
        let u=root,p=null,ans=null,r=1;
        while(u){
          p=u;const s=sz(u.c[0]);let d;
          show('query',`访问 ${u.x}，左子树有 ${s} 个元素，本点出现 ${u.cnt} 次。`,[u],{x,s,r},'compare');
          if(cmd==='kth'){
            if(s<x&&x<=s+u.cnt){ans=u;break;}
            d=x>s;if(d)x-=s+u.cnt;
            show('kth',`在${d?'右':'左'}子树寻找第 ${x} 小。`,[u],{x});
          }else if(cmd==='prev'||cmd==='next'){
            d=cmd==='prev'?u.x<x:u.x<=x;if(d===(cmd==='prev'))ans=u;
            show('bound',`严格${cmd==='prev'?'前驱':'后继'}候选为 ${ans?.x??'空'}，继续向${d?'右':'左'}。`,[u,ans],{x});
          }else{
            if(u.x===x){ans=u;r+=s;break;}
            d=x>u.x;if(d)r+=s+u.cnt;
            show('rank',`转入${d?'右':'左'}子树，已略过 ${r-1} 个较小元素。`,[u],{r});
          }
          u=u.c[+d];
        }
        if(splay)adjust(ans||p);
        return cmd==='rank'?r:cmd==='find'?(ans?'存在':'不存在'):ans?.x??'不存在';
      }
      show('search','从空树开始，按输入顺序插入。');
      vals.forEach(v=>modify(integer(v,-99,99),true));
      instructions(ops,commands,(i,cmd,args)=>{
        op=i;const x=cmd==='merge'?0:cmd==='kth'?integer(args[0],1,Math.max(1,sz(root)),'排名'):integer(args[0],-99,99);
        check(!halves||cmd==='merge','当前有两棵树，请先执行 merge。');
        let result,k='answer';
        if(cmd==='split'){
          halves=split(root,x);root=null;result=`左树 ${sz(halves[0])} 个，右树 ${sz(halves[1])} 个`;k='split';
        } else if(cmd==='merge'){
          check(halves,'请先用 split x 分裂。');root=merge(...halves);halves=null;result='已合并';k='merge';
        } else if(cmd==='insert'||cmd==='erase'){
          result=modify(x,cmd==='insert');k='search';
        } else {check(cmd!=='kth'||x<=sz(root),'空树没有第 k 小。');result=query(cmd,x);}
        show(k,`${ops[i-1]} 得到「${result}」。`,[],{},'end',result);
      });
    }};
  }
  const pc=program(`${common}
// 离散化后的权值下标从 1 开始。0 号结点代表空树。
int rt[21], ls[150], rs[150], sum[150], tot;
int add(int p, int l, int r, int x) {
@copy   int u = ++tot;
  ls[u] = ls[p]; rs[u] = rs[p];
@inc   sum[u] = sum[p] + 1;
  if (l == r) return u;
  int m = (l + r) / 2;
@go   if (x <= m) ls[u] = add(ls[p], l, m, x);
@right   else rs[u] = add(rs[p], m + 1, r, x);
  return u;
}
// 版本 b 减版本 a，求第 k 小的离散化下标。
int kth(int a, int b, int l, int r, int k) {
@leaf   if (l == r) return l;
@cnt   int c = sum[ls[b]] - sum[ls[a]];
  int m = (l + r) / 2;
@left   if (k <= c) return kth(ls[a], ls[b], l, m, k);
@next   return kth(rs[a], rs[b], m + 1, r, k - c);
}
int diff(int a, int b) {
@diff   return sum[rt[b]] - sum[rt[a]];
}`);
  const persistent={code:pc.code,initial:'5 2 7 3 2 8 1 6',sample:'compare 1 7\nkth 2 7 3',commands:['append x','compare a b','kth l r k'],run(initial,ops,emit){
    const data=parts(initial).map(x=>integer(x,-99,99)),plan=[];
    const all=data.slice();
    instructions(ops,persistent.commands,(i,c,args)=>{
      if(c==='append')all.push(integer(args[0],-99,99));
      plan.push([i,c,args]);
    });
    check(all.length<=20,'初始和追加的数据合计最多 20 个。');
    const keys=[...new Set(all)].sort((a,b)=>a-b),versions=[null],a=[];
    let op=0,uid=0,old=0,now=0,mode='build',startId=0,rank=0;
    const count=u=>u?.sum||0;
    function view(t,on,other){
      const nodes=[],edges=[];
      function visit(u){
        if(!u)return;
        nodes.push({id:u.id,lo:u.l,hi:u.r,count:u.sum,label:u.l===u.r?String(keys[u.l]):`[${keys[u.l]},${keys[u.r]}]`,sub:`计数 ${u.sum}`,tag:`#${u.id}${other.has(u.id)?' 共享':''}`});
        for(const v of u.c)if(v){edges.push([u.id,v.id]);visit(v);}
      }
      visit(versions[t]);return {nodes,edges,active:on?[on.id]:[],title:`版本 ${t} · 前 ${t} 项`};
    }
    function show(key,text,p,u,vars={},action='step',result){
      const before=view(old,p,new Set()),after=view(now,u,new Set(before.nodes.map(x=>x.id)));
      const shared=new Set(after.nodes.map(x=>x.id));
      for(const node of before.nodes)if(shared.has(node.id))node.tag+=' 共享';
      const focus=u||p;
      const pst={mode,rank,phase:key,old,now,total:uid,added:uid-startId,all,
        lo:focus?.l,hi:focus?.r,oldCount:count(p),newCount:count(u),
        leftOld:count(p?.c[0]),leftNew:count(u?.c[0])};
      emit({...before,second:after,pst,line:pc.line(key),op,text,vars,action,rows:{序列:a,离散权值:keys},key:key==='cnt'||action==='end'||key==='copy',...(result!=null&&{result:String(result)})});
    }
    function append(x){
      mode='build';startId=uid;a.push(x);old=a.length-1;now=a.length;const idx=keys.indexOf(x);
      function add(p,l,r,parent,d){
        const u={l,r,id:++uid,sum:count(p),c:p?p.c.slice():[null,null]};
        if(parent)parent.c[d]=u;else versions[now]=u;
        show('copy',`插入 ${x}，${p?'复制 #'+p.id:'从空树创建'}得到 #${u.id}，未修改的孩子仍与旧版本共享。`,p,u,{x,l:l+1,r:r+1},'write');
        ++u.sum;show('inc',`新结点的计数增加到 ${u.sum}。${l===r?'到达叶子，V'+now+' 构建完成，旧版本保持不变。':''}`,p,u,{x},'write');
        if(l===r)return;
        const m=(l+r)>>1,right=+(idx>m);
        show(right?'right':'go',`${x} ${right?'>':'≤'} ${keys[m]}，只更新${right?'右':'左'}子树。`,p,u,{x,m:m+1},'compare');
        add(p?.c[right],right?m+1:l,right?r:m,u,right);
      }
      add(versions[old],0,keys.length-1,null,0);
    }
    show('copy','按本次所有输入值离散化，版本 0 为空树。');data.forEach(append);
    for(const [i,c,args] of plan){
      op=i;const n=a.length;
      if(c==='append'){
        append(+args[0]);show('inc',`新版本 ${now} 包含 ${now} 项。`,null,versions[now],{},'end',now);
      }else if(c==='compare'){
        mode='history';[old,now]=args.map(x=>integer(x,0,n,'版本号'));
        show('diff',`相同编号表示同一个结点。版本 ${now} 减版本 ${old} 的总计数差为 ${now-old}。`,versions[old],versions[now],{a:old,b:now},'end',now-old);
      }else{
        mode='query';check(n,'空序列不能查询。');old=integer(args[0],1,n,'左端点')-1;now=integer(args[1],old+1,n,'右端点');
        let k=integer(args[2],1,now-old,'排名'),p=versions[old],u=versions[now];
        rank=k;
        while(u.l!==u.r){
          const c=count(u.c[0])-count(p?.c[0]);
          show('cnt',`版本 ${now} 与 ${old} 的左子树计数相减，${count(u.c[0])} − ${count(p?.c[0])} = ${c}。`,p,u,{k,c},'compare');
          const d=+(k>c),priorK=k;if(d)k-=c;
          p=p?.c[d];u=u.c[d];show(d?'next':'left',`两版本同步进入${d?'右':'左'}子树，${d?`排名更新为 ${priorK} − ${c} = ${k}`:`排名仍为 ${k}`}。`,p,u,{k,priorK,c});
        }
        show('leaf',`到达叶子，原值为 ${keys[u.l]}。`,p,u,{k},'end',keys[u.l]);
      }
    }
  }};
  const initialTree='8 1 2 1 3 2 4 2 5 4 6 3 7 7 8';
  const array=n=>Array(n+1).fill(0);
  function treeData(s){
    const [size,...edges]=parts(s),n=integer(size,1,14,'点数');
    check(edges.length===2*n-2,'请在点数后输入 n−1 对端点。');
    const adj=Array.from({length:n+1},()=>[]),fa=array(n),dep=array(n),sz=array(n),son=array(n),tin=array(n),order=[];
    const ids=Array.from({length:n},(_,i)=>i+1),node=x=>integer(x,1,n,'点号');
    for(let i=0;i<edges.length;i+=2){const u=node(edges[i]),v=node(edges[i+1]);adj[u].push(v);adj[v].push(u);}
    function dfs(u,p){
      check(!tin[u],'输入含环或重复边。');fa[u]=p;dep[u]=p?dep[p]+1:0;sz[u]=1;tin[u]=order.push(u);
      for(const v of adj[u])if(v!==p){dfs(v,u);sz[u]+=sz[v];if(sz[v]>sz[son[u]])son[u]=v;}
    }
    dfs(1,0);check(order.length===n,'输入的树不连通。');
    const anc=(u,v)=>tin[u]<=tin[v]&&tin[v]<tin[u]+sz[u];
    function lca(u,v){while(!anc(u,v))u=fa[u];return u;}
    return {n,ids,node,fa,dep,sz,son,tin,adj,anc,lca,order};
  }
  const vc=program(`${common}
// fa、tin、sz 为原树父亲、DFS 序和子树大小。
int fa[15], tin[15], sz[15], dep[15];
bool anc(int u, int v) {
  return tin[u] <= tin[v] && tin[v] < tin[u] + sz[u];
}
int lca(int u, int v) {
  while (!anc(u, v)) u = fa[u];
  return u;
}
int build(vector<int> a) {
@sort   auto cmp = [](int x, int y) { return tin[x] < tin[y]; };
  sort(a.begin(), a.end(), cmp);
  int k = a.size(), ans = 0;
@lca   for (int i = 1; i < k; ++i) a.push_back(lca(a[i-1], a[i]));
@unique   sort(a.begin(), a.end(), cmp);
  a.erase(unique(a.begin(), a.end()), a.end());
  vector<int> st;
  for (int u : a) {
@pop     while (!st.empty() && !anc(st.back(),u)) st.pop_back();
@edge     if (!st.empty()) ans += dep[u] - dep[st.back()];
@push     st.push_back(u);
  }
@end   return ans;
}`);
  const virtual={code:vc.code,initial:initialTree,sample:'build 6 5 8\nbuild 4 6 5\nbuild 6 8',commands:['build u v ...'],run(initial,ops,emit){
    const {ids,node,fa,dep,tin,anc,lca,order}=treeData(initial);
    let op=0,keys=[],a=[],st=[],links=[],kept=[],sum=0;
    function show(k,text,active=[],action='step',path=[]){
      emit({op,line:vc.line(k),phase:k,keys,text,action,active,title:'原树 · ★ 关键点',vars:{sum},key:['sort','lca','edge','end'].includes(k),
        nodes:ids.map(u=>({id:u,label:`${u}${keys.includes(u)?'★':''}`,sub:`tin ${tin[u]}`,tag:!keys.includes(u)&&a.includes(u)?'补入 LCA':''})),
        edges:ids.slice(1).map(u=>path.includes(u)?[fa[u],u,'',1]:[fa[u],u]),
        rows:{DFS序:order,候选:a,祖先栈:st},second:{title:'虚树 · 边长为原路径长度',active:active.filter(x=>kept.includes(x)),nodes:kept.map(u=>({id:u,label:`${u}${keys.includes(u)?'★':''}`})),edges:links},
        ...(k==='end'&&{result:String(sum)})});
    }
    show('sort','从根 1 按邻接顺序预处理，tin 表示首次访问次序。');
    instructions(ops,virtual.commands,(i,cmd,args)=>{
      check(args.length>0&&args.length<=14,'每次请给出 1 至 14 个关键点。');op=i;
      keys=[...new Set(args.map(node))].sort((x,y)=>tin[x]-tin[y]);a=keys.slice();st=[];links=[];kept=[];sum=0;
      show('sort',`按 DFS 序排列关键点：${keys.join('、')}。`,keys);
      for(let j=1;j<keys.length;j++){
        const x=keys[j-1],y=keys[j],p=lca(x,y);a.push(p);
        show('lca',`${x} 与 ${y} 的最近公共祖先为 ${p}，加入候选。`,[x,y,p],'write');
      }
      a=[...new Set(a)].sort((x,y)=>tin[x]-tin[y]);show('unique','重新按 DFS 序排序并去重。',a,'write');
      for(const u of a){
        while(st.length&&!anc(st.at(-1),u)){
          const v=st.pop();show('pop',`${v} 的子树已遍历完，弹出 ${v}。`,[v,u],'write');
        }
        kept.push(u);
        if(st.length){
          const p=st.at(-1),d=dep[u]-dep[p],path=[];
          for(let x=u;x!==p;x=fa[x])path.push(x);
          links.push([p,u,String(d)]);sum+=d;
          show('edge',`把 ${[p,...path.slice().reverse()].join(' → ')} 压缩为长度 ${d} 的虚边。`,[p,...path],'write',path);
        }
        st.push(u);show('push',`压入 ${u}，栈中保留当前祖先链。`,[u],'write');
      }
      show('end',`保留 ${kept.length} 个点，${links.length} 条虚边合计长度为 ${sum}。`,[],'end');
    });
  }};
  const hc=program(`${common}
using ll = long long;
vector<int> adj[15];
int dep[15], fa[15], sz[15], son[15], top[15], dfn[15], tim;
ll sum[64], tag[64];
void dfs1(int u, int p) {
  fa[u] = p; sz[u] = 1;
  for (int v : adj[u]) if (v != p) {
    dep[v] = dep[u] + 1;
    dfs1(v, u); sz[u] += sz[v];
@heavy     if (sz[v] > sz[son[u]]) son[u] = v;
  }
}
void dfs2(int u, int t) {
@dfn   top[u] = t; dfn[u] = ++tim;
  if (son[u]) dfs2(son[u], t);
  for (int v : adj[u])
    if (v != fa[u] && v != son[u]) dfs2(v, v);
}
void apply(int u, int len, ll x) {
  sum[u] += len * x; tag[u] += x;
}
ll range(int u, int l, int r, int a, int b, ll x) {
@visit   if (a <= l && r <= b) {
@apply     apply(u, r - l + 1, x);
    return sum[u];
  }
  int m = (l + r) / 2;
@push   if (tag[u]) {
    apply(2*u, m-l+1, tag[u]);
    apply(2*u+1, r-m, tag[u]);
    tag[u] = 0;
  }
  ll ans = 0;
  if (a <= m) ans += range(2*u, l, m, a, b, x);
  if (b > m) ans += range(2*u+1, m+1, r, a, b, x);
@pull   sum[u] = sum[2*u] + sum[2*u+1];
  return ans;
}
// x = 0 查询，否则给每个点加 x。返回更新后的和。
ll path(int n, int u, int v, ll x) {
  ll ans = 0;
@jump   while (top[u] != top[v]) {
    if (dep[top[u]] < dep[top[v]]) swap(u,v);
@piece     ans += range(1,1,n,dfn[top[u]],dfn[u],x);
    u = fa[top[u]];
  }
  if (dep[u] > dep[v]) swap(u,v);
@last   return ans + range(1,1,n,dfn[u],dfn[v],x);
}
ll subtree(int n, int u, ll x) {
@sub   return range(1,1,n,dfn[u],dfn[u]+sz[u]-1,x);
}`);
  const hld={code:hc.code,initial:initialTree,sample:'add 6 8 3\nsum 5 8\nsubadd 2 -1\nsubsum 2',commands:['add u v x','sum u v','subadd u x','subsum u'],run(initial,ops,emit){
    const {n,ids,node,fa,dep,sz,son,adj,order}=treeData(initial);
    const dfn=array(n),rev=array(n),top=array(n),val=array(n),sum=array(4*n),tag=array(4*n),seg=[],edges=[],ready=new Set();
    let op=0,tim=0,ans=0,pieceRange=null;
    function build(u,l,r){
      seg.push([u,l,r]);if(l===r)return;
      const m=(l+r)>>1;
      edges.push([u,2*u],[u,2*u+1]);build(2*u,l,m);build(2*u+1,m+1,r);
    }
    build(1,1,n);
    function show(k,text,active=[],focus=[],vars={},action='step',result){
      emit({op,line:hc.line(k),phase:k,chain:top.slice(1),pieceRange,text,action,vars:{...vars,ans},active,key:['dfn','piece','last','sub','heavy'].includes(k)||action==='end',title:'原树 · 重边按链顶分组',
        nodes:ids.map(u=>({id:u,label:String(u),sub:dfn[u]?`序 ${dfn[u]} 值 ${val[u]}`:ready.has(u)?`大小 ${sz[u]}`:'',tag:top[u]?`链顶 ${top[u]}`:''})),
        edges:ids.slice(1).map(v=>son[fa[v]]===v&&top[v]?[fa[v],v,'',top[v]]:ready.has(fa[v])&&son[fa[v]]===v?[fa[v],v,'重']:[fa[v],v]),
        rows:{DFS序:rev.slice(1).map(u=>u||'·'),点权:rev.slice(1).map(u=>u?val[u]:'·')},
        second:{title:'线段树 · 区间按 DFS 序编号',active:focus,
          transfers:k==='push'?focus.slice(1).map(v=>[focus[0],v,`${vars.d>0?'+':''}${vars.d}`]):[],nodes:seg.map(([u,l,r])=>({id:u,label:`[${l},${r}]`,sub:`和 ${sum[u]}`,tag:tag[u]?`加 ${tag[u]}`:''})),edges},
        ...(result!=null&&{result:String(result)})});
    }
    for(const u of order.slice().reverse()){
      ready.add(u);show('heavy',`${u} 的子树大小为 ${sz[u]}，${son[u]?`选 ${son[u]} 为重儿子`:'没有儿子'}。`,[u,son[u]].filter(Boolean),[],{u},'write');
    }
    function dfs2(u,t){
      top[u]=t;dfn[u]=++tim;rev[tim]=u;
      show('dfn',`${u} 的 DFS 序为 ${tim}，${t===u?'从这里开始新链':`沿用链顶 ${t}`}。`,[u],[],{u,t,tim},'write');
      if(son[u])dfs2(son[u],t);
      for(const v of adj[u])if(v!==fa[u]&&v!==son[u])dfs2(v,v);
    }
    dfs2(1,1);
    function apply(u,len,x){sum[u]+=len*x;tag[u]+=x;}
    function range(u,l,r,a,b,x){
      const cur=rev.slice(Math.max(l,a),Math.min(r,b)+1);
      show('visit',`检查区间 [${l},${r}] 与操作区间 [${a},${b}]。`,cur,[u],{u,l,r,a,b},'compare');
      if(a<=l&&r<=b){
        apply(u,r-l+1,x);for(const v of cur)val[v]+=x;
        show('apply',`完整覆盖 [${l},${r}]，${x?`每点加 ${x}，`:''}区间和为 ${sum[u]}。`,cur,[u],{u,l,r,x},x?'write':'step');return sum[u];
      }
      const m=(l+r)>>1;let res=0;
      if(tag[u]){
        const d=tag[u];apply(2*u,m-l+1,d);apply(2*u+1,r-m,d);tag[u]=0;
        show('push',`把加法标记 ${d} 下传到两个孩子，清空父标记。`,cur,[u,2*u,2*u+1],{u,d},'write');
      }
      if(a<=m)res+=range(2*u,l,m,a,b,x);
      if(b>m)res+=range(2*u+1,m+1,r,a,b,x);
      sum[u]=sum[2*u]+sum[2*u+1];
      show('pull',`合并两个孩子，[${l},${r}] 的和为 ${sum[u]}。`,cur,[u],{u,l,r},'write');return res;
    }
    instructions(ops,hld.commands,(i,cmd,args)=>{
      op=i;ans=0;const sub=cmd.startsWith('sub'),x=cmd.endsWith('add')?integer(args.at(-1),-99,99,'增量'):0;
      let u=node(args[0]),v=sub?u:node(args[1]);
      function piece(k,a,b){
        pieceRange=[a,b];
        show(k,`${sub?'子树':'链段'}映射到 DFS 序 [${a},${b}]。`,rev.slice(a,b+1),[],{u,v,a,b,x});
        ans+=range(1,1,n,a,b,x);
        pieceRange=null;
      }
      if(sub)piece('sub',dfn[u],dfn[u]+sz[u]-1);
      else{
        while(top[u]!==top[v]){
          if(dep[top[u]]<dep[top[v]])[u,v]=[v,u];
          show('jump',`两端不同链，先取链顶较深的一侧，从 ${u} 到 ${top[u]}。`,[u,v,top[u]],[],{u,v},'compare');
          piece('piece',dfn[top[u]],dfn[u]);u=fa[top[u]];
        }
        if(dep[u]>dep[v])[u,v]=[v,u];piece('last',dfn[u],dfn[v]);
      }
      show(sub?'sub':'last',`${sub?'子树':'路径'}${cmd.endsWith('add')?'更新后':''}的点权和为 ${ans}。`,[],[],{},'end',ans);
    });
  }};
  Object.assign(window.structures ||= {},{treap:ordered(false),splay:ordered(true),'persistent-segment':persistent,hld,'virtual-tree':virtual});
})();
