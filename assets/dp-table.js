(() => {
  'use strict';
  const ids = n => Array.from({length:n}, (_,i)=>i);
  const table = (n,m) => ids(n).map(()=>Array(m).fill(null));
  const check = (ok,msg) => { if (!ok) throw Error(msg); };
  function lines(input,limit) {
    check(typeof input==='string' && input.length<=3000 && input.trim(),'请输入数据。');
    const a=input.trim().split(/\r?\n/).map(s=>s.trim());
    check(a.length<=limit && a.every(Boolean),`最多 ${limit} 行，行间不能留空行。`);
    return a;
  }
  function numbers(s,lo,hi) {
    const a=s.split(/\s+/);
    check(a.every(x=>/^[-+]?\d+$/.test(x) && +x>=lo && +x<=hi),`请输入 ${lo} 到 ${hi} 之间的整数，用空格分隔。`);
    return a.map(Number);
  }
  const src = (at,label,best=false) => ({at,label,best});
  const header = `#include<bits/stdc++.h>
using namespace std;
using ll = long long;
`;
  // 代码行与动作同源。去掉行首锚点后再交给播放器显示和复制。
  function lesson(meta,cpp,run) {
    const index=new Map();
    const code=(header+cpp).split('\n').map((s,i)=>s.replace(/^@(\w+) /,(_,k)=>{
      check(!index.has(k),'重复代码行标识。');index.set(k,i+1);return '';
    })).join('\n');
    return {...meta,code,run(input,mode,emit){
      const state={vars:{},from:[],path:[],active:[],strip:[]};
      function show(k,phase,action,text,more={}) {
        check(index.has(k),'未找到对应代码行。');
        emit({...state,line:index.get(k),phase,action,text,...more});
      }
      run(input,mode==='wrong',state,show);
    }};
  }

  const triangle = lesson({
    sample:'7\n3 8\n8 1 0\n2 7 4 4\n4 5 2 6 5',
    format:'输入 1–10 行数字，第 i 行有 i 个整数（−99 至 99）。从顶点走到底层，每步选左下或右下，求最大路径和。'
  },`// a 与 f 下标从 0 开始。记录每一步选中的下一列。
int f[10][10], go[10][10];
int solve(int a[][10], int n) {
@base   for (int j = 0; j < n; ++j) f[n-1][j] = a[n-1][j];
@row   for (int i = n-2; i >= 0; --i) {
    for (int j = 0; j <= i; ++j) {
@choose       int k = f[i+1][j] >= f[i+1][j+1] ? j : j+1;
@write       go[i][j] = k; f[i][j] = a[i][j] + f[i+1][k];
    }
  }
  int j = 0;
  for (int i = 0; i < n; ++i) {
@trace     cout << a[i][j] << ' ';
    if (i+1 < n) j = go[i][j];
  }
@end   return f[0][0];
}`, (input,wrong,s,show)=>{
    const a=lines(input,10).map((line,i)=>{
      const v=numbers(line,-99,99);check(v.length===i+1,`第 ${i+1} 行应有 ${i+1} 个数。`);return v;
    });
    const n=a.length,f=table(n,n),go=table(n,n);
    Object.assign(s,{grid:f,rows:ids(n),cols:ids(n),strip:a[n-1],triangle:a});
    const meaning=(i,j)=>`f[${i}][${j}] 从第 ${i+1} 行第 ${j+1} 个数 ${a[i][j]} 出发到底层的最大路径和，含起点。`;
    show('base','确定边界','start','从最后一行向上算。最底层没有下一步，只能取该位置自身的值。',{key:true});
    for(let j=0;j<n;j++){
      f[n-1][j]=a[n-1][j];
      show('base','填写底层','write',`底层第 ${j+1} 个值是 ${f[n-1][j]}。`,{vars:{j},cell:[n-1,j],active:[j],meaning:meaning(n-1,j)});
    }
    for(let i=n-2;i>=0;i--){
      s.strip=a[i];
      show('row','自底向上','step',`第 ${i+2} 行已算完，可以填写第 ${i+1} 行。上方展示这一行的原始数值。`,{key:true,vars:{i}});
      for(let j=0;j<=i;j++){
        const k=f[i+1][j]>=f[i+1][j+1]?j:j+1;
        const from=[j,j+1].map(t=>src([i+1,t],`${t===j?'左下':'右下'}：${a[i][j]} + (${f[i+1][t]}) = ${a[i][j]+f[i+1][t]}`,t===k));
        const frame={cell:[i,j],vars:{i,j,k},meaning:meaning(i,j),from,active:[j]};
        show('choose','比较两个方向','compare',`比较左下 ${f[i+1][j]} 和右下 ${f[i+1][j+1]}，${f[i+1][j]===f[i+1][j+1]?'相等时优先走左下':k===j?'左下更大':'右下更大'}。`,frame);
        go[i][j]=k;f[i][j]=a[i][j]+f[i+1][k];
        show('write','记下最优去向','write',`当前位置加上选中的后缀和，得到 ${a[i][j]} + (${f[i+1][k]}) = ${f[i][j]}。`,frame);
      }
    }
    const values=[];
    for(let i=0,j=0;i<n;i++){
      s.path.push([i,j]);values.push(a[i][j]);s.strip=a[i];
      show('trace','还原路径','step',`第 ${i+1} 行选择 ${a[i][j]}。${i+1<n?`下一步进入第 ${go[i][j]+1} 列。`:'已到达底层。'}`,{cell:[i,j],vars:{i,j},meaning:meaning(i,j),active:[j],key:i===0});
      j=go[i][j];
    }
    show('end','完成','end',`最大路径和为 ${f[0][0]}。`,{cell:[0,0],meaning:meaning(0,0),result:f[0][0],solution:`路径上的值依次为 ${values.join(' → ')}，总和 ${f[0][0]}。`});
  });

  const grid = lesson({
    sample:'.....\n.#...\n...#.\n.....',
    format:'输入 1–10 行等宽网格，每行 1–10 个字符。点号 . 可走，# 是障碍。从左上角只向右或下走到右下角，求路径总数。',
    modes:{normal:'正确处理障碍',wrong:'错误：忽略障碍'},counter:'#'
  },`// wrong 为真时故意跳过障碍检查。
int f[10][10];
int solve(string a[], int n, int m, bool wrong) {
@row   for (int i = 0; i < n; ++i) {
    for (int j = 0; j < m; ++j) {
@block       if (!wrong && a[i][j] == '#') f[i][j] = 0;
@start       else if (i == 0 && j == 0) f[i][j] = 1;
@sum       else f[i][j] = (i ? f[i-1][j] : 0) + (j ? f[i][j-1] : 0);
    }
  }
  // 从终点倒推一条可行路径，优先向上。
  int i = n-1, j = m-1;
@back   if (!wrong && f[i][j]) while (i || j) {
    if (i && f[i-1][j]) --i;
    else --j;
    cout << i << ' ' << j << '\\n';
  }
@end   return f[n-1][m-1];
}`, (input,wrong,s,show)=>{
    const a=lines(input,10),n=a.length,m=a[0].length;
    check(m<=10&&a.every(line=>line.length===m&&/^[.#]+$/.test(line)),'每行应等宽，最多 10 列，只能包含 . 和 #。');
    const f=table(n,m),ref=table(n,m);
    Object.assign(s,{grid:f,rows:ids(n),cols:ids(m),strip:[...a[0]],obstacles:a.map(r=>[...r].map(c=>c==='#'))});
    const meaning=(i,j)=>`f[${i}][${j}] 从左上角到第 ${i+1} 行第 ${j+1} 列的路径数。`;
    show('row','网格边界','start',`${n} 行 ${m} 列。${wrong?'错误模式会把 # 也当作空地。':'先检查障碍，再判断起点。'}上方字符为当前行。`);
    let error='';
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){
      s.strip=[...a[i]];
      const block=a[i][j]==='#',start=i===0&&j===0;
      const up=i?f[i-1][j]:0,left=j?f[i][j-1]:0;
      ref[i][j]=block?0:start?1:(i?ref[i-1][j]:0)+(j?ref[i][j-1]:0);
      const frame={cell:[i,j],vars:{i,j},meaning:meaning(i,j),active:[j],key:j===0};
      if(block&&!wrong){
        f[i][j]=0;show('block','阻断路径','write','这里是障碍，任何路径都不能在此落脚，写入 0。',frame);continue;
      }
      const from=[];
      if(i)from.push(src([i-1,j],`从上方进入，有 ${up} 条。`,up>0));
      if(j)from.push(src([i,j-1],`从左方进入，有 ${left} 条。`,left>0));
      if(!start)show('sum','按最后一步分类','compare',`从上方来 ${up} 条，从左方来 ${left} 条，两类路径互不重复。`,{...frame,from});
      f[i][j]=start?1:up+left;
      if(!error&&f[i][j]!==ref[i][j]){
        error=`首次错误出现在 (${i}, ${j})。这里是障碍，正确值为 0，忽略障碍却得到 ${f[i][j]}。`;frame.error=error;
      }
      show(start?'start':'sum',start?'初始化起点':'累加路径数','write',frame.error||(start?'起点有一种空走法。':`${up} + ${left} = ${f[i][j]}。`),{...frame,from});
    }
    const result=f[n-1][m-1],correct=ref[n-1][m-1];
    let solution='没有可行路径。';
    if(!wrong&&result){
      let i=n-1,j=m-1;const steps=[];s.path.push([i,j]);
      while(i||j){
        if(i&&f[i-1][j]){--i;steps.unshift('↓');}else{--j;steps.unshift('→');}
        s.path.unshift([i,j]);s.strip=[...a[i]];
        show('back','倒推一条路径','step',`回到 (${i}, ${j})，这里有 ${f[i][j]} 条路径可达。`,{cell:[i,j],active:[j],meaning:meaning(i,j),vars:{i,j},key:steps.length===1});
      }
      solution=steps.length?`一种走法：${steps.join(' ')}`:'起点就是终点，无需移动。';
    }
    s.strip=[...a[n-1]];
    show('end','完成','end',wrong?`忽略障碍得到 ${result}，正确值为 ${correct}。`:`到终点共有 ${result} 条路径。`,{result,correct,solution:wrong?error||'本例未导致状态值出错，可改用反例。':solution,cell:[n-1,m-1],meaning:meaning(n-1,m-1)});
  });

  const interval=lesson({
    sample:'4 5 9 4',format:'一行输入 1–10 堆石子的重量（1 至 99）。每次只能合并相邻两堆，代价为重量之和，求合为一堆的最小总代价。',
    modes:{normal:'按区间长度递增',wrong:'错误：先枚举左端点'},counter:'1 1 1'
  },`int f[10][10], cut[10][10], s[11];
void mergePlan(int l, int r) {
  if (l == r) return;
  int k = cut[l][r];
  mergePlan(l, k); mergePlan(k+1, r);
@merge   cout << l << ' ' << k << ' ' << r << '\\n';
}
int solve(int a[], int n, bool wrong) {
@init   for (int i = 0; i < n; ++i) s[i+1] = s[i] + a[i];
  memset(f, 0, sizeof f);
  auto calc = [&](int l, int r) {
@begin     f[l][r] = INT_MAX;
    for (int k = l; k < r; ++k) {
@try       int v = f[l][k] + f[k+1][r] + s[r+1] - s[l];
@best       if (v < f[l][r]) f[l][r] = v, cut[l][r] = k;
    }
  };
  if (wrong) {  // 错误顺序会读到未算出的右子区间
@wrong     for (int l = 0; l < n; ++l)
      for (int r = l+1; r < n; ++r) calc(l, r);
  } else {
@len     for (int len = 2; len <= n; ++len)
      for (int l = 0; l+len <= n; ++l) calc(l, l+len-1);
    mergePlan(0, n-1);
  }
@end   return f[0][n-1];
}`, (input,wrong,s,show)=>{
    const a=numbers(lines(input,1)[0],1,99),n=a.length;
    check(n<=10,'最多输入 10 堆石子。');
    const f=table(n,n),cut=table(n,n),pre=[0],ref=table(n,n);
    a.forEach((v,i)=>{pre.push(pre[i]+v);f[i][i]=ref[i][i]=0;});
    const weight=(l,r)=>pre[r+1]-pre[l];
    const meaning=(l,r)=>`f[${l}][${r}] 将下标 ${l} 到 ${r} 的石子合成一堆所需的最小代价。`;
    Object.assign(s,{grid:f,rows:ids(n),cols:ids(n),strip:a,merges:[]});
    show('init','初始化对角线','start','一堆无需合并，主对角线均为 0。前缀和用于计算最后一次合并的重量。');
    for(let len=2;len<=n;len++)for(let l=0;l+len<=n;l++){
      const r=l+len-1;
      ref[l][r]=Math.min(...ids(len-1).map(d=>ref[l][l+d]+ref[l+d+1][r]))+weight(l,r);
    }
    let error='';
    function calc(l,r){
      let best=Infinity;
      const common={cell:[l,r],meaning:meaning(l,r),active:ids(r-l+1).map(i=>l+i),candidates:[]};
      show('begin','确定区间','step',`处理 [${l}, ${r}]。无论最后在哪里分开，两堆合并都要花 ${weight(l,r)}。`,{...common,vars:{l,r}});
      for(let k=l;k<r;k++){
        const x=f[l][k]??0,y=f[k+1][r]??0,v=x+y+weight(l,r),better=v<best;
        const frame={...common,split:[l,k,r],vars:{l,r,k,v}};
        const from=[src([l,k],`左段 [${l}, ${k}] 的代价 ${x}`,better),src([k+1,r],`右段 [${k+1}, ${r}] ${f[k+1][r]===null?'尚未计算，误读为 0':'的代价 '+y}`,better)];
        if(!error&&f[k+1][r]===null){
          error=`首次错误：计算 [${l}, ${r}] 时，[${k+1}, ${r}] 尚未计算。数组中的 0 被当成最优代价，正确值是 ${ref[k+1][r]}。`;frame.error=error;
        }
        common.candidates.push({k,value:v,label:`k=${k}：${x} + ${y} + ${weight(l,r)} = ${v}`});
        show('try','枚举最后的分割点','compare',frame.error||`分割点 ${k} 的代价为 ${x} + ${y} + ${weight(l,r)} = ${v}。${better?'更新最小值。':'保留之前的最小值。'}`,{...frame,from});
        if(better){best=f[l][r]=v;cut[l][r]=k;}
        const t=cut[l][r];
        show('best','保留最优分割','write',`当前最小代价为 ${best}，分割点为 ${t}。`,{...frame,error:undefined,split:[l,t,r],from:[src([l,t],`最优左段代价 ${f[l][t]}`,true),src([t+1,r],`最优右段代价 ${f[t+1][r]??'未算，误用 0'}`,true)]});
      }
    }
    if(wrong){
      for(let l=0;l<n-1;l++){
        show('wrong','错误顺序','step',`固定左端点 ${l}，右端点依次增加。注意下一行的非单点区间尚未计算。`,{vars:{l},key:true});
        for(let r=l+1;r<n;r++)calc(l,r);
      }
    }else{
      for(let len=2;len<=n;len++){
        show('len','沿对角线填表','step',`枚举长度 ${len}，每个分割点两侧都比它短，所需状态已经算好。`,{vars:{len},key:true});
        for(let l=0;l+len<=n;l++)calc(l,l+len-1);
      }
    }
    let paid=0;const plan=[];
    function back(l,r){
      s.path.push([l,r]);if(l===r)return;
      const k=cut[l][r];back(l,k);back(k+1,r);
      const w=weight(l,r);paid+=w;plan.push(`${weight(l,k)}+${weight(k+1,r)}=${w}`);s.merges.push([l,k,r]);
      show('merge','按顺序合并','step',`将 [${l}, ${k}] 与 [${k+1}, ${r}] 合并，花费 ${w}，累计 ${paid}。`,{cell:[l,r],meaning:meaning(l,r),split:[l,k,r],vars:{l,k,r,paid},key:true,active:ids(r-l+1).map(i=>l+i)});
    }
    if(!wrong)back(0,n-1);
    const result=f[0][n-1];
    show('end','完成','end',wrong?`错误顺序得到 ${result}，正确代价为 ${ref[0][n-1]}。`:`最小合并代价为 ${result}。`,{result,correct:ref[0][n-1],cell:[0,n-1],meaning:meaning(0,n-1),solution:wrong?error||'少于 3 堆时不会读到未计算的区间。':plan.join('，')||'只有一堆，无需合并。'});
  });
  const digit=lesson({
    sample:'123',format:'输入一个十进制整数 N（0–999999）。统计 1 到 N 中相邻数位均不同的正整数个数。前导零不算数位。'
  },`// p 是前一位；10 表示尚未出现有效数字。t 为 1 表示前缀贴着上界。
string a;
int f[7][2][11];
int dfs(int i, int p, int t) {
@base   if (i == (int)a.size()) return p != 10;
@memo   if (f[i][t][p] != -1) return f[i][t][p];
@limit   int hi = t ? a[i] - '0' : 9, ans = 0;
  for (int d = 0; d <= hi; ++d) {
@skip     if (d == p) continue;
@lead     int q = p == 10 && d == 0 ? 10 : d;
@dfs     ans += dfs(i+1, q, t && d == hi);
  }
@save   return f[i][t][p] = ans;
}
int solve(int n) {
  a = to_string(n);
@init   memset(f, -1, sizeof f);
@end   return dfs(0, 10, 1);
}`, (input,wrong,s,show)=>{
    const raw=lines(input,1)[0];
    check(/^\d{1,6}$/.test(raw),'请输入 0 到 999999 的整数（最多 6 位）。');
    const a=String(+raw).split('').map(Number),n=a.length,f=table(2*n+1,11);
    const rows=ids(2*n).map(i=>`第 ${1+(i>>1)} 位·${i%2?'受限':'自由'}`);
    rows.push('终止');
    f[2*n]=ids(11).map(p=>+(p!==10));
    Object.assign(s,{grid:f,rows,cols:[...ids(10),'前导'],strip:a});
    const place=(i,p,t)=>[i===n?2*n:2*i+t,p];
    show('init','定义状态','start','从最高位开始。行表示待填位置与上界限制，列是上一有效数位。前导列表示还没有有效数字；末行列出递归边界。');
    function dfs(i,p,t){
      const cell=place(i,p,t),[r]=cell,hi=t?a[i]:9;
      const meaning=i===n?'数位已填完。出现过有效数字才算一个正整数。':`从第 ${i+1} 位继续填，${t?'此前的前缀等于上界':'前缀已经小于上界'}，${p===10?'还没有有效数字':'上一位是 '+p}，求合法后缀数。`;
      const base={cell,meaning,active:i<n?[i]:[],vars:{i,p,t}};
      if(i===n){
        show('base','递归边界','step',p===10?'所有位都是前导零，排除数字 0。':'填完合法正整数，贡献 1。',base);return f[r][p];
      }
      if(f[r][p]!==null){
        show('memo','复用记忆化结果','step',`同一位置、前一位和上界限制已算过，直接返回 ${f[r][p]}。`,base);return f[r][p];
      }
      const sources=[];let ans=0;
      show('limit','确定枚举上界','step',t?`前缀与上界相同，本位只能填 0 到 ${hi}。`:'前缀已小于上界，本位允许 0 到 9。',{...base,key:true,vars:{i,p,t,hi}});
      for(let d=0;d<=hi;d++){
        if(d===p){show('skip','跳过相邻重复','compare',`数字 ${d} 和上一位相同，不进入该分支。`,{...base,vars:{i,p,t,d,ans}});continue;}
        const q=p===10&&d===0?10:d,nt=+(t&&d===hi);
        show('lead','选择下一位','step',`填 ${d}，${q===10?'仍是前导零，不记录为上一位':`下一层记录前一位 ${q}`}。${nt?'保持上界限制。':'后续数位可以自由选择。'}`,{...base,vars:{i,p,t,d,q,ans}});
        const count=dfs(i+1,q,nt);
        sources.push(src(place(i+1,q,nt),`填 ${d}：贡献 ${count}。`,count>0));
        show('dfs','累加后缀数','step',`第 ${i+1} 位填 ${d}，已有 ${ans} 种，再加 ${count} 种，得到 ${ans+count} 种。`,{...base,from:sources.slice(-1),vars:{i,p,t,d,ans:ans+count}});ans+=count;
      }
      f[r][p]=ans;
      show('save','记住状态','write',`所有可选数字对应不相交的方案，合计 ${ans} 种。`,{...base,vars:{i,p,t,ans},from:sources});return ans;
    }
    const result=dfs(0,10,1);
    show('end','完成','end',`1 到 ${+raw} 中共有 ${result} 个相邻数位不同的正整数。`,{result,cell:[1,10],meaning:'最高位开始，无有效前缀且受上界限制。',solution:'前导零不参与相邻比较；所有位都为零时不计入答案。'});
  });

  const queue=lesson({
    sample:'3\n2 -4 3 -2 5 -6 -1 2',format:'首行最大步长 k，第二行 n 个分数（1 ≤ k ≤ n ≤ 16，分数 −99 至 99）。从 0 跳到 n，每次前进 1 到 k 格，求落点分数之和的最大值。'
  },`// a[1..n] 是各位置得分，起点 0 不计分。
int f[17], pre[17];
int solve(int a[], int n, int k) {
@init   deque<int> q{0}; f[0] = 0;
@loop   for (int i = 1; i <= n; ++i) {
@expire     while (q.front() < i-k) q.pop_front();
@take     pre[i] = q.front();
@write     f[i] = f[pre[i]] + a[i];
@prune     while (!q.empty() && f[q.back()] <= f[i]) q.pop_back();
@push     q.push_back(i);
  }
  vector<int> path;
@back   for (int i = n; i; i = pre[i]) path.push_back(i);
  reverse(path.begin(), path.end());
@end   return f[n];
}`, (input,wrong,s,show)=>{
    const raw=lines(input,2);check(raw.length===2,'首行仅输入最大步长，第二行输入所有分数。');
    const a=[0,...numbers(raw[1],-99,99)],n=a.length-1;
    check(n<=16,'最多输入 16 个分数。');const limits=numbers(raw[0],1,n);
    check(limits.length===1,'首行只需一个最大步长 k。');const k=limits[0];
    const f=Array(n+1).fill(null),pre=Array(n+1).fill(null),q=[0];f[0]=0;
    const meaning=i=>`f[${i}] 是从 0 跳到 ${i} 时能取得的最大落点分数之和。`;
    Object.assign(s,{grid:[f,pre],rows:['最大和 f','前驱 pre'],cols:ids(n+1),strip:a,extraStrip:q});
    show('init','初始化队列','start','从位置 0 出发，得分为 0。队列只存下标，队首的状态值最大。',{cell:[0,0],meaning:meaning(0),vars:{n,k},active:[0]});
    for(let i=1;i<=n;i++){
      const l=Math.max(0,i-k),cell=[0,i],base={cell,meaning:meaning(i),active:[i]};
      show('loop','移动窗口','step',`落在 ${i}，合法前驱下标为 [${l}, ${i-1}]。`,{...base,key:true,vars:{i,k,l},active:ids(i-l).map(j=>j+l)});
      while(q[0]<l){const x=q.shift();show('expire','移除过期下标','step',`${x} 小于窗口左端 ${l}，以后也不可能再用，移出队首。`,{...base,active:[x],vars:{i,k,x}});}
      const j=pre[i]=q[0];
      const from=ids(i-l).map(t=>{const x=l+t;return src([0,x],`从 ${x} 跳来：${f[x]} + (${a[i]}) = ${f[x]+a[i]}${q.includes(x)?'':'（此前已淘汰）'}`,x===j);});
      show('take','取队首','compare',`候选值从队首到队尾严格递减。队首 ${j} 对应最大值 ${f[j]}，记下前驱。`,{...base,cell:[1,i],meaning:`pre[${i}] 记录最优跳法的上一个位置。`,from:[from[j-l]],extraActive:[0],vars:{i,j}});
      f[i]=f[j]+a[i];
      show('write','写入最大和','write',`f[${i}] = ${f[j]} + (${a[i]}) = ${f[i]}。其他候选仅供对照，实际只读取队首。`,{...base,from,extraActive:[0],vars:{i,j,'f[i]':f[i]}});
      while(q.length&&f[q.at(-1)]<=f[i]){
        const x=q.pop();show('prune','淘汰队尾','step',`${x} 得分 ${f[x]} 不高于 ${i} 的 ${f[i]}，且更早过期，可以删除。`,{...base,active:[x,i],vars:{i,x}});
      }
      q.push(i);show('push','加入新候选','step',`下标 ${i} 进入队尾，准备处理下一位置。`,{...base,extraActive:[q.length-1],vars:{i}});
    }
    for(let i=n;i>0;i=pre[i]){
      s.path.unshift([0,i]);show('back','还原跳跃路径','step',`已知终点 ${i}，回到它的前驱 ${pre[i]}。`,{cell:[1,i],meaning:`最优方案从 ${pre[i]} 跳到 ${i}。`,active:[pre[i],i],vars:{i},key:i===n});
    }
    s.path.unshift([0,0]);const path=s.path.map(p=>p[1]);
    show('end','完成','end',`跳到位置 ${n} 的最大得分为 ${f[n]}。`,{result:f[n],cell:[0,n],meaning:meaning(n),active:path,solution:`跳跃路径：${path.join(' → ')}。`});
  });
  Object.assign(window.dpLabs ||= {},{'triangle-dp':triangle,'grid-dp':grid,'interval-dp':interval,'digit-dp':digit,'queue-dp':queue});
})();
