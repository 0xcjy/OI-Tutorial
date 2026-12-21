(() => {
  const root = document.querySelector('.pbs-trace');
  if (!root) return;
  const get = selector => root.querySelector(selector);
  const rank = get('select');
  const nav = get('.pbs-nav');
  const prev = get('[data-act=prev]');
  const next = get('[data-act=next]');
  const marks = root.querySelectorAll('.pbs-grid i');
  const values = [6, 2, 8, 2, 4, 6];
  const names = ['A', 'B', 'C'];
  let frames, step;

  function trace(k) {
    const frames = [];
    const answers = {};
    const queries = [
      { name: 'A', l: 1, r: 5, k },
      { name: 'B', l: 2, r: 5, k: 3 },
      { name: 'C', l: 3, r: 6, k: 3 }
    ];
    function split(domain, positions, batch) {
      const cut = Math.ceil(domain.length / 2);
      const halves = [domain.slice(0, cut), domain.slice(cut)];
      const groups = halves.map(half => ({
        half, pos: positions.filter(i => half.includes(values[i - 1])), qs: []
      }));
      const marked = groups[0].pos;
      function save(message, on = false, query = null) {
        frames.push({
          domain, query, message, marked: on ? marked : [],
          groups: groups.map(g => ({ ...g, qs: g.qs.slice() })),
          result: names.map(name => `${name}：${answers[name] ?? '—'}`).join('　')
        });
      }
      save(`先按值分插入事件。左半含 ${halves[0].join('、')}，对应位置 ${marked.join('、')}。树状数组起初为空。`);
      save(`给位置 ${marked.join('、')} 各加 1。标记行显示原数组各位置上的 0 或 1，不直接显示树状数组各项的值。`, true);
      for (const q of batch) {
        const cnt = marked.filter(i => q.l <= i && i <= q.r).length;
        const right = cnt < q.k;
        groups[Number(right)].qs.push({ ...q, k: right ? q.k - cnt : q.k });
        const why = right ? `${cnt} < ${q.k}，向右找第 ${q.k} − ${cnt} = ${q.k - cnt} 小。`
          : `${cnt} ≥ ${q.k}，向左找第 ${q.k} 小，排名不变。`;
        save(`${q.name} 在 [${q.l},${q.r}] 数到 ${cnt} 个标记。${why}`, true, q);
      }
      save(`回滚：给位置 ${marked.join('、')} 各减 1。保留两组的插入顺序、询问顺序和剩余排名。`);
      for (const g of groups) {
        if (g.half.length > 1) {
          split(g.half, g.pos, g.qs);
        } else if (g.qs.length) {
          for (const q of g.qs) answers[q.name] = g.half[0];
          save(`只剩候选值 ${g.half[0]}。${g.qs.map(q => q.name).join('、')} 的答案就是 ${g.half[0]}，按原编号记录。`);
        }
      }
    }
    split([2, 4, 6, 8], [1, 2, 3, 4, 5, 6], queries);
    return frames;
  }

  function render() {
    const f = frames[step];
    marks.forEach((cell, i) => {
      const on = f.marked.includes(i + 1);
      cell.classList.toggle('pbs-on', on);
      cell.textContent = on ? '1' : '0';
    });
    const range = get('.pbs-range');
    const q = f.query;
    range.style.gridColumn = q ? `${q.l + 1}/${q.r + 2}` : '2/8';
    range.textContent = q ? `${q.name} · [${q.l},${q.r}]` : '全部位置';
    get('.pbs-node').textContent = `候选值 ${f.domain.join('，')}`;
    f.groups.forEach((g, i) => {
      const card = get('.pbs-fork').children[i];
      card.children[0].textContent = `${i ? '右' : '左'}半 · ${g.half.join('，')}`;
      card.children[1].textContent = `插入位置 ${g.pos.join('，')}`;
      card.children[2].replaceChildren();
      for (const item of g.qs) {
        const row = document.createElement('div');
        row.textContent = `${item.name}：第 ${item.k} 小`;
        card.children[2].append(row);
      }
      if (!g.qs.length) card.children[2].textContent = '询问：—';
    });
    get('.pbs-result').textContent = `已确定的答案　${f.result}`;
    const progress = `${step + 1} / ${frames.length}`;
    get('.pbs-nav span').textContent = progress;
    get('figcaption').textContent = f.message;
    prev.disabled = step === 0;
    next.disabled = step === frames.length - 1;
  }

  function restart() {
    frames = trace(Number(rank.value));
    step = 0;
    render();
  }
  rank.addEventListener('change', restart);
  prev.addEventListener('click', () => { if (step > 0) { --step; render(); } });
  next.addEventListener('click', () => { if (step + 1 < frames.length) { ++step; render(); } });
  get('[data-act=reset]').addEventListener('click', () => { rank.value = '5'; restart(); });
  restart();
  get('label').hidden = nav.hidden = false;
})();
