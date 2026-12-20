#include <iostream>

constexpr int N = 100005;
int a[N];

long long sum(int l, int r) {
  if (l > r) return 0;
  if (l == r) return a[l];
  int mid = l + (r - l) / 2;
  long long left = sum(l, mid);
  long long right = sum(mid + 1, r);
  return left + right;
}

int main() {
  std::ios::sync_with_stdio(false);
  std::cin.tie(nullptr);
  int n;
  if (!(std::cin >> n)) return 0;
  for (int i = 1; i <= n; ++i) std::cin >> a[i];
  std::cout << sum(1, n) << '\n';
}
