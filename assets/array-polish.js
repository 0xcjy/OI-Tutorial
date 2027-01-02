(() => {
  'use strict';
  // 每个分区都以数组下标为坐标。交换时只有柱子和数字移动，区间和下标不动。
  const legends = {
    'bubble-sort': {scan:'待排序', hot:'相邻比较', violet:'本轮最大值', green:'已归位'},
    'selection-sort': {scan:'待排序', hot:'扫描位置', violet:'暂时最小', green:'已归位'},
    'insertion-sort': {green:'已排序部分', violet:'插入元素', hot:'比较或右移', muted:'尚未处理'},
    'quick-sort': {cyan:'小于基准', blue:'不小于基准', violet:'基准', hot:'扫描位置', green:'已归位', muted:'未检查或区间外'},
    'merge-sort': {cyan:'左段', violet:'右段', hot:'当前读取', green:'合并完成', muted:'区间外'},
    'heap-sort': {blue:'堆区间', violet:'当前子树根', hot:'检查或交换', green:'已出堆'},
    'binary-search': {scan:'查找区间', hot:'中点', violet:'候选位置', muted:'已排除', green:'最终答案'},
    'two-pointers': {cyan:'左指针', violet:'右指针', scan:'待搜索', muted:'已排除', green:'找到数对'},
    'prefix-sum': {muted:'未参与', cyan:'已累加', hot:'当前加数', violet:'减去的前缀', green:'查询区间'},
    'monotone-stack': {blue:'尚未扫描', violet:'栈中等待', hot:'当前扫描', green:'已确定答案'}
  };
  const interval = (l,r) => l<=r ? `[${l}, ${r}]` : '空区间';
  const rel = (a,b) => a===b?'=':a<b?'<':'>';
  const num = v => v < 0 ? `(${v})` : String(v);
  const tone = (el,key) => { if(el) el.dataset.apTone=key; };
  function arrayPolish({item,box,f,prev,esc,move,reverse}) {
    const id=item.id;
    if(!Object.hasOwn(legends,id)||!box||!f.a?.length)return;
    const stage=box.closest('.lab-stage'),bars=box.querySelector('#lab-bars');
    if(!stage||!bars)return;
    const a=f.a,n=a.length, v=f.vars, {l,r,i,j,p,x,mid,ans}=v;
    const start=f.action==='start',end=f.action==='end',swap=f.action==='swap';
    const cols=bars.querySelectorAll('.lab-col'),col=k=>cols[f.ids?.[k]??k];
    const cells=box.querySelectorAll('.aux span');
    const fixed=new Set(f.done),active=f.active;
    const parts=Array(n).fill('scan');
    const paint=(lo,hi,key)=>parts.fill(key,Math.max(0,lo),Math.min(n,hi+1));
    const mark=(k,key)=>{if(Number.isInteger(k)&&k>=0&&k<n)parts[k]=key;};
    const children=bars.querySelectorAll(':scope > small');
    const indexOf=k=>(k+.5)*100/n;
    let phase='',summary='',boundary,guide,link;
    if(stage.dataset.arrayLab!==id){
      stage.dataset.arrayLab=id;
      stage.querySelector('.lab-legend').innerHTML=Object.entries(legends[id]).map(([color,label])=>`<span data-ap-tone="${color}">${label}</span>`).join('');
      const heading=document.createElement('div');heading.className='ap-phase';
      stage.querySelector('.lab-scroll').before(heading);
    }
    function compare(k,t){return `${a[k]} ${rel(a[k],a[t])} ${a[t]}`;}
    switch(id){
      case 'bubble-sort': {
        const finished=fixed.size,edge=n-finished;
        phase=start?'从左向右冒泡':end?'排序完成':`第 ${n-r} 轮 · ${f.line===10?'检查有序后缀':swap?'交换相邻项':'向右扫描'}`;
        summary=finished?`已归位 ${finished} 项`:`待排 ${interval(0,n-1)}`;
        if(Number.isInteger(i)){
          mark(i,'hot');mark(i+1,'hot');
          const peak=a[i]>a[i+1]?i:i+1;
          mark(peak,'violet');
          summary=`${compare(i,i+1)}　最大值 ${a[peak]} → 位置 ${r}`;
          link={from:i,to:i+1,color:'hot'};
        }
        if(f.line===10&&v.ok)summary='本轮无交换，整段有序';
        paint(edge,n-1,'green');boundary=edge;
        break;
      }
      case 'selection-sort': {
        phase=start?'从未排序区间选最小值':end?'排序完成':`第 ${i+1} 轮 · ${f.line===7?'最小值归位':'寻找最小值'}`;
        summary=`有序前缀 ${fixed.size} 项`;
        if(p!==undefined&&f.line!==7){
          mark(j,'hot');mark(p,'violet');
          summary=`候选 a[${p}] = ${a[p]}　放到位置 ${i}`;
          if(j!==undefined&&p!==j)link={from:p,to:j,color:'violet'};
          guide={value:a[p],color:'violet'};
        }
        paint(0,fixed.size-1,'green');boundary=fixed.size;
        break;
      }
      case 'insertion-sort': {
        const placed=end||start||(f.line===4&&f.action==='step');
        const right=end?n-1:start?0:i;
        const at=swap?j-1:j;
        phase=start?'建立有序前缀':end?'排序完成':`第 ${i} 轮 · ${placed?'插入完成':swap?'向左移动':'寻找插入位置'}`;
        paint(0,right,'green');paint(right+1,n-1,'muted');boundary=right+1;
        summary=`有序前缀 ${interval(0,right)}`;
        if(!placed){
          for(const k of active)mark(k,'hot');
          paint(at+1,right,'hot');mark(at,'violet');
          summary=`插入 ${a[at]}　已左移 ${i-at} 格`;
          if(at<i)link={from:i,to:at,color:'violet'};
        }
        break;
      }
      case 'quick-sort': {
        const pivot=f.line>=10?p:r;
        phase=start?'以区间末项为基准':end?'排序完成':`第 ${f.depth} 层 · ${f.line===2?'单点归位':f.line>=11?'递归分段':f.line===10?'基准归位':'按基准划分'}`;
        summary=end?`已归位 ${n} 项`:`当前 ${interval(l,r)}`;
        if(!end)paint(0,n-1,'muted');
        if(p!==undefined){
          // 交换帧的 p 还未自增，交换后的值已经进入左段。
          const split=swap&&f.line===6?p+1:p;
          paint(l,split-1,'cyan');
          if(f.line>=10)paint(p+1,r,'blue');
          else if(j!==undefined){
            paint(split,f.line===5?j-1:j,'blue');
            if(f.line===5)mark(j,'hot');
          }
          mark(pivot,'violet');guide={value:x,color:'violet'};boundary=split;
          summary=`${interval(l,r)}　基准 ${x}　左段 ${split-l} 项`;
        }
        for(const k of fixed)if(k!==pivot||end)mark(k,'green');
        break;
      }
      case 'merge-sort': {
        phase=start?'对半拆分':end?'排序完成':`第 ${f.depth} 层 · ${f.line===13?'整段写回':f.line>=6?'合并两个有序段':f.line===2?'单点有序':'分解区间'}`;
        summary=end?`已归并 ${n} 项`:`当前 ${interval(l,r)}`;
        paint(0,n-1,'muted');
        if(start||end||l===r||f.line===13)paint(l??0,r??n-1,end||!start?'green':'scan');
        else{
          paint(l,mid,'cyan');paint(mid+1,r,'violet');boundary=mid+1;
          summary=`左 ${interval(l,mid)}　右 ${interval(mid+1,r)}`;
          if(i!==undefined){
            for(const k of active)mark(k,'hot');
            // 与稳定归并相同，值相等时优先取左段。标出辅助数组每一项的来源。
            let left=l,right=mid+1;
            for(let k=l;k<v.k;k++){
              const useLeft=right>r||(left<=mid&&a[left]<=a[right]);
              const source=useLeft?left++:right++;
              tone(cells[k],useLeft?'cyan':'violet');
              cells[k].title=`来自 a[${source}]`;
            }
            summary+=`　已写 ${v.k-l}/${r-l+1}`;
            if(v.k<=r)cells[v.k].classList.add('ap-next');
          }
        }
        break;
      }
      case 'heap-sort': {
        const m=n-fixed.size,root=v.u??(f.line===11?i:0);
        phase=start?'数组映射为完全二叉树':end?'排序完成':f.line===12||f.line===13?'将堆顶移到堆尾':fixed.size?'缩小堆后下沉':'自底向上建堆';
        summary=`堆区间 ${m} 项　有序后缀 ${fixed.size} 项`;
        if(v.u!==undefined&&v.v!==undefined)summary=f.line===5?`比较孩子 ${v.v} 和 ${v.v+1}　堆大小 ${m}`:`父 ${root}　孩子 ${v.v}　堆大小 ${m}`;
        paint(0,m-1,'blue');paint(m,n-1,'green');boundary=m;
        for(const k of active)if(k<m)mark(k,'hot');
        if(!start&&!end&&root<m)mark(root,'violet');
        box.querySelectorAll('.heap-node').forEach((el,k)=>{
          tone(el,parts[k]);
          const label=document.createElementNS('http://www.w3.org/2000/svg','text');
          label.textContent=k;label.setAttribute('class','ap-heap-id');label.setAttribute('x','17');label.setAttribute('y','-14');el.parentElement.append(label);
        });
        box.querySelectorAll('#lab-tree svg > path').forEach((el,k)=>{
          if(!start&&k+1<m&&(k>>1)===root){
            el.setAttribute('stroke','var(--hot)');el.setAttribute('stroke-width','2.6');
            if(prev){el.setAttribute('pathLength','1');el.setAttribute('stroke-dasharray','1');move(el,[{strokeDashoffset:reverse?-1:1},{strokeDashoffset:0}],.82);}
          }
        });
        break;
      }
      case 'binary-search': {
        phase=start?'定位首个不小于目标的值':end?'查找结束':f.line===10?'保留候选':f.line===11||f.line===13?'缩小区间':'检查中点';
        summary=`目标 ${x}　${interval(l,r)}　${ans<n?`候选 ${ans}`:'暂无候选'}`;
        paint(0,n-1,'muted');if(!end)paint(l,r,'scan');mark(mid,'hot');mark(ans,end?'green':'violet');
        if(end)summary=ans<n?`a[${ans}] = ${a[ans]} ≥ ${x}`:`无匹配，返回 n = ${n}`;
        guide={value:x,color:'violet'};
        break;
      }
      case 'two-pointers': {
        phase=start?'从两端向内查找':end?'查找结束':f.line===10?'左端右移':f.line===12?'右端左移':'比较两端和';
        paint(0,n-1,'muted');
        summary=`目标 ${x}　两端重合`;
        if(l<r){
          paint(l,r,'scan');mark(l,end?'green':'cyan');mark(r,end?'green':'violet');
          summary=v.sum===undefined?`目标 ${x}　${interval(l,r)}`:`${a[l]} + ${num(a[r])} = ${v.sum}　${v.sum===x?'命中目标':`${rel(v.sum,x)} ${x}`}`;
          link={from:l,to:r,color:end?'green':'violet',both:true};
        }
        break;
      }
      case 'prefix-sum': {
        const query=f.line>=11;
        phase=start?'建立空前缀':query?'相减得到区间和':'逐项累加';
        summary=start?`查询 ${interval(l,r)}　s[0] = 0`:'';
        paint(0,n-1,'muted');
        if(query){
          paint(0,l-1,'violet');paint(l,r,'green');boundary=l;
          tone(cells[l],'violet');tone(cells[r+1],'green');
          summary=`s[${r+1}] − s[${l}] = ${f.aux[r+1]} − ${num(f.aux[l])} = ${ans}`;
        }else if(i!==undefined){
          paint(0,i-1,'cyan');mark(i,'hot');tone(cells[i],'cyan');tone(cells[i+1],'hot');
          summary=`s[${i+1}] = ${f.aux[i]} + ${num(a[i])} = ${f.aux[i+1]??'？'}`;
        }else tone(cells[0],'cyan');
        break;
      }
      case 'monotone-stack': {
        const top=f.stack.at(-1),waiting=f.stack.length;
        phase=start?'从左向右扫描':end?'扫描完成':({9:'读取栈顶',10:'填写答案',11:'弹出栈顶',13:'新下标入栈'})[f.line]||'检查单调性';
        summary=end?`${waiting} 项右侧没有更大值`:waiting?`栈顶 a[${top}] = ${a[top]}　栈长 ${waiting}`:'空栈';
        paint(0,n-1,'blue');for(const k of f.stack)mark(k,'violet');
        for(const cell of cells)tone(cell,'muted');
        for(const k of fixed){mark(k,'green');tone(cells[k],'green');}
        if(!end){mark(i,'hot');const source=j??v.top;if(source!==undefined&&source<i)link={from:source,to:i,color:f.line===10?'green':'violet'};}
        box.querySelectorAll('.stack span:not(.stack-out)').forEach((el,k)=>{
          el.dataset.value=`值 ${a[f.stack[k]]}`;
          el.title=`下标 ${f.stack[k]}，值 ${a[f.stack[k]]}`;
        });
        break;
      }
    }
    const heading=stage.querySelector('.ap-phase');
    heading.innerHTML=`<b>${esc(phase)}</b><span>${esc(summary)}</span>`;
    // 保持所有位置标记位于 bars 内，避免改变播放器计算出的飞行起点与终点。
    const old=bars.querySelector('.ap-guides');
    const guides=document.createElement('div');guides.className='ap-guides';guides.setAttribute('aria-hidden','true');
    function place(el,l,w){el.style.left=l+'%';if(w!==undefined)el.style.width=w+'%';}
    function overlay(name,left,width,key){
      const el=document.createElement('i');el.className=name;place(el,left,width);tone(el,key);guides.append(el);
      const past=prev&&old?.querySelector('.'+name);
      if(past)move(el,[{left:past.style.left,width:past.style.width||'auto'},{left:el.style.left,width:el.style.width||'auto'}],.78);
      return el;
    }
    for(let k=0;k<n;k++){
      tone(col(k),parts[k]);tone(children[k],parts[k]);
      if(prev&&children[k].dataset.apOld!==parts[k])move(children[k],[{opacity:.42},{opacity:1}],.7);
      children[k].dataset.apOld=parts[k];
    }
    if(boundary>0&&boundary<n)overlay('ap-boundary',100*boundary/n,undefined,'green');
    if(guide){
      const max=Math.max(0,...a),min=Math.min(0,...a);
      const y=39+(max-guide.value)*126/(max-min||1);
      const line=overlay('ap-level',0,100,guide.color);
      line.style.top=`${Math.max(4,Math.min(192,y))}px`;
      const former=old?.querySelector('.ap-level');
      if(prev&&former)move(line,[{top:former.style.top},{top:line.style.top}],.75);
    }
    if(link){
      const start=indexOf(Math.min(link.from,link.to)),length=100*Math.abs(link.to-link.from)/n;
      const line=overlay('ap-link',start,length,link.color);
      line.classList.toggle('back',link.from>link.to);line.classList.toggle('pair',!!link.both);
      if(prev)move(line,[{transform:'scaleX(.3)',opacity:.25},{transform:'scaleX(1)',opacity:1}],.66);
    }
    if(old)old.replaceWith(guides);else bars.prepend(guides);
  }
  window.arrayPolish=arrayPolish;
})();
