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
    get('.lab-legend').innerHTML='<span>当前访问</span><span>已处理 / 选中</span><span>待访问</span>';
    get('.lab-help p:last-child').textContent='编辑顶点、边或参数后从头演示。只移动顶点会保留进度。橙色光点沿本步检查的边前进，蓝色虚线表示当前算法中的跳转。表格中的 ∞ 表示暂不可达。';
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
    function paint(f,anim,reverse=false) {
      const chosen=new Set(f.chosen), visited=new Set(f.visited), done=new Set(f.done);
      const defs=['neutral','chosen','active'].map(k=>`<marker id="arrow-${k}" markerWidth="10" markerHeight="10" refX="8" refY="5" orient="auto" markerUnits="userSpaceOnUse"><path class="${k}" d="M0 0L10 5 0 10Z"/></marker>`).join('');
      const edges=g.edges.map(([u,v,w],i)=>{
        const both=g.directed&&g.edges.some(([a,b])=>a===v&&b===u);
        const {d,x,y}=pathFor(u,v,both?43:0);
        const k=i===f.edge||selected===i?'active':chosen.has(i)?'chosen':'neutral';
        return `<g data-edge="${i}" class="ge ${k}"><path class="edge-line" d="${d}" ${g.directed?`marker-end="url(#arrow-${k})"`:''}/><path d="${d}" stroke="transparent" stroke-width="18" fill="none"/>${weighted?`<rect x="${x-18}" y="${y-13}" width="36" height="26" rx="8"/><text x="${x}" y="${y+6}">${w}</text>`:''}</g>`;
      });
      const vertices=nodes().map(u=>{
        const [x,y]=pts[u-1];
        const k=first===u||u===f.u||u===f.v?'active':done.has(u)?'chosen':visited.has(u)?'seen':'neutral';
        const label=[source&&g.s===u&&(isTree?'u':'起'),target&&g.t===u&&(isTree?'v':'终'),isTree&&g.root===u&&'根'].filter(Boolean).join('·');
        return `<g data-node="${u}" class="gv ${k}" transform="translate(${x} ${y})"><circle r="22"/><text y="7">${u}</text>${label?`<text class="node-role" y="-26">${label}</text>`:''}</g>`;
      });
      svg.innerHTML=`<defs>${defs}</defs>${edges.join('')}<g class="trail"></g>${vertices.join('')}`;
      if(!anim)return;
      let path=svg.querySelector(`[data-edge="${anim.edge}"] .edge-line`);
      if(id==='floyd' && anim.vars.j && anim.vars.x!==undefined){
        const {i,j,k}=anim.vars;
        const route=[i,k,j].filter((v,t,a)=>!t||v!==a[t-1]);
        if(route.length>1){
          const d=route.map((v,t)=>(t?'L':'M')+pts[v-1].join(' ')).join(' ');
          svg.querySelector('.trail').innerHTML=`<path d="${d}" fill="none" stroke="var(--bar)" stroke-width="3" stroke-dasharray="6 5"/>`;
          path=svg.querySelector('.trail path');
        }
      }
      if(!path && id!=='floyd' && anim.u && anim.v && anim.u!==anim.v && pts[anim.u-1]&&pts[anim.v-1]){
        svg.querySelector('.trail').innerHTML=`<path d="${pathFor(anim.u,anim.v,28).d}" fill="none" stroke="var(--bar)" stroke-width="3" stroke-dasharray="6 5"/>`;
        path=svg.querySelector('.trail path');
      }
      if(path){
        const backwards=Boolean(g.edges[anim.edge] && g.edges[anim.edge][1]===anim.u)!==reverse;
        const len=path.getTotalLength();
        const track=svg.querySelector('.trail');
        track.insertAdjacentHTML('beforeend',`<path class="trace-edge" d="${path.getAttribute('d')}" pathLength="1"/><circle class="trace-dot" r="7"/>`);
        move(track.querySelector('.trace-edge'),[{strokeDashoffset:backwards?-1:1,opacity:1},{strokeDashoffset:0,opacity:.9},{strokeDashoffset:0,opacity:0}],.95);
        move(track.querySelector('.trace-dot'),Array.from({length:25},(_,i)=>{
          const p=path.getPointAtLength(len*(backwards?1-i/24:i/24));
          return {transform:`translate(${p.x}px,${p.y}px)`,opacity:i===24?0:1};
        }),.85);
      }
      const el=svg.querySelector(`[data-node="${anim.v||anim.u}"] circle`);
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
      if (f.action==='end' && target && !isTree && f.result!=null) f={...f,...shortest(f)};
      else if (f.rows?.fa && ['dijkstra','bellman-ford'].includes(id)) {
        const fa=f.rows.fa;
        f={...f,chosen:g.edges.flatMap(([a,b],i)=>fa[b-1]===a || (!g.directed && fa[a-1]===b)?[i]:[])};
      }
      frame=f;paint(f,prev&&(reverse?prev:f),reverse);
      const panel=get('.graph-readout');
      const rows=f.matrix?Object.fromEntries(f.matrix.map((row,i)=>[i+1,row])):f.rows||{};
      const old=prev?.matrix?Object.fromEntries(prev.matrix.map((row,i)=>[i+1,row])):prev?.rows||{};
      const table=Object.entries(rows).map(([key,row])=>`<tr><th>${esc(key)}</th>${row.map((v,i)=>`<td class="${old[key]&&old[key][i]!==v?'updated':f.matrix&&+key===f.vars.i&&i+1===f.vars.j?'examined':''}">${format(v)}</td>`).join('')}</tr>`).join('');
      const seq=f.list?`<div class="graph-list"><strong>${esc(f.label||'序列')}</strong>${f.list.map(v=>`<span>${format(v)}</span>`).join('')||'空'}</div>`:'';
      let result='';
      if(f.action==='end'&&target&&!isTree&&f.result!=null){const d=f.matrix?f.matrix[g.s-1][g.t-1]:f.result[g.t-1];result=`<strong>${f.path.length?f.path.join(' → '):g.s+' → '+g.t}　${d===Infinity||d===-1&&id==='bfs'?'不可达':'最短距离 '+format(d)}</strong>`;}
      panel.innerHTML=result+seq+(table?`<div class="graph-table"><table><thead><tr><th>${f.matrix?'起 / 终':'点号'}</th>${nodes().map(u=>`<th>${u}</th>`).join('')}</tr></thead><tbody>${table}</tbody></table></div>`:'');
      panel.querySelectorAll('.updated').forEach(el=>move(el,[{background:'var(--hotbg)',transform:'translateY(-3px)'},{background:'var(--mint)',transform:'none'}]));
      if(prev&&f.list)panel.querySelectorAll('.graph-list span').forEach((el,i)=>{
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
