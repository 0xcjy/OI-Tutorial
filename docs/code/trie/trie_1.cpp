#include<bits/stdc++.h>
using namespace std;

constexpr int N = 200002;
int ch[N][26], cnt[N], fin[N], tot = 1;

void add(const string &s) {
  int u = 1;
  ++cnt[u];
  for (char c : s) {
    int k = c - 'a';
    if (ch[u][k] == 0) ch[u][k] = ++tot;
    u = ch[u][k];
    ++cnt[u];
  }
  ++fin[u];
}

int find(const string &s) {
  int u = 1;
  for (char c : s) {
    u = ch[u][c - 'a'];
    if (u == 0) return 0;
  }
  return u;
}

int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  int q;
  cin >> q;
  while (q--) {
    int op;
    string s;
    cin >> op >> s;
    if (op == 1) {
      add(s);
    } else {
      int u = find(s);
      cout << (op == 2 ? fin[u] : cnt[u]) << '\n';
    }
  }
}
