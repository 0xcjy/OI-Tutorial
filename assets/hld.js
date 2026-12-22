(() => {
  const root = document.getElementById('hld-path');
  if (!root) return;
  const steps = [
    ['路径为 5 → 2 → 1 → 3 → 7。两端的链顶是 5 和 7。', '', ''],
    ['链顶 5、7 等深。取点 5，从 5 跳到 2，剩下 2 到 7。', '[4,4]', 'M130 157 86 91'],
    ['链顶 7 比 1 深。取点 7，从 7 跳到 3，剩下 3 到 2。', '[7,7]', 'M294 157 250 91'],
    ['链顶 3 比 1 深。取点 3，从 3 跳到 1，剩下 1 到 2。', '[5,5]', 'M250 91 168 25'],
    ['点 1、2 同链，取完最后两点。共 5 个点，初始点权和为 18。', '[1,2]', 'M168 25 86 91']
  ];
  const back = root.querySelector('[data-action="back"]');
  const next = root.querySelector('[data-action="next"]');
  let i = 0;
  function show(n) {
    i = Math.max(0, Math.min(n, steps.length - 1));
    root.dataset.step = String(i);
    root.querySelectorAll('[data-part]').forEach(node => {
      const part = Number(node.dataset.part);
      node.classList.toggle('current', part === i);
      node.classList.toggle('past', part < i);
    });
    root.querySelector('.jump').setAttribute('d', steps[i][2]);
    root.querySelector('.reason').textContent = `第 ${i} / 4 步：${steps[i][0]}`;
    const ranges = steps.slice(1, i + 1).map(step => step[1]);
    root.querySelector('.ranges').textContent = '已取区间：' + (ranges.join('、') || '无');
    back.setAttribute('aria-disabled', String(i === 0));
    next.setAttribute('aria-disabled', String(i === steps.length - 1));
  }
  back.addEventListener('click', () => show(i - 1));
  next.addEventListener('click', () => show(i + 1));
  root.querySelector('[data-action="reset"]').addEventListener('click', () => show(0));
  root.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (!['ArrowLeft', 'ArrowRight', 'Home'].includes(event.key)) return;
    event.preventDefault();
    show(event.key === 'Home' ? 0 : i + (event.key === 'ArrowLeft' ? -1 : 1));
  });
  show(0);
  root.querySelector('.controls').hidden = false;
})();
