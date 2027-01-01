(() => {
  'use strict';

  // 每个实例独立保存元素身份。播放器在 emit 时复制数组与帧数据。
  function trace(a, emit, last, recursive = false) {
    const n = a.length;
    const ids = Array.from(a.keys());
    const done = [];
    const all = [0, n - 1];
    function mark(l, r = l) {
      for (let i = l; i <= r; ++i) if (!done.includes(i)) done.push(i);
    }
    function swap(i, j) {
      [a[i], a[j]] = [a[j], a[i]];
      [ids[i], ids[j]] = [ids[j], ids[i]];
    }
    function frame(line, text, vars, active = [], action = 'step', key = false, range = all, depth = 1, aux) {
      emit({ line, text, vars, active, action, key, range, ids, done,
        ...(recursive && { depth }), ...(aux && { aux }) });
    }
    frame(1, `共 ${n} 个元素，下标从 0 开始，目标是按非降序排列。`, recursive ? { l: 0, r: n - 1 } : { n }, [], 'start', true);
    function end() {
      mark(0, n - 1);
      done.sort((x, y) => x - y);
      frame(last, n === 1 ? '只有一个元素，无需移动。' : '所有元素的位置已经确定，排序完成。', { n }, [], 'end', true);
    }
    return { n, ids, mark, swap, frame, end };
  }

  const bubble = {
    code: `void bubble(int a[], int n) {
  for (int r = n - 1; r > 0; --r) {
    bool ok = true;
    for (int i = 0; i < r; ++i) {
      if (a[i] > a[i + 1]) {
        swap(a[i], a[i + 1]);
        ok = false;
      }
    }
    if (ok) break;
  }
}`,
    run(a, params, emit) {
      const { n, frame, mark, swap, end } = trace(a, emit, 12);
      for (let r = n - 1; r > 0; --r) {
        let ok = true;
        const range = [0, r];
        frame(3, `从左向右扫描 [0, ${r}]，先假设这一轮无需交换。`, { r, ok }, [], 'step', true, range);
        for (let i = 0; i < r; ++i) {
          const active = [i, i + 1];
          const gt = a[i] > a[i + 1];
          frame(5, `${a[i]} ${gt ? '>' : '≤'} ${a[i + 1]}，${gt ? '左边较大，需要交换' : '保持原顺序'}。`, { r, i, ok }, active, 'compare', false, range);
          if (gt) {
            swap(i, i + 1);
            frame(6, `交换相邻元素，较大的 ${a[i + 1]} 移到下标 ${i + 1}。`, { r, i, ok }, active, 'swap', false, range);
            ok = false;
            frame(7, '本轮发生过交换，不能据此提前结束。', { r, i, ok }, active, 'step', false, range);
          }
        }
        mark(ok ? 0 : r, r);
        frame(10, ok ? '整轮没有逆序的相邻元素，剩余区间已有序。' : `本轮最大值 ${a[r]} 已到达下标 ${r}。`, { r, ok }, [r], 'step', false, range);
        if (ok) break;
      }
      end();
    }
  };

  const selection = {
    code: `void selection(int a[], int n) {
  for (int i = 0; i + 1 < n; ++i) {
    int p = i;
    for (int j = i + 1; j < n; ++j) {
      if (a[j] < a[p]) p = j;
    }
    if (p != i) swap(a[i], a[p]);
  }
}`,
    run(a, params, emit) {
      const { n, frame, swap, mark, end } = trace(a, emit, 9);
      for (let i = 0; i + 1 < n; ++i) {
        let p = i;
        const range = [i, n - 1];
        frame(3, `从下标 ${i} 开始找最小值，暂选 ${a[p]}。`, { i, p }, [p], 'step', true, range);
        for (let j = i + 1; j < n; ++j) {
          const lt = a[j] < a[p];
          frame(5, `${a[j]} ${lt ? '<' : '≥'} ${a[p]}，${lt ? '找到更小的值' : '保留当前最小值'}。`, { i, j, p }, [j, p], 'compare', false, range);
          if (lt) {
            p = j;
            frame(5, `把最小值的位置更新为 ${p}。`, { i, j, p }, [p], 'step', false, range);
          }
        }
        if (p !== i) swap(i, p);
        mark(i);
        frame(7, p === i ? `${a[i]} 已在正确位置，无需交换。` : `交换下标 ${i} 和 ${p}，将最小值 ${a[i]} 放到区间开头。`, { i, p }, p === i ? [i] : [i, p], p === i ? 'step' : 'swap', false, range);
      }
      end();
    }
  };

  // 以相邻交换实现稳定插入，避免临时复制导致两个位置共享同一身份。
  const insertion = {
    code: `void insertion(int a[], int n) {
  for (int i = 1; i < n; ++i) {
    int j = i;
    while (j > 0 && a[j - 1] > a[j]) {
      swap(a[j - 1], a[j]);
      --j;
    }
  }
}`,
    run(a, params, emit) {
      const { n, frame, swap, end } = trace(a, emit, 9);
      for (let i = 1; i < n; ++i) {
        let j = i;
        const range = [0, i];
        frame(3, `前 ${i} 个元素已有序，把 ${a[i]} 插入这段前缀。`, { i, j }, [i], 'step', true, range);
        while (j > 0) {
          const gt = a[j - 1] > a[j];
          frame(4, `${a[j - 1]} ${gt ? '>' : '≤'} ${a[j]}，${gt ? '待插入元素应继续左移' : '停在当前元素之后，保持相等元素的顺序'}。`, { i, j }, [j - 1, j], 'compare', false, range);
          if (!gt) break;
          swap(j - 1, j);
          frame(5, `交换相邻元素，${a[j - 1]} 左移一格。`, { i, j }, [j - 1, j], 'swap', false, range);
          --j;
          frame(6, `待插入元素现在位于下标 ${j}。`, { i, j }, [j], 'step', false, range);
        }
        frame(4, `${j === 0 ? '已到达数组开头。' : ''}区间 [0, ${i}] 已有序，后续插入仍可能改变这些位置。`, { i, j }, [j], 'step', false, range);
      }
      end();
    }
  };

  const quick = {
    code: `void quick(int a[], int l, int r) {
  if (l >= r) return;
  int x = a[r], p = l;
  for (int j = l; j < r; ++j) {
    if (a[j] < x) {
      if (p != j) swap(a[p], a[j]);
      ++p;
    }
  }
  if (p != r) swap(a[p], a[r]);
  if (l < p) quick(a, l, p - 1);
  if (p < r) quick(a, p + 1, r);
}`,
    run(a, params, emit) {
      const { n, frame, swap, mark, end } = trace(a, emit, 13, true);
      function sort(l, r, depth) {
        const show = (line, text, vars, active, action, key) => frame(line, text, { l, r, ...vars }, active, action, key, [l, r], depth);
        if (l === r) {
          mark(l);
          show(2, `下标 ${l} 单独成段，位置确定，返回上一层。`, {}, [l], 'step', true);
          return;
        }
        const x = a[r];
        let p = l;
        show(3, `取末尾的 ${x} 为基准，p 指向下一个小于基准的元素应放的位置。`, { x, p }, [r], 'step', true);
        for (let j = l; j < r; ++j) {
          const lt = a[j] < x;
          show(5, `${a[j]} ${lt ? '<' : '≥'} ${x}，${lt ? '应放入左段' : '暂留在右侧'}。`, { x, p, j }, [j, r], 'compare');
          if (!lt) continue;
          if (p !== j) {
            swap(p, j);
            show(6, `交换下标 ${p} 和 ${j}，将 ${a[p]} 移到左段末尾。`, { x, p, j }, [p, j], 'swap');
          }
          ++p;
          show(7, `左段增加一个元素，下一空位为 ${p}。`, { x, p, j }, [p - 1]);
        }
        if (p !== r) swap(p, r);
        mark(p);
        show(10, `基准 ${x} 在下标 ${p} 归位，左侧都小于它，右侧都不小于它。`, { x, p }, p === r ? [p] : [p, r], p === r ? 'step' : 'swap');
        if (l < p) {
          show(11, `递归处理左段 [${l}, ${p - 1}]。`, { x, p }, [l]);
          sort(l, p - 1, depth + 1);
        }
        if (p < r) {
          show(12, `递归处理右段 [${p + 1}, ${r}]。`, { x, p }, [r]);
          sort(p + 1, r, depth + 1);
        }
        show(13, `区间 [${l}, ${r}] 的划分和递归处理结束。`, { x, p });
      }
      sort(0, n - 1, 1);
      end();
    }
  };

  const merge = {
    code: `void msort(int a[], int t[], int l, int r) {
  if (l >= r) return;
  int mid = (l + r) / 2;
  msort(a, t, l, mid);
  msort(a, t, mid + 1, r);
  int i = l, j = mid + 1, k = l;
  while (i <= mid && j <= r) {
    if (a[i] <= a[j]) t[k++] = a[i++];
    else t[k++] = a[j++];
  }
  while (i <= mid) t[k++] = a[i++];
  while (j <= r) t[k++] = a[j++];
  copy(t + l, t + r + 1, a + l);
}`,
    run(a, params, emit) {
      const { n, frame, ids, end } = trace(a, emit, 14, true);
      function sort(l, r, depth) {
        const aux = Array(n).fill(null), src = [];
        const show = (line, text, vars, active, action, key) => frame(line, text, { l, r, ...vars }, active, action, key, [l, r], depth, aux);
        if (l === r) {
          show(2, `下标 ${l} 单独成段，自身已有序。`, {}, [l], 'step', true);
          return;
        }
        const mid = Math.floor((l + r) / 2);
        show(3, `在 ${mid} 后拆成两段，分别排序。`, { mid }, [mid], 'step', true);
        show(4, `先递归处理 [${l}, ${mid}]。`, { mid }, [l]);
        sort(l, mid, depth + 1);
        show(5, `左段已有序，再递归处理 [${mid + 1}, ${r}]。`, { mid }, [mid + 1]);
        sort(mid + 1, r, depth + 1);
        let i = l, j = mid + 1, k = l;
        const vars = () => ({ mid, i, j, k });
        show(6, '两段均已有序，i、j 指向两段首项，k 指向辅助数组的写入位置。', vars(), [i, j], 'step', true);
        while (k <= r) {
          const both = i <= mid && j <= r;
          const left = j > r || (i <= mid && a[i] <= a[j]);
          if (both) show(8, `${a[i]} ${left ? '≤' : '>'} ${a[j]}，${a[i] === a[j] ? '相等时优先取左段，保持稳定' : left ? '取左段首项' : '取右段首项'}。`, vars(), [i, j], 'compare');
          const u = left ? i++ : j++;
          aux[k++] = a[u];
          src.push(ids[u]);
          show(both ? (left ? 8 : 9) : (left ? 11 : 12), `${both ? '' : left ? '右段已取完，' : '左段已取完，'}将 a[${u}] 的值 ${a[u]} 写入 t[${k - 1}]。`, vars(), [u], 'write');
        }
        // 对应 C++ 的一次区间 copy，值和身份一起提交，避免中途出现重复身份。
        a.splice(l, src.length, ...aux.slice(l, r + 1));
        ids.splice(l, src.length, ...src);
        show(13, `将辅助数组的 [${l}, ${r}] 整段写回，区间内已有序。`, vars(), src.map((_, x) => l + x), 'write');
      }
      sort(0, n - 1, 1);
      end();
    }
  };

  const heap = {
    code: `void heapSort(int a[], int n) {
  auto down = [&](int u, int m) {
    while (2 * u + 1 < m) {
      int v = 2 * u + 1;
      if (v + 1 < m && a[v] < a[v + 1]) ++v;
      if (a[u] >= a[v]) break;
      swap(a[u], a[v]);
      u = v;
    }
  };
  for (int i = n / 2 - 1; i >= 0; --i) down(i, n);
  for (int r = n - 1; r > 0; --r) {
    swap(a[0], a[r]);
    down(0, r);
  }
}`,
    run(a, params, emit) {
      const { n, frame, mark, swap, end } = trace(a, emit, 16);
      function down(u, m) {
        const range = [0, m - 1];
        while (2 * u + 1 < m) {
          let v = 2 * u + 1;
          frame(4, `下标 ${u} 的左孩子在 ${v}。`, { u, m, v }, [u, v], 'step', false, range);
          if (v + 1 < m) {
            const right = a[v] < a[v + 1];
            frame(5, `比较两个孩子 ${a[v]} 和 ${a[v + 1]}，选${right ? '右' : '左'}孩子。`, { u, m, v }, [v, v + 1], 'compare', false, range);
            if (right) ++v;
          }
          const ok = a[u] >= a[v];
          frame(6, `${a[u]} ${ok ? '≥' : '<'} ${a[v]}，${ok ? '已满足大根堆条件，停止下沉' : '父结点较小，要与孩子交换'}。`, { u, m, v }, [u, v], 'compare', false, range);
          if (ok) return;
          swap(u, v);
          frame(7, `交换父子结点，${a[u]} 上移，${a[v]} 下沉。`, { u, m, v }, [u, v], 'swap', false, range);
          u = v;
          frame(8, `移动到下标 ${u}，继续检查它的孩子。`, { u, m, v }, [u], 'step', false, range);
        }
        frame(3, '已经到达叶子，结束本次下沉。', { u, m }, [u], 'step', false, range);
      }
      for (let i = Math.floor(n / 2) - 1; i >= 0; --i) {
        frame(11, `自底向上建堆，调整以下标 ${i} 为根的子树。`, { n, i }, [i], 'step', true);
        down(i, n);
      }
      for (let r = n - 1; r > 0; --r) {
        frame(12, `堆顶 ${a[0]} 是当前最大值，准备将它移到下标 ${r}。`, { n, r }, [0, r], 'step', true, [0, r]);
        swap(0, r);
        mark(r);
        frame(13, `交换堆顶和堆尾，${a[r]} 归位。`, { n, r }, [0, r], 'swap', false, [0, r]);
        frame(14, `堆中还剩 ${r} 个元素，从根开始恢复大根堆。`, { n, r }, [0], 'step', false, [0, r - 1]);
        down(0, r);
      }
      end();
    }
  };

  Object.assign(window.labAlgorithms ||= {}, {
    'bubble-sort': bubble, 'selection-sort': selection, 'insertion-sort': insertion,
    'quick-sort': quick, 'merge-sort': merge, 'heap-sort': heap
  });
})();
