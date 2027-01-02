(() => {
  'use strict';
  const check = (ok, message) => { if (!ok) throw Error(message); };
  const split = s => s.trim() ? s.trim().split(/\s+/) : [];
  function integer(s, lo = -999, hi = 999) {
    check(/^[-+]?\d+$/.test(s) && +s >= lo && +s <= hi, `请输入 ${lo} 到 ${hi} 之间的整数。`);
    return +s;
  }
  function array(tokens, min, max) {
    check(tokens.length >= min && tokens.length <= max, `初始数据需要 ${min} 至 ${max} 个整数。`);
    return tokens.map(x => integer(x));
  }
  const indices = n => Array.from({length:n}, (_, i) => i + 1);
  const yes = b => b ? '是' : '否';
  const signed = x => x >= 0 ? `+${x}` : String(x);
  const head = `#include<bits/stdc++.h>
using namespace std;
using ll = long long;
`;
  // 行尾锚点只用于产生高亮行号，不进入展示和复制的 C++ 文本。
  function module(initial, sample, commands, source, setup) {
    const lines = new Map();
    const code = (head + source).split('\n').map((line, i) => line.replace(/ *@(\w+)$/, (_, key) => {
      check(!lines.has(key), `重复代码锚点 ${key}`);
      lines.set(key, i + 1);
      return '';
    })).join('\n');
    const patterns = commands.map(split);
    function run(input, ops, emit, options = {}) {
      check(typeof input === 'string' && input.length <= 512, '初始数据过长，请缩短到 512 个字符以内。');
      check(Array.isArray(ops) && ops.length <= 40, '最多支持 40 条操作。');
      let op = 0, first = true;
      function frame(key, text, view, active = [], vars = {}, action = 'step', extra = {}) {
        check(lines.has(key), `找不到代码行 ${key}`);
        emit({op, line:lines.get(key), phase:key, text, ...view, active, vars, action, key:first, ...extra});
        first = false;
      }
      const execute = setup(split(input), frame, options);
      for (const raw of ops) {
        ++op;
        first = true;
        try {
          check(typeof raw === 'string' && raw.length <= 100, '操作行过长或格式有误。');
          const [name, ...args] = split(raw);
          const pattern = patterns.find(p => p[0] === name);
          check(pattern, `请使用 ${patterns.map(p => p[0]).join('、')}。`);
          check(pattern.length === args.length + 1, `格式应为 ${pattern.join(' ')}。`);
          execute(name, ...args);
        } catch (e) { throw Error(`第 ${op} 条操作：${e.message}`); }
      }
    }
    return {code, initial, sample, commands, run};
  }
  const result = value => ({result:String(value), key:true});

  const dsu = module('8', `union 1 2
union 3 4
union 1 3
union 5 6
union 7 8
union 5 7
union 1 5
find 8
same 2 6
size 4`, ['union x y','find x','same x y','size x'], `int fa[17], sz[17];
void init(int n) {
  for (int i = 1; i <= n; ++i) {
    fa[i] = i;
    sz[i] = 1; @init
  }
}
int find(int x) {
  if (fa[x] == x) return x; @root
  int r = find(fa[x]); @up
  return fa[x] = r; @compress
}
int unite(int x, int y) {
  x = find(x);
  y = find(y);
  if (x == y) return x; @same
  if (sz[x] < sz[y]) swap(x, y); @order
  fa[y] = x; @join
  sz[x] += sz[y]; @grow
  return x; @ret
}
bool same(int x, int y) {
  int a = find(x), b = find(y);
  return a == b; @query
}
int countSet(int x) {
  return sz[find(x)]; @size
}`, (tokens, frame, options) => {
    check(tokens.length === 1,'初始数据只需要一个集合元素数 n。');
    const n = integer(tokens[0],1,16), ids = indices(n), fa = [0,...ids], sz = Array(n+1).fill(1);
    function show(key,text,active,vars,action,extra) {
      const nodes = ids.map(x=>({id:x,label:String(x),sub:fa[x]===x?`大小 ${sz[x]}`:`父 ${fa[x]}`}));
      const edges = ids.filter(x=>x!==fa[x]).map(x=>[fa[x],x]);
      frame(key,text,{nodes,edges,rows:{fa:fa.slice(1),sz:ids.map(x=>fa[x]===x?sz[x]:'·')}},active,vars,action,extra);
    }
    function find(x) {
      if (fa[x]===x) {
        show('root',`${x} 的父亲是自己，它是集合的根。`,[x],{x});
        return x;
      }
      const p=fa[x];
      show('up',`沿父指针从 ${x} 走到 ${p}。`,[x,p],{x,'fa[x]':p});
      const r=find(p);
      if (options.plain) return r;
      fa[x]=r;
      show('compress',p===r?`${x} 已经直接连到根 ${r}。`:`路径压缩：把 ${x} 的父亲从 ${p} 改成根 ${r}。`,[x,r],{x,r},'write');
      return r;
    }
    show('init',`初始化 ${n} 个互不相交的单点集合。`,[],{n});
    return (cmd,a,b)=>{
      const x=integer(a,1,n), y=b===undefined?0:integer(b,1,n);
      let r=find(x);
      if (cmd==='find') return show('root',`${x} 所在集合的根为 ${r}。`,[r],{x,r},'end',result(r));
      if (cmd==='size') return show('size',`在根 ${r} 读取集合大小 ${sz[r]}。`,[r],{x,r},'end',result(sz[r]));
      let t=find(y);
      if (cmd==='same') return show('query',`两个根分别是 ${r} 和 ${t}，${r===t?'属于':'不属于'}同一集合。`,[r,t],{a:r,b:t},'end',result(yes(r===t)));
      if (r===t) return show('same',`两点已在同一集合中，根仍是 ${r}。`,[r],{x:r,y:t},'end',result(r));
      show('order',`比较两个集合的大小 ${sz[r]} 和 ${sz[t]}，将较小的树接到较大的树下。`,[r,t],{x:r,y:t},'compare');
      if(sz[r]<sz[t])[r,t]=[t,r];
      fa[t]=r;
      show('join',`将根 ${t} 接到 ${r} 下，接下来更新大小。`,[r,t],{x:r,y:t},'write');
      sz[r]+=sz[t];
      show('grow',`根 ${r} 的集合大小增加 ${sz[t]}，现为 ${sz[r]}。`,[r],{x:r,y:t},'write',{transfers:[[t,r,`+${sz[t]}`]]});
      show('ret',`合并完成，新根为 ${r}。`,[r],{x:r},'end',result(r));
    };
  });

  const heap = module('6 2 8 4 3 7',`push 10
top
pop
push 5
pop
top`,['push x','pop','top'],`int a[16], n; @init
void push(int x) {
  int i = ++n;
  a[i] = x; @put
  while (i > 1) {
    if (a[i / 2] >= a[i]) break; @up
    swap(a[i / 2], a[i]); @rise
    i /= 2;
  }
} @pushed
int top() {
  return a[1]; @top
}
int pop() {
  int ans = a[1]; @save
  a[1] = a[n--]; @replace
  int i = 1;
  while (2 * i <= n) {
    int j = 2 * i;
    if (j < n && a[j + 1] > a[j]) ++j; @choose
    if (a[i] >= a[j]) break; @down
    swap(a[i], a[j]); @sink
    i = j;
  }
  return ans; @pop
}`, (tokens,frame)=>{
    const a=[null];let tot=0;
    function show(key,text,idx,vars,action,extra) {
      const nodes=a.slice(1).map(({id,x},i)=>({id,label:String(x),sub:`[${i+1}]`}));
      const edges=indices(a.length-1).slice(1).map(i=>[a[i>>1].id,a[i].id]);
      frame(key,text,{nodes,edges,rows:{a:a.slice(1).map(t=>t.x)}},idx.map(i=>a[i].id),{n:n(),...vars},action,extra);
    }
    const n=()=>a.length-1;
    const swap=(i,j)=>{[a[i],a[j]]=[a[j],a[i]];};
    function push(x) {
      check(n()<15,'大根堆最多保留 15 个元素。');
      a.push({id:++tot,x});let i=n();
      show('put',`把 ${x} 放在堆尾下标 ${i}，从这里向上检查。`,[i],{i,x},'write');
      while(i>1){
        const p=i>>1;
        show('up',`父亲 ${a[p].x} ${a[p].x>=x?'≥':'<'} ${x}，${a[p].x>=x?'停止上浮':'需要上浮'}。`,[i,p],{i,x},'compare');
        if(a[p].x>=x)break;
        swap(i,p);
        show('rise',`交换父子，${x} 上浮到下标 ${p}。`,[i,p],{i,x},'swap');i=p;
      }
      return i;
    }
    show('init','从空堆开始，依次插入初始数据。',[],{});
    array(tokens,0,15).forEach(push);
    return (cmd,s)=>{
      if(cmd==='push'){
        const x=integer(s),i=push(x);
        return show('pushed',`插入完成，堆顶为 ${a[1].x}。`,[i],{x,i},'end',result(a[1].x));
      }
      check(n()>0,'堆为空，请先插入元素。');
      const ans=a[1].x;
      if(cmd==='top')return show('top',`堆顶即最大值 ${ans}。`,[1],{ans},'end',result(ans));
      show('save',`先记下最大值 ${ans}。`,[1],{ans});
      const tail=a.pop();if(n())a[1]=tail;
      show('replace',n()?`末尾元素 ${tail.x} 移到根。`:'已删除唯一元素，堆为空。',n()?[1]:[],{ans},'write');
      let i=1;
      while(2*i<=n()){
        let j=2*i;
        if(j<n()){
          show('choose',`比较两个孩子 ${a[j].x} 和 ${a[j+1].x}，选较大者。`,[j,j+1],{i,j},'compare');
          if(a[j+1].x>a[j].x)++j;
        }
        const ok=a[i].x>=a[j].x;
        show('down',`${a[i].x} ${ok?'≥':'<'} ${a[j].x}，${ok?'停止下沉':'交换父子'}。`,[i,j],{i,j},'compare');
        if(ok)break;
        swap(i,j);show('sink',`${a[j].x} 下沉到下标 ${j}。`,[i,j],{i,j},'swap');i=j;
      }
      show('pop',`弹出的最大值为 ${ans}。`,[],{ans},'end',result(ans));
    };
  });

  const fenwick=module('3 1 4 1 5 9 2 6',`prefix 7
add 3 5
sum 3 7
prefix 8`,['add i x','prefix i','sum l r'],`int n;
ll t[17]; @init
int lowbit(int i) {
  return i & -i;
}
void add(int i, ll x) {
  while (i <= n) {
    t[i] += x; @add
    i += lowbit(i); @up
  }
} @added
ll prefix(int i) {
  ll ans = 0; @zero
  while (i) {
    ans += t[i]; @take
    i -= lowbit(i); @left
  }
  return ans; @ret
}
ll query(int l, int r) {
  ll a = prefix(r), b = prefix(l - 1);
  return a - b; @sum
}`, (tokens,frame)=>{
    const values=array(tokens,1,16),n=values.length,ids=indices(n),a=Array(n+1).fill(0),t=a.slice();
    const low=i=>i&-i;
    const edges=ids.filter(i=>i+low(i)<=n).map(i=>[i+low(i),i]);
    function show(key,text,active,vars,action,extra){
      const nodes=ids.map(i=>({id:i,label:`t[${i}]=${t[i]}`,sub:`[${i-low(i)+1},${i}]`}));
      frame(key,text,{nodes,edges,rows:{a:a.slice(1),t:t.slice(1)}},active,vars,action,extra);
    }
    function add(i,x){
      a[i]+=x;
      while(i<=n){
        t[i]+=x;
        show('add',`区间 [${i-low(i)+1},${i}] 包含修改位置，t[${i}] ${signed(x)} 得 ${t[i]}。`,[i],{i,x},'write');
        const j=i+low(i);
        show('up',`${i} + lowbit(${i}) = ${j}，${j>n?'超出数组，结束修改':'继续修改父结点'}。`,j>n?[i]:[i,j],{i,lowbit:low(i)},'step',j>n?{}:{transfers:[[i,j,signed(x)]]});i=j;
      }
    }
    function prefix(i){
      let ans=0;
      show('zero',`计算前 ${i} 项的和，从 0 开始累加。`,[],{i,ans});
      while(i){
        ans+=t[i];const j=i-low(i);
        show('take',`取出 [${j+1},${i}] 的和 ${t[i]}，累计 ${ans}。`,[i],{i,ans},'write');
        show('left',`减去 lowbit(${i}) = ${low(i)}，还剩前 ${j} 项。`,j?[i,j]:[i],{i,ans});i=j;
      }
      return ans;
    }
    show('init','所有区间和初始为 0，依次加入各项。',[],{n});
    values.forEach((v,i)=>add(i+1,v));
    return (cmd,s,b)=>{
      const i=integer(s,cmd==='prefix'?0:1,n);
      if(cmd==='add'){
        const x=integer(b);add(i,x);
        show('added',`修改完成，a[${i}] = ${a[i]}。`,[i],{i,x},'end',result(a[i]));
      }else if(cmd==='prefix'){
        const ans=prefix(i);show('ret',`前 ${i} 项之和为 ${ans}。`,[],{ans},'end',result(ans));
      }else{
        const r=integer(b,i,n),a=prefix(r),v=prefix(i-1);
        show('sum',`区间 [${i},${r}] 的和为 ${a} − (${v}) = ${a-v}。`,[],{l:i,r,a,b:v},'end',result(a-v));
      }
    };
  });

  function segment(lazy) {
    const source=`ll a[13], sum[52]${lazy?', tag[52]':''};
void pull(int u) {
  sum[u] = sum[u * 2] + sum[u * 2 + 1]; @pull
}
void build(int u, int l, int r) { @build
  if (l == r) {
    sum[u] = a[l]; @leaf
    return;
  }
  int mid = (l + r) / 2;
  build(u * 2, l, mid);
  build(u * 2 + 1, mid + 1, r);
  pull(u);
}
${lazy?`void apply(int u, int len, ll x) {
  sum[u] += len * x;
  tag[u] += x; @apply
}
void push(int u, int l, int r) {
  if (!tag[u] || l == r) return;
  int mid = (l + r) / 2;
  apply(u * 2, mid - l + 1, tag[u]); @pushL
  apply(u * 2 + 1, r - mid, tag[u]); @pushR
  tag[u] = 0; @clear
}
void add(int u, int l, int r, int L, int R, ll x) { @add
  if (L <= l && r <= R) {
    apply(u, r - l + 1, x);
    return;
  }
  push(u, l, r);
  int mid = (l + r) / 2;
  if (L <= mid) add(u * 2, l, mid, L, R, x);
  if (R > mid) add(u * 2 + 1, mid + 1, r, L, R, x);
  pull(u);
} @added
`:''}void modify(int u, int l, int r, int i, ll x) { @set
  if (l == r) {
    sum[u] = x;${lazy?'\n    tag[u] = 0;':''} @put
    return;
  }
${lazy?'  push(u, l, r);\n':''}  int mid = (l + r) / 2;
  if (i <= mid) modify(u * 2, l, mid, i, x);
  else modify(u * 2 + 1, mid + 1, r, i, x);
  pull(u);
} @changed
ll query(int u, int l, int r, int L, int R) { @sum
  if (L <= l && r <= R) return sum[u]; @hit
${lazy?'  push(u, l, r);\n':''}  int mid = (l + r) / 2;
  ll ans = 0;
  if (L <= mid) ans += query(u * 2, l, mid, L, R);
  if (R > mid) ans += query(u * 2 + 1, mid + 1, r, L, R);
  return ans; @ret
}`;
    return module('3 1 4 1 5 9 2 6',lazy?`add 1 8 3
sum 2 5
add 3 6 -2
set 7 0
sum 1 8`:`sum 2 5
set 4 8
sum 3 6`,lazy?['add l r x','set i x','sum l r']:['set i x','sum l r'],source,(tokens,frame)=>{
      const a=[0,...array(tokens,1,12)],n=a.length-1,seg=[],edges=[];
      let operation;
      function show(key,text,u,vars={},action='step',extra={},active=[u]){
        const nodes=seg.filter(Boolean).map(({u,l,r,sum,tag})=>({id:u,label:`[${l},${r}]`,sub:`sum=${sum??'·'}`,...(lazy?{tag:`tag=${tag?signed(tag):0}`}:{})}));
        const {l,r}=seg[u];
        frame(key,text,{nodes,edges,operation,rows:{'逻辑值':a.slice(1)}},active,{u,l,r,...vars},action,extra);
      }
      function pull(u){
        const left=seg[u*2].sum,right=seg[u*2+1].sum;
        seg[u].sum=left+right;
        show('pull',`合并两个孩子，区间和为 ${left} + (${right}) = ${left+right}。`,u,{},'write',
          {transfers:[[u*2,u,String(left)],[u*2+1,u,String(right)]]},[u*2,u*2+1,u]);
      }
      function build(u,l,r){
        seg[u]={u,l,r,tag:0,sum:null};
        if(u!==1)edges.push([u>>1,u]);
        show('build',`建立结点 ${u}，负责闭区间 [${l},${r}]。`,u);
        if(l===r){
          seg[u].sum=a[l];show('leaf',`叶子只含 a[${l}]，区间和为 ${a[l]}。`,u,{},'write');return;
        }
        const mid=(l+r)>>1;
        build(u*2,l,mid);build(u*2+1,mid+1,r);pull(u);
      }
      function apply(node,x){node.sum+=(node.r-node.l+1)*x;node.tag+=x;}
      function push(u){
        const node=seg[u],x=node.tag;
        if(!x||node.l===node.r)return;
        for(const v of [u*2,u*2+1]){
          const child=seg[v],len=child.r-child.l+1;
          apply(child,x);
          show(v%2?'pushR':'pushL',`下传 ${signed(x)} 到 [${child.l},${child.r}]。该段有 ${len} 项，和增加 ${len*x}，逻辑数组不再重复加。`,u,{x,len},'write',
            {transfers:[[u,v,signed(x)]]},[u,v]);
        }
        node.tag=0;
        show('clear','两个孩子都已收到增量，清空父标记。父结点的和已经包含这次修改。',u,{},'write');
      }
      function visit(u,cmd,L,R,x){
        const node=seg[u],{l,r}=node,mid=(l+r)>>1;
        const full=L<=l&&r<=R;
        const vars=cmd==='set'?{i:L,x}:cmd==='add'?{L,R,x}:{L,R};
        show(cmd,`访问 [${l},${r}]，${full?'操作覆盖整个区间':'只有部分重合，继续访问相交的孩子'}。`,u,vars,'compare');
        if(full){
          if(cmd==='sum'){
            show('hit',`此段完全在查询范围内，直接返回 ${node.sum}。`,u,vars);return node.sum;
          }
          if(cmd==='set'){
            a[l]=node.sum=x;node.tag=0;
            show('put',`将第 ${l} 项设为 ${x}。${lazy?'原来的增量也一并覆盖。':''}`,u,vars,'write');
          }else{
            apply(node,x);
            for(let i=l;i<=r;i++)a[i]+=x;
            show('apply',`每项 ${signed(x)}，和增加 ${r-l+1} × (${x}) = ${(r-l+1)*x}。标记累计到 ${node.tag}。`,u,vars,'write');
          }
          return;
        }
        if(lazy)push(u);
        let ans=0;
        if(L<=mid)ans+=visit(u*2,cmd,L,R,x)??0;
        if(R>mid)ans+=visit(u*2+1,cmd,L,R,x)??0;
        if(cmd==='sum'){
          show('ret',`[${l},${r}] 内与查询相交的部分共计 ${ans}。`,u,{...vars,ans});return ans;
        }
        pull(u);
      }
      build(1,1,n);
      return (cmd,s,b,c)=>{
        const L=integer(s,1,n),R=cmd==='set'?L:integer(b,L,n);
        const x=cmd==='sum'?0:integer(cmd==='set'?b:c);
        operation={cmd,L,R,x};
        const ans=visit(1,cmd,L,R,x);
        if(cmd==='sum'){
          show(L===1&&R===n?'hit':'ret',`区间 [${L},${R}] 的和为 ${ans}。`,1,{L,R,ans},'end',result(ans));
        }else{
          show(cmd==='add'?'added':'changed',`修改完成，全数组之和为 ${seg[1].sum}。`,1,{L,R,x},'end',result(seg[1].sum));
        }
      };
    });
  }

  const trie=module('an ant as',`insert and
insert ant
prefix an
find an
erase ant
erase and
prefix an`,['insert word','erase word','find word','prefix word'],`int ch[512][26], cnt[512], fin[512], tot = 1; @init
void insert(const string &s) {
  int u = 1;
  ++cnt[u]; @root
  for (char c : s) {
    int d = c - 'a';
    if (!ch[u][d]) ch[u][d] = ++tot; @new
    u = ch[u][d];
    ++cnt[u]; @step
  }
  ++fin[u]; @put
}
int walk(const string &s) {
  int u = 1;
  for (char c : s) {
    u = ch[u][c - 'a']; @go
    if (!u) return 0; @missing
  }
  return u; @hit
}
int countWord(const string &s, bool prefix) {
  int u = walk(s);
  return prefix ? cnt[u] : fin[u]; @count
}
bool erase(const string &s) {
  int v = walk(s);
  if (!fin[v]) return false; @absent
  --fin[v]; @dec
  int u = 1;
  --cnt[u]; @rootDec
  for (char c : s) {
    int d = c - 'a';
    int t = ch[u][d];
    if (--cnt[t] == 0) { @sub
      ch[u][d] = 0; @prune
      break;
    }
    u = t;
  }
  return true; @erase
}`, (tokens,frame)=>{
    const nodes=new Map();let tot=0;
    function create(prefix){
      const p={id:++tot,prefix,cnt:0,fin:0};nodes.set(prefix,p);return p;
    }
    const root=create('');
    function show(key,text,active,vars={},action='step',extra={}){
      const list=Array.from(nodes.values());
      const edges=list.slice(1).map(p=>[nodes.get(p.prefix.slice(0,-1)).id,p.id,p.prefix.at(-1)]);
      frame(key,text,{nodes:list.map(p=>({id:p.id,label:p.prefix||'根',sub:`cnt=${p.cnt}`,tag:`fin=${p.fin}`})),edges,rows:{}},active.map(p=>p.id),vars,action,extra);
    }
    function validate(word){check(/^[a-z]{1,8}$/.test(word),'单词需要 1 至 8 个小写英文字母。');}
    function insert(word){
      validate(word);
      const path=indices(word.length).map(i=>word.slice(0,i));
      check(nodes.size+path.filter(s=>!nodes.has(s)).length<=24,'Trie 最多显示 24 个结点（含根）。');
      ++root.cnt;
      show('root',`插入 ${word}，先给根的经过次数加一。`,[root],{u:1},'write');
      let p=root;
      for(const s of path){
        const c=s.at(-1);
        if(!nodes.has(s)){
          const q=create(s);
          show('new',`缺少字符 ${c} 对应的边，新建结点 ${s}。`,[p,q],{u:p.id,c},'write');
        }
        const q=nodes.get(s);++q.cnt;
        show('step',`沿字符 ${c} 走到 ${s}，经过次数增至 ${q.cnt}。`,[p,q],{u:q.id,c},'write',{transfers:[[p.id,q.id,c]]});p=q;
      }
      ++p.fin;
      show('put',`读完 ${word}，完整单词出现 ${p.fin} 次。`,[p],{u:p.id},'write');
      return p;
    }
    function walk(word){
      let p=root;
      for(const c of word){
        const q=nodes.get(p.prefix+c);
        show('go',`从 ${p.prefix||'根'} 查找字符 ${c} 的出边。`,q?[p,q]:[p],{u:p.id,c},'compare',q?{transfers:[[p.id,q.id,c]]}:{});
        if(!q){show('missing',`缺少字符 ${c}，这条路径不存在。`,[p],{u:0});return null;}
        p=q;
      }
      show('hit',`到达 ${word}。cnt 统计经过次数，fin 统计完整单词次数。`,[p],{u:p.id});return p;
    }
    check(tokens.length<=24,'初始单词最多 24 个。');
    show('init','从根开始，路径共享相同前缀。重复单词分别计数。',[root]);
    tokens.forEach(insert);
    return (cmd,word)=>{
      validate(word);
      if(cmd==='insert'){
        const p=insert(word);return show('put',`${word} 插入后共有 ${p.fin} 份。`,[p],{u:p.id},'end',result(p.fin));
      }
      const p=walk(word);
      if(cmd!=='erase'){
        const prefix=cmd==='prefix', ans=p?(prefix?p.cnt:p.fin):0;
        return show('count',`${prefix?'以前缀 '+word+' 开头的单词':'完整单词 '+word}共 ${ans} 个。`,p?[p]:[],{u:p?.id||0,prefix},'end',result(ans));
      }
      if(!p?.fin)return show('absent',`没有完整单词 ${word}，不删除。`,p?[p]:[],{},'end',result('不存在'));
      --p.fin;
      show('dec',`删掉一份 ${word}，终点的 fin 减一。`,[p],{v:p.id},'write');
      --root.cnt;show('rootDec','根的经过次数减一。',[root],{u:1},'write');
      let parent=root;
      for(const c of word){
        const q=nodes.get(parent.prefix+c);--q.cnt;
        show('sub',`${q.prefix} 的经过次数减至 ${q.cnt}。`,[q],{c,t:q.id},'write');
        if(!q.cnt){
          for(const s of nodes.keys())if(s.startsWith(q.prefix))nodes.delete(s);
          show('prune',`不再有单词经过 ${q.prefix}，从父亲断开这个分支。`,[parent],{u:parent.id,c},'write');break;
        }
        parent=q;
      }
      show('erase',`已删除一份 ${word}，还剩 ${p.fin} 份。`,nodes.has(word)?[p]:[],{},'end',result('已删除'));
    };
  });

  const bst=module('8 3 12 1 6 10 14 4',`insert 7
find 4
erase 3
inorder
erase 8
find 8`,['insert x','erase x','find x','inorder'], `int root, tot, ch[64][2], val[64]; @init
int find(int u, int x) {
  while (u && val[u] != x) { @test
    u = ch[u][x > val[u]]; @go
  }
  return u; @found
}
bool insert(int &u, int x) {
  if (!u) {
    u = ++tot;
    val[u] = x; @put
    return true; @insert
  }
  if (val[u] == x) return false; @repeat
  return insert(ch[u][x > val[u]], x); @descend
}
int takeMin(int &u) {
  if (ch[u][0]) return takeMin(ch[u][0]); @left
  int v = u; @min
  u = ch[v][1];
  return v;
}
bool erase(int &u, int x) {
  if (!u) return false; @absent
  if (val[u] != x) return erase(ch[u][x > val[u]], x); @search
  if (!ch[u][0] || !ch[u][1]) { @children
    u = ch[u][0] ? ch[u][0] : ch[u][1]; @replace
  } else {
    int v = takeMin(ch[u][1]); @successor
    ch[v][0] = ch[u][0];
    ch[v][1] = ch[u][1];
    u = v; @lift
  }
  return true; @erase
}
void inorder(int u) {
  if (!u) return; @empty
  inorder(ch[u][0]); @visitL
  cout << val[u] << ' '; @visit
  inorder(ch[u][1]); @visitR
} @finish`, (tokens,frame)=>{
    const tree={child:[null,null]};let tot=0,count=0;
    const out=[];
    function show(key,text,active=[],vars={},action='step',extra={}){
      const nodes=[],edges=[];
      function walk(p){
        if(!p)return;
        nodes.push({id:p.id,label:String(p.x)});
        p.child.forEach((v,d)=>{if(v){edges.push([p.id,v.id,d?'右':'左']);walk(v);}});
      }
      walk(tree.child[0]);
      frame(key,text,{nodes,edges,rows:out.length?{'中序':out.slice()}:{}},active.map(v=>v.id),vars,action,extra);
    }
    function lookup(x,cmd){
      let parent=tree,d=0;
      while(parent.child[d]){
        const u=parent.child[d],right=Number(x>u.x);
        const same=x===u.x;
        show(cmd==='insert'?'repeat':cmd==='erase'?'search':'test',same?`找到键 ${x}。`:`${x} ${right?'>':'<'} ${u.x}，进入${right?'右':'左'}子树。`,[u],{x,u:u.id,'val[u]':u.x},'compare');
        if(same)break;
        if(cmd==='find'&&u.child[right])show('go','沿选定的边继续查找。',[u,u.child[right]],{x,u:u.id},'step',{transfers:[[u.id,u.child[right].id,String(x)]]});
        if(cmd==='insert')show('descend',`递归检查${right?'右':'左'}孩子。`,[u],{x,u:u.id});
        parent=u;d=right;
      }
      return {parent,d,p:parent.child[d]};
    }
    function insert(x){
      const {parent,d,p}=lookup(x,'insert');
      if(p)return null;
      check(count<15,'二叉搜索树最多保留 15 个不同的键。');
      const u=parent.child[d]={id:++tot,x,child:[null,null]};++count;
      show('put',`到达空位置，插入 ${x}。`,[u],{x,u:u.id},'write');return u;
    }
    function inorder(p){
      if(!p)return;
      if(p.child[0])show('visitL',`先访问 ${p.x} 的左子树。`,[p],{u:p.id});
      inorder(p.child[0]);out.push(p.x);
      show('visit',`左子树已处理，输出 ${p.x}。`,[p],{u:p.id},'write');
      if(p.child[1])show('visitR',`接着访问 ${p.x} 的右子树。`,[p],{u:p.id});
      inorder(p.child[1]);
    }
    show('init','从空树开始，按输入顺序插入。每个键只保留一份。');
    array(tokens,0,15).forEach(insert);
    return (cmd,s)=>{
      out.length=0;
      if(cmd==='inorder'){
        inorder(tree.child[0]);const ans=out.join(' ')||'空';
        return show(count?'finish':'empty',`中序遍历结果：${ans}。`,[],{},'end',result(ans));
      }
      const x=integer(s);
      if(cmd==='insert'){
        const u=insert(x);
        return show(u?'insert':'repeat',u?`已插入 ${x}。`:`${x} 已存在，忽略重复插入。`,u?[u]:[],{x},'end',result(u?'已插入':'已存在'));
      }
      const {parent,d,p}=lookup(x,cmd);
      if(cmd==='find')return show('found',p?`树中存在 ${x}。`:`到达空位置，树中没有 ${x}。`,p?[p]:[],{x,u:p?.id||0},'end',result(yes(p)));
      if(!p)return show('absent',`树中没有 ${x}，无需删除。`,[],{x},'end',result('不存在'));
      const [l,r]=p.child;
      show('children',`待删除结点 ${x} 有 ${Number(!!l)+Number(!!r)} 个孩子。`,[p],{x,u:p.id},'compare');
      if(!l||!r){
        const v=parent.child[d]=l||r;
        show('replace',v?`让唯一的孩子 ${v.x} 接替 ${x}。`:`${x} 是叶子，直接删除。`,v?[v]:[],{x},'write');
      }else{
        show('successor',`右子树中最小的键是 ${x} 的中序后继。`,[p,r],{x,u:p.id});
        let a=p,b=1,v=r;
        while(v.child[0]){
          show('left',`沿左边从 ${v.x} 继续到 ${v.child[0].x}。`,[v,v.child[0]],{u:v.id});
          a=v;b=0;v=v.child[0];
        }
        show('min',`找到后继 ${v.x}。它没有左孩子，用它的右孩子接替原位置。`,[v],{v:v.id});
        a.child[b]=v.child[1];v.child=[l,p.child[1]];parent.child[d]=v;
        show('lift',`将后继 ${v.x} 移到 ${x} 的位置，接回左右子树。`,[v],{v:v.id},'write');
      }
      --count;show('erase',`已删除 ${x}，剩余 ${count} 个键。`,[],{x},'end',result('已删除'));
    };
  });
  Object.assign(window.structures ||= {}, {dsu,heap,fenwick,'segment-tree':segment(false),'lazy-tree':segment(true),trie,bst});
})();
