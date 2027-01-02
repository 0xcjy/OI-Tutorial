(() => {
  'use strict';
  const graphIds=['tree-dp','rerooting','bitmask-dp','dag-dp'];
  const names={ 'knapsack-01':'物品 / 容量','knapsack-full':'物品 / 容量','knapsack-multi':'组 / 容量',lis:'下标',lcs:'A / B','triangle-dp':'行 / 列','grid-dp':'行 / 列','interval-dp':'左 / 右','tree-dp':'顶点',rerooting:'顶点','bitmask-dp':'集合 / 终点','dag-dp':'顶点','digit-dp':'位置 / 前位','queue-dp':'位置'};
  const same=(a,b)=>a&&b&&a[0]===b[0]&&a[1]===b[1];
  const ids=n=>Array.from({length:n},(_,i)=>i);
  function preview(id){
    const triangle=id==='triangle-dp', interval=id==='interval-dp';
    if(graphIds.includes(id))return window.graphLab.preview(id==='tree-dp'||id==='rerooting'?'lca':'dfs');
    const cells=[];
    for(let r=0;r<5;r++)for(let c=0;c<8;c++){
      if(triangle&&c>r||interval&&c<r)continue;
      const x=triangle?121+(c-r/2)*26:30+c*26;
      const focus=r===3&&c===(triangle?2:5);
      cells.push(`<rect x="${x}" y="${7+r*20}" width="19" height="15" rx="3" fill="currentColor" opacity="${focus?1:r<3||r===3&&c<5?.37:.1}"/>`);
    }
    return `<svg viewBox="0 0 260 108" aria-hidden="true">${cells.join('')}<path d="${triangle?'M117 93L140 74 154 93':'M114 54L169 74 169 53'}" fill="none" stroke="currentColor" stroke-width="2"/></svg>`;
  }
  function create({item,get,root,esc,move,pause,seek,replace}){
    const id=item.id,def=window.dpLabs[id],bag=id.startsWith('knapsack-'),graph=graphIds.includes(id),multi=id==='knapsack-multi';
    const modes=def.modes||{normal:'标准演示'};
    const stage=get('.lab-stage'),form=get('#lab-input'),box=get('#lab-visual');
    const fmt=x=>x===null||x===undefined?'·':x===Infinity?'∞':x===-Infinity?'−∞':Array.isArray(x)?x.join('，'):String(x);
    const btn=(key,text)=>`<button type="button" data-dp="${key}">${text}</button>`;
    const button=k=>get(`[data-dp="${k}"]`);
    let record=[],data,at=0,frame,selected,firstError=-1,back=-1,ref,graphView;
    form.id='dp-input';stage.classList.add('dp-stage');
    form.innerHTML=`<div class="dp-controls">${Object.entries(modes).map(([k,t])=>`<button type="button" data-mode-dp="${k}">${esc(t)}</button>`).join('')}${btn('sample','经典样例')}${btn('random','随机生成')}${def.counter?btn('counter','最小反例'):''}${btn('edit',bag?'编辑物品':'自定义输入')}</div>
      <div class="dp-edit" hidden><p>${esc(def.format)}</p><div class="dp-fields"><label>输入数据<textarea name="input" maxlength="3000" rows="5" spellcheck="false"></textarea></label><div class="dp-builder"></div></div><button class="primary">载入数据</button></div><div role="alert"></div>`;
    const input=form.elements.namedItem('input'),editor=get('.dp-edit'),builder=get('.dp-builder'),alert=get('#dp-input [role=alert]');
    get('.lab-player').after(get('.lab-note'));
    get('.lab-scroll').setAttribute('aria-label','动态规划状态及依赖关系');
    get('.lab-legend').remove();
    box.className='dp-viz';
    box.innerHTML=`<div class="dp-phase"><strong></strong><div>${btn('error','首次错误')}${btn('backtrack','还原方案')}${btn('answer','查看答案')}</div></div><div class="dp-strip-area"></div>
      <div class="dp-panes ${graph?'with-graph':''}"><div class="dp-special" ${graph||id==='interval-dp'?'':'hidden'}></div><div class="dp-table-box"><div class="dp-legend"><span>当前</span><span>来源</span><span>采用</span><span>回溯</span><small>点击格子查看来源</small></div><div class="dp-scroll" tabindex="0" aria-label="可滚动状态表"><div class="dp-grid"></div></div></div></div>
      <div class="dp-analysis"></div><div class="dp-solution"></div>`;
    get('.lab-help p:last-child').textContent='表格中的 · 表示未计算或不适用。箭头由前驱指向当前格，紫色标出回溯方案。点击格子可暂停并查看已计算的来源，点「回到计算」跳转至该步。';
    const grid=get('.dp-grid'),scroll=get('.dp-scroll'),analysis=get('.dp-analysis'),special=get('.dp-special');
    if(graph) graphView=window.dpCanvas.create({item,box:special,esc,move,pause,load:s=>load(s,'normal',true)});
    const rand=n=>Math.floor(Math.random()*n);
    function random(){
      const nums=(n,min,span)=>ids(n).map(()=>min+rand(span)).join(' ');
      if(bag)return ['10',...ids(4).map(()=>[1+rand(6),1+rand(12),...(multi?[1+rand(4)]:[])].join(' '))].join('\n');
      if(id==='lcs')return ids(2).map(()=>ids(7).map(()=>'ABCD'[rand(4)]).join('')).join('\n');
      if(id==='lis')return nums(9,-5,18);
      if(id==='triangle-dp')return ids(6).map(i=>nums(i+1,-2,12)).join('\n');
      if(id==='grid-dp')return ids(6).map(r=>ids(7).map(c=>r&&c<6&&rand(5)===0?'#':'.').join('')).join('\n');
      if(id==='interval-dp')return nums(6,1,9);
      if(id==='digit-dp')return String(10+rand(990));
      if(id==='queue-dp')return '3\n'+nums(10,-6,13);
      const tree=['tree-dp','rerooting'].includes(id),n=tree?7:5,edges=[];
      for(let u=2;u<=n;u++)edges.push(tree?`${1+rand(u-1)} ${u}`:`${u-1} ${u} ${rand(9)+1}`);
      if(!tree)edges.push(`1 ${n} ${1+rand(9)}`,`2 4 ${1+rand(9)}`,`1 3 ${1+rand(9)}`);
      return [`${n} ${edges.length}`,...(id==='tree-dp'?[nums(n,-2,12)]:[]),...edges].join('\n');
    }
    function buildEditor(){
      const lines=input.value.trim().split(/\r?\n/).map(x=>x.trim());builder.replaceChildren();
      if(bag){
        const fields=['体积','价值',...(multi?['数量']:[])];
        const capacity=lines.shift();
        if(lines.length>8)return;
        builder.innerHTML=`<label>容量 <input aria-label="容量" type="number" min="0" max="20" value="${esc(capacity)}"></label>`+lines.map((line,i)=>`<div><b>${i+1}</b>${fields.map((name,j)=>`<label>${name}<input aria-label="物品${i+1}${name}" type="number" value="${esc(line.split(/\s+/)[j]??'')}"></label>`).join('')}<button type="button" aria-label="删除物品${i+1}" data-del="${i}">删除</button></div>`).join('')+btn('add','＋ 添加物品');
        const sync=()=>{input.value=[builder.querySelector('input').value,...[...builder.querySelectorAll('div')].map(r=>[...r.querySelectorAll('input')].map(el=>el.value).join(' '))].join('\n');};
        builder.oninput=sync;
        builder.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{b.parentElement.remove();sync();buildEditor();});
        button('add').disabled=lines.length>=8;
        button('add').onclick=()=>{input.value+='\n'+(multi?'1 1 1':'1 1');buildEditor();};
      }else if(id==='grid-dp'&&lines.length<=10&&lines.every(s=>/^[.#]{1,10}$/.test(s))){
        builder.innerHTML='<small>点击切换障碍</small>'+lines.map((line,i)=>`<div>${[...line].map((v,j)=>`<button type="button" aria-label="第${i+1}行第${j+1}列" data-r="${i}" data-c="${j}" aria-pressed="${v==='#'}">${v==='#'?'×':'·'}</button>`).join('')}</div>`).join('');
        builder.querySelectorAll('button').forEach(b=>b.onclick=()=>{const r=+b.dataset.r,c=+b.dataset.c,s=lines[r];lines[r]=s.slice(0,c)+(s[c]==='#'?'.':'#')+s.slice(c+1);input.value=lines.join('\n');buildEditor();});
      }
    }
    function run(s,mode){
      const out=[];
      def.run(s,mode,f=>{if(out.length>=5000)throw Error('步骤过多，请缩小数据。');out.push(structuredClone({vars:{},from:[],path:[],active:[],...f}));});
      return out;
    }
    function load(s,mode,keepLayout=false){
      pause();
      try{
        if(typeof s!=='string'||s.length>3000||!Object.hasOwn(modes,mode))throw Error('请核对输入和模式。');
        const steps=run(s,mode);
        ref=mode==='wrong'?run(s,'normal').at(-1).result:undefined;
        if(graph)graphView.sync(s,keepLayout);
        record=steps;data={input:s,mode};selected=null;input.value=s;buildEditor();
        firstError=steps.findIndex(f=>f.error);
        back=steps.findIndex(f=>f.action!=='end'&&(f.path?.length||/还原|回溯|按顺序合并/.test(f.phase)));
        button('error').hidden=firstError<0;button('backtrack').hidden=back<0;
        form.querySelectorAll('[data-mode-dp]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.modeDp===mode));
        alert.textContent='';editor.hidden=true;scroll.scrollLeft=scroll.scrollTop=0;
        replace(steps,0);return true;
      }catch(e){alert.textContent=e.message;return false;}
    }
    form.onsubmit=e=>{e.preventDefault();load(input.value,data.mode);};
    input.oninput=buildEditor;
    button('edit').onclick=()=>{pause();editor.hidden=!editor.hidden;if(!editor.hidden)input.focus();};
    button('sample').onclick=()=>load(def.sample,'normal');button('random').onclick=()=>load(random(),data.mode);
    if(def.counter)button('counter').onclick=()=>{if(load(def.counter,'wrong')&&firstError>=0)seek(firstError);};
    button('backtrack').onclick=()=>seek(back);button('answer').onclick=()=>seek(record.length-1);button('error').onclick=()=>seek(firstError);
    form.querySelectorAll('[data-mode-dp]').forEach(b=>b.onclick=()=>load(editor.hidden?data.input:input.value,b.dataset.modeDp));
    function strip(label,items,hot=[],base=0){
      if(!items?.length)return '';
      return `<div class="dp-strip"><strong>${label}</strong>${items.map((v,i)=>`<span class="${hot.includes(i)?'dp-lit':''}"><small>${i+base}</small>${esc(fmt(v))}</span>`).join('')}</div>`;
    }
    function mergeTree(f){
      const n=f.strip.length, w=n*70,h=62*(n+1), merges=f.merges||[];
      const sum=(l,r)=>f.strip.slice(l,r+1).reduce((x,y)=>x+y,0);
      const x=(l,r)=>35+35*(l+r), seen=new Map(), links=[],labels=[];
      let top=h-32;
      function node(l,r,y){const cx=x(l,r);top=Math.min(top,y);seen.set(`${l}:${r}`,[cx,y]);labels.push(`<g transform="translate(${cx},${y})"><rect x="-24" y="-16" width="48" height="32" rx="8"/><text y="5">${sum(l,r)}</text></g>`);}
      for(let i=0;i<n;i++)node(i,i,h-32);
      for(const [l,k,r] of merges){const a=seen.get(`${l}:${k}`),b=seen.get(`${k+1}:${r}`);if(!a||!b)continue;const y=Math.min(a[1],b[1])-56;links.push(`<path d="M${a}L${x(l,r)} ${y}L${b}"/>`);node(l,r,y);}
      if(!merges.length&&f.split){const [l,k,r]=f.split;special.innerHTML=`<div class="dp-split">${f.strip.map((v,i)=>`<span class="${i<l||i>r?'':i<=k?'left-part':'right-part'}">${v}</span>`).join('')}</div><small>左段 [${l}, ${k}] · ${sum(l,k)}　右段 [${k+1}, ${r}] · ${sum(k+1,r)}</small>`;return;}
      special.innerHTML=`<svg aria-label="石堆合并树" viewBox="0 ${top-24} ${w} ${h-top+20}" width="${w}" height="${h-top+20}">${links.join('')}${labels.join('')}</svg>`;
      if(merges.length)move(special.querySelector('g:last-child'),[{opacity:0},{opacity:1}]);
    }
    function findSource(cell){
      let fallback;
      for(let i=at;i>=0;i--){const f=record[i];if(!same(f.cell,cell))continue;
        if(f.from?.length && (f.action==='write'||f.action==='compare'||f.action==='step'))return i;
        if(f.meaning&&fallback===undefined)fallback=i;
      }
      return fallback;
    }
    function inspect(cell){
      pause();selected=cell;paint(frame,null);
    }
    function drawGrid(f,detail,cell,prev){
      const [i,j]=cell||[-1,-1],from=detail?.from||[],path=f.path||[];
      const triangle=!!f.triangle;
      const w=Math.max(...f.grid.map(row=>row.length));
      const longest=Math.max(...f.grid.flat().map(v=>fmt(v).length));
      grid.style.setProperty('--dp-cell',Math.max(44,12+longest*9)+'px');
      const cellName=(r,c)=>`${f.rows?.[r]??r} / ${f.cols?.[c]??c}`;
      const cols=ids(w);
      const header=triangle?'':`<div class="dp-row dp-header"><b>${names[id]}</b>${cols.map(c=>`<span class="${c===j?'axis-on':''}">${esc(f.cols?.[c]??c)}</span>`).join('')}</div>`;
      grid.innerHTML=header+f.grid.map((row,r)=>`<div class="dp-row">${triangle?'':`<b class="${r===i?'axis-on':''}">${esc(f.rows?.[r]??r)}</b>`}${cols.map(c=>{
        if(triangle&&c>r)return '';
        const v=row[c],here=i===r&&j===c,source=from.find(x=>same(x.at,[r,c])),blocked=f.obstacles?.[r]?.[c],trace=path.some(p=>same(p,[r,c]));
        const cls=[v==null?'empty':'',here?'focus':'',source?source.best?'best':'src':'',blocked?'blocked':'',trace?'path':'',id==='interval-dp'&&r>c?'unused':'',f.error&&here?'mistake':''].join(' ');
        return `<button type="button" class="${cls}" data-cell="${r},${c}" aria-label="${esc(cellName(r,c))}，${esc(fmt(v))}">${triangle?`<small>${f.triangle[r][c]}</small>`:''}${blocked?'× ':''}${esc(fmt(v))}</button>`;
      }).join('')}</div>`).join('');
      const locate=rc=>rc&&grid.querySelector(`[data-cell="${rc.join(',')}"]`),target=locate(cell);
      grid.querySelectorAll('[data-cell]').forEach(el=>el.onclick=()=>inspect(el.dataset.cell.split(',').map(Number)));
      if(target&&!selected){
        const a=target.getBoundingClientRect(),b=scroll.getBoundingClientRect();
        if(a.right>b.right-8||a.left<b.left+96)scroll.scrollLeft+=a.left-b.left-b.width*.54;
        if(a.bottom>b.bottom-8||a.top<b.top+36)scroll.scrollTop+=a.top-b.top-b.height*.54;
      }
      if(target&&prev&&f.action==='write')move(target,[{transform:'scale(.84)'},{transform:'scale(1.07)'},{transform:'none'}]);
      const arrows=[];
      function arrow(a,b,kind){
        if(!a||!b||a===b)return;
        const x=a.offsetLeft+a.offsetWidth/2,y=a.offsetTop+a.offsetHeight/2,u=b.offsetLeft+b.offsetWidth/2,v=b.offsetTop+b.offsetHeight/2;
        const len=Math.hypot(x-u,y-v),k=Math.min(.38,19/len),long=y===v&&len>70;
        const curve=long?`Q${(x+u)/2} ${y-43}`:Math.abs(y-v)<60&&Math.abs(u-x)>80?`L${x} ${(y+v)/2} L${u} ${(y+v)/2} L`:'L';
        arrows.push(`<path d="M${x+(u-x)*k} ${y+(v-y)*k} ${curve} ${u+(x-u)*k} ${v+(y-v)*k}" pathLength="1" stroke="var(--dp-${kind})" marker-end="url(#dp-${kind})"/>`);
      }
      if(!selected&&path.length>1&&!graph&&id!=='interval-dp')for(let t=1;t<path.length;t++)arrow(locate(path[t-1]),locate(path[t]),'purple');
      if(target)for(const src of from)arrow(locate(src.at),target,src.best?'green':'blue');
      if(arrows.length){
        grid.insertAdjacentHTML('beforeend',`<svg class="dp-arrows" aria-hidden="true" width="${grid.offsetWidth}" height="${grid.offsetHeight}"><defs>${['purple','green','blue'].map(k=>`<marker id="dp-${k}" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><polygon points="0,0 6,3 0,6" fill="var(--dp-${k})"/></marker>`).join('')}</defs>${arrows.join('')}</svg>`);
        if(prev&&!selected)grid.querySelectorAll('.dp-arrows path').forEach(el=>move(el,[{strokeDasharray:'0 1'},{strokeDasharray:'1 0'}],.85));
      }
    }
    function paint(f,prev,reverse=false){
      const cell=selected||f.cell,sourceStep=selected?findSource(selected):at,detail=record[sourceStep];
      get('.dp-phase strong').textContent=selected?'状态检查':(data.mode==='wrong'?'错误演示 · ':'')+(f.phase||'动态规划');
      const stripTitle=bag?multi?'体积 / 价值 / 数量':'体积 / 价值':({lcs:'A',lis:'原序列','interval-dp':'石堆','queue-dp':'落点得分','digit-dp':'上界','grid-dp':'当前行','triangle-dp':'当前行'})[id]||'序列';
      get('.dp-strip-area').innerHTML=graph?'':strip(stripTitle,f.strip,f.active,bag||id==='lcs'?1:0)+strip(id==='lcs'?'B':'队首 → 队尾',f.extraStrip,f.extraActive,id==='lcs'?1:0);
      if(graphView)graphView.draw(f,prev,reverse);
      if(id==='interval-dp')mergeTree(f);
      drawGrid(f,detail,cell,prev);
      const v=cell?f.grid[cell[0]]?.[cell[1]]:undefined;
      const base=cell?`状态 [${f.rows?.[cell[0]]??cell[0]}, ${f.cols?.[cell[1]]??cell[1]}]：${fmt(v)}`:'';
      analysis.innerHTML=`${selected?`<div class="dp-inspect"><strong>${esc(base)}</strong>${sourceStep!=null?btn('goto','回到计算'):''}${btn('return','退出检查')}</div>`:''}<div>${esc(detail?.meaning||(selected?v==null?'此格尚未计算或不是有效状态。':'边界值或初始化状态，无独立转移。':''))}</div><div class="dp-choices">${(detail?.from||[]).map(x=>`<span class="${x.best?'used':''}">${x.best?'✓ ':''}${esc(x.label)}</span>`).join('')}</div>${detail?.candidates?.length?`<div class="dp-cost">${detail.candidates.map(c=>esc(c.label)).join('　')}</div>`:''}`;
      if(selected){if(button('goto'))button('goto').onclick=()=>seek(sourceStep);button('return').onclick=()=>{selected=null;paint(f,null);};}
      const result=get('.dp-solution');result.classList.toggle('wrong',data.mode==='wrong');
      result.innerHTML=(data.mode==='wrong'?`<strong>错误写法 · 正确答案 ${esc(fmt(ref))}</strong> ${firstError>=0?`首次偏差在第 ${firstError} 步。`:'本例没有触发偏差。'}`:'')+(f.error?`<p>${esc(f.error)}</p>`:'')+(f.action==='end'?`<strong>${data.mode==='wrong'?'错误写法输出':'答案'}：${f.result===null?'无解':esc(fmt(f.result))}</strong> `:'')+(f.solution?esc(f.solution):'');
    }
    return {start(){load(def.sample,'normal');},draw(f,prev,reverse,index){frame=f;at=index;selected=null;paint(f,prev,reverse);},afterDraw(){get('#lab-stats').textContent=`${frame.grid.length} 行 · ${frame.grid[0].length} 列　${modes[data.mode]}`;},snapshot:()=>({...data}),restore:d=>load(d.input,d.mode)};
  }
  window.dpView={create,preview};
})();
