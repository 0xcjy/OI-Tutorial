#include <algorithm>
#include <cmath>
#include <iostream>

constexpr int N = 200005;
struct Query {
  int l, r, id;
};
Query qu[N];
int a[N], b[N], cnt[N], ans[N], k, B;

bool cmp(const Query &x, const Query &y) {
  int u = (x.l - 1) / B, v = (y.l - 1) / B;
  if (u != v) return u < v;
  return x.r < y.r;
}

void add(int x) {
  if (cnt[x] == 0) ++k;
  ++cnt[x];
}

void remove(int x) {
  if (cnt[x] == 1) --k;
  --cnt[x];
}

int main() {
  std::ios::sync_with_stdio(false);
  std::cin.tie(nullptr);
  int n, q;
  std::cin >> n >> q;
  B = static_cast<int>(std::ceil(std::sqrt(n)));
  for (int i = 1; i <= n; ++i) {
    std::cin >> a[i];
    b[i] = a[i];
  }
  std::sort(b + 1, b + n + 1);
  int m = static_cast<int>(std::unique(b + 1, b + n + 1) - (b + 1));
  for (int i = 1; i <= n; ++i) {
    a[i] = static_cast<int>(std::lower_bound(b + 1, b + m + 1, a[i]) - b);
  }
  for (int i = 1; i <= q; ++i) {
    std::cin >> qu[i].l >> qu[i].r;
    qu[i].id = i;
  }
  std::sort(qu + 1, qu + q + 1, cmp);
  int L = 1, R = 0;
  for (int i = 1; i <= q; ++i) {
    int l = qu[i].l, r = qu[i].r;
    while (L > l) add(a[--L]);
    while (R < r) add(a[++R]);
    while (L < l) remove(a[L++]);
    while (R > r) remove(a[R--]);
    ans[qu[i].id] = k;
  }
  for (int i = 1; i <= q; ++i) std::cout << ans[i] << '\n';
  return 0;
}
