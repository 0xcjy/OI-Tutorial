#include <iostream>
#include <random>

constexpr int N = 100005;
int root, tot, ch[N][2], val[N], cnt[N], sz[N];
unsigned long long pri[N];
std::mt19937_64 rng(std::random_device{}());

bool before(int u, int v) {
  return pri[u] < pri[v] || (pri[u] == pri[v] && u < v);
}

int make(int x) {
  int u = ++tot;
  val[u] = x;
  cnt[u] = sz[u] = 1;
  pri[u] = rng();
  return u;
}

void pull(int u) {
  sz[u] = sz[ch[u][0]] + cnt[u] + sz[ch[u][1]];
}

void split(int u, int x, bool eq, int &a, int &b) {
  if (!u) {
    a = b = 0;
    return;
  }
  if (val[u] < x || (eq && val[u] == x)) {
    a = u;
    split(ch[u][1], x, eq, ch[u][1], b);
  } else {
    b = u;
    split(ch[u][0], x, eq, a, ch[u][0]);
  }
  pull(u);
}

int merge(int a, int b) {
  if (!a || !b) return a ? a : b;
  if (before(a, b)) {
    ch[a][1] = merge(ch[a][1], b);
    pull(a);
    return a;
  }
  ch[b][0] = merge(a, ch[b][0]);
  pull(b);
  return b;
}

void change(int x, int delta) {
  int a, b, c, t;
  split(root, x, false, a, t);
  split(t, x, true, b, c);  // b 为空或只含键 x。
  if (b) {
    cnt[b] += delta;
    if (cnt[b] == 0) b = 0;
    else pull(b);
  } else if (delta == 1) {
    b = make(x);
  }
  root = merge(merge(a, b), c);
}

int count(int x, bool eq) {
  int u = root, ans = 0;
  while (u) {
    if (val[u] < x || (eq && val[u] == x)) {
      ans += sz[ch[u][0]] + cnt[u];
      u = ch[u][1];
    } else {
      u = ch[u][0];
    }
  }
  return ans;
}

int kth(int k) {
  int u = root;
  while (u) {
    int s = sz[ch[u][0]];
    if (k <= s) {
      u = ch[u][0];
    } else if (k <= s + cnt[u]) {
      return val[u];
    } else {
      k -= s + cnt[u];
      u = ch[u][1];
    }
  }
  return 0;  // 合法名次不会走到这里。
}

int main() {
  std::ios::sync_with_stdio(false);
  std::cin.tie(nullptr);
  int n;
  std::cin >> n;
  while (n--) {
    int op, x;
    std::cin >> op >> x;
    if (op == 1) change(x, 1);
    if (op == 2) change(x, -1);
    if (op == 3) std::cout << count(x, false) + 1 << '\n';
    if (op == 4) std::cout << kth(x) << '\n';
    if (op == 5) std::cout << kth(count(x, false)) << '\n';
    if (op == 6) std::cout << kth(count(x, true) + 1) << '\n';
  }
  return 0;
}
