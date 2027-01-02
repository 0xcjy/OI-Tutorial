(() => {
  'use strict';
  const check = (ok, msg) => { if (!ok) throw Error(msg); };
  const seq = n => Array.from({length:n}, (_, i) => i);
  const blank = (n,m) => seq(n).map(() => Array(m).fill(null));
  const header = `#include<bits/stdc++.h>
using namespace std;
using ll = long long;
`;
  function program(src) {
    const lines = new Map();
    const code = (header + src).split('\n').map((s,i) => s.replace(/^@(\w+) /, (_,key) => {
      check(!lines.has(key),'代码行标记重复。');
      lines.set(key,i+1);
      return '';
    })).join('\n');
    return {code, line(key){check(lines.has(key),'未找到代码行。');return lines.get(key);}};
  }
  function read(input) {
    check(typeof input==='string' && input.length<=2000,'请输入不超过 2000 个字符的数据。');
    return input.trim().split(/\r?\n/).map(s=>s.trim());
  }
  function number(s,l,r,name) {
    check(/^[+-]?\d+$/.test(s) && +s>=l && +s<=r,`${name}应为 ${l} 到 ${r} 的整数。`);
    return +s;
  }
  function instruction(mode,choices) {check(choices.includes(mode),'请选择支持的演示模式。');}
  const counter='2\n1 1';
  function bag(kind) {
    const full=kind==='full', multi=kind==='multi';
    const modes=multi ? {normal:'枚举数量',binary:'二进制拆分'} : {normal:'二维',rolling:'滚动数组',wrong:full?'错误：倒序枚举':'错误：正序枚举'};
    const p=program(`// W 为容量，w、v、cnt 从 1 开始。num 保存一种最优方案。
int n, W, w[9], v[9], cnt[9], num[9];
struct Item { int id, w, v, lim, copies; };
${multi ? `ll solve(bool binary) {
  vector<Item> a(1);
  for (int i = 1; i <= n; ++i) {
    if (!binary) {
      a.push_back({i, w[i], v[i], cnt[i], 1});
      continue;
    }
    int rem = cnt[i];
    for (int b = 1; rem; b *= 2) {
@split       int t = min(b, rem);
@pack       a.push_back({i, t*w[i], t*v[i], 1, t});
      rem -= t;
    }
  }` : `ll solve2D() {
  vector<Item> a(1);
  for (int i = 1; i <= n; ++i)
    a.push_back({i, w[i], v[i], 1, 1});`}
  int m = (int)a.size() - 1;
@init   ll f[33][21] = {};
  int take[33][21] = {};
@row   for (int i = 1; i <= m; ++i) {
    Item x = a[i];
    for (int j = 0; j <= W; ++j) {
@skip       f[i][j] = f[i-1][j];
${multi ? `      for (int t = 1; t <= x.lim && t*x.w <= j; ++t) {
@try         ll z = f[i-1][j-t*x.w] + 1LL*t*x.v;
@best         if (z > f[i][j]) f[i][j] = z, take[i][j] = t;
      }` : `      if (x.w <= j) {
@try         ll z = f[${full?'i':'i-1'}][j-x.w] + x.v;
@best         if (z > f[i][j]) f[i][j] = z, take[i][j] = 1;
      }`}
    }
  }
  fill(num, num + 9, 0);
  for (int i = m, j = W; i > 0;) {
@back     int t = take[i][j];
    num[a[i].id] += t*a[i].copies;
    j -= t*a[i].w;
    ${full?'if (!t) --i;':'--i;'}
  }
@end   return f[m][W];
}${multi?'':`
// wrong 仅用于演示循环方向写反的后果。
ll solve1D(bool wrong) {
@one   ll f[21] = {};
  // 为还原方案，每个容量保留一份物品数量副本。
  array<int, 9> plan[21] = {};
  bool asc = ${full?'!wrong':'wrong'};
@item   for (int i = 1; i <= n; ++i) {
    int d = asc ? 1 : -1;
    for (int j = asc ? w[i] : W; w[i] <= j && j <= W; j += d) {
@read       ll z = f[j-w[i]] + v[i];
@test       if (z <= f[j]) continue;
@update       f[j] = z;
      plan[j] = plan[j-w[i]];
      ++plan[j][i];
    }
  }
@answer   copy(plan[W].begin(), plan[W].end(), num);
@finish   return f[W];
}`}`);
    return {modes,code:p.code,...(!multi?{counter}:{}),
      sample:multi?'8\n2 3 3\n3 4 2\n4 6 1':'8\n2 3\n3 4\n4 5\n5 8',
      format:`首行容量 0–20，随后 1–8 行，每行体积 价值${multi?' 数量':''}，无需物品数。体积 1–99，价值 −99 至 99${multi?'，数量 0–15':''}。允许留空。`,
      run(input,mode='normal',emit){
        instruction(mode,Object.keys(modes));
        const lines=read(input),W=number(lines.shift(),0,20,'容量');
        check(lines.length>=1&&lines.length<=8,'请输入 1 至 8 行物品。');
        const orig=lines.map((s,i)=>{
          const a=s.split(/\s+/);check(a.length===(multi?3:2),`物品 ${i+1} 需要${multi?'体积、价值和数量':'体积和价值'}。`);
          return {id:i,w:number(a[0],1,99,'体积'),v:number(a[1],-99,99,'价值'),lim:multi?number(a[2],0,15,'数量'):1,copies:1};
        });
        const n=orig.length,binary=mode==='binary',wrong=mode==='wrong',rolling=mode==='rolling'||wrong;
        const items=[];
        for(const x of orig){
          if(!binary){items.push(x);continue;}
          for(let b=1,rem=x.lim;rem;b*=2){
            const copies=Math.min(b,rem);items.push({...x,w:x.w*copies,v:x.v*copies,lim:1,copies,rem:rem-copies,b});rem-=copies;
          }
        }
        const m=items.length,grid=blank(rolling?1:m+1,W+1),rows=rolling?['f']:['0',...items.map(x=>binary?`${x.id+1}×${x.copies}`:String(x.id+1))];
        const strip=orig.map(x=>`${x.w}/${x.v}${multi?'/'+x.lim:''}`),cols=seq(W+1),path=[];
        let phase='初始化',active=[],error='',correct;
        function show(key,text,vars={},action='step',extra={}){
          emit({line:p.line(key),text,vars,action,phase,grid,rows,cols,strip,active,path,...extra});
        }
        grid[0].fill(0);
        const title=multi?'体积 / 价值 / 数量':'体积 / 价值';
        show(rolling?'one':'init',`上方物品按「${title}」列出。还没处理物品时，容量 0 到 ${W} 的最大价值均为 0。`,{W,n},'start');
        const num=Array(n).fill(0);
        const describe=a=>a.map((x,i)=>x?`物品 ${i+1} × ${x}`:'').filter(Boolean).join('，')||'不选任何物品';
        function finish(value,key,cell){
          phase=wrong?'错误写法的输出':'方案还原完成';active=seq(n).filter(i=>num[i]);
          const solution=describe(num),vol=num.reduce((s,c,i)=>s+c*orig[i].w,0);
          const msg=wrong?`错误顺序得到 ${value}，正确答案 ${correct}。${error?'首次偏差：'+error:'本组数据未触发数值差异。'}${!full&&num.some(c=>c>1)?'该方案重复选择了同一件物品。':''}`:`最大价值 ${value}，使用体积 ${vol}/${W}。`;
          show(key,`${msg} ${solution}。`,{W,ans:value},'end',{cell,result:value,solution,...(wrong?{correct}:{})});
        }
        if(rolling){
          const asc=full!==wrong,f=grid[0],plans=cols.map(()=>Array(n).fill(0)),origins=cols.map(()=>0),links=cols.map(()=>null);
          let ref=cols.map(()=>0);
          for(const [idx,x] of orig.entries()){
            const i=idx+1;active=[idx];phase=`第 ${i} 件 · ${asc?'正序':'倒序'}枚举`;
            const before=ref.slice();
            for(let j=x.w;j<=W;++j)ref[j]=Math.max(before[j],(full?ref:before)[j-x.w]+x.v);
            show('item',x.w>W?`物品 ${i} 的体积超过容量，整轮跳过。`:`${wrong?'故意使用错误顺序。':''}${full?'完全背包允许重复选，正确顺序应读取本轮较小容量。':'每件只能选一次，正确顺序应读取上一轮的值。'}本轮从 ${asc?x.w:W} 走到 ${asc?W:x.w}。`,{i,w:x.w,v:x.v},'step',{key:true});
            for(let j=asc?x.w:W;j>=x.w&&j<=W;j+=asc?1:-1){
              const src=j-x.w,keep=f[j],base=f[src],z=base+x.v,take=z>keep;
              const meaning=`处理前 ${i} 件物品，容量不超过 ${j} 的最大价值。`;
              const from=[{at:[0,j],label:`不选，保留 ${keep}`,best:!take},{at:[0,src],label:`选第 ${i} 件，${base} + (${x.v}) = ${z}`,best:take}];
              const cell=[0,j],vars={i,j,'j-w':src,z};
              show('read',`读取 f[${src}] = ${base}（${origins[src]===i?'本轮已更新':'仍是旧值'}），加上 ${x.v} 得 ${z}。`,vars,'compare',{cell,from,meaning});
              if(take){f[j]=z;plans[j]=plans[src].slice();plans[j][idx]++;origins[j]=i;links[j]={i,j,src,prev:links[src]};}
              const first=wrong&&!error&&f[j]!==ref[j];
              if(first)error=`第 ${i} 件、容量 ${j} 得到 ${f[j]}，正确值为 ${ref[j]}。${full?'倒序漏掉本轮可重复选取的物品。':'正序读取了本轮刚写入的值，同一件被重复使用。'}`;
              show(take?'update':'test',first?error:`${take?'选入一件':'保留旧方案'}，f[${j}] = max(${keep}, ${z}) = ${f[j]}。`,vars,take?'write':'compare',{cell,from,meaning,...(first?{error,key:true}:{})});
            }
          }
          correct=ref[W];phase='还原物品数量';path.push([0,W]);
          for(let t=links[W];t;t=t.prev){
            ++num[t.i-1];active=[t.i-1];path.push([0,t.src]);
            show('answer',`沿保存的方案取出物品 ${t.i}，剩余容量从 ${t.j} 变成 ${t.src}。`,{i:t.i,j:t.j},'step',{cell:[0,t.j],solution:describe(num)});
          }
          return finish(f[W],'finish',[0,W]);
        }
        if(binary){
          phase='按 1、2、4… 拆成独立物品组';
          for(const [idx,x] of items.entries()){
            active=[x.id];const i=x.id+1;
            show('split',`物品 ${i} 还剩 ${x.rem+x.copies} 件，本组打包 min(${x.b}, ${x.rem+x.copies}) = ${x.copies} 件。`,{i,b:x.b,t:x.copies},'step',{key:true});
            show('pack',`第 ${idx+1} 组的体积 ${x.w}，价值 ${x.v}，可选 0 或 1 次。剩余 ${x.rem} 件。`,{i,t:x.copies,rem:x.rem},'write');
          }
        }
        const back=blank(m+1,W+1);
        for(let i=1;i<=m;++i){
          const x=items[i-1];active=[x.id];phase=binary?`第 ${i} 组 · 物品 ${x.id+1} × ${x.copies}`:`第 ${i} 件 · ${full?'允许重复选择':multi?'枚举可用数量':'最多选一次'}`;
          show('row',`当前体积 ${x.w}、价值 ${x.v}。${full?'选入后可继续读取本行。':'选入后只能读取上一行。'}`,{i,w:x.w,v:x.v},'step',{key:true});
          for(let j=0;j<=W;++j){
            const cell=[i,j],meaning=`处理前 ${i} ${binary?'组':'种物品'}、容量不超过 ${j} 时的最大价值。`;
            let best=grid[i-1][j],chosen=0;
            const from=[{at:[i-1,j],label:`不选，价值 ${best}`,best:true}];
            grid[i][j]=best;
            const limit=Math.min(x.lim,Math.floor(j/x.w));
            for(let t=1;t<=limit;++t){
              const row=full?i:i-1,col=j-t*x.w,base=grid[row][col],z=base+t*x.v;
              if(z>best){from[chosen].best=false;best=z;chosen=t;}
              from.push({at:[row,col],label:`取 ${t*x.copies} 件，${base} + ${t} × (${x.v}) = ${z}`,best:chosen===t});
              show('try',`从${full?'本行':'上一行'}容量 ${col} 的状态转移，${base} + ${t} × (${x.v}) = ${z}。${z>grid[i][j]?'可以提升当前价值。':'没有严格改善，保留原方案。'}`,{i,j,t,z},'compare',{cell,from,meaning});
              grid[i][j]=best;
            }
            back[i][j]=chosen;
            show(limit?'best':'skip',`${!limit?(j<x.w?'容量不足。':'可用数量为零。'):''}${chosen?`本步选 ${chosen*x.copies} 件物品 ${x.id+1}`:'本步不选'}，f[${i}][${j}] = ${best}。`,{i,j,take:chosen,best},'write',{cell,from,meaning});
          }
        }
        phase='从右下角还原方案';
        let i=m,j=W;path.push([i,j]);
        while(i){
          const x=items[i-1],t=back[i][j],ni=full&&t?i:i-1,nj=j-t*x.w;
          active=[x.id];num[x.id]+=t*x.copies;path.push([ni,nj]);
          show('back',`${t?`取物品 ${x.id+1} 共 ${t*x.copies} 件`:'跳过当前项'}，回到 f[${ni}][${nj}]。`,{i,j,t},'step',{cell:[i,j],solution:describe(num),key:true});
          i=ni;j=nj;
        }
        finish(grid[m][W],'end',[m,W]);
      }
    };
  }
  const lp=program(`// a 从 1 开始。wrong 为真时演示非严格比较。
int a[21], f[21], pre[21];
vector<int> lis(int n, bool wrong) {
@init   int pos = 0;
  for (int i = 1; i <= n; ++i) {
@alone     f[i] = 1; pre[i] = 0;
    for (int j = 1; j < i; ++j) {
@test       bool ok = wrong ? a[j] <= a[i] : a[j] < a[i];
      if (ok && f[j] + 1 > f[i]) {
@extend         f[i] = f[j] + 1; pre[i] = j;
      }
    }
@best     if (f[i] > f[pos]) pos = i;
  }
  vector<int> ids;
@back   for (int i = pos; i; i = pre[i]) ids.push_back(i);
@end   reverse(ids.begin(), ids.end());
  return ids;
}`);
  const lis={code:lp.code,modes:{normal:'严格递增',wrong:'错误：允许相等'},sample:'3 1 5 2 6 4 9',counter:'1 1',format:'一行输入 1–20 个整数，范围 −999 至 999，以空格分隔。',run(input,mode='normal',emit){
    instruction(mode,['normal','wrong']);const lines=read(input);
    check(lines.length===1,'请输入一行整数。');const a=lines[0].split(/\s+/).map(x=>number(x,-999,999,'每一项'));
    const n=a.length;check(n<=20,'最多支持 20 个整数。');
    const wrong=mode==='wrong',grid=blank(2,n),[f,pre]=grid,cols=seq(n).map(i=>i+1),ref=[],path=[],ids=[];
    let pos=0,error='',phase='初始化';
    const show=(key,text,vars,action,extra={})=>emit({line:lp.line(key),text,vars,action,grid,rows:['长度 f','前驱 pre'],cols,strip:a,path,phase,...extra});
    show('init','f[i] 只统计以第 i 项结尾的子序列。前驱为 0 表示没有更早的一项。',{n},'start');
    for(let i=0;i<n;++i){
      const cell=[0,i],meaning=`以第 ${i+1} 项 ${a[i]} 结尾的${wrong?'非递减':'严格递增'}子序列的最大长度。`,from=[];
      phase=`固定末项 a[${i+1}] = ${a[i]}`;f[i]=ref[i]=1;pre[i]=0;
      show('alone',`单独选 ${a[i]} 就有长度 1。`,{i:i+1},'write',{key:true,meaning,cell,active:[i]});
      for(let j=0;j<i;++j){
        const ok=wrong?a[j]<=a[i]:a[j]<a[i],improve=ok&&f[j]+1>f[i],vars={i:i+1,j:j+1,'f[j]':f[j]};
        if(a[j]<a[i])ref[i]=Math.max(ref[i],ref[j]+1);
        from.push({at:[0,j],label:`第 ${j+1} 项 ${a[j]}，${ok?`${f[j]} + 1 = ${f[j]+1}`:'不满足递增条件'}`,best:false});
        show('test',`比较 ${a[j]} 与 ${a[i]}，${ok?`可以接续，长度为 ${f[j]+1}。`:'不能接续。'}`,vars,'compare',{meaning,cell,from,active:[j,i]});
        if(improve){
          f[i]=f[j]+1;pre[i]=j+1;from.forEach((v,k)=>v.best=k===j);
          const first=wrong&&!error&&f[i]!==ref[i];
          if(first)error=`第 ${i+1} 项检查第 ${j+1} 项时首次出错。严格比较只能得到 ${ref[i]}，错误写法得到 ${f[i]}。`;
          show('extend',`记录前驱 ${j+1}，长度更新为 ${f[i]}。`,vars,'write',{meaning,cell,from,active:[j,i],...(first?{error,key:true}:{})});
        }
      }
      if(f[i]>f[pos])pos=i;
      show('best',`第 ${i+1} 项结尾的最长长度是 ${f[i]}。目前全局最优长度为 ${f[pos]}。`,{i:i+1,pos:pos+1},'write',{meaning,cell,from,active:[i]});
    }
    phase='沿前驱还原';
    for(let i=pos;i>=0;i=pre[i]-1){
      path.push([0,i]);ids.unshift(i);
      show('back',`选中下标 ${i+1} 的 ${a[i]}，${pre[i]?'继续追踪下标 '+pre[i]:'已到起点'}。`,{i:i+1},'step',{cell:[0,i],active:ids,solution:ids.map(j=>a[j]).join(' → ')});
    }
    const solution=`下标 ${ids.map(j=>j+1).join('、')}，序列 ${ids.map(j=>a[j]).join(' → ')}`,correct=Math.max(...ref);
    show('end',`${wrong?'非严格写法':'严格递增'}得到长度 ${f[pos]}。${wrong?`正确长度为 ${correct}。${error||'本例没有数值差异。'}`:''}${solution}。`,{len:f[pos]},'end',{cell:[0,pos],active:ids,result:f[pos],solution,...(wrong?{correct}:{})});
  }};
  const cp=program(`// A 和 B 下标从 0 开始，f 的下标表示前缀长度。
string lcs(string A, string B) {
  int n = A.size(), m = B.size();
@init   int f[15][15] = {};
  for (int i = 1; i <= n; ++i) {
    for (int j = 1; j <= m; ++j) {
@test       if (A[i-1] == B[j-1])
@match         f[i][j] = f[i-1][j-1] + 1;
      else
@skip         f[i][j] = max(f[i-1][j], f[i][j-1]);
    }
  }
  string ans;
  int i = n, j = m;
  while (i && j) {
    if (A[i-1] == B[j-1]) {
@take       ans += A[i-1]; --i; --j;
@up     } else if (f[i-1][j] >= f[i][j-1]) --i;
@left     else --j;
  }
@end   reverse(ans.begin(), ans.end());
  return ans;
}`);
  const lcs={code:cp.code,sample:'ABCBDAB\nBDCABA',format:'输入两行字符串，每行 1–14 个英文字母或数字，区分大小写。',run(input,mode='normal',emit){
    instruction(mode,['normal']);const lines=read(input);
    check(lines.length===2&&lines.every(x=>/^[a-zA-Z0-9]{1,14}$/.test(x)),'请输入两行字符串，每行 1–14 个英文字母或数字。');
    const [a,b]=lines.map(x=>[...x]),n=a.length,m=b.length,grid=blank(n+1,m+1),path=[];
    const rows=['∅',...a],cols=['∅',...b],active=[],extraActive=[];let phase='空前缀';
    const show=(key,text,vars,action,extra={})=>emit({line:cp.line(key),text,vars,action,grid,rows,cols,phase,path,strip:a,extraStrip:b,active,extraActive,...extra});
    grid[0].fill(0);grid.forEach(row=>row[0]=0);
    show('init','任一字符串取空前缀，公共子序列只能为空，首行和首列均为 0。',{n,m},'start');
    for(let i=1;i<=n;++i)for(let j=1;j<=m;++j){
      phase=`比较 A 的第 ${i} 项和 B 的第 ${j} 项`;
      const x=a[i-1],y=b[j-1],same=x===y,diag=grid[i-1][j-1],up=grid[i-1][j],left=grid[i][j-1];
      const from=same?[{at:[i-1,j-1],label:`匹配 ${x}，${diag} + 1 = ${diag+1}`,best:true}]:[
        {at:[i-1,j],label:`舍去 A 末尾 ${x}，得到 ${up}`,best:up>=left},
        {at:[i,j-1],label:`舍去 B 末尾 ${y}，得到 ${left}${left===up?'，同分优先向上':''}`,best:left>up}];
      const state={cell:[i,j],from,meaning:`A 的前 ${i} 个字符与 B 的前 ${j} 个字符的最长公共子序列长度。`,active:[i-1],extraActive:[j-1]};
      show('test',`${x} 与 ${y} ${same?'相同，读取左上方。':'不同，比较上方与左方。'}`,{i,j},'compare',{...state,key:j===1});
      grid[i][j]=same?diag+1:Math.max(up,left);
      show(same?'match':'skip',same?`接上 ${x}，长度 ${diag} + 1 = ${diag+1}。`:`max(${up}, ${left}) = ${grid[i][j]}，从${up>=left?'上':'左'}方转移。`,{i,j},'write',state);
    }
    let i=n,j=m,ans='';phase='从右下角回溯';path.push([i,j]);
    while(i&&j){
      const vars={i,j},cell=[i,j];let key,msg;
      if(a[i-1]===b[j-1]){key='take';ans=a[--i]+ans;--j;active.unshift(i);extraActive.unshift(j);msg=`匹配 ${a[i]}，向左上移动，已还原后缀 ${ans}。`;}
      else if(grid[i-1][j]>=grid[i][j-1]){key='up';msg=`舍去 A 末尾的 ${a[--i]}，向上移动。`;}
      else{key='left';msg=`舍去 B 末尾的 ${b[--j]}，向左移动。`;}
      path.push([i,j]);show(key,msg,vars,'step',{cell,key:true,solution:ans||'空串'});
    }
    const solution=ans||'空串';show('end',`最长公共子序列长度为 ${grid[n][m]}，一种方案是 ${solution}。`,{len:ans.length},'end',{cell:[n,m],result:ans.length,solution});
  }};
  Object.assign(window.dpLabs ||= {},{'knapsack-01':bag('01'),'knapsack-full':bag('full'),'knapsack-multi':bag('multi'),lis,lcs});
})();
