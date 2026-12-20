#include <iostream>

constexpr long N = 500005;
long a[N], b[N];

long long solve(long l, long r) {
  if (l == r) return 0;
  long mid = l + (r - l) / 2;
  long long ans = solve(l, mid);
  ans += solve(mid + 1, r);
  long i = l, j = mid + 1, k = l;
  while (i <= mid && j <= r) {
    if (a[i] <= a[j]) {
      b[k++] = a[i++];
    } else {
      ans += mid - i + 1;
      b[k++] = a[j++];
    }
  }
  while (i <= mid) b[k++] = a[i++];
  while (j <= r) b[k++] = a[j++];
  for (i = l; i <= r; ++i) a[i] = b[i];
  return ans;
}

int main() {
  std::ios::sync_with_stdio(false);
  std::cin.tie(nullptr);
  long n;
  if (!(std::cin >> n)) return 0;
  for (long i = 0; i < n; ++i) std::cin >> a[i];
  std::cout << solve(0, n - 1) << '\n';
}
