(() => {
  const root = document.querySelector('.seg-trace');
  if (!root) return;
  const nodes = root.querySelectorAll('svg g');
  const buttons = root.querySelectorAll('button');
  const steps = [
    [[1], '建树：左边和为 3，右边和为 7，总和为 10。'],
    [[2], '修改 [1,2]：完整覆盖，和增加 2 × 3，记待加值 3。暂不改叶子。'],
    [[1], '回到根：用两边的新和更新总和，9 + 7 = 16。'],
    [[2], '查询 [2,4]：只需左半段的第 2 项，不能直接使用 9。'],
    [[2, 4, 5], '下传一次：两片叶子各加 3，变为 5、4。清除父标记，和仍为 9。'],
    [[5], '取 [2,2] 的和 4。位置 1 不在查询区间内。'],
    [[3], '右半段 [3,4] 完整落在查询中，直接取和 7，不再向下。'],
    [[5, 3], '合并查询结果：4 + 7 = 11。整棵树的总和仍是 16。']
  ];
  let index = 0;
  function show(next) {
    index = Math.max(0, Math.min(next, steps.length - 1));
    const [active, note] = steps[index];
    const sums = [index >= 2 ? 16 : 10, index ? 9 : 3, 7,
      index >= 4 ? 5 : 2, index >= 4 ? 4 : 1, 4, 3];
    nodes.forEach((node, i) => {
      const tag = i === 1 && index >= 1 && index < 4 ? 3 : 0;
      node.lastElementChild.textContent = `${sums[i]} / ${tag}`;
      node.classList.toggle('seg-on', active.includes(i + 1));
    });
    buttons[0].setAttribute('aria-disabled', String(index === 0));
    buttons[1].setAttribute('aria-disabled', String(index === steps.length - 1));
    root.querySelector('figcaption').textContent = `${index + 1} / ${steps.length}　${note}`;
    root.querySelector('desc').textContent = note;
  }
  buttons.forEach(button => button.addEventListener('click', () => {
    const delta = Number(button.dataset.step);
    show(delta ? index + delta : 0);
  }));
  root.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (!['ArrowLeft', 'ArrowRight', 'Home'].includes(event.key)) return;
    event.preventDefault();
    show(event.key === 'Home' ? 0 : index + (event.key === 'ArrowLeft' ? -1 : 1));
  });
  show(0);
})();
