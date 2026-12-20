#include <algorithm>
#include <iostream>

constexpr int N = 250005, M = N * 2;
char s[N], t[N];
int ch[M][26], fa[M], len[M];
int tot = 1, last = 1;

void extend(int c) {
  int p = last, u = ++tot;
  len[u] = len[p] + 1;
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
  std::cin >> s >> t;
  for (int i = 0; s[i]; ++i) extend(s[i] - 'a');
  int p = 1, l = 0, ans = 0;
  for (int i = 0; t[i]; ++i) {
    int c = t[i] - 'a';
    while (p != 1 && !ch[p][c]) {
      p = fa[p];
      l = len[p];
    }
    if (ch[p][c]) {
      p = ch[p][c];
      ++l;  // 实际匹配长度不一定等于 len[p]
    }
    ans = std::max(ans, l);
  }
  std::cout << ans << '\n';
  return 0;
}
