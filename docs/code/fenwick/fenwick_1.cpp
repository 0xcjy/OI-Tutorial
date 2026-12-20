#include <iostream>

constexpr int N = 500005;
int n, q;
long long t[N];

int lowbit(int i) {
  unsigned u = static_cast<unsigned>(i);
  return static_cast<int>(u & -u);
}

void add(int i, long long v) {
  for (; i <= n; i += lowbit(i)) t[i] += v;
}

long long query(int i) {
  long long ans = 0;
  for (; i > 0; i -= lowbit(i)) ans += t[i];
  return ans;
}

int main() {
  std::ios::sync_with_stdio(false);
  std::cin.tie(nullptr);
  std::cin >> n >> q;
  for (int i = 1; i <= n; ++i) {
    long long x;
    std::cin >> x;
    add(i, x);
  }
  while (q--) {
    int op;
    std::cin >> op;
    if (op == 1) {
      int x;
      long long v;
      std::cin >> x >> v;
      add(x, v);
    } else {
      int l, r;
      std::cin >> l >> r;
      std::cout << query(r) - query(l - 1) << '\n';
    }
  }
  return 0;
}
