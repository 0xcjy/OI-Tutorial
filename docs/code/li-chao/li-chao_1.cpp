#include<bits/stdc++.h>
using namespace std;
using ll = long long;

constexpr int X = 1000000;
constexpr int NODE = 4 * X + 5;

struct Line {
  ll k, b;
};

int q;
Line line[NODE];
bool has[NODE];

ll val(const Line &f, int x) {
  return f.k * x + f.b;
}

void ins(int p, int l, int r, Line g) {
  if (!has[p]) {
    line[p] = g;
    has[p] = true;
    return;
  }
  int m = (l + r) / 2;
  if (val(g, m) > val(line[p], m)) swap(g, line[p]);
  if (l == r) return;
  if (val(g, l) > val(line[p], l)) {
    ins(p * 2, l, m, g);
  } else if (val(g, r) > val(line[p], r)) {
    ins(p * 2 + 1, m + 1, r, g);
  }
}

void add(int p, int l, int r, int ql, int qr, Line g) {
  if (qr < l || r < ql) return;
  if (ql <= l && r <= qr) {
    ins(p, l, r, g);
    return;
  }
  int m = (l + r) / 2;
  if (ql <= m) add(p * 2, l, m, ql, qr, g);
  if (qr > m) add(p * 2 + 1, m + 1, r, ql, qr, g);
}

bool query(int p, int l, int r, int x, ll &ans) {
  bool ok = false;
  if (has[p]) {
    ans = val(line[p], x);
    ok = true;
  }
  if (l == r) return ok;
  int m = (l + r) / 2;
  ll z;
  bool child = x <= m ? query(p * 2, l, m, x, z)
                      : query(p * 2 + 1, m + 1, r, x, z);
  if (child && (!ok || z > ans)) ans = z;
  return ok || child;
}

int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  cin >> q;
  for (int i = 1; i <= q; ++i) {
    int op;
    cin >> op;
    if (op == 1) {
      int l, r;
      Line g;
      cin >> l >> r >> g.k >> g.b;
      add(1, 1, X, l, r, g);
    } else {
      int x;
      cin >> x;
      ll ans = 0;
      if (query(1, 1, X, x, ans)) cout << ans << '\n';
      else cout << "EMPTY\n";
    }
  }
  return 0;
}
