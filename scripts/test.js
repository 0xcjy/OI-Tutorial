import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { groups, pages, difficulty } from './catalog.js';

const read = file => readFileSync(file, 'utf8').replaceAll('\r\n', '\n');
const sequence = seed => mod => (seed = seed * 48271 % 2147483647) % mod;
const casesFor = (seed, count, make) => {
  const rand = sequence(seed);
  return Array.from({ length: count }, () => make(rand));
};
const edgesText = edges => edges.map(edge => `${edge.join(' ')}\n`).join('');
const answerLines = rows => rows.map(row => `${row.join(' ')}\n`).join('');
const directed = (n, m, rand) => Array.from({ length: m }, () => [rand(n) + 1, rand(n) + 1]);

// 用小图递归作为显式栈的参照；按题目定义直接查询原始边，不复用链式存储。
function dfsRef(n, s, neighbors) {
  const enter = [], exit = [], fa = Array(n).fill(0), seen = new Set();
  const visit = u => {
    seen.add(u);
    enter.push(u);
    for (const v of neighbors(u)) {
      if (seen.has(v)) continue;
      fa[v - 1] = u;
      visit(v);
    }
    exit.push(u);
  };
  visit(s);
  return [enter, exit, fa];
}

// 全源逐中转点松弛，独立于 Dijkstra 的贪心选点与堆实现。
function allDistances(n, edges) {
  const d = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => i === j ? 0 : Infinity));
  for (const [u, v, w] of edges) d[u - 1][v - 1] = Math.min(d[u - 1][v - 1], w);
  for (let k = 0; k < n; ++k) {
    for (let i = 0; i < n; ++i) {
      for (let j = 0; j < n; ++j) d[i][j] = Math.min(d[i][j], d[i][k] + d[k][j]);
    }
  }
  return d;
}

function checkGraphLessons(name, run) {
  if (name === join('graph', 'graph_1.cpp')) {
    const cases = [[1, 0, []], [1, 0, [[1, 1, 0]]], [2, 1, [[1, 2, 0], [1, 2, -3]]]];
    cases.push(...casesFor(157, 50, rand => {
      const n = rand(11) + 1;
      return [n, rand(2), directed(n, rand(26), rand).map(e => [...e, rand(21) - 10])];
    }));
    for (const [n, d, edges] of cases) {
      const rows = Array.from({ length: n }, (_, i) => {
        const u = i + 1, a = [];
        for (const [x, y, w] of [...edges].reverse()) {
          if (x === u) a.push(y, w);
          if (d === 0 && y === u) a.push(x, w);
        }
        return [a.length / 2, ...a];
      });
      assert.equal(run(`${n} ${edges.length} ${d}\n${edgesText(edges)}`), answerLines(rows));
    }
    const lines = run(`200000 300000 0\n${'1 1 0\n'.repeat(299999)}200000 200000 -1000000000\n`).trimEnd().split('\n');
    assert.equal(lines.length, 200000);
    assert.equal(lines[0], `599998${' 1 0'.repeat(599998)}`);
    assert.equal(lines.at(-1), '2 200000 -1000000000 200000 -1000000000');
    console.log(`图的存储：${cases.length} 组按原始边表核对及最大边数通过`);
  }
  if (name === join('graph', 'graph_2.cpp') || name === join('dfs', 'dfs_1.cpp') || name === join('dfs', 'dfs_2.cpp')) {
    const cases = [[1, 1, [[1, 1]]], [6, 1, [[1, 3], [3, 5], [1, 2], [2, 5], [2, 5], [5, 1]]]];
    cases.push(...casesFor(163, 60, rand => {
      const n = rand(16) + 1;
      return [n, rand(n) + 1, directed(n, rand(40) + 1, rand)];
    }));
    for (const [n, s, edges] of cases) {
      let expected, data;
      if (name === join('dfs', 'dfs_1.cpp')) {
        const neighbors = u => edges.filter(e => e[0] === u).reverse().map(e => e[1]);
        expected = answerLines(dfsRef(n, s, neighbors));
        data = `${n} ${edges.length} ${s}`;
      } else if (name === join('dfs', 'dfs_2.cpp')) {
        const d = allDistances(n, edges.map(e => [...e, 1]));
        const largest = d.map(row => row.reduce((best, x, i) => Number.isFinite(x) ? i + 1 : best, 0));
        expected = answerLines([largest]);
        data = `${n} ${edges.length}`;
      } else {
        const neighbors = u => edges.filter(e => e[0] === u).map(e => e[1]).sort((a, b) => a - b);
        const [enter] = dfsRef(n, 1, neighbors);
        const seen = new Set([1]), bfs = [1];
        for (let layer = [1]; layer.length;) {
          const next = [];
          for (const u of layer) {
            for (const v of neighbors(u)) {
              if (seen.has(v)) continue;
              seen.add(v);
              next.push(v);
            }
          }
          bfs.push(...next);
          layer = next;
        }
        expected = answerLines([enter, bfs]);
        data = `${n} ${edges.length}`;
      }
      assert.equal(run(`${data}\n${edgesText(edges)}`), expected);
    }
    const isDfs1 = name === join('dfs', 'dfs_1.cpp');
    const n = isDfs1 ? 200000 : 100000;
    const order = Array.from({ length: n }, (_, i) => i + 1);
    const chain = order.slice(1).map(v => [v - 1, v]);
    if (isDfs1) {
      assert.equal(run('3 0 2\n'), '2\n2\n0 0 0\n');
      assert.equal(run(`${n} ${n - 1} 1\n${edgesText(chain)}`),
        answerLines([order, [...order].reverse(), order.map(v => v - 1)]));
    } else if (name === join('dfs', 'dfs_2.cpp')) {
      assert.equal(run(`${n} ${n - 1}\n${edgesText(chain)}`), answerLines([Array(n).fill(n)]));
    } else {
      assert.equal(run(`${n} 1000000\n${edgesText(chain)}${'1 1\n'.repeat(1000001 - n)}`), answerLines([order, order]));
    }
    console.log(`${name}：${cases.length} 组朴素对照及最大点数长链通过`);
  }
  if (name === join('topological-sort', 'topological-sort_1.cpp')) {
    const cases = [[1, []], [1, [[1, 1]]], [3, [[1, 2], [2, 1]]], [4, [[1, 2], [1, 2], [3, 4]]]];
    cases.push(...casesFor(167, 53, rand => {
      const n = rand(7) + 1;
      const edges = directed(n, rand(17), rand);
      return [n, rand(2) ? edges : edges.filter(([u, v]) => u > v)];
    }));
    for (const [n, edges] of cases) {
      const valid = order => {
        if (order.length !== n || new Set(order).size !== n || order.some(u => u < 1 || u > n)) return false;
        return edges.every(([u, v]) => order.indexOf(u) < order.indexOf(v));
      };
      // 穷举排列，判断可行性，不要求程序与参考返回同一个合法拓扑序。
      const any = order => order.length === n ? valid(order) : Array.from({ length: n }, (_, i) => i + 1)
        .some(u => !order.includes(u) && any([...order, u]));
      const got = run(`${n} ${edges.length}\n${edgesText(edges)}`);
      if (any([])) {
        assert.match(got, /^\d+( \d+)*\n$/);
        assert.ok(valid(got.trimEnd().split(' ').map(Number)), got);
      } else {
        assert.equal(got, '-1\n');
      }
    }
    const n = 200000, order = Array.from({ length: n }, (_, i) => i + 1);
    const chain = edgesText(order.slice(1).map(u => [u - 1, u]));
    assert.equal(run(`${n} 300000\n${chain}${'1 2\n'.repeat(100001)}`), answerLines([order]));
    console.log(`拓扑排序：${cases.length} 组排列穷举及重复边和最大图通过`);
  }
  if (name === join('topological-sort', 'topological-sort_2.cpp')) {
    const cases = [[3, [[1, 9], [2, 1], [3, 2, 2]]]];
    cases.push(...casesFor(173, 60, rand => {
      const n = rand(13) + 3;
      return [n, Array.from({ length: n }, (_, i) => [i + 1, rand(8) + 1,
        ...Array.from({ length: i }, (_, j) => j + 1).filter(() => rand(4) === 0)])];
    }));
    for (const [n, jobs] of cases) {
      // 逐时刻模拟开工与结束，不按输入顺序计算最早结束时间。
      const rem = Array(n + 1).fill(0), started = new Set(), done = new Set();
      let time = 0;
      while (done.size < n) {
        for (const [u, len, ...deps] of jobs) {
          if (!started.has(u) && deps.every(v => done.has(v))) {
            started.add(u);
            rem[u] = len;
          }
        }
        for (let u = 1; u <= n; ++u) if (rem[u] > 0 && --rem[u] === 0) done.add(u);
        ++time;
      }
      assert.equal(run(`${n}\n${edgesText(jobs.map(job => [...job, 0]))}`), `${time}\n`);
    }
    const chain = Array.from({ length: 10000 }, (_, i) => `${i + 1} 100 ${i ? `${i} ` : ''}0\n`).join('');
    assert.equal(run(`10000\n${chain}`), '1000000\n');
    console.log(`并行杂务：${cases.length} 组逐时刻调度及最长依赖链通过`);
  }
  if (name === join('dijkstra', 'dijkstra_1.cpp') || name === join('dijkstra', 'dijkstra_2.cpp')) {
    const round = name.endsWith('_2.cpp');
    const cases = [[1, 1, [[1, 1, 1]]], [3, 1, [[1, 2, 8], [1, 2, 1], [2, 3, 5], [3, 1, 2]]]];
    if (!round) cases.push([4, 1, [[1, 2, 4], [1, 3, 0], [3, 2, 0]]], [2, 2, []]);
    cases.push(...casesFor(round ? 181 : 179, 60, rand => {
      const n = rand(12) + 1;
      const edges = directed(n, rand(32), rand).map(e => [...e, rand(30) + Number(round)]);
      if (round) for (let u = 1; u <= n; ++u) edges.push([u, u % n + 1, rand(30) + 1]);
      return [n, round ? 1 : rand(n) + 1, edges];
    }));
    for (const [n, s, edges] of cases) {
      const d = allDistances(n, edges);
      let expected = answerLines([d[s - 1].map(x => Number.isFinite(x) ? x : -1)]);
      if (round) expected = `${d[0].reduce((sum, x, i) => sum + x + d[i][0], 0)}\n`;
      assert.equal(run(`${n} ${edges.length}${round ? '' : ` ${s}`}\n${edgesText(edges)}`), expected);
    }
    if (round) {
      const ring = Array.from({ length: 1000 }, (_, i) => `${i + 1} ${((i + 1) % 1000) + 1} 10000\n`).join('');
      assert.equal(run(`1000 100000\n${ring}${'1 1 10000\n'.repeat(99000)}`), '9990000000\n');
    } else {
      const n = 200000;
      const chain = Array.from({ length: n - 1 }, (_, i) => `${i + 1} ${i + 2} 1000000000\n`).join('');
      assert.equal(run(`${n} 300000 1\n${chain}${'1 1 0\n'.repeat(100001)}`),
        answerLines([Array.from({ length: n }, (_, i) => i * 1000000000)]));
    }
    console.log(`${name}：${cases.length} 组全源最短路对照及大距离通过`);
  }
}
const built = new Map(pages.map(p => [p.file, read(`dist/${p.file}`)]));
assert.match(built.get('index.html'), /class="home-hero"/);
assert.doesNotMatch(built.get('index.html'), /class="demo"/);
assert.match(built.get('binary-search.html'), /class="demo"/);
assert.equal(pages.find(p => p.id === 'binary-search').file, 'binary-search.html');
const topics = groups.flatMap(g => g[2]);
assert.equal(new Set(topics.map(t => t[0])).size, topics.length);
assert.equal(new Set(topics.map(t => t[1])).size, topics.length);
assert.deepEqual(readdirSync('dist').filter(f => f.endsWith('.html')).sort(), [...built.keys()].sort());
const search = read('dist/assets/search.js');
assert.doesNotMatch([...built.values(), search].join('\n'), /编写规范|代码风格规范|(?:writing|style)\.html/);
const index = JSON.parse(search.slice('window.searchIndex='.length, -1));
for (const [i, [section]] of groups.entries()) {
  assert.ok(built.get('roadmap.html').includes(`<h2 id="sec-${i + 1}">${section}</h2>`));
}
for (const { id, file, section, level, title } of pages) {
  if (['home', 'roadmap'].includes(id)) continue;
  const { label } = difficulty(level);
  assert.ok(built.get(file).includes(`>${label}</span>`), `${file} 难度标注不一致`);
  assert.ok(index.some(item => item.url === file && item.level === label));
  assert.ok(groups.find(g => g[0] === section)?.[2].some(t => t[0] === id && t[1] === title));
  assert.ok(built.get('index.html').includes(`href="${file}"`), `首页缺少 ${file}`);
  assert.ok(built.get('roadmap.html').includes(`id="${id}" href="${file}"`), `学习路线缺少 ${file}`);
  assert.ok(index.some(item => item.url === file && item.title === title), `搜索缺少 ${file}`);
}
const sectionTerms = {
  'bfs.html': ['邻接表', '连通分量', '网格', '最短路计数'],
  'knapsack.html': ['0-1 背包', '完全背包', '多重背包', '分组背包'],
  'graph.html': ['邻接矩阵', '邻接表'],
  'dfs.html': ['显式栈', '连通分量'],
  'topological-sort.html': ['入度', '判环', '唯一性'],
  'dijkstra.html': ['松弛', '小根堆']
};
for (const [file, terms] of Object.entries(sectionTerms)) {
  for (const term of terms) {
    const item = index.find(item => item.url.startsWith(`${file}#`) && item.title.includes(term));
    assert.ok(item, `搜索缺少可跳转的章节：${file} · ${term}`);
    assert.ok(built.get(file).includes(`id="${item.url.split('#')[1]}"`));
  }
}
for (const [file, html] of built) {
  assert.ok(!/<p>@(?:include |roadmap)|katex-error/.test(html), `未渲染的指令或公式：${file}`);
  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]);
  assert.equal(ids.length, new Set(ids).size, `重复锚点 ${file}`);
  for (const [, target] of html.matchAll(/href="([^"]+)"/g)) {
    if (/^https?:|^assets\//.test(target)) continue;
    const [path, id] = target.split('#');
    const dest = built.get(path || file);
    assert.ok(dest && (!id || dest.includes(`id="${id}"`)), `${file} → ${target}`);
  }
}
console.log('静态页面和内部链接检查通过');

mkdirSync('.test', { recursive: true });
const sources = readdirSync('docs/code', { recursive: true }).filter(name => name.endsWith('.cpp'));
assert.ok(sources.length);
for (const name of sources) {
  const src = join('docs/code', name);
  const sample = join('docs/examples', name.slice(0, -4));
  const cpp = read(src);
  assert.doesNotMatch(cpp, /\t|\n\n\n|[ \t]+$/m, '请检查缩进、空行和行尾空格');
  assert.doesNotMatch(cpp, /#include\s*<bits\/|#define\s+int\b|using namespace std/);
  const binary = resolve('.test', 'example' + (process.platform === 'win32' ? '.exe' : ''));
  const run = input => execFileSync(binary, [], { input, encoding: 'utf8', timeout: 5000, maxBuffer: 8 * 1024 * 1024 }).replaceAll('\r\n', '\n');
  for (const std of ['c++14', 'c++17', 'c++20']) {
    execFileSync(process.env.CXX || 'g++', [`-std=${std}`, '-O2', '-Wall', '-Wextra', '-pedantic-errors', '-Werror', src, '-o', binary], { stdio: 'inherit' });
    assert.equal(run(read(`${sample}.in`)), read(`${sample}.ans`));
    console.log(`${name} ${std} 编译与样例通过`);
  }
  checkGraphLessons(name, run);
  if (name.endsWith('binary-search_1.cpp')) {
    const cases = [[[7], 7], [[7], 3], [[7], 10], [[2, 4], 4], [[2, 4], 2], [[-1, 0, 0, 0, 1], 0],
      [[-1000000000, 1000000000], 1000000000], [Array.from({ length: 100000 }, (_, i) => i), 99999]];
    let seed = 17;
    const rand = () => (seed = seed * 48271 % 2147483647);
    for (let i = 0; i < 60; ++i) {
      const a = Array.from({ length: rand() % 35 + 1 }, () => rand() % 21 - 10).sort((a, b) => a - b);
      cases.push([a, rand() % 25 - 12]);
    }
    for (const [a, x] of cases) {
      const input = `${a.length} ${x}\n${a.join(' ')}\n`;
      const result = run(input);
      assert.match(result, /^-?\d+\n$/);
      const ans = Number(result);
      assert.ok(a.includes(x) ? a[ans - 1] === x : ans === -1, `${input.slice(0, 120)} → ${ans}`);
    }
    console.log(`${cases.length} 组边界与随机对照通过`);
  }
  if (name.endsWith('sam_2.cpp')) {
    const cases = ['a', 'abcde', 'abcbc', 'abcbcb', 'abb', 'banana', 'aaaaa', 'mississippi', 'abababab'];
    for (let i = 2; i < 64; ++i) cases.push(i.toString(2).slice(1).replaceAll('0', 'a').replaceAll('1', 'b'));
    for (const s of cases) {
      const count = new Map();
      let best = 0;
      for (let l = 0; l < s.length; ++l) {
        for (let r = l + 1; r <= s.length; ++r) {
          const sub = s.slice(l, r);
          const times = (count.get(sub) || 0) + 1;
          count.set(sub, times);
          if (times > 1) best = Math.max(best, times * sub.length);
        }
      }
      assert.equal(run(s + '\n'), `${best}\n`, s);
    }
    // 对 a^n，长为 k 的串出现 n-k+1 次，最大乘积在中间两种长度之一取得。
    assert.equal(run('a'.repeat(1000000) + '\n'), '250000500000\n');
    assert.equal(run('a' + 'b'.repeat(999999) + '\n'), '250000000000\n');
    console.log(`P3804：${cases.length} 组暴力对照、2 组百万字符输入通过`);
  }
  if (name.endsWith('sam_3.cpp')) {
    const cases = [['abcbc', 'cbcbcx'], ['abcbc', 'c'], ['abc', 'yz'], ['xyz', 'xyz'], ['aaaaa', 'aa'], ['abc', 'ac']];
    let seed = 37;
    const rand = () => (seed = seed * 48271 % 2147483647);
    const word = () => Array.from({ length: 1 + rand() % 25 }, () => 'abcd'[rand() % 4]).join('');
    for (let i = 0; i < 65; ++i) cases.push([word(), word()]);
    for (const [s, t] of cases) {
      let best = 0;
      for (let l = 0; l < s.length; ++l) {
        for (let r = l + 1; r <= s.length; ++r) {
          if (t.includes(s.slice(l, r))) best = Math.max(best, r - l);
        }
      }
      assert.equal(run(`${s}\n${t}\n`), `${best}\n`, `${s} / ${t}`);
    }
    const s = 'a' + 'b'.repeat(249999);
    assert.equal(run(`${s}\n${s}\n`), '250000\n');
    assert.equal(run(`${s}\n${'b'.repeat(249999)}x\n`), '249999\n');
    console.log(`SP1811：${cases.length} 组暴力对照、2 组双串满长输入通过`);
  }
  if (name.endsWith('sam_1.cpp')) {
    const cases = new Set(['a', 'aa', 'abb', 'abcb', 'abcbc', 'abcbcb', 'banana', 'mississippi', 'abacaba', 'abcdefghijklmnopqrstuvwxyz']);
    for (let i = 2; i < 128; ++i) cases.add(i.toString(2).slice(1).replaceAll('0', 'a').replaceAll('1', 'b'));
    let seed = 47;
    for (let i = 0; i < 35; ++i) {
      const rand = () => (seed = seed * 48271 % 2147483647);
      cases.add(Array.from({ length: 10 + rand() % 40 }, () => 'abcde'[rand() % 5]).join(''));
    }
    for (const s of cases) {
      const subs = new Set();
      for (let i = 0; i < s.length; ++i) {
        for (let j = i + 1; j <= s.length; ++j) subs.add(s.slice(i, j));
      }
      assert.equal(run(s + '\n'), `${subs.size}\n`, s);
    }
    // 两段等长的单字符块：除纯 a 和纯 b 外，每对正长度只产生一种跨界子串。
    const k = 50000;
    assert.equal(run('a'.repeat(k) + 'b'.repeat(k) + '\n'), `${k * k + 2 * k}\n`);
    assert.equal(run('a' + 'b'.repeat(99999) + '\n'), '199999\n');
    console.log(`SAM：${cases.size} 组暴力对照、2 组十万字符极限输入通过`);
  }
  if (name.endsWith('prefix-sum_1.cpp')) {
    let seed = 59;
    const rand = () => (seed = seed * 48271 % 2147483647);
    for (let t = 0; t < 35; ++t) {
      const n = rand() % 30 + 1;
      const a = Array.from({ length: n }, () => rand() % 201 - 100);
      const queries = Array.from({ length: 25 }, () => {
        const l = rand() % n;
        const r = l + rand() % (n - l);
        return [l, r];
      });
      const input = `${n} ${queries.length}\n${a.join(' ')}\n` + queries.map(([l, r]) => `${l + 1} ${r + 1}\n`).join('');
      const expected = queries.map(([l, r]) => `${a.slice(l, r + 1).reduce((sum, x) => sum + x, 0)}\n`).join('');
      assert.equal(run(input), expected);
    }
    assert.equal(run(`200000 1\n${Array(200000).fill(1000000000).join(' ')}\n1 200000\n`), '200000000000000\n');
    console.log('前缀和：875 组随机区间朴素对照及 20 万项极值通过');
  }
  if (name.endsWith('prefix-sum_2.cpp')) {
    const check = (a, c) => {
      let best = -Infinity, expected;
      for (let l = 0; l + c <= a.length; ++l) {
        for (let u = 0; u + c <= a[0].length; ++u) {
          let sum = 0;
          for (let i = l; i < l + c; ++i) {
            for (let j = u; j < u + c; ++j) sum += a[i][j];
          }
          if (sum > best) {
            best = sum;
            expected = `${l + 1} ${u + 1}\n`;
          }
        }
      }
      assert.equal(run(`${a.length} ${a[0].length} ${c}\n${a.map(row => row.join(' ')).join('\n')}\n`), expected);
    };
    check([[-8]], 1);
    check([[-9, -5], [-2, -2]], 1);
    const rand = sequence(61);
    for (let t = 0; t < 50; ++t) {
      const n = rand(7) + 1, m = rand(7) + 1;
      check(Array.from({ length: n }, () => Array.from({ length: m }, () => rand(21) - 10)), rand(Math.min(n, m)) + 1);
    }
    const row = `${Array(1000).fill(1000000000).join(' ')}\n`;
    assert.equal(run(`1000 1000 1000\n${row.repeat(1000)}`), '1 1\n');
    console.log('二维前缀和：52 组逐格求和对照及百万格输入通过');
  }
  if (name.endsWith('two-pointers_1.cpp')) {
    let seed = 67;
    const rand = () => (seed = seed * 48271 % 2147483647);
    const cases = [[[7], 14], [[-5, 5], 0], [[2, 2], 4], [[-10, 3, 8], -7], [[-1000000000, 1000000000], 0],
      [[2000000000, 2000000000], 4000000000], [[-2000000000, -2000000000], -4000000000]];
    for (let t = 0; t < 120; ++t) {
      const n = rand() % 35 + 1;
      cases.push([Array.from({ length: n }, () => rand() % 41 - 20), rand() % 81 - 40]);
    }
    for (const [a, x] of cases) {
      let found = false;
      for (let i = 0; i < a.length; ++i) {
        for (let j = i + 1; j < a.length; ++j) {
          if (a[i] + a[j] === x) found = true;
        }
      }
      assert.equal(run(`${a.length} ${x}\n${a.join(' ')}\n`), `${found ? 'Yes' : 'No'}\n`, `${a} / ${x}`);
    }
    console.log(`双指针：${cases.length} 组暴力对照通过`);
  }
  if (name.endsWith('two-pointers_2.cpp')) {
    const rand = sequence(71);
    for (let t = 0; t < 60; ++t) {
      const a = Array.from({ length: rand(20) + 1 }, () => rand(20) + 1);
      const c = rand(25) + 1;
      let count = 0;
      for (const x of a) for (const y of a) if (x - y === c) ++count;
      assert.equal(run(`${a.length} ${c}\n${a.join(' ')}\n`), `${count}\n`);
    }
    assert.equal(run(`200000 2\n${'3 '.repeat(100000)}${'1 '.repeat(100000)}\n`), '10000000000\n');
    console.log('数对计数：60 组枚举对照及百亿答案通过');
  }
  if (name.endsWith('sliding-window_1.cpp')) {
    const rand = sequence(73);
    const cases = [[[0], 1], [[6], 6], [[1, 1, 6], 6], [[0, 2, 0, 2], 4]];
    for (let t = 0; t < 80; ++t) {
      cases.push([Array.from({ length: rand(20) + 1 }, () => rand(9)), rand(100) + 1]);
    }
    for (const [a, target] of cases) {
      let best = Infinity;
      for (let l = 0; l < a.length; ++l) {
        let sum = 0;
        for (let r = l; r < a.length; ++r) {
          sum += a[r];
          if (sum >= target) best = Math.min(best, r - l + 1);
        }
      }
      assert.equal(run(`${a.length} ${target}\n${a.join(' ')}\n`), `${Number.isFinite(best) ? best : -1}\n`);
    }
    assert.equal(run(`100000 100000000000000\n${'1000000000 '.repeat(100000)}\n`), '100000\n');
    console.log(`滑动窗口：${cases.length} 组枚举对照及十万项极值通过`);
  }
  if (name.endsWith('sliding-window_2.cpp')) {
    const rand = sequence(79);
    const cases = [[[1], 1], [[1, 2, 1, 2], 2], [[2, 5, 3, 1, 3, 2, 4, 1, 1, 5, 4, 3], 5]];
    for (let t = 0; t < 60; ++t) {
      const m = rand(7) + 1;
      const a = [...Array.from({ length: m }, (_, i) => i + 1), ...Array.from({ length: rand(16) }, () => rand(m) + 1)];
      for (let i = a.length - 1; i > 0; --i) {
        const j = rand(i + 1);
        [a[i], a[j]] = [a[j], a[i]];
      }
      cases.push([a, m]);
    }
    for (const [a, m] of cases) {
      let x = 0, y = a.length - 1;
      for (let l = 0; l < a.length; ++l) {
        const seen = new Set();
        for (let r = l; r < a.length; ++r) {
          seen.add(a[r]);
          if (seen.size === m && r - l < y - x) [x, y] = [l, r];
        }
      }
      assert.equal(run(`${a.length} ${m}\n${a.join(' ')}\n`), `${x + 1} ${y + 1}\n`);
    }
    assert.equal(run(`1000000 2\n${'1 '.repeat(999999)}2\n`), '999999 1000000\n');
    console.log(`逛画展：${cases.length} 组枚举对照及百万项输入通过`);
  }
  if (name.endsWith('binary-answer_1.cpp')) {
    const rand = sequence(83);
    const cases = [[[1], 1], [[1], 2], [[4, 4], 1], [[2, 5, 5], 13]];
    for (let t = 0; t < 60; ++t) {
      cases.push([Array.from({ length: rand(10) + 1 }, () => rand(25) + 1), rand(70) + 1]);
    }
    for (const [a, k] of cases) {
      let best = 0;
      for (let len = 1; len <= Math.max(...a); ++len) {
        let count = 0;
        for (const rope of a) {
          for (let rem = rope; rem >= len; rem -= len) ++count;
        }
        if (count >= k) best = len;
      }
      assert.equal(run(`${a.length} ${k}\n${a.join(' ')}\n`), `${best}\n`);
    }
    assert.equal(run(`100000 100000000000000\n${'1000000000 '.repeat(100000)}\n`), '1\n');
    console.log(`切绳：${cases.length} 组枚举对照及 10^14 段计数通过`);
  }
  if (name.endsWith('binary-answer_2.cpp')) {
    const rand = sequence(89);
    const cases = [[[2], 1], [[1, 1], 1], [[1, 1, 1, 1, 6], 5]];
    for (let t = 0; t < 60; ++t) {
      const a = Array.from({ length: rand(10) + 2 }, () => rand(25) + 1);
      cases.push([a, rand(a.reduce((sum, h) => sum + h, 0) - 1) + 1]);
    }
    for (const [a, m] of cases) {
      let best = 0;
      for (let h = 0; h <= Math.max(...a); ++h) {
        const total = a.map(tree => tree > h ? tree - h : 0).reduce((sum, wood) => sum + wood, 0);
        if (total >= m) best = h;
      }
      assert.equal(run(`${a.length} ${m}\n${a.join(' ')}\n`), `${best}\n`);
    }
    assert.equal(run(`1000000 2000000000\n${'400000 '.repeat(1000000)}\n`), '398000\n');
    console.log(`砍树：${cases.length} 组枚举对照及百万项极值通过`);
  }
  if (name === join('dsu', 'dsu_1.cpp')) {
    const rand = sequence(109);
    for (let n = 1; n <= 45; ++n) {
      const label = Array.from({ length: n }, (_, i) => i);
      let input = `${n} 100\n`, expected = '';
      for (let i = 0; i < 100; ++i) {
        const op = i < 95 && rand(3) === 0 ? 1 : 2;
        const x = rand(n), y = rand(n);
        input += `${op} ${x + 1} ${y + 1}\n`;
        if (op === 1) {
          const from = label[y], to = label[x];
          for (let j = 0; j < n; ++j) if (label[j] === from) label[j] = to;
        } else {
          expected += label[x] === label[y] ? 'Y\n' : 'N\n';
        }
      }
      assert.equal(run(input), expected);
    }
    const edges = Array.from({ length: 199999 }, (_, i) => `1 ${i + 1} ${i + 2}\n`).join('');
    assert.equal(run(`200000 1000000\n2 1 200000\n${edges}${'1 1 200000\n'.repeat(799999)}2 1 200000\n`), 'N\nY\n');
    console.log('并查集：4500 次操作与朴素重标对照及百万次操作通过');
  }
  if (name === join('dsu', 'dsu_2.cpp')) {
    const rand = sequence(113);
    const cases = [[1, [[1, 1, 100000]]], [3, [[1, 2, 1], [1, 2, 1]]], [3, [[1, 2, 7], [2, 3, 7]]]];
    for (let t = 0; t < 55; ++t) {
      const n = rand(8) + 1;
      cases.push([n, Array.from({ length: rand(19) + 1 }, () => [rand(n) + 1, rand(n) + 1, rand(10) + 1])]);
    }
    for (const [n, edges] of cases) {
      let ans = -1;
      for (const time of [0, ...edges.map(e => e[2]).sort((a, b) => a - b)]) {
        const seen = new Set([1]), pending = [1];
        while (pending.length) {
          const u = pending.pop();
          for (const [x, y, t] of edges) {
            if (t > time) continue;
            const v = x === u ? y : y === u ? x : 0;
            if (v && !seen.has(v)) {
              seen.add(v);
              pending.push(v);
            }
          }
        }
        if (seen.size === n) {
          ans = time;
          break;
        }
      }
      assert.equal(run(`${n} ${edges.length}\n${edges.map(e => e.join(' ')).join('\n')}\n`), `${ans}\n`);
    }
    console.log(`修复公路：${cases.length} 组枚举时刻对照通过`);
  }
  if (name === join('fenwick', 'fenwick_1.cpp') || name === join('fenwick', 'fenwick_2.cpp')) {
    const diff = name.endsWith('_2.cpp');
    const rand = sequence(diff ? 131 : 127);
    for (let n = 1; n <= 45; ++n) {
      const a = Array.from({ length: n }, () => rand(51) - 25);
      let input = `${n} 90\n${a.join(' ')}\n`, expected = '';
      for (let t = 0; t < 90; ++t) {
        const l = rand(n), r = t % 5 === 0 ? n - 1 : l + rand(n - l), v = rand(101) - 50;
        if (t % 3 !== 2) {
          if (diff) {
            input += `1 ${l + 1} ${r + 1} ${v}\n`;
            for (let i = l; i <= r; ++i) a[i] += v;
          } else {
            input += `1 ${l + 1} ${v}\n`;
            a[l] += v;
          }
        } else if (diff) {
          input += `2 ${r + 1}\n`;
          expected += `${a[r]}\n`;
        } else {
          input += `2 ${l + 1} ${r + 1}\n`;
          expected += `${a.slice(l, r + 1).reduce((s, x) => s + x, 0)}\n`;
        }
      }
      assert.equal(run(input), expected);
    }
    const a = Array(500000).fill(1).join(' ');
    if (diff) {
      assert.equal(run(`500000 3\n${a}\n1 1 500000 2\n2 1\n2 500000\n`), '3\n3\n');
    } else {
      assert.equal(run(`500000 3\n${a}\n2 1 500000\n1 500000 2\n2 500000 500000\n`), '500000\n3\n');
    }
    console.log(`${name}：4050 次操作与朴素数组对照及最大下标通过`);
  }
  if (name === join('bfs', 'bfs_1.cpp')) {
    const rand = sequence(137);
    const cases = [[1, 1, []], [4, 3, [[1, 1], [3, 2], [3, 2]]],
      [5, 1, [[1, 2], [1, 3], [2, 4], [3, 4]]]];
    for (let t = 0; t < 65; ++t) {
      const n = rand(14) + 1, s = rand(n) + 1;
      cases.push([n, s, Array.from({ length: rand(28) }, () => [rand(n) + 1, rand(n) + 1])]);
    }
    for (const [n, s, edges] of cases) {
      const adj = Array.from({ length: n + 1 }, () => []);
      for (const [u, v] of edges) {
        adj[u].unshift(v);
        adj[v].unshift(u);
      }
      // 不用队列：反复扫描原始边，求从 s 到其他点的最少边数。
      let dis = Array(n + 1).fill(Infinity);
      dis[s] = 0;
      for (let i = 1; i < n; ++i) {
        const next = [...dis];
        for (const [u, v] of edges) {
          next[v] = Math.min(next[v], dis[u] + 1);
          next[u] = Math.min(next[u], dis[v] + 1);
        }
        dis = next;
      }
      // 按各层重建约定的顺序，并取本层中第一个能到达下一层顶点的父点。
      let layer = [s];
      const order = [s], fa = Array(n + 1).fill(0);
      for (let d = 1; layer.length; ++d) {
        const next = [];
        for (const u of layer) {
          for (const v of adj[u]) {
            if (dis[v] !== d || fa[v] !== 0) continue;
            fa[v] = u;
            next.push(v);
          }
        }
        order.push(...next);
        layer = next;
      }
      const expected = [order, dis.slice(1).map(d => Number.isFinite(d) ? d : -1), fa.slice(1)];
      const input = [`${n} ${edges.length} ${s}`, ...edges.map(e => e.join(' '))].join('\n');
      assert.equal(run(`${input}\n`), `${expected.map(row => row.join(' ')).join('\n')}\n`, input);
    }
    const n = 200000;
    const a = Array.from({ length: n }, (_, i) => i);
    const chain = a.slice(1).map(i => `${i} ${i + 1}\n`).join('');
    const expected = `${a.map(i => i + 1).join(' ')}\n${a.join(' ')}\n${a.join(' ')}\n`;
    assert.equal(run(`${n} 300000 1\n${'1 1\n'.repeat(100001)}${chain}`), expected);
    console.log(`一般图 BFS：${cases.length} 组最短距离、遍历序和父点对照及最大图通过`);
  }
  if (name === join('bfs', 'bfs_2.cpp') || name === join('bfs', 'bfs_3.cpp')) {
    const knight = name.endsWith('_3.cpp');
    const rand = sequence(knight ? 101 : 97);
    const cases = [[[0], 1, 0, 0], [[0, 1, 0], 3, 0, 2], [[0, 0, 0, 0, 0, 0], 3, 0, 5]];
    for (let t = 0; t < 45; ++t) {
      const m = rand(6) + 1, n = rand(6) + 1;
      const a = Array.from({ length: n * m }, () => Number(rand(4) === 0));
      const s = rand(a.length), e = rand(a.length);
      a[s] = a[e] = 0;
      cases.push([a, m, s, e]);
    }
    for (const [a, m, s, e] of cases) {
      const n = a.length / m;
      const x = i => Math.floor(i / m) + 1;
      const y = i => i % m + 1;
      const rows = (a, sep) => Array.from({ length: n }, (_, i) => a.slice(i * m, (i + 1) * m).join(sep)).join('\n');
      // 逐轮扫描所有点对，用上一轮结果求至多多走一步的距离，不使用队列。
      let dis = a.map((_, i) => i === s ? 0 : Infinity);
      for (let k = 1; k < a.length; ++k) {
        dis = dis.map((d, v) => {
          if (!knight && a[v]) return d;
          for (let u = 0; u < a.length; ++u) {
            const dx = Math.abs(x(u) - x(v)), dy = Math.abs(y(u) - y(v));
            if (knight ? dx * dy === 2 : dx + dy === 1) d = Math.min(d, dis[u] + 1);
          }
          return d;
        });
      }
      dis = dis.map(d => Number.isFinite(d) ? d : -1);
      if (knight) {
        assert.equal(run(`${n} ${m} ${x(s)} ${y(s)}\n`), `${rows(dis, ' ')}\n`);
      } else {
        assert.equal(run(`${n} ${m}\n${rows(a, '')}\n${x(s)} ${y(s)} ${x(e)} ${y(e)}\n`), `${dis[e]}\n`);
      }
    }
    if (knight) {
      const rows = run('400 400 1 1\n').trimEnd().split('\n').map(row => row.split(' ').map(Number));
      assert.equal(rows.length, 400);
      assert.ok(rows.every(row => row.length === 400 && row.every(d => Number.isInteger(d) && d >= 0)));
      assert.equal(rows[0][0], 0);
      assert.equal(rows[1][2], 1);
    } else {
      assert.equal(run(`500 500\n${('0'.repeat(500) + '\n').repeat(500)}1 1 500 500\n`), '998\n');
    }
    console.log(`${name}：${cases.length} 组逐步松弛对照及最大网格通过`);
  }
  if (name === join('knapsack', 'knapsack_2.cpp') || name === join('knapsack', 'knapsack_3.cpp')) {
    const bounded = name.endsWith('_3.cpp');
    const rand = sequence(bounded ? 149 : 139);
    const cases = [[1, [[2, 4, 1]]], [9, [[2, 4, 3]]], [12, [[2, 4, 5], [3, 5, 2]]]];
    if (bounded) cases.push([0, [[1, 1, 1]]], [27, [[1, 2, 13], [5, 9, 7]]]);
    for (let t = 0; t < 55; ++t) {
      cases.push([rand(19) + 1, Array.from({ length: rand(5) + 1 }, () => [rand(9) + 1, rand(15) + 1, rand(8) + 1])]);
    }
    for (const [c, a] of cases) {
      const best = (i, rem) => {
        if (i === a.length) return 0;
        const [w, v, m] = a[i];
        let ans = 0;
        for (let k = 0; k * w <= rem && (!bounded || k <= m); ++k) {
          ans = Math.max(ans, k * v + best(i + 1, rem - k * w));
        }
        return ans;
      };
      const first = bounded ? `${a.length} ${c}` : `${c} ${a.length}`;
      const items = a.map(([w, v, m]) => bounded ? `${v} ${w} ${m}` : `${w} ${v}`);
      const input = `${first}\n${items.join('\n')}\n`;
      assert.equal(run(input), `${best(0, c)}\n`, input);
    }
    if (bounded) {
      assert.equal(run(`100 40000\n${'1000 1 1000\n'.repeat(100)}`), '40000000\n');
    } else {
      assert.equal(run('10000000 1\n1 10000\n'), '100000000000\n');
    }
    console.log(`${bounded ? '多重背包' : '完全背包'}：${cases.length} 组逐类枚举及极值通过`);
  }
  if (name === join('knapsack', 'knapsack_4.cpp')) {
    const rand = sequence(151);
    const cases = [[0, [[0, 5, 0], [0, 4, 0], [0, 3, 10000]]],
      [8, [[2, 4, 10000], [3, 5, 0], [4, 6, 0]]], [1, [[2, 5, 0]]],
      [3, [[2, 2147483647, 10000], [1, 2147483647, 42]]]];
    for (let t = 0; t < 65; ++t) {
      const g = [0, 19, 120, 10000];
      const a = Array.from({ length: rand(12) + 1 }, () => [rand(8), rand(16), g[rand(g.length)]]);
      cases.push([rand(22), a]);
    }
    for (const [c, a] of cases) {
      let ans = 0;
      for (let mask = 0; mask < 2 ** a.length; ++mask) {
        const groups = new Set();
        let w = 0, v = 0, ok = true;
        for (const [i, [wi, vi, g]] of a.entries()) {
          if (!((mask >> i) & 1)) continue;
          if (groups.has(g)) {
            ok = false;
            break;
          }
          groups.add(g);
          w += wi;
          v += vi;
        }
        if (ok && w <= c) ans = Math.max(ans, v);
      }
      const input = `${c} ${a.length}\n${a.map(item => item.join(' ')).join('\n')}\n`;
      assert.equal(run(input), `${ans}\n`, input);
    }
    const items = Array.from({ length: 1000 }, (_, i) => `10 100 ${10000 - i % 100}\n`).join('');
    assert.equal(run(`1000 1000\n${items}`), '10000\n');
    console.log(`分组背包：${cases.length} 组子集枚举及极值通过`);
  }
  if (name === join('knapsack', 'knapsack_1.cpp') || name === join('knapsack', 'knapsack_5.cpp')) {
    const count = name.endsWith('_5.cpp');
    const rand = sequence(count ? 107 : 103);
    const cases = [[[[2, 4]], 1], [[[2, 4]], 2], [[[2, 4]], 4], [[[2, 3], [2, 5]], 4]];
    for (let t = 0; t < 65; ++t) {
      const a = Array.from({ length: rand(11) + 1 }, () => [rand(11) + 1, rand(25) + 1]);
      cases.push([a, rand(34) + 1]);
    }
    for (const [a, c] of cases) {
      let ans = 0;
      for (let mask = 0; mask < 2 ** a.length; ++mask) {
        let w = 0, v = 0;
        for (const [i, [wi, vi]] of a.entries()) {
          if ((mask >> i) & 1) {
            w += wi;
            v += vi;
          }
        }
        if (count ? w === c : w <= c) ans = count ? ans + 1 : Math.max(ans, v);
      }
      const input = count ? `${a.length} ${c}\n${a.map(([w]) => w).join(' ')}\n`
        : `${c} ${a.length}\n${a.map(item => item.join(' ')).join('\n')}\n`;
      assert.equal(run(input), `${ans}\n`, input);
    }
    if (count) {
      assert.equal(run(`33 16\n${Array(33).fill(1).join(' ')}\n`), '1166803110\n');
      assert.equal(run(`100 99\n${Array(100).fill(2).join(' ')}\n`), '0\n');
      assert.equal(run(`100 10000\n${Array(100).fill(100).join(' ')}\n`), '1\n');
    } else {
      assert.equal(run(`1000 100\n${'1 100\n'.repeat(100)}`), '10000\n');
    }
    console.log(`${name}：${cases.length} 组子集枚举对照及极值通过`);
  }
}
