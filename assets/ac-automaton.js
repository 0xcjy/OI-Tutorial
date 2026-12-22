(() => {
  const fig = document.getElementById('ac-automaton');
  if (!fig) return;
  const text = 'shershe';
  const frames = [
    [0, 'root', '从根开始，下一位是 s。'],
    [1, 's', '沿 s 边到达 s，它是 she 的前缀。'],
    [2, 'sh', '沿 h 边到达 sh，还差一个 e。'],
    [3, 'she', '读到 e，she 与它的后缀 he 同时结束。', ['she', 'he'], 'she'],
    [3, 'he', 'she 没有 r 边，沿 fail 退到 he。尚未读第 4 位的 r，不重复计数。', [], 'she'],
    [4, 'her', '从 he 读 r 到 her。her 还不是完整模式。'],
    [5, 'hers', '沿 s 边读完 hers，末尾的 s 也能作为新模式的开头。', ['hers']],
    [5, 's', 'hers 没有 h 边，沿 fail 退到 s。第 6 位的 h 仍待处理。', [], 'hers'],
    [6, 'sh', '从 s 读 h 到 sh，保留了第 5 位的 s。'],
    [7, 'she', '读到 e，再次同时匹配 she 和 he。共找到 he 两次、she 两次、hers 一次。', ['she', 'he'], 'she']
  ];
  const get = selector => fig.querySelector(selector);
  let step = 0;
  function show(index) {
    step = Math.max(0, Math.min(index, frames.length - 1));
    const [length, state, message, hits = [], link] = frames[step];
    fig.dataset.step = step;
    fig.dataset.state = state;
    get('[data-prefix]').textContent = text.slice(0, length);
    get('[data-rest]').textContent = text.slice(length);
    fig.querySelectorAll('[data-node]').forEach(node => {
      node.classList.toggle('ac-current', node.dataset.node === state);
      node.classList.toggle('ac-hit', hits.includes(node.dataset.node));
    });
    fig.querySelectorAll('[data-link]').forEach(edge => {
      edge.classList.toggle('ac-used', edge.dataset.link === link);
    });
    get('figcaption').textContent = `已读 ${length}/7 · ${message}`;
    get('[data-action="prev"]').setAttribute('aria-disabled', String(step === 0));
    get('[data-action="next"]').setAttribute('aria-disabled', String(step === frames.length - 1));
  }
  get('[data-action="prev"]').addEventListener('click', () => show(step - 1));
  get('[data-action="next"]').addEventListener('click', () => show(step + 1));
  get('[data-action="reset"]').addEventListener('click', () => show(0));
  fig.addEventListener('keydown', event => {
    if (event.altKey || event.metaKey || event.ctrlKey || event.shiftKey) return;
    if (!['ArrowLeft', 'ArrowRight', 'Home'].includes(event.key)) return;
    event.preventDefault();
    show(event.key === 'Home' ? 0 : step + (event.key === 'ArrowLeft' ? -1 : 1));
  });
  show(0);
  get('.ac-buttons').hidden = false;
  get('small').hidden = false;
})();
