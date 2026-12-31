#include<bits/stdc++.h>
using namespace std;
using ll = long long;

constexpr int N = 100005, M = N * 2;
char s[N];
int ch[M][26], fa[M], len[M];
int tot = 1, last = 1;  // 1 是根，0 表示不存在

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
      int v = ++tot;  // 把 q 中较短的一段拆给 v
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
  cin >> s;
  for (int i = 0; s[i]; ++i) extend(s[i] - 'a');
  ll ans = 0;
  for (int i = 2; i <= tot; ++i) ans += len[i] - len[fa[i]];
  cout << ans << '\n';
  return 0;
}
