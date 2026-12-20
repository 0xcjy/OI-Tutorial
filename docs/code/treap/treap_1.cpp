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

void rotate(int &u, int d) {
  int v = ch[u][d];  // 提升第 d 个孩子，0 为左，1 为右。
  ch[u][d] = ch[v][1 - d];
  ch[v][1 - d] = u;
  pull(u);
  pull(v);
  u = v;
}

void add(int &u, int x) {
  if (!u) {
    u = make(x);
    return;
  }
  if (x == val[u]) {
    ++cnt[u];
  } else {
    int d = x > val[u];
    add(ch[u][d], x);
    if (before(ch[u][d], u)) rotate(u, d);
  }
  pull(u);
}

void erase(int &u, int x) {
  if (!u) return;
  if (x != val[u]) {
    erase(ch[u][x > val[u]], x);
  } else if (cnt[u] > 1) {
    --cnt[u];
  } else if (!ch[u][0] || !ch[u][1]) {
    u = ch[u][0] ? ch[u][0] : ch[u][1];
    return;
  } else {
    int d = before(ch[u][1], ch[u][0]);
    rotate(u, d);
    erase(ch[u][1 - d], x);  // 旧根现在是新根的另一侧孩子。
  }
  pull(u);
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
    if (op == 1) add(root, x);
    if (op == 2) erase(root, x);
    if (op == 3) std::cout << count(x, false) + 1 << '\n';
    if (op == 4) std::cout << kth(x) << '\n';
    if (op == 5) std::cout << kth(count(x, false)) << '\n';
    if (op == 6) std::cout << kth(count(x, true) + 1) << '\n';
  }
  return 0;
}
