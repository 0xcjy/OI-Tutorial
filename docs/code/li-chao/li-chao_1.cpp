#include <algorithm>
#include <iostream>

constexpr int X = 1000000;
constexpr int NODE = 4 * X + 5;

struct Line {
  long long k, b;
};

int q;
Line line[NODE];
bool has[NODE];

long long val(const Line &f, int x) {
  return f.k * x + f.b;
}

void add_full(int p, int l, int r, Line g) {
  if (!has[p]) {
    line[p] = g;
    has[p] = true;
    return;
  }
  int m = (l + r) / 2;
  if (val(g, m) > val(line[p], m)) std::swap(g, line[p]);
  if (l == r) return;
  if (val(g, l) > val(line[p], l)) {
    add_full(p * 2, l, m, g);
  } else if (val(g, r) > val(line[p], r)) {
    add_full(p * 2 + 1, m + 1, r, g);
  }
}

void add_seg(int p, int l, int r, int ql, int qr, Line g) {
  if (qr < l || r < ql) return;
  if (ql <= l && r <= qr) {
    add_full(p, l, r, g);
    return;
  }
  int m = (l + r) / 2;
  if (ql <= m) add_seg(p * 2, l, m, ql, qr, g);
  if (qr > m) add_seg(p * 2 + 1, m + 1, r, ql, qr, g);
}

bool query(int p, int l, int r, int x, long long &ans) {
  bool ok = false;
  if (has[p]) {
    ans = val(line[p], x);
    ok = true;
  }
  if (l == r) return ok;
  int m = (l + r) / 2;
  long long z;
  bool child = x <= m ? query(p * 2, l, m, x, z)
                      : query(p * 2 + 1, m + 1, r, x, z);
  if (child && (!ok || z > ans)) ans = z;
  return ok || child;
}

int main() {
  std::ios::sync_with_stdio(false);
  std::cin.tie(nullptr);
  std::cin >> q;
  for (int i = 1; i <= q; ++i) {
    int op;
    std::cin >> op;
    if (op == 1) {
      int l, r;
      Line g;
      std::cin >> l >> r >> g.k >> g.b;
      add_seg(1, 1, X, l, r, g);
    } else {
      int x;
      std::cin >> x;
      long long ans = 0;
      if (query(1, 1, X, x, ans)) std::cout << ans << '\n';
      else std::cout << "EMPTY\n";
    }
  }
  return 0;
}
