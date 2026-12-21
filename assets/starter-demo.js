(() => {
  function make(tag, text, cls) {
    const el = document.createElement(tag);
    if (text !== undefined) el.textContent = text;
    if (cls) el.className = cls;
    return el;
  }

  for (const demo of document.querySelectorAll('.starter-demo[data-demo]')) {
    const scenes = window.oiStarterDemos?.[demo.dataset.demo];
    const player = demo.querySelector('[data-player]');
    if (!player || !scenes?.length) continue;
    const controls = make('div', undefined, 'starter-controls');
    const label = make('label', '场景：');
    const select = make('select');
    for (const scene of scenes) {
      const option = make('option', scene.label);
      option.value = scene.id;
      select.append(option);
    }
    label.append(select);
    if (scenes.length > 1) controls.append(label);
    const prev = make('button', '上一步');
    const next = make('button', '下一步');
    const reset = make('button', '重置');
    for (const button of [prev, next, reset]) button.type = 'button';
    controls.append(prev, next, reset);
    const diagram = make('div', undefined, 'starter-rows');
    const status = make('p', undefined, 'starter-status');
    status.setAttribute('role', 'status');
    status.setAttribute('aria-atomic', 'true');
    player.append(controls, diagram, status);
    let step = 0;
    function render() {
      const { frames } = scenes[select.selectedIndex];
      const frame = frames[step];
      const rows = frame.rows.map(row => {
        const group = make('div', undefined, 'starter-row');
        const cells = make('div', undefined, 'starter-cells');
        for (const item of row.cells) {
          const cell = make('span', typeof item === 'string' ? item : item.text, 'starter-cell');
          if (item.state) cell.dataset.state = item.state;
          cells.append(cell);
        }
        group.append(make('strong', row.label), cells);
        return group;
      });
      diagram.replaceChildren(...rows);
      status.textContent = `第 ${step + 1} / ${frames.length} 步：${frame.caption}`;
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
