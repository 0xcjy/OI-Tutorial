(() => {
  'use strict';
  const tree = [[1,2,4],[1,3,2],[2,4,3],[2,5,1],[3,6,5],[3,7,2]];
  const base = [[1,2,4],[1,3,2],[3,2,1],[2,4,3],[3,5,6],[2,5,2],[5,4,1],[4,6,4],[5,6,2]];
  const coords = [[64,180],[219,70],[219,290],[421,70],[421,290],[576,180]];
  const treeCoords = [[320,46],[171,171],[469,171],[92,304],[242,304],[398,304],[548,304]];
  const circle = n => Array.from({length:n},(_,i)=>[320+259*Math.sin(2*Math.PI*i/n),180-139*Math.cos(2*Math.PI*i/n)]);
  function preview(id) {
    const isTree=id==='lca', pts=isTree?treeCoords:coords, edges=isTree?tree:base;
    const marked=({bfs:[0,1],dfs:[0,3,7],dijkstra:[1,2,5,8],prim:[1,2,5,6,8],kruskal:[2,6,1],floyd:[0,5],scc:[2,3,6],lca:[2,3], 'bellman-ford':[0,3], 'topological-sort':[1,4,8]})[id];
    return `<svg viewBox="0 0 640 360" style="height:111px" aria-hidden="true">${edges.map(([a,b],i)=>`<path d="M${pts[a-1]} L${pts[b-1]}" stroke="currentColor" stroke-width="${marked.includes(i)?10:5}" opacity="${marked.includes(i)?1:.28}"/>`).join('')}${pts.map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="26" stroke="currentColor" stroke-width="6" fill="${i===0?'currentColor':'var(--bg)'}"/>`).join('')}</svg>`;
  }
  // 图例按算法选取，同一颜色在当前演示内只表达一种状态。
  const guide={
    bfs:['按层扩展','队列中','邻边已扫完','发现边','层号从 0 起。边的权值不参与 BFS。'],
    dfs:['递归探索','调用栈中','已退出','搜索树边','点下方为访问次序。回溯时光点沿原树边返回调用者。'],
    'topological-sort':['消除依赖','零入度队列','已输出','已移除依赖','点下方为剩余入度。队列为空时，未输出的点可能在环上，也可能仅受环阻塞。'],
    scc:['分解强连通分量','分量栈中','已归组','DFS 树边','点下方为 dfn / low。递归返回时结点可能仍在分量栈内，C 表示已弹出的分量编号。'],
    lca:['倍增求祖先','递归栈中','子树已完成','父子边','点下方为深度。虚线连接试跳的两端，实线高亮最终路径。'],
    dijkstra:['确定最短距离','距离暂定','距离已定','前驱边','点下方为暂定距离，堆中划线的记录已经过期。'],
    'bellman-ford':['逐轮松弛','本轮更新','最终可达','前驱边','点下方为距离。每轮按输入顺序处理，后面的边可以立即使用新距离。'],
    floyd:['枚举中转点','本轮中转点','已枚举中转点','最短路径','矩阵的行是起点，列是终点。蓝框为两段距离，橙框为被比较的距离。'],
    kruskal:['按权值选边','不同连通块','生成树完成','已选边','同一编号的点已连通。虚线表示会成环而被跳过的边。'],
    prim:['逐点扩展生成树','可接入','已入树','已选边','点下方为单条接入边的权值。蓝色虚线标记树外各点当前最轻的接入边。']
  };
  function groupStyle(k){return `--gp-hue:${(k*137+34)%360}`;}
  function create({item,root,get,esc,move,pause,settle,load}) {
    const id=item.id, isTree=id==='lca', mst=['prim','kruskal'].includes(id);
    const fixed=isTree||mst||['topological-sort','scc'].includes(id);
    const weighted=mst||['dijkstra','bellman-ford','floyd'].includes(id);
    const source=!['scc','topological-sort','kruskal'].includes(id);
    const target=source && !['prim','dfs'].includes(id);
    const max=id==='floyd'?9:14, minW=id==='dijkstra'?0:-99;
    const initialDir=!mst&&!isTree&&!['bfs','dfs'].includes(id);
    let g,pts,mode='drag',first=0,selected=-1,frame,drag,history=[],dirty=false;
    get('.lab-stage').classList.add('graph-stage');
    const nodes=()=>Array.from({length:g.n},(_,i)=>i+1);
    const format=v=>v===Infinity?'∞':v===-Infinity?'−∞':v==null?'·':esc(v);
    const modes={drag:'移动',node:'加点',edge:'连边',...(weighted?{weight:'改权'}:{}),remove:'删除'};
    const tips={drag:'拖动顶点调整位置，不改变播放步骤。',node:'点画布空白处添加顶点。',edge:'依次点击两个顶点，按点击顺序连边。',weight:'点边或权值，输入新权值后点确认。',remove:'点击顶点或边删除。删除顶点后自动连续编号。'};
    const select=(name,text)=>`<label>${text}<select name="${name}"></select></label>`;
    const graphInput=document.createElement('div');graphInput.id='graph-input';
    graphInput.innerHTML=`<div class="graph-params"><label>类型<select name="dir" ${fixed?'disabled':''}><option value="1">有向图</option><option value="0">无向图</option></select></label>${isTree?select('root','树根'):''}${source?select('s',isTree?'点 u':'起点'):''}${target?select('t',isTree?'点 v':'终点'):''}<button data-g="sample">经典样例</button><button data-g="random">随机图</button><button data-g="layout">重新布局</button><button data-g="undo">撤销</button><button data-g="clear">清空</button></div>
      <details><summary>导入 / 导出边表</summary><div class="graph-data"><textarea aria-label="图数据" rows="6" maxlength="3000" spellcheck="false"></textarea><div>首行 <code>n m${source?' s':''}${target?' t':''}${isTree?' root':''}</code>，起点、终点和根可省略。接下来每行 <code>u v${weighted?' w':''}</code>。点号从 1 开始，最多 ${max} 个点、36 条边${weighted?`，整数权值 ${minW} 至 99`:''}。图的方向由上方选择框决定。<div><button data-g="import" class="primary">导入</button><button data-g="export">复制边表</button><button data-g="save">下载</button></div></div></div></details><div role="alert"></div>`;
    get('#lab-input').replaceWith(graphInput);
    const visual=get('#lab-visual');
    get('.lab-scroll').setAttribute('aria-label','图形编辑器与算法执行状态');
    visual.innerHTML=`<div class="graph-tools">${Object.entries(modes).map(([k,v])=>`<button data-mode="${k}">${v}</button>`).join('')}${weighted?`<label>权值 <input type="number" min="${minW}" max="99" value="1" aria-label="边权"></label><button data-g="apply" hidden>确认</button>`:''}</div><div class="graph-tip" role="status"></div><div class="graph-canvas"><svg viewBox="0 0 640 360" aria-label="点击编辑图，拖动顶点改变布局" role="group"></svg></div><div class="graph-readout"></div>`;
    const embedded=!!root.closest('.ds-editor') || !item.graph;
    const legend=get('.lab-legend'), [phase,seenLabel,doneLabel,edgeLabel,help]=guide[id];
    if(!embedded){
      get('.lab-stage').dataset.graph=id;
      get('.graph-canvas').before(legend);
      legend.insertAdjacentHTML('afterend','<div class="gp-phase"></div>');
      legend.classList.add('gp-legend');
    }else legend.hidden=true;
    get('.lab-help p:last-child').textContent=`${help} 修改图结构或参数会重新开始，拖动顶点保留进度。∞ 表示暂不可达。`;
    get('.lab-player').after(get('.lab-note'));
    const svg=get('.graph-canvas svg'), text=get('.graph-data textarea'), alert=get('#graph-input [role=alert]');
    const pick=name=>get(`#graph-input [name=${name}]`),btn=k=>get(`[data-g=${k}]`);
    const controlNames=['s','t','root'].filter(k=>pick(k));
    const weight=get('.graph-tools input');
    const message=msg=>{get('.graph-tip').textContent=msg;};
    const snapshot=()=>structuredClone({g,pts});
    function remember(value=snapshot()) {history.push(value);if(history.length>60)history.shift();btn('undo').disabled=false;}
    function setMode(k) {
      mode=k;first=0;selected=-1;
      if(weight)btn('apply').hidden=true;
      root.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===k));
      svg.dataset.mode=k;message(tips[k]);
      if(frame)paint(frame);
    }
    function serialize() {
      return [[g.n,g.edges.length,...controlNames.map(k=>g[k])],...g.edges.map(e=>e.slice(0,weighted?3:2))].map(a=>a.join(' ')).join('\n');
    }
    function validate(a) {
      if(!Number.isInteger(a.n)||a.n<1||a.n>max)return `请输入 1 至 ${max} 个顶点。`;
      if(a.edges.length>36)return '最多支持 36 条边。';
      const valid=x=>Number.isInteger(x)&&x>=1&&x<=a.n;
      if(controlNames.some(k=>!valid(a[k])))return '起点、终点或树根超出顶点范围。';
      const seen=new Set();
      for(const [i,[u,v,w]] of a.edges.entries()) {
        if(!valid(u)||!valid(v)||u===v)return `第 ${i+1} 条边的端点无效，暂不支持自环。`;
        if(!Number.isInteger(w)||w<minW||w>99)return `边权必须为 ${minW} 至 99 的整数。`;
        const key=a.directed||u<v?`${u},${v}`:`${v},${u}`;
        if(seen.has(key))return `第 ${i+1} 条边重复，请先删除重复边。`;
        seen.add(key);
      }
      return '';
    }
    function isConnectedTree() {
      const seen=new Set([1]);
      for(const u of seen)for(const [a,b] of g.edges){if(u===a)seen.add(b);if(u===b)seen.add(a);}
      return seen.size===g.n && g.edges.length===g.n-1;
    }
    function refresh() {
      dirty=false;first=0;selected=-1;frame=null;
      if(weight)btn('apply').hidden=true;
      pick('dir').value=+g.directed;
      for(const k of controlNames){pick(k).innerHTML=nodes().map(u=>`<option>${u}</option>`).join('');pick(k).value=g[k];}
      text.value=serialize();btn('undo').disabled=!history.length;
      const valid=g.n>0&&(!isTree||isConnectedTree());
      alert.textContent=valid?'':!g.n?'请用「加点」创建顶点。':'LCA 需要一棵连通且无环的树。请调整连边，使边数为点数减一。';
      message(tips[mode]);load(structuredClone(g),valid);
    }
    function sample(random) {
      if(g)remember();
      const n=random?7:isTree?7:6;
      const directed=random?g.directed:initialDir;
      let edges=structuredClone(isTree?tree:base);
      if(random){
        edges=[];
        for(let v=2;v<=n;v++)edges.push([1+Math.floor(Math.random()*(v-1)),v,1+Math.floor(Math.random()*9)]);
        if(!isTree){
          const extra=[];
          for(let u=1;u<n;u++)for(let v=u+1;v<=n;v++)if(!edges.some(e=>e[0]===u&&e[1]===v))extra.push([u,v,1+Math.floor(Math.random()*9)]);
          for(let k=0;k<4;k++)edges.push(extra.splice(Math.floor(Math.random()*extra.length),1)[0]);
        }
      }
      if(id==='scc')edges.push([2,1,1],[6,5,1]);
      if(id==='bellman-ford'&&!random)edges[5][2]=-2;
      if(!weighted)edges.forEach(e=>e[2]=1);
      g={n,edges,directed,s:isTree?4:1,t:isTree?5:n,root:1};
      pts=random?circle(n):structuredClone(isTree?treeCoords:coords);
      mode='drag';refresh();setMode('drag');
    }
    function commit(a,positions=pts) {
      if(dirty){message('请先导入边表。');pick('dir').value=+g.directed;for(const k of controlNames)pick(k).value=g[k];return false;}
      const error=validate(a);
      if(error){message(error);alert.textContent=error;pick('dir').value=+g.directed;return false;}
      remember();g=a;pts=positions;refresh();return true;
    }
    function importGraph() {
      const lines=text.value.trim().split(/\n+/).map(l=>l.trim().split(/\s+/));
      const header=lines.shift();
      if(header.some(x=>!/^\d+$/.test(x)))return alert.textContent='首行需要非负整数。';
      const [n,m,...params]=header.map(Number);
      if(!Number.isInteger(m)||m!==lines.length||params.length>controlNames.length)return alert.textContent='请核对首行参数和边数 m，之后每行一条边。';
      const edges=[];
      for(const [i,row] of lines.entries()){
        if(row.length!==(weighted?3:2)||row.some(x=>!/^[-+]?\d+$/.test(x)))return alert.textContent=`第 ${i+1} 条边需要 ${weighted?3:2} 个整数。`;
        const [u,v,w=1]=row.map(Number);edges.push([u,v,w]);
      }
      const a={n,edges,directed:g.directed,s:1,t:n,root:1};
      params.forEach((v,i)=>a[controlNames[i]]=v);
      const error=validate(a);if(error)return alert.textContent=error;
      dirty=false;
      if(commit(a,n===g.n?pts:circle(n)))setMode('drag');
    }
    function point(e){const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());return [Math.min(608,Math.max(32,p.x)),Math.min(322,Math.max(38,p.y))];}
    function free([x,y],u=0){return pts.every(([a,b],i)=>i+1===u||Math.hypot(a-x,b-y)>57);}
    function edit(u,e,pos) {
      if(dirty)return message('请先导入文本，或点经典样例重新开始。');
      const a=structuredClone(g);
      if(mode==='node'&&!u){
        if(!free(pos))return message('两个顶点太近，请换个位置。');
        a.n++;if(a.n===1)a.s=a.t=a.root=1;commit(a,[...pts,pos]);
      }else if(mode==='edge'&&u){
        if(!first){first=u;message(`已选 ${u}，请点另一个顶点。再点一次取消。`);paint(frame);return;}
        if(first===u)return setMode('edge');
        a.edges.push([first,u,weighted?weight.valueAsNumber:1]);commit(a);
      }else if(mode==='remove'&&u){
        a.n--;const renumber=v=>v>u?v-1:v;
        a.edges=a.edges.filter(([x,y])=>x!==u&&y!==u).map(([x,y,w])=>[renumber(x),renumber(y),w]);
        for(const k of ['s','t','root'])a[k]=a[k]===u?1:renumber(a[k]);
        if(!a.n){remember();g=a;pts=[];refresh();setMode('node');}else commit(a,pts.filter((_,i)=>i!==u-1));
      }else if(mode==='remove'&&e>=0){a.edges.splice(e,1);commit(a);}
      else if(weighted&&e>=0&&(mode==='weight'||mode==='drag')){
        selected=e;weight.value=g.edges[e][2];btn('apply').hidden=false;message(`修改 ${g.edges[e][0]} 到 ${g.edges[e][1]} 的边权。`);paint(frame);weight.select();
      }
    }
    function pathFor(u,v,bend) {
      const [x,y]=pts[u-1],[a,b]=pts[v-1],len=Math.hypot(a-x,b-y)||1;
      const mid=[(x+a)/2-(b-y)*bend/len,(y+b)/2+(a-x)*bend/len];
      const trim=(x,y,r)=>{const d=Math.hypot(mid[0]-x,mid[1]-y)||1;return [x+r*(mid[0]-x)/d,y+r*(mid[1]-y)/d];};
      const p=trim(x,y,23),q=trim(a,b,g.directed?29:23);
      return {d:`M${p} Q${mid} ${q}`,x:(p[0]+2*mid[0]+q[0])/4,y:(p[1]+2*mid[1]+q[1])/4};
    }
    function badge(f,u) {
      if(!f.rows||embedded)return '';
      const at=k=>f.rows[k]?.[u-1];
      switch(id){
        case 'scc':return at('id')?`C${at('id')}`:at('dfn')?`${at('dfn')} / ${at('low')}`:'';
        case 'bfs':return at('dis')>=0?`第 ${at('dis')} 层`:'';
        case 'dfs':return at('访问次序')?`#${at('访问次序')}`:'';
        case 'topological-sort':return at('输出次序')?`第 ${at('输出次序')} 位`:`入 ${at('deg')}`;
        case 'lca':return at('dep')>=0?`深 ${at('dep')}`:'';
        case 'kruskal':return `组 ${at('代表')}`;
        case 'prim':return u===g.s?'起点':format(at('dis'));
        default:return format(at('dis'));
      }
    }
    function links(path=[]) {
      return path.slice(1).map((v,i)=>g.edges.findIndex(([a,b])=>(a===path[i]&&b===v)||(!g.directed&&a===v&&b===path[i]))).filter(i=>i>=0);
    }
    function branches(f){
      const branch=u=>{
        const path=[u];
        while(u!==f.result&&path.length<=g.n){u=f.rows['1 步祖先'][u-1];path.push(u);}
        return path;
      };
      return [...branch(g.s),...branch(g.t).reverse().slice(1)];
    }
    function paint(f,anim,reverse=false) {
      const chosen=new Set(f.chosen), visited=new Set(f.visited), done=new Set(f.done);
      const topological=id==='topological-sort', final=f.action==='end';
      const group=f.rows?.id||f.rows?.代表||[];
      const via=new Set(links(f.viaPath)), bad=new Set(links(f.cycle));
      const active=new Set([first,f.u,f.v]);
      if(id==='floyd'&&f.vars.k){active.delete(f.vars.k);visited.add(f.vars.k);}
      if(id==='dijkstra'||id==='prim')f.rows?.dis.forEach((d,i)=>{if(Number.isFinite(d))visited.add(i+1);});
      if(topological){f.list?.forEach(u=>visited.add(u));f.rows?.['输出次序'].forEach((rank,i)=>{if(rank)done.add(i+1);});}
      if(!embedded){
        const items=[['active','当前操作'],['seen',seenLabel],['chosen',doneLabel],['line',f.path?.length?'答案路径':edgeLabel]];
        if(id==='scc')items.push(['blocks','访问序 / low 或分量编号']);
        if(id==='kruskal')items[1]=['blocks','组号区分连通块'];
        if(id==='prim')items.push(['dash','候选接入边']);
        if(id==='kruskal')items.push(['removed','跳过成环边']);
        if(id==='lca')items.push(['dash','试跳 / 上移']);
        if(id==='floyd')items.push(['dash','经中转点的路径']);
        if(topological)items[3]=['removed',edgeLabel];
        if(f.cycle)items.push(['warning','负环']);
        if(topological&&final&&!f.result?.length)items.push(['warning','仍被阻塞']);
        legend.innerHTML=items.map(([style,label])=>`<span class="gp-${style}">${label}</span>`).join('');
      }
      const defs=['neutral','chosen','active','candidate','removed','warning'].map(k=>`<marker id="arrow-${k}" markerWidth="10" markerHeight="10" refX="8" refY="5" orient="auto" markerUnits="userSpaceOnUse"><path class="${k}" d="M0 0L10 5 0 10Z"/></marker>`).join('');
      const edges=g.edges.map(([u,v,w],i)=>{
        const both=g.directed&&g.edges.some(([a,b])=>a===v&&b===u);
        const {d,x,y}=pathFor(u,v,both?43:0);
        const k=selected===i?'active':bad.has(i)?'warning':i===f.edge?'active':chosen.has(i)?(topological?'removed':'chosen'):
          f.rejected?.includes(i)?'removed':via.has(i)||f.candidates?.includes(i)?'candidate':'neutral';
        return `<g data-edge="${i}" class="ge ${k}"><path class="edge-line" d="${d}" ${g.directed?`marker-end="url(#arrow-${k})"`:''}/><path d="${d}" stroke="transparent" stroke-width="18" fill="none"/>${weighted?`<rect x="${x-18}" y="${y-13}" width="36" height="26" rx="8"/><text x="${x}" y="${y+6}">${w}</text>`:''}</g>`;
      });
      const vertices=nodes().map(u=>{
        const [x,y]=pts[u-1],groupId=group[u-1];
        const k=f.cycle?.includes(u)||topological&&final&&!done.has(u)?'warning':active.has(u)?'active':done.has(u)?'chosen':visited.has(u)?'seen':'neutral';
        const role=[source&&g.s===u&&(isTree?'u':'起'),target&&g.t===u&&(isTree?'v':'终'),isTree&&g.root===u&&'根',isTree&&f.result===u&&'LCA',id==='floyd'&&f.vars.k===u&&'中转',id==='prim'&&f.vars.i&&f.vars.u===u&&'暂选'].filter(Boolean).join('·');
        const value=badge(f,u);
        const ring=groupId?`<circle class="group-ring" r="27" style="${groupStyle(groupId)}"/>`:'';
        return `<g data-node="${u}" class="gv ${k}" transform="translate(${x} ${y})"><circle r="22"/>${ring}<text y="7">${u}</text>${role?`<text class="node-role" y="-27">${role}</text>`:''}${value?`<text class="gp-value" y="42">${value}</text>`:''}</g>`;
      });
      svg.innerHTML=`<defs>${defs}</defs>${edges.join('')}<g class="trail"></g>${vertices.join('')}`;
      const track=svg.querySelector('.trail');
      const arrow=(path,backwards)=>{
        const len=path.getTotalLength();
        track.insertAdjacentHTML('beforeend',`<path class="trace-edge" d="${path.getAttribute('d')}" pathLength="1"/><circle class="trace-dot" r="7"/>`);
        const dot=track.lastElementChild;
        move(dot.previousElementSibling,[{strokeDashoffset:backwards?-1:1,opacity:1},{strokeDashoffset:0,opacity:.9},{strokeDashoffset:0,opacity:0}],.95);
        move(dot,Array.from({length:25},(_,i)=>{
          const p=path.getPointAtLength(len*(backwards?1-i/24:i/24));
          return {transform:`translate(${p.x}px,${p.y}px)`,opacity:i===24?0:1};
        }),.85);
      };
      const jumps=f.jumps||f.probes||(f.event==='table'?[[f.u,f.v]]:[]);
      for(const [u,v] of jumps)if(u!==v){
        track.insertAdjacentHTML('beforeend',`<path d="${pathFor(u,v,38).d}" class="gp-jump" marker-end="url(#arrow-candidate)"/>`);
        if(anim&&!reverse)arrow(track.lastElementChild,false);
      }
      if(!anim)return;
      if(reverse)for(const [u,v] of anim.jumps||[])if(u!==v){
        track.insertAdjacentHTML('beforeend',`<path d="${pathFor(u,v,38).d}" stroke="none" fill="none"/>`);arrow(track.lastElementChild,true);
      }
      const path=svg.querySelector(`[data-edge="${anim.edge}"] .edge-line`);
      if(path){
        const from=anim.returning?anim.v:anim.u;
        arrow(path,(g.edges[anim.edge][1]===from)!==reverse);
      }else if(anim.viaPath?.length>1){
        // 沿实际路径移动，双向弧也沿图中那一条曲线行进。
        let d='';
        links(anim.viaPath).forEach((e,i)=>{
          const [u,v]=g.edges[e],bend=g.directed&&g.edges.some(([a,b])=>a===v&&b===u)?43:0;
          const [x,y]=pts[u-1],[a,b]=pts[v-1],len=Math.hypot(a-x,b-y)||1;
          const end=pts[anim.viaPath[i+1]-1];
          d+=`${i?'':'M'+pts[anim.viaPath[0]-1]} Q${(x+a)/2-(b-y)*bend/len},${(y+b)/2+(a-x)*bend/len} ${end} `;
        });
        if(d){track.insertAdjacentHTML('beforeend',`<path d="${d}" fill="none"/>`);arrow(track.lastElementChild,reverse);}
      }
      const dest=Boolean(anim.returning)!==reverse?anim.u:anim.v||anim.u;
      const el=svg.querySelector(`[data-node="${dest}"] circle`);
      if(el)move(el,[{transform:'scale(1)'},{transform:'scale(1.18)'},{transform:'scale(1)'}],.45,path?.55:0);
    }
    // 用满足距离等式的边还原一条最短路。标记已访问点，零权环也不会造成回溯循环。
    function shortest(f) {
      const dis=f.matrix?f.matrix[g.s-1]:f.result;
      const parent=new Map([[g.s,null]]);
      for(const u of parent.keys()) {
        g.edges.forEach(([a,b,w],edge)=>{
          const v=a===u?b:!g.directed&&b===u?a:0;
          if(v && !parent.has(v) && dis[u-1]+w===dis[v-1])parent.set(v,{u,edge});
        });
      }
      const path=[], chosen=[];
      if(parent.has(g.t)) {
        let v=g.t;
        while(v!==g.s) {
          path.push(v);
          const step=parent.get(v);
          chosen.push(step.edge);v=step.u;
        }
        path.push(g.s);
      }
      return {chosen,path:path.reverse()};
    }
    function draw(f,prev,reverse) {
      if(isTree&&f.action==='end'&&f.result){const path=branches(f);f={...f,path,chosen:links(path)};}
      if (f.action==='end' && target && !isTree && f.result!=null) f={...f,...shortest(f)};
      else if (f.rows?.fa && ['dijkstra','bellman-ford'].includes(id)) {
        const fa=f.rows.fa;
        f={...f,chosen:g.edges.flatMap(([a,b],i)=>fa[b-1]===a || (!g.directed && fa[a-1]===b)?[i]:[])};
      }
      frame=f;paint(f,prev&&(reverse?prev:f),reverse);
      const panel=get('.graph-readout');
      const rows=f.matrix?Object.fromEntries(f.matrix.map((row,i)=>[i+1,row])):f.rows||{};
      const old=prev?.matrix?Object.fromEntries(prev.matrix.map((row,i)=>[i+1,row])):prev?.rows||{};
      if(embedded){panel.replaceChildren();return;}
      const {i,j,k}=f.vars;
      const lcaRow=isTree&&j!=null?`${1<<j} 步祖先`:'';
      const sources=new Set((f.jumps||f.probes||[]).map(pair=>pair[0]));
      if(!sources.size)sources.add(f.u);
      function cell(key,v,col){
        const changed=old[key]&&old[key][col-1]!==v;
        const pair=f.matrix&&+key===i&&col===j;
        const via=f.matrix&&((+key===i&&col===k)||(+key===k&&col===j));
        const read=via||key===lcaRow&&sources.has(col);
        const focused=!f.matrix&&(col===f.u||col===f.v);
        return `<td data-col="${col}" class="${changed?'updated ':''}${pair?'examined':read?'gp-read':focused?'gp-current':''}">${format(v)}</td>`;
      }
      const table=Object.entries(rows).map(([key,row])=>`<tr><th>${esc(key)}</th>${row.map((v,i)=>cell(key,v,i+1)).join('')}</tr>`).join('');
      const groups=(list,prefix)=>{
        const parts=new Map();
        list.forEach((val,i)=>{if(!val)return;if(!parts.has(val))parts.set(val,[]);parts.get(val).push(i+1);});
        return [...parts].map(([v,points])=>`<span class="gp-group" style="${groupStyle(v)}">${prefix}${v} · ${points.join('、')}</span>`).join('');
      };
      const strip=(name,content,extra='')=>`<div class="graph-list ${extra}"><strong>${esc(name)}</strong>${content||'空'}</div>`;
      const chips=values=>values.map(v=>`<span>${format(v)}</span>`).join('');
      let detail='',result='',stage=phase;
      if(f.action==='end'&&target&&!isTree&&f.result!=null){const d=f.matrix?f.matrix[g.s-1][g.t-1]:f.result[g.t-1];result=`<strong>${f.path.length?f.path.join(' → '):g.s+' → '+g.t}　${d===Infinity||d===-1&&id==='bfs'?'不可达':'最短距离 '+format(d)}</strong>`;}
      if(id==='bfs'){
        const dis=f.rows?.dis||[];
        if(f.u&&dis[f.u-1]>=0)stage=`第 ${dis[f.u-1]} 层 · 从 ${f.u} 扩展`;
        const layers=[...new Set(dis.filter(v=>v>=0))].sort((a,b)=>a-b);
        detail=strip('按层分组',layers.map(d=>`<span>第 ${d} 层 · ${nodes().filter(u=>dis[u-1]===d).join('、')}</span>`).join(''));
      }else if(id==='dfs'){
        stage=`${f.returning?'回溯':'深度优先'} · 当前 ${f.list?.length||0} 层`;
        detail=strip('进入顺序',chips(f.visited||[]));
      }else if(id==='topological-sort'){
        const seq=f.rows?.['输出次序']||[];
        const ordered=nodes().filter(u=>seq[u-1]).sort((a,b)=>seq[a-1]-seq[b-1]);
        stage=['init','count'].includes(f.event)?'统计入度':`已输出 ${ordered.length} / ${g.n} 个点`;
        detail=strip('拓扑序',chips(ordered));
        if(f.event==='cycle')detail+=strip('未输出的点（不一定全在环上）',chips(nodes().filter(u=>!seq[u-1])));
      }else if(id==='scc'){
        stage=`访问序 / low · 已归组 ${f.done?.length||0} 个点`;
        detail=strip('递归栈',chips(f.calls||[]))+strip('按分量编号归组',groups(f.rows?.id||[],'C'));
      }else if(isTree){
        stage=f.vars.x!=null&&f.event!=='init'?`祖先查询${lcaRow?' · '+lcaRow:''}`:'预处理 · 填写倍增表';
        if(f.path)detail=strip(`路径 · LCA = ${f.result}`,chips(f.path));
      }else if(mst){
        stage=`选入 ${f.chosen?.length||0} / ${Math.max(0,g.n-1)} 条边 · 权值和 ${f.vars.ans??0}`;
        if(id==='kruskal')detail=strip('并查集',groups(f.rows?.代表||[],'组'));
        else detail=strip('候选接入边',(f.candidates||[]).map(idx=>{const [a,b,w]=g.edges[idx];return `<span>${a}–${b} (${w})</span>`;}).join(''));
      }else if(id==='floyd'&&k){
        stage=`中转点 ${k} / ${g.n}${j?' · 比较 '+i+' → '+j:''}`;
      }else if(id==='bellman-ford'&&k){
        stage=`第 ${k} / ${g.n} 轮 · ${k===g.n?'检测负环':'尝试松弛'}`;
        if(f.cycle?.length)detail=strip('可达负环',esc(f.cycle.join(' → ')));
      }else if(id==='dijkstra')stage=`距离确定 ${f.done?.length||0} / ${g.n} · 堆中 ${f.list?.length||0} 项`;
      if(f.relax){
        const {old,candidate,left,right}=f.relax;
        const expression=f.matrix?`${format(left)} + (${format(right)}) = `:'';
        detail+=`<div class="gp-formula">${f.matrix?`d[${i}][${j}]`:`dis[${f.v}]`} · 原值 ${format(old)}　候选 ${expression}${format(candidate)}　<b>${candidate<old?'更小':'不更小'}</b></div>`;
      }
      const seq=f.list?strip(f.label||'序列',f.list.map((v,i)=>{
        const index=f.order?.[i];
        const style=f.queue?.[i]?.stale?'stale':index==null?'':index===f.edge?'current':f.rejected?.includes(index)?'stale':f.chosen?.includes(index)?'picked':'waiting';
        return `<span class="${style}">${format(v)}</span>`;
      }).join(''),'gp-seq'):'';
      const prevTop=panel.querySelector('.graph-table')?.scrollTop||0;
      const prevLeft=panel.querySelector('.graph-table')?.scrollLeft||0;
      const step=get('.gp-phase');
      step.textContent=!g.n?'添加顶点以开始演示':f.action==='end'?`完成 · ${stage}`:stage;
      panel.innerHTML=result+seq+detail+(table?`<div class="graph-table"><table><thead><tr><th>${f.matrix?'起 / 终':'点号'}</th>${nodes().map(u=>`<th class="${u===f.u||u===f.v?'gp-current':''}">${u}</th>`).join('')}</tr></thead><tbody>${table}</tbody></table></div>`:'');
      const scroller=panel.querySelector('.graph-table');
      if(scroller){scroller.scrollLeft=prevLeft;scroller.scrollTop=prevTop;}
      const reveal=el=>{
        if(!el)return;
        const box=el.closest('.graph-table,.gp-seq');
        const a=box.getBoundingClientRect(),b=el.getBoundingClientRect();
        if(b.right>a.right||b.left<a.left)box.scrollLeft+=b.left-a.left-(a.width-b.width)/2;
        if(b.bottom>a.bottom||b.top<a.top)box.scrollTop+=b.top-a.top-(a.height-b.height)/2;
      };
      reveal(panel.querySelector('.gp-seq .current'));
      reveal(panel.querySelector('td.examined')||panel.querySelector('td.updated')||panel.querySelector('td.gp-read'));
      panel.querySelectorAll('.updated').forEach(el=>move(el,[{background:'var(--hotbg)',transform:'translateY(-3px)'},{background:'var(--mint)',transform:'none'}]));
      if(prev&&f.list)panel.querySelectorAll('.gp-seq span').forEach((el,i)=>{
        if(prev.list?.[i]!==f.list[i])move(el,[{opacity:.15,transform:'translateX(15px)'},{opacity:1,transform:'none'}]);
      });
    }
    function start() {
      sample(false);
      root.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{pause();setMode(b.dataset.mode);});
      svg.onpointerdown=e=>{
        if(e.button!==0||drag)return;
        const u=Number(e.target.closest('[data-node]')?.dataset.node)||0;
        const edge=Number(e.target.closest('[data-edge]')?.dataset.edge??-1);
        pause();
        if(mode==='drag'&&u){drag={u,id:e.pointerId,old:snapshot()};svg.setPointerCapture(e.pointerId);}
        else edit(u,edge,point(e));
      };
      svg.onpointermove=e=>{if(drag?.id!==e.pointerId)return;const pos=point(e);if(free(pos,drag.u)){pts[drag.u-1]=pos;paint(frame);}};
      svg.onlostpointercapture=svg.onpointercancel=svg.onpointerup=e=>{if(drag?.id===e.pointerId){if(JSON.stringify(pts)!==JSON.stringify(drag.old.pts))remember(drag.old);drag=null;}};
      if(weight){btn('apply').onclick=()=>{if(selected<0)return;const a=structuredClone(g);a.edges[selected][2]=weight.valueAsNumber;commit(a);};weight.onkeydown=e=>{if(e.key==='Enter')btn('apply').click();};}
      btn('undo').onclick=()=>{if(history.length){({g,pts}=history.pop());refresh();}};
      btn('clear').onclick=()=>{remember();g={...g,n:0,edges:[],s:1,t:1,root:1};pts=[];refresh();setMode('node');};
      btn('layout').onclick=()=>{pause();remember();pts=circle(g.n);paint(frame);};
      btn('sample').onclick=()=>sample(false);btn('random').onclick=()=>sample(true);
      for(const k of controlNames)pick(k).onchange=()=>commit({...g,[k]:+pick(k).value});
      pick('dir').onchange=()=>{if(!g.n){g.directed=!!+pick('dir').value;return;}commit({...g,directed:!!+pick('dir').value});};
      text.oninput=()=>{pause();dirty=true;alert.textContent='边表已修改，请点「导入」更新画布。';};
      btn('import').onclick=importGraph;
      btn('export').onclick=async()=>{try{await navigator.clipboard.writeText(text.value);btn('export').textContent='已复制';setTimeout(()=>btn('export').textContent='复制边表',1400);}catch{text.select();document.execCommand('copy');}};
      btn('save').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text.value+'\n'],{type:'text/plain'}));a.download=id+'.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);};
    }
    function restore(d){
      const a=d.g;
      if(!a||typeof a.directed!=='boolean'||(fixed&&a.directed!==initialDir)||!Array.isArray(a.edges)||!a.edges.every(e=>Array.isArray(e)&&e.length===3&&e.every(Number.isInteger)&&(weighted||e[2]===1))||validate(a))return false;
      if(!Array.isArray(d.pts)||d.pts.length!==a.n||!d.pts.every(p=>Array.isArray(p)&&p.length===2&&p.every(x=>Number.isFinite(x)&&x>=0&&x<=640)))return false;
      g=a;pts=d.pts;refresh();return true;
    }
    return {start,draw,snapshot,restore,stats:f=>`${g.n} 点 · ${g.edges.length} 边　比较 ${f.stats.compare} · 写入 ${f.stats.write}`};
  }
  window.graphLab={create,preview};
})();
