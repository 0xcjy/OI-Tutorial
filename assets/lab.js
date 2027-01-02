(() => {
  'use strict';
  const root = document.querySelector('#lab-root');
  const get = s => root.querySelector(s);
  const labs = JSON.parse(document.querySelector('#lab-list').textContent);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let preference='system';
  try { preference=localStorage.getItem('oiLabMotion') || 'system'; } catch {}
  const motionOff=()=>preference==='system'?reduced.matches:preference==='off';
  function updateMotion() {
    root.classList.toggle('no-motion',motionOff());
    const panel=get('.motion-panel');
    if (!panel) return;
    const off=motionOff();
    panel.querySelector('span').textContent=off ? (preference==='system'?'系统设置已减少动态效果，当前仅切换步骤。':'当前仅切换步骤。') : '连续动画已开启，点击 ▶ 或按空格播放。';
    panel.querySelector('button').textContent=off?'开启连续动画':'关闭动效';
    panel.querySelector('[data-auto]').hidden=preference==='system';
  }
  function changeMotion(mode) {
    preference=mode;
    try { localStorage.setItem('oiLabMotion',mode); } catch {}
    if(current) seek(at);
    updateMotion();
  }
  reduced.addEventListener('change',()=>{ if(preference==='system') changeMotion('system'); });
  const esc = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
  const sorted = id => ['binary-search','two-pointers'].includes(id);
  const asc = (a,b) => a-b;
  const colors = ['#078568','#486dc9','#a46419','#884bb1','#1978a6','#b24f63'];
  const samples = [[7,3,8,2,6,5,1,4],[6,4,8,3,1,7,2,5],[2,6,8,3,5,1,7,4],[5,2,8,4,1,7,3,6],[7,4,6,2,8,3,5,1],[4,8,2,7,5,3,6,1],[1,3,4,4,7,9,11,15],[1,2,4,5,7,9,12,16],[3,5,-2,6,1,4,-3,2],[4,2,7,3,6,8,1,5]];
  const speeds = [0.25,0.5,1,1.5,2,4];
  const icons = {first:'M5 4v16M19 5l-10 7 10 7z',back:'M15 5l-7 7 7 7',play:'M6 4v16l13-8z',pause:'M8 5v14M16 5v14',next:'M9 5l7 7-7 7',last:'M19 4v16M5 5l10 7-10 7z',full:'M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6',search:'M18 18l4 4M18 10A8 8 0 1 1 2 10a8 8 0 1 1 16 0',round:'M4 6l6 6-6 6m9-12 6 6-6 6'};
  const icon = id => `<svg width="19" height="19" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="${icons[id]}"/></svg>`;
  const control = (id,label) => `<button type="button" data-act="${id}" aria-label="${label}" title="${label}">${icon(id)}</button>`;
  let tools, structure, data, graph, at, frames, current, speed = 2, group = '全部', query = '';
  const button = id => get(`[data-act="${id}"]`);
  const classic = item => samples[labs.indexOf(item)].slice();
  function trace(item, values, params) {
    const a = values.slice(), steps = [], stats = {compare:0,swap:0,write:0};
    window.labAlgorithms[item.id].run(a, params, state => {
      if (Object.hasOwn(stats,state.action)) ++stats[state.action];
      steps.push(structuredClone({a, stats, active:[], done:[], ...state}));
    });
    return steps;
  }
  function thumbnail(f) {
    return `<svg viewBox="0 0 260 108" aria-hidden="true">${f.a.map((v,i) => {
      const x = 15+i*30, h = (v+4)*72/(Math.max(...f.a)+4);
      const active = f.active.includes(i);
      return `<rect x="${x}" y="${89-h}" width="20" height="${h}" rx="4" fill="currentColor" opacity="${active ? 1 : f.done.includes(i) ? .75 : .28}"/>${active ? `<path d="M${x+5} 101l5-6 5 6z" fill="currentColor"/>` : ''}`;
    }).join('')}</svg>`;
  }
  function gallery() {
    document.title = '动画广场 · OI-Tutorial';
    const groups = ['全部', ...new Set(labs.map(x=>x.group))];
    root.innerHTML = `<div class="lab-head"><div><small>OI-Tutorial / 算法可视化</small><h1>动画广场</h1><p>输入数据、绘制图形，逐步观察算法怎样得到答案。</p></div><label class="lab-search">${icon('search')}<input type="search" aria-label="搜索动画" placeholder="搜索动画，如归并、Dijkstra"></label></div>
      <div class="lab-groups">${groups.map(g=>`<button data-group="${g}">${g}</button>`).join('')}<span role="status"></span></div><div class="lab-cards"></div><p id="lab-none" hidden>没有匹配的动画。试试其他关键词或切换到全部分类。</p>`;
    const field = get('input');
    field.value = query;
    for (const [i,item] of labs.entries()) {
      const record = item.dp||item.graph||item.structure ? [] : trace(item,classic(item),{l:1,r:5,target:item.id==='binary-search'?4:14});
      const start = Math.max(0, record.findIndex(s=>s.active.length));
      const card = document.createElement('a');
      card.href = '#'+item.id;
      card.style.setProperty('--accent',colors[i%6]);
      card.innerHTML = `<div class="mini">${item.dp ? window.dpView.preview(item.id) : item.structure ? window.structureLab.preview(item.id) : item.graph ? window.graphLab.preview(item.id) : thumbnail(record[start])}</div><div class="lab-caption"><small>${item.group} · ${item.id.replaceAll('-',' ')}</small><strong>${item.title} ${icon('play')}</strong><p>${item.desc}</p></div>`;
      if (item.dp||item.graph||item.structure) { get('.lab-cards').append(card); continue; }
      let preview;
      card.onmouseenter = () => {
        if (motionOff()) return;
        let k=start;
        const rects=card.querySelectorAll('rect');
        const advance=()=>{
          if (!card.isConnected || ++k >= Math.min(record.length,start+18)) return;
          const f=record[k];
          for (const [j,rect] of rects.entries()) {
            const index=f.ids?f.ids.indexOf(record[start].ids[j]):j;
            const active=f.active.includes(index);
            rect.style.transform=`translate(${30*(index-j)}px,${active?-7:0}px)`;
            rect.style.opacity=active?1:f.done.includes(index)?.78:.3;
          }
          preview=setTimeout(advance,f.action==='swap'?620:350);
        };
        card.querySelectorAll('.mini path').forEach(p=>p.remove());
        advance();
      };
      card.onmouseleave = () => { clearTimeout(preview); card.firstElementChild.innerHTML=thumbnail(record[start]); };
      get('.lab-cards').append(card);
    }
    function filter() {
      let count = 0;
      root.querySelectorAll('[data-group]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.group===group));
      [...get('.lab-cards').children].forEach((el,i)=>{
        const item = labs[i];
        el.hidden = (group!=='全部' && item.group!==group) || ![item.title,item.id,item.desc,item.group].join(' ').replaceAll('-',' ').includes(query.trim().toLowerCase().replaceAll('-',' '));
        if (!el.hidden) ++count;
      });
      get('[role=status]').textContent = `${count} 个动画`;
      get('#lab-none').hidden = !!count;
    }
    field.oninput = () => { query=field.value; filter(); };
    root.querySelectorAll('[data-group]').forEach(b=>b.onclick=()=>{ group=b.dataset.group; filter(); });
    filter();
  }
  function editor(item) {
    const params = sorted(item.id) ? ['target'] : item.id==='prefix-sum' ? ['l','r'] : [];
    const code = (item.dp?window.dpLabs:item.structure?window.structures:window.labAlgorithms)[item.id].code;
    const labels = {target:'目标值',l:'左端 l',r:'右端 r'};
    document.title = `${item.title} · 动画广场 · OI-Tutorial`;
    root.innerHTML = `<div class="lab-title"><a href="#">← 动画广场</a><a href="${item.lesson}.html">阅读相关教程 ↗</a>${control('full','全屏演示 (F)')}</div>
      <div class="lab-intro"><h1>${item.title}</h1><p>${item.desc}</p></div>
      <form id="lab-input" novalidate>
        <div class="lab-fields"><label>数组${sorted(item.id)?'（升序，允许重复）':''}<input name="a" autocomplete="off" maxlength="320" required></label>
        ${params.map(k=>`<label>${labels[k]}<input name="${k}" inputmode="numeric" maxlength="6" required></label>`).join('')}<button class="primary">载入数据</button></div>
        <div class="lab-presets"><button type="button" data-sample="normal">经典样例</button><button type="button" data-sample="random">随机生成</button><button type="button" data-sample="equal">全相等</button>${sorted(item.id)?'':'<button type="button" data-sample="reverse">逆序</button>'}<span>1–24 个整数，范围 −999 到 999，用空格或逗号分隔。下标从 0 开始。</span></div><div role="alert"></div>
      </form>
      <div class="lab-layout"><div class="lab-stage"><div class="lab-top"><strong>执行过程</strong><div id="lab-stats"></div></div>
      <div class="lab-scroll" tabindex="0" aria-label="数组与辅助结构，可横向滚动"><div id="lab-visual"><div id="lab-tree"></div><div id="lab-bars"></div><div id="lab-aux"></div></div></div>
      <div class="lab-legend"><span>当前操作</span><span>已确定</span><span>区间外</span></div><div id="lab-vars"></div>
      <div class="lab-note" aria-live="polite"><strong></strong><div></div></div>
      <div class="lab-player"><div class="motion-panel"><span role="status"></span><button type="button" data-motion></button><button type="button" data-auto>跟随系统</button></div><div class="lab-progress"><input type="range" min="0" step="1" aria-label="执行进度"><output></output></div>
      <div class="lab-buttons">${control('first','回到开始 (Home)')}${control('back','上一步 (←)')}${control('play','播放 (空格)')}${control('next','下一步 (→)')}${control('last','跳到结尾 (End)')}${control('round','下一轮或关键步骤')}<select aria-label="播放速度">${speeds.map(x=>`<option>${x}×</option>`).join('')}</select></div></div></div>
      <div class="lab-source"><div class="lab-top"><strong>C++ 核心代码</strong><button type="button" id="lab-copy">复制代码</button></div><div class="lab-lines" tabindex="0">${code.split('\n').map((s,i)=>`<div><i>${i+1}</i>${esc(s).replace(/\b(int|void|ll|for|while|return|if|else|bool|break|auto|const|using|namespace|vector|true|false)\b/g,'<b>$1</b>')}</div>`).join('')}</div></div></div>
      <details class="lab-help"><summary>键盘操作和统计说明</summary><p>空格播放或暂停，← / → 单步，↑ / ↓ 调速，Home / End 跳到首尾，F 全屏。双箭头跳到下一轮或关键步骤。输入框内使用原有编辑按键。</p><p>统计按演示中标出的比较、交换和写入步骤计数。浅色柱表示当前处理区间之外的元素，柱下数字为下标。负数向零线下方延伸。修改后点「载入数据」重新开始。</p></details>`;
    root.dataset.algo=item.id;
    const toggle=document.createElement('button');toggle.type='button';toggle.className='canvas-toggle';
    const wide=item.dp||item.id==='persistent-segment'||item.id==='hld'||item.id==='virtual-tree';
    function expand(value){root.classList.toggle('canvas-wide',value);toggle.textContent=value?'显示代码':'放大画布';toggle.setAttribute('aria-pressed',value);}
    expand(wide);toggle.onclick=()=>{expand(!root.classList.contains('canvas-wide'));if(frames?.length)seek(at);};
    get('.lab-title').insertBefore(toggle,button('full'));
    get('.lab-top').after(get('.lab-player'));
    const form = get('form'), field = name => form.elements.namedItem(name);
    function load() {
      pause();
      const raw = field('a').value.trim(), parts = raw.split(/\s*[,，]\s*|\s+/), a = parts.map(Number);
      const fail = msg => { get('[role=alert]').textContent=msg+' 当前演示仍使用上一次成功载入的数据。'; };
      if (!raw || parts.length>24 || parts.some(v=>!/^[-+]?\d+$/.test(v)||Math.abs(Number(v))>999)) return fail('请输入 1 到 24 个 −999 至 999 的整数。');
      if (sorted(item.id) && a.some((v,i)=>i && v<a[i-1])) return fail('请按从小到大的顺序输入数组，允许相等。');
      const p = {};
      for (const k of params) {
        if (!/^[-+]?\d+$/.test(field(k).value.trim())) return fail(`${labels[k]} 必须是整数。`);
        p[k]=Number(field(k).value);
      }
      if (p.l!==undefined && !(0<=p.l && p.l<=p.r && p.r<a.length)) return fail(`闭区间需满足 0 ≤ l ≤ r ≤ ${a.length-1}。`);
      get('[role=alert]').textContent='';
      data={a,p};frames=trace(item,a,p);
      get('input[type=range]').max=frames.length-1;
      get('#lab-bars').replaceChildren();
      get('.lab-scroll').scrollLeft=0;
      at=-1;
      draw(0);
    }
    function sample(type) {
      let a = classic(item);
      if (type==='random') a=Array.from({length:8},()=>Math.floor(Math.random()*31)-8);
      if (type==='equal') a.fill(5);
      if (type==='reverse') a.sort((x,y)=>y-x);
      if (sorted(item.id)) a.sort(asc);
      field('a').value=a.join(' ');
      if (params.includes('target')) field('target').value=item.id==='binary-search'?a[3]:a[1]+a[6];
      if (params.includes('l')) { field('l').value=1; field('r').value=5; }
      load();
    }
    form.onsubmit=e=>{e.preventDefault();load();};
    form.oninput=()=>{pause();get('[role=alert]').textContent='数据已修改，请点「载入数据」更新演示。';};
    root.querySelectorAll('[data-sample]').forEach(b=>b.onclick=()=>sample(b.dataset.sample));
    get('#lab-copy').onclick=async e=>{
      const b=e.currentTarget;
      try { await navigator.clipboard.writeText(code); b.textContent='已复制'; }
      catch { const t=document.createElement('textarea');t.value=code;root.append(t);t.select();b.textContent=document.execCommand('copy')?'已复制':'复制失败';t.remove(); }
      setTimeout(()=>b.textContent='复制代码',1500);
    };
    get('input[type=range]').oninput=e=>seek(+e.target.value);
    get('.lab-player select').selectedIndex=speed;
    get('.lab-player select').onchange=e=>setSpeed(e.target.selectedIndex);
    root.querySelectorAll('[data-act]').forEach(b=>b.onclick=()=>{ action(b.dataset.act);b.blur(); });
    get('[data-motion]').onclick=()=>changeMotion(motionOff()?'on':'off');
    get('[data-auto]').onclick=()=>changeMotion('system');
    if (item.structure||item.dp) {
      structure=(item.dp?window.dpView:window.structureLab).create({item,root,get,esc,move,pause,settle,seek,action,replace(steps,start){
        pause();settle();frames=steps;at=-1;
        get('input[type=range]').max=steps.length-1;
        button('play').disabled=steps.length<2;draw(start);
      }});
      structure.start();
    } else if (item.graph) {
      graph=window.graphLab.create({item,root,get,esc,move,pause,settle,load(g,valid){
        pause();settle();at=-1;
        const stats={compare:0,write:0};frames=[];
        if(valid) window.labAlgorithms[item.id].run(g,{},state=>{
          if(Object.hasOwn(stats,state.action)) ++stats[state.action];
          frames.push(structuredClone({stats,done:[],...state}));
        });
        else frames.push({stats,action:'start',line:1,vars:{},text:'请先完成图的编辑，再开始播放。'});
        get('input[type=range]').max=frames.length-1;
        button('play').disabled=!valid;
        draw(0);
      }});
      graph.start();
    } else sample('normal');
    tools=window.labTools({root,get,esc,item,labs,seek,action,pause,setSpeed,trace,move,
      state:()=>({at,frames,speed,playing,data:structure?structure.snapshot():graph?graph.snapshot():data}),
      restore(d){
        if(structure)return structure.restore(d);
        if(graph)return graph.restore(d);
        if(!Array.isArray(d.a)||d.a.length>24||!d.a.every(Number.isInteger))return false;
        field('a').value=d.a.join(' ');for(const k of params)field(k).value=d.p[k];load();return !get('[role=alert]').textContent;
      }});
    tools.init();
  }
  // 每个动作都有独立的时间线。暂停、改变速度和单步都作用于这组动画。
  let motions=[], clock=null, playing=false, duration=0;
  function move(el, keyframes, fraction=1, delay=0) {
    if (!el || !duration || motionOff()) return;
    const anim=el.animate(keyframes,{duration:duration*fraction,delay:duration*delay,
      fill:'backwards',easing:'cubic-bezier(.42,0,.58,1)'});
    anim.playbackRate=speeds[speed];
    motions.push(anim);
  }
  function travel(el, dx, dy, arc=0, fraction=1, delay=0) {
    if (!dx && !dy) return;
    const path=Array.from({length:17},(_,i)=>{
      const t=i/16;
      return {transform:`translate(${dx*(1-t)}px,${dy*(1-t)+4*arc*t*(1-t)}px)`};
    });
    move(el,path,fraction,delay);
  }
  function settle() {
    if (clock) clock.onfinish=null;
    for (const a of motions) a.cancel();
    clock=null; motions=[];
    get('#lab-visual')?.querySelectorAll('.flight').forEach(el=>el.remove());
  }
  function fly(from,to,value,delay=0,part=.78) {
    if (!from || !to || !duration || motionOff()) return;
    const visual=get('#lab-visual'), rect=visual.getBoundingClientRect();
    const [a,b]=[from,to].map(el=>el.getBoundingClientRect());
    const token=document.createElement('span');
    token.className='flight';token.textContent=value;
    token.setAttribute('aria-hidden','true');
    const x=b.left+b.width/2,y=b.top+b.height/2;
    token.style.cssText=`left:${x-rect.left}px;top:${y-rect.top}px`;
    visual.append(token);
    const dx=a.left+a.width/2-x,dy=a.top+a.height/2-y;
    move(token,Array.from({length:17},(_,i)=>{
      const t=i/16;
      return {opacity:Math.min(1,t*8,(1-t)*8),transform:`translate(-50%,-50%) translate(${dx*(1-t)}px,${dy*(1-t)-80*t*(1-t)}px)`};
    }),part,delay);
    move(to,[{opacity:.12},{opacity:.12,offset:.72},{opacity:1}],part,delay);
  }
  function heap(f,prev) {
    const box=get('#lab-tree');
    if(current.id!=='heap-sort') return;
    const n=f.a.length, size=n-f.done.length;
    const rows=Math.floor(Math.log2(n))+1,w=Math.max(340,2**(rows-1)*48);
    const pts=f.a.map((_,i)=>{
      const d=Math.floor(Math.log2(i+1));
      return [w*((i+1.5)/2**d-1),24+52*d];
    });
    box.innerHTML=`<svg viewBox="0 0 ${w} ${rows*52}" style="max-width:${w}px" role="img" aria-label="堆内 ${size} 项，浅色为已出堆的位置">`+pts.map(([x,y],i)=>i?`<path opacity="${i<size?1:.2}" stroke="var(--dim)" d="M${pts[(i-1)>>1]} L${x},${y}"/>`:'').join('')+pts.map(([x,y],i)=>`<g transform="translate(${x},${y})"><g class="heap-node" opacity="${i<size?1:.26}"><circle r="20" fill="${f.active.includes(i)?'var(--hotbg)':'var(--mint)'}" stroke="${f.active.includes(i)?'var(--hot)':'var(--green)'}"/><text text-anchor="middle" y="5" fill="currentColor" font-size="14">${f.a[i]}</text></g></g>`).join('')+'</svg>';
    box.querySelectorAll('.heap-node').forEach((el,i)=>{
      const j=prev?.ids.indexOf(f.ids[i])??i;
      if (j!==i) travel(el,pts[j][0]-pts[i][0],pts[j][1]-pts[i][1],j>i?-18:18);
      else if(f.active.includes(i)) move(el,[{transform:'scale(1)'},{transform:'scale(1.13)'},{transform:'scale(1)'}]);
    });
  }
  function pointers(f) {
    const id=current.id, {l,r,i,j,p,u,v,mid}=f.vars;
    if (f.action==='end') return {};
    switch(id) {
      case 'binary-search': return l<=r?{l,mid,r}:{};
      case 'two-pointers': return {l,r};
      case 'quick-sort': return {p,j,...(p!==undefined?{'基准':f.line<10?r:p}:{})};
      case 'selection-sort': return {i,p,j};
      case 'insertion-sort': return {j};
      case 'bubble-sort': return {i,r};
      case 'merge-sort': return i===undefined?{mid}:{i:i<=mid?i:null,j:j<=r?j:null};
      case 'heap-sort': return {u,v,i,r};
      case 'prefix-sum': return {i,l,r};
      default: return {i,top:f.vars.top};
    }
  }
  function guides(f,prev,bars) {
    const n=f.a.length, unit=bars.clientWidth/n;
    const [lo,hi]=f.range||[0,n-1], [oldL,oldR]=prev?.range||[0,n-1];
    const band=get('.lab-band');
    const bounds=(l,r)=>({left:`${100*l/n}%`,width:`${100*(r-l+1)/n}%`});
    Object.assign(band.style,bounds(lo,hi));
    band.hidden=!f.range;
    if(f.range)move(band,[bounds(oldL,oldR),bounds(lo,hi)]);
    const labels=new Map(), before=prev?pointers(prev):{};
    for(const [name,index] of Object.entries(pointers(f))) {
      if(!Number.isInteger(index)||index<0||index>=n)continue;
      if(!labels.has(index))labels.set(index,[]);
      labels.get(index).push(name);
    }
    const track=get('.lab-pointers');track.replaceChildren();
    for(const [i,names] of labels){
      const label=document.createElement('b');label.textContent=names.join('·');
      label.style.left=`${100*(i+.5)/n}%`;track.append(label);
      const origin=names.map(k=>before[k]).find(x=>Number.isInteger(x)&&x!==i);
      if(origin!==undefined)travel(label,(origin-i)*unit,0,-6);
      else if(!names.some(k=>before[k]===i))move(label,[{opacity:0,transform:'translateY(-9px)'},{opacity:1,transform:'none'}],.55);
    }
    const focus=get('.lab-focus');
    if(!f.active.length){focus.hidden=true;return;}
    const span=a=>bounds(Math.min(...a),Math.max(...a));
    focus.hidden=false;Object.assign(focus.style,span(f.active));
    move(focus,[prev?.active.length?span(prev.active):{...span(f.active),opacity:0},span(f.active)],.72);
  }
  function plot(f,prev,reverse) {
    const bars=get('#lab-bars'),n=f.a.length;
    get('#lab-visual').style.minWidth=Math.max(n*47,(f.aux?.length||0)*47,current.id==='heap-sort'?Math.max(340,2**Math.floor(Math.log2(n))*48):0)+'px';
    heap(f,prev);
    const min=Math.min(0,...f.a),max=Math.max(0,...f.a),unit=126/(max-min||1),base=39+max*unit;
    bars.style.setProperty('--base',base+'px');
    if (!bars.children.length) {
      bars.innerHTML='<div class="lab-band"></div><div class="lab-focus"></div><div class="lab-pointers"></div>'+f.a.map((_,i)=>`<div class="lab-col"><span></span><b></b></div><small style="left:${100*i/n}%;width:${100/n}%">${i}</small>`).join('');
    }
    const cols=bars.querySelectorAll('.lab-col'),col=i=>cols[f.ids?.[i]??i];
    guides(f,prev,bars);
    const copying=current.id==='merge-sort' && (reverse?prev:f)?.line===13;
    for(let i=0;i<n;++i){
      const el=col(i),v=f.a[i],h=Math.max(3,Math.abs(v)*unit);
      const j=prev?.ids?.indexOf(f.ids[i])??i;
      el.className='lab-col '+(f.active.includes(i)?'hot':f.done.includes(i)?'done':f.range && (i<f.range[0]||i>f.range[1])?'away':'');
      el.style.cssText=`left:${100*i/n}%;width:${100/n}%;--y:${v<0?base:base-h}px;--h:${h}px;--label:${v<0?base+h+2:base-h-24}px`;
      el.children[1].textContent=v;
      if(j!==i&&!copying){
        el.style.zIndex=j>i?3:2;
        // 两条通道分别经过零线上下，交叉时缩短柱身，数值标签始终分离。
        const dx=(j-i)*bars.clientWidth/n;
        const upper=j>i, y=v<0?base:base-h, label=v<0?base+h+2:base-h-24;
        const lane=upper?51:126;
        move(el,[{transform:`translateX(${dx}px)`},{transform:`translateX(${dx}px)`,offset:.22},
          {transform:'none',offset:.8},{transform:'none'}]);
        const mid={top:`${lane}px`,height:'30px',background:upper?'var(--green)':'var(--hot)'};
        move(el.firstElementChild,[{top:y+'px',height:h+'px'},{...mid,offset:.26},{...mid,offset:.76},{top:y+'px',height:h+'px'}]);
        const num={top:`${lane+5}px`,color:'var(--bg)',textShadow:'none'};
        move(el.children[1],[{top:label+'px'},{...num,offset:.26},{...num,offset:.76},{top:label+'px'}]);
      } else if(f.action==='compare' && f.active.includes(i)) {
        move(el,[{transform:'none'},{transform:`translateY(${v<0?9:-9}px)`,offset:.42},{transform:'none'}],.9);
      } else if(f.done.includes(i)&&!prev?.done.includes(i)) {
        move(el,[{transform:'translateY(-6px)'},{transform:'none'}],.55,.28*i/n);
      }
    }
    const row=(label,values,kind)=>`<div class="lab-row ${kind}"><strong>${esc(label)}</strong><div>${values.map((v,i)=>`<span class="${v==null?'blank':''}">${v??'·'}${kind==='aux'?`<small>${i}</small>`:''}</span>`).join('')||'空'}</div></div>`;
    const aux=get('#lab-aux');
    aux.innerHTML=(f.aux?row(f.auxLabel||'辅助数组 t',f.aux,'aux'):'')+(f.stack?row('栈底 → 栈顶（存下标）',f.stack,'stack'):'');
    const cells=aux.querySelectorAll('.aux span');
    if(prev && duration){
      if(copying){
        const [l,r]=(reverse?prev:f).range;
        for(let i=l;i<=r;++i){
          const el=cols[(reverse?prev:f).ids[i]].children[1];
          fly(reverse?el:cells[i],reverse?cells[i]:el,cells[i].firstChild.textContent,.32*(i-l)/(r-l+1),.64);
        }
      } else if((reverse?prev:f).action==='write') {
        const dest=reverse?prev:f;
        cells.forEach((cell,i)=>{
          if(f.aux[i]===prev.aux?.[i] || dest.aux[i]==null)return;
          const src=col(dest.active.at(-1))?.children[1];
          fly(reverse?cell:src,reverse?src:cell,dest.aux[i]);
        });
      }
      if (!motionOff() && f.stack && prev.stack && prev.stack.length!==f.stack.length) {
        const push=f.stack.length>prev.stack.length;
        const index=(push?f:prev).stack.at(-1);
        const slot=get('.stack>div');
        if(!push){
          const ghost=document.createElement('span');ghost.className='stack-out';ghost.textContent=index;ghost.setAttribute('aria-hidden','true');
          if(!f.stack.length)slot.replaceChildren();slot.append(ghost);
          move(ghost,[{opacity:1,transform:'none'},{opacity:0,transform:'translate(18px,-34px)'}],.75);
          if(motions.length&&!motionOff())motions.at(-1).onfinish=()=>{ghost.remove();if(!f.stack.length)slot.textContent='空';};
          else ghost.remove();
        }else fly(bars.querySelectorAll(':scope > small')[index],slot.lastElementChild,index);
      }
    }
    const viewport=get('.lab-scroll');
    if (f.active.length && viewport.scrollWidth>viewport.clientWidth) {
      const x=(f.active.at(-1)+.5)*bars.clientWidth/n;
      if(x<viewport.scrollLeft+18 || x>viewport.scrollLeft+viewport.clientWidth-18) viewport.scrollTo({left:x-viewport.clientWidth/2,behavior:duration&&!motionOff()?'smooth':'instant'});
    }
  }
  function draw(i) {
    const f=frames[i],last=frames.length-1;
    settle();
    const prev=Math.abs(i-at)===1?frames[at]:null;
    const step=i<at?prev:f;
    duration=prev?({swap:860,write:720,compare:510,end:480}[step.action] || (step.key?620:430)):0;
    if(structure) structure.draw(f,prev,i<at,i); else if(graph) graph.draw(f,prev,i<at); else plot(f,prev,i<at);
    if (duration) {
      clock=get('#lab-visual').animate([{},{}],{duration:duration+(step.action==='compare'?230:150)});
      clock.playbackRate=speeds[speed];
      motions.push(clock);
      clock.onfinish=()=>{
        clock=null;
        if(playing && at<frames.length-1) draw(at+1);
        else if(playing) pause();
      };
    }
    const reverse=i<at;
    at=i;
    if(!structure)get('#lab-stats').textContent=graph?graph.stats(f):`比较 ${f.stats.compare} · 交换 ${f.stats.swap} · 写入 ${f.stats.write}`+(f.depth?` · 深度 ${f.depth}`:'');
    get('#lab-vars').innerHTML=Object.entries(f.vars).map(([k,v])=>`<span>${esc(k)} <b>${esc(v)}</b></span>`).join('');
    get('.lab-note strong').textContent=({compare:'比较',swap:'交换',write:'写入',start:'初始',end:'完成',step:'执行'})[f.action]||'执行';
    get('.lab-note div').textContent=f.text;
    const lines=get('.lab-lines'), line=lines.children[f.line-1];
    lines.querySelector('.live')?.classList.remove('live');
    line.classList.add('live');
    lines.scrollTop=line.offsetTop-lines.clientHeight/2+14;
    get('input[type=range]').value=i;
    get('output').textContent=`${i} / ${last}`;
    button('first').disabled=button('back').disabled=i===0;
    button('next').disabled=button('round').disabled=button('last').disabled=i===last;
    if (prev) {
      const vars=get('#lab-vars');
      Object.entries(f.vars).forEach(([k,v],j)=>{
        if(prev.vars[k]!==v) move(vars.children[j],[{background:'var(--hotbg)',transform:'translateY(-3px)'},{background:'var(--panel)',transform:'none'}],.7);
      });
    }
    if(current.dp)structure.afterDraw();
    if(!structure&&!graph)window.arrayPolish({item:current,box:get('#lab-visual'),f,prev,esc,move,reverse});
    playLabel(playing);
    tools?.update();
  }
  function pause() {
    playing=false;
    for (const anim of motions) if (anim.playState==='running') anim.pause();
    if (button('play')) playLabel(false);
  }
  function setSpeed(index) {
    speed=index;get('.lab-player select').selectedIndex=index;
    for (const anim of motions) anim.updatePlaybackRate(speeds[index]);
  }
  function playLabel(on) {
    const b=button('play');b.innerHTML=icon(on?'pause':'play');
    b.title=on?'暂停 (空格)':at===frames?.length-1?'重新播放 (空格)':'播放 (空格)';
    b.setAttribute('aria-label',b.title);
  }
  function seek(i) { pause();draw(Math.max(0,Math.min(i,frames.length-1)));playLabel(false); }
  function action(key) {
    if (key==='play') {
      if (frames.length<2) return;
      if (playing) return pause();
      if (clock && clock.playState==='paused') {
        playing=true;
        for (const anim of motions) if(anim.playState==='paused') anim.play();
        playLabel(true);return;
      }
      if (at===frames.length-1) draw(0);
      playing=true;
      draw(at+1);
    } else if (key==='full') {
      if (root.classList.contains('expanded')) root.classList.remove('expanded');
      else if (document.fullscreenElement) document.exitFullscreen();
      else if (root.requestFullscreen) root.requestFullscreen().catch(()=>root.classList.toggle('expanded'));
      else root.classList.toggle('expanded');
    } else if (key==='round') {
      let i=at+1;while(i<frames.length-1 && !frames[i].key) ++i;seek(i);
    } else seek(({first:0,last:frames.length-1,next:at+1,back:at-1})[key]);
  }
  document.addEventListener('keydown',e=>{
    if (!current || e.altKey || e.ctrlKey || e.metaKey || e.isComposing || e.target.closest('input,textarea,select,button,summary,[contenteditable]') || document.querySelector('dialog[open],.menu-open,.chat-open')) return;
    const key=({' ':'play',ArrowLeft:'back',ArrowRight:'next',Home:'first',End:'last',f:'full',F:'full'})[e.key];
    if (key) { e.preventDefault();action(key); }
    if (['ArrowUp','ArrowDown'].includes(e.key)) {
      e.preventDefault();setSpeed(Math.max(0,Math.min(speeds.length-1,speed+(e.key==='ArrowUp'?1:-1))));
    }
    if(e.key==='Escape')root.classList.remove('expanded');
  });
  function route() {
    pause();settle();root.classList.remove('expanded');
    if (document.fullscreenElement===root) document.exitFullscreen();
    tools?.close();tools=null;structure=null;graph=null;data=null;
    root.classList.remove('canvas-wide');delete root.dataset.algo;
    current=labs.find(x=>x.id===location.hash.slice(1).split('?')[0]);
    if (current) editor(current);else gallery();
    updateMotion();
    scrollTo(0,0);
  }
  addEventListener('hashchange',route);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});
  route();
})();
