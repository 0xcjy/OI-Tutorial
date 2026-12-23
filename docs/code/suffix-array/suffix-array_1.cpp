#include <algorithm>
#include <iostream>
#include <string>

constexpr int N = 100005, K = 17;
int n, sa[N], rk[N], tmp[N], id[N], cnt[N], h[N];
int lg[N], st[K][N];
std::string s;

int key(int i, int w) {
  return i + w <= n ? rk[i + w] : 0;
}

void radix(int a[], int b[], int w, int m) {
  std::fill(cnt, cnt + m + 1, 0);
  for (int i = 1; i <= n; ++i) ++cnt[key(a[i], w)];
  for (int v = 1; v <= m; ++v) cnt[v] += cnt[v - 1];
  for (int i = n; i >= 1; --i) {
    int v = key(a[i], w);
    b[cnt[v]--] = a[i];
  }
}

void build() {
  int m = 26;
  for (int i = 1; i <= n; ++i) {
    rk[i] = s[i] - 'a' + 1;
    id[i] = i;
  }
  for (int w = 1; ; w *= 2) {
    radix(id, tmp, w, m);
    radix(tmp, sa, 0, m);
    m = 1;
    tmp[sa[1]] = 1;
    for (int r = 2; r <= n; ++r) {
      int x = sa[r - 1], y = sa[r];
      if (rk[x] != rk[y] || key(x, w) != key(y, w)) ++m;
      tmp[y] = m;
    }
    for (int i = 1; i <= n; ++i) rk[i] = tmp[i];
    if (m == n) break;
  }
}

void kasai() {
  int k = 0;
  for (int i = 1; i <= n; ++i) {
    int r = rk[i];
    if (r == 1) {
      k = 0;
      continue;
    }
    int j = sa[r - 1];
    while (i + k <= n && j + k <= n && s[i + k] == s[j + k]) ++k;
    h[r] = k;
    if (k > 0) --k;
  }
}

void init() {
  for (int i = 2; i <= n; ++i) lg[i] = lg[i / 2] + 1;
  for (int i = 1; i <= n; ++i) st[0][i] = h[i];
  for (int t = 1; (1 << t) <= n; ++t) {
    for (int i = 1; i + (1 << t) - 1 <= n; ++i) {
      st[t][i] = std::min(st[t - 1][i], st[t - 1][i + (1 << (t - 1))]);
    }
  }
}

int lcp(int x, int y) {
  if (x == y) return n - x + 1;
  int l = rk[x], r = rk[y];
  if (l > r) std::swap(l, r);
  ++l;
  int t = lg[r - l + 1];
  return std::min(st[t][l], st[t][r - (1 << t) + 1]);
}

int main() {
  std::ios::sync_with_stdio(false);
  std::cin.tie(nullptr);
  int q;
  std::cin >> s >> q;
  n = static_cast<int>(s.size());
  s = " " + s;
  build();
  kasai();
  init();
  for (int r = 1; r <= n; ++r) std::cout << sa[r] << (r == n ? '\n' : ' ');
  for (int r = 1; r <= n; ++r) std::cout << h[r] << (r == n ? '\n' : ' ');
  while (q--) {
    int x, y;
    std::cin >> x >> y;
    std::cout << lcp(x, y) << '\n';
  }
  return 0;
}
