(() => {
  const ends = document.querySelector('.sam-ends');
  const graph = document.querySelector('#sam-graph');
  const $ = selector => graph.querySelector(selector);
  const buttons = (parent, selector) => [...parent.querySelectorAll(selector + ' button')];
  const setTabs = (list, active) => list.forEach((btn, i) => btn.setAttribute('aria-pressed', i === active));
  const pairs = buttons(ends, '.sam-tabs');
  pairs.forEach((button, index) => button.onclick = () => {
    setTabs(pairs, index);
    const different = index === 1;
    ends.classList.toggle('different', different);
    ends.querySelector('.sam-sub').textContent = different ? 'b' : 'bc';
    ends.querySelector('.sam-set').textContent = different ? '{2, 4}' : '{3, 5}';
    for (const rect of ends.querySelector('.sam-hits').children) rect.setAttribute('width', different ? 58 : 130);
    ends.querySelector('.sam-dots').setAttribute('transform', `translate(${different ? -72 : 0})`);
    const text = different ? '出现次数相同，但第 2、4 位和第 3、5 位并不重合。' : '两行的圆点上下对齐：两个子串都在第 3、5 位结束。';
    ends.querySelector('figcaption strong').textContent = different ? '结束位置集合不同' : '结束位置集合相同';
    ends.querySelector('figcaption span').textContent = text;
    ends.querySelector('#align-desc').textContent = different ? 'b 在第 2、4 位结束，c 在第 3、5 位结束。' : text;
  });

  // 只对五个字符的教学样例枚举子串。图中的成员和结束位置由定义直接计算，
  // 用每个状态的最长串固定编号，便于逐帧和 C++ 构造过程核对。
  const s = 'abcbc';
  const longest = [null, '', 'a', 'ab', 'abc', 'abcb', 'b', 'abcbc', 'bc'];
  function frame(n) {
    const sets = new Map();
    for (let r = 1; r <= n; ++r) {
      for (let l = r - 1; l >= 0; --l) {
        const sub = s.slice(l, r);
        if (!sets.has(sub)) sets.set(sub, []);
        sets.get(sub).push(r);
      }
    }
    const groups = new Map();
    for (const [word, positions] of sets) {
      const key = positions.join(', ');
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(word);
    }
    const ids = new Map([['', 1]]);
    const states = [{ id: 1, words: [''], key: '根' }];
    for (const [key, words] of groups) {
      words.sort((a, b) => a.length - b.length);
      const id = longest.indexOf(words.at(-1));
      for (const w of words) ids.set(w, id);
      states.push({ id, words, key });
    }
    const trans = [], links = [];
    for (const { id, words } of states) {
      if (id !== 1) links.push([id, ids.get(words[0].slice(1)), '']);
      for (const c of 'abc') {
        const to = ids.get(words[0] + c);
        if (to) trans.push([id, to, c]);
      }
    }
    return { states: states.sort((a, b) => a.id - b.id), trans, links };
  }
  const frames = Array.from({ length: 6 }, (_, n) => frame(n));
  const notes = [null,
    ['唯一的非空子串是 a。从根沿字符 a 对应的边到达状态 2。', '删去 a 的首字符后得到空串，因此状态 2 的后缀链接指向根。'],
    ['路径 1 → 2 → 3 对应 ab，路径 1 → 3 对应 b。两个子串都只在位置 2 结束。', '状态 3 表示 ab 和 b。其中最短的子串是 b，删去首字符后得到空串，因此后缀链接指向根。'],
    ['abc、bc 和 c 都只在位置 3 结束，对应的三条路径都以状态 4 为终点。', '状态 2、3、4 所表示的最短子串分别是 a、b、c。删去首字符后均为空串，所以三条后缀链接都指向根。'],
    ['根的 b 转移改为指向状态 6，状态 2 的 b 转移仍指向状态 3。状态 3 和 6 的 c 转移都指向状态 4。', '状态 3 和 5 所表示的最短子串分别是 ab 和 cb。删去首字符后都得到 b，因此它们的后缀链接都指向状态 6。'],
    ['根和状态 6 的 c 转移改为指向状态 8，分别对应 c 和 bc。状态 3 的 c 转移仍指向表示 abc 的状态 4。', '沿后缀链接 7 → 8 → 1，依次得到长度为 3 至 5 的后缀、长度为 1 至 2 的后缀和空串。']
  ];
  const prefix = buttons(graph, '.sam-progress');
  const views = buttons(graph, '.sam-tabs');
  let step = 3, mode = 0, selected = 4;
  const svg = (tag, attrs, text = '') => {
    const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [name, value] of Object.entries(attrs)) node.setAttribute(name, value);
    node.textContent = text;
    return node;
  };
  function inspect(id) {
    selected = id;
    for (const node of graph.querySelectorAll('.sam-node')) node.setAttribute('aria-pressed', +node.dataset.id === id);
    const { words, key } = frames[step].states.find(state => state.id === id);
    const lo = words[0].length, hi = words.at(-1).length;
    const range = lo === hi ? lo : `${lo} 至 ${hi}`;
    const desc = id === 1 ? '根 · 空串 ε · 长度 0' : `${words.join('、')}　长度 ${range}　endpos = {${key}}`;
    $('.sam-inspect').innerHTML = `<strong>状态 ${id}</strong><span>${desc}</span>`;
  }
  function draw() {
    const { states } = frames[step];
    const type = mode ? 'links' : 'trans';
    const edges = frames[step][type];
    const coords = mode ? [null, [320, 37], [65, 136], [173, 240], [386, 240], [278, 240], [226, 136], [508, 240], [448, 136]]
      : [null, [51, 134], [160, 66], [269, 66], [378, 66], [487, 134], [160, 205], [596, 134], [338, 205]];
    // 克隆点出现之前，保留节点编号，收拢稀疏的布局。
    if (mode) {
      if (step < 4) {
        for (const { id } of states) if (id > 1) coords[id] = [320 + (id - 2 - (step - 1) / 2) * 175, 189];
      } else if (step === 4) coords[4] = [495, 136];
    } else if (step < 4) {
      coords[1] = [98, 151]; coords[2] = [248, 151]; coords[3] = [398, 151]; coords[4] = [548, 151];
    }
    const layer = $('.sam-edges');
    layer.replaceChildren();
    for (const [a, b, c] of edges) {
      const changed = !frames[step - 1][type].some(([x, y, z]) => x === a && y === b && z === c);
      const [x, y] = coords[a], [u, v] = coords[b];
      const bend = !mode && a === 1 && step < 4 && b === 3 ? -184 :
        !mode && a === 1 && step < 4 && b === 4 ? 172 :
        !mode && a === 1 && step === 4 && b === 4 ? 31 :
        !mode && a === 1 && b === 8 ? 151 :
        mode && step === 5 && a === 2 ? -35 : 0;
      const mx = (x + u) / 2, my = (y + v) / 2 + bend;
      const trim = (x, y, r) => {
        const k = r / Math.hypot(mx - x, my - y);
        return [x + (mx - x) * k, y + (my - y) * k];
      };
      const start = trim(x, y, 26), end = trim(u, v, 30);
      const edge = svg('g', { class: `sam-edge${changed ? ' changed' : ''}${mode ? ' link' : ''}`, 'data-edge': `${a}-${c}-${b}` });
      edge.append(svg('path', { d: `M${start} Q${mx},${my} ${end}`, 'marker-end': `url(#${changed ? 'sam-redirect' : 'sam-arrow'})` }));
      if (c) {
        const tx = (start[0] + 2 * mx + end[0]) / 4;
        const ty = (start[1] + 2 * my + end[1]) / 4;
        edge.append(svg('text', { x: tx, y: ty - (bend ? 0 : 13) }, c));
      }
      layer.append(edge);
    }
    const nodes = $('.sam-nodes');
    nodes.replaceChildren();
    for (const { id, words } of states) {
      const clone = id === 6 || id === 8;
      const node = svg('g', { transform: `translate(${coords[id]})`, class: `sam-node${clone ? ' clone' : ''}`, role: 'button', tabindex: '0', 'data-id': id,
        'aria-label': `${clone ? '克隆' : ''}状态 ${id}：${words.join('、') || '空串'}` });
      node.append(svg('circle', { r: 25 }), svg('text', { y: 1 }, id));
      if (clone) node.append(svg('circle', { r: 20, class: 'inner' }));
      node.onclick = () => inspect(id);
      node.onkeydown = e => {
        if (['Enter', ' '].includes(e.key)) { e.preventDefault(); inspect(id); }
      };
      nodes.append(node);
    }
    setTabs(views, mode);
    prefix.forEach((button, i) => {
      button.setAttribute('aria-label', `读入前 ${i + 1} 个字符 ${s.slice(0, i + 1)}`);
      button.setAttribute('aria-pressed', i + 1 === step);
      button.classList.toggle('read', i < step);
    });
    $('.sam-total').textContent = `${states.length} 个状态`;
    $('#net-desc').textContent = `${s.slice(0, step)} 的${views[mode].textContent}：` + edges.map(([a, b, c]) => `${a} ${c}→ ${b}`).join('，');
    $('figcaption').textContent = notes[step][mode];
    $('.sam-actions span').textContent = `${step} / 5`;
    $('.sam-prev').disabled = step === 1;
    $('.sam-next').disabled = step === 5;
    inspect(selected);
  }
  function go(n) {
    step = n;
    selected = frames[n].states.at(-1).id;
    draw();
  }
  views.forEach((btn, i) => btn.onclick = () => { mode = i; draw(); });
  prefix.forEach((btn, i) => btn.onclick = () => go(i + 1));
  $('.sam-prev').onclick = () => go(step - 1);
  $('.sam-next').onclick = () => go(step + 1);
  $('.sam-reset').onclick = () => { mode = 0; go(1); };
  draw();
})();
