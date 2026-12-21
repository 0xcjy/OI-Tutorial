(() => {
  const text = (x, y, value, cls = 'sd-text', size = 16, anchor = 'middle') => ({
    tag: 'text', attrs: { x, y, class: cls, 'font-size': size, 'text-anchor': anchor }, text: String(value)
  });
  const rect = (x, y, width, height, cls, rx = 0) => ({
    tag: 'rect', attrs: { x, y, width, height, class: cls, rx }
  });
  const path = (d, cls) => ({ tag: 'path', attrs: { d, class: cls } });
  const number = n => String(n).replace('-', '−');
  const frame = (caption, title, desc, shapes) => ({
    caption, diagram: { width: 344, height: 244, title, desc, shapes }
  });

  function split(step, caption) {
    const shapes = [];
    const left = step >= 1, right = step >= 2;
    const x = i => 22 + i * 60;
    // The split lies between zero-based indices 2 and 3. Bar heights use one scale on both sides of zero.
    shapes.push(text(112, 24, '左半', 'sd-label'), text(262, 24, '右半', 'sd-label'),
      path(`M${x(3)} 10V170`, 'iv-split'), path('M22 90H322', 'iv-axis'), text(12, 95, '0', 'sd-label', 14));
    [-2, 3, -1, 4, -5].forEach((v, i) => {
      const selected = (left && (i === 1 || i === 2)) || (right && i === 3);
      const tip = 90 - v * 8;
      shapes.push(rect(x(i) + 13, Math.min(90, tip), 34, Math.abs(v * 8), selected ? 'iv-solid' : 'iv-bar', 2),
        text(x(i) + 30, tip + (v < 0 ? 18 : -7), number(v), selected ? 'sd-accent' : 'iv-number', 18));
    });
    const bracket = (a, b, label) => {
      const start = x(a) + 6, end = x(b + 1) - 6;
      shapes.push(path(`M${start} 154v9H${end}v-9`, 'iv-pick'),
        text((start + end) / 2, 188, label, 'sd-accent'));
    };
    if (step === 0) {
      bracket(2, 3, '跨中点必选');
      shapes.push(text(172, 227, '3 和 4 之间还隔着 −1', 'iv-number', 18));
    } else if (step === 3) {
      bracket(1, 3, '跨中点：2 + 4 = 6');
      shapes.push(text(172, 227, 'max(3, 4, 6) = 6', 'sd-accent', 21));
    } else {
      bracket(1, 2, '左后缀  2');
      if (right) bracket(3, 3, '右前缀  4');
      shapes.push(text(172, 227, right ? '右前缀和：4 > 4 − 5' : '左后缀和：max(−1, 2, 0) = 2', 'iv-number', 17));
    }
    return frame(caption, '跨中点的最大子段', `数组 −2、3、−1、4、−5，横线以上为正，以下为负。${caption}`, shapes);
  }
  const divide = [{ id: 'cross', label: '最大子段跨中点', frames: [
    split(0, '在第 3 项和第 4 项之间分开；跨中点的子段一定同时包含这两项。'),
    split(1, '左段的最大后缀是 [3, −1]，和为 2；它必须在左段末尾结束。'),
    split(2, '右段的最大前缀是 [4]，和为 4；它必须从右段开头开始。'),
    split(3, '跨中点的候选和是 2 + 4 = 6；与只取左段的 3、只取右段的 4 比较，整段答案为 6。')
  ] }];

  const values = [4, -2, 8, 3, 5, -1];
  function range(l, r) {
    const m = r - l + 1, k = Math.floor(Math.log2(m)), b = 2 ** k;
    const left = r - b + 1, right = l + b - 1;
    const maxA = Math.max(...values.slice(l - 1, right));
    const maxZ = Math.max(...values.slice(left - 1, r));
    const title = `查询 [${l}, ${r}]`;
    const shared = left === l ? `两段完全重合，共 ${b} 项` : `重叠 [${left}, ${right}]，共 ${right - left + 1} 项`;
    const pitch = 43, x = i => 70 + pitch * (i - 1);

    function query(step, caption, result) {
      const shapes = [text(13, 25, title, 'iv-number', 17, 'start'),
        text(328, 25, `长度 ${m}`, 'sd-label', 16, 'end'),
        text(35, 54, '下标', 'sd-label'), text(35, 85, '数值', 'sd-label'),
        rect(x(l), 61, m * pitch, 34, 'sd-active', 5)];
      values.forEach((v, i) => {
        const j = i + 1, center = x(j) + pitch / 2;
        const inside = l <= j && j <= r;
        shapes.push(text(center, 54, j, inside ? 'sd-text' : 'sd-label'),
          text(center, 85, number(v), inside ? 'iv-number' : 'sd-label', 18));
      });
      for (let i = 1; i <= 7; ++i) shapes.push(path(`M${x(i)} 99V199`, 'iv-guide'));
      let description = `数组从 1 编号，依次为 4、−2、8、3、5、−1。${caption}`;
      if (step === 0) {
        // Compare lengths on the same scale as the row above, including blocks too long for this query.
        [1, 2, 4].forEach((len, i) => {
          const y = 109 + 32 * i;
          shapes.push(text(35, y + 16, `${len} 项`, len === b ? 'sd-accent' : 'sd-label'),
            rect(x(l), y, len * pitch, 20, len === b ? 'iv-solid' : len < b ? 'iv-bar' : 'iv-outline', 3));
        });
      } else {
        const segment = (a, y, value, loaded) => {
          shapes.push(text(35, y + 23, `[${a}, ${a + b - 1}]`, loaded ? 'iv-number' : 'sd-label', 16),
            rect(x(a), y, b * pitch, 34, loaded ? 'sd-active' : 'iv-outline', 4));
          if (loaded) shapes.push(text(x(a) + b * pitch / 2, y + 23,
            b === 1 ? number(value) : `最大值 ${number(value)}`, 'sd-accent', 17));
        };
        segment(l, 111, maxA, true);
        segment(left, 160, maxZ, step >= 2);
        description += `左段 [${l}, ${right}]，右段 [${left}, ${r}]。`;
        if (step >= 2) {
          shapes.push(rect(x(left) - 2, 104, (right - left + 1) * pitch + 4, 97, 'iv-overlap', 6));
          description += `${shared}。`;
        }
      }
      shapes.push(text(172, 230, result, step === 2 ? 'sd-warn' : 'sd-accent', step === 3 ? 20 : 17));
      return frame(caption, title, description, shapes);
    }
    return { id: `${l}-${r}`, label: title, frames: [
      query(0, `查询长度为 ${m}，取不超过它的最大二次幂 ${b} 作为两段的长度。`, `取第 ${k} 层，每段 ${b} 项`),
      query(1, `从左端 ${l} 起取 ${b} 项；读取已存好的左段最大值 ${maxA}。`, `st[${k}][${l}] = ${number(maxA)}`),
      query(2, `在右端 ${r} 结束取 ${b} 项；读取右段最大值 ${maxZ}。虚线框内的下标出现两次。`, shared),
      query(3, `对 ${maxA} 与 ${maxZ} 取最大值得 ${Math.max(maxA, maxZ)}；同一个值参与两次不会改变最大值。`,
        `max(${number(maxA)}, ${number(maxZ)}) = ${number(Math.max(maxA, maxZ))}`)
    ] };
  }
  Object.assign(window.oiStarterDemos ??= {}, { divide, 'sparse-table': [range(2, 6), range(3, 6), range(2, 2)] });
})();
