#include<bits/stdc++.h>
using namespace std;
using ull = unsigned long long;

constexpr int N = 100005;
int root, ch[N][2], sz[N];
bool rev[N];
ull pri[N];
mt19937_64 rng(random_device{}());

bool before(int u, int v) {
  return pri[u] < pri[v] || (pri[u] == pri[v] && u < v);
}

void pull(int u) {
  sz[u] = sz[ch[u][0]] + 1 + sz[ch[u][1]];
}

void flip(int u) {
  if (!u) return;
  swap(ch[u][0], ch[u][1]);
  rev[u] = !rev[u];
}

void push(int u) {
  if (!rev[u]) return;
  flip(ch[u][0]);
  flip(ch[u][1]);
  rev[u] = false;
}

void split(int u, int k, int &a, int &b) {
  if (!u) {
    a = b = 0;
    return;
  }
  push(u);
  int s = sz[ch[u][0]];
  if (k <= s) {
    b = u;
    split(ch[u][0], k, a, ch[u][0]);
  } else {
    a = u;
    split(ch[u][1], k - s - 1, ch[u][1], b);
  }
  pull(u);
}

int merge(int a, int b) {
  if (!a || !b) return a ? a : b;
  if (before(a, b)) {
    push(a);
    ch[a][1] = merge(ch[a][1], b);
    pull(a);
    return a;
  }
  push(b);
  ch[b][0] = merge(a, ch[b][0]);
  pull(b);
  return b;
}

int used;

void print(int u) {
  if (!u) return;
  push(u);
  print(ch[u][0]);
  if (used++) cout << ' ';
  cout << u;
  print(ch[u][1]);
}

int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  int n, m;
  cin >> n >> m;
  for (int i = 1; i <= n; ++i) {
    pri[i] = rng();
    sz[i] = 1;
    root = merge(root, i);
  }
  while (m--) {
    int l, r, a, b, c, t;
    cin >> l >> r;
    split(root, l - 1, a, t);
    split(t, r - l + 1, b, c);
    flip(b);
    root = merge(merge(a, b), c);
  }
  print(root);
  cout << '\n';
  return 0;
}
