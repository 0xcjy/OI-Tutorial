(() => {
  'use strict';
  const root = document.querySelector('#lab-root');
  const get = s => root.querySelector(s);
  const labs = JSON.parse(document.querySelector('#lab-list').textContent);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const esc = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
  const sorted = id => ['binary-search','two-pointers'].includes(id);
  const asc = (a,b) => a-b;
  const colors = ['#078568','#486dc9','#a46419','#884bb1','#1978a6','#b24f63'];
  const samples = [[7,3,8,2,6,5,1,4],[6,4,8,3,1,7,2,5],[2,6,8,3,5,1,7,4],[5,2,8,4,1,7,3,6],[7,4,6,2,8,3,5,1],[4,8,2,7,5,3,6,1],[1,3,4,4,7,9,11,15],[1,2,4,5,7,9,12,16],[3,5,-2,6,1,4,-3,2],[4,2,7,3,6,8,1,5]];
  const speeds = [0.25,0.5,1,1.5,2,4];
  const icons = {first:'M5 4v16M19 5l-10 7 10 7z',back:'M15 5l-7 7 7 7',play:'M6 4v16l13-8z',pause:'M8 5v14M16 5v14',next:'M9 5l7 7-7 7',last:'M19 4v16M5 5l10 7-10 7z',full:'M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6',search:'M18 18l4 4M18 10A8 8 0 1 1 2 10a8 8 0 1 1 16 0',round:'M4 6l6 6-6 6m9-12 6 6-6 6'};
  const icon = id => `<svg width="19" height="19" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="${icons[id]}"/></svg>`;
  const control = (id,label) => `<button type="button" data-act="${id}" aria-label="${label}" title="${label}">${icon(id)}</button>`;
  let timer, at, frames, current, speed = 2, group = '全部', query = '';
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
    root.innerHTML = `<div class="lab-head"><div><small>OI-Tutorial / 算法可视化</small><h1>动画广场</h1><p>输入一组数，逐步观察算法怎样得到答案。</p></div><label class="lab-search">${icon('search')}<input type="search" aria-label="搜索动画" placeholder="搜索动画，如归并、双指针"></label></div>
      <div class="lab-groups">${groups.map(g=>`<button data-group="${g}">${g}</button>`).join('')}<span role="status"></span></div><div class="lab-cards"></div><p id="lab-none" hidden>没有匹配的动画。试试其他关键词或切换到全部分类。</p>`;
    const field = get('input');
    field.value = query;
    for (const [i,item] of labs.entries()) {
      const record = trace(item,classic(item),{l:1,r:5,target:item.id==='binary-search'?4:14});
      const start = Math.max(0, record.findIndex(s=>s.active.length));
      const card = document.createElement('a');
      card.href = '#'+item.id;
      card.style.setProperty('--accent',colors[i%6]);
      card.innerHTML = `<div class="mini">${thumbnail(record[start])}</div><div class="lab-caption"><small>${item.group} · ${item.id.replaceAll('-',' ')}</small><strong>${item.title} ${icon('play')}</strong><p>${item.desc}</p></div>`;
      let preview;
      card.onmouseenter = () => {
        if (reduced.matches) return;
        let k = start;
        preview = setInterval(()=>{
          if (!card.isConnected || ++k >= Math.min(record.length,start+18)) return clearInterval(preview);
          card.firstElementChild.innerHTML = thumbnail(record[k]);
        },260);
      };
      card.onmouseleave = () => { clearInterval(preview); card.firstElementChild.innerHTML=thumbnail(record[start]); };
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
    const code = window.labAlgorithms[item.id].code;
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
      <div class="lab-player"><div class="lab-progress"><input type="range" min="0" step="1" aria-label="执行进度"><output></output></div>
      <div class="lab-buttons">${control('first','回到开始 (Home)')}${control('back','上一步 (←)')}${control('play','播放 (空格)')}${control('next','下一步 (→)')}${control('last','跳到结尾 (End)')}${control('round','下一轮或关键步骤')}<select aria-label="播放速度">${speeds.map(x=>`<option>${x}×</option>`).join('')}</select></div></div></div>
      <div class="lab-source"><div class="lab-top"><strong>C++ 核心代码</strong><button type="button" id="lab-copy">复制代码</button></div><div class="lab-lines" tabindex="0">${code.split('\n').map((s,i)=>`<div><i>${i+1}</i>${esc(s).replace(/\b(int|void|ll|for|while|return|if|else|bool|break|auto|const|using|namespace|vector|true|false)\b/g,'<b>$1</b>')}</div>`).join('')}</div></div></div>
      <details class="lab-help"><summary>键盘操作和统计说明</summary><p>空格播放或暂停，← / → 单步，↑ / ↓ 调速，Home / End 跳到首尾，F 全屏。双箭头跳到下一轮或关键步骤。输入框内使用原有编辑按键。</p><p>统计按演示中标出的比较、交换和写入步骤计数。浅色柱表示当前处理区间之外的元素，柱下数字为下标。负数向零线下方延伸。修改后点「载入数据」重新开始。</p></details>`;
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
      frames=trace(item,a,p);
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
    get('select').selectedIndex=speed;
    get('select').onchange=e=>speed=e.target.selectedIndex;
    root.querySelectorAll('[data-act]').forEach(b=>b.onclick=()=>{ action(b.dataset.act);b.blur(); });
    sample('normal');
  }
  function heap(f) {
    const n=f.a.length-f.done.length;
    if (!n) return '';
    const rows=Math.floor(Math.log2(n))+1,w=Math.max(340,2**(rows-1)*48);
    const pts=f.a.slice(0,n).map((_,i)=>{
      const d=Math.floor(Math.log2(i+1));
      return [w*((i+1.5)/2**d-1),24+52*d];
    });
    return `<svg viewBox="0 0 ${w} ${rows*52}" style="max-width:${w}px" role="img" aria-label="当前堆的父子关系">`+pts.map(([x,y],i)=>i?`<path stroke="var(--dim)" d="M${pts[(i-1)>>1]} L${x},${y}"/>`:'').join('')+pts.map(([x,y],i)=>`<g transform="translate(${x},${y})"><circle r="20" fill="${f.active.includes(i)?'var(--hotbg)':'var(--mint)'}" stroke="${f.active.includes(i)?'var(--hot)':'var(--green)'}"/><text text-anchor="middle" y="5" fill="currentColor" font-size="14">${f.a[i]}</text></g>`).join('')+'</svg>';
  }
  function plot(f,animate) {
    const bars=get('#lab-bars'),n=f.a.length;
    get('#lab-visual').style.minWidth=Math.max(n*42,(f.aux?.length||0)*46,current.id==='heap-sort'?Math.min(768,Math.max(340,2**Math.floor(Math.log2(n))*48)):0)+'px';
    get('#lab-tree').innerHTML=current.id==='heap-sort'?heap(f):'';
    const min=Math.min(0,...f.a),max=Math.max(0,...f.a),unit=132/(max-min||1),base=36+max*unit;
    bars.style.setProperty('--base',base+'px');
    if (!bars.children.length) {
      bars.innerHTML=f.a.map(()=>'<div class="lab-col"><span></span><b></b><small></small></div>').join('');
    }
    for (let i=0;i<n;i++) {
      const el=bars.children[f.ids?.[i]??i], v=f.a[i], h=Math.max(3,Math.abs(v)*unit);
      const left=100*i/n, old=parseFloat(el.style.left);
      el.className='lab-col '+(f.active.includes(i)?'hot':f.done.includes(i)?'done':f.range && (i<f.range[0]||i>f.range[1])?'away':'');
      el.style.cssText=`left:${left}%;width:${100/n}%;--y:${v<0?base:base-h}px;--h:${h}px;--label:${v<0?base+h+2:base-h-24}px`;
      el.children[1].textContent=v;
      el.children[2].textContent=i;
      el.getAnimations().forEach(a=>a.cancel());
      if (animate && Number.isFinite(old) && old!==left && !reduced.matches) {
        const dx=(old-left)*bars.clientWidth/100;
        el.animate([{transform:`translateX(${dx}px)`},{transform:`translate(${dx/2}px,${dx>0?-12:12}px)`},{transform:'none'}],{duration:Math.min(380,440/speeds[speed]),easing:'ease-in-out'});
      }
    }
    const row=(label,values)=>`<div class="lab-row"><strong>${esc(label)}</strong><div>${values.map((v,i)=>`<span class="${v==null?'blank':''}">${v??'·'}<small>${i}</small></span>`).join('')||'空'}</div></div>`;
    get('#lab-aux').innerHTML=(f.aux?row(f.auxLabel||'辅助数组',f.aux):'')+(f.stack?row('栈底 → 栈顶（存下标）',f.stack):'');
    const viewport=get('.lab-scroll');
    if (f.active.length && viewport.scrollWidth>viewport.clientWidth) {
      const x=(f.active.at(-1)+.5)*bars.clientWidth/n;
      if(x<viewport.scrollLeft+18 || x>viewport.scrollLeft+viewport.clientWidth-18) viewport.scrollLeft=x-viewport.clientWidth/2;
    }
  }
  function draw(i) {
    const f=frames[i],last=frames.length-1;
    plot(f,Math.abs(i-at)===1);
    at=i;
    get('#lab-stats').textContent=`比较 ${f.stats.compare} · 交换 ${f.stats.swap} · 写入 ${f.stats.write}`+(f.depth?` · 深度 ${f.depth}`:'');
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
    if (i===last) pause();
    else if (!timer) playLabel(false);
  }
  function pause() {
    clearTimeout(timer);timer=null;
    if (button('play')) playLabel(false);
  }
  function playLabel(on) {
    const b=button('play');b.innerHTML=icon(on?'pause':'play');
    b.title=on?'暂停 (空格)':at===frames?.length-1?'重新播放 (空格)':'播放 (空格)';
    b.setAttribute('aria-label',b.title);
  }
  function seek(i) { pause();draw(Math.max(0,Math.min(i,frames.length-1)));playLabel(false); }
  function action(key) {
    if (key==='play') {
      if (timer) return pause();
      if (at===frames.length-1) draw(0);
      const tick=()=>{draw(at+1);if(at<frames.length-1)timer=setTimeout(tick,850/speeds[speed]);};
      tick();
      if (timer) playLabel(true);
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
      e.preventDefault();speed=Math.max(0,Math.min(speeds.length-1,speed+(e.key==='ArrowUp'?1:-1)));get('select').selectedIndex=speed;
    }
    if(e.key==='Escape')root.classList.remove('expanded');
  });
  function route() {
    pause();root.classList.remove('expanded');
    if (document.fullscreenElement===root) document.exitFullscreen();
    current=labs.find(x=>x.id===location.hash.slice(1));
    if (current) editor(current);else gallery();
    scrollTo(0,0);
  }
  addEventListener('hashchange',route);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});
  route();
})();
