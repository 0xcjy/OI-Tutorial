(() => {
  const demo = document.querySelector('.mono-demo');
  if (!demo) return;
  const queue = demo.dataset.mode === 'queue';
  const scenarios = queue ? {
    article: { a: [4, 2, 2, 5, 1, 3], k: 3 },
    both: { a: [5, 1, 4, 2], k: 2 }
  } : {
    article: { a: [3, 1, 1, 4, 2] },
    equal: { a: [2, 2, 3] }
  };
  const pick = name => demo.querySelector(`[data-${name}]`);
  const [select, prev, next, reset, input, kept, output, status] =
    ['scenario', 'prev', 'next', 'reset', 'input', 'kept', 'output', 'status'].map(pick);
  let a, frames, step;
  const positions = list => list.map(i => i + 1).join('、');

  function makeFrames({ a, k }) {
    const kept = [], answers = a.map(() => 0), minima = [];
    const frames = [{ kept: [], text: '还未扫描任何元素。', answers: [...answers], minima: [] }];
    a.forEach((v, i) => {
      const head = [], tail = [], parts = [];
      if (queue) {
        while (kept.length && kept[0] < i - k + 1) head.push(kept.shift());
      }
      while (kept.length && (queue ? a[kept.at(-1)] >= v : a[kept.at(-1)] < v)) {
        const j = kept.pop();
        tail.push(j);
        if (!queue) answers[j] = i + 1;
      }
      kept.push(i);
      if (head.length) parts.push(`从队首删去 ${positions(head)}：已经离开窗口`);
      if (tail.length) parts.push(queue
        ? `从队尾删去 ${positions(tail)}：新值不大于它们，且更晚过期`
        : `弹出 ${positions(tail)}：它们第一次遇到更大的值，答案都是 ${i + 1}`);
      if (!head.length && !tail.length) parts.push('无需删除');
      parts.push(`加入位置 ${i + 1}`);
      if (queue && i + 1 >= k) minima.push(a[kept[0]]);
      frames.push({ kept: [...kept], answers: [...answers], minima: [...minima], text: parts.join('；') + '。' });
    });
    if (!queue) frames.at(-1).text += ' 扫描完毕，栈内的位置没有答案，记为 0。';
    return frames;
  }

  function cells(list, indices, current) {
    list.replaceChildren();
    if (!indices.length) {
      const item = document.createElement('li');
      item.textContent = '空';
      list.append(item);
    }
    for (const i of indices) {
      const item = document.createElement('li');
      item.textContent = `${i + 1}：${a[i]}`;
      if (i === current) item.setAttribute('aria-current', 'step');
      list.append(item);
    }
  }

  function render() {
    const frame = frames[step];
    cells(input, a.map((_, i) => i), step - 1);
    cells(kept, frame.kept, -1);
    output.textContent = queue ? `已输出的最小值：${frame.minima.join('、') || '无'}`
      : `从位置 1 开始的答案：${frame.answers.map(x => x || (step === a.length ? '0' : '未定')).join('、')}`;
    status.textContent = `第 ${step} / ${a.length} 步：${frame.text}`;
    prev.disabled = reset.disabled = step === 0;
    next.disabled = step === a.length;
  }

  function load() {
    const scenario = scenarios[select.value];
    a = scenario.a;
    frames = makeFrames(scenario);
    step = 0;
    render();
  }

  select.addEventListener('change', load);
  prev.addEventListener('click', () => { --step; render(); });
  next.addEventListener('click', () => { ++step; render(); });
  reset.addEventListener('click', () => { step = 0; render(); });
  load();
  demo.querySelector('.mono-body').hidden = false;
})();
