(() => {
  'use strict';
  const key=(l,r)=>`${l}:${r}`;
  const range=(values,l,r)=>l===r?String(values[l]):`[${values[l]}, ${values[r]}]`;
  const hues=['var(--green)','var(--pst-shared)','var(--hot)','var(--pst-violet)','var(--pst-teal)','var(--pst-pink)'];
  function create({get,esc,move,pause,seek,action,box,execute}){
    const stage=box.closest('.lab-stage');stage.classList.add('pst-stage');
    const controls=document.createElement('div');controls.className='pst-controls';
    controls.innerHTML=`<div class="pst-modes"><button data-pst="build">版本构建</button><button data-pst="query">区间第 k 小</button><button data-pst="history">历史与共享</button></div><div class="pst-options"></div><div class="pst-array"></div><div class="pst-key"></div>`;
    stage.querySelector('.lab-scroll').before(controls);
    const note=stage.querySelector('.lab-note');stage.querySelector('.lab-scroll').after(note);
    stage.querySelector('.lab-legend').hidden=true;
    const options=get('.pst-options'),array=get('.pst-array'),legend=get('.pst-key');
    let steps,versions,complete,mode='build',picks=[],last,previousMap,selectedHistory=false;
    function setup(record){
      steps=record;versions=[];complete=[];previousMap=null;
      for(const [i,f] of steps.entries()){
        const p=f.pst;
        if(p.mode==='build'&&(!p.now||p.phase==='inc'&&p.lo===p.hi)){
          versions[p.now]=f.second;complete[p.now]=i;
        }
      }
      mode='build';selectedHistory=false;picks=[...new Set([0,Math.min(1,versions.length-1),versions.length-1])];
      const values=steps[0].pst.all;
      array.innerHTML='<strong>数组 A</strong>'+['∅',...values].map((x,i)=>`<button title="查看 V${i}" data-version="${i}"><small>${i}</small>${x}</button>`).join('');
      array.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{
        pause();
        if(mode==='history'){
          if(picks.includes(i)){if(picks.length===1)return;picks=picks.filter(v=>v!==i);}
          else picks.push(i);
          selectedHistory=true;picks.sort((a,b)=>a-b);paint(last,null);
        }else{mode='build';seek(complete[i]);}
      });
      return complete[1]??0;
    }
    function switchMode(next){
      pause();mode=next;selectedHistory=false;
      if(next==='build'){seek(0);return;}
      if(next==='query'){
        const pos=steps.findIndex(f=>f.pst.mode==='query');
        if(pos!==-1){seek(pos);return;}
        if(versions.length>1){execute(`kth 1 ${versions.length-1} 1`);return;}
        mode='build';
      }
      if(next==='history'){
        const pos=steps.findIndex(f=>f.pst.mode==='history');
        if(pos>=0)seek(pos);
        else if(versions.length>1){execute(`compare 0 ${versions.length-1}`);return;}
      }
      paint(last,null);
    }
    controls.querySelectorAll('[data-pst]').forEach(b=>b.onclick=()=>switchMode(b.dataset.pst));
    function settings(p){
      for(const b of controls.querySelectorAll('[data-pst]')){
        b.setAttribute('aria-pressed',mode===b.dataset.pst);
        b.disabled=b.dataset.pst!=='build'&&versions.length===1;
      }
      const formKey=mode==='query'?`${mode}-${p.old}-${p.now}-${p.rank}`:mode;
      if(options.dataset.mode!==formKey){
        options.dataset.mode=formKey;
        if(mode==='query'){
          options.innerHTML=['左端 l','右端 r','排名 k'].map((t,i)=>`<label>${t}<input aria-label="${t}" type="number" min="1" max="${versions.length-1}" value="${[p.old+1,p.now,p.rank][i]}"></label>`).join('')+'<button>执行查询</button>';
          options.querySelector('button').onclick=()=>execute('kth '+[...options.querySelectorAll('input')].map(e=>e.value).join(' '));
        }else options.textContent=mode==='history'?'点击下方版本切换选择。相同物理结点只出现一次，悬停查看版本归属。':'点击数组元素可查看插入完成的版本。点「回到开始」从空树构建。';
      }
      const buttons=[...array.querySelectorAll('button')];
      buttons.forEach((b,i)=>{
        b.setAttribute('aria-pressed',mode==='history'?picks.includes(i):mode==='build'?i===p.now:i>p.old&&i<=p.now);
        b.classList.toggle('past',mode==='build'&&i<p.now);
      });
      if(mode==='history')legend.innerHTML=picks.map((v,i)=>`<span style="color:${hues[i%hues.length]}">● V${v}</span>`).join('')+'<span class="shared">● 共享结点</span>';
      else legend.innerHTML=`<span class="fresh">● V${p.now} ${mode==='query'?'右前缀':'新结点'}</span><span class="shared">● 共享子树</span><span>○ V${p.old} ${mode==='query'?'左前缀':'旧结点'}</span><span>虚线圈为空位${mode==='build'?' · 虚线边待复制':''}</span>`;
    }
    function paint(f,prev,reverse=false){
      const p=f.pst,keys=f.rows.离散权值;
      settings(p);
      const oldScroll=box.querySelector('.pst-scroll')?.scrollLeft;
      if(mode==='history' && selectedHistory){note.querySelector('div').textContent='已选 '+picks.map(v=>'V'+v).join('、')+'。同一结点可以同时属于多个版本。';}
      if(!keys.length){box.innerHTML='<p>空树 V0。请追加一个值。</p>';return;}
      const historical=mode==='history';
      const views=historical?picks.map(v=>[v,versions[v]]):[[p.old,f],[p.now,f.second]];
      const byVersion=views.map(([version,view])=>({version,bySlot:new Map(view.nodes.map(n=>[key(n.lo,n.hi),n]))}));
      const layers=[],points=new Map(),edges=[],slots=[];
      function visit(l,r,depth,parent){
        const slot=key(l,r),groups=new Map();
        for(const [i,view] of byVersion.entries()){
          const n=view.bySlot.get(slot),id=n?.id??0;
          if(!groups.has(id))groups.set(id,{id,count:n?.count??0,members:[],index:i,slot,l,r,depth});
          groups.get(id).members.push(i);
        }
        const nodes=[...groups.values()];
        slots.push({l,r,depth,nodes});
        for(const n of nodes){
          n.shared=n.members.length>1;
          n.type=n.shared?'shared':n.index===0?'previous':'fresh';
          n.color=historical&&!n.shared?hues[n.index%hues.length]:`var(--pst-${n.type})`;
          n.hot=mode!=='history'&&l===p.lo&&r===p.hi&&(mode==='query'||n.members.includes(1));
          points.set(`${slot}/${n.id}`,n);
          if(parent)for(const par of parent){
            if(n.members.some(i=>par.members.includes(i)))edges.push({a:par,b:n});
          }
        }
        layers[depth]=Math.max(layers[depth]||1,nodes.length);
        if(l!==r){const m=(l+r)>>1;visit(l,m,depth+1,nodes);visit(m+1,r,depth+1,nodes);}
      }
      visit(0,keys.length-1,0,null);
      const gap=48;
      const minimum=Math.max(82,...layers.map((_,depth)=>
        slots.filter(s=>s.depth===depth).reduce((sum,s)=>sum+(s.nodes.length-1)*gap+72,0)/keys.length));
      const width=Math.max(box.clientWidth-4,Math.ceil(minimum*keys.length)),height=layers.length*86+14;
      const dx=width/keys.length;
      // 每层的分组依值域排序，组内按版本错开。拥挤时等距铺开，避免同层重叠。
      for(const depth of layers.keys()){
        const row=slots.filter(s=>s.depth===depth);
        let right=0;
        for(const s of row){
          const span=gap*(s.nodes.length-1);
          s.x=Math.max(right+span/2+34,dx*(s.l+s.r+1)/2);right=s.x+span/2+10;
        }
        right=width;
        for(const s of row.reverse()){
          const span=gap*(s.nodes.length-1);s.x=Math.min(s.x,right-span/2-34);right=s.x-span/2-10;
          s.nodes.forEach((n,j)=>{n.x=s.x-span/2+j*gap;n.y=52+depth*86;});
        }
      }
      const idx=keys.indexOf(p.all[p.now-1]);
      const pending=mode==='build'&&p.now>0&&p.lo!==undefined;
      const upcoming=n=>pending&&n.l<=idx&&idx<=n.r&&n.l>=p.lo&&n.r<=p.hi&&n.depth>points.get(`${key(p.lo,p.hi)}/${f.second.active[0]}`)?.depth;
      let svg=`<svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="按值域分层的版本树，圆内为出现次数">`;
      for(const {a,b} of edges){
        const dashed=upcoming(b)&&a.members.includes(1), hot=mode==='query'&&b.hot;
        const color=dashed?'var(--hot)':a.shared?b.color:a.color;
        svg+=`<path class="pst-line" d="M${a.x} ${a.y}L${b.x} ${b.y}" stroke="${color}" opacity="${a.type==='previous'&&!historical?.48:.89}" stroke-width="${hot||dashed||a.type==='fresh'&&!historical?2.6:1.55}" ${dashed?'stroke-dasharray="6 5"':''}/>`;
      }
      for(const s of slots){
        const txt=range(keys,s.l,s.r),y=s.nodes[0].y-26;
        svg+=`<text class="pst-range" x="${s.x}" y="${y}">${txt}</text>`;
      }
      for(const n of points.values()){
        const versions=n.members.map(i=>'V'+byVersion[i].version).join('、');
        const filled=n.id&&(!n.shared&&(historical||n.index===1));
        svg+=`<g class="ds-node pst-node ${n.type}" data-pid="${n.id}" transform="translate(${n.x} ${n.y})" style="color:${n.color}"><title>${versions} · ${range(keys,n.l,n.r)} · ${n.id?'结点 #'+n.id:'空指针，不占结点'} · 计数 ${n.count}</title>${n.hot?'<circle r="22" fill="none" stroke="var(--hot)" stroke-width="2.5"/>':''}<circle r="16" stroke="currentColor" stroke-width="1.7" fill="${filled?'currentColor':'var(--bg)'}" ${!n.id?'stroke-dasharray="3 3"':''}/><text y="5" fill="${filled?'var(--bg)':'currentColor'}">${n.count}</text></g>`;
      }
      const currentVersion=versions.length-1,full=2*keys.length-1;
      const allocated=historical?steps[complete[currentVersion]].pst.total:p.total;
      const copied=historical?complete.slice(1).reduce((sum,i)=>sum+steps[i].second.nodes.length,0):0;
      const shared=[...points.values()].filter(n=>n.shared&&n.id).length;
      const summary=mode==='history'?`选中 ${picks.length} 个版本，共享 ${shared} 个实体结点。全部 ${currentVersion} 次插入实际分配 ${allocated} 个结点，逐版完整复制非空结点需 ${copied} 个，节省 ${copied?((copied-allocated)/copied*100).toFixed(1):0}%。`:mode==='query'?(p.phase==='cnt'?`左侧有 ${p.leftNew} − ${p.leftOld} = ${f.vars.c} 项，k = ${f.vars.k}，${f.vars.k<=f.vars.c?'进入左侧，排名不变':'进入右侧，k 改为 '+(f.vars.k-f.vars.c)}。`:p.phase==='leaf'?`A[${p.old+1}…${p.now}] 中第 ${p.rank} 小的值为 ${f.result}`:`当前排名 k = ${f.vars.k}`):`本次新建 ${p.added} 个 · 累计 ${p.total} 个 · 每个完整值域树有 ${full} 个位置`;
      const stageName=historical?'版本共享':mode==='query'?`V${p.now} − V${p.old}　${p.phase==='leaf'?'找到答案':'查询第 k 小'}`:p.now?`V${p.old} → V${p.now}　插入 ${p.all[p.now-1]}　${p.lo!=null?'第 '+(slots.find(s=>s.l===p.lo&&s.r===p.hi).depth+1)+' 层 · 值域 '+range(keys,p.lo,p.hi):'构建完成'}`:'V0　空树';
      box.innerHTML=`<div class="pst-scroll" tabindex="0">${svg}</svg></div><div class="pst-brief"><strong>${esc(stageName)}</strong><div>${esc(summary)}</div></div>`;
      const viewport=box.querySelector('.pst-scroll');viewport.scrollLeft=oldScroll??0;
      if(prev&&previousMap&&!historical){
        const groups=box.querySelectorAll('.pst-node');
        [...points.values()].forEach((n,i)=>{
          const prior=previousMap.get(`${n.slot}/${n.id}`)||[...previousMap.values()].find(m=>m.slot===n.slot);
          if(!prior)return;
          if(n.x!==prior.x||n.y!==prior.y||n.id!==prior.id)move(groups[i],[{transform:`translate(${prior.x}px,${prior.y}px)`,opacity:n.id===prior.id?1:.1},{transform:`translate(${n.x}px,${n.y}px)`,opacity:1}]);
          if(n.hot&&n.count!==prior.count)move(groups[i].querySelector('text'),[{transform:'scale(.7)'},{transform:'scale(1.35)'},{transform:'none'}]);
        });
        if(p.phase==='copy'||reverse)box.querySelectorAll('.pst-line').forEach((el,i)=>{
          const {a,b}=edges[i];if(!b.hot&&!a.hot)return;
          const len=el.getTotalLength();move(el,[{strokeDasharray:`0 ${len}`},{strokeDasharray:`${len} ${len}`}]);
        });
      }
      if(prev&&previousMap&&mode==='query'&&prev.pst.phase==='cnt'&&(p.lo!==prev.pst.lo||p.hi!==prev.pst.hi)){
        for(const n of points.values())if(n.hot){
          const a=[...previousMap.values()].find(m=>m.slot===key(prev.pst.lo,prev.pst.hi)&&m.members.includes(n.index));
          if(!a)continue;
          const dot=document.createElementNS('http://www.w3.org/2000/svg','circle');dot.setAttribute('r','6');dot.setAttribute('fill',n.color);dot.style.opacity=0;box.querySelector('svg').append(dot);
          move(dot,[a,n].map(point=>({transform:`translate(${point.x}px,${point.y}px)`,opacity:1})),.9);
        }
      }
      const hot=[...points.values()].find(n=>n.hot);
      if(hot && viewport.clientWidth && (hot.x<viewport.scrollLeft+30||hot.x>viewport.scrollLeft+viewport.clientWidth-30))viewport.scrollLeft=hot.x-viewport.clientWidth/2;
      previousMap=points;
    }
    return {setup,draw(f,prev,reverse){
      const lastOp=last?.op;last=f;const p=f.pst;
      if(mode!==p.mode || lastOp!==f.op || !prev){mode=p.mode;if(mode==='history'&&!selectedHistory)picks=[...new Set([p.old,p.now])].sort((a,b)=>a-b);}
      if(mode!=='history')selectedHistory=false;
      paint(f,prev,reverse);
    }};
  }
  window.persistentLab={create};
})();
