(() => {
  // All three drawings use the same 360-unit width and centred text metrics.
  function drawing(title, desc, height = 202) {
    const shapes = [];
    const add = (tag, cls, attrs, text) => shapes.push({ tag, attrs: { class: cls, ...attrs }, text });
    return {
      diagram: { width: 360, height, title, desc, shapes },
      text: (x, y, value, cls = '', size = 17) => add('text', cls, {
        x, y, 'font-size': size, 'text-anchor': 'middle', 'dominant-baseline': 'central',
      }, String(value)),
      rect: (x, y, width, height, cls, rx = 5) => add('rect', cls, { x, y, width, height, rx }),
      path: (d, cls = 'op-rule') => add('path', cls, { d }),
    };
  }

  const sortFrame = (caption, records, options = {}) => ({ caption, records, ...options });
  function sortDiagram(step, previous) {
    const { records, held, done = [], compare, note, candidate } = step;
    const slots = held === undefined ? records : [...records, held];
    const before = previous ? [...previous.records, previous.held] : slots;
    const isRecord = item => item !== '空位' && item !== '无';
    const moves = slots.flatMap((item, to) => {
      const from = before.indexOf(item);
      return isRecord(item) && from !== to ? [{ item, from, to }] : [];
    });
    const desc = [`位置 1 到 4：${records.join('、')}`, held && `暂存 x：${held}`, note,
      ...moves.map(({ item, from, to }) => `${item} 从 ${from === 4 ? 'x' : from + 1} 移到 ${to === 4 ? 'x' : to + 1}`)];
    const { diagram, text, rect, path } = drawing('按关键字高度排列的记录', desc.filter(Boolean).join('。'));
    const pitch = held === undefined ? 78 : 60;
    const x = i => 37 + (i + 0.5) * pitch + (i === 4 ? 11 : 0);
    const top = item => 161 - (isRecord(item) ? Number(item[0]) : 1) * 31;
    for (const key of [1, 2, 3]) {
      const y = 161 - key * 31;
      path(`M35 ${y} H349`, 'op-rule op-dash');
      text(19, y, key, 'sd-label', 16);
    }
    path('M35 161 H349', 'op-axis');
    text(21, 182, '位置', 'sd-label', 15);
    if (held !== undefined) path('M282 65 V193', 'op-axis op-dash');

    slots.forEach((item, i) => {
      const y = top(item);
      const w = pitch - 12;
      const comparing = moves.length ? compare?.includes(i + 1) : compare[0] <= i + 1 && i + 1 <= compare[1];
      const focus = moves.some(m => m.to === i) || (candidate ? i + 1 === candidate : comparing);
      const state = !isRecord(item) ? 'op-empty' : focus ? 'sd-active' : done.includes(i + 1) ? 'sd-done' : 'sd-node';
      rect(x(i) - w / 2, y, w, 161 - y, state, 4);
      text(x(i), 145, item === '无' ? '—' : item, isRecord(item) ? 'op-number' : 'sd-label', isRecord(item) ? 21 : 16);
      text(x(i), 182, i === 4 ? '暂存 x' : i + 1, focus ? 'sd-accent' : 'sd-label', i === 4 ? 15 : 17);
    });

    if (moves.length) {
      text(21, 20, '移前', 'sd-label', 15);
      slots.forEach((_, i) => text(x(i), 20, isRecord(before[i]) ? before[i] : '—',
        moves.some(m => m.from === i) ? 'sd-accent' : 'sd-label', 18));
      for (const { from, to, item } of moves) {
        const a = x(from), b = x(to), y = top(item) - 5;
        const curve = `M${a} 34 C${a} 48 ${b} 44 ${b} 58 V${y}`;
        // Break the lower trajectory at a crossing so both records can be traced.
        path(curve, 'op-halo');
        path(`${curve} m-4 -6 l4 6 4 -6`, 'op-arrow');
      }
    } else {
      const [a, b] = compare.map(i => x(i - 1));
      const mid = (a + b) / 2;
      text(mid, 21, note, 'sd-accent', 17);
      path(`M${a} 54 V43 H${b} V54`, 'op-arrow');
    }
    return diagram;
  }
  const initial = ['3A', '3B', '1C', '2D'];
  const stable = ['1C', '2D', '3A', '3B'];
  const unstable = ['1C', '2D', '3B', '3A'];
  const sort = [
    {
      id: 'bubble', label: '冒泡排序', frames: [
        sortFrame('只比较数字，字母随整条记录移动。第一轮从位置 1 开始比较相邻项。', initial, { compare: [1, 2], note: '先比相邻两项' }),
        sortFrame('第一轮：3A 与 3B 同级，不交换。', initial, { compare: [1, 2], note: '3 = 3，不交换' }),
        sortFrame('第一轮：位置 2 的 3B 大于位置 3 的 1C，交换这两项。', ['3A', '1C', '3B', '2D']),
        sortFrame('第一轮：3B 与 2D 交换，3B 到达位置 4，本轮最大项就位。', ['3A', '1C', '2D', '3B'], { done: [4] }),
        sortFrame('第二轮只扫前三项。3A 与 1C 交换，3B 不再参与比较。', ['1C', '3A', '2D', '3B'], { done: [4] }),
        sortFrame('第二轮：3A 与 2D 交换，3A 到达位置 3。', stable, { done: [3, 4] }),
        sortFrame('第三轮：1C 小于 2D，不交换。整轮没有交换，排序结束；3A 仍在 3B 前。', stable, { compare: [1, 2], note: '1 < 2，不交换', done: [1, 2, 3, 4] }),
      ],
    },
    {
      id: 'selection', label: '选择排序', frames: [
        sortFrame('已排前缀为空。第一轮从位置 1 到位置 4 找最小项；同级时保留先找到的。', initial, { compare: [1, 4], note: '在这四项中找最小值' }),
        sortFrame('第一轮扫描：3A 暂为最小项；3B 同级，不替换候选。', initial, { compare: [1, 2], candidate: 1, note: '最小项仍是 3A' }),
        sortFrame('第一轮扫描：1C 比 3A 小，成为候选；2D 比 1C 大，不替换候选。', initial, { compare: [3, 4], candidate: 3, note: '最小项是 1C' }),
        sortFrame('交换位置 1 的 3A 与位置 3 的 1C。1C 就位，3A 越过了同级的 3B。', ['1C', '3B', '3A', '2D'], { done: [1] }),
        sortFrame('第二轮扫描位置 2 到 4，选出 2D，与位置 2 的 3B 交换。', unstable, { done: [1, 2] }),
        sortFrame('第三轮：3B 和 3A 同级，最左的 3B 已在位置 3，不必交换。排序结束；3B 在 3A 前。', unstable, { compare: [3, 4], note: '3 = 3，不交换', done: [1, 2, 3, 4] }),
      ],
    },
    {
      id: 'insertion', label: '插入排序', frames: [
        sortFrame('位置 1 单独构成有序前缀，从位置 2 开始插入。', initial, { compare: [1, 1], note: '有序', done: [1], held: '无' }),
        sortFrame('暂存位置 2 的 3B。左侧 3A 与它同级，不右移。', ['3A', '空位', '1C', '2D'], { compare: [1, 5], done: [1], held: '3B' }),
        sortFrame('把 3B 填回位置 2，有序前缀长度变为 2。', initial, { done: [1, 2], held: '无' }),
        sortFrame('暂存位置 3 的 1C；从空位左侧的 3B 开始比较。', ['3A', '3B', '空位', '2D'], { compare: [2, 5], done: [1, 2], held: '1C' }),
        sortFrame('3B 大于 1C，移到位置 3，空位左移到位置 2。', ['3A', '空位', '3B', '2D'], { held: '1C' }),
        sortFrame('3A 大于 1C，移到位置 2；空位已到开头。', ['空位', '3A', '3B', '2D'], { held: '1C' }),
        sortFrame('把 1C 填入位置 1，有序前缀长度变为 3。', ['1C', '3A', '3B', '2D'], { done: [1, 2, 3], held: '无' }),
        sortFrame('暂存位置 4 的 2D；从空位左侧的 3B 开始比较。', ['1C', '3A', '3B', '空位'], { compare: [3, 5], done: [1, 2, 3], held: '2D' }),
        sortFrame('3B 大于 2D，移到位置 4，空位左移到位置 3。', ['1C', '3A', '空位', '3B'], { held: '2D' }),
        sortFrame('3A 大于 2D，移到位置 3；空位左侧的 1C 不大于 2D，停止右移。', ['1C', '空位', '3A', '3B'], { compare: [1, 5], held: '2D' }),
        sortFrame('把 2D 填入位置 2，排序结束；3A 仍在 3B 前。', stable, { done: [1, 2, 3, 4], held: '无' }),
      ],
    },
  ];

  for (const scene of sort) {
    scene.frames.forEach((step, i) => { step.diagram = sortDiagram(step, scene.frames[i - 1]); });
  }

  const bitRow = (label, digits) => ({ label, digits });
  const operands = [bitRow('输入 x', '1010'), bitRow('输入 y', '1100')];
  function bitFrame(caption, inputs, result, { k, output, shift, summary } = {}) {
    const [first] = inputs;
    const single = !result && inputs.length === 1;
    const footer = summary ?? (output !== undefined ? `查询输出 ${output}，x 仍为 ${first.digits}`
      : k !== undefined ? `写回 x = ${result.digits}（十进制 ${parseInt(result.digits, 2)}）`
      : result ? `低四位：${result.digits}（十进制 ${parseInt(result.digits, 2)}）` : '各列独立计算，不进位');
    const desc = [...inputs, result].filter(Boolean).map(r => `${r.label}：${r.digits}`).join('；');
    const { diagram, text, rect, path } = drawing('低四位，从第 3 位到第 0 位', `${desc}。${footer}`, 218);
    const x = i => 130 + i * 57;
    const positions = [3, 2, 1, 0];
    if (single) {
      inputs = [...inputs, bitRow('位权', '8421')];
      const terms = [...first.digits].map((digit, i) => Number(digit) * (8 >> i));
      result = bitRow('计入值', terms.join(''));
    }
    text(55, 22, '位编号', 'sd-label', 16);
    for (const [i, bit] of positions.entries()) {
      const focus = k !== undefined ? bit === k : !shift && result && (result.digits[i] !== '0' || result.label === '~x');
      if (focus) rect(x(i) - 23, 8, 46, 169, 'sd-done', 7);
      if (bit === k) path(`M${x(i) - 17} 36 h34`, 'op-arrow');
      text(x(i), 22, bit, focus ? 'sd-accent' : 'sd-label', 17);
      if (i !== 0 && !shift) path(`M${x(i) - 28.5} 43 V173`, 'op-rule');
    }
    const digits = ({ label, digits }, y, cls) => {
      text(55, y, label, cls, 18);
      [...digits].forEach((value, i) => text(x(i), y, value, `op-number ${cls}`, 23));
    };
    const ys = inputs.length === 3 ? [54, 83, 112] : [58, 103];
    inputs.forEach((input, i) => digits(input, ys[i], ''));
    if (shift) {
      for (let i = 0; i < 4; i++) {
        const to = i + shift;
        const end = to < 0 ? 88 : to > 3 ? 342 : x(to);
        const y = to < 0 || to > 3 ? 111 : 134;
        path(`M${x(i)} 77 L${end} ${y} l${-shift * 8} -2 M${end} ${y} l${-shift} -8`,
          y === 111 ? 'op-arrow op-dash' : 'op-arrow');
      }
      const zero = x(shift === 1 ? 0 : 3);
      text(zero, 102, '补 0', 'sd-accent', 16);
      path(`M${zero} 116 V134 m-4 -6 l4 6 4 -6`, 'op-arrow');
    } else {
      path('M17 133 H339', 'op-axis');
    }
    if (result) digits(result, 155, 'sd-accent');
    else text(216, 155, '从右边第 0 位开始', 'sd-label');
    text(180, 195, footer, 'op-foot');
    return { caption, diagram };
  }
  function switchFrame(caption, before, k, literal, applied, resultLabel, result, output) {
    const inputs = [bitRow('输入 x', before), bitRow('掩码 m', literal)];
    if (applied) inputs.push(bitRow('取反 ~m', applied));
    return bitFrame(caption, inputs, bitRow(resultLabel, result), { k, output });
  }
  const bitwise = [
    {
      id: 'switches', label: '开关样例：查询、置位、清零、翻转', frames: [
        bitFrame('样例初值为 10。这里只显示低四位；这五次操作都不会改变更高位。', [bitRow('当前 x', '1010')], null, { summary: '8 + 2 = 10' }),
        switchFrame('查第 1 位：按位与后不是 0，输出 1；x 不变。', '1010', 1, '0010', null, 'x & m', '0010', '1'),
        switchFrame('将第 0 位置 1：按位或只改变这一列，x 变为 1011。', '1010', 0, '0001', null, 'x | m', '1011'),
        switchFrame('清除第 3 位：掩码取反，这一列与 0 清零，其余列与 1 不变。', '1011', 3, '1000', '0111', 'x & ~m', '0011'),
        switchFrame('翻转第 1 位：这一列与 1 异或，原来的 1 变为 0。', '0011', 1, '0010', null, 'x ^ m', '0001'),
        switchFrame('查第 3 位：按位与后为 0，输出 0；x 不变。', '0001', 3, '1000', null, 'x & m', '0000', '0'),
        bitFrame('最终 x 为 0001，末行输出十进制值 1。', [bitRow('最终 x', '0001')], null, { summary: '逐行输出：1、0、1' }),
      ],
    },
    {
      id: 'operators', label: '与、或、异或和取反', frames: [
        bitFrame('先把 1010 和 1100 按位编号对齐，再让每一列独立运算。', operands),
        bitFrame('按位与：只有第 3 位两边都为 1。', operands, bitRow('x & y', '1000')),
        bitFrame('按位或：第 1、2、3 位至少有一边为 1。', operands, bitRow('x | y', '1110')),
        bitFrame('异或：只有第 1、2 位的两边不同，第 3 位的两个 1 得到 0。', operands, bitRow('x ^ y', '0110')),
        bitFrame('取反只需要 x：每一位翻转；这里只显示低四位，更高位也会翻转。', [operands[0]], bitRow('~x', '0101')),
      ],
    },
    {
      id: 'shifts', label: '左移与右移', frames: [
        bitFrame('把 x = 1010 分别左移和右移 1 位。两次都从同一个 x 开始。', [operands[0]], null, { summary: '8 + 2 = 10' }),
        bitFrame('左移时第 0 位补 0，原第 3 位的 1 移到第 4 位；四位示意图中不保留它，较宽类型则可以保留。', [operands[0]], bitRow('x << 1', '0100'), { shift: -1, summary: '第 3 位移出图外，第 0 位补 0' }),
        bitFrame('右移时原第 0 位移出，示意图的第 3 位补 0。十进制结果 5 等于 10 整除 2。', [operands[0]], bitRow('x >> 1', '0101'), { shift: 1, summary: '第 0 位移出图外，第 3 位补 0' }),
      ],
    },
  ];

  // null means the link hasn't been assigned; 0 is an assigned end marker.
  function linkFrame(caption, after1, after4, { write, read = [] } = {}) {
    const next = { 1: after1, 4: after4, 7: 0 };
    const x = { 1: 42, 4: 138, 7: 234, 0: 326 };
    const visited = new Set();
    let node = 1;
    while (node && !visited.has(node)) {
      visited.add(node);
      node = next[node];
    }
    const cycle = visited.has(node);
    const walk = [...visited, node ?? '?', ...(cycle ? ['…'] : [])].join(' → ');
    const desc = Object.entries(next).map(([id, to]) => `nxt[${id}] = ${to ?? '未设置'}`);
    const { diagram, text, rect, path } = drawing('后继链接', `${desc.join('；')}。从表头走：${walk}`);
    for (const id of [1, 4, 7]) {
      const a = x[id], to = next[id], b = x[to];
      const detached = !visited.has(id);
      const loop = id === to;
      const edge = detached && id !== write ? 'op-axis op-dash' : id === write ? 'op-arrow' : 'op-axis';
      if (loop) {
        path(`M${a - 17} 54 C${a - 58} -4 ${a + 58} -4 ${a + 17} 50 l-1 -9 M${a + 17} 50 l9 -3`, 'op-loop');
      } else if (to !== null && b - a > 100) {
        const tip = to === 0 ? 66 : 50;
        path(`M${a} 54 V41 Q${a} 21 ${a + 20} 21 H${b - 20} Q${b} 21 ${b} 41 V${tip} m-5 -7 l5 7 5 -7`, edge);
      } else if (to !== null) {
        const end = b - (to === 0 ? 22 : 36);
        path(`M${a + 32} 89 H${end} m-7 -5 l7 5 -7 5`, edge);
      }
      const state = loop ? 'sd-warn' : id === write ? 'sd-active' : detached ? 'op-empty' : 'sd-node';
      rect(a - 32, 54, 64, 69, state, 8);
      path(`M${a - 31} 91 h62`, 'op-rule');
      text(a, 72, id, detached ? 'sd-label op-number' : 'op-number', 23);
      text(a, 107, `nxt ${to ?? '?'}`, loop ? 'sd-warn' : read.includes(id) || id === write ? 'sd-accent' : 'sd-label', 16);
      const role = loop ? '自环' : detached ? (id === 4 ? '未入链' : '不可达')
        : to === null ? '未设置' : id === write ? '写入' : read.includes(id) ? '读取' : id === 1 ? '表头' : '';
      if (role) text(a, 142, role, loop ? 'sd-warn' : detached ? 'sd-label' : 'sd-accent', 16);
    }
    path('M308 70 H344 V108 H308 Z M308 108 L344 70', 'op-axis');
    text(326, 142, '空 0', 'sd-label', 16);
    path('M12 161 H348');
    text(63, 181, '从表头走', 'sd-label', 16);
    text(220, 181, walk, cycle ? 'sd-warn op-number' : 'op-number', 19);
    return { caption, diagram };
  }
  const linkedList = [
    {
      id: 'insert-delete', label: '插入 4，再删掉 7', frames: [
        linkFrame('表头是 1，0 表示没有后继。要把尚未入链的结点 4 插到 1 后面。', 7, null),
        linkFrame('先执行 nxt[4] = nxt[1]，把旧后继 7 写入新结点。此时从表头还走不到 4。', 7, 7, { write: 4, read: [1] }),
        linkFrame('再执行 nxt[1] = 4。现在从 1 走到 4，仍能通过 4 到达原后继 7。', 4, 7, { write: 1 }),
        linkFrame('要删掉 4 的后继，先读 nxt[4] = 7，再读 nxt[7] = 0；此时还没有改链接。', 4, 7, { read: [4, 7] }),
        linkFrame('执行 nxt[4] = nxt[7]，即令 nxt[4] = 0。结点 7 的数组格不必擦掉，因为从表头已经走不到它。', 4, 0, { write: 4 }),
        linkFrame('若再次删除 4 的后继，读到 nxt[4] = 0 就停止；0 不是待删结点。', 4, 0, { read: [4] }),
      ],
    },
    {
      id: 'wrong-order', label: '反例：先覆盖旧后继', frames: [
        linkFrame('同样要把 4 插到 1 后面。这次故意颠倒两条赋值的顺序。', 7, null),
        linkFrame('错误地先执行 nxt[1] = 4。旧后继 7 没有保留下来，4 的后继也还没有设置。', 4, null, { write: 1 }),
        linkFrame('再执行 nxt[4] = nxt[1]，此时读到的是 4 而不是 7。4 指回自己，7 仍从表头不可达。', 4, 4, { write: 4, read: [1] }),
      ],
    },
  ];

  Object.assign(window.oiStarterDemos ??= {}, { sort, bitwise, 'linked-list': linkedList });
})();
