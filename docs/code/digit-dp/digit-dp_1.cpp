#include <iostream>

constexpr int N = 20, K = 101;
int k, a[N];
long long f[N][11][K];
bool vis[N][11][K];

long long dfs(int i, int p, int s, bool tight) {
  if (i == 0) return s == 0;
  if (!tight && vis[i][p][s]) return f[i][p][s];
  int hi = tight ? a[i] : 9;
  long long res = 0;
  for (int d = 0; d <= hi; ++d) {
    if (d == p) continue;
    int t = (p == 10 && d == 0) ? 10 : d;
    res += dfs(i - 1, t, (s + d) % k, tight && d == a[i]);
  }
  if (!tight) {
    vis[i][p][s] = true;
    f[i][p][s] = res;
  }
  return res;
}

long long count(long long x) {
  if (x < 0) return 0;
  int len = 0;
  do {
    a[++len] = x % 10;
    x /= 10;
  } while (x > 0);
  return dfs(len, 10, 0, true);
}

int main() {
  long long l, r;
  std::cin >> l >> r >> k;
  long long right = count(r);
  long long left = count(l - 1);
  std::cout << right - left << '\n';
  return 0;
}
