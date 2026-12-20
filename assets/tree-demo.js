(() => {
  const demo = document.querySelector('.tree-demo');
  if (!demo) return;
  const t = (k, l = null, r = null) => [k, l, r];
  const treap = demo.dataset.tree === 'treap';
  const frames = treap ? {
    rotate: [
      ['插入键 4（优先级 30），它成为根。', [t(4)], 4],
      ['按键值插入 2：2 是 4 的左孩子。优先级 20 小于 30，需要右旋。', [t(4, t(2))], 2],
      ['在 4 处右旋：2 成为根，4 成为它的右孩子。', [t(2, null, t(4))], 2],
      ['按键值插入 3：先向右找到 4，再将 3 接为 4 的左孩子。', [t(2, null, t(4, t(3)))], 3],
      ['在 4 处右旋：3 高于 4，但它的优先级 10 仍小于父结点 2 的 20。', [t(2, null, t(3, null, t(4)))], 3],
      ['在 2 处左旋：3 成为根，左孩子是 2，右孩子是 4。', [t(3, t(2), t(4))], 3]
    ],
    split: [
      ['将同一棵树分成键值不超过 3、键值大于 3 的两棵树。', [t(3, t(2), t(4))], 3],
      ['3 归第一棵树，只需分裂它的右子树。4 大于 3，归第二棵树；3 的右孩子改为空。', [t(3, t(2)), t(4)], 4],
      ['合并时，两棵树的根是 3 和 4。3 的优先级更小，让 3 作根，再把空右子树与 4 合并。', [t(3, t(2), t(4))], 3]
    ]
  } : {
    same: [
      ['访问 1：1 是 2 的左孩子，2 是 4 的左孩子。两条父子边方向相同。', [t(4, t(2, t(1)))], 1],
      ['先在 4 处右旋，把父结点 2 转到根。', [t(2, t(1), t(4))], 1],
      ['再在 2 处右旋，把访问的结点 1 转到根。', [t(1, null, t(2, null, t(4)))], 1]
    ],
    opposite: [
      ['访问 3：3 是 2 的右孩子，2 是 4 的左孩子。两条父子边方向不同。', [t(4, t(2, null, t(3)))], 3],
      ['先在 2 处左旋，让 3 代替 2 成为 4 的左孩子。', [t(4, t(3, t(2)))], 3],
      ['再在 4 处右旋，把访问的结点 3 转到根。', [t(3, t(2), t(4))], 3]
    ],
    single: [
      ['访问 2：它的父结点 4 已经是根。', [t(4, t(2))], 2],
      ['在 4 处右旋一次，2 就成为根。', [t(2, null, t(4))], 2]
    ]
  };
  const get = name => demo.querySelector(`[data-tree-${name}]`);
  const [select, prev, next, reset, edges, nodes, desc, status] =
    ['case', 'prev', 'next', 'reset', 'edges', 'nodes', 'desc', 'status'].map(get);
  let step = 0;

  function svg(name, attrs, text) {
    const element = document.createElementNS('http://www.w3.org/2000/svg', name);
    for (const [key, value] of Object.entries(attrs)) element.setAttribute(key, value);
    if (text !== undefined) element.textContent = text;
    return element;
  }

  function render() {
    const scenario = frames[select.value];
    const [message, forest, active] = scenario[step];
    edges.replaceChildren();
    nodes.replaceChildren();
    const relations = [`根：${forest.map(root => root[0]).join('、')}`];
    nodes.dataset.roots = forest.map(root => root[0]).join(',');
    const pos = (v, depth) => [52 + (v - 1) * 72, 36 + depth * 59];
    const priorities = { 2: 20, 3: 10, 4: 30 };
    function visit([v, l, r], depth) {
      const [x, y] = pos(v, depth);
      for (const [child, side] of [[l, '左'], [r, '右']]) {
        if (!child) continue;
        const [x2, y2] = pos(child[0], depth + 1);
        edges.append(svg('line', { x1: x, y1: y, x2, y2 }));
        relations.push(`${v} 的${side}孩子是 ${child[0]}`);
        visit(child, depth + 1);
      }
      const group = svg('g', { 'data-active': v === active, transform: `translate(${x} ${y})` });
      group.append(svg('circle', { r: 18 }), svg('text', { y: treap ? 3 : 5 }, v));
      if (treap) group.append(svg('text', { class: 'tree-priority', y: 13 }, priorities[v]));
      nodes.append(group);
    }
    forest.forEach(root => visit(root, 0));
    desc.textContent = relations.join('；') + '。';
    status.textContent = `第 ${step + 1} / ${scenario.length} 步。${message}`;
    prev.disabled = reset.disabled = step === 0;
    next.disabled = step === scenario.length - 1;
  }

  prev.addEventListener('click', () => { --step; render(); });
  next.addEventListener('click', () => { ++step; render(); });
  const start = () => { step = 0; render(); };
  reset.addEventListener('click', start);
  select.addEventListener('change', start);
  start();
  demo.querySelector('.tree-controls').hidden = false;
})();
