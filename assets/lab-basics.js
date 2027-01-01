(() => {
  window.labAlgorithms ||= {};
  const header = `#include<bits/stdc++.h>
using namespace std;
using ll = long long;
`;

  Object.assign(window.labAlgorithms, {
    'binary-search': {
      code: header + `int lower(const vector<ll> &a, ll x) {
  int n = a.size();
  int l = 0, r = n - 1, ans = n;
  while (l <= r) {
    int mid = (l + r) / 2;
    if (a[mid] >= x) {
      ans = mid;
      r = mid - 1;
    } else {
      l = mid + 1;
    }
  }
  return ans;
}`,
      run(a, { target: x }, emit) {
        const n = a.length;
        let l = 0, r = n - 1, ans = n;
        function frame(line, text, action, mid, key = false) {
          const vars = { l, r, x, ans };
          if (mid !== undefined) vars.mid = mid;
          emit({ line, text, action, vars, key, active: mid === undefined ? [] : [mid],
            ...(l <= r ? { range: [l, r] } : {}) });
        }
        frame(6, `在升序数组里找第一个大于等于 ${x} 的位置。暂时用数组长度 ${n} 表示还没找到。`, 'start');
        while (l <= r) {
          const mid = Math.floor((l + r) / 2);
          frame(8, `在闭区间 [${l}, ${r}] 中取中点 ${mid}，对应的值为 ${a[mid]}。`, 'step', mid, true);
          if (a[mid] >= x) {
            frame(9, `${a[mid]} ≥ ${x}，中点符合要求，左边还可能有更早的位置。`, 'compare', mid);
            ans = mid;
            frame(10, `把候选答案更新为下标 ${ans}。即使恰好等于目标，也要继续向左找。`, 'write', mid);
            r = mid - 1;
            frame(11, `右端点移到 ${r}，下标 ${mid} 及其右侧都不必再检查。`, 'step');
          } else {
            frame(9, `${a[mid]} < ${x}，从左端点到中点的值都太小。`, 'compare', mid);
            l = mid + 1;
            frame(13, `左端点移到 ${l}，排除中点及其左侧。`, 'step');
          }
        }
        emit({ line: 16, action: 'end', vars: { l, r, x, ans }, result: ans,
          done: ans < n ? [ans] : [], text: ans === n ? `区间已空，没有符合要求的元素，返回数组长度 ${n}。`
            : `区间已空，最早符合要求的是 a[${ans}] = ${a[ans]}，返回下标 ${ans}。` });
      }
    },

    'prefix-sum': {
      code: header + `ll query(const vector<ll> &a, int l, int r) {
  int n = a.size();
  vector<ll> s(n + 1);
  s[0] = 0;
  for (int i = 0; i < n; ++i) {
    s[i + 1] = s[i] + a[i];
  }
  ll ans = s[r + 1] - s[l];
  return ans;
}`,
      run(a, { l, r }, emit) {
        const s = Array(a.length + 1).fill(null), done = [];
        const state = { aux: s, auxLabel: '前缀和 s（前 i 项之和）', done };
        s[0] = 0;
        emit({ ...state, line: 7, action: 'start', vars: { l, r }, text: 's[0] = 0，表示还没有加入任何元素。其余前缀和留空，等待逐项计算。' });
        for (let i = 0; i < a.length; ++i) {
          emit({ ...state, line: 8, action: 'step', key: true, active: [i], range: [0, i],
            vars: { i, 's[i]': s[i], 'a[i]': a[i] }, text: `前 ${i} 项之和是 ${s[i]}，接下来加入下标 ${i} 的元素。` });
          s[i + 1] = s[i] + a[i];
          done.push(i);
          emit({ ...state, line: 9, action: 'write', active: [i], range: [0, i],
            vars: { i, 's[i]': s[i], 'a[i]': a[i], 's[i+1]': s[i + 1] },
            text: `s[${i + 1}] = ${s[i]} + (${a[i]}) = ${s[i + 1]}，包含下标 0 到 ${i}。` });
        }
        const ans = s[r + 1] - s[l];
        const query = { aux: s, auxLabel: state.auxLabel, range: [l, r], vars: { l, r, 's[r+1]': s[r + 1], 's[l]': s[l], ans } };
        emit({ ...query, line: 11, action: 'write', key: true, active: l === r ? [l] : [l, r],
          text: `取前 ${r + 1} 项，减去左端点之前的 ${l} 项。s[${r + 1}] − s[${l}] = ${s[r + 1]} − (${s[l]}) = ${ans}。` });
        emit({ ...query, line: 12, action: 'end', done: done.slice(l, r + 1), result: ans,
          text: `闭区间 [${l}, ${r}] 包含 ${r - l + 1} 个元素，区间和为 ${ans}。` });
      }
    },

    'two-pointers': {
      code: header + `vector<int> twoSum(const vector<ll> &a, ll x) {
  int l = 0, r = (int)a.size() - 1;
  while (l < r) {
    ll sum = a[l] + a[r];
    if (sum == x) return {l, r};
    if (sum < x) {
      ++l;
    } else {
      --r;
    }
  }
  return {};
}`,
      run(a, { target: x }, emit) {
        let l = 0, r = a.length - 1;
        emit({ line: 5, action: 'start', vars: { l, r, x }, range: [l, r], text: `从升序数组两端开始，找两个不同下标，使对应的数相加等于 ${x}。` });
        while (l < r) {
          const sum = a[l] + a[r];
          const state = { vars: { l, r, sum, x }, range: [l, r], active: [l, r] };
          emit({ ...state, line: 7, action: 'step', key: true, text: `计算两端之和，${a[l]} + (${a[r]}) = ${sum}。` });
          emit({ ...state, line: 8, action: 'compare', text: sum === x ? `和恰好为 ${x}，找到一对。` : `${sum} ≠ ${x}，根据大小决定移动哪一端。` });
          if (sum === x) {
            emit({ ...state, line: 8, action: 'end', done: [l, r], result: [l, r], text: `返回下标 [${l}, ${r}]，对应的两个值是 ${a[l]} 和 ${a[r]}。` });
            return;
          }
          const small = sum < x;
          emit({ ...state, line: 9, action: 'compare', text: small
            ? `${sum} < ${x}，即使配上区间最大值，a[${l}] 也凑不够目标。`
            : `${sum} > ${x}，即使配上区间最小值，a[${r}] 也会超过目标。` });
          if (small) ++l;
          else --r;
          emit({ line: small ? 10 : 12, action: 'step', vars: { l, r, x }, range: [l, r], active: [small ? l : r],
            text: small ? `左指针右移到 ${l}。` : `右指针左移到 ${r}。` });
        }
        emit({ line: 15, action: 'end', vars: { l, r, x }, result: [], text: '两个指针重合，不能重复使用同一个位置，没有符合要求的一对。' });
      }
    },

    'monotone-stack': {
      code: header + `vector<int> nextGreater(const vector<ll> &a) {
  int n = a.size();
  vector<int> ans(n, -1), st;
  for (int i = 0; i < n; ++i) {
    while (!st.empty() && a[st.back()] < a[i]) {
      int j = st.back();
      ans[j] = i;
      st.pop_back();
    }
    st.push_back(i);
  }
  return ans;
}`,
      run(a, params, emit) {
        const stack = [], done = [], ans = Array(a.length).fill(-1);
        const state = { stack, done, aux: ans, auxLabel: '右侧首个严格更大的下标 ans' };
        emit({ ...state, line: 6, action: 'start', vars: { n: a.length }, text: '答案先填 −1。栈中存放尚未找到答案的下标，从栈底到栈顶，对应的值不递增。' });
        for (let i = 0; i < a.length; ++i) {
          emit({ ...state, line: 7, action: 'step', key: true, vars: { i, 'a[i]': a[i] }, active: [i], text: `扫描 a[${i}] = ${a[i]}，检查它能否确定栈中元素的答案。` });
          while (stack.length) {
            const j = stack.at(-1);
            const smaller = a[j] < a[i];
            emit({ ...state, line: 8, action: 'compare', vars: { i, top: j, 'a[top]': a[j], 'a[i]': a[i] }, active: [j, i],
              text: smaller ? `${a[j]} < ${a[i]}，下标 ${j} 等到了右侧第一个更大的值。`
                : `${a[j]} ${a[j] === a[i] ? '=' : '>'} ${a[i]}，当前值没有严格超过栈顶。更靠栈底的值也不会更小，停止弹栈。` });
            if (!smaller) break;
            emit({ ...state, line: 9, action: 'step', vars: { i, j }, active: [j, i], text: `取出栈顶下标 j = ${j}，准备填写它的答案。` });
            ans[j] = i;
            done.push(j);
            emit({ ...state, line: 10, action: 'write', vars: { i, j, 'ans[j]': i }, active: [j, i], text: `写入 ans[${j}] = ${i}，记录的是下标，元素值为 ${a[i]}。` });
            stack.pop();
            emit({ ...state, line: 11, action: 'step', vars: { i, j }, active: [i], text: `弹出已确定答案的下标 ${j}，继续检查栈。` });
          }
          if (!stack.length) emit({ ...state, line: 8, action: 'step', vars: { i }, active: [i], text: '栈为空，没有其他下标需要比较。' });
          stack.push(i);
          emit({ ...state, line: 13, action: 'write', vars: { i, top: i }, active: [i], text: `下标 ${i} 入栈，等待右侧严格大于 ${a[i]} 的元素。` });
        }
        emit({ ...state, line: 15, action: 'end', vars: { n: a.length }, done: a.map((_, i) => i), result: ans,
          text: `扫描结束。栈中剩余的 ${stack.length} 个下标右侧都没有更大的值，答案保留 −1。` });
      }
    }
  });
})();
