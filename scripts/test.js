import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { basename, resolve, join } from 'node:path';
import { runInNewContext } from 'node:vm';
import { labs, groups, pages, difficulty } from './catalog.js';

const read = file => readFileSync(file, 'utf8').replaceAll('\r\n', '\n');
const sequence = seed => mod => (seed = seed * 48271 % 2147483647) % mod;
const casesFor = (seed, count, make) => {
  const rand = sequence(seed);
  return Array.from({ length: count }, () => make(rand));
};
const edgesText = edges => edges.map(edge => `${edge.join(' ')}\n`).join('');
const answerLines = rows => rows.map(row => `${row.join(' ')}\n`).join('');
const directed = (n, m, rand) => Array.from({ length: m }, () => [rand(n) + 1, rand(n) + 1]);

// 用小图递归核对访问次序；按题目定义直接查询原始边，不复用链式存储。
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
// Independent reference: each round reads the previous distances only.
function shortestRef(n, edges, s) {
  let d = Array(n).fill(Infinity);
  d[s] = 0;
  for (let k = 1; k < n; ++k) {
    const next = [...d];
    for (const [u, v, w] of edges) next[v] = Math.min(next[v], d[u] + w);
    d = next;
  }
  return d;
}

const array = (n, make) => Array.from({ length: n }, (_, i) => make(i));
const nums = (n, rand) => array(n, () => rand(15) - 7);
const sub = (a, mask) => [...a].filter((_, i) => (mask >> i) & 1);
const subseq = (a, b) => {
  let i = 0;
  for (const x of b) if (x === a[i]) ++i;
  return i === a.length;
};

function checkBatchLessons(name, run) {
  const file = basename(name);
  const equal = (input, expected) => assert.equal(run(input), expected, `${file}\n${input.slice(0, 1000)}`);
  const check = (seed, f) => {
    const rand = sequence(seed);
    for (let i = 0; i < 32; ++i) f(rand, i);
    console.log(`${file}：32 组独立对照通过`);
  };
  const raw = rows => edgesText(rows);
  switch (file) {
    case 'stack_1.cpp':
    case 'deque_1.cpp': {
      const ring = file.startsWith('deque');
      check(191, (rand, trial) => {
        const cap = trial % 4 + 1, data = { S: [], Q: [] }, ops = [], out = [];
        for (let i = 0; i < 50; ++i) {
          const kind = ring || rand(2) ? 'S' : 'Q', a = data[kind], x = rand(15) - 7;
          const op = ring ? ['PF', 'PB', 'DF', 'DB', 'F', 'B'][rand(6)] : ['I', 'O', 'P'][rand(3)];
          const insert = ['PF', 'PB', 'I'].includes(op);
          const back = ['DB', 'B'].includes(op) || (!ring && kind === 'S');
          ops.push(`${ring ? '' : `${kind} `}${op}${insert ? ` ${x}` : ''}`);
          if (insert) {
            if (ring && a.length === cap) out.push('FULL');
            else if (op === 'PF') a.unshift(x);
            else a.push(x);
          } else if (!a.length) out.push('EMPTY');
          else if (['O', 'DF', 'DB'].includes(op)) out.push(back ? a.pop() : a.shift());
          else out.push(back ? a.at(-1) : a[0]);
        }
        equal(`${ring ? `${cap} ` : ''}${ops.length}\n${ops.join('\n')}\n`, raw(out.map(x => [x])));
      });
      equal(ring ? '1 0\n' : '0\n', '');
      break;
    }
    case 'stack_2.cpp':
      check(193, rand => {
        const expr = (depth, count) => {
          if (!depth || !count) {
            const x = rand(12);
            return [x, `${x}.`];
          }
          const [a, left] = expr(depth - 1, rand(2)), [b, right] = expr(depth - 1, 1);
          const op = ['+', '-', '*', b ? '/' : '+'][rand(4)];
          return [op === '+' ? a + b : op === '-' ? a - b : op === '*' ? a * b : Math.trunc(a / b), `${left}${right}${op}`];
        };
        const [ans, text] = expr(3, 1);
        equal(`${text}@\n`, `${ans}\n`);
      });
      equal('0.7.-3./@\n', '-2\n');
      break;
    case 'stack_3.cpp':
      check(197, rand => {
        const n = rand(35) + 1, m = rand(100) + 1, a = array(n, i => i + 1), out = [];
        for (let j = 0; a.length;) {
          j = (j + m - 1) % a.length;
          out.push(...a.splice(j, 1));
        }
        equal(`${n} ${m}\n`, raw([out]));
      });
      break;
    case 'deque_2.cpp':
      check(199, rand => {
        const a = [...'abc'], ops = [];
        for (let i = 0; i < 45; ++i) {
          if (rand(3) === 0) {
            a.reverse();
            ops.push([1]);
          } else {
            const front = rand(2) === 0, c = 'xyz'[rand(3)];
            if (front) a.unshift(c);
            else a.push(c);
            ops.push([2, front ? 1 : 2, c]);
          }
        }
        equal(`abc\n${ops.length}\n${raw(ops)}`, `${a.join('')}\n`);
      });
      break;
    case 'heap_1.cpp':
      check(211, rand => {
        const initial = nums(rand(15), rand), a = [...initial], out = [], ops = [];
        for (let i = 0; i < 48; ++i) {
          const op = rand(3) + 1, x = rand(9) - 4;
          ops.push(op === 1 ? [op, x] : [op]);
          if (op === 1) a.push(x);
          else if (!a.length) out.push('EMPTY');
          else if (op === 2) out.push(Math.min(...a));
          else a.splice(a.indexOf(Math.min(...a)), 1);
        }
        equal(`${initial.length} ${ops.length}\n${raw([initial, ...ops])}`, raw(out.map(x => [x])));
      });
      equal('0 3\n2\n3\n2\n', 'EMPTY\nEMPTY\nEMPTY\n');
      break;
    case 'heap_2.cpp':
      check(223, rand => {
        const a = array(rand(6) + 1, () => rand(20) + 1), memo = new Map();
        const allMerges = a => {
          if (a.length < 2) return 0;
          const key = [...a].sort((a, b) => a - b).join(',');
          if (memo.has(key)) return memo.get(key);
          let ans = Infinity;
          for (let i = 0; i < a.length; ++i) {
            for (let j = i + 1; j < a.length; ++j) {
              const w = a[i] + a[j];
              ans = Math.min(ans, w + allMerges([...a.filter((_, k) => k !== i && k !== j), w]));
            }
          }
          memo.set(key, ans);
          return ans;
        };
        equal(`${a.length}\n${raw([a])}`, `${allMerges(a)}\n`);
      });
      break;
    case 'heap_3.cpp':
      check(227, rand => {
        const a = array(rand(40) + 1, () => rand(28));
        const out = array(Math.ceil(a.length / 2), i => [a.slice(0, 2 * i + 1).sort((a, b) => a - b)[i]]);
        equal(`${a.length}\n${raw([a])}`, raw(out));
      });
      break;
    case 'monotone-stack_1.cpp':
      check(229, rand => {
        const a = nums(rand(35) + 1, rand);
        equal(`${a.length}\n${raw([a])}`, raw([a.map((v, i) => a.findIndex((w, j) => j > i && w > v) + 1)]));
      });
      equal('1\n7\n', '0\n');
      break;
    case 'monotone-stack_2.cpp':
      check(233, rand => {
        const n = rand(5) + 1, m = rand(6) + 1, a = array(n, () => array(m, () => rand(3) ? 'F' : 'R'));
        let best = 0;
        for (let t = 0; t < n; ++t) {
          for (let b = t + 1; b <= n; ++b) {
            for (let l = 0; l < m; ++l) {
              for (let r = l + 1; r <= m; ++r) {
                if (a.slice(t, b).every(row => row.slice(l, r).every(x => x === 'F'))) best = Math.max(best, (b - t) * (r - l));
              }
            }
          }
        }
        equal(`${n} ${m}\n${raw(a)}`, `${3 * best}\n`);
      });
      equal('1 1\nR\n', '0\n');
      equal(`1000 1000\n${(`${'F '.repeat(999)}F\n`).repeat(1000)}`, '3000000\n');
      break;
    case 'monotone-queue_1.cpp':
    case 'monotone-queue_2.cpp': {
      const fixed = file.endsWith('_1.cpp');
      check(239, (rand, i) => {
        const a = nums(rand(32) + 1, rand), k = i === 0 ? 1 : i === 1 ? a.length : rand(a.length) + 1;
        let expected;
        if (fixed) {
          const windows = array(a.length - k + 1, j => a.slice(j, j + k));
          expected = raw([windows.map(w => Math.min(...w)), windows.map(w => Math.max(...w))]);
        } else {
          let best = -Infinity;
          for (let j = 0; j < a.length; ++j) {
            let sum = 0;
            for (let r = j; r < Math.min(a.length, j + k); ++r) best = Math.max(best, sum += a[r]);
          }
          expected = `${best}\n`;
        }
        equal(`${a.length} ${k}\n${raw([a])}`, expected);
      });
      if (!fixed) equal('4 3\n-5 -2 -5 -7\n', '-2\n');
      break;
    }
    case 'zero-one-bfs_1.cpp':
    case 'floyd_1.cpp': {
      const single = file.startsWith('zero');
      check(241, (rand, i) => {
        const n = rand(9) + 1, s = rand(n), p = nums(n, rand);
        // w = nonnegative base + potential difference: every cycle has nonnegative weight.
        const edges = array(i === 0 ? 0 : rand(38), () => {
          const u = rand(n), v = rand(n);
          return [u, v, single ? rand(2) : rand(12) + p[v] - p[u]];
        });
        const out = (single ? [s] : array(n, j => j)).map(u => shortestRef(n, edges, u)
          .map(d => Number.isFinite(d) ? d : single ? -1 : 'INF'));
        equal(`${n} ${edges.length}${single ? ` ${s + 1}` : ''}\n${raw(edges.map(([u, v, w]) => [u + 1, v + 1, w]))}`, raw(out));
      });
      if (single) equal('3 4 1\n1 3 0\n1 2 1\n3 2 0\n2 2 0\n', '0 0 0\n');
      else equal('4 3\n1 2 1000000000\n2 3 1000000000\n3 4 1000000000\n',
        '0 1000000000 2000000000 3000000000\nINF 0 1000000000 2000000000\nINF INF 0 1000000000\nINF INF INF 0\n');
      break;
    }
    case 'zero-one-bfs_2.cpp':
      check(251, rand => {
        const n = rand(3) + 1, m = rand(3) + 1, a = array(n * m, () => rand(2) ? '/' : '\\');
        // Enumerate every circuit configuration, then test reachability using only its wires.
        let best = Infinity;
        for (let mask = 0; mask < (1 << a.length); ++mask) {
          const reach = new Set([0]);
          let flips = 0;
          const wires = a.map((wire, i) => {
            const flipped = (mask >> i) & 1;
            flips += flipped;
            const forward = (wire === '\\') !== Boolean(flipped), pos = Math.floor(i / m) * (m + 1) + i % m;
            return forward ? [pos, pos + m + 2] : [pos + 1, pos + m + 1];
          });
          if (flips >= best) continue;
          for (let size = -1; size !== reach.size;) {
            size = reach.size;
            for (const [u, v] of wires) {
              if (reach.has(u) || reach.has(v)) { reach.add(u); reach.add(v); }
            }
          }
          if (reach.has((n + 1) * (m + 1) - 1)) best = flips;
        }
        equal(`${n} ${m}\n${array(n, i => a.slice(i * m, (i + 1) * m).join('')).join('\n')}\n`,
          Number.isFinite(best) ? `${best}\n` : 'NO SOLUTION\n');
      });
      equal('1 1\n\\\n', '0\n');
      break;
    case 'floyd_2.cpp':
      check(257, rand => {
        const n = rand(8) + 1, t = array(n, () => rand(9)).sort((a, b) => a - b);
        const edges = [];
        for (let u = 0; u < n; ++u) for (let v = u + 1; v < n; ++v) {
          if (rand(3) > 0) edges.push([u, v, rand(20) + 1]);
        }
        const qs = array(16, () => [rand(n), rand(n), rand(11)]).sort((a, b) => a[2] - b[2]);
        const out = qs.map(([u, v, s]) => {
          if (t[u] > s || t[v] > s) return [-1];
          const open = edges.filter(([x, y]) => t[x] <= s && t[y] <= s).flatMap(([x, y, w]) => [[x, y, w], [y, x, w]]);
          const d = shortestRef(n, open, u)[v];
          return [Number.isFinite(d) ? d : -1];
        });
        equal(`${n} ${edges.length}\n${raw([t, ...edges, [qs.length], ...qs])}`, raw(out));
      });
      break;
    case 'floyd_3.cpp':
      check(261, rand => {
        const n = rand(7) + 1, edges = [], adj = array(n, () => []);
        for (let e = rand(24) + 1; e > 0; --e) {
          const u = rand(n), v = rand(n), w = rand(9) + 1;
          edges.push([u + 1, v + 1, w]);
          adj[u].push([v, w]);
          if (u !== v) adj[v].push([u, w]);
        }
        let best = Infinity;
        for (let s = 0; s < n; ++s) {
          const visit = (u, used, len, sum) => {
            for (const [v, w] of adj[u]) {
              if (v === s && len >= 3) best = Math.min(best, sum + w);
              if (v > s && !(used & (1 << v)) && sum + w < best) visit(v, used | (1 << v), len + 1, sum + w);
            }
          };
          visit(s, 1 << s, 1, 0);
        }
        equal(`${n} ${edges.length}\n${raw(edges)}`, Number.isFinite(best) ? `${best}\n` : 'No solution.\n');
      });
      equal('3 3\n1 2 1\n2 1 1\n2 3 2\n', 'No solution.\n');
      break;
    case 'dp_1.cpp':
      check(263, (rand, i) => {
        const n = i === 0 ? 0 : rand(12) + 1, w = nums(n, rand), b = array(n, () => Number(rand(4) === 0));
        let best = -Infinity;
        const visit = (i, sum) => {
          if (i === n) best = Math.max(best, sum);
          else for (let j = i + 1; j <= Math.min(i + 2, n); ++j) if (!b[j - 1]) visit(j, sum + w[j - 1]);
        };
        visit(0, 0);
        equal(`${n}\n${raw([w, b])}`, Number.isFinite(best) ? `${best}\n` : 'IMPOSSIBLE\n');
      });
      equal('4\n1000000000 1000000000 1000000000 1000000000\n0 0 0 0\n', '4000000000\n');
      break;
    case 'dp_2.cpp':
      check(269, rand => {
        const n = rand(7), m = rand(7), x = rand(n + 1), y = rand(m + 1);
        const ways = (i, j) => {
          if (i > n || j > m || (i === x && j === y) || Math.abs((i - x) * (j - y)) === 2) return 0;
          return i === n && j === m ? 1 : ways(i + 1, j) + ways(i, j + 1);
        };
        equal(`${n} ${m} ${x} ${y}\n`, `${ways(0, 0)}\n`);
      });
      break;
    case 'lis_1.cpp':
    case 'lis_2.cpp': {
      const peak = file.endsWith('_2.cpp');
      check(271, (rand, i) => {
        const a = nums(i === 0 && !peak ? 0 : rand(12) + 1, rand).map(x => peak ? x + 150 : x), mode = rand(2);
        const increasing = a => a.every((x, i) => i === 0 || (mode ? a[i - 1] <= x : a[i - 1] < x));
        let best = 0;
        for (let mask = 0; mask < (1 << a.length); ++mask) {
          const b = sub(a, mask);
          if (peak ? b.some((_, k) => b.every((x, j) => j === 0 || (j <= k ? b[j - 1] < x : b[j - 1] > x))) : increasing(b)) {
            best = Math.max(best, b.length);
          }
        }
        const data = `${a.length}${peak ? '' : ` ${mode}`}\n${raw([a])}`;
        if (peak) equal(data, `${a.length - best}\n`);
        else {
          const out = run(data);
          assert.match(out, /^\d+\n(?:\d+(?: \d+)*)?\n$/);
          const [len, row] = out.split('\n'), ix = row ? row.split(' ').map(Number) : [];
          assert.equal(Number(len), best, data);
          assert.equal(ix.length, best, data);
          assert.ok(ix.every((j, i) => j > (ix[i - 1] ?? 0) && j <= a.length), data);
          assert.ok(increasing(ix.map(j => a[j - 1])), data);
        }
      });
      break;
    }
    case 'lcs_1.cpp':
    case 'lcs_2.cpp': {
      const perm = file.endsWith('_2.cpp');
      check(277, (rand, i) => {
        const n = rand(10) + 1;
        const word = n => array(n, () => 'abcc'[rand(4)]).join('');
        const permutation = () => {
          const a = array(n, j => j + 1);
          for (let j = n - 1; j > 0; --j) {
            const k = rand(j + 1);
            [a[j], a[k]] = [a[k], a[j]];
          }
          return a;
        };
        const a = perm ? permutation() : word(i === 0 ? 0 : n), b = perm ? permutation() : word(i === 1 ? 0 : rand(12));
        let best = 0;
        for (let mask = 0; mask < (1 << a.length); ++mask) {
          const c = sub(a, mask);
          if (c.length > best && subseq(c, b)) best = c.length;
        }
        if (perm) equal(`${n}\n${raw([a, b])}`, `${best}\n`);
        else {
          const out = run(`${a}\n${b}\n`);
          assert.match(out, /^\d+\n[a-z]*\n$/);
          const [len, c] = out.split('\n');
          assert.equal(Number(len), best);
          assert.equal(c.length, best);
          assert.ok(subseq(c, a) && subseq(c, b), `${a} / ${b}: ${c}`);
        }
      });
      if (!perm) equal(`${'a'.repeat(3000)}\n${'a'.repeat(3000)}\n`, `3000\n${'a'.repeat(3000)}\n`);
      break;
    }
  }
}

// A sorted list and a directly reversed array are independent of tree shape.
function checkTreeLessons(name, run) {
  const file = basename(name);
  if (['treap_1.cpp', 'treap_2.cpp', 'splay_1.cpp'].includes(file)) {
    const rand = sequence(311);
    for (let trial = 0; trial < 48; ++trial) {
      const a = [], ops = [], ans = [];
      for (let i = 0; i < 280; ++i) {
        const op = a.length ? rand(6) + 1 : 1;
        let x = rand(23) - 11;
        if (op === 1) {
          a.push(x);
          a.sort((a, b) => a - b);
        } else if (op === 2) {
          const k = rand(a.length);
          x = a[k];
          a.splice(k, 1);
        } else if (op === 3) {
          ans.push(a.filter(y => y < x).length + 1);
        } else if (op === 4) {
          x = rand(a.length) + 1;
          ans.push(a[x - 1]);
        } else if (op === 5) {
          x = Math.max(x, a[0] + 1);
          ans.push(a.findLast(y => y < x));
        } else {
          x = Math.min(x, a.at(-1) - 1);
          ans.push(a.find(y => y > x));
        }
        ops.push([op, x]);
      }
      assert.equal(run(`${ops.length}\n${edgesText(ops)}`), edgesText(ans.map(x => [x])), `${file}, trial ${trial}`);
    }
    assert.equal(run('12\n3 0\n2 5\n1 -10000000\n1 10000000\n1 -10000000\n2 -10000000\n5 10000000\n6 -10000000\n2 10000000\n2 -10000000\n1 0\n4 1\n'), '1\n-10000000\n10000000\n0\n', file);
    const ops = array(99993, i => [1, i - 49996]);
    ops.push([1, 49996], [2, 49996], [4, 99993], [3, 49996], [5, 49996], [6, -49996], [3, -10000000]);
    assert.equal(run(`100000\n${edgesText(ops)}`), '49996\n99993\n49995\n-49995\n1\n', file);
    console.log(`${file}：有序数组对照、重复键删除和十万次操作通过`);
  }
  if (['treap_3.cpp', 'splay_2.cpp'].includes(file)) {
    const rand = sequence(313);
    for (let trial = 0; trial < 50; ++trial) {
      const n = rand(41) + 1, a = array(n, i => i + 1), ops = [[1, n], [n, n]];
      for (let i = 0; i < 120; ++i) {
        const l = rand(n) + 1;
        ops.push([l, l + rand(n - l + 1)]);
      }
      for (const [l, r] of ops) a.splice(l - 1, r - l + 1, ...a.slice(l - 1, r).reverse());
      assert.deepEqual(run(`${n} ${ops.length}\n${edgesText(ops)}`).trim().split(/\s+/).map(Number), a,
        `${file}, trial ${trial}`);
    }
    const n = 100000;
    const result = run(`${n} 100000\n${'1 100000\n'.repeat(99999)}2 99999\n`);
    assert.deepEqual(result.trim().split(/\s+/).map(Number), [n, ...array(n - 2, i => i + 2), 1], file);
    console.log(`${file}：逐段逆序对照及十万次整段、局部翻转通过`);
  }
}

function checkStarterLessons(name, run) {
  const file = basename(name);
  const rand = sequence(7297);
  if (file === 'complexity_1.cpp') {
    for (const n of [0, 1, 2, 3, 4, 7, 8, 15, 16, 1023, 1024, 2000]) {
      let bits = 0;
      for (let p = 1; p <= n; p *= 2) ++bits;
      assert.deepEqual(run(`${n}\n`).trim().split(/\s+/).map(Number), [2 * n, n * (n - 1) / 2, bits].map(x => x || 0));
    }
  }
  if (['enumeration_1.cpp', 'recursion_1.cpp'].includes(file)) {
    for (let trial = 0; trial < 28; ++trial) {
      const n = trial === 0 ? 0 : rand(35) + 1;
      const a = array(n, () => rand(11) - 5), x = rand(21) - 10;
      if (file.startsWith('recursion')) {
        assert.equal(Number(run(`${n}\n${a.join(' ')}\n`)), a.reduce((sum, v) => sum + v, 0));
      } else {
        const freq = new Map();
        let ans = 0;
        for (const v of a) {
          ans += freq.get(x - v) ?? 0;
          freq.set(v, (freq.get(v) ?? 0) + 1);
        }
        assert.equal(Number(run(`${n} ${x}\n${a.join(' ')}\n`)), ans);
      }
    }
  }
  if (file === 'gcd_1.cpp') {
    for (let trial = 0; trial < 28; ++trial) {
      const a = rand(201) - 100, b = rand(201) - 100;
      let ans = 0;
      for (let d = 1; d <= Math.max(Math.abs(a), Math.abs(b)); ++d) {
        if (a % d === 0 && b % d === 0) ans = d;
      }
      assert.equal(Number(run(`${a} ${b}\n`)), ans);
    }
    assert.equal(run('0 0\n'), '0\n');
    assert.equal(run('-1000000000000000000 0\n'), '1000000000000000000\n');
  }
}

function checkOverallBinarySearch(run) {
  const rand = sequence(5297);
  for (let trial = 0; trial < 72; ++trial) {
    const n = trial === 0 ? 1 : rand(45) + 1;
    const a = array(n, () => trial === 1 ? -7 : rand(13) - 6);
    const qs = [[1, n, 1], [1, n, n]];
    for (let i = 0; i < 30; ++i) {
      const l = rand(n) + 1, r = l + rand(n - l + 1);
      qs.push([l, r, rand(r - l + 1) + 1]);
    }
    const ans = qs.map(([l, r, k]) => a.slice(l - 1, r).sort((x, y) => x - y)[k - 1]);
    assert.equal(run(`${n} ${qs.length}\n${a.join(' ')}\n${edgesText(qs)}`), `${ans.join('\n')}\n`);
  }
  console.log('整体二分：72 组区间排序对照通过');
}

function checkNewTreeLessons(name, run) {
  const file = basename(name);
  if (file === 'hld_1.cpp') {
    const rand = sequence(4201);
    for (let trial = 0; trial < 35; ++trial) {
      const n = trial ? rand(18) + 1 : 1, root = rand(n) + 1, mod = trial ? rand(97) + 2 : 1;
      const edges = array(n - 1, i => [i + 2, rand(i + 1) + 1]);
      const adj = array(n + 1, () => []), fa = Array(n + 1).fill(0);
      for (const [u, v] of edges) { adj[u].push(v); adj[v].push(u); }
      const dfs = (u, p) => {
        fa[u] = p;
        for (const v of adj[u]) if (v !== p) dfs(v, u);
      };
      dfs(root, 0);
      const path = (u, v, p) => {
        if (u === v) return [u];
        for (const x of adj[u]) if (x !== p) {
          const rest = path(x, v, u);
          if (rest) return [u, ...rest];
        }
        return null;
      };
      const initial = array(n, () => rand(38)), a = [0, ...initial], ops = [], ans = [];
      for (let i = 0; i < 72; ++i) {
        const op = i % 4 + 1, u = rand(n) + 1, v = rand(n) + 1, z = rand(73);
        const selected = op <= 2 ? path(u, v, 0) : array(n, k => k + 1).filter(x => {
          for (; x; x = fa[x]) if (x === u) return true;
          return false;
        });
        ops.push(op === 1 ? [op, u, v, z] : op === 2 ? [op, u, v] : op === 3 ? [op, u, z] : [op, u]);
        if (op % 2) for (const x of selected) a[x] = (a[x] + z) % mod;
        else ans.push(selected.reduce((s, x) => (s + a[x]) % mod, 0));
      }
      assert.equal(run(`${n} ${ops.length} ${root} ${mod}\n${initial.join(' ')}\n${edgesText(edges)}${edgesText(ops)}`), `${ans.join('\n')}\n`);
    }
    console.log(`${file}：35 组路径与子树对照通过`);
    return;
  }
  if (file === 'tree-diameter_1.cpp') {
    const rand = sequence(3381);
    for (let trial = 0; trial < 40; ++trial) {
      const n = rand(12) + 2, adj = array(n + 1, () => []);
      const edges = array(n - 1, i => [i + 2, rand(i + 1) + 1, trial === 0 ? -1 : rand(21) - 10]);
      for (const [u, v, w] of edges) { adj[u].push([v, w]); adj[v].push([u, w]); }
      let best = -Infinity;
      const visit = (x, p, d) => {
        if (p) best = Math.max(best, d);
        for (const [y, w] of adj[x]) if (y !== p) visit(y, x, d + w);
      };
      for (let s = 1; s <= n; ++s) visit(s, 0, 0);
      assert.equal(run(`${n}\n${edgesText(edges)}`), `${best}\n`);
    }
    console.log(`${file}：40 组全点对路径对照通过`);
    return;
  }
  if (!['tree-dp_1.cpp', 'tree-difference_1.cpp'].includes(file)) return;
  const rand = sequence(6421);
  for (let trial = 0; trial < 40; ++trial) {
    const n = trial === 0 ? 1 : rand(10) + 2;
    const edges = array(n - 1, i => [i + 2, rand(i + 1) + 1]);
    for (let i = edges.length - 1; i > 0; --i) {
      const j = rand(i + 1);
      [edges[i], edges[j]] = [edges[j], edges[i]];
    }
    if (file === 'tree-dp_1.cpp') {
      const w = array(n, () => rand(19) - 9);
      let best = 0;
      for (let mask = 0; mask < 1 << n; ++mask) {
        const selected = x => (mask >> (x - 1)) & 1;
        if (edges.some(([u, v]) => selected(u) && selected(v))) continue;
        best = Math.max(best, w.reduce((sum, v, i) => sum + v * selected(i + 1), 0));
      }
      assert.equal(run(`${n}\n${w.join(' ')}\n${edgesText(edges)}`), `${best}\n`);
    } else {
      const adj = array(n + 1, () => []), points = Array(n).fill(0), edgeSums = Array(n - 1).fill(0);
      edges.forEach(([u, v], i) => { adj[u].push([v, i]); adj[v].push([u, i]); });
      const qs = array(24, () => [rand(n) + 1, rand(n) + 1, rand(15) - 7]);
      for (const [u, v, w] of qs) {
        const find = (x, p) => {
          if (x !== v) {
            const edge = adj[x].find(([y]) => y !== p && find(y, x));
            if (!edge) return false;
            edgeSums[edge[1]] += w;
          }
          points[x - 1] += w;
          return true;
        };
        assert.ok(find(u, 0));
      }
      assert.equal(run(`${n} ${qs.length}\n${edgesText(edges)}${edgesText(qs)}`), `${points.join(' ')}\n${edgeSums.join(' ')}\n`);
    }
  }
  console.log(`${file}：40 组朴素对照通过`);
}

function checkNewGraphLessons(name, run) {
  const file = basename(name);
  if (file === 'scc_1.cpp' || file === 'two-sat_1.cpp') {
    const rand = sequence(7129);
    for (let trial = 0; trial < 44; ++trial) {
      const n = rand(8) + 1;
      if (file === 'scc_1.cpp') {
        const edges = array(rand(31), () => [rand(n) + 1, rand(n) + 1]);
        const reach = array(n, i => array(n, j => i === j));
        for (const [u, v] of edges) reach[u - 1][v - 1] = true;
        for (let k = 0; k < n; ++k) for (let i = 0; i < n; ++i) for (let j = 0; j < n; ++j) {
          reach[i][j] ||= reach[i][k] && reach[k][j];
        }
        const reps = array(n, i => reach[i].findIndex((v, j) => v && reach[j][i]) + 1);
        assert.equal(run(`${n} ${edges.length}\n${edgesText(edges)}`), `${new Set(reps).size}\n${reps.join(' ')}\n`);
      } else {
        const clauses = array(rand(26), () => [rand(n) + 1, rand(2), rand(n) + 1, rand(2)]);
        const ok = values => clauses.every(([u, a, v, b]) => values[u - 1] === a || values[v - 1] === b);
        const possible = array(1 << n, mask => mask).some(mask => ok(array(n, i => (mask >> i) & 1)));
        const out = run(`${n} ${clauses.length}\n${edgesText(clauses)}`).trim().split(/\s+/);
        assert.equal(out[0], possible ? 'POSSIBLE' : 'IMPOSSIBLE');
        if (possible) {
          const values = out.slice(1).map(Number);
          assert.equal(values.length, n);
          assert.ok(values.every(v => v === 0 || v === 1) && ok(values));
        }
      }
    }
    console.log(`${file}：44 组可达性或布尔赋值对照通过`);
    return;
  }
  if (file === 'mo-algorithm_1.cpp' || file === 'bitmask-dp_1.cpp') {
    const rand = sequence(2339);
    for (let trial = 0; trial < 35; ++trial) {
      if (file === 'mo-algorithm_1.cpp') {
        const n = rand(40) + 1, a = array(n, () => rand(8) + 1);
        const qs = [[1, n], ...array(48, () => { const l = rand(n) + 1; return [l, l + rand(n - l + 1)]; })];
        const ans = qs.map(([l, r]) => new Set(a.slice(l - 1, r)).size);
        assert.equal(run(`${n} ${qs.length}\n${a.join(' ')}\n${edgesText(qs)}`), `${ans.join('\n')}\n`);
      } else {
        const n = rand(7) + 1, all = array(n, i => i), pairs = [];
        for (const a of all) for (const b of all) if (a !== b && rand(5) === 0) pairs.push([a, b]);
        let count = 0;
        const enumerate = (path, rest) => {
          if (!rest.length) {
            if (pairs.every(([a, b]) => path.indexOf(a) < path.indexOf(b))) ++count;
            return;
          }
          for (const x of rest) enumerate([...path, x], rest.filter(v => v !== x));
        };
        enumerate([], all);
        assert.equal(run(`${n} ${pairs.length}\n${edgesText(pairs)}`), `${count}\n`);
      }
    }
    console.log(`${file}：35 组枚举对照通过`);
    return;
  }
  if (file === 'ac-automaton_1.cpp') {
    const rand = sequence(5411);
    for (let trial = 0; trial < 40; ++trial) {
      const word = n => array(n, () => trial < 4 ? 'a' : 'abc'[rand(3)]).join('');
      const pats = ['a', 'aa', 'a', ...array(rand(14), () => word(rand(8) + 1))];
      const text = word(rand(55) + 1);
      const ans = pats.map(p => [...text].filter((_, i) => text.startsWith(p, i)).length);
      assert.equal(run(`${pats.length}\n${pats.join('\n')}\n${text}\n`), `${ans.join('\n')}\n`);
    }
    console.log(`${file}：40 组逐模式枚举对照通过`);
    return;
  }
  if (file === 'z-function_1.cpp') {
    const rand = sequence(9137);
    for (let trial = 0; trial < 45; ++trial) {
      const n = rand(45) + 1;
      const s = array(n, () => trial < 5 ? 'a' : 'abc'[rand(3)]).join('');
      const z = array(n, i => {
        let k = 0;
        while (i + k < s.length && s[k] === s[i + k]) ++k;
        return k;
      });
      // The first entry may be n or zero, according to the template convention.
      const got = run(`${s}\n`).trim().split(/\s+/).map(Number);
      assert.ok(got[0] === n || got[0] === 0);
      assert.deepEqual(got.slice(1), z.slice(1));
    }
    console.log(`${file}：45 组前缀逐项比较通过`);
    return;
  }
  if (!['flow_1.cpp', 'dinic_1.cpp'].includes(file)) return;
  const rand = sequence(7387);
  for (let trial = 0; trial < 45; ++trial) {
    const n = rand(6) + 2, s = 1, t = n;
    const edges = array(rand(26) + 1, () => {
      const u = rand(n) + 1, v = (u + rand(n - 1)) % n + 1;
      return [u, v, rand(10) + 1];
    });
    let best = Infinity;
    for (let mask = 1; mask < (1 << (n - 1)); mask += 2) {
      let cut = 0;
      for (const [u, v, w] of edges) {
        if ((mask & (1 << (u - 1))) && !(mask & (1 << (v - 1)))) cut += w;
      }
      best = Math.min(best, cut);
    }
    assert.equal(run(`${n} ${edges.length} ${s} ${t}\n${edgesText(edges)}`).trim().split(/\s+/)[0], String(best));
  }
  console.log(`${file}：45 组穷举割容量对照通过`);
}

function checkVersionAndConstraintLessons(name, run) {
  const file = basename(name);
  if (!['persistent_1.cpp', 'persistent-segment_1.cpp', 'bellman-ford_1.cpp',
    'bellman-ford_2.cpp', 'difference-constraints_1.cpp'].includes(file)) return;
  const rand = sequence(27523);
  for (let trial = 0; trial < 36; ++trial) {
    const n = rand(9) + 1;
    if (file.startsWith('persistent')) {
      const a = array(n, () => rand(19) - 9), versions = [a], ops = [], ans = [];
      for (let i = 0; i < 32; ++i) {
        if (file === 'persistent_1.cpp') {
          const base = rand(versions.length), p = rand(n), v = rand(25) - 12;
          const copy = versions[base].slice();
          if (i % 3 === 0) { ops.push([base, 1, p + 1, v]); copy[p] = v; }
          else { ops.push([base, 2, p + 1]); ans.push(copy[p]); }
          versions.push(copy);
        } else {
          const l = rand(n), r = l + rand(n - l), k = rand(r - l + 1);
          ops.push([l + 1, r + 1, k + 1]);
          ans.push(a.slice(l, r + 1).sort((a, b) => a - b)[k]);
        }
      }
      assert.equal(run(`${n} ${ops.length}\n${a.join(' ')}\n${edgesText(ops)}`), `${ans.join('\n')}\n`);
      continue;
    }
    const s = rand(n), edges = array(rand(29), () => [rand(n), rand(n), rand(21) - 7]);
    const d = array(n, i => array(n, j => i === j ? 0 : Infinity));
    for (const [u, v, w] of edges) d[u][v] = Math.min(d[u][v], w);
    for (let k = 0; k < n; ++k) for (let i = 0; i < n; ++i) for (let j = 0; j < n; ++j) {
      d[i][j] = Math.min(d[i][j], d[i][k] + d[k][j]);
    }
    if (file === 'difference-constraints_1.cpp') {
      const out = run(`${n} ${edges.length}\n${edgesText(edges.map(([u, v, w]) => [v + 1, u + 1, w]))}`);
      if (d.some((row, i) => row[i] < 0)) assert.equal(out, 'NO\n');
      else {
        const values = out.trim().split(/\s+/).map(Number);
        assert.equal(values.length, n);
        assert.ok(values.every(Number.isSafeInteger) && edges.every(([u, v, w]) => values[v] - values[u] <= w));
      }
    } else {
      const expected = d.some((row, i) => row[i] < 0 && Number.isFinite(d[s][i]))
        ? 'NEGATIVE CYCLE' : d[s].map(x => Number.isFinite(x) ? x : 'INF').join(' ');
      assert.equal(run(`${n} ${edges.length} ${s + 1}\n${edgesText(edges.map(([u, v, w]) => [u + 1, v + 1, w]))}`), `${expected}\n`);
    }
  }
  console.log(`${file}：36 组朴素对照通过`);
}

function checkBlockAndDpLessons(name, run) {
  const file = basename(name), rand = sequence(7919);
  if (!['block-decomposition_1.cpp', 'bridge_1.cpp', 'digit-dp_1.cpp', 'rerooting_1.cpp'].includes(file)) return;
  for (let trial = 0; trial < 35; ++trial) {
    const n = rand(19) + 1;
    if (file === 'block-decomposition_1.cpp') {
      const a = array(n, () => rand(27) - 13), init = a.slice(), ops = [], ans = [];
      for (let i = 0; i < 50; ++i) {
        const l = rand(n), r = l + rand(n - l), x = rand(41) - 20;
        if (i % 3) { ops.push([1, l + 1, r + 1, x]); for (let p = l; p <= r; ++p) a[p] += x; }
        else { ops.push([2, l + 1, r + 1]); ans.push(a.slice(l, r + 1).reduce((s, v) => s + v, 0)); }
      }
      assert.equal(run(`${n} ${ops.length}\n${init.join(' ')}\n${edgesText(ops)}`), `${ans.join('\n')}\n`);
    } else if (file === 'bridge_1.cpp') {
      const edges = array(rand(29), () => [rand(n) + 1, rand(n) + 1]);
      const components = (skipPoint = 0, skipEdge = -1) => {
        const seen = new Set([skipPoint]);
        let count = 0;
        for (let u = 1; u <= n; ++u) if (!seen.has(u)) {
          ++count;
          const q = [u]; seen.add(u);
          for (let j = 0; j < q.length; ++j) edges.forEach(([a, b], i) => {
            if (i === skipEdge) return;
            const y = a === q[j] ? b : b === q[j] ? a : 0;
            if (!seen.has(y) && y !== 0) { seen.add(y); q.push(y); }
          });
        }
        return count;
      };
      const c = components(), cut = [], bridge = [];
      for (let u = 1; u <= n; ++u) if (components(u) > c) cut.push(u);
      edges.forEach((_, i) => { if (components(0, i) > c) bridge.push(i + 1); });
      assert.equal(run(`${n} ${edges.length}\n${edgesText(edges)}`), edgesText([[cut.length, ...cut], [bridge.length, ...bridge]]));
    } else if (file === 'digit-dp_1.cpp') {
      const l = trial ? rand(2500) : 0, r = l + rand(850), k = rand(100) + 1;
      let ans = 0;
      for (let x = l; x <= r; ++x) {
        const digits = [...String(x)].map(Number);
        if (digits.every((v, i) => !i || digits[i - 1] !== v) && digits.reduce((s, v) => s + v, 0) % k === 0) ++ans;
      }
      assert.equal(run(`${l} ${r} ${k}\n`), `${ans}\n`);
    } else {
      const edges = array(n - 1, i => [i + 2, rand(i + 1) + 1]), adj = array(n + 1, () => []);
      for (const [u, v] of edges) { adj[u].push(v); adj[v].push(u); }
      const sum = (u, p, d) => adj[u].reduce((s, v) => s + (v === p ? 0 : sum(v, u, d + 1)), d);
      assert.equal(run(`${n}\n${edgesText(edges)}`), `${array(n, i => sum(i + 1, 0, 0)).join(' ')}\n`);
    }
  }
  console.log(`${file}：35 组朴素对照通过`);
}

function checkGeometryAndQueueLessons(name, run) {
  const file = basename(name), rand = sequence(5039);
  if (!['geometry-basic_1.cpp', 'cross-product_1.cpp', 'convex-hull_1.cpp', 'monotone-queue-dp_1.cpp'].includes(file)) return;
  const points = n => array(n, () => [rand(13) - 6, rand(13) - 6]);
  if (file === 'geometry-basic_1.cpp') {
    const qs = Array.from({ length: 60 }, () => points(3));
    qs.push([[0, 0], [0, 0], [3, 4]]);
    const ans = qs.map(([a, b, p]) => {
      const at = t => Math.hypot(a[0] + t * (b[0] - a[0]) - p[0], a[1] + t * (b[1] - a[1]) - p[1]);
      let l = 0, r = 1;
      for (let i = 0; i < 95; ++i) {
        const x = (2 * l + r) / 3, y = (l + 2 * r) / 3;
        if (at(x) <= at(y)) r = y; else l = x;
      }
      return at((l + r) / 2);
    });
    const out = run(`${qs.length}\n${edgesText(qs.map(x => x.flat()))}`).trim().split(/\s+/).map(Number);
    assert.equal(out.length, ans.length);
    out.forEach((v, i) => assert.ok(Math.abs(v - ans[i]) <= 1e-6));
  } else if (file === 'cross-product_1.cpp') {
    const qs = Array.from({ length: 90 }, () => points(4));
    qs.push([[-1e9, 0], [1e9, 0], [0, 1e9], [0, -1e9]], [[0, 1], [0, 2], [0, 3], [0, 4]]);
    const ans = qs.map(([a,b,c,d]) => {
      const diff = (p, q) => [BigInt(p[0]) - BigInt(q[0]), BigInt(p[1]) - BigInt(q[1])];
      const det = (p, q) => p[0] * q[1] - p[1] * q[0];
      const u = diff(b,a), v = diff(d,c), w = diff(c,a);
      const D = det(u,v), S = det(w,v), T = det(w,u);
      const inside = (x, y, z) => x.every((v, i) => Math.min(v,y[i]) <= z[i] && z[i] <= Math.max(v,y[i]));
      const in01 = x => D > 0n ? 0n <= x && x <= D : D <= x && x <= 0n;
      if (D !== 0n) return in01(S) && in01(T);
      return [a,b].some(p => det(v,diff(p,c)) === 0n && inside(c,d,p)) ||
        [c,d].some(p => det(u,diff(p,a)) === 0n && inside(a,b,p));
    });
    assert.equal(run(`${qs.length}\n${edgesText(qs.map(x => x.flat()))}`), ans.map(x => x ? 'YES\n' : 'NO\n').join(''));
  } else if (file === 'convex-hull_1.cpp') {
    const cross = (a,b,c) => (b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
    for (let trial = 0; trial < 37; ++trial) {
      const raw = trial === 0 ? [[0,0],[1,1],[2,2],[0,0]] : points(rand(16) + 1);
      const pts = [...new Map(raw.map(p => [p.join(','),p])).values()];
      // A supporting edge has every point on its left, with no collinear point beyond its ends.
      const vertices = new Set();
      for (const a of pts) for (const b of pts) if (a !== b && pts.every(c => {
        const z = cross(a,b,c);
        return z > 0 || (z === 0 && a.every((v,i) => Math.min(v,b[i]) <= c[i] && c[i] <= Math.max(v,b[i])));
      })) vertices.add(a.join(',')).add(b.join(','));
      if (pts.length === 1) vertices.add(pts[0].join(','));
      const [k, ...out] = run(`${raw.length}\n${edgesText(raw)}`).trim().split('\n');
      const got = out.map(l => l.split(' ').map(Number));
      assert.equal(Number(k), got.length);
      assert.equal(got.length, vertices.size);
      assert.deepEqual(new Set(got.map(p => p.join(','))), vertices);
      assert.ok(got.length < 3 || got.every((a,i) => cross(a,got[(i+1)%got.length],got[(i+2)%got.length]) > 0));
    }
  } else {
    for (let trial = 0; trial < 45; ++trial) {
      const n = rand(48) + 1, l = rand(n) + 1, r = l + rand(n - l + 1), a = array(n, () => rand(41) - 20);
      const f = Array(n + 1).fill(-Infinity); f[0] = 0;
      for (let i = 1; i <= n; ++i) for (let j = Math.max(0, i - r); j <= i - l; ++j) {
        f[i] = Math.max(f[i], f[j] + a[i - 1]);
      }
      assert.equal(run(`${n} ${l} ${r}\n${a.join(' ')}\n`), `${Number.isFinite(f[n]) ? f[n] : 'Impossible'}\n`);
    }
  }
  console.log(`${file}：朴素对照通过`);
}

function checkCentroidNode(run) {
  let seed = 6929;
  const rand = n => (seed = seed * 48271 % 2147483647) % n;
  for (let trial = 0; trial < 36; ++trial) {
    const n = trial < 2 ? trial + 1 : 3 + rand(30);
    const adj = Array.from({ length: n }, () => []);
    const edges = [];
    for (let u = 1; u < n; ++u) {
      const v = rand(u);
      adj[u].push(v);
      adj[v].push(u);
      edges.push(`${u + 1} ${v + 1}\n`);
    }
    const sizes = adj.map((neighbors, cut) => Math.max(0, ...neighbors.map(v => {
      const seen = new Set([cut, v]);
      for (const u of seen) if (u !== cut) for (const w of adj[u]) seen.add(w);
      return seen.size - 1;
    })));
    const best = Math.min(...sizes);
    const out = sizes.flatMap((x, i) => x === best ? [i + 1] : []);
    assert.equal(run(`${n}\n${edges.join('')}`), `${out.join(' ')}\n`);
  }
}

function checkSuffixArray(run) {
  const common = (a, b) => {
    let k = 0;
    while (k < a.length && k < b.length && a[k] === b[k]) ++k;
    return k;
  };
  for (const s of ['a', 'aaaaaa', 'banana', 'mississippi', 'abababab', 'ababba', 'zyxwv']) {
    const sa = Array.from({ length: s.length }, (_, i) => i);
    sa.sort((a, b) => s.slice(a) < s.slice(b) ? -1 : 1);
    const h = sa.map((i, r) => r ? common(s.slice(i), s.slice(sa[r - 1])) : 0);
    const queries = [], out = [sa.map(i => i + 1).join(' '), h.join(' ')];
    for (const i of sa) for (const j of sa) {
      queries.push(`${i + 1} ${j + 1}`);
      out.push(common(s.slice(i), s.slice(j)));
    }
    assert.equal(run(`${s} ${queries.length}\n${queries.join('\n')}\n`), `${out.join('\n')}\n`);
  }
}

function checkManacher(run) {
  for (let bits = 1; bits < 64; ++bits) {
    const s = bits.toString(2).replaceAll('0', 'a').replaceAll('1', 'b');
    const queries = [], out = [];
    let best = 0, count = 0;
    for (let l = 0; l < s.length; ++l) for (let r = l; r < s.length; ++r) {
      const t = s.slice(l, r + 1), ok = t === [...t].reverse().join('');
      queries.push(`${l} ${r}`);
      out.push(ok ? 'Yes' : 'No');
      if (ok) {
        ++count;
        best = Math.max(best, t.length);
      }
    }
    assert.equal(run(`${s} ${queries.length}\n${queries.join('\n')}\n`), `${best} ${count}\n${out.join('\n')}\n`);
  }
}

function checkCentroidPairs(run) {
  let seed = 3289;
  const rand = n => (seed = seed * 48271 % 2147483647) % n;
  for (let trial = 0; trial < 32; ++trial) {
    const n = 2 + rand(35), k = 1 + rand(n), adj = Array.from({ length: n }, () => []), edges = [];
    for (let v = 1; v < n; ++v) {
      const u = rand(v);
      adj[u].push(v);
      adj[v].push(u);
      edges.push(`${u + 1} ${v + 1}\n`);
    }
    let ans = 0;
    for (let s = 0; s < n; ++s) {
      const dep = Array(n).fill(-1);
      dep[s] = 0;
      const q = [s];
      for (let i = 0; i < q.length; ++i) for (const v of adj[q[i]]) if (dep[v] < 0) {
        dep[v] = dep[q[i]] + 1;
        q.push(v);
      }
      for (let t = s + 1; t < n; ++t) ans += Number(dep[t] === k);
    }
    assert.equal(run(`${n} ${k}\n${edges.join('')}`), `${ans}\n`);
  }
}

function checkDiameter(run) {
  let seed = 1627;
  const rand = n => (seed = seed * 48271 % 2147483647) % n;
  for (let trial = 0; trial < 40; ++trial) {
    const n = trial < 4 ? trial + 1 : 2 + rand(28);
    const pts = Array.from({ length: n }, () => [rand(101) - 50, rand(101) - 50]);
    let best = 0n;
    for (let i = 0; i < n; ++i) for (let j = 0; j < i; ++j) {
      const d = BigInt(pts[i][0] - pts[j][0]) ** 2n + BigInt(pts[i][1] - pts[j][1]) ** 2n;
      if (d > best) best = d;
    }
    assert.equal(run(`${n}\n${pts.map(p => p.join(' ')).join('\n')}\n`), `${best}\n`);
  }
}

function checkPointPairs(run, farthest) {
  let seed = 781;
  const rand = n => (seed = seed * 48271 % 2147483647) % n;
  const cases = [[[0, 0], [0, 0]], [[-1000000000, -1000000000], [1000000000, 1000000000]],
    [[0, 0], [0, 1], [0, 2], [0, 3]], [[0, 0], [0, 3], [3, 3], [3, 0]]];
  for (let i = 0; i < 40; ++i) {
    cases.push(Array.from({ length: 2 + rand(25) }, () => [rand(17) - 8, rand(17) - 8]));
  }
  for (const points of cases) {
    let ans = farthest ? 0n : null;
    for (const [i, [x, y]] of points.entries()) for (const [u, v] of points.slice(0, i)) {
      const d = BigInt(x - u) ** 2n + BigInt(y - v) ** 2n;
      if (ans === null || (farthest ? d > ans : d < ans)) ans = d;
    }
    assert.equal(run(`${points.length}\n${points.map(p => p.join(' ')).join('\n')}\n`), `${ans}\n`);
  }
}

function checkMinCostFlow(run) {
  let seed = 7261;
  const rand = n => (seed = seed * 48271 % 2147483647) % n;
  for (let trial = 0; trial < 35; ++trial) {
    const n = 2 + rand(4), edges = [];
    const h = Array.from({ length: n }, () => rand(11) - 5);
    for (let i = 0, m = rand(9); i < m; ++i) {
      const u = rand(n), v = (u + 1 + rand(n - 1)) % n;
      edges.push([u, v, rand(3), rand(5) + h[v] - h[u]]);
    }
    const bal = Array(n).fill(0);
    let flow = 0, cost = 0;
    function dfs(i, sum) {
      if (i === edges.length) {
        if (bal.slice(1, -1).some(Boolean) || bal[0] < 0) return;
        if (bal[0] > flow || (bal[0] === flow && sum < cost)) {
          flow = bal[0];
          cost = sum;
        }
        return;
      }
      const [u, v, cap, w] = edges[i];
      for (let f = 0; f <= cap; ++f) {
        bal[u] += f;
        bal[v] -= f;
        dfs(i + 1, sum + f * w);
        bal[u] -= f;
        bal[v] += f;
      }
    }
    dfs(0, 0);
    const input = edges.map(([u, v, c, w]) => `${u + 1} ${v + 1} ${c} ${w}\n`).join('');
    assert.equal(run(`${n} ${edges.length} 1 ${n}\n${input}`), `${flow} ${cost}\n`);
  }
  assert.equal(run('4 2 1 4\n2 3 1 -2\n3 2 1 1\n'), 'NEGATIVE CYCLE\n');
  console.log('min-cost-flow：朴素对照通过');
}

function checkTimeSegments(run) {
  let seed = 1329;
  const rand = n => (seed = seed * 48271 % 2147483647) % n;
  for (let trial = 0; trial < 30; ++trial) {
    const n = 2 + rand(8), q = 70;
    const edges = Array.from({ length: n }, () => Array(n).fill(false));
    const ops = [], out = [];
    for (let t = 0; t < q; ++t) {
      const a = rand(n), b = rand(n);
      if (a !== b && rand(3) !== 0) {
        ops.push(`${edges[a][b] ? '-' : '+'} ${a + 1} ${b + 1}`);
        edges[a][b] = edges[b][a] = !edges[a][b];
      } else {
        ops.push(`? ${a + 1} ${b + 1}`);
        const seen = new Set([a]);
        for (const x of seen) edges[x].forEach((on, y) => { if (on) seen.add(y); });
        out.push(seen.has(b) ? 'Yes\n' : 'No\n');
      }
    }
    assert.equal(run(`${n} ${q}\n${ops.join('\n')}\n`), out.join(''));
  }
  console.log('segment-tree-divide：朴素对照通过');
}

function checkRollbackDsu(run) {
  let seed = 12023;
  const rand = n => (seed = seed * 48271 % 2147483647) % n;
  for (let trial = 0; trial < 30; ++trial) {
    const n = 1 + rand(12), m = 60;
    const version = [Array.from({ length: n }, (_, i) => i)];
    const ops = [], out = [];
    for (let i = 1; i <= m; ++i) {
      const type = 1 + rand(3), a = rand(n), b = rand(n);
      const prev = version[i - 1];
      if (type === 2) {
        const k = rand(i);
        ops.push(`2 ${k}`);
        version.push(version[k]);
      } else {
        ops.push(`${type} ${a + 1} ${b + 1}`);
        if (type === 1) version.push(prev.map(x => x === prev[b] ? prev[a] : x));
        else {
          version.push(prev);
          out.push(Number(prev[a] === prev[b]));
        }
      }
    }
    assert.equal(run(`${n} ${m}\n${ops.join('\n')}\n`), out.map(x => `${x}\n`).join(''));
  }
  console.log('rollback-dsu：朴素对照通过');
}

// 验证播放器使用的真实算法脚本。每次 emit 时核对数组身份和代码行。
function checkAnimations() {
  const window = {};
  for (const file of ['lab-sorts', 'lab-basics']) runInNewContext(read(`assets/${file}.js`), {window});
  const rand = sequence(42001);
  for (const { id, group } of labs.filter(x=>!x.graph&&!x.structure&&!x.dp)) {
    const { run, code } = window.labAlgorithms[id];
    const lines = code.split('\n');
    for (let k = 0; k < 72; ++k) {
      const n = k % 24 + 1;
      const input = Array.from({length:n}, (_, i) => k===23 ? n-i : k===47 ? 0 : rand(31)-15);
      if (group === '查找') input.sort((x,y)=>x-y);
      const a = input.slice(), target = rand(41)-20, l = rand(n), r = l+rand(n-l);
      let first, last;
      run(a, {target,l,r}, frame => {
        first ??= frame.action;
        last = frame;
        assert.ok(lines[frame.line-1]?.trim() && frame.text, id);
        if (frame.ids) assert.ok(frame.ids.every((v,i)=>input[v]===a[i]),id);
      });
      assert.equal(first, 'start');
      assert.equal(last.action, 'end');
      if (group === '排序') assert.deepEqual(a,input.sort((x,y)=>x-y),id);
      if (id === 'binary-search') assert.equal(last.result,input.filter(v=>v<target).length);
      if (id === 'prefix-sum') assert.equal(last.result,input.slice(l,r+1).reduce((x,y)=>x+y));
      if (id === 'monotone-stack') assert.deepEqual([...last.result],input.map((v,i)=>input.findIndex((w,j)=>j>i && w>v)));
      if (id === 'two-pointers') {
        const [i,j] = last.result;
        if (i===undefined) assert.ok(!input.some((v,i)=>input.slice(i+1).includes(target-v)));
        else assert.ok(i<j && input[i]+input[j]===target);
      }
    }
  }
}
function checkGraphs() {
  const window={};
  for(const name of ['graph-traversal','graph-weighted']) runInNewContext(read(`assets/${name}.js`),{window});
  const run=(id,edges,n=4,directed=true)=>{
    const {code,run}=window.labAlgorithms[id];
    const lines=code.split('\n');
    let last;
    run({n,edges,directed,s:1,t:n,root:1},{},f=>{
      assert.ok(lines[f.line-1]?.trim() && f.text,id);
      if(f.edge!=null) assert.ok(edges[f.edge],id);
      if(!last)assert.equal(f.action,'start');
      last=f;
    });
    assert.equal(last.action,'end');
    return structuredClone(last.result);
  };
  const edges=[[1,2,4],[1,3,1],[3,2,1],[2,4,2]];
  assert.deepEqual(run('bfs',edges),[0,1,1,2]);
  assert.deepEqual(run('dfs',edges),[1,2,4,3]);
  assert.deepEqual(run('topological-sort',edges),[1,3,2,4]);
  const cycle=[...edges,[4,1,-9]];
  assert.deepEqual(run('topological-sort',cycle),[]);
  assert.equal(new Set(run('scc',cycle)).size,1);
  assert.equal(run('lca',edges.slice(1),4,false),1);
  assert.deepEqual(run('dijkstra',edges),[0,2,1,4]);
  assert.deepEqual(run('bellman-ford',edges),run('floyd',edges)[0]);
  for(const id of ['floyd','bellman-ford'])assert.equal(run(id,cycle),null);
  for(const id of ['prim','kruskal']){
    assert.equal(run(id,edges,4,false),4);
    assert.equal(run(id,edges,5,false),null);
  }
}
function checkStructures() {
  const window={};
  for(const file of ['structure-basic','structure-advanced'])runInNewContext(read(`assets/${file}.js`),{window});
  const rand=sequence(29293);
  for(let trial=0;trial<80;trial++){
    const n=1+rand(20),values=Array.from({length:n},()=>rand(9)-4);
    const l=1+rand(n),r=l+rand(n-l+1),k=1+rand(r-l+1);
    let answer;
    window.structures['persistent-segment'].run(values.join(' '),[`kth ${l} ${r} ${k}`],f=>{
      if(f.pst.mode==='query')assert.equal(f.pst.rank,k);
      if(f.result!=null)answer=Number(f.result);
    });
    assert.equal(answer,values.slice(l-1,r).sort((a,b)=>a-b)[k-1]);
  }
  const expected={dsu:'8',heap:'7',fenwick:'36','segment-tree':'26','lazy-tree':'42',trie:'2',bst:'否',treap:'5',splay:'40','persistent-segment':'2',hld:'5','virtual-tree':'6'};
  for(const {id} of labs.filter(x=>x.structure)) {
    const def=window.structures[id],lines=def.code.split('\n'),answers=[];
    const ops=def.sample.split('\n');
    def.run(def.initial,ops,f=>{
      assert.ok(f.text && lines[f.line-1]?.trim(),id);
      for(const scene of [f,f.second].filter(Boolean)) {
        const ids=new Set(scene.nodes.map(n=>n.id));
        assert.equal(ids.size,scene.nodes.length,id);
        for(const [a,b] of scene.edges)assert.ok(ids.has(a)&&ids.has(b),id);
      }
      if(f.result!=null)answers.push(f.result);
    });
    assert.equal(answers.length,ops.length,id);
    assert.equal(answers.at(-1),expected[id],id);
    assert.throws(()=>def.run(def.initial,['invalid'],()=>{}));
  }
}
// 直接执行播放器实际使用的脚本；小规模输入枚举可行解，不依赖动画里的转移和回溯表。
function checkDpLabs() {
  const window = {}, rand = sequence(73061);
  for (const file of ['dp-sequence', 'dp-graph', 'dp-table']) {
    runInNewContext(read(`assets/${file}.js`), {window}, {filename: file});
  }
  const defs = window.dpLabs, ids = labs.filter(x => x.dp).map(x => x.id);
  assert.equal(ids.length, 14);
  assert.deepEqual(Object.keys(defs).sort(), ids.sort());
  let runs = 0, frames = 0;
  function run(id, input, mode = 'normal') {
    const def = defs[id], code = def.code.split('\n'), label = `${id}/${mode}: ${input}`;
    let last, errors = 0;
    def.run(input, mode, frame => {
      ++frames;
      if (!last) assert.equal(frame.action, 'start', label);
      assert.ok(Number.isInteger(frame.line) && code[frame.line - 1]?.trim() && frame.text, label);
      assert.equal(frame.grid.length, frame.rows.length, label);
      assert.ok(frame.grid.every(row => row.length === frame.cols.length), label);
      const valid = ([i, j]) => Number.isInteger(i) && Number.isInteger(j) && i >= 0 && j >= 0 && i < frame.rows.length && j < frame.cols.length;
      if (frame.cell) assert.ok(valid(frame.cell), label);
      for (const from of frame.from || []) assert.ok(valid(from.at) && from.label, label);
      for (const pos of frame.path || []) assert.ok(valid(pos), label);
      if (frame.error) ++errors;
      last = frame;
    });
    ++runs;
    assert.equal(last?.action, 'end', label);
    assert.ok(last.result !== undefined && last.solution, label);
    if (mode !== 'wrong') assert.equal(errors, 0, label);
    else if (input === def.counter) assert.equal(errors, 1, label);
    return structuredClone(last);
  }
  for (const id of ids) {
    const def = defs[id];
    run(id, def.sample);
    assert.throws(() => def.run('', 'normal', () => {}), id);
    if (def.modes?.wrong) {
      const good = run(id, def.counter), bad = run(id, def.counter, 'wrong');
      assert.notEqual(good.result, bad.result, id);
      if (bad.correct != null) assert.equal(bad.correct, good.result, id);
    }
  }
  assert.throws(() => defs['dag-dp'].run('2 2\n1 2 1\n2 1 1', 'normal', () => {}));
  assert.throws(() => defs['tree-dp'].run('4 3\n1 2 3 4\n1 2\n2 3\n3 1', 'normal', () => {}));
  assert.equal(run('bitmask-dp', '3 1\n1 2 5').result, null);
  assert.equal(run('digit-dp', '999999').result, 9+81+729+6561+59049+531441);
  assert.equal(run('grid-dp', '.#\n#.').result, 0);
  assert.equal(run('knapsack-multi', '20\n1 9 0', 'binary').result, 0);
  const arr = (n, fn) => Array.from({length:n}, (_,i) => fn(i));
  const rows = data => data.map(row => row.join(' ')).join('\n');
  const val = () => rand(15)-7;
  const sum = a => a.reduce((s,v) => s+v, 0);
  const subset = (a, mask) => a.filter((_,i) => mask & (1<<i));
  const sub = (a,b) => { let i=0; for (const x of b) if (x===a[i]) ++i; return i===a.length; };
  for (let trial=0; trial<28; ++trial) {
    const n = trial===0 ? 1 : rand(6)+1, a = arr(n,val);
    const W = trial===0 ? 0 : rand(10), items = arr(1+rand(4), () => [1+rand(6),val(),rand(6)]);
    for (const id of ['knapsack-01','knapsack-full','knapsack-multi']) {
      const limit = (i,cap) => Math.min(Math.floor(cap/items[i][0]), id==='knapsack-01'?1:id==='knapsack-full'?cap:items[i][2]);
      function pack(i,cap) {
        if (i===items.length) return 0;
        const [w,v] = items[i];
        return Math.max(...arr(limit(i,cap)+1,t=>t*v+pack(i+1,cap-t*w)));
      }
      const input = W+'\n'+rows(items.map(x=>x.slice(0,id==='knapsack-multi'?3:2))), best=pack(0,W);
      for (const mode of ['normal',id==='knapsack-multi'?'binary':'rolling']) {
        const f=run(id,input,mode);
        assert.equal(f.result,best,id);
        const counts=items.map(()=>0);
        for (const [,i,t] of f.solution.matchAll(/物品 (\d+) × (\d+)/g)) counts[i-1]+=+t;
        assert.ok(counts.every((t,i)=>t<=limit(i,W)) && sum(counts.map((t,i)=>t*items[i][0]))<=W,id);
        assert.equal(sum(counts.map((t,i)=>t*items[i][1])),best,id);
      }
    }
    const b=arr(n,()=>String.fromCharCode(65+rand(3))), c=arr(1+rand(7),()=>String.fromCharCode(65+rand(3)));
    let lis=0,lcs=0;
    for (let mask=0; mask<1<<n; ++mask) {
      const t=subset(a,mask), u=subset(b,mask);
      if (t.every((x,i)=>!i||t[i-1]<x)) lis=Math.max(lis,t.length);
      if (sub(u,c)) lcs=Math.max(lcs,u.length);
    }
    const asc=run('lis',a.join(' ')), common=run('lcs',b.join('')+'\n'+c.join(''));
    assert.equal(asc.result,lis);
    const chain=asc.active.map(i=>a[i]);
    assert.ok(chain.length===lis && chain.every((x,i)=>!i||(asc.active[i-1]<asc.active[i] && chain[i-1]<x)));
    assert.equal(common.result,lcs);
    const seq=common.active.map(i=>b[i]);
    assert.equal(seq.length,lcs);
    assert.deepEqual(seq,common.extraActive.map(i=>c[i]));
    assert.ok(sub(seq,b)&&sub(seq,c));

    const tri=arr(n,i=>arr(i+1,val));
    const descend=(i,j)=>tri[i][j]+(i+1===n?0:Math.max(descend(i+1,j),descend(i+1,j+1)));
    const triangle=run('triangle-dp',rows(tri));
    assert.equal(triangle.result,descend(0,0));
    assert.equal(sum(triangle.path.map(([i,j])=>tri[i][j])),triangle.result);
    const m=1+rand(6), board=arr(n,()=>arr(m,()=>rand(4)?'.':'#').join(''));
    const paths=(i,j)=>board[i]?.[j]!=='.'?0:(i===n-1&&j===m-1?1:paths(i+1,j)+paths(i,j+1));
    assert.equal(run('grid-dp',board.join('\n')).result,paths(0,0));
    const stones=arr(n,()=>rand(10)+1);
    function merge(v) {
      if (v.length===1) return 0;
      return Math.min(...arr(v.length-1,i=>{
        const w=v[i]+v[i+1];
        return w+merge([...v.slice(0,i),w,...v.slice(i+2)]);
      }));
    }
    const interval=run('interval-dp',stones.join(' '));
    assert.equal(interval.result,merge(stones));
    assert.equal(interval.merges.length,n-1);
    assert.equal(sum(interval.merges.map(([l,,r])=>sum(stones.slice(l,r+1)))),interval.result);
    const bound=trial===0?0:rand(10000);
    let digits=0;
    for (let x=1;x<=bound;++x) if (!/(\d)\1/.test(String(x))) ++digits;
    assert.equal(run('digit-dp',String(bound)).result,digits);
    const k=1+rand(n);
    const jump=i=>i===n?0:Math.max(...arr(Math.min(k,n-i),d=>a[i+d]+jump(i+d+1)));
    const queue=run('queue-dp',`${k}\n${a.join(' ')}`);
    assert.equal(queue.result,jump(0));
    assert.equal(sum(queue.path.slice(1).map(([,i])=>a[i-1])),queue.result);

    const tree=arr(n-1,i=>[i+2,rand(i+1)+1]);
    const party=run('tree-dp',rows([[n,n-1],a,...tree]));
    let best=0;
    for (let mask=0;mask<1<<n;++mask) {
      const selected=i=>mask&(1<<(i-1));
      if (!tree.some(([u,v])=>selected(u)&&selected(v))) best=Math.max(best,sum(subset(a,mask)));
    }
    assert.equal(party.result,best);
    assert.equal(sum(party.chosen.map(i=>a[i-1])),best);
    assert.ok(!tree.some(([u,v])=>party.chosen.includes(u)&&party.chosen.includes(v)));
    const distances=arr(n,i=>{
      const dis=new Map([[i+1,0]]);
      for (const [u,d] of dis) for (const edge of tree) if (edge.includes(u)) {
        const v=edge[0]+edge[1]-u;
        if (!dis.has(v)) dis.set(v,d+1);
      }
      return sum([...dis.values()]);
    });
    assert.deepEqual(run('rerooting',rows([[n,n-1],...tree])).result,distances);
    const edges=[];
    for (let i=1;i<n;i++) for (let j=i+1;j<=n;j++) if (rand(3)) edges.push([i,j,val()]);
    const weighted=rows([[n,edges.length],...edges]);
    const longest=u=>Math.max(0,...edges.filter(([x])=>x===u).map(([,v,w])=>w+longest(v)));
    const dag=run('dag-dp',weighted);
    assert.equal(dag.result,Math.max(...arr(n,i=>longest(i+1))));
    const cost=(u,v)=>edges.find(([x,y])=>x===u&&y===v)?.[2]??Infinity;
    assert.equal(sum(dag.route.slice(1).map((v,i)=>cost(dag.route[i],v))),dag.result);
    const dist=(u,v)=>cost(Math.min(u,v),Math.max(u,v));
    const travel=(u,left)=>left.length?Math.min(...left.map(v=>dist(u,v)+travel(v,left.filter(w=>v!==w)))):dist(u,1);
    const opt=n===1?0:travel(1,arr(n-1,i=>i+2)),tour=run('bitmask-dp',weighted);
    assert.equal(tour.result,Number.isFinite(opt)?opt:null);
    if (tour.result!=null) {
      assert.equal(tour.route[0],1);
      assert.equal(tour.route.at(-1),1);
      assert.equal(new Set(tour.route).size,n);
      assert.equal(sum(tour.route.slice(1).map((v,i)=>dist(tour.route[i],v))),opt);
    }
  }
  console.log(`动态规划动画：${ids.length} 项，${runs} 组，${frames} 帧验证通过`);
}
checkDpLabs();
checkStructures();
checkGraphs();
checkAnimations();

const built = new Map(pages.map(p => [p.file, read(`dist/${p.file}`)]));
function checkRevisedLessons(file, run) {
  const verify = (header, ops, answers) => {
    assert.equal(run([...header, ...ops, ''].join('\n')), [...answers, ''].join('\n'), file);
  };
  if (file === 'functional-graph_1.cpp') {
    const to = [0, 2, 3, 1, 3, 4, 2, 7, 7], ops = [], answers = [];
    for (let x = 1; x <= 8; ++x) {
      const first = new Map();
      for (let u = x; !first.has(u); u = to[u]) first.set(u, first.size);
      for (let y = 1; y <= 8; ++y) {
        ops.push(`D ${x} ${y}`);
        answers.push(first.get(y) ?? -1);
      }
    }
    verify([8, to.slice(1).join(' '), ops.length], ops, answers);
  }
  if (file === 'virtual-tree_1.cpp') {
    // An edge is necessary exactly when deleting it separates two selected vertices.
    const parent = [0, 0, 1, 1, 2, 2, 4, 3, 3], edges = [], sides = [];
    for (let u = 2; u <= 8; ++u) {
      edges.push(`${parent[u]} ${u}`);
      let side = 0;
      for (let v = 1; v <= 8; ++v) {
        let w = v;
        while (w && w !== u) w = parent[w];
        if (w) side |= 1 << (v - 1);
      }
      sides.push(side);
    }
    const ops = [], answers = [];
    for (let mask = 1; mask < 256; ++mask) {
      const keys = [1,2,3,4,5,6,7,8].filter(u => mask & (1 << (u - 1)));
      ops.push([keys.length, ...keys].join(' '));
      answers.push(sides.filter(side => (mask & side) && (mask & ~side)).length);
    }
    verify([`8 ${ops.length}`, ...edges], ops, answers);
  }
  if (file === 'dsu-on-tree_1.cpp') {
    verify([7, '3 1 2 1 2 3 2'], ['1 2', '1 3', '2 4', '2 5', '3 6', '3 7'], ['2 1 2 1 2 3 2']);
    verify([3, '3 2 1'], ['1 2', '1 3'], ['1 2 1']);
  }
  if (file === 'hld-advanced_1.cpp') {
    verify(['5 5', '1 -2 3 4 -1', '1 2', '1 3', '2 4', '2 5'],
      ['Q 4 3', 'Q 3 4', 'C 2 -5', 'Q 2 5', 'Q 2 2'], [6, 6, -1, -5]);
  }
  if (file === 'tree-difference-advanced_1.cpp') {
    verify(['3 2', '2 3', '2 1'], ['2 2 7', '1 3 -2'], ['-2 5 -2', '-2 -2']);
  }
  if (file === 'crt_1.cpp') {
    verify([2], ['-1 6', '2 9'], ['11 18']);
    verify([2], ['0 6', '1 9'], ['NO']);
  }
  if (file === 'segment-tree-beats_1.cpp') {
    verify(['5 7', '7 2 9 4 9'], ['1 1 5 8', '1 1 3 6', '2 1 5', '2 1 1', '1 1 5 6', '1 1 5 -2', '2 1 5'], [26, 6, -10]);
  }
  if (file === 'li-chao_1.cpp') {
    verify([9], ['2 1', '1 2 2 0 -3', '2 2', '1 1 1000000 1 0', '1 1 1000000 2 -500000', '2 499999', '2 500000', '2 500001', '2 1000000'], ['EMPTY', -3, 499999, 500000, 500002, 1500000]);
  }
}

const ranks = pages.filter(p => p.level).map(p => difficulty(p.level).rank);
assert.deepEqual([...new Set(ranks)], [1, 2, 3, 4, 5, 6, 7, 8], '难度档位或排序不一致');
assert.ok(ranks.every((rank, i) => i === 0 || ranks[i - 1] <= rank), '文章难度未按升序排列');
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
  if (['home', 'roadmap', 'animations'].includes(id)) continue;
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
  'dfs.html': ['递归返回后', '连通分量'],
  'topological-sort.html': ['入度', '判环', '唯一性'],
  'dijkstra.html': ['松弛', '小根堆'],
  'treap.html': ['旋转 Treap', '无旋 Treap', '按位置翻转'],
  'splay.html': ['单旋与双旋', '均摊复杂度', '按位置翻转']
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
// 同一标准下复用万能头的解析结果，每份程序仍独立编译和运行。
const cxx = process.env.CXX || 'g++';
const flags = ['-O2', '-Wall', '-Wextra', '-pedantic-errors', '-Werror'];
const standards = ['c++14', 'c++17', 'c++20'];
const usePch = /(?:^|[/\\])g\+\+(?:-\d+)?(?:\.exe)?$/.test(cxx);
if (usePch) {
  const header = join('.test', 'precompile.hpp');
  writeFileSync(header, '#include<bits/stdc++.h>\n');
  for (const std of standards) {
    const dir = join('.test', std, 'bits');
    mkdirSync(dir, { recursive: true });
    execFileSync(cxx, [`-std=${std}`, ...flags, '-x', 'c++-header', header, '-o', join(dir, 'stdc++.h.gch')],
      { stdio: 'inherit' });
  }
}
for (const name of sources) {
  const src = join('docs/code', name);
  const sample = join('docs/examples', name.slice(0, -4));
  const cpp = read(src);
  assert.doesNotMatch(cpp, /\t|\n\n\n|[ \t]+$/m, '请检查缩进、空行和行尾空格');
  assert.match(cpp, /^#include<bits\/stdc\+\+\.h>\nusing namespace std;\n/, name);
  assert.equal(cpp.match(/^#include/gm)?.length, 1, name);
  const body = cpp.replace(/^using (?:ll = long long|ull = unsigned long long);$/gm, '');
  assert.doesNotMatch(body, /#define\s+int\b|std::|\blong long\b|if\s*\(\s*!\s*\(?\s*(?:cin\s*>>|getline\(cin,)|\bdistance\b/, name);
  const binary = resolve('.test', 'example' + (process.platform === 'win32' ? '.exe' : ''));
  // 仅为 Linux 下深递归示例调整子进程软栈限制，保留原规模长链测试。
  const deep = /^(dfs|dfs-order|tree-dp|tree-diameter|tree-difference(?:-advanced)?|centroid-node|point-tree|dsu-on-tree|virtual-tree|hld(?:-advanced)?|bridge|scc|two-sat|splay|treap)_/.test(basename(name));
  const [cmd, ...args] = deep && process.platform === 'linux'
    ? ['bash', '-c', 'ulimit -S -s 262144 || exit 1; exec "$1"', 'example', binary] : [binary];
  const run = input => execFileSync(cmd, args, { input, encoding: 'utf8', timeout: 5000, maxBuffer: 8 * 1024 * 1024 }).replaceAll('\r\n', '\n');
  for (const std of standards) {
    const includes = usePch ? ['-I', join('.test', std)] : [];
    execFileSync(cxx, [`-std=${std}`, ...flags, ...includes, src, '-o', binary], { stdio: 'inherit' });
    assert.equal(run(read(`${sample}.in`)), read(`${sample}.ans`));
    console.log(`${name} ${std} 编译与样例通过`);
  }
  checkRevisedLessons(basename(name), run);
  checkGraphLessons(name, run);
  checkBatchLessons(name, run);
  checkTreeLessons(name, run);
  checkNewTreeLessons(name, run);
  checkNewGraphLessons(name, run);
  checkVersionAndConstraintLessons(name, run);
  checkBlockAndDpLessons(name, run);
  checkGeometryAndQueueLessons(name, run);
  checkStarterLessons(name, run);
  if (basename(name) === 'rollback-dsu_1.cpp') checkRollbackDsu(run);
  if (basename(name) === 'segment-tree-divide_1.cpp') checkTimeSegments(run);
  if (basename(name) === 'min-cost-flow_1.cpp') checkMinCostFlow(run);
  if (basename(name) === 'closest-pair_1.cpp') checkPointPairs(run, false);
  if (basename(name) === 'centroid-node_1.cpp') checkCentroidNode(run);
  if (basename(name) === 'centroid_1.cpp') checkCentroidPairs(run);
  if (basename(name) === 'rotating-calipers_1.cpp') checkDiameter(run);
  if (basename(name) === 'suffix-array_1.cpp') checkSuffixArray(run);
  if (basename(name) === 'manacher_1.cpp') checkManacher(run);
  if (basename(name) === 'parallel-binary-search_1.cpp') checkOverallBinarySearch(run);
  if (basename(name) === 'binary-search_1.cpp') {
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
