(() => {
  function make(tag, text, cls) {
    const el = document.createElement(tag);
    if (text !== undefined) el.textContent = text;
    if (cls) el.className = cls;
    return el;
  }

  const ns = 'http://www.w3.org/2000/svg';
  const tags = new Set(['rect', 'circle', 'line', 'path', 'text', 'polyline']);
  const attrs = new Set(['class', 'x', 'y', 'rx', 'ry', 'width', 'height', 'cx', 'cy', 'r',
    'x1', 'y1', 'x2', 'y2', 'd', 'points', 'transform', 'text-anchor', 'dominant-baseline',
    'fill', 'stroke', 'stroke-width', 'stroke-dasharray', 'stroke-linecap', 'stroke-linejoin',
    'font-size', 'font-weight', 'opacity', 'vector-effect']);

  function draw(spec) {
    const svg = document.createElementNS(ns, 'svg');
    svg.classList.add('starter-svg');
    svg.setAttribute('viewBox', `0 0 ${spec.width} ${spec.height}`);
    svg.setAttribute('width', spec.width);
    svg.setAttribute('height', spec.height);
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', spec.desc ? `${spec.title}：${spec.desc}` : spec.title);
    for (const shape of spec.shapes) {
      if (!tags.has(shape.tag)) continue;
      const el = document.createElementNS(ns, shape.tag);
      for (const [key, value] of Object.entries(shape.attrs ?? {})) {
        if (attrs.has(key) && !/url\s*\(/i.test(String(value))) el.setAttribute(key, value);
      }
      if (shape.text !== undefined) el.textContent = shape.text;
      svg.append(el);
    }
    return svg;
  }

  for (const demo of document.querySelectorAll('.starter-demo[data-demo]')) {
    const scenes = window.oiStarterDemos?.[demo.dataset.demo];
    const player = demo.querySelector('[data-player]');
    if (!player || !scenes?.length) continue;
    const header = make('div', undefined, 'starter-header');
    const label = make('label', '场景');
    const select = make('select');
    for (const scene of scenes) {
      const option = make('option', scene.label);
      option.value = scene.id;
      select.append(option);
    }
    label.append(select);
    if (scenes.length > 1) header.append(label);
    const visual = make('div', undefined, 'starter-visual');
    const status = make('p', undefined, 'starter-status');
    status.setAttribute('role', 'status');
    status.setAttribute('aria-atomic', 'true');
    const controls = make('div', undefined, 'starter-controls');
    const prev = make('button', '上一步');
    const next = make('button', '下一步');
    const reset = make('button', '重置');
    for (const button of [prev, next, reset]) button.type = 'button';
    next.className = 'starter-next';
    const progress = make('progress', undefined, 'starter-progress');
    progress.setAttribute('aria-label', '演示进度');
    controls.append(prev, next, reset, progress);
    player.append(header, visual, status, controls);
    let step = 0;

    function render() {
      const { frames } = scenes[select.selectedIndex];
      const frame = frames[step];
      const content = [];
      if (frame.diagram) content.push(draw(frame.diagram));
      if (!frame.diagram || frame.showRows) {
        const summary = make('dl', undefined, 'starter-details');
        for (const row of frame.rows ?? []) {
          const group = make('div');
          group.append(make('dt', row.label), make('dd', row.cells.map(c => typeof c === 'string' ? c : c.text).join('　')));
          summary.append(group);
        }
        content.push(summary);
      }
      visual.replaceChildren(...content);
      const badge = make('span', `第 ${step + 1} / ${frames.length} 步`, 'starter-step');
      status.replaceChildren(badge, document.createTextNode(`：${frame.caption}`));
      progress.max = frames.length;
      progress.value = step + 1;
      prev.disabled = reset.disabled = step === 0;
      next.disabled = step === frames.length - 1;
    }
    prev.addEventListener('click', () => { --step; render(); });
    next.addEventListener('click', () => { ++step; render(); });
    const start = () => { step = 0; render(); };
    reset.addEventListener('click', start);
    select.addEventListener('change', start);
    start();
    player.hidden = false;
  }
})();
