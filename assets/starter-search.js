(() => {
  const cell = (text, state) => ({ text, state });
  const row = (label, cells) => ({ label, cells });
  const itemText = (item) => typeof item === 'string' ? item : item.text;
  function frame(caption, rows, diagram) {
    diagram.desc = rows.map(({ label, cells }) => `${label}：${cells.map(itemText).join('，')}`).join('。');
    return { caption, rows, diagram };
  }

  // Shared drawing coordinates are independent of the player and viewport size.
  function drawing(title, height) {
    const shapes = [];
    function add(tag, cls, attrs, text) {
      shapes.push({ tag, attrs: { ...attrs, class: cls }, text });
    }
    const text = (x, y, value, cls = 'ss-text') => add('text', cls, { x, y }, String(value));
    const rect = (x, y, width, h, cls, rx = 5) => add('rect', cls, { x, y, width, height: h, rx });
    const circle = (cx, cy, r, cls) => add('circle', cls, { cx, cy, r });
    const path = (d, cls = 'ss-link') => add('path', cls, { d });
    const line = (x1, y1, x2, y2, cls = 'ss-rule') => add('line', cls, { x1, y1, x2, y2 });
    return { diagram: { width: 336, height, title, shapes }, text, rect, circle, path, line };
  }
  const scenario = (id, label, frames) => ({ id, label, frames });

  function recursion() {
    const values = [4, -2, 7, 1, -3];
    const stack = [];
    const frames = [];
    let returned = '无';
    const name = (l, r) => `sum(${l}, ${r})`;

    function drawStack() {
      const { diagram, text, rect, line, path, circle } = drawing('区间求和的数组与调用栈', 282);
      const top = stack.at(-1);
      const x = (i) => 43 + 62 * (i - 1);
      rect(12, 26, 310, 36, 'ss-node');
      if (top) rect(x(top.l) - 31, 26, (top.r - top.l + 1) * 62, 36, 'ss-current');
      values.forEach((value, i) => {
        if (i) line(x(i + 1) - 31, 29, x(i + 1) - 31, 59);
        text(x(i + 1), 13, `a[${i + 1}]`, 'ss-sub');
        text(x(i + 1), 45, value, 'ss-value');
      });

      if (!top) {
        // With an empty stack, preview the split or review the returned sums.
        const finished = returned !== '无';
        text(168, 86, finished ? '调用栈已清空 · 各段的和' : '调用栈为空 · 区间拆分顺序', 'ss-strong');
        function branch(l, r, y) {
          const cx = (x(l) + x(r)) / 2;
          let sum = values[l - 1];
          if (l < r) {
            const mid = Math.floor((l + r) / 2);
            const child = (a, b) => {
              const childX = (x(a) + x(b)) / 2;
              path(`M${cx} ${y + 12} V${y + 21} H${childX} V${y + 32}`);
              return branch(a, b, y + 44);
            };
            sum = child(l, mid) + child(mid + 1, r);
          }
          rect(cx - 25, y - 13, 50, 26, y === 120 ? 'ss-current' : 'ss-node');
          text(cx, y, finished ? sum : `[${l},${r}]`, y === 120 ? 'ss-strong' : 'ss-text');
          return sum;
        }
        branch(1, values.length, 120);
        return diagram;
      }

      text(28, 87, '层', 'ss-sub');
      text(102, 87, '调用栈', 'ss-sub');
      text(192, 87, '左半', 'ss-sub');
      text(248, 87, '右半', 'ss-sub');
      line(28, 117, 28, 228, 'ss-link');
      for (let depth = 0; depth < 4; depth++) {
        const y = 117 + 37 * depth;
        const call = stack[depth];
        const active = call === top;
        circle(28, y, 12, active ? 'ss-current' : 'ss-node');
        text(28, y, depth + 1, active ? 'ss-strong' : 'ss-sub');
        if (!call) {
          line(50, y + 15, 270, y + 15, 'ss-guide');
          continue;
        }
        const { l, r, halves } = call;
        rect(50, y - 15, 220, 30, active ? 'ss-current' : 'ss-node');
        text(102, y, name(l, r), active ? 'ss-strong' : 'ss-text');
        line(155, y - 10, 155, y + 10);
        if (l < r) {
          [0, 1].forEach((side) => text(192 + 56 * side, y, halves[side] ?? '—', halves[side] == null ? 'ss-sub' : 'ss-strong'));
        } else {
          text(214, y, `a[${l}] = ${values[l - 1]}`, 'ss-strong');
        }
        if (active) {
          path(`M286 ${y - 5} l-7 5 7 5`, 'ss-trace');
          text(309, y, '栈顶', 'ss-strong');
        }
      }
      text(168, 266, `最近返回：${returned}`, 'ss-text');
      return diagram;
    }

    function record(caption) {
      const stackRows = stack.map(({ l, r, halves }, index) => {
        const parts = [cell(name(l, r), index === stack.length - 1 ? 'active' : 'seen')];
        if (l < r) {
          parts.push(`左半 ${halves[0] ?? '未返回'}`, `右半 ${halves[1] ?? '未返回'}`);
        } else {
          parts.push(`单元素 ${values[l - 1]}`);
        }
        return row(`第 ${index + 1} 层 · ${index === stack.length - 1 ? '栈顶' : '等待'}`, parts);
      });
      frames.push(frame(caption, [
        row('数组（下标：值）', values.map((value, i) => `${i + 1}：${value}`)),
        ...(stackRows.length ? stackRows : [row('调用栈', ['空'])]),
        row('最近一次返回', [returned])
      ], drawStack()));
    }

    function sum(l, r, enter, side) {
      const call = { l, r, halves: [] };
      stack.push(call);
      record(enter);
      const current = name(l, r);
      let value;
      let reason;
      if (l === r) {
        value = values[l - 1];
        reason = `${current} 是单元素区间，直接取 a[${l}] = ${value}`;
      } else {
        const mid = Math.floor((l + r) / 2);
        const left = sum(l, mid, `${current} 取中点 ${mid}，先调用左半 ${name(l, mid)}。`, 0);
        const right = sum(mid + 1, r, `${current} 已保存左半结果 ${left}，再调用右半 ${name(mid + 1, r)}。`, 1);
        value = left + right;
        reason = `${current} 把左右结果 ${left} 和 ${right} 相加`;
      }
      stack.pop();
      const parent = stack[stack.length - 1];
      if (parent) parent.halves[side] = value;
      returned = `${current} → ${value}`;
      record(`${reason}，返回 ${value} 并移除栈顶帧。${parent ? `上一层保存${side === 0 ? '左' : '右'}半结果。` : '调用栈清空。'}`);
      return value;
    }

    record('从下标 1 到 5 求和，尚未调用 sum。');
    sum(1, values.length, '调用 sum(1, 5)，整段区间的栈帧入栈。');
    return [scenario('range-sum', '区间求和', frames)];
  }

  function backtracking() {
    const candidates = [1, 2, 3];
    const prefix = [];
    const used = new Set();
    const output = [];
    const frames = [];

    function drawChoices(changed) {
      const { diagram, text, rect, path, line, circle } = drawing('全排列的搜索树和占用表', 273);
      const current = prefix.join('');
      const emitted = output.map((word) => word.replaceAll(' ', ''));
      text(47, 21, `dep = ${prefix.length + 1}`, 'ss-strong');
      text(280, 21, `已输出 ${output.length} / 6`, 'ss-text');

      // Each subtree keeps its leaf columns even after dfs has returned.
      function branch(word, x, y, span) {
        const selected = current.startsWith(word);
        const done = emitted.some((perm) => perm.startsWith(word));
        const children = candidates.filter((n) => !word.includes(n));
        children.forEach((n, i) => {
          const width = span / children.length;
          const childX = x - span / 2 + width * (i + 0.5);
          const child = word + n;
          const onPath = current.startsWith(child);
          const explored = emitted.some((perm) => perm.startsWith(child));
          path(`M${x} ${y + 13} C${x} ${y + 23} ${childX} ${y + 23} ${childX} ${y + 34}`,
            onPath ? 'ss-trace' : explored ? 'ss-past' : 'ss-link');
          branch(child, childX, y + 48, width);
        });
        const cls = current === word ? 'ss-current' : selected || done ? 'ss-filled' : 'ss-node';
        if (word.length < 2) circle(x, y, 15, cls);
        else {
          const w = word.length === 2 ? 35 : 46;
          rect(x - w / 2, y - 14, w, 28, cls);
        }
        text(x, y, word || '空', selected ? 'ss-strong' : done ? 'ss-text' : 'ss-sub');
        if (!children.length && done) path(`M${x - 6} ${y + 23} l4 4 8 -8`, 'ss-trace');
      }
      branch('', 168, 23, 324);
      line(8, 208, 328, 208);
      candidates.forEach((num, i) => {
        const x = 58 + 110 * i;
        if (i) line(x - 55, 220, x - 55, 261);
        text(x, 228, `used[${num}]`, 'ss-sub');
        text(x, 251, used.has(num) ? '占用' : '空闲', num === changed ? 'ss-strong' : 'ss-text');
        if (num === changed) line(x - 20, 264, x + 20, 264, 'ss-trace');
      });
      return diagram;
    }

    function record(caption, changed, state) {
      frames.push(frame(caption, [
        row('已填前缀（位置：数字）', candidates.map((pos) => `${pos}：${prefix[pos - 1] ?? '未填'}`)),
        row('占用表 used（数字：状态）', candidates.map((num) => {
          const text = `${num}：${used.has(num) ? '占用' : '可选'}`;
          return num === changed ? cell(text, state) : used.has(num) ? cell(text, 'blocked') : text;
        })),
        row('下一位置 dep', [prefix.length < candidates.length ? String(prefix.length + 1) : '4（前缀已填满）']),
        row('已输出（按先后顺序）', output.length ? output.map((item) => cell(item, 'done')) : ['无'])
      ], drawChoices(changed)));
    }

    function dfs() {
      if (prefix.length === candidates.length) {
        const perm = prefix.join(' ');
        output.push(perm);
        record(`dep = 4，三个位置都已确定，输出 ${perm}。`);
        return;
      }
      const pos = prefix.length + 1;
      let skipped = [];
      for (const num of candidates) {
        if (used.has(num)) {
          skipped.push(num);
          continue;
        }
        prefix.push(num);
        used.add(num);
        const skip = skipped.length ? `跳过已占用的 ${skipped.join('、')}，` : '';
        record(`第 ${pos} 位${skip}选 ${num}，标记 used[${num}]。`, num, 'active');
        skipped = [];
        dfs();
        prefix.pop();
        used.delete(num);
        const remaining = candidates.filter((other) => other > num && !used.has(other));
        const next = remaining.length ? `回到第 ${pos} 位，稍后继续选 ${remaining[0]}。` : `第 ${pos} 位没有其他可选数。`;
        const end = pos === 1 && !remaining.length ? '六个排列已全部输出。' : '';
        record(`第 ${pos} 位选 ${num} 的分支已试完，撤销 used[${num}]。${next}${end}`, num, 'active');
      }
    }

    record('从空前缀开始，每个位置都按从小到大的顺序试数。');
    dfs();
    return [scenario('permutations', '枚举 1、2、3 的全排列', frames)];
  }

  function floodFill(diagonal) {
    const grid = ['1200', '0140', '0003'];
    const dirs = [[0, 1], [1, 0], [0, -1], [-1, 0]];
    if (diagonal) dirs.push([1, 1], [1, -1], [-1, -1], [-1, 1]);
    const mark = grid.map((line) => Array.from(line, () => 0));
    const queue = [];
    const areas = [];
    const frames = [];
    const coord = (x, y) => `(${x},${y})`;
    let area = 0;
    let removed;

    function drawFlood(added) {
      const { diagram, rect, text, path, line, circle } = drawing(`${diagonal ? '八' : '四'}邻域的搜索边界与队列`, 268);
      const px = (col) => 51 + 52 * col;
      const py = (row) => 54 + 52 * row;
      for (let col = 0; col < grid[0].length; col++) text(px(col), 13, col, 'ss-sub');
      grid.forEach((cells, row) => {
        text(11, py(row), row, 'ss-sub');
        Array.from(cells).forEach((value, col) => {
          const x = px(col), y = py(row);
          const current = removed?.[0] === row && removed?.[1] === col;
          const blocked = value === '0';
          const state = mark[row][col];
          const cls = blocked ? 'ss-wall' : current ? 'ss-current' : state === 1 ? 'ss-queued' : state === 2 ? 'ss-filled' : 'ss-node';
          rect(x - 24, y - 24, 48, 48, cls, 4);
          text(x, y, value, blocked ? 'ss-sub' : 'ss-value');
          if (current) circle(x, y, 15, 'ss-trace');
          else if (state === 2) path(`M${x + 7} ${y + 14} l4 4 7 -8`, 'ss-past');
          if (blocked) path(`M${x - 16} ${y - 6} l10 -10 M${x + 6} ${y + 16} l10 -10`, 'ss-link');
        });
      });
      // Only arrows from the just-popped cell represent new discoveries.
      for (const [row, col] of queue) {
        if (!added.includes(coord(row, col))) continue;
        const dx = col - removed[1], dy = row - removed[0];
        const point = (distance, offset = 0) => `${px(col) - distance * dx - offset * dy} ${py(row) - distance * dy + offset * dx}`;
        path(`M${point(34)} L${point(14)} M${point(20, -5)} L${point(14)} L${point(20, 5)}`, 'ss-trace');
      }
      text(286, 13, '队首', 'ss-strong');
      line(245, 30, 245, 182, 'ss-link');
      line(327, 30, 327, 182, 'ss-link');
      if (!queue.length) text(286, 102, '空', 'ss-sub');
      queue.forEach(([row, col], i) => {
        rect(252, 34 + i * 48, 68, 40, 'ss-queued');
        text(286, 55 + i * 48, coord(row, col), i ? 'ss-text' : 'ss-strong');
      });
      text(286, 201, '队尾', 'ss-sub');
      circle(27, 202, 8, 'ss-trace');
      text(61, 202, '刚取出', 'ss-sub');
      rect(100, 194, 16, 16, 'ss-queued', 2);
      text(139, 202, '队中', 'ss-sub');
      path('M176 202 l4 4 9 -10', 'ss-past');
      text(212, 202, '已取出', 'ss-sub');
      line(9, 224, 327, 224);
      text(77, 245, `已完成 ${areas.length} 块`, 'ss-strong');
      text(232, 245, queue.length ? `本块已取 ${area} 格` : `各块面积：${areas.join('、') || '—'}`, 'ss-text');
      return diagram;
    }

    function record(caption, added = []) {
      const gridRows = grid.map((line, x) => row(`第 ${x} 行（列：值）`, Array.from(line, (value, y) => {
        const text = `${y}：${value}`;
        if (value === '0') return cell(`${text} 禁`, 'blocked');
        if (removed?.[0] === x && removed?.[1] === y) return cell(`${text} 取`, 'active');
        if (mark[x][y] === 1) return cell(`${text} 队`, 'seen');
        if (mark[x][y] === 2) return cell(`${text} 完`, 'done');
        return text;
      })));
      frames.push(frame(caption, [
        ...gridRows,
        row('队列（队首在前）', queue.length ? queue.map(([x, y], i) => cell(coord(x, y), i === 0 ? 'active' : 'seen')) : ['空']),
        row('面积与块数', [
          `已完成 ${areas.length} 块`,
          areas.length ? `已完成各块面积：${areas.join('、')}` : '尚无已完成的块',
          ...(queue.length ? [`当前块已出队 ${area} 格`] : [])
        ])
      ], drawFlood(added)));
    }

    function enqueue(x, y) {
      mark[x][y] = 1;
      queue.push([x, y]);
    }

    record(`${diagonal ? '八邻域允许走斜方向' : '四邻域只允许共边移动'}，按行扫描，只从未标记的非零格开始搜索。`);
    for (let x = 0; x < grid.length; x++) {
      for (let y = 0; y < grid[x].length; y++) {
        if (grid[x][y] === '0' || mark[x][y]) continue;
        area = 0;
        removed = undefined;
        enqueue(x, y);
        record(`${areas.length ? '继续按行扫描，仍有未标记的非零格' : '找到第一个未标记的非零格'} ${coord(x, y)}，先标记再入队。`);
        while (queue.length) {
          const [u, v] = queue.shift();
          removed = [u, v];
          mark[u][v] = 2;
          area++;
          const added = [];
          for (const [dx, dy] of dirs) {
            const a = u + dx;
            const b = v + dy;
            if (a < 0 || a >= grid.length || b < 0 || b >= grid[a].length) continue;
            if (grid[a][b] === '0' || mark[a][b]) continue;
            enqueue(a, b);
            added.push(coord(a, b));
          }
          let detail = added.length
            ? `标记并入队 ${added.join('、')}。`
            : '没有新的合法邻居。';
          if (u === 0 && v === 0) {
            detail = diagonal
              ? '右侧 (0,1) 与右下方 (1,1) 都非零，按检查顺序标记并入队。'
              : '右侧 (0,1) 非零，标记并入队；其余候选是 0 或越界。';
          } else if (u === 1 && v === 2) {
            detail = diagonal
              ? '右下方 (2,3) 是未标记的 3，八邻域可以走过去，标记并入队。'
              : '四邻格为 0 或已标记；右下方 (2,3) 不属于四邻域。';
          }
          if (!queue.length) {
            areas.push(area);
            detail += `队列为空，第 ${areas.length} 块面积为 ${area}。`;
            if (mark[2][3] === 2) detail += `再无未标记的非零格，共 ${areas.length} 块。`;
          }
          record(`取出 ${coord(u, v)}，面积加 1。${detail}`, added);
        }
      }
    }
    return scenario(diagonal ? 'eight-neighbors' : 'four-neighbors', diagonal ? '八邻域' : '四邻域', frames);
  }

  function trie() {
    const nodes = new Map([['', { cnt: 0, end: 0 }]]);
    const frames = [];
    const nodeName = (prefix) => prefix || '根';

    function drawTrie(operation, active, changed, result) {
      const { diagram, rect, path, text, line } = drawing(`字典树：${operation}`, 326);
      const positions = { '': [168, 57], a: [168, 129], an: [81, 211], as: [255, 211], ant: [81, 287] };
      const onPath = (key) => changed.includes(key) || active?.startsWith(key);
      text(168, 14, operation, 'ss-strong');

      for (const [prefix, [x, y]] of Object.entries(positions)) {
        const state = nodes.get(prefix);
        if (prefix) {
          const [px, py] = positions[prefix.slice(0, -1)];
          const cls = !state ? 'ss-guide' : onPath(prefix) ? 'ss-trace' : 'ss-past';
          const tip = y - 25;
          path(`M${px} ${py + 22} V${py + 38} H${x} V${tip}`, cls);
          if (state) path(`M${x - 4} ${tip - 5} l4 5 4 -5`, cls);
          const edgeX = px === x ? x + 16 : x + (x < px ? -16 : 16);
          text(edgeX, tip - 11, prefix.at(-1), state && onPath(prefix) ? 'ss-strong' : 'ss-text');
        }
        if (!state) {
          rect(x - 59, y - 22, 118, 44, 'ss-guide');
          text(x, y, prefix, 'ss-sub');
          continue;
        }
        rect(x - 59, y - 22, 118, 44, prefix === active || changed.includes(prefix) ? 'ss-current' : onPath(prefix) ? 'ss-filled' : 'ss-node');
        text(x, y - 9, nodeName(prefix), 'ss-strong');
        text(x - 27, y + 10, `cnt ${state.cnt}`, 'ss-text');
        line(x, y + 3, x, y + 16);
        text(x + 27, y + 10, `end ${state.end}`, state.end ? 'ss-strong' : 'ss-text');
      }
      if (result.length === 3) {
        path('M168 167 V196', 'ss-missing');
        text(183, 181, 'z', 'ss-warn');
        path('M163 197 l10 10 M173 197 l-10 10', 'ss-missing');
      }
      if (result.length) {
        text(255, 270, result.length === 3 ? '缺少 z 边' : '查询结果', 'ss-sub');
        text(255, 295, result.slice(-2).map(itemText).join(' · '), 'ss-strong');
      } else if (nodes.size < Object.keys(positions).length) {
        text(255, 272, '虚线表示', 'ss-sub');
        text(255, 294, '尚未创建的路径', 'ss-sub');
      } else {
        text(255, 272, 'cnt  前缀次数', 'ss-sub');
        text(255, 294, 'end  整词次数', 'ss-sub');
      }
      return diagram;
    }

    function record(caption, operation, active, changed = [], result = []) {
      const levels = Array.from({ length: 4 }, (_, depth) => {
        const cells = [];
        for (const [prefix, { cnt, end }] of nodes) {
          if (prefix.length !== depth) continue;
          const edge = depth ? `${nodeName(prefix.slice(0, -1))} ─${prefix.slice(-1)}→ ${prefix}` : '根（空前缀）';
          const text = `${edge} ｜ cnt=${cnt}, end=${end}`;
          cells.push(prefix === active ? cell(text, 'active') : changed.includes(prefix) ? cell(text, 'done') : text);
        }
        return row(`第 ${depth} 层`, cells.length ? cells : ['无结点']);
      });
      const rows = [row('操作', [operation]), ...levels, ...(result.length ? [row('查询结果', result)] : [])];
      frames.push(frame(caption, rows, drawTrie(operation, active, changed, result)));
    }

    function insert(word, index) {
      const operation = `第 ${index + 1} 次插入：${word}`;
      let prefix = '';
      nodes.get(prefix).cnt++;
      record(`从根开始插入 ${word}，根的 cnt 加 1。`, operation, prefix);
      for (const char of word) {
        const parent = prefix;
        prefix += char;
        const created = !nodes.has(prefix);
        if (created) nodes.set(prefix, { cnt: 0, end: 0 });
        const node = nodes.get(prefix);
        node.cnt++;
        const action = created ? `新建从 ${nodeName(parent)} 出发的 ${char} 边` : `沿 ${nodeName(parent)} 已有的 ${char} 边移动`;
        record(`${action}，到达 ${prefix}，它的 cnt 增至 ${node.cnt}。`, operation, prefix);
      }
      const end = ++nodes.get(word).end;
      record(`读完 ${word}，只把终点的 end 增至 ${end}。`, operation, word);
    }

    function query(word) {
      const operation = `查询：${word}`;
      let prefix = '';
      record(`查询 ${word}，从根开始；查询不改动结点上的计数。`, operation, prefix);
      for (const char of word) {
        const next = prefix + char;
        if (!nodes.has(next)) {
          record(`${nodeName(prefix)} 没有 ${char} 边，完整词和前缀计数都为 0。`, operation, prefix, [], [
            cell(`缺边：${nodeName(prefix)} ─${char}→ ${next}`, 'blocked'), '完整词 0', '前缀 0'
          ]);
          return;
        }
        prefix = next;
        record(`沿 ${char} 边走到 ${prefix}。${prefix === word ? '字符已读完。' : '还有字符未读。'}`, operation, prefix);
      }
      const { cnt, end } = nodes.get(prefix);
      const note = end === 0 ? '路径存在，不表示它本身已入库。' : '完整词次数看 end，前缀次数看 cnt。';
      record(`来到 ${word} 的终点：${note}`, operation, prefix, [], [cell(`完整词 ${end}`, 'done'), cell(`前缀 ${cnt}`, 'done')]);
    }

    record('空字典只有根，cnt 和 end 都是 0。', '尚未插入', '');
    ['an', 'ant', 'ant', 'as'].forEach(insert);
    ['a', 'an', 'ant', 'az'].forEach(query);
    const path = ['', 'a', 'an', 'ant'];
    const operation = '删除一次 ant';
    record('沿根 → a → an → ant 找到终点，end = 2，可以删一次。', operation, 'ant');
    for (const prefix of path) nodes.get(prefix).cnt--;
    nodes.get('ant').end--;
    record('这条路径各结点的 cnt 减 1，只有 ant 的 end 减 1；an 的 cnt 由 3 变 2，ant 的 end 由 2 变 1。', operation, undefined, path);
    return [scenario('prefix-tree', '插入、查询与删除', frames)];
  }

  Object.assign(window.oiStarterDemos ??= {}, {
    'recursion': recursion(),
    'backtracking': backtracking(),
    'flood-fill': [floodFill(false), floodFill(true)],
    trie: trie()
  });
})();
