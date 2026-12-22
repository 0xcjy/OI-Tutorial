#include <algorithm>
#include <cmath>
#include <iostream>

constexpr int N = 100005, K = 325;
int n, q, b;
long long a[N], sum[K], tag[K];

void add(int l, int r, long long x) {
  while (l <= r) {
    int k = (l - 1) / b, end = std::min(n, (k + 1) * b);
    if (l == k * b + 1 && end <= r) {
      tag[k] += x;
      sum[k] += x * (end - l + 1);
      l = end + 1;
    } else {
      a[l] += x;
      sum[k] += x;
      ++l;
    }
  }
}

long long query(int l, int r) {
  long long ans = 0;
  while (l <= r) {
    int k = (l - 1) / b, end = std::min(n, (k + 1) * b);
    if (l == k * b + 1 && end <= r) {
      ans += sum[k];
      l = end + 1;
    } else {
      ans += a[l] + tag[k];
      ++l;
    }
  }
  return ans;
}

int main() {
  std::ios::sync_with_stdio(false);
  std::cin.tie(nullptr);
  std::cin >> n >> q;
  b = static_cast<int>(std::sqrt(n));
  for (int i = 1; i <= n; ++i) {
    std::cin >> a[i];
    sum[(i - 1) / b] += a[i];
  }
  while (q--) {
    int op, l, r;
    std::cin >> op >> l >> r;
    if (op == 1) {
      long long x;
      std::cin >> x;
      add(l, r, x);
    } else {
      std::cout << query(l, r) << '\n';
    }
  }
  return 0;
}
