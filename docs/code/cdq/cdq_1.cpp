#include <algorithm>
#include <iostream>

constexpr int N = 100005, K = 200005;
struct Point {
  int x, y, z, cnt, sum;
  bool operator<(const Point &b) const {
    if (x != b.x) return x < b.x;
    if (y != b.y) return y < b.y;
    return z < b.z;
  }
} a[N], tmp[N];
int n, k, m, bit[K], ans[N];

void add(int z, int v) {
  for (; z <= k; z += z & -z) bit[z] += v;
}

int query(int z) {
  int s = 0;
  for (; z; z -= z & -z) s += bit[z];
  return s;
}

void cdq(int l, int r) {
  if (l >= r) return;
  int mid = (l + r) / 2;
  cdq(l, mid);
  cdq(mid + 1, r);
  int i = l, j = mid + 1, t = l;
  while (j <= r) {
    while (i <= mid && a[i].y <= a[j].y) {
      add(a[i].z, a[i].cnt);
      tmp[t++] = a[i++];
    }
    a[j].sum += query(a[j].z);
    tmp[t++] = a[j++];
  }
  for (int p = l; p < i; ++p) add(a[p].z, -a[p].cnt);
  while (i <= mid) tmp[t++] = a[i++];
  for (int p = l; p <= r; ++p) a[p] = tmp[p];
}

int main() {
  std::ios::sync_with_stdio(false);
  std::cin.tie(nullptr);
  std::cin >> n >> k;
  for (int i = 1; i <= n; ++i) {
    std::cin >> a[i].x >> a[i].y >> a[i].z;
  }
  std::sort(a + 1, a + n + 1);
  for (int i = 1; i <= n; ++i) {
    if (!m || a[m] < a[i]) a[++m] = a[i];
    ++a[m].cnt;
  }
  cdq(1, m);
  for (int i = 1; i <= m; ++i) {
    ans[a[i].sum + a[i].cnt - 1] += a[i].cnt;
  }
  for (int d = 0; d < n; ++d) std::cout << ans[d] << '\n';
  return 0;
}
