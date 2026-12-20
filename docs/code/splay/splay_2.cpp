#include <iostream>
#include <utility>

constexpr int N = 100005;
int n, m, root, ch[N][2], fa[N], sz[N], st[N];
bool rev[N];

void pull(int x) {
  sz[x] = sz[ch[x][0]] + 1 + sz[ch[x][1]];
}

int build(int l, int r, int p) {
  if (l > r) return 0;
  int x = (l + r) / 2;
  fa[x] = p;
  ch[x][0] = build(l, x - 1, x);
  ch[x][1] = build(x + 1, r, x);
  pull(x);
  return x;
}

void flip(int x) {
  if (!x) return;
  std::swap(ch[x][0], ch[x][1]);
  rev[x] = !rev[x];
}

void push(int x) {
  if (!rev[x]) return;
  flip(ch[x][0]);
  flip(ch[x][1]);
  rev[x] = false;
}

void rotate(int x) {
  int y = fa[x], z = fa[y];
  int d = (ch[y][1] == x), b = ch[x][d ^ 1];
  if (z) ch[z][ch[z][1] == y] = x;
  else root = x;
  fa[x] = z;
  ch[y][d] = b;
  if (b) fa[b] = y;
  ch[x][d ^ 1] = y;
  fa[y] = x;
  pull(y);
  pull(x);
}

// 只在 selectK 刚下放完整条路径后调用。
void splay(int x, int goal) {
  while (fa[x] != goal) {
    int y = fa[x], z = fa[y];
    if (z != goal) {
      bool same = (ch[y][1] == x) == (ch[z][1] == y);
      rotate(same ? y : x);
    }
    rotate(x);
  }
}

int selectK(int k, int goal) {
  int x = root;
  while (x) {
    push(x);
    int s = sz[ch[x][0]];
    if (k == s + 1) {
      splay(x, goal);
      return x;
    }
    if (k <= s) {
      x = ch[x][0];
    } else {
      k -= s + 1;
      x = ch[x][1];
    }
  }
  return 0;
}

void print() {
  int x = root, top = 0, used = 0;
  while (x || top) {
    while (x) {
      push(x);
      st[++top] = x;
      x = ch[x][0];
    }
    x = st[top--];
    if (x != 1 && x != n + 2) {
      if (used) std::cout << ' ';
      std::cout << x - 1;
      ++used;
    }
    x = ch[x][1];
  }
  std::cout << '\n';
}

int main() {
  std::ios::sync_with_stdio(false);
  std::cin.tie(nullptr);
  std::cin >> n >> m;
  root = build(1, n + 2, 0);
  while (m--) {
    int l, r;
    std::cin >> l >> r;
    int x = selectK(l, 0);
    int y = selectK(r + 2, x);
    flip(ch[y][0]);
  }
  print();
}
