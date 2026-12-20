(() => {
  const fig = document.querySelector('.deque-demo');
  if (!fig) return;
  const get = selector => fig.querySelector(selector);
  const ring = get('.deque-demo-ring');
  const select = get('.deque-demo-case');
  const cells = [...ring.querySelectorAll('.deque-demo-cell')];
  const arrows = [...ring.querySelectorAll('.deque-demo-arrow')];
  const prev = get('.deque-demo-prev');
  const next = get('.deque-demo-next');
  const reset = get('.deque-demo-reset');
  const cases = {
    wrap: { cap: 4, ops: [
      ['PB', 8], ['PF', 4], ['PB', 8], ['PF', -2], ['PB', 9],
      ['DF'], ['DB'], ['PB', 1], ['DF']
    ] },
    one: { cap: 1, ops: [['PB', 6], ['PF', 7], ['DB'], ['PF', 0], ['DF'], ['DB']] }
  };
  const names = { PB: '尾插', PF: '首插', DF: '删除队首', DB: '删除队尾' };
  let step = 0;

  function render() {
    const { cap, ops } = cases[select.value];
    const a = Array(cap).fill(null);
    let l = 0, len = 0;
    let note = '初始状态：尚未插入任何元素。';
    for (const [op, x] of ops.slice(0, step)) {
      if (op === 'PF' || op === 'PB') {
        if (len === cap) {
          note = `${names[op]} ${x}：队列已满，不覆盖已有元素。`;
          continue;
        }
        if (op === 'PF') l = (l + cap - 1) % cap;
        const i = op === 'PF' ? l : (l + len) % cap;
        a[i] = x;
        len++;
        note = `${names[op]} ${x}：写入下标 ${i}，有效长度加 1。`;
      } else {
        if (len === 0) {
          note = `${names[op]}：队列为空，不改变状态。`;
          continue;
        }
        const i = op === 'DF' ? l : (l + len - 1) % cap;
        note = `${names[op]}：移除下标 ${i} 的 ${a[i]}，有效长度减 1。`;
        if (op === 'DF') l = (l + 1) % cap;
        len--;
      }
    }
    const indexes = Array.from({ length: len }, (_, k) => (l + k) % cap);
    ring.dataset.cap = String(cap);
    for (const [i, cell] of cells.entries()) {
      const pos = indexes.indexOf(i);
      cell.hidden = i >= cap;
      cell.dataset.active = String(pos >= 0);
      let label = '';
      if (len > 0 && pos === 0) label = len === 1 ? ' · 队首兼队尾' : ' · 队首';
      else if (pos >= 0 && pos === len - 1) label = ' · 队尾';
      cell.querySelector('small').textContent = `下标 ${i}${label}`;
      cell.querySelector('b').textContent = pos >= 0 ? a[i] : '空位';
    }
    arrows.forEach(arrow => { arrow.hidden = cap === 1; });
    get('.deque-demo-note').textContent = note;
    const order = indexes.map(i => a[i]).join('、') || '空';
    get('.deque-demo-order').textContent = `l = ${l}，len = ${len}；逻辑顺序：${order}`;
    get('.deque-demo-step').textContent = `第 ${step} / ${ops.length} 步`;
    prev.disabled = reset.disabled = step === 0;
    next.disabled = step === ops.length;
  }
  prev.addEventListener('click', () => { step--; render(); });
  next.addEventListener('click', () => { step++; render(); });
  const start = () => { step = 0; render(); };
  reset.addEventListener('click', start);
  select.addEventListener('change', start);
  start();
})();
