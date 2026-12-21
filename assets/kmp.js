(() => {
  const root = document.querySelector('#kmp-align');
  if (!root) return;
  const group = root.querySelector('g');
  const caption = root.querySelector('figcaption');
  const [prev, next, reset] = root.querySelectorAll('button');
  const s = 'AAABAABA', p = 'AABA', pi = [0, 1, 0, 1];
  const frames = [], hits = [];
  let i = 0, j = 0, step = 0;
  function save(note) {
    frames.push({ i, j, note, starts: hits.join('、') || '暂无' });
  }
  save('从两个串的首字符开始。');
  while (i < s.length) {
    if (s[i] !== p[j]) {
      const why = `${s[i]} ≠ ${p[j]}。`;
      if (j) {
        const old = j;
        j = pi[j - 1];
        save(`${why}保留 pi[${old - 1}] = ${j} 个字符，仍比较文本下标 ${i}。`);
      } else {
        ++i;
        save(`${why}没有更短的前缀，跳过这个文本字符。`);
      }
      continue;
    }
    const c = s[i];
    ++i;
    ++j;
    if (j === p.length) {
      hits.push(i - j + 1);
      save(`两个 ${c} 相等，已匹配整个模式。报告起点 ${i - j + 1}。`);
      if (i === s.length) break;
      j = pi[j - 1];
      save(`末尾 A 也是前缀。保留 pi[3] = ${j} 个字符，不读新字符。`);
    } else {
      save(`两个 ${c} 相等，已匹配长度增加到 ${j}。`);
    }
  }
  function add(name, attrs, content = '') {
    const el = document.createElementNS('http://www.w3.org/2000/svg', name);
    for (const [key, value] of Object.entries(attrs)) el.setAttribute(key, value);
    el.textContent = content;
    group.appendChild(el);
  }
  function show(index) {
    step = Math.max(0, Math.min(frames.length - 1, index));
    const f = frames[step];
    group.replaceChildren();
    ['下标', '文本', '模式'].forEach((name, k) => {
      add('text', { x: 21, y: [20, 57, 104][k], class: 'kmp-label' }, name);
    });
    function cell(col, y, value) {
      const x = 44 + 34 * col;
      const kept = col >= f.i - f.j && col < f.i;
      add('rect', { x, y, width: 30, height: 36, rx: 5, class: kept ? 'kmp-kept' : '' });
      add('text', { x: x + 15, y: y + 24 }, value);
      if (kept) add('path', { d: `M${x + 5} ${y + 31}h20` });
    }
    [...s].forEach((c, k) => {
      add('text', { x: 59 + 34 * k, y: 20, class: 'kmp-label' }, k);
      cell(k, 33, c);
    });
    [...p].forEach((c, k) => cell(f.i - f.j + k, 80, c));
    const compare = f.i < s.length && f.j < p.length;
    if (compare) add('rect', { x: 42 + 34 * f.i, y: 29, width: 34, height: 91, rx: 7, class: 'kmp-next' });
    const pair = compare ? `待比较：${s[f.i]} 与 ${p[f.j]}。` : '';
    caption.textContent = `第 ${step + 1}/${frames.length} 帧，i = ${f.i}，j = ${f.j}。${f.note}${pair}已报告起点（从 1 开始）：${f.starts}。`;
    prev.setAttribute('aria-disabled', String(step === 0));
    next.setAttribute('aria-disabled', String(step === frames.length - 1));
  }
  prev.addEventListener('click', () => show(step - 1));
  next.addEventListener('click', () => show(step + 1));
  reset.addEventListener('click', () => show(0));
  root.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (!['ArrowLeft', 'ArrowRight', 'Home'].includes(event.key)) return;
    event.preventDefault();
    show(event.key === 'Home' ? 0 : step + (event.key === 'ArrowRight' ? 1 : -1));
  });
  show(0);
})();
