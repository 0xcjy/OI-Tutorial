(() => {
  const row = (label, cells) => ({ label, cells });
  const mark = (text, state) => ({ text, state });
  const frame = (caption, ...rows) => ({ caption, rows });
  const divide = [{ id: 'cross', label: '最大子段跨中点', frames: [
    frame('在第 3 项和第 4 项之间分开；跨中点的子段一定同时包含这两项。',
      row('左段', ['−2', '3', mark('−1：左段末尾', 'active')]),
      row('右段', [mark('4：右段开头', 'active'), '−5'])),
    frame('左段的最大后缀是 [3, −1]，和为 2；它必须在左段末尾结束。',
      row('左段后缀', ['−2', mark('3（选）', 'active'), mark('−1（选）', 'active')]),
      row('左段内部的最大子段', ['[3]，和为 3'])),
    frame('右段的最大前缀是 [4]，和为 4；它必须从右段开头开始。',
      row('左段后缀', ['3', '−1', '和为 2']),
      row('右段前缀', [mark('4（选）', 'active'), '−5', '和为 4'])),
    frame('跨中点的候选和是 2 + 4 = 6；与只取左段的 3、只取右段的 4 比较，整段答案为 6。',
      row('跨中点的最大子段', ['3', '−1', '4']),
      row('三个候选', ['左段：3', '右段：4', mark('跨中点：6（最大）', 'done')]))
  ] }];

  const values = [4, -2, 8, 3, 5, -1];
  function range(l, r) {
    const b = 2 ** Math.floor(Math.log2(r - l + 1));
    const left = r - b + 1, right = l + b - 1;
    const cells = (a, z) => values.map((v, i) => {
      const j = i + 1;
      const covered = a <= j && j <= z;
      const shared = left <= j && j <= right;
      return mark(`${j}：${covered ? `${v}${shared ? '（重叠）' : ''}` : '—'}`,
        covered ? shared ? 'active' : 'done' : 'blocked');
    });
    const source = row('下标：值', values.map((v, i) => `${i + 1}：${v}`));
    const a = row(`左段 [${l}, ${right}]`, cells(l, right));
    const z = row(`右段 [${left}, ${r}]`, cells(left, r));
    const maxA = Math.max(...values.slice(l - 1, right));
    const maxZ = Math.max(...values.slice(left - 1, r));
    return { id: `${l}-${r}`, label: `查询 [${l}, ${r}]`, frames: [
      frame(`查询长度为 ${r - l + 1}，取不超过它的最大二次幂 ${b} 作为两段的长度。`, source),
      frame(`从左端 ${l} 起取 ${b} 项；读取已存好的左段最大值 ${maxA}。`, a),
      frame(`在右端 ${r} 结束取 ${b} 项；读取右段最大值 ${maxZ}。标为重叠的下标出现两次。`, a, z),
      frame(`对 ${maxA} 与 ${maxZ} 取最大值得 ${Math.max(maxA, maxZ)}；同一个值参与两次不会改变最大值。`, a, z)
    ] };
  }
  Object.assign(window.oiStarterDemos ??= {}, { divide, 'sparse-table': [range(2, 6), range(3, 6), range(2, 2)] });
})();
