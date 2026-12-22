(() => {
  const fig = document.getElementById('hull-demo');
  if (!fig) return;
  const get = selector => fig.querySelector(selector);
  const xy = { A:[30,216], B:[79,216], C:[128,144], D:[177,36], E:[226,216], F:[275,108] };
  const frames = [
    ['A', '', '', '先把 A 放入栈。'],
    ['AB', '', '', '加入 B。还没有三个点可以判断转向。'],
    ['ABC', '', '', 'A、B、C 左转，叉积为 2，保留 B。'],
    ['ABCD', '', '', 'B、C、D 左转，叉积为 1，保留 C。接下来检查 E。'],
    ['ABC', 'CDE', 'D', 'C、D、E 的叉积为 −8，右转，弹出 D。'],
    ['AB', 'BCE', 'C', 'B、C、E 的叉积为 −6，仍右转，弹出 C。'],
    ['A', 'ABE', 'B', 'A、B、E 的叉积为 0。B 在线段 AE 上，但不是顶点，弹出 B。'],
    ['AE', '', '', '只剩 A，把 E 加入栈。'],
    ['AEF', '', '', 'A、E、F 的叉积为 12，左转。下链为 A、E、F。'],
  ];
  let step = 0;
  const path = keys => [...keys].map(k => xy[k].join(',')).join(' ');
  function render(i) {
    step = Math.max(0, Math.min(i, frames.length - 1));
    const [chain, trial, pop, msg] = frames[step];
    fig.dataset.step = step;
    get('[data-chain]').setAttribute('points', path(chain));
    get('[data-trial]').setAttribute('points', path(trial));
    fig.querySelectorAll('[data-p]').forEach(node => node.classList.toggle('hull-active', chain.includes(node.dataset.p)));
    const cross = get('[data-cross]');
    cross.setAttribute('visibility', pop ? 'visible' : 'hidden');
    if (pop) { cross.setAttribute('x', xy[pop][0]); cross.setAttribute('y', xy[pop][1] + 8); }
    get('[data-hull-status]').textContent = `第 ${step + 1} 步 / 共 ${frames.length} 步：${msg}`;
    get('[data-prev]').disabled = step === 0;
    get('[data-next]').disabled = step === frames.length - 1;
  }
  get('[data-next]').onclick = () => render(step + 1);
  get('[data-prev]').onclick = () => render(step - 1);
  get('[data-reset]').onclick = () => render(0);
  fig.tabIndex = 0;
  fig.addEventListener('keydown', e => {
    if (e.altKey || e.ctrlKey || e.metaKey || !['ArrowLeft', 'ArrowRight', 'Home'].includes(e.key)) return;
    e.preventDefault();
    render(e.key === 'Home' ? 0 : step + (e.key === 'ArrowLeft' ? -1 : 1));
  });
  render(0);
  get('.hull-controls').hidden = false;
})();
