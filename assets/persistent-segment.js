(() => {
  const data = [6, 2, 8, 2, 4, 6];
  const queries = [[1, 5, 5], [2, 5, 3], [3, 6, 3]];
  const values = [2, 4, 6, 8];
  for (const el of document.querySelectorAll('.pst-demo')) {
    const get = sel => el.querySelector(sel);
    const select = get('select');
    const prev = get('[data-act=prev]');
    const next = get('[data-act=next]');
    const reset = get('[data-act=reset]');
    const fork = get('.pst-fork');
    let step = 0;
    function draw() {
      const id = select.selectedIndex;
      const [l, r, rank] = queries[id];
      const count = (i, group) => data.slice(0, i).filter(x => group.includes(x)).length;
      const diff = group => count(r, group) - count(l - 1, group);
      const formula = group => `${count(r, group)} − ${count(l - 1, group)} = ${diff(group)}`;
      let group = values, k = rank;
      for (let i = 0; i < step; i++) {
        const mid = group.length / 2;
        const c = diff(group.slice(0, mid));
        if (k <= c) group = group.slice(0, mid);
        else {
          group = group.slice(mid);
          k -= c;
        }
      }
      get('.pst-pos').innerHTML = data.map((x, i) => i >= l - 1 && i < r ? `<b>${x}</b>` : `<span>${x}</span>`).join('');
      const row = (label, fn, tag) => `<${tag}>${label}</${tag}>` + values.map(x =>
        `<${tag} class="${tag === 'strong' && group.includes(x) ? 'pst-active' : ''}">${fn([x])}</${tag}>`).join('');
      get('.pst-grid').innerHTML = row('原值', g => g[0], 'b') + row(`root[${r}]`, g => count(r, g), 'span') +
        row(`− root[${l - 1}]`, g => count(l - 1, g), 'span') + row('区间次数', diff, 'strong');
      get('.pst-current').textContent = `候选值 ${group.join('、')} · 第 ${k} 小`;
      let reason;
      if (group.length === 1) {
        fork.innerHTML = `<div class="pst-pick pst-answer">叶子 · 值 ${group[0]}<strong>${formula(group)}</strong></div>`;
        reason = `区间内有 ${diff(group)} 个 ${group[0]}，答案为 ${group[0]}。`;
      } else {
        const mid = group.length / 2;
        const halves = [group.slice(0, mid), group.slice(mid)];
        const c = diff(halves[0]);
        const pick = k <= c ? 0 : 1;
        fork.innerHTML = halves.map((g, i) => `<div class="${i === pick ? 'pst-pick' : ''}">${'左右'[i]}半 · ${g.join('、')}<strong>${formula(g)}</strong>${i === pick ? '选' + '左右'[i] + '半' : '排除'}</div>`).join('');
        reason = pick ? `${k} > ${c}，扣掉左半的 ${c} 个，去右半找第 ${k - c} 小。` : `${k} ≤ ${c}，留在左半找第 ${k} 小。`;
      }
      get('figcaption').textContent = `${'ABC'[id]}：${reason}`;
      get('.pst-nav span').textContent = `${step + 1} / 3`;
      prev.disabled = step === 0;
      next.disabled = step === 2;
    }
    function move(d) {
      step = Math.max(0, Math.min(2, step + d));
      draw();
    }
    select.onchange = () => move(-2);
    prev.onclick = () => move(-1);
    next.onclick = () => move(1);
    reset.onclick = () => { select.selectedIndex = 0; move(-2); };
    el.addEventListener('keydown', e => {
      if (e.target === select || e.altKey || e.ctrlKey || e.metaKey) return;
      if (!['ArrowLeft', 'ArrowRight', 'Home'].includes(e.key)) return;
      e.preventDefault();
      el.focus({preventScroll:true});
      if (e.key === 'Home') reset.click();
      else move(e.key === 'ArrowLeft' ? -1 : 1);
    });
    draw();
    el.querySelectorAll('[hidden]').forEach(x => { x.hidden = false; });
  }
})();
