(() => {
  const demo = document.querySelector('.topo-demo');
  if (!demo) return;
  const $ = selector => demo.querySelector(selector);
  const cycle = $('[data-cycle]'), back = $('[data-back]'), reset = $('[data-reset]');
  const order = [], vertices = [1, 2, 3, 4, 5, 6];
  const base = [[1, 2], [1, 3], [2, 4], [3, 4], [3, 5]];
  const edges = () => cycle.checked ? [...base, [4, 1]] : base;
  const options = vertices.map(u => {
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.pick = u;
    button.onclick = () => {
      order.push(u);
      paint(u);
      (options.find(btn => !btn.disabled) || back).focus({ preventScroll: true });
    };
    $('.topo-choices').append(button);
    return button;
  });

  function paint(last = 0) {
    const done = new Set(order);
    const deg = Array(7).fill(0);
    for (const [u, v] of edges()) {
      if (!done.has(u)) ++deg[v];
    }
    const ready = vertices.filter(u => !done.has(u) && deg[u] === 0);
    for (const [i, u] of vertices.entries()) {
      const state = done.has(u) ? 'done' : ready.includes(u) ? 'ready' : 'waiting';
      const text = state === 'done' ? '已排' : `入度 ${deg[u]}`;
      options[i].textContent = `${u} · ${text}`;
      options[i].disabled = state !== 'ready';
      $(`[data-node="${u}"]`).dataset.state = state;
    }
    for (const edge of demo.querySelectorAll('[data-from]')) {
      edge.toggleAttribute('data-removed', done.has(Number(edge.dataset.from)));
    }
    $('[data-cycle-edge]').setAttribute('visibility', cycle.checked ? 'visible' : 'hidden');
    $('[data-order]').textContent = order.join(' → ') || '空';
    back.disabled = reset.disabled = order.length === 0;
    const changes = edges().filter(([u]) => u === last).map(([, v]) => v);
    const detail = !last ? '' : changes.length
      ? `取出 ${last}：${changes.join('、')} 的入度各减 1。`
      : `取出 ${last}：没有出边，其他点的入度不变。`;
    const next = ready.length ? `现在可选：${ready.join('、')}。`
      : done.size === vertices.length ? '全部顶点已排完，得到一个合法拓扑序。'
        : `没有零入度顶点，但还剩 ${vertices.filter(u => !done.has(u)).join('、')}：图中有环。`;
    $('[data-message]').textContent = detail + next;
  }

  function start() {
    order.length = 0;
    paint();
  }
  back.onclick = () => {
    order.pop();
    paint();
    if (back.disabled) options.find(btn => !btn.disabled)?.focus({ preventScroll: true });
  };
  reset.onclick = () => {
    start();
    options.find(btn => !btn.disabled)?.focus({ preventScroll: true });
  };
  cycle.onchange = start;
  $('.topo-controls').hidden = $('.topo-choices').hidden = false;
  start();
})();
