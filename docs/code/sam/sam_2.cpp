#include <algorithm>
#include <iostream>

constexpr int N = 1000005, M = N * 2;
char s[N];
int ch[M][26], fa[M], len[M], cnt[M], ord[M], b[N];
int tot = 1, last = 1;

void extend(int c) {
  int p = last, u = ++tot;
  len[u] = len[p] + 1;
  cnt[u] = 1;  // 只给普通新点标记一次，克隆点保持为零
  while (p && !ch[p][c]) {
    ch[p][c] = u;
    p = fa[p];
  }
  if (!p) {
    fa[u] = 1;
  } else {
    int q = ch[p][c];
    if (len[p] + 1 == len[q]) {
      fa[u] = q;
    } else {
      int v = ++tot;
      len[v] = len[p] + 1;
      fa[v] = fa[q];
      for (int i = 0; i < 26; ++i) ch[v][i] = ch[q][i];
      while (p && ch[p][c] == q) {
        ch[p][c] = v;
        p = fa[p];
      }
      fa[q] = fa[u] = v;
    }
  }
  last = u;
}

int main() {
  std::ios::sync_with_stdio(false);
  std::cin >> s;
  int n = 0;
  while (s[n]) extend(s[n++] - 'a');
  for (int i = 1; i <= tot; ++i) ++b[len[i]];
  for (int i = 1; i <= n; ++i) b[i] += b[i - 1];
  for (int i = 1; i <= tot; ++i) ord[b[len[i]]--] = i;
  long long ans = 0;
  for (int i = tot; i >= 2; --i) {
    int u = ord[i];
    if (cnt[u] >= 2) ans = std::max(ans, 1LL * cnt[u] * len[u]);
    cnt[fa[u]] += cnt[u];
  }
  std::cout << ans << '\n';
  return 0;
}
