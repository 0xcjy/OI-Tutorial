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
  long long pre = 0;
  for (int i = 1; i <= n; ++i) {
    long long x;
    std::cin >> x;
    add(i, x - pre);
    pre = x;
  }
  while (q--) {
    int op;
    std::cin >> op;
    if (op == 1) {
      int l, r;
      long long v;
      std::cin >> l >> r >> v;
      add(l, v);
      if (r < n) add(r + 1, -v);
    } else {
      int x;
      std::cin >> x;
      std::cout << query(x) << '\n';
    }
  }
  return 0;
}
