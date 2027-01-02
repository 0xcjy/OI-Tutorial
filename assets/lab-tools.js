(() => {
  'use strict';
  const pairs={dsu:['plain-dsu'],bfs:['dfs'],dfs:['bfs'],prim:['kruskal'],kruskal:['prim'],dijkstra:['bellman-ford'],'bellman-ford':['dijkstra'],fenwick:['segment-tree'],'segment-tree':['fenwick'],treap:['splay'],splay:['treap']};
  function create({root,get,esc,item,labs,state,seek,pause,setSpeed,restore,trace,move}) {
    const tools=document.createElement('div');tools.className='lab-tools';
    const sorts=labs.filter(x=>x.group==='排序').map(x=>x.id);
    const options=sorts.includes(item.id)?sorts.filter(x=>x!==item.id):pairs[item.id]||[];
    const title=id=>id==='plain-dsu'?'按大小合并（不压缩）':labs.find(x=>x.id===id).title;
    const btn=(k,t)=>`<button type="button" data-tool="${k}">${t}</button>`;
    tools.innerHTML=`${btn('share','分享此步')}${btn('teach','课堂模式')}${btn('quiz','预测下一步')}${options.length?btn('compare','算法对比'):''}<span role="status"></span>`;
    get('.lab-intro').after(tools);
    const toolbar=document.createElement('div');toolbar.className='teach-bar';toolbar.hidden=true;
    toolbar.innerHTML=`${btn('code','隐藏代码')}${btn('laser','激光笔')}${btn('pen','画笔')}${btn('arrow','箭头')}${btn('erase','清除标注')}${btn('exit','退出课堂')}`;
    tools.after(toolbar);
    const canvas=document.createElement('canvas');canvas.className='draw-layer';canvas.hidden=true;root.append(canvas);
    const timeline=document.createElement('div');timeline.className='lab-timeline';
    timeline.innerHTML=`${btn('prevOp','上一轮')}<select aria-label="跳转到关键步骤"></select>${btn('nextOp','下一轮')}`;
    get('.lab-buttons').after(timeline);
    const tool=k=>get(`[data-tool="${k}"]`),status=tools.querySelector('span');
    const challenge=document.createElement('div');challenge.className='lab-challenge';challenge.hidden=true;
    get('.lab-player').after(challenge);
    const compare=document.createElement('div');compare.className='lab-compare';compare.hidden=true;
    get('.lab-layout').before(compare);
    let other,track,marks=[],markAt=-1,mode='',origin=null,ink,teaching=false;
    function init(){
      const raw=location.hash.split('?')[1];
      if(raw){
        try{
          if(raw.length>24000)throw Error();
          const d=JSON.parse(decodeURIComponent(raw));
          if(!Number.isInteger(d.step)||!Number.isInteger(d.speed)||d.speed<0||d.speed>5||!restore(d.input))throw Error();
          seek(d.step);setSpeed(d.speed);status.textContent='已恢复分享的数据与步骤';
        }catch{status.textContent='分享数据不适用，请检查链接。';}
      }
      update();
    }
    tool('share').onclick=async()=>{
      pause();const {at,speed,data}=state();
      const url=location.href.split('#')[0]+'#'+item.id+'?'+encodeURIComponent(JSON.stringify({step:at,speed,input:data}));
      try{await navigator.clipboard.writeText(url);status.textContent='已复制链接，包含当前数据与步骤';}
      catch{prompt('复制这个链接',url);}
    };
    function update(){
      const {frames,at}=state();
      if(!frames?.length)return;
      if(track!==frames){
        track=frames;other=null;compare.hidden=true;marks=[];
        frames.forEach((f,i)=>{if(!i||i===frames.length-1||(item.structure?f.op!==frames[i-1].op||f.pst?.now!==frames[i-1].pst?.now:f.key))marks.push(i);});
        timeline.querySelector('select').innerHTML=marks.map(i=>`<option value="${i}">${i} · ${i===0?'初始化':i===frames.length-1?'完成':frames[i].pst?.mode==='build'?'V'+frames[i].pst.now+' · ':item.structure?'操作 '+frames[i].op+' · ':''}${esc(frames[i].text.slice(0,24))}</option>`).join('');
      }
      markAt=marks.findLastIndex(i=>i<=at);
      timeline.querySelector('select').selectedIndex=markAt;
      tool('prevOp').disabled=at===0;tool('nextOp').disabled=at===frames.length-1;
      challenge.hidden=true;
      if(other)compareDraw();
      tool('quiz').disabled=at>=frames.length-1;
    }
    timeline.querySelector('select').onchange=e=>seek(+e.target.value);
    tool('prevOp').onclick=()=>seek(marks.findLast(i=>i<state().at)??0);
    tool('nextOp').onclick=()=>seek(marks[markAt+1]??track.length-1);
    tool('quiz').onclick=()=>{
      pause();const {frames,at}=state();const f=frames[at+1];if(!f)return;
      const label={step:'执行语句',compare:'比较',write:'写入',swap:'交换',end:'完成',start:'初始化'};
      const number=item.graph?(f.v??f.u):item.structure?f.active?.[0]:f.active?.[0];
      const choices=item.dp?[]:item.graph?Array.from({length:state().data.g.n},(_,i)=>i+1):item.structure?frames[at].nodes.map(n=>n.id):frames[at].a.map((_,i)=>i);
      const useIndex=choices.includes(number)&&choices.length>1&&!item.structure;
      const correct=useIndex?String(number):String(f.line);
      const answers=[...new Set([correct,...(useIndex?choices:frames.map(x=>x.line)).map(String).filter(x=>x!==correct)])].slice(0,4).sort((a,b)=>+a-+b);
      challenge.hidden=false;
      challenge.innerHTML=`<strong>${useIndex?item.graph?'下一步访问的目标点（没有目标时取当前点）是？':'下一步首先高亮哪个下标？':'下一步高亮哪一行 C++ 代码？'}</strong><div>${answers.map(x=>`<button>${esc(x)}</button>`).join('')}</div><p></p>`;
      challenge.querySelectorAll('button').forEach(b=>b.onclick=()=>{
        const ok=b.textContent===correct;
        challenge.querySelector('p').textContent=(ok?'答对了！':`正确答案是 ${correct}。`)+f.text;
        challenge.querySelectorAll('button').forEach(x=>x.disabled=true);
        const next=document.createElement('button');next.textContent='验证下一步';next.onclick=()=>seek(at+1);challenge.append(next);
      });
    };
    function compareInput(id,data){
      if(item.graph){if(id==='dijkstra'&&data.g.edges.some(e=>e[2]<0))throw Error('Dijkstra 不接受负边权。');return data.g;}
      if(item.structure){
        const copy=structuredClone(data);
        if(id==='splay')copy.ops=copy.ops.filter(line=>!/^\s*(split|merge)\b/.test(line));
        if(['fenwick','segment-tree'].includes(id)){
          const a=data.initial.trim().split(/\s+/).map(Number);
          copy.ops=data.ops.map(line=>{
            const [op,x,y]=line.split(/\s+/);const i=+x-1;
            if(op==='prefix'){if(+x===0)throw Error('空前缀没有对应的非空区间。');return `sum 1 ${x}`;}
            if(op==='add'){a[i]+=+y;return `set ${x} ${a[i]}`;}
            if(op==='set'){const d=+y-a[i];a[i]=+y;return `add ${x} ${d}`;}
            return line;
          });
        }
        return copy;
      }
      return data.a;
    }
    function compareStart(id){
      try{
        const {data}=state(),algo=id==='plain-dsu'?{...item,title:title(id),plain:true}:labs.find(x=>x.id===id),input=compareInput(id,data);
        let frames=[];
        if(item.structure)frames=window.structureLab.trace(algo,input);
        else if(item.graph){const stats={compare:0,write:0};window.labAlgorithms[id].run(input,{},f=>{if(Object.hasOwn(stats,f.action))stats[f.action]++;frames.push(structuredClone({stats,...f}));});}
        else frames=trace(algo,input,{});
        other={frames,algo};compare.hidden=false;status.textContent='';
        compare.innerHTML=`<div class="compare-head"><strong>同步对比</strong><select aria-label="对比算法">${options.map(x=>`<option value="${x}">${title(x)}</option>`).join('')}</select>${btn('stopCompare','关闭对比')}</div><div class="compare-panes"><div></div><div></div></div><small>按各自总步数的相同比例同步，使用下方播放器控制。统计按演示步骤计。${id==='splay'?'Splay 跳过 Treap 特有的 split 与 merge。':''}</small>`;
        const select=compare.querySelector('select');select.value=id;select.onchange=()=>compareStart(select.value);
        tool('stopCompare').onclick=()=>{compare.hidden=true;other=null;};compareDraw();
      }catch(e){other=null;compare.hidden=true;status.textContent='当前数据无法对比。'+e.message;}
    }
    if(options.length)tool('compare').onclick=()=>{pause();compareStart(options[0]);};
    function compareDraw(){
      const {at,frames,data}=state();
      [...compare.querySelector('.compare-panes').children].forEach((pane,j)=>{
        const list=j?other.frames:frames, i=j?Math.round(at*(list.length-1)/Math.max(1,frames.length-1)):at;
        const f=list[i],stats=f.stats,algo=j?other.algo:item;
        pane.innerHTML=`<strong>${algo.title} · ${i}/${list.length-1}</strong><div class="comp-viz"></div><small>比较 ${stats.compare}　交换 ${stats.swap||0}　写入 ${stats.write}</small><p>${esc(f.text)}</p>`;
        const viz=pane.querySelector('.comp-viz');
        if(item.structure)window.structureLab.render(viz,f,null,{item:algo,esc,move});
        else if(item.graph){
          const {pts,g}=data;
          viz.innerHTML=`<svg viewBox="0 0 640 360">${g.edges.map(([a,b,w],k)=>`<path d="M${pts[a-1]} L${pts[b-1]}" stroke="${f.edge===k?'var(--hot)':f.chosen?.includes(k)?'var(--green)':'var(--edge)'}" stroke-width="6"/>`).join('')}${pts.map(([x,y],k)=>`<circle cx="${x}" cy="${y}" r="25" stroke="var(--dim)" fill="${[f.u,f.v].includes(k+1)?'var(--hotbg)':f.done?.includes(k+1)?'var(--mint)':'var(--bg)'}"/><text x="${x}" y="${y+9}" text-anchor="middle" font-size="26" fill="var(--title)">${k+1}</text>`).join('')}</svg>`;
        }else viz.innerHTML=`<div class="comp-array">${f.a.map((v,k)=>`<span style="height:${20+65*(v-Math.min(...f.a))/(Math.max(...f.a)-Math.min(...f.a)||1)}%;background:${f.active.includes(k)?'var(--hot)':'var(--bar)'}">${v}</span>`).join('')}</div>`;
      });
    }
    const laser=document.createElement('span');
    laser.className='laser-dot';laser.hidden=true;laser.setAttribute('aria-hidden','true');root.append(laser);
    const context=canvas.getContext('2d');
    function drawMode(next){laser.hidden=true;mode=next;canvas.hidden=false;canvas.style.pointerEvents=mode?'auto':'none';origin=null;for(const k of ['laser','pen','arrow'])tool(k).setAttribute('aria-pressed',mode===k);}
    function resize(){if(!teaching)return;canvas.width=innerWidth;canvas.height=innerHeight;context.lineCap='round';context.lineWidth=4;context.strokeStyle='#ed5736';}
    function teach(on){
      teaching=on;root.classList.toggle('teaching',on);toolbar.hidden=!on;tools.hidden=on;drawMode('');
      if(on){root.scrollTop=0;resize();}else root.classList.remove('hide-code');
      canvas.hidden=!on;tool('code').textContent='隐藏代码';
    }
    tool('teach').onclick=()=>teach(true);tool('exit').onclick=()=>teach(false);
    tool('code').onclick=()=>{tool('code').textContent=root.classList.toggle('hide-code')?'显示代码':'隐藏代码';};
    for(const k of ['laser','pen','arrow'])tool(k).onclick=()=>drawMode(mode===k?'':k);
    tool('erase').onclick=()=>{laser.hidden=true;context.clearRect(0,0,canvas.width,canvas.height);};
    canvas.onpointerleave=()=>laser.hidden=true;
    canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);origin=[e.clientX,e.clientY];if(mode==='arrow')ink=context.getImageData(0,0,canvas.width,canvas.height);};
    canvas.onpointermove=e=>{
      const {clientX:x,clientY:y}=e;
      if(mode==='laser'){laser.style.left=x+'px';laser.style.top=y+'px';laser.hidden=false;return;}
      if(!origin)return;
      if(mode==='arrow')context.putImageData(ink,0,0);
      context.beginPath();context.moveTo(...origin);context.lineTo(x,y);
      if(mode==='arrow'){
        const angle=Math.atan2(y-origin[1],x-origin[0]);
        for(const d of [-.55,.55]){context.moveTo(x,y);context.lineTo(x-18*Math.cos(angle+d),y-18*Math.sin(angle+d));}
      }else origin=[x,y];
      context.stroke();
    };
    canvas.onpointercancel=canvas.onpointerup=e=>{origin=null;if(e.pointerType!=='mouse')laser.hidden=true;};
    const escape=e=>{if(e.key==='Escape'&&teaching)teach(false);};
    window.addEventListener('resize',resize);window.addEventListener('keydown',escape);
    return {init,update,close(){teach(false);window.removeEventListener('resize',resize);window.removeEventListener('keydown',escape);}};
  }
  window.labTools=create;
})();
