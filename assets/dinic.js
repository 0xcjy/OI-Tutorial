(() => {
  const root = document.getElementById('dinic-demo');
  if (!root) return;
  const edges = [...root.querySelectorAll('[data-edge]')];
  const layers = [...root.querySelectorAll('.layer')];
  const cap = [5, 2, 2, 2, 3, 3];
  const first = [0, 1, 1, 2, 2], second = [0, 1, 4, 2, 3];
  const frames = [
    [first, [0, 0, 0, 0, 0, 0], '第一次 BFS：4 和 5 同在第 2 层，暂时不能走 4 → 5。'],
    [first, [2, 2, 0, 0, 0, 0], '沿 1 → 2 → 5 送 2。1 → 2 的残量从 5/0 变为 3/2，2 → 5 已饱和。'],
    [first, [2, 2, 2, 2, 0, 0], '沿 1 → 3 → 5 送 2。两条最短路都已阻断，第一轮结束。'],
    [second, [2, 2, 2, 2, 0, 0], '第二次 BFS：5 改到第 3 层，可走 4 → 5。反向边 5 → 3 还有 2 单位残量，故 3 在第 4 层。'],
    [second, [5, 2, 2, 2, 3, 3], '沿 1 → 2 → 4 → 5 送 3。1 → 2 的残量变为 0/5，源点的两条出边都已饱和。'],
    [[0, '—', '—', '—', '—'], [5, 2, 2, 2, 3, 3], '第三次 BFS：只有源点可达。横线表示不可达，最大流为 7。']
  ];
  let step = 0;
  function render(index) {
    step = Math.max(0, Math.min(frames.length - 1, index));
    root.dataset.step = String(step);
    const [d, f, reason] = frames[step];
    const prev = frames[Math.max(0, step - 1)][1];
    layers.forEach((node, i) => { node.textContent = `层 ${d[i]}`; });
    const labels = edges.map((edge, i) => {
      const pair = `${cap[i] - f[i]}/${f[i]}`;
      edge.querySelector('text').textContent = pair;
      edge.classList.toggle('changed', prev[i] !== f[i]);
      return `${edge.dataset.edge.split('').join(' 到 ')}：${pair}`;
    });
    root.querySelector('desc').textContent = `层号依次为 ${d.join('、')}。正向和反向残量：${labels.join('；')}。`;
    root.querySelector('strong').textContent = `第 ${step + 1} 步 / 共 ${frames.length} 步 · 累计流量 ${f[0] + f[2]}`;
    root.querySelector('.reason').textContent = reason;
    root.querySelector('[data-action="back"]').setAttribute('aria-disabled', String(step === 0));
    root.querySelector('[data-action="next"]').setAttribute('aria-disabled', String(step === frames.length - 1));
  }
  const actions = { back: () => render(step - 1), next: () => render(step + 1), reset: () => render(0) };
  root.querySelectorAll('button').forEach(btn => btn.addEventListener('click', actions[btn.dataset.action]));
  root.addEventListener('keydown', event => {
    if (event.altKey || event.metaKey || event.ctrlKey) return;
    const key = { ArrowLeft: 'back', ArrowRight: 'next', Home: 'reset' }[event.key];
    if (!key) return;
    event.preventDefault();
    actions[key]();
  });
  render(0);
  root.querySelector('.controls').hidden = false;
})();
