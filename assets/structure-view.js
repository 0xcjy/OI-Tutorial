(() => {
  'use strict';
  const hints={
    dsu:'初始值为元素数量（1–16），编号从 1 开始。',heap:'至多 15 项，大根堆。',fenwick:'1–16 项，编号从 1 起。prefix 0 返回 0。',
    'segment-tree':'1–12 项，set 为单点赋值，sum 查询闭区间。','lazy-tree':'1–12 项。add 对闭区间加值，set 为单点赋值。',
    trie:'单词为 1–8 个小写英文字母，含根最多 24 个结点。',bst:'至多 15 个不同的键，inorder 输出中序遍历。',
    treap:'至多 14 种键，取值 −99 至 99。分裂后请执行 merge。',splay:'至多 14 种键，取值 −99 至 99，重复值计入排名。',
    'persistent-segment':'最多 20 项，值为 −99 至 99。版本 0 为空，版本 i 包含前 i 项。',
    hld:'输入点数和各边的两个端点，根为 1，初始点权为 0。可在树编辑器中连边。',
    'virtual-tree':'输入点数和各边的两个端点，根为 1。点击原树选择关键点，再点执行。'
  };
  const names={union:'合并',find:'查找',same:'连通性',size:'集合大小',push:'入堆',pop:'弹出堆顶',top:'查看堆顶',add:'加值',prefix:'前缀查询',sum:'求和',set:'赋值',insert:'插入',erase:'删除',inorder:'中序遍历',rank:'排名',kth:'第 k 小',prev:'前驱',next:'后继',split:'分裂',merge:'合并',append:'追加',compare:'比较版本',subadd:'子树加值',subsum:'子树求和',build:'构造虚树'};
  const palette=['#178e78','#9b68cb','#3478bc','#bb6818','#c34873','#487c28'];
  const treeIds=['hld','virtual-tree'];
  function preview(id){
    const wide=['fenwick','trie','dsu'].includes(id);
    const pts=wide?[[130,15],[48,51],[130,51],[212,51],[25,91],[70,91],[185,91],[235,91]]:[[130,15],[70,51],[190,51],[35,91],[105,91],[155,91],[225,91]];
    return `<svg viewBox="0 0 260 108" aria-hidden="true">${pts.map(([x,y],i)=>i?`<path d="M${pts[wide?[0,0,0,0,1,1,3,3][i]:(i-1)>>1]} L${x} ${y}" stroke="currentColor" stroke-width="2.5" opacity=".6"/>`:'').join('')}${pts.map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="11" stroke-width="2" stroke="currentColor" fill="${[0,1,4].includes(i)?'currentColor':'var(--bg)'}"/>`).join('')}</svg>`;
  }
  function trace(item,data){
    const {initial,ops}=data;
    if(typeof initial!=='string'||initial.length>500||!Array.isArray(ops)||ops.length>40||ops.some(x=>typeof x!=='string'||x.length>160))throw Error('最多 40 条操作，每条不超过 160 个字符。');
    const frames=[],stats={compare:0,write:0,swap:0};
    window.structures[item.id].run(initial,ops,f=>{
      if(frames.length>=6000)throw Error('演示超过 6000 步，请分批执行。');
      if(Object.hasOwn(stats,f.action))stats[f.action]++;
      frames.push(structuredClone({vars:{},active:[],action:'step',stats,...f}));
    },{plain:item.plain});
    if(!frames.length)throw Error('请载入初始数据。');
    return frames;
  }
  function positions(scene,kind){
    const {nodes,edges}=scene;
    const children=new Map(nodes.map(n=>[n.id,[]])), child=new Set(),pos=new Map();
    for(const [a,b] of edges)if(children.has(a)&&children.has(b)){children.get(a).push(b);child.add(b);}
    const binary=['splay','treap','bst'].includes(kind);
    const width=Math.max(kind==='virtual-tree'&&nodes.some(n=>n.sub)?64:60,...nodes.map(n=>Math.max(...[n.label,n.sub,n.tag].map(t=>String(t??'').length))*8+16));
    const step=kind==='virtual-tree'&&nodes.some(n=>n.sub)?88:nodes.some(n=>n.tag)?109:nodes.some(n=>n.sub)?91:76;
    let col=0,depth=0;
    const seen=new Set();
    function visit(u,d){
      if(seen.has(u))return;
      seen.add(u);depth=Math.max(depth,d);
      const kids=children.get(u).filter(v=>!seen.has(v));
      let x;
      if(binary){
        const val=v=>parseFloat(nodes.find(n=>n.id===v)?.label);
        const left=kids.filter(v=>val(v)<val(u));
        left.forEach(v=>visit(v,d+1));x=col++;
        kids.filter(v=>!left.includes(v)).forEach(v=>visit(v,d+1));
      }else{
        kids.forEach(v=>visit(v,d+1));
        const xs=kids.map(v=>pos.get(v)?.col).filter(Number.isFinite);
        x=xs.length?(Math.min(...xs)+Math.max(...xs))/2:col++;
      }
      pos.set(u,{col:x,x:(x+.5)*(width+12),y:step*(d+.5)});
    }
    for(const n of nodes)if(!child.has(n.id))visit(n.id,0);
    for(const n of nodes)visit(n.id,0);
    return {pos,width,w:Math.max(1,col)*(width+12),h:(depth+1)*step};
  }
  function render(box,f,prev,{item,esc,move,reverse=false,selected=[],choose}){
    const before=box.querySelectorAll('.forest');
    const offsets=Array.from(before,b=>[b.scrollLeft,b.scrollTop]);
    box.replaceChildren();
    // 两个视图同时占好网格列，再读取各自可用宽度。
    const panes=[f,f.second].filter(Boolean).map(scene=>{
      const part=document.createElement('section');part.className='ds-scene';box.append(part);return part;
    });
    for(const [i,scene] of [f,f.second].entries()){
      if(!scene)continue;
      const old=i?prev?.second:prev, layout=positions(scene,item.id),{pos,width,w,h}=layout;
      const last=old?positions(old,item.id):null;
      const part=panes[i];
      const title=document.createElement('strong');title.textContent=scene.title||(i?'辅助结构':'结构视图');part.append(title);
      const wrap=document.createElement('div');wrap.className='forest';part.append(wrap);
      if(!scene.nodes.length){wrap.textContent='空结构';continue;}
      const original=item.id==='virtual-tree' && i===0;
      const scale=Math.max(.77,Math.min(1,wrap.clientWidth/w));
      wrap.style.setProperty('--tree-min',`${w*.77}px`);
      const center=Math.max(0,(wrap.clientWidth/scale-w)/2);
      const prior=last?Math.max(0,(wrap.clientWidth/scale-last.w)/2):0;
      const edgePath=(a,b)=>`M${a.x} ${a.y} L${b.x} ${b.y}`;
      const links=scene.edges.filter(([a,b])=>pos.has(a)&&pos.has(b));
      const active=new Set(scene.active||[]);
      const svgWidth=Math.max(w,wrap.clientWidth/scale);
      wrap.innerHTML=`<svg role="img" aria-label="${esc(title.textContent)}" width="${svgWidth*scale}" height="${h*scale}" viewBox="0 0 ${svgWidth} ${h}"><g transform="translate(${center} 0)">${links.map(([a,b,label,group])=>{
        const u=pos.get(a),v=pos.get(b);
        return `<g class="ds-edge"><path d="${edgePath(u,v)}" stroke="${group!=null?palette[Number(group)%palette.length]:'var(--dim)'}" stroke-width="${group!=null?4:2}"/>${label!=null&&label!==''?`<text x="${(u.x+v.x)/2}" y="${(u.y+v.y)/2+4}">${esc(label)}</text>`:''}</g>`;
      }).join('')}${scene.nodes.map(n=>{
        const p=pos.get(n.id),lines=[n.label,n.sub,n.tag].filter(v=>v!=null&&v!=='');
        const ht=lines.length*17+16;
        return `<g class="ds-node ${active.has(n.id)?'hot':''} ${!i&&selected.includes(n.id)?'picked':''}" data-id="${esc(n.id)}" transform="translate(${p.x} ${p.y})"><rect x="${-width/2}" y="${-ht/2}" width="${width}" height="${ht}" rx="${lines.length===1?16:9}"/>${lines.map((t,k)=>`<text class="d${k}" y="${(k-(lines.length-1)/2)*17+5}">${esc(t)}</text>`).join('')}</g>`;
      }).join('')}</g></svg>`;
      wrap.scrollLeft=offsets[i]?.[0]??Math.max(0,(wrap.scrollWidth-wrap.clientWidth)/2);
      wrap.scrollTop=offsets[i]?.[1]??0;
      const priorPoint=id=>{const a=last?.pos.get(id);return a?{x:a.x+prior-center,y:a.y}:pos.get(id);};
      wrap.querySelectorAll('.ds-node').forEach((el,j)=>{
        const n=scene.nodes[j],p=pos.get(n.id),q=priorPoint(n.id);
        if(!i&&choose){el.style.cursor='pointer';el.onclick=()=>choose(n.id);}
        if(!last)return;
        if(!last.pos.has(n.id))move(el,[{opacity:0,transform:`translate(${p.x}px,${p.y-20}px) scale(.7)`},{opacity:1,transform:`translate(${p.x}px,${p.y}px)`}]);
        else if(q.x!==p.x||q.y!==p.y)move(el,[q,p].map(t=>({transform:`translate(${t.x}px,${t.y}px)`})));
        else if(active.has(n.id))move(el.firstElementChild,[{transform:'scale(1)'},{transform:'scale(1.09)'},{transform:'none'}]);
      });
      const focus=pos.get(scene.active?.at(-1))||pos.get(scene.nodes[0]?.id);
      if(focus&&!original){
        const x=(focus.x+center)*scale,y=focus.y*scale;
        if(x<wrap.scrollLeft+width/2||x>wrap.scrollLeft+wrap.clientWidth-width/2)wrap.scrollLeft=x-wrap.clientWidth/2;
        if(y<wrap.scrollTop+32||y>wrap.scrollTop+wrap.clientHeight-32)wrap.scrollTop=y-wrap.clientHeight/2;
      }
      if(last)wrap.querySelectorAll('.ds-edge').forEach((el,j)=>{
        const [a,b]=links[j];
        const path=edgePath(priorPoint(a),priorPoint(b));
        move(el.firstElementChild,[{d:`path("${path}")`},{d:`path("${edgePath(pos.get(a),pos.get(b))}")`}]);
        if(el.children[1])move(el.children[1],[{opacity:0},{opacity:1}]);
      });
      if(last)for(const [a,b,t] of (reverse?old:scene).transfers||[]){
        const from=pos.get(reverse?b:a)||priorPoint(reverse?b:a),to=pos.get(reverse?a:b)||priorPoint(reverse?a:b);
        if(!from||!to)continue;
        const token=document.createElementNS('http://www.w3.org/2000/svg','text');token.textContent=t;token.classList.add('ds-flight');wrap.querySelector('svg>g').append(token);
        move(token,[from,to].map(v=>({opacity:1,transform:`translate(${v.x}px,${v.y}px)`})),.9);
      }
    }
    const rows=document.createElement('div');rows.className='ds-rows';
    rows.innerHTML=Object.entries(f.rows||{}).map(([k,values])=>`<div><strong>${esc(k)}</strong>${Array.from(values,(v,i)=>`<span class="${prev?.rows?.[k]?.[i]!==v?'new':''}">${esc(v??'·')}</span>`).join('')}</div>`).join('');
    if(rows.children.length)box.append(rows);
  }
  function create(ctx){
    const {item,root,get,esc,pause,seek,action,replace}=ctx, def=window.structures[item.id];
    const form=get('#lab-input'),tree=treeIds.includes(item.id);
    form.id='ds-input';
    form.innerHTML=`<div class="ds-controls"><label>操作<select name="cmd">${def.commands.map(c=>`<option value="${esc(c)}">${esc(names[c.split(' ')[0]]||c)} · ${esc(c)}</option>`).join('')}</select></label><label>参数<input name="args" maxlength="120" autocomplete="off"></label><button class="primary">执行</button><button type="button" data-ds="undo">撤销</button><button type="button" data-ds="clear">清空操作</button><button type="button" data-ds="sample">样例</button><button type="button" data-ds="random">随机</button></div>
    <details><summary>初始数据与批量指令</summary><p>${hints[item.id]} 每行一条指令，最多 40 条。</p><label>初始数据<input name="initial" maxlength="500"></label><label>操作序列<textarea name="ops" rows="5" maxlength="4000" spellcheck="false"></textarea></label><button type="button" data-ds="load" class="primary">载入并回放</button></details><div role="alert"></div>`;
    const btn=k=>get(`[data-ds=${k}]`),field=k=>form.elements.namedItem(k);
    const cmd=field('cmd'),args=field('args'),error=get('#ds-input [role=alert]');
    const panel=get('#lab-visual');panel.className='ds-view';
    get('.lab-scroll').setAttribute('aria-label','树形结构与数组');
    get('.lab-player').after(get('.lab-note'));
    get('.lab-legend').innerHTML='<span>当前操作</span><span>选中 / 更新</span>';
    get('.lab-help p:last-child').textContent=hints[item.id]+' 单条操作追加在全部历史之后。点击历史中的指令可回看，撤销会移除最后一条操作。';
    if(tree){
      const prompt=document.createElement('p');prompt.className='ds-pick-hint';
      prompt.textContent=item.id==='virtual-tree'?'点击原树结点选取或取消关键点，再点「执行」。':'可点击原树结点填写路径端点，再补充增量或查询。';
      get('.lab-note').after(prompt);
    }
    const history=document.createElement('div');history.className='ds-history';get('.lab-stage').after(history);
    let data,selected=[],last,treeEditor;
    const pst=item.id==='persistent-segment'?window.persistentLab.create({...ctx,box:panel,execute:line=>apply(data.initial,[...data.ops,line],'append')}):null;
    function change(){const [, ...parts]=cmd.value.split(' ');args.placeholder=parts.join(' ')||'无需参数';args.value='';args.disabled=!parts.length;selected=[];}
    cmd.onchange=change;change();
    function apply(initial,ops,how='start'){
      try{
        const input={initial:initial.trim(),ops:ops.map(s=>s.trim()).filter(Boolean)};
        const steps=trace(item,input);
        data=input;selected=[];error.textContent='';
        field('initial').value=data.initial;field('ops').value=data.ops.join('\n');btn('undo').disabled=!data.ops.length;
        history.innerHTML='<strong>操作历史</strong><button type="button" data-step="0">初始化</button>';
        for(const [i,line] of data.ops.entries()){
          const start=steps.findIndex(f=>f.op===i+1),end=steps.findLastIndex(f=>f.op===i+1);
          const result=steps[end]?.result??'';
          history.insertAdjacentHTML('beforeend',`<div><button type="button" data-step="${start}">${i+1}. ${esc(line)}</button><button type="button" data-step="${end}" title="跳到操作结果">${esc(result)} ↗</button></div>`);
        }
        history.querySelectorAll('button').forEach(b=>b.onclick=()=>seek(+b.dataset.step));
        const start=how==='append'?Math.max(0,steps.findIndex(f=>f.op===ops.length)-1):how==='end'?steps.length-1:how==='start'?Math.max(0,steps.findLastIndex(f=>!f.op)):0;
        const firstVersion=pst?.setup(steps);
        replace(steps,pst&&how==='start'?firstVersion:start);
        if(how==='append'||how==='play')action('play');
        if(treeEditor&&how!=='tree')treeEditor.sync(data.initial);
        return true;
      }catch(e){error.textContent=e.message;return false;}
    }
    function choose(u){
      pause();
      if(item.id==='virtual-tree')selected=selected.includes(u)?selected.filter(x=>x!==u):[...selected,u];
      else {
        const count=cmd.value.includes(' v')?2:1;
        if(selected.length>=count)selected=[];
        selected.push(u);
      }
      args.value=selected.join(' ');draw(last,null,false);
    }
    function draw(f,prev,reverse){
      last=f;
      if(pst)pst.draw(f,prev,reverse);
      else {
        render(panel,f,prev,{...ctx,reverse,selected,choose:tree?choose:null});
        window.treePolish({item,box:panel,f,prev,esc,move:ctx.move,reverse});
      }
      [...history.children].forEach((el,i)=>el.classList.toggle('here',i===f.op+1));
      get('#lab-stats').textContent=`操作 ${f.op} / ${data.ops.length} · ${data.ops[f.op-1]||'初始化'}`;
    }
    form.onsubmit=e=>{
      e.preventDefault();pause();
      const line=[cmd.value.split(' ')[0],args.value.trim()].join(' ').trim();
      if(apply(data.initial,[...data.ops,line],'append'))args.value='';
    };
    btn('load').onclick=()=>apply(field('initial').value,field('ops').value.split('\n'),'play');
    btn('undo').onclick=()=>apply(data.initial,data.ops.slice(0,-1),'end');
    btn('clear').onclick=()=>apply(data.initial,[],'end');
    btn('sample').onclick=()=>apply(def.initial,def.sample.split('\n'));
    btn('random').onclick=()=>{
      const rand=n=>Math.floor(Math.random()*n);
      const initial=tree?[7,...Array.from({length:6},(_,i)=>[rand(i+1)+1,i+2]).flat()].join(' '):item.id==='trie'?['ant','ape','arc','art','bee'].slice(0,rand(4)+2).join(' '):item.id==='dsu'?String(rand(10)+5):Array.from({length:7},()=>rand(39)+1).join(' ');
      apply(initial,[],'end');
    };
    function enableTree(){
      const details=document.createElement('details');details.className='ds-tree-editor';
      details.innerHTML='<summary>绘制原树</summary><div class="ds-editor"><div id="lab-input"></div><div class="lab-stage"><div class="lab-player"></div><div class="lab-note"></div><div class="lab-scroll"><div id="lab-visual"></div></div><div class="lab-legend"></div><div class="lab-help"><p></p></div></div></div><button type="button" class="primary">使用此树并清空操作</button>';
      form.after(details);
      const box=details.querySelector('.ds-editor');
      // 在独立的 DOM 子树内复用树编辑器，避免播放器选择到编辑器中的同名控件。
      const shadow=box.attachShadow({mode:'open'});
      const styles=[...document.querySelectorAll('link[rel=stylesheet]')].filter(l=>/site\.css|lab\.css/.test(l.href)).map(l=>l.cloneNode());
      const inner=document.createElement('div');inner.id='lab';inner.innerHTML=box.innerHTML;box.replaceChildren();shadow.append(...styles,inner);
      let draft;
      const editor=window.graphLab.create({...ctx,item:{id:'lca'},root:inner,get:s=>inner.querySelector(s),load(g,ok){draft=ok?[g.n,...g.edges.flatMap(e=>e.slice(0,2))].join(' '):'';editor.draw({done:[],vars:{}});}});
      editor.start();inner.querySelectorAll('.graph-params label').forEach(el=>el.hidden=true);
      details.querySelector('button').onclick=()=>{if(!draft){error.textContent='请先连成一棵树。';return;}if(apply(draft,[],'tree'))details.open=false;};
      return {sync(initial){const [n,...edges]=initial.split(/\s+/).map(Number);const rows=[];for(let i=0;i<edges.length;i+=2)rows.push(edges.slice(i,i+2).join(' '));inner.querySelector('textarea').value=[`${n} ${n-1}`, ...rows].join('\n');inner.querySelector('[data-g=import]').click();}};
    }
    return {start(){if(tree)treeEditor=enableTree();btn('sample').click();},draw,snapshot:()=>structuredClone(data),restore:d=>apply(d.initial,d.ops)};
  }
  window.structureLab={create,preview,render,trace};
})();
