#include <iostream>

constexpr int N = 1000005;
int n, k, a[N], q[N];

void run(bool mn) {
  int head = 0, tail = 0;
  for (int r = 1; r <= n; ++r) {
    while (head < tail && q[head] < r - k + 1) ++head;
    while (head < tail) {
      int v = a[q[tail - 1]];
      if (mn ? v < a[r] : v > a[r]) break;
      --tail;
    }
    q[tail++] = r;
    if (r >= k) std::cout << a[q[head]] << (r == n ? '\n' : ' ');
  }
}

int main() {
  std::ios::sync_with_stdio(false);
  std::cin.tie(nullptr);
  std::cin >> n >> k;
  for (int i = 1; i <= n; ++i) std::cin >> a[i];
  run(true);
  run(false);
  return 0;
}
