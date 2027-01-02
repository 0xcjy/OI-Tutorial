(() => {
  'use strict';
  const ids=n=>Array.from({length:n},(_,i)=>i+1);
  const clamp=(x,min,max)=>Math.max(min,Math.min(max,x));
  const W=660;
  let instance=0;
  function create({item,box,esc,move,pause,load}) {
    const tree=item.id==='tree-dp', reroot=item.id==='rerooting', dag=item.id==='dag-dp', tsp=item.id==='bitmask-dp';
    const weighted=dag||tsp, max=tsp?6:10, prefix=`dpc${++instance}`;
    let active, draft, current, selected=0, edgeIndex=-1, drag, mode='drag', history=[], applying=false;
    box.classList.add('dpc');
    const modes={drag:'移动',node:'加点',edge:'连边',...(weighted||tree?{weight:tree?'改点权':'改边权'}:{}),remove:'删除'};
    const hints={drag:'拖动顶点调整位置。',node:`点击空白处添加顶点，最多 ${max} 个。`,edge:`依次点两个顶点${dag?'，从第一个点指向第二个点':'连边'}。`,weight:tree?'点击顶点，输入新的点权。':'点击边或权值，输入新的边权。',remove:'点顶点或边删除。删除顶点后自动连续编号。'};
    const legend=tree?'结点下方：不选 / 选，绿色双圈表示已选。':reroot?'结点下方：子树大小 / 子树距离和 / 全树距离和。':dag?'点下显示最长路与剩余入度，紫色为还原路径。':'最低位对应点 1，绿色为集合内顶点，紫色为当前路线。';
    box.innerHTML=`<details><summary>编辑图形 · ${tree?'点权树':reroot?'无权树':dag?'有向带权图':'无向带权图'}</summary><div class="dpc-bar">${Object.entries(modes).map(([k,name])=>`<button type="button" data-kind="${k}">${name}</button>`).join('')}${tree||weighted?`<label>${tree?'点权':'边权'} <input aria-label="${tree?'点权':'边权'}" type="number" min="-99" max="99" step="1" value="1"></label><button type="button" data-task="set" hidden>确认</button>`:''}</div><div class="dpc-bar"><button type="button" data-task="undo">撤销</button><button type="button" data-task="clear">清空</button><button type="button" data-task="layout">重新布局</button><button type="button" data-task="cancel">取消</button><button type="button" data-task="apply">应用图形</button></div><div class="dpc-info" role="status"></div></details><div class="dpc-legend"></div><div class="dpc-window"><svg role="group" aria-label="动态规划图形与状态"></svg></div><div class="dpc-state"></div>`;
    const get=s=>box.querySelector(s), details=get('details'),svg=get('svg'),status=get('.dpc-info'),weight=get('input');
    const btn=k=>get(`[data-task="${k}"]`);
    function parse(input) {
      const lines=input.trim().split(/\r?\n/).map(s=>s.trim().split(/\s+/).map(Number));
      const [n]=lines.shift();
      const graph={n,weights:tree?lines.shift():[],edges:lines};
      graph.pts=layout(graph);return graph;
    }
    function layout(g){
      const {n,edges}=g,pts=[];
      if(!n)return pts;
      if(n===1)return [[W/2,140]];
      if(tsp)return ids(n).map(i=>[W/2+228*Math.sin((i-1)*2*Math.PI/n),186-135*Math.cos((i-1)*2*Math.PI/n)]);
      const adj=Array.from({length:n+1},()=>[]),deg=Array(n+1).fill(0);
      for(const [u,v] of edges){adj[u].push(v);deg[v]++;if(!dag)adj[v].push(u);}
      const level=Array(n+1).fill(0),q=dag?ids(n).filter(i=>deg[i]===0):[1],seen=new Set(q);
      for(const u of q)for(const v of adj[u]){
        if(seen.has(v))continue;
        level[v]=Math.max(level[v],level[u]+1);
        if(!dag||!--deg[v]){q.push(v);seen.add(v);}
      }
      const layers=[];
      for(const i of [...q,...ids(n).filter(i=>!seen.has(i))])(layers[level[i]]??=[]).push(i);
      if(dag&&layers.length<=6&&layers.length>1){
        layers.forEach((row,i)=>row.forEach((u,j)=>{pts[u-1]=[53+(W-106)*i/(layers.length-1),Math.max(300,105*row.length)*(j+.5)/row.length];}));
      }else{
        let y=50;
        for(const row of layers){
          for(let j=0;j<row.length;j++){
            const size=Math.min(6,row.length-6*Math.floor(j/6));
            pts[row[j]-1]=[W*(j%6+.5)/size,y+Math.floor(j/6)*108];
          }
          y+=Math.ceil(row.length/6)*112;
        }
      }
      return pts;
    }
    function sync(input){
      const graph=parse(input);
      if(applying&&draft?.n===graph.n)graph.pts=structuredClone(draft.pts);
      else if(active&&active.n===graph.n&&JSON.stringify(graph.edges)===JSON.stringify(active.edges))graph.pts=active.pts;
      active=graph;draft=null;current=null;history=[];drag=null;details.open=false;
      paint();
    }
    const cap=g=>Math.max(tsp?376:232,Math.ceil(Math.max(0,...g.pts.map(p=>p[1]))+64));
    function paint(anim,reverse=false){
      const editing=details.open&&draft, g=editing||active;
      if(!g)return;
      const f=editing?{}:current||{},chosen=new Set(f.chosen),path=f.route||[],final=f.action==='end'||f.phase?.includes('还原')||f.phase?.includes('回溯');
      const routed=(u,v)=>path.some((x,i)=>i>0&&(x===v&&path[i-1]===u||!dag&&x===u&&path[i-1]===v));
      const links=(u,v)=>u===f.u&&v===f.v||!dag&&u===f.v&&v===f.u;
      const height=editing?Math.max(draft.height,cap(g)):cap(g);
      svg.setAttribute('viewBox',`0 0 ${W} ${height}`);
      svg.style.minWidth=`${g.n>=7?540:430}px`;
      svg.dataset.tool=editing?mode:'drag';
      const arrows=dag?`<defs>${['rest','route','live'].map(k=>`<marker id="${prefix}-${k}" viewBox="0 0 10 10" orient="auto" markerUnits="userSpaceOnUse" markerWidth="11" markerHeight="11" refX="8" refY="5"><path class="${k}" d="M0 0L10 5L0 10Z"/></marker>`).join('')}</defs>`:'';
      const edges=g.edges.map(([u,v,w],i)=>{
        const [x,y]=g.pts[u-1],[a,b]=g.pts[v-1],len=Math.hypot(a-x,b-y)||1,dx=(a-x)/len,dy=(b-y)/len;
        const bias=dag?.54:.5, mx=x+(a-x)*bias,my=y+(b-y)*bias;
        const bend=g.pts.some(([px,py],j)=>j+1!==u&&j+1!==v&&Math.abs((px-x)*dy-(py-y)*dx)<28&&(px-x)*dx+(py-y)*dy>0&&(px-x)*dx+(py-y)*dy<len)?56:0;
        const cx=(x+a)/2-dy*bend,cy=(y+b)/2+dx*bend;
        const trim=(px,py,r)=>{const d=Math.hypot(cx-px,cy-py)||1;return [px+(cx-px)*r/d,py+(cy-py)*r/d];};
        const d=`M${trim(x,y,24)} Q${cx} ${cy} ${trim(a,b,dag?29:24)}`;
        const k=(editing&&i===edgeIndex)||links(u,v)?'live':routed(u,v)?'route':'rest';
        return `<g data-link="${i}" class="dpc-link ${k}"><path class="dpc-line" d="${d}" ${dag?`marker-end="url(#${prefix}-${k})"`:''}/><path class="dpc-hit" d="${d}"/>${weighted?`<g transform="translate(${mx-dy*bend/2} ${my+dx*bend/2})"><rect x="-17" y="-12" width="34" height="24" rx="6"/><text y="6">${w}</text></g>`:''}</g>`;
      });
      const vertices=ids(g.n).map(u=>{
        const [x,y]=g.pts[u-1],here=u===f.u||u===f.v||editing&&u===selected;
        const selectedNode=chosen.has(u),inRoute=path.includes(u)&&final;
        const row=f.grid?.[u-1]||[],fmt=x=>x??'·';
        const label=editing?'':tree||reroot?row.map(fmt).join(' / '):dag?`长 ${fmt(f.grid?.[0][u-1])} 入 ${fmt(f.grid?.[1][u-1])}`:f.mask!=null?`位 ${u-1}`:'';
        return `<g class="dpc-node ${selectedNode?'selected':''} ${inRoute?'route':''} ${here?'live':''}" data-point="${u}" transform="translate(${x} ${y})"><title>点 ${u}${tree?' · 点权 '+g.weights[u-1]:''}${label?' · '+label:''}</title>${selectedNode||inRoute?'<circle class="dpc-ring" r="28"/>':''}<circle class="dpc-core" r="22"/><text class="dpc-id" y="7">${u}</text>${tree?`<text class="dpc-weight" y="-30">权 ${g.weights[u-1]}</text>`:''}${label?`<text class="dpc-label" y="46">${esc(label)}</text>`:''}</g>`;
      });
      svg.innerHTML=arrows+edges.join('')+vertices.join('');
      get('.dpc-legend').textContent=editing?`${g.n} 点 · ${g.edges.length} 边　编辑草稿，应用后重新计算。`:legend;
      const state=get('.dpc-state');
      state.innerHTML=editing?'':(tsp&&f.mask!=null?`<div class="dpc-bits"><strong>S = ${f.mask}</strong>${ids(g.n).reverse().map(i=>`<span class="${f.mask&(1<<(i-1))?'on':''}"><small>点 ${i}</small>${(f.mask>>(i-1))&1}</span>`).join('')}</div>`:'')+(path.length?`<div>${final?'还原路径':'当前路径'}　${path.join(' → ')}</div>`:'')+(reroot&&f.vars?.变近!=null?`<div>靠近 ${f.vars.变近} 个点，远离 ${f.vars.变远} 个点</div>`:'');
      if(!anim||editing)return;
      const pairs=anim.route||[];
      const [u,v]=anim.u&&anim.v?[anim.u,anim.v]:pairs.slice(-2);
      if(u&&v){
        const i=g.edges.findIndex(([a,b])=>a===u&&b===v||a===v&&b===u);
        const line=svg.querySelector(`[data-link="${i}"] .dpc-line`);
        if(line){
          const backwards=(g.edges[i][0]!==u)!==reverse, distance=line.getTotalLength();
          const token=document.createElementNS('http://www.w3.org/2000/svg','g');token.classList.add('dpc-flow');
          token.innerHTML=anim.vars?.贡献!=null?`<rect x="-19" y="-13" rx="9" width="38" height="26"/><text y="5">${esc(anim.vars.贡献)}</text>`:'<circle r="8"/>';
          svg.append(token);
          move(token,Array.from({length:25},(_,j)=>{const p=line.getPointAtLength(distance*(backwards?1-j/24:j/24));return {transform:`translate(${p.x}px,${p.y}px)`,opacity:j===24?0:1};}),.9);
        }
      }
      const focus=svg.querySelector(`[data-point="${anim.v||anim.u}"] .dpc-core`);
      if(focus)move(focus,[{transform:'scale(1)'},{transform:'scale(1.2)'},{transform:'scale(1)'}],.45,v?.5:0);
    }
    function draw(f,prev,reverse){
      current=f;
      if(details.open&&draft) return;
      paint(prev&&(reverse?prev:f),reverse);
    }
    function reset(tool=mode){
      mode=tool;selected=0;edgeIndex=-1;
      if(weight)btn('set').hidden=true;
      btn('undo').disabled=!history.length;
      box.querySelectorAll('[data-kind]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.kind===mode));
      status.textContent=hints[mode];paint();
    }
    function remember(){history.push(structuredClone(draft));if(history.length>50)history.shift();btn('undo').disabled=false;}
    function value(){
      const w=weight?.valueAsNumber;
      if(!Number.isInteger(w)||Math.abs(w)>99){status.textContent='请输入 −99 到 99 的整数。';return null;}
      return w;
    }
    function edit(u,i,point){
      if(mode==='node'&&!u){
        if(draft.n>=max){status.textContent=`最多 ${max} 个点。`;return;}
        if(!fits(point,0)){status.textContent='与已有顶点距离过近，请换个位置。';return;}
        const w=tree?value():1;if(w===null)return;
        remember();draft.n++;draft.pts.push(point);if(tree)draft.weights.push(w);reset();
      }else if(mode==='edge'&&u){
        if(!selected){selected=u;status.textContent=`已选 ${u}，再点另一端；点同一个点取消。`;paint();return;}
        if(selected===u)return reset();
        if(draft.edges.some(([a,b])=>a===selected&&b===u||!dag&&a===u&&b===selected)){status.textContent='该边已存在。';return;}
        const w=weighted?value():1;if(w===null)return;
        remember();draft.edges.push(weighted?[selected,u,w]:[selected,u]);reset();
      }else if(mode==='remove'&&u){
        remember();draft.pts.splice(u-1,1);draft.weights.splice(u-1,1);draft.n--;
        draft.edges=draft.edges.filter(([a,b])=>a!==u&&b!==u).map(([a,b,...w])=>[a>u?a-1:a,b>u?b-1:b,...w]);reset();
      }else if(mode==='remove'&&i>=0){remember();draft.edges.splice(i,1);reset();}
      else if(mode==='weight'&&(tree?!!u:i>=0)){
        selected=u;edgeIndex=i;weight.value=tree?draft.weights[u-1]:draft.edges[i][2];btn('set').hidden=false;
        status.textContent=tree?`修改点 ${u} 的权值。`:`修改边 ${draft.edges[i].slice(0,2).join(dag?' → ':' — ')} 的权值。`;
        paint();weight.select();
      }
    }
    function fits([x,y],u){return draft.pts.every(([a,b],i)=>u===i+1||Math.hypot(x-a,y-b)>65);}
    function point(e){const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());return [clamp(p.x,48,W-48),clamp(p.y,50,draft.height-64)];}
    details.ontoggle=()=>{
      if(details.open){pause();draft=structuredClone(active);draft.height=Math.max(360,cap(draft));history=[];reset();}
      else{draft=null;drag=null;paint();}
    };
    box.querySelectorAll('[data-kind]').forEach(b=>b.onclick=()=>reset(b.dataset.kind));
    svg.onpointerdown=e=>{
      if(e.button!==0||drag)return;
      const u=Number(e.target.closest('[data-point]')?.dataset.point)||0;
      if(!draft||!details.open)return;
      if(mode==='drag'&&u){drag={id:e.pointerId,u,old:structuredClone(draft)};svg.setPointerCapture(e.pointerId);}
      else edit(u,Number(e.target.closest('[data-link]')?.dataset.link??-1),point(e));
    };
    svg.onpointermove=e=>{if(drag?.id!==e.pointerId||!draft)return;const pos=point(e);if(fits(pos,drag.u)){draft.pts[drag.u-1]=pos;paint();}};
    svg.onpointerup=svg.onpointercancel=svg.onlostpointercapture=e=>{if(drag?.id!==e.pointerId)return;history.push(drag.old);btn('undo').disabled=false;drag=null;};
    if(weight){
      btn('set').onclick=()=>{const w=value();if(w===null)return;remember();if(tree)draft.weights[selected-1]=w;else draft.edges[edgeIndex][2]=w;reset();};
      weight.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();if(!btn('set').hidden)btn('set').click();}};
    }
    btn('clear').onclick=()=>{remember();draft={n:0,edges:[],weights:[],pts:[],height:360};reset('node');};
    btn('layout').onclick=()=>{remember();draft.pts=layout(draft);draft.height=Math.max(360,cap(draft));reset('drag');};
    btn('undo').onclick=()=>{if(history.length){draft=history.pop();reset();}};
    btn('cancel').onclick=()=>{details.open=false;};
    btn('apply').onclick=()=>{
      const {n,weights,edges}=draft;
      const text=[`${n} ${edges.length}`,...(tree?[weights.join(' ')]:[]),...edges.map(e=>e.join(' '))].join('\n');
      applying=true;
      try{if(!load(text))status.textContent='图形不符合题目条件，请根据输入区的提示修改。';}
      finally{applying=false;}
    };
    return {sync,draw};
  }
  window.dpCanvas={create};
})();
