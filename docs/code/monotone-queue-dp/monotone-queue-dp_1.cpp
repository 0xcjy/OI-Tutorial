#include <iostream>

constexpr int N = 200005;
int q[N];
long long f[N];
bool ok[N];

int main() {
  std::ios::sync_with_stdio(false);
  std::cin.tie(nullptr);
  int n, l, r;
  std::cin >> n >> l >> r;
  ok[0] = true;
  f[0] = 0;
  int head = 0, tail = 0;
  for (int i = 1; i <= n; ++i) {
    long long a;
    std::cin >> a;
    while (head < tail && q[head] < i - r) ++head;
    int j = i - l;
    if (j >= 0 && ok[j]) {
      while (head < tail && f[q[tail - 1]] <= f[j]) --tail;
      q[tail++] = j;
    }
    if (head < tail) {
      ok[i] = true;
      f[i] = f[q[head]] + a;
    }
  }
  if (ok[n]) {
    std::cout << f[n] << '\n';
  } else {
    std::cout << "Impossible\n";
  }
  return 0;
}
