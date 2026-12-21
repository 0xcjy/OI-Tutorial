(() => {
  const row = (label, cells) => ({ label, cells });
  const mark = (text, state) => state ? { text, state } : text;
  const frame = (caption, ...rows) => ({ caption, rows });

  const sortFrame = (caption, records, { active = [], done = [], seen = [], held } = {}) => frame(
    caption,
    row('数组（位置从 1 开始）', records.map((text, i) => mark(text,
      active.includes(i + 1) ? 'active' : done.includes(i + 1) ? 'done' : seen.includes(i + 1) ? 'seen' : undefined))),
    ...(held === undefined ? [] : [row('暂存的记录 x', [held === '无' ? held : mark(held, 'active')])]),
  );
  const initial = ['3A', '3B', '1C', '2D'];
  const stable = ['1C', '2D', '3A', '3B'];
  const unstable = ['1C', '2D', '3B', '3A'];
  const sort = [
    {
      id: 'bubble', label: '冒泡排序', frames: [
        sortFrame('只比较数字，字母随整条记录移动。第一轮从位置 1 开始比较相邻项。', initial),
        sortFrame('第一轮：3A 与 3B 同级，不交换。', initial, { active: [1, 2] }),
        sortFrame('第一轮：位置 2 的 3B 大于位置 3 的 1C，交换这两项。', ['3A', '1C', '3B', '2D'], { active: [2, 3] }),
        sortFrame('第一轮：3B 与 2D 交换，3B 到达位置 4，本轮最大项就位。', ['3A', '1C', '2D', '3B'], { active: [3, 4] }),
        sortFrame('第二轮只扫前三项。3A 与 1C 交换，3B 不再参与比较。', ['1C', '3A', '2D', '3B'], { active: [1, 2], done: [4] }),
        sortFrame('第二轮：3A 与 2D 交换，3A 到达位置 3。', stable, { active: [2, 3], done: [4] }),
        sortFrame('第三轮：1C 小于 2D，不交换。整轮没有交换，排序结束；3A 仍在 3B 前。', stable, { done: [1, 2, 3, 4] }),
      ],
    },
    {
      id: 'selection', label: '选择排序', frames: [
        sortFrame('已排前缀为空。第一轮从位置 1 到位置 4 找最小项；同级时保留先找到的。', initial),
        sortFrame('第一轮扫描：3A 暂为最小项；3B 同级，不替换候选。', initial, { active: [1], seen: [2] }),
        sortFrame('第一轮扫描：1C 比 3A 小，成为候选；2D 比 1C 大，不替换候选。', initial, { active: [3], seen: [1, 2, 4] }),
        sortFrame('交换位置 1 的 3A 与位置 3 的 1C。1C 就位，3A 越过了同级的 3B。', ['1C', '3B', '3A', '2D'], { active: [1, 3] }),
        sortFrame('第二轮扫描位置 2 到 4，选出 2D，与位置 2 的 3B 交换。', unstable, { active: [2, 4], done: [1] }),
        sortFrame('第三轮：3B 和 3A 同级，最左的 3B 已在位置 3，不必交换。排序结束；3B 在 3A 前。', unstable, { done: [1, 2, 3, 4] }),
      ],
    },
    {
      id: 'insertion', label: '插入排序', frames: [
        sortFrame('位置 1 单独构成有序前缀，从位置 2 开始插入。', initial, { done: [1], held: '无' }),
        sortFrame('暂存位置 2 的 3B。左侧 3A 与它同级，不右移。', ['3A', '空位', '1C', '2D'], { done: [1], active: [2], held: '3B' }),
        sortFrame('把 3B 填回位置 2，有序前缀长度变为 2。', initial, { done: [1, 2], held: '无' }),
        sortFrame('暂存位置 3 的 1C；从空位左侧的 3B 开始比较。', ['3A', '3B', '空位', '2D'], { done: [1, 2], active: [3], held: '1C' }),
        sortFrame('3B 大于 1C，移到位置 3，空位左移到位置 2。', ['3A', '空位', '3B', '2D'], { active: [2, 3], held: '1C' }),
        sortFrame('3A 大于 1C，移到位置 2；空位已到开头。', ['空位', '3A', '3B', '2D'], { active: [1, 2], held: '1C' }),
        sortFrame('把 1C 填入位置 1，有序前缀长度变为 3。', ['1C', '3A', '3B', '2D'], { done: [1, 2, 3], held: '无' }),
        sortFrame('暂存位置 4 的 2D；从空位左侧的 3B 开始比较。', ['1C', '3A', '3B', '空位'], { done: [1, 2, 3], active: [4], held: '2D' }),
        sortFrame('3B 大于 2D，移到位置 4，空位左移到位置 3。', ['1C', '3A', '空位', '3B'], { active: [3, 4], held: '2D' }),
        sortFrame('3A 大于 2D，移到位置 3；空位左侧的 1C 不大于 2D，停止右移。', ['1C', '空位', '3A', '3B'], { active: [2, 3], seen: [1], held: '2D' }),
        sortFrame('把 2D 填入位置 2，排序结束；3A 仍在 3B 前。', stable, { done: [1, 2, 3, 4], held: '无' }),
      ],
    },
  ];

  const bitRow = (label, digits, marked = [], state = 'active') => row(label,
    Array.from(digits, (digit, index) => mark(digit, marked.includes(3 - index) ? state : undefined)));
  const bitPositions = row('位编号（右端为 0）', ['3', '2', '1', '0']);
  const bitFrame = (caption, ...rows) => frame(caption, bitPositions, ...rows);
  const operands = [bitRow('输入 x', '1010'), bitRow('输入 y', '1100')];
  const switchFrame = (caption, before, k, literal, applied, resultLabel, result, output) => bitFrame(
    caption,
    bitRow('操作前的 x', before, [k]),
    bitRow('m = 1ULL << k', literal, [k]),
    ...(applied ? [bitRow('~m（低四位）', applied, [k])] : []),
    bitRow(resultLabel, result, [k], 'done'),
    ...(output === undefined ? [] : [row('查询输出', [mark(output, 'done')])]),
  );
  const bitwise = [
    {
      id: 'switches', label: '开关样例：查询、置位、清零、翻转', frames: [
        bitFrame('样例初值为 10。这里只显示低四位；这五次操作都不会改变更高位。', bitRow('当前 x', '1010')),
        switchFrame('查第 1 位：按位与后不是 0，输出 1；x 不变。', '1010', 1, '0010', null, 'x & m', '0010', '1'),
        switchFrame('将第 0 位置 1：按位或只改变这一列，x 变为 1011。', '1010', 0, '0001', null, '写回 x = x | m', '1011'),
        switchFrame('清除第 3 位：掩码取反，这一列与 0 清零，其余列与 1 不变。', '1011', 3, '1000', '0111', '写回 x = x & ~m', '0011'),
        switchFrame('翻转第 1 位：这一列与 1 异或，原来的 1 变为 0。', '0011', 1, '0010', null, '写回 x = x ^ m', '0001'),
        switchFrame('查第 3 位：按位与后为 0，输出 0；x 不变。', '0001', 3, '1000', null, 'x & m', '0000', '0'),
        bitFrame('最终 x 为 0001，末行输出十进制值 1。', bitRow('最终 x', '0001', [3, 2, 1, 0], 'done'), row('样例输出（逐行）', ['1', '0', '1'])),
      ],
    },
    {
      id: 'operators', label: '与、或、异或和取反', frames: [
        bitFrame('先把 1010 和 1100 按位编号对齐，再让每一列独立运算。', ...operands),
        bitFrame('按位与：只有第 3 位两边都为 1。', ...operands, bitRow('x & y', '1000', [3], 'done')),
        bitFrame('按位或：第 1、2、3 位至少有一边为 1。', ...operands, bitRow('x | y', '1110', [3, 2, 1], 'done')),
        bitFrame('异或：只有第 1、2 位的两边不同，第 3 位的两个 1 得到 0。', ...operands, bitRow('x ^ y', '0110', [2, 1], 'done')),
        bitFrame('取反只需要 x：每一位翻转；这里只显示低四位，更高位也会翻转。', bitRow('输入 x', '1010'), bitRow('~x（低四位）', '0101', [3, 2, 1, 0], 'done')),
      ],
    },
    {
      id: 'shifts', label: '左移与右移', frames: [
        bitFrame('把 x = 1010 分别左移和右移 1 位。两次都从同一个 x 开始。', bitRow('输入 x', '1010')),
        bitFrame('左移时第 0 位补 0，原第 3 位的 1 移到第 4 位；四位示意图中不保留它，较宽类型则可以保留。', bitRow('输入 x', '1010', [3]), bitRow('x << 1（低四位）', '0100', [0], 'done')),
        bitFrame('右移时原第 0 位移出，示意图的第 3 位补 0。十进制结果 5 等于 10 整除 2。', bitRow('输入 x', '1010', [0]), bitRow('x >> 1', '0101', [3], 'done')),
      ],
    },
  ];

  const links = (entries) => row('后继数组', entries.map(([node, next, state]) => mark(`nxt[${node}] = ${next}`, state)));
  const walk = (cells) => row('从表头沿后继走', cells);
  const linkedList = [
    {
      id: 'insert-delete', label: '插入 4，再删掉 7', frames: [
        frame('表头是 1，0 表示没有后继。要把尚未入链的结点 4 插到 1 后面。',
          links([['1', '7'], ['7', '0']]), walk(['1 → 7 → 0'])),
        frame('先执行 nxt[4] = nxt[1]，把旧后继 7 写入新结点。此时从表头还走不到 4。',
          links([['1', '7', 'seen'], ['4', '7', 'active'], ['7', '0']]), walk(['1 → 7 → 0'])),
        frame('再执行 nxt[1] = 4。现在从 1 走到 4，仍能通过 4 到达原后继 7。',
          links([['1', '4', 'active'], ['4', '7', 'seen'], ['7', '0']]), walk([mark('1 → 4 → 7 → 0', 'done')])),
        frame('要删掉 4 的后继，先读 nxt[4] = 7，再读 nxt[7] = 0；此时还没有改链接。',
          links([['1', '4'], ['4', '7', 'seen'], ['7', '0', 'seen']]), walk(['1 → 4 → 7 → 0'])),
        frame('执行 nxt[4] = nxt[7]，即令 nxt[4] = 0。结点 7 的数组格不必擦掉，因为从表头已经走不到它。',
          links([['1', '4'], ['4', '0', 'active'], ['7', '0', 'blocked']]), walk([mark('1 → 4 → 0', 'done')])),
        frame('若再次删除 4 的后继，读到 nxt[4] = 0 就停止；0 不是待删结点。',
          links([['1', '4'], ['4', '0', 'seen'], ['7', '0', 'blocked']]), walk([mark('1 → 4 → 0', 'done')])),
      ],
    },
    {
      id: 'wrong-order', label: '反例：先覆盖旧后继', frames: [
        frame('同样要把 4 插到 1 后面。这次故意颠倒两条赋值的顺序。',
          links([['1', '7'], ['7', '0']]), walk(['1 → 7 → 0'])),
        frame('错误地先执行 nxt[1] = 4。旧后继 7 没有保留下来，4 的后继也还没有设置。',
          links([['1', '4', 'active'], ['4', '尚未设置', 'blocked'], ['7', '0', 'blocked']]), walk(['1 → 4（还未接上旧后继）'])),
        frame('再执行 nxt[4] = nxt[1]，此时读到的是 4 而不是 7。4 指回自己，7 仍从表头不可达。',
          links([['1', '4', 'seen'], ['4', '4', 'blocked'], ['7', '0', 'blocked']]), walk([mark('1 → 4 → 4 → …', 'blocked')])),
      ],
    },
  ];

  Object.assign(window.oiStarterDemos ??= {}, { sort, bitwise, 'linked-list': linkedList });
})();
