#include <iostream>

constexpr int N = 100005;
int root, tot, ch[N][2], fa[N], val[N], cnt[N], sz[N];

void pull(int x) {
  sz[x] = sz[ch[x][0]] + cnt[x] + sz[ch[x][1]];
}

void rotate(int x) {
  int y = fa[x], z = fa[y];
  int d = (ch[y][1] == x), b = ch[x][d ^ 1];
  if (z) ch[z][ch[z][1] == y] = x;
  else root = x;
  fa[x] = z;
  ch[y][d] = b;
  if (b) fa[b] = y;
  ch[x][d ^ 1] = y;
  fa[y] = x;
  pull(y);
  pull(x);
}

void splay(int x) {
  while (fa[x]) {
    int y = fa[x], z = fa[y];
    if (z) {
      bool same = (ch[y][1] == x) == (ch[z][1] == y);
      rotate(same ? y : x);
    }
    rotate(x);
  }
}

// 返回严格小于 v 的元素数，并伸展命中点或最后访问点。
int countLess(int v) {
  int x = root, last = 0, ans = 0;
  while (x) {
    last = x;
    if (v == val[x]) {
      ans += sz[ch[x][0]];
      break;
    }
    if (v > val[x]) ans += sz[ch[x][0]] + cnt[x];
    x = ch[x][v > val[x]];
  }
  if (last) splay(last);
  return ans;
}

int kth(int k) {
  int x = root;
  while (x) {
    int s = sz[ch[x][0]];
    if (k <= s) {
      x = ch[x][0];
    } else if (k <= s + cnt[x]) {
      splay(x);
      return val[x];
    } else {
      k -= s + cnt[x];
      x = ch[x][1];
    }
  }
  return 0;  // 题目保证 k 合法，不会到达这里。
}

void insert(int v) {
  countLess(v);
  int y = root;
  if (y && val[y] == v) {
    ++cnt[y];
    pull(y);
    return;
  }
  int x = ++tot;
  val[x] = v;
  cnt[x] = 1;
  if (y) {
    int d = (v > val[y]), b = ch[y][d];
    ch[y][d] = 0;
    ch[x][d] = b;
    if (b) fa[b] = x;
    ch[x][d ^ 1] = y;
    fa[y] = x;
    pull(y);
  }
  root = x;
  pull(x);
}

void erase(int v) {
  countLess(v);
  if (!root || val[root] != v) return;
  if (cnt[root] > 1) {
    --cnt[root];
    pull(root);
    return;
  }
  int l = ch[root][0], r = ch[root][1];
  if (l) fa[l] = 0;
  if (r) fa[r] = 0;
  if (!l) {
    root = r;
    return;
  }
  root = l;
  int x = l;
  while (ch[x][1]) x = ch[x][1];
  splay(x);
  ch[x][1] = r;
  if (r) fa[r] = x;
  pull(x);
}

int main() {
  std::ios::sync_with_stdio(false);
  std::cin.tie(nullptr);
  int n;
  std::cin >> n;
  while (n--) {
    int op, v;
    std::cin >> op >> v;
    if (op == 1) {
      insert(v);
    } else if (op == 2) {
      erase(v);
    } else if (op == 3) {
      std::cout << countLess(v) + 1 << '\n';
    } else if (op == 4) {
      std::cout << kth(v) << '\n';
    } else if (op == 5) {
      std::cout << kth(countLess(v)) << '\n';
    } else {
      int k = countLess(v);
      if (val[root] == v) k += cnt[root];
      std::cout << kth(k + 1) << '\n';
    }
  }
}
