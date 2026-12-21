(() => {
  const demo = document.querySelector('.matching-demo');
  if (!demo) return;

  const get = sel => demo.querySelector(sel);
  const scenarioSelect = get('[data-matching-scenario]');
  const prevBtn = get('[data-matching-prev]');
  const nextBtn = get('[data-matching-next]');
  const resetBtn = get('[data-matching-reset]');
  const stepEl = get('[data-matching-step]');
  const noteEl = get('[data-matching-note]');
  const descEl = get('[data-matching-desc]');
  const pairsEl = get('[data-matching-pairs]');
  const arrEl = get('[data-matching-arr]');
  const visEl = get('[data-matching-vis]');
  const controlsEl = get('[data-matching-controls]');

  const edgeEls = new Map(
    [...demo.querySelectorAll('[data-edge]')].map(el => [el.dataset.edge, el])
  );
  const nodeEls = new Map(
    [...demo.querySelectorAll('[data-node]')].map(el => [el.dataset.node, el])
  );
  const rtagEls = new Map(
    [...demo.querySelectorAll('[data-rtag]')].map(el => [Number(el.dataset.rtag), el])
  );

  const scenarios = {
    augment: [
      {
        tag: 3,
        match: [0, 1, 2, 0],
        pairs: 'u₁—v₂, u₂—v₃（2 条）',
        edges: { '1-2': 'matched', '2-3': 'matched' },
        matchedNodes: ['L1', 'L2', 'R2', 'R3'],
        vis: [],
        active: ['L3'],
        focus: { L3: 'explore' },
        stack: 'dfs(3)',
        desc: '前两轮结束后匹配边为 u₁—v₂、u₂—v₃；准备从左部未匹配点 u₃ 出发寻找增广路。',
        note: '前两轮已选 u₁—v₂、u₂—v₃。第 3 轮令 tag = 3，从左部未匹配点 u₃ 调用 dfs(3)。'
      },
      {
        tag: 3,
        match: [0, 1, 2, 0],
        pairs: 'u₁—v₂, u₂—v₃（2 条）',
        edges: { '1-2': 'matched', '2-3': 'retract', '3-3': 'explore' },
        matchedNodes: ['L1', 'L2', 'R2', 'R3'],
        vis: [3],
        active: ['L3', 'R3', 'L2'],
        focus: { R3: 'explore', L2: 'explore' },
        stack: 'dfs(3) → dfs(2)',
        desc: '探查非匹配边 u₃—v₃，记录 vis[3]=3，并沿旧匹配边 u₂—v₃ 递归调用 dfs(2)。',
        note: '扫描 u₃ 的邻边到达 v₃，设 vis[3] = 3。因 match[3] = 2，沿旧匹配退到 u₂，调用 dfs(2) 请它尝试改配。'
      },
      {
        tag: 3,
        match: [0, 1, 2, 0],
        pairs: 'u₁—v₂, u₂—v₃（2 条）',
        edges: { '1-2': 'retract', '2-3': 'retract', '3-3': 'explore', '2-2': 'explore' },
        matchedNodes: ['L1', 'L2', 'R2', 'R3'],
        vis: [2, 3],
        active: ['L2', 'R2', 'L1'],
        focus: { R2: 'explore', L1: 'explore' },
        stack: 'dfs(3) → dfs(2) → dfs(1)',
        desc: 'dfs(2) 跳过已标记的 v₃，改试 u₂—v₂，记录 vis[2]=3，并沿旧匹配边追问 u₁。',
        note: 'dfs(2) 先遇到 v₃，因 vis[3] == 3 直接跳过，防止退回原地；改试 u₂ → v₂，设 vis[2] = 3，再沿 match[2] = 1 调用 dfs(1)。'
      },
      {
        tag: 3,
        match: [0, 1, 2, 0],
        pairs: 'u₁—v₂, u₂—v₃（2 条，已找到增广路）',
        edges: { '1-1': 'explore', '1-2': 'retract', '2-2': 'explore', '2-3': 'retract', '3-3': 'explore' },
        matchedNodes: ['L1', 'L2', 'R2', 'R3'],
        vis: [1, 2, 3],
        active: ['L1', 'R1'],
        focus: { R1: 'explore' },
        stack: 'dfs(3) → dfs(2) → dfs(1)',
        desc: 'u₁ 找到右部未匹配点 v₁，形成 5 条边的增广路 u₃—v₃—u₂—v₂—u₁—v₁。',
        note: 'dfs(1) 跳过已标记的 v₂，探查 u₁ → v₁ 并设 vis[1] = 3。v₁ 满足 match[1] == 0，构成 5 边增广路！'
      },
      {
        tag: 3,
        match: [1, 1, 2, 0],
        pairs: 'u₁ 改配 v₁，等待上层覆写 match[2]',
        edges: { '1-1': 'matched', '1-2': 'retract', '2-2': 'explore', '2-3': 'retract', '3-3': 'explore' },
        matchedNodes: ['L1', 'L2', 'R1', 'R2', 'R3'],
        vis: [1, 2, 3],
        active: ['L1', 'R1', 'L2'],
        focus: { L2: 'explore' },
        stack: 'dfs(3) → dfs(2)',
        desc: 'dfs(1) 写入 match[1]=1 并返回 true，u₁—v₁ 成为匹配边，准备由 dfs(2) 接管 v₂。',
        note: '回退第 1 层：dfs(1) 令 match[1] = 1 并返回 true，u₁—v₁ 变为匹配边；旧的 match[2] = 1 即将被上一层覆盖。'
      },
      {
        tag: 3,
        match: [1, 2, 2, 0],
        pairs: 'u₁—v₁, u₂ 改配 v₂，等待上层覆写 match[3]',
        edges: { '1-1': 'matched', '2-2': 'matched', '2-3': 'retract', '3-3': 'explore' },
        matchedNodes: ['L1', 'L2', 'R1', 'R2', 'R3'],
        vis: [1, 2, 3],
        active: ['L2', 'R2', 'L3'],
        focus: { L3: 'explore' },
        stack: 'dfs(3)',
        desc: 'dfs(2) 将 match[2] 覆写为 2 并返回 true，u₁—v₂ 解除，u₂—v₂ 成为匹配边。',
        note: '回退第 2 层：dfs(2) 收到 true，令 match[2] = 2 并返回 true；u₁—v₂ 自动解除，v₃ 腾出给最外层的 u₃。'
      },
      {
        tag: 3,
        match: [1, 2, 3, 0],
        pairs: 'u₁—v₁, u₂—v₂, u₃—v₃（3 条）',
        edges: { '1-1': 'matched', '2-2': 'matched', '3-3': 'matched' },
        matchedNodes: ['L1', 'L2', 'L3', 'R1', 'R2', 'R3'],
        vis: [1, 2, 3],
        active: [],
        focus: {},
        stack: '已返回 true（++ans）',
        desc: 'dfs(3) 将 match[3] 覆写为 3，3 条非匹配边与 2 条旧匹配边互换完毕，匹配边增至 3 条。',
        note: '回退最外层：dfs(3) 令 match[3] = 3 并返回 true。增广路上的 5 条边完成翻转，总匹配数由 2 增至 3。'
      }
    ],
    blocked: [
      {
        tag: 4,
        match: [1, 2, 3, 0],
        pairs: 'u₁—v₁, u₂—v₂, u₃—v₃（3 条）',
        edges: { '1-1': 'matched', '2-2': 'matched', '3-3': 'matched' },
        matchedNodes: ['L1', 'L2', 'L3', 'R1', 'R2', 'R3'],
        vis: [],
        active: ['L4'],
        focus: { L4: 'explore' },
        stack: 'dfs(4)',
        desc: '第 4 轮开始，当前已有 3 条匹配边，从左部未匹配点 u₄ 调用 dfs(4)。',
        note: '第 4 轮令 tag = 4，从剩下的左部点 u₄ 调用 dfs(4)。此前轮次的 vis 值均小于 4，无需清空数组。'
      },
      {
        tag: 4,
        match: [1, 2, 3, 0],
        pairs: 'u₁—v₁, u₂—v₂, u₃—v₃（3 条）',
        edges: { '1-1': 'matched', '2-2': 'retract', '3-3': 'matched', '4-2': 'explore' },
        matchedNodes: ['L1', 'L2', 'L3', 'R1', 'R2', 'R3'],
        vis: [2],
        active: ['L4', 'R2', 'L2'],
        focus: { R2: 'explore', L2: 'explore' },
        stack: 'dfs(4) → dfs(2)',
        desc: 'u₄ 探查唯一邻边 u₄—v₂，标记 vis[2]=4，并沿旧匹配边追问 u₂。',
        note: 'u₄ 的唯一邻边指向 v₂，设 vis[2] = 4。因 match[2] = 2，递归调用 dfs(2) 检查 u₂ 能否改配。'
      },
      {
        tag: 4,
        match: [1, 2, 3, 0],
        pairs: 'u₁—v₁, u₂—v₂, u₃—v₃（3 条）',
        edges: { '1-1': 'matched', '2-2': 'retract', '2-3': 'explore', '3-3': 'retract', '4-2': 'explore' },
        matchedNodes: ['L1', 'L2', 'L3', 'R1', 'R2', 'R3'],
        vis: [2, 3],
        active: ['L3', 'R3'],
        focus: { L3: 'blocked', R3: 'blocked' },
        stack: 'dfs(4) → dfs(2) → dfs(3)',
        desc: 'dfs(2) 探查 v₃ 并追问 u₃，但 u₃ 只有已标记的邻点 v₃，分支走入死胡同。',
        note: 'dfs(2) 探查 v₃（设 vis[3] = 4）并调用 dfs(3)；u₃ 仅连向 v₃ 且 vis[3] == 4，dfs(3) 返回 false；u₂ 另一邻点 v₂ 也已标记，dfs(2) 返回 false。'
      },
      {
        tag: 4,
        match: [1, 2, 3, 0],
        pairs: 'u₁—v₁, u₂—v₂, u₃—v₃（保持 3 条）',
        edges: { '1-1': 'matched', '2-2': 'matched', '3-3': 'matched', '4-2': 'blocked' },
        matchedNodes: ['L1', 'L2', 'L3', 'R1', 'R2', 'R3'],
        vis: [2, 3],
        active: ['L4'],
        focus: { L4: 'blocked' },
        stack: '已返回 false（保持原匹配）',
        desc: 'dfs(4) 返回 false，所有 match 值保持原状，最大匹配确定为 3 条边。',
        note: 'dfs(4) 返回 false：从 u₄ 出发的交错路径无法到达未匹配点（v₄ 无连边）。原有的 3 条匹配边毫发无损，算法结束。'
      }
    ]
  };

  let step = 0;

  function render() {
    const key = scenarioSelect.value;
    const frames = scenarios[key];
    const frame = frames[step];

    demo.dataset.matchingScenarioActive = key;
    demo.dataset.matchingStepIndex = String(step);

    for (const [id, el] of edgeEls) {
      el.dataset.edgeState = frame.edges[id] || 'idle';
    }

    const matchedSet = new Set(frame.matchedNodes);
    const activeSet = new Set(frame.active);
    const visSet = new Set(frame.vis);

    for (const [id, el] of nodeEls) {
      el.dataset.nodeMatched = String(matchedSet.has(id));
      el.dataset.nodeActive = String(activeSet.has(id));
      const focus = frame.focus[id];
      if (focus) el.dataset.nodeFocus = focus;
      else delete el.dataset.nodeFocus;
      if (id.startsWith('R')) {
        const idx = Number(id.slice(1));
        el.dataset.nodeVis = String(visSet.has(idx));
      }
    }

    for (let v = 1; v <= 4; ++v) {
      const rtag = rtagEls.get(v);
      if (!rtag) continue;
      const m = frame.match[v - 1];
      const visited = visSet.has(v);
      rtag.textContent = visited ? `match=${m} · vis=${frame.tag}` : `match=${m}`;
    }

    pairsEl.textContent = frame.pairs;
    arrEl.textContent = `[${frame.match.join(', ')}]`;
    const visText = frame.vis.length ? frame.vis.map(v => `v${v}`).join(', ') : '无';
    visEl.textContent = `栈: ${frame.stack} · vis: ${visText}`;

    stepEl.textContent = `第 ${step + 1} / ${frames.length} 步`;
    noteEl.textContent = frame.note;
    descEl.textContent = frame.desc;

    prevBtn.disabled = step === 0;
    resetBtn.disabled = step === 0;
    nextBtn.disabled = step === frames.length - 1;
  }

  prevBtn.addEventListener('click', () => {
    if (step > 0) {
      --step;
      render();
    }
  });

  nextBtn.addEventListener('click', () => {
    const frames = scenarios[scenarioSelect.value];
    if (step + 1 < frames.length) {
      ++step;
      render();
    }
  });

  const reset = () => {
    step = 0;
    render();
  };

  resetBtn.addEventListener('click', reset);
  scenarioSelect.addEventListener('change', reset);

  demo.addEventListener('keydown', event => {
    if (event.target === scenarioSelect) return;
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const frames = scenarios[scenarioSelect.value];
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      if (step + 1 < frames.length) {
        ++step;
        render();
      }
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      if (step > 0) {
        --step;
        render();
      }
    } else if (event.key === 'Home') {
      event.preventDefault();
      reset();
    }
  });

  controlsEl.hidden = false;
  render();
})();
