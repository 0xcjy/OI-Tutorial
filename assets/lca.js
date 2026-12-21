(() => {
  const root = document.getElementById('lca-jump');
  if (!root) return;
  const [a, b] = root.querySelectorAll('select');
  const [prev, next, reset] = root.querySelectorAll('button');
  const up = [[0, 1, 1, 1, 2, 2, 3, 4, 5, 6, 7]];
  const dep = [0, 0], x = [0, 160, 96, 248, 48, 144, 248, 48, 144, 248, 48];
  for (let i = 1; i <= 10; ++i) {
    if (i > 1) dep[i] = dep[up[0][i]] + 1;
    for (const select of [a, b]) select.add(new Option(String(i), String(i)));
  }
  for (let j = 1; j <= 2; ++j) up.push(up[j - 1].map(v => up[j - 1][v]));
  a.value = '10';
  b.value = '9';
  let frames, index;
  function start() {
    let u = +a.value, v = +b.value;
    frames = [];
    const add = (msg, targets = []) => frames.push({ u, v, msg, targets });
    add(`深度分别是 ${dep[u]}、${dep[v]}，先让两点等深。`);
    const d = Math.abs(dep[u] - dep[v]);
    for (let j = 2; j >= 0; --j) {
      if (!((d >> j) & 1)) continue;
      const first = dep[u] > dep[v], old = first ? u : v;
      const dest = up[j][old];
      if (first) u = dest;
      else v = dest;
      add(`${first ? 'A' : 'B'} 从 ${old} 上跳 ${2 ** j} 步到 ${dest}，深度差还剩 ${Math.abs(dep[u] - dep[v])}。`);
    }
    if (u === v) {
      add(`两点重合，最近公共祖先是 ${u}。`);
    } else {
      for (let j = 2; j >= 0; --j) {
        const p = up[j][u], q = up[j][v];
        const msg = `试跳 ${2 ** j} 步：${u} → ${p}，${v} → ${q}。`;
        if (p === q) add(msg + '落点相同，保留原位。若移动，就会到达或越过最近公共祖先。', [p]);
        else {
          u = p;
          v = q;
          add(msg + '落点不同，同时上移。两个落点都在最近公共祖先下方。', [p, q]);
        }
      }
      u = v = up[0][u];
      add(`再走一条边到共同父亲，最近公共祖先是 ${u}。`);
    }
    show(0);
  }
  function show(i) {
    index = Math.max(0, Math.min(frames.length - 1, i));
    const { u, v, msg, targets } = frames[index];
    const layer = root.querySelector('svg g');
    layer.replaceChildren();
    function draw(parent, name, attrs) {
      const el = document.createElementNS('http://www.w3.org/2000/svg', name);
      for (const [k, value] of Object.entries(attrs)) el.setAttribute(k, value);
      parent.append(el);
      return el;
    }
    for (let k = 1; k <= 10; ++k) {
      const active = k === u || k === v;
      const g = draw(layer, 'g', { transform: `translate(${x[k]} ${25 + 53 * dep[k]})`, class: active ? 'here' : '' });
      if (targets.includes(k)) draw(g, 'rect', { x: -24, y: -24, width: 48, height: 48, rx: 6 });
      if (active) draw(g, 'circle', { r: 20 });
      draw(g, 'circle', { r: 16 });
      draw(g, 'text', { y: 6 }).textContent = k;
      if (active) draw(g, 'text', { x: 39, y: 6 }).textContent = (k === u ? 'A' : '') + (k === v ? 'B' : '');
    }
    root.querySelector('figcaption').textContent = `${index + 1}/${frames.length} · A 在 ${u}，B 在 ${v}。${msg}`;
    prev.setAttribute('aria-disabled', String(index === 0));
    next.setAttribute('aria-disabled', String(index === frames.length - 1));
  }
  a.onchange = b.onchange = start;
  prev.onclick = () => show(index - 1);
  next.onclick = () => show(index + 1);
  reset.onclick = () => show(0);
  root.addEventListener('keydown', e => {
    if (e.target.matches('select') || e.altKey || e.ctrlKey || e.metaKey) return;
    const action = { ArrowLeft: prev, ArrowRight: next, Home: reset }[e.key];
    if (action instanceof HTMLButtonElement) {
      e.preventDefault();
      action.click();
    }
  });
  start();
})();
