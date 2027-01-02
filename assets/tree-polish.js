(() => {
  'use strict';
  const phases = {
    init:'初始化', root:'定位根结点', up:'向上查找', compress:'压缩路径', same:'检查所属集合', order:'比较集合大小', join:'连接两棵树', grow:'更新集合大小', query:'查询', size:'读取集合大小', ret:'返回结果',
    put:'写入', rise:'交换并上浮', pushed:'完成上浮', top:'查看堆顶', save:'保存堆顶', replace:'接替原位置', choose:'选出较大的孩子', down:'检查下沉条件', sink:'交换并下沉', pop:'弹出',
    add:'修改区间', added:'修改完成', zero:'开始求前缀和', take:'累加一个区间', left:'向左跳跃', sum:'区间查询',
    pull:'合并子区间', build:'递归建树', leaf:'写入叶子', pushL:'向左下传', pushR:'向右下传', clear:'清除父标记', hit:'返回命中值', set:'单点赋值', apply:'整段更新', changed:'修改完成',
    new:'创建结点', step:'沿字符边前进', go:'查找下一条边', missing:'匹配停止', count:'更新计数', absent:'未找到', dec:'减少整词计数', rootDec:'更新根计数', sub:'减少前缀计数', prune:'剪去空分支', erase:'完成删除',
    repeat:'检查重复键', search:'沿树查找', test:'比较键值', descend:'进入子树', visitL:'进入左子树', visit:'访问当前结点', visitR:'进入右子树', finish:'中序遍历结束', empty:'空树', insert:'插入结束', found:'查找结束', children:'检查孩子个数', successor:'寻找后继', min:'找到后继', lift:'后继接替原位',
    drop:'删除结点', max:'寻找左树最大值', attach:'接回子树', split:'按键分裂', cut:'断开待拆子树', merge:'按优先级合并', kth:'按秩选择', bound:'更新边界候选', rank:'累计排名', answer:'返回结果',
    sort:'关键点排序', lca:'补入相邻点的 LCA', unique:'排序去重', edge:'压缩原树路径', push:'祖先入栈', end:'构造完成',
    heavy:'选择重儿子', dfn:'重链优先编号', jump:'比较链顶深度', piece:'拆出链段', last:'处理同链区间'
  };
  const chainColors=['#12876b','#8354c0','#2571bd','#bc6323','#b14473','#58823a'];
  const between=(i,l,r)=>i>=l&&i<=r;
  const NS='http://www.w3.org/2000/svg';
  // DOM 节点与帧按相同顺序写入。所有关联使用内部 id，允许键或权值重复。
  function sceneView(root,scene) {
    const nodes=new Map(),edges=new Map(),parent=new Map(),labels=new Map();
    const els=root.querySelectorAll('.ds-node'), links=root.querySelectorAll('.ds-edge');
    scene.nodes.forEach(({id,label},i)=>{nodes.set(id,els[i]);labels.set(id,label);});
    scene.edges.forEach(([a,b],i)=>{edges.set(b,links[i]);parent.set(b,a);});
    function path(child,ancestor){
      const p=[child];
      while(parent.has(child)&&child!==ancestor&&p.length<=nodes.size){child=parent.get(child);p.push(child);}
      return p.reverse();
    }
    function mark(id,style){nodes.get(id)?.classList.add('tp-'+style);}
    function edge(id,style){edges.get(id)?.classList.add('tp-'+style);}
    function stripe(id,color){nodes.get(id)?.style.setProperty('--chain',color);}
    return {root,scene,nodes,edges,parent,labels,path,mark,edge,stripe};
  }
  function drawArrow(view,a,b,move,kind='curve') {
    const src=view.nodes.get(a),dst=view.nodes.get(b);
    if(!src||!dst||src===dst)return;
    const point=el=>el.transform.baseVal.getItem(0).matrix;
    const {e:x,f:y}=point(src),{e:u,f:v}=point(dst);
    const dx=u-x,dy=v-y,len=Math.hypot(dx,dy)||1;
    const gap=Math.min(34,len*.32), bend=kind==='curve'?Math.min(42,len*.35):0;
    const mx=(x+u)/2-dy*bend/len,my=(y+v)/2+dx*bend/len;
    function trim(x,y){const k=gap/(Math.hypot(mx-x,my-y)||1);return [x+(mx-x)*k,y+(my-y)*k];}
    const [ex,ey]=trim(u,v),angle=Math.atan2(ey-my,ex-mx);
    const line=document.createElementNS(NS,'path');line.classList.add('tp-arrow');
    line.setAttribute('d',`M${trim(x,y)} Q${mx} ${my} ${ex} ${ey} M${ex-9*Math.cos(angle-.52)} ${ey-9*Math.sin(angle-.52)} L${ex} ${ey} L${ex-9*Math.cos(angle+.52)} ${ey-9*Math.sin(angle+.52)}`);
    line.setAttribute('pathLength','1');src.parentNode.append(line);
    move(line,[{strokeDashoffset:1},{strokeDashoffset:0}],.82);
  }
  function coverage(view,range){
    if(!range)return;
    const [l,r]=range;
    for(const n of view.scene.nodes){
      const match=/^\[(\d+),(\d+)\]$/.exec(n.label);
      if(!match)continue;
      const a=+match[1],b=+match[2];
      const type=l<=a&&b<=r?'full':a>r||b<l?'out':'part';
      view.mark(n.id,type);
      if(n.tag && n.tag!=='tag=0')view.mark(n.id,'tag');
      if(type==='full' && !view.parent.has(n.id))view.mark(n.id,'cap');
      if(type==='full' && view.parent.has(n.id)&&!view.nodes.get(view.parent.get(n.id))?.classList.contains('tp-full'))view.mark(n.id,'cap');
    }
  }
  function indexed(panel,caption,entries,hover){
    const strip=document.createElement('div');strip.className='tp-strip';
    const title=document.createElement('b');title.textContent=caption;strip.append(title);
    entries.forEach(({text,tone,index,color},i)=>{
      const cell=document.createElement('span');cell.className='tp-cell '+(tone?'tp-'+tone:'');
      if(color)cell.style.setProperty('--chain',color);
      if(index!==null){const small=document.createElement('small');small.textContent=index??i+1;cell.append(small);}
      cell.append(document.createTextNode(text));
      hover?.(cell,i);strip.append(cell);
    });
    panel.append(strip);
  }
  function linkHover(el,on,off){
    el.addEventListener('mouseenter',on);el.addEventListener('mouseleave',off);
    el.addEventListener('focus',on);el.addEventListener('blur',off);
  }
  function virtual(c){
    const {f,view:v,second:w,panel,move,reverse,prev}=c;
    const keys=new Set(f.keys),supp=new Set(f.rows['候选']);
    for(const tree of [v,w])for(const id of tree.nodes.keys()){
      if(keys.has(id))tree.mark(id,'key');
      else if(supp.has(id))tree.mark(id,'lca');
      else if(keys.size)tree.mark(id,'muted');
    }
    if(f.phase==='pop')c.phase='弹出已离开的子树';
    if(f.phase==='sort'&&!f.op)c.phase='原树 DFS 序';
    c.legend=[['key','关键点 ★'],['lca','补入的 LCA'],['link','已压缩路径'],['hot','正在处理']];
    if(f.phase==='lca'){
      const [a,b,p]=f.active;
      for(const u of [a,b])v.path(u,p).slice(1).forEach(id=>v.edge(id,'hot'));
      v.mark(p,'focus');
    }
    const summary=document.createElement('div');summary.className='tp-paths';panel.append(summary);
    const detail=document.createElement('div');detail.className='tp-route';panel.append(detail);
    const restore=()=>{
      for(const tree of [v,w])tree.root.querySelectorAll('.tp-map').forEach(el=>el.classList.remove('tp-map'));
      detail.textContent=defaultHint;
    };
    const edges=f.second.edges, latest=edges.at(-1);
    const defaultHint=latest?`原路径 ${v.path(latest[1],latest[0]).join(' → ')}　长度 ${latest[2]}`:'连出虚边后，可点选边查看原树中的对应路径。';
    detail.textContent=defaultHint;
    edges.forEach(([p,u,len],i)=>{
      const route=v.path(u,p),fresh=f.phase==='edge'&&i===edges.length-1;
      for(const child of route.slice(1))v.edge(child,fresh?'hot':'link');
      w.edge(u,fresh?'hot':'link');
      const btn=document.createElement('button');btn.type='button';btn.textContent=`${p} → ${u} · ${len}`;
      btn.title=`查看路径 ${route.join(' → ')}`;summary.append(btn);
      const show=()=>{
        restore();
        route.forEach(id=>v.mark(id,'map'));route.slice(1).forEach(id=>v.edge(id,'map'));
        w.mark(p,'map');w.mark(u,'map');w.edge(u,'map');detail.textContent=`原路径 ${route.join(' → ')}　长度 ${len}`;
      };
      linkHover(btn,show,restore);btn.onclick=show;
      const edge=w.edges.get(u);
      if(edge){
        const path=edge.querySelector('path');
        const hit=path.cloneNode(false);hit.classList.add('tp-hit');edge.append(hit);
        linkHover(edge,show,restore);edge.onclick=show;
        if(fresh&&prev){
          for(const [j,id] of route.slice(1).entries()){
            const el=v.edges.get(id)?.querySelector('path');
            if(el)move(el,[{opacity:.08},{opacity:1}],.55/len,.55*j/len);
          }
          path.setAttribute('pathLength',1);move(path,[{strokeDasharray:'1',strokeDashoffset:reverse?0:1},{strokeDasharray:'1',strokeDashoffset:reverse?1:0}],.42,.55);
        }
      }
    });
  }
  function hld(c){
    const {f,view:v,second:w,panel}=c,order=f.rows.DFS序,values=f.rows.点权;
    const color=u=>chainColors[(f.chain[u-1]||0)%chainColors.length];
    c.legend=[['link','同色粗边为重链'],['out','虚线为轻边'],['hot','当前访问'],['full','整段覆盖'],['part','部分覆盖']];
    if(f.phase==='sub')c.phase='映射子树';
    if(f.phase==='push')c.phase='下传区间增量';
    if(f.phase==='visit')c.phase='检查区间覆盖';
    if(f.action==='end')c.phase='汇总点权';
    for(const [a,b,label,chain] of f.edges){
      if(chain||label==='重'){
        v.edge(b,'heavy');v.edges.get(b)?.style.setProperty('--chain',color(a));
      }else if(f.chain[b-1])v.edge(b,'light');
    }
    for(const n of f.nodes){
      const id=n.id;
      if(f.chain[id-1]){v.stripe(id,color(id));v.mark(id,'chain');}
      if(f.chain[id-1]===id)v.mark(id,'head');
    }
    const range=f.pieceRange;
    if(range){coverage(w,range);c.phase+=` · DFS [${range}]`;}
    const inRange=i=>range&&between(i+1,...range);
    const entries=order.map((u,i)=>({text:u==='·'?'·':`${u} / ${values[i]}`,tone:f.active.includes(u)?'hot':inRange(i)?'full':'',color:u==='·'?'transparent':color(u)}));
    indexed(panel,'DFS 序 · 点 / 权',entries,(el,i)=>{
      const u=order[i];if(u==='·')return;
      const leaf=f.second.nodes.find(n=>n.label===`[${i+1},${i+1}]`);
      if(!leaf)return;
      const elements=[el,v.nodes.get(u),w.nodes.get(leaf.id)];
      if(!elements.every(Boolean))return;
      const toggle=on=>elements.forEach(x=>x.classList.toggle('tp-map',on));
      el.tabIndex=0;el.title=`点 ${u} · DFS 序 ${i+1} · 链顶 ${f.chain[u-1]} · 点权 ${values[i]}`;
      for(const x of elements)linkHover(x,()=>toggle(true),()=>toggle(false));
      if(f.active.includes(u))w.mark(leaf.id,'focus');
      if(inRange(i))v.mark(u,'covered');
    });
    for(const [a,b] of f.edges)if(f.active.includes(a)&&f.active.includes(b)&&range)v.edge(b,'hot');
    for(const id of f.second.active)w.mark(id,'focus');
    v.root.parentElement.querySelector('.ds-rows')?.classList.add('tp-duplicate');
  }
  function segment(c){
    const {f,view:v,panel,move,item}=c,op=f.operation, lazy=item.id==='lazy-tree';
    c.legend=[['full','完整覆盖'],['part','部分覆盖'],['out','区间外'],['hot','当前结点']];
    if(lazy)c.legend.push(['tag','非零标记']);
    if(op){
      coverage(v,[op.L,op.R]);
      const mode=op.cmd==='sum'?'求和':op.cmd==='add'?`每项 ${op.x>=0?'+':''}${op.x}`:`赋值 ${op.x}`;
      c.phase=`${mode} [${op.L},${op.R}] · ${c.phase}`;
    }
    for(const id of f.active)v.mark(id,'focus');
    const {l,r}=f.vars;
    indexed(panel,'逻辑值',f.rows.逻辑值.map((value,i)=>({text:value,tone:op&&between(i+1,op.L,op.R)?'full':op?'out':''})),(el,i)=>{
      if(between(i+1,l,r)&&f.action!=='end')el.classList.add('tp-under');
      const leaf=f.nodes.find(n=>n.label===`[${i+1},${i+1}]`);
      if(leaf)linkHover(el,()=>v.mark(leaf.id,'map'),()=>v.nodes.get(leaf.id).classList.remove('tp-map'));
    });
    v.root.parentElement.querySelector('.ds-rows')?.classList.add('tp-duplicate');
    if(!op&&f.phase==='pull')c.phase='建树 · 合并子区间';
    if((f.phase==='pushL'||f.phase==='pushR')&&f.transfers){
      const [from,to,amount]=f.transfers[0];v.edge(to,'hot');
      c.note=`${v.labels.get(from)} → ${v.labels.get(to)}　Δsum = ${f.vars.len} × (${amount}) = ${f.vars.len*f.vars.x}`;
      const line=v.edges.get(to)?.querySelector('path');
      if(line)move(line,[{strokeWidth:2},{strokeWidth:6},{strokeWidth:3}]);
    }
  }
  function ordered(c){
    const {f,view:v,move,item,panel}=c,rot=f.rotation;
    const isSplay=item.id==='splay';
    c.legend=[['hot','当前访问'],['full','上升结点'],['part','下沉结点'],['lca','移交子树']];
    if(!isSplay)c.legend.push(['tag','优先级越小越靠上']);
    if(rot){
      const {up,down,branch,above,target,left,msg}=rot,after=f.phase==='rotate';
      const key=u=>v.labels.get(u);
      c.phase=`${left?'↶ 左旋':'↷ 右旋'} · ${after?'旋转后':msg}`;
      v.mark(up,'full');v.mark(down,'part');v.mark(branch,'lca');v.mark(above,'head');
      v.edge(after?down:up,'hot');if(branch)v.edge(branch,'lca');
      const report=isSplay?[`目标 ${key(target)}`]:[];
      report.push(`${key(up)} ↑`,`${key(down)} ↓`);
      if(branch)report.push(`子树 ${key(branch)} → ${key(down)} 的${left?'右':'左'}侧`);
      c.note=report.join('　');
      if(!after)drawArrow(v,up,down,move);
      if(isSplay&&target!==up)v.mark(target,'focus');
    } else if(!isSplay){
      if(f.phase==='split')c.phase=f.action==='end'?'分裂完成':`以 ${f.vars.x} 为界分裂`;
      if(f.phase==='merge')c.phase=f.action==='end'?'合并完成':'合并 · 比较根优先级';
      if(f.phase==='join')c.phase='接回同侧子树';
      if(f.phase==='down')c.phase='让待删除结点下沉';
      for(const n of f.nodes)if(!v.parent.has(n.id))v.mark(n.id,'head');
    }
    const sorted=f.nodes.slice().sort((a,b)=>Number(a.label)-Number(b.label));
    if(sorted.length)indexed(panel,'中序 · 键值',sorted.map(n=>({text:n.label,index:null,tone:rot&&rot.up===n.id?'full':rot&&rot.down===n.id?'part':f.active.includes(n.id)?'hot':''})),(el,i)=>{
      const n=sorted[i];el.title=`${n.label} · ${n.sub}${n.tag?' · '+n.tag:''}`;
      linkHover(el,()=>v.mark(n.id,'map'),()=>v.nodes.get(n.id).classList.remove('tp-map'));
    });
  }
  function common(c){
    const {item,view:v,f,panel,move}=c, [a,b]=f.active;
    if(item.id==='dsu'){
      c.legend=[['full','集合代表'],['link','查找路径'],['hot','正在访问'],['part','新父指针']];
      const roots=f.nodes.filter(n=>!v.parent.has(n.id));
      for(const n of roots)v.mark(n.id,'full');
      c.note=`${roots.length} 个集合 · 代表元 ${roots.map(n=>n.id).join('、')}`;
      if(a){for(const x of v.path(a).slice(1))v.edge(x,'link');v.mark(a,'focus');}
      if(f.phase==='compress'||f.phase==='up'){
        if(b)v.mark(b,'focus');
        if(f.phase==='compress')v.edge(a,'part');
        drawArrow(v,a,b,move);
      }
      if(f.phase==='join')v.edge(b,'part');
    }else if(item.id==='heap'){
      c.legend=[['full','堆顶'],['hot','比较位置'],['link','调整方向']];
      const ids=f.nodes.map(n=>n.id);v.mark(ids[0],'full');
      c.phase=({up:'检查父结点',pop:'弹出堆顶',put:'插入堆尾',replace:'末项补到根'})[f.phase]||c.phase;
      const cells=v.root.parentElement.querySelectorAll('.ds-rows span');
      for(const [i,n] of f.nodes.entries()){
        const cell=cells[i];if(!cell)continue;
        cell.title=`堆下标 ${i+1}`;cell.classList.toggle('tp-hot',f.active.includes(n.id));
        linkHover(cell,()=>v.mark(n.id,'map'),()=>v.nodes.get(n.id).classList.remove('tp-map'));
      }
      if(b&&f.phase!=='choose'){
        v.edge(v.parent.get(a)===b?a:b,'link');
        if(f.action==='swap')drawArrow(v,a,b,move);
      }
      if(ids.length)c.note=`堆顶 ${f.nodes[0].label}　堆大小 ${ids.length}`;
    }else if(item.id==='fenwick'){
      c.legend=[['full','当前覆盖区间'],['hot','当前下标'],['link','lowbit 跳跃']];
      const {i}=f.vars;
      if(i>0){
        const low=i&-i;
        c.note=`lowbit(${i}) = ${low}　t[${i}] 覆盖 [${i-low+1},${i}]`;
        v.mark(i,'focus');
        if(b){v.mark(b,'full');if(v.parent.get(a)===b)v.edge(a,'link');else drawArrow(v,a,b,move);}
        const rows=v.root.parentElement.querySelectorAll('.ds-rows>div');
        rows[0]?.querySelectorAll('span').forEach((el,k)=>el.classList.toggle('tp-full',between(k+1,i-low+1,i)));
        rows[1]?.querySelectorAll('span')[i-1]?.classList.add('tp-hot');
      }
      if(f.phase==='up')c.phase='加上 lowbit';
      if(f.phase==='left')c.phase='减去 lowbit';
    }else if(item.id==='trie'){
      c.legend=[['full','完整单词'],['link','已匹配前缀'],['hot','当前字符']];
      const end=b??a;
      for(const n of f.nodes)if(n.tag!=='fin=0')v.mark(n.id,'full');
      if(end){
        for(const x of v.path(end).slice(1))v.edge(x,'link');
        v.mark(end,'focus');
        const n=f.nodes.find(n=>n.id===end);
        c.note=`${n.label==='根'?'空前缀':n.label}　${n.sub}（经过）　${n.tag}（整词）`;
      }
      c.phase=({put:'记录完整单词',root:'从根插入',count:'读取次数',hit:'匹配到词尾'})[f.phase]||c.phase;
    }else if(item.id==='bst'){
      c.legend=[['link','搜索路径'],['hot','当前键'],['full','已输出'],['lca','后继']];
      if(a)for(const x of v.path(a).slice(1))v.edge(x,'link');
      if(f.rows.中序)for(const n of f.nodes)if(f.rows.中序.includes(Number(n.label)))v.mark(n.id,'full');
      if(['left','successor','min','lift'].includes(f.phase))v.mark(b??a,'lca');
      if(f.phase==='left')c.phase='沿左边找后继';
      if(f.phase==='put')c.phase='插入新键';
      if(a)c.note=`${v.path(a).map(x=>v.labels.get(x)).join(' → ')}${b?' → '+v.labels.get(b):''}`;
    }
  }
  window.treePolish=({item,box,f,prev,esc,move,reverse})=>{
    if(!box||!f||item.id==='persistent-segment')return;
    const roots=box.querySelectorAll(':scope > .ds-scene');
    if(!roots.length)return;
    const panel=document.createElement('div');panel.className='tp-panel';
    const c={item,box,f,prev,move,reverse,panel,view:sceneView(roots[0],f),second:f.second&&roots[1]?sceneView(roots[1],f.second):null,
      phase:phases[f.phase]||({compare:'比较',write:'更新',swap:'交换',end:'完成'})[f.action]||'推演',legend:[]};
    if(item.id==='virtual-tree'&&c.second)virtual(c);
    else if(item.id==='hld'&&c.second)hld(c);
    else if(['lazy-tree','segment-tree'].includes(item.id))segment(c);
    else if(['treap','splay'].includes(item.id))ordered(c);
    else common(c);
    const caption=document.createElement('div');caption.className='tp-caption';
    caption.innerHTML=`<strong>${f.op?'操作 '+f.op:'初始化'} · ${esc(c.phase)}</strong>${c.note?`<span>${esc(c.note)}</span>`:''}`;
    panel.prepend(caption);
    box.querySelector(':scope > .tp-panel')?.remove();
    box.append(panel);box.classList.add('tp-view');
    const legend=box.closest('.lab-stage')?.querySelector('.lab-legend');
    if(legend){legend.classList.add('tp-legend');legend.innerHTML=c.legend.map(([k,t])=>`<span class="tp-${k}">${esc(t)}</span>`).join('');}
  };
})();
