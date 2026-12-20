(() => {
  const figure = document.querySelector('.demo');
  const el = selector => figure.querySelector(selector);
  const cells = Array.from(figure.querySelectorAll('.cell'));
  const a = [null, ...cells.map(c => Number(c.querySelector('text').textContent))];
  const pointers = [...figure.querySelectorAll('.pointer')];
  let frames, step;

  function start() {
    const x = Number(el('select').value);
    frames = [];
    step = 0;
    let l = 1, r = cells.length;
    while (l <= r) {
      const mid = l + Math.floor((r - l) / 2);
      const value = a[mid];
      const current = { l, r, mid };
      if (value === x) {
        frames.push({ ...current, found: true, test: `${value} = ${x}`, note: `找到目标，返回下标 ${mid}。` });
        break;
      }
      const small = value < x;
      const [first, last] = small ? [l, mid] : [mid, r];
      const range = first === last ? first : `${first} 至 ${last}`;
      if (small) l = mid + 1;
      else r = mid - 1;
      const note = l <= r ? `下一轮查找 [${l}, ${r}]。` : `区间为空，返回 -1。`;
      frames.push({ ...current, test: `${value} ${small ? '<' : '>'} ${x}`, note: `排除下标 ${range}，${note}` });
    }
    render();
  }
  function render() {
    const { l, r, mid, found = false, test, note } = frames[step];
    cells.forEach((cell, i) => {
      const j = i + 1;
      cell.classList.toggle('excluded', j < l || j > r);
      cell.classList.toggle('mid', j === mid && !found);
      cell.classList.toggle('found', j === mid && found);
    });
    const labels = new Map();
    for (const [pos, text] of [[l, 'l'], [mid, 'mid'], [r, 'r']]) {
      labels.set(pos, labels.has(pos) ? labels.get(pos) + ',' + text : text);
    }
    pointers.forEach(p => p.style.display = 'none');
    let i = 0;
    for (const [pos, text] of labels) {
      const p = pointers[i++];
      p.style.display = '';
      p.setAttribute('transform', cells[pos - 1].getAttribute('transform'));
      const label = p.querySelector('text');
      label.textContent = text;
      if (text.includes(',')) {
        label.setAttribute('textLength', '60');
        label.setAttribute('lengthAdjust', 'spacingAndGlyphs');
      } else label.removeAttribute('textLength');
      p.classList.toggle('center', pos === mid && !found);
    }
    el('#arr-desc').textContent = `当前区间 ${l} 到 ${r}，中点 ${mid}。${test}，${note}`;
    el('figcaption b').textContent = test;
    el('figcaption span').textContent = note;
    el('.steps').textContent = `第 ${step + 1} / ${frames.length} 步`;
    el('.prev').disabled = step === 0;
    el('.next').disabled = step === frames.length - 1;
  }
  el('.prev').onclick = () => { step--; render(); };
  el('.next').onclick = () => { step++; render(); };
  el('select').onchange = el('.reset').onclick = start;
  start();
})();
