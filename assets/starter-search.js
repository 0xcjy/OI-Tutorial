(() => {
  const cell = (text, state) => ({ text, state });
  const row = (label, cells) => ({ label, cells });
  const frame = (caption, rows) => ({ caption, rows });
  const scenario = (id, label, frames) => ({ id, label, frames });

  function recursion() {
    const values = [4, -2, 7, 1, -3];
    const stack = [];
    const frames = [];
    let returned = '无';
    const name = (l, r) => `sum(${l}, ${r})`;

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
      ]));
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

    function record(caption, changed, state) {
      frames.push(frame(caption, [
        row('已填前缀（位置：数字）', candidates.map((pos) => `${pos}：${prefix[pos - 1] ?? '未填'}`)),
        row('占用表 used（数字：状态）', candidates.map((num) => {
          const text = `${num}：${used.has(num) ? '占用' : '可选'}`;
          return num === changed ? cell(text, state) : used.has(num) ? cell(text, 'blocked') : text;
        })),
        row('下一位置 dep', [prefix.length < candidates.length ? String(prefix.length + 1) : '4（前缀已填满）']),
        row('已输出（按先后顺序）', output.length ? output.map((item) => cell(item, 'done')) : ['无'])
      ]));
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

    function record(caption) {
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
      ]));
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
          record(`取出 ${coord(u, v)}，面积加 1。${detail}`);
        }
      }
    }
    return scenario(diagonal ? 'eight-neighbors' : 'four-neighbors', diagonal ? '八邻域' : '四邻域', frames);
  }

  function trie() {
    const nodes = new Map([['', { cnt: 0, end: 0 }]]);
    const frames = [];
    const nodeName = (prefix) => prefix || '根';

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
      frames.push(frame(caption, [row('操作', [operation]), ...levels, ...(result.length ? [row('查询结果', result)] : [])]));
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
