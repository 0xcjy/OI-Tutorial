#include <iostream>
#include <string>

constexpr int N = 200005;
int ch[N][26], fail[N], cnt[N], pos[N], q[N];
int tot, r;

int add(const std::string &s) {
  int u = 0;
  for (char x : s) {
    int c = x - 'a';
    if (!ch[u][c]) ch[u][c] = ++tot;
    u = ch[u][c];
  }
  return u;
}

void build() {
  for (int c = 0; c < 26; ++c) {
    if (ch[0][c]) q[r++] = ch[0][c];
  }
  for (int l = 0; l < r; ++l) {
    int u = q[l];
    for (int c = 0; c < 26; ++c) {
      int v = ch[u][c];
      if (v) {
        fail[v] = ch[fail[u]][c];
        q[r++] = v;
      } else {
        ch[u][c] = ch[fail[u]][c];
      }
    }
  }
}

int main() {
  std::ios::sync_with_stdio(false);
  std::cin.tie(nullptr);
  int n;
  std::string s;
  std::cin >> n;
  for (int i = 0; i < n; ++i) {
    std::cin >> s;
    pos[i] = add(s);
  }
  build();
  std::cin >> s;
  int u = 0;
  for (char x : s) {
    u = ch[u][x - 'a'];
    ++cnt[u];
  }
  for (int i = r - 1; i >= 0; --i) {
    int v = q[i];
    cnt[fail[v]] += cnt[v];
  }
  for (int i = 0; i < n; ++i) std::cout << cnt[pos[i]] << '\n';
  return 0;
}
