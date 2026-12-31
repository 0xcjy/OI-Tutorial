#include<bits/stdc++.h>
using namespace std;

constexpr int N = 1005;
int h[N], l[N], st[N];

int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  int n, m, ans = 0;
  cin >> n >> m;
  for (int i = 1; i <= n; ++i) {
    for (int j = 1; j <= m; ++j) {
      char c;
      cin >> c;
      h[j] = c == 'F' ? h[j] + 1 : 0;
    }
    int top = 0;
    for (int j = 1; j <= m; ++j) {
      while (top > 0 && h[st[top]] >= h[j]) --top;
      l[j] = top == 0 ? 0 : st[top];
      st[++top] = j;
    }
    top = 0;
    for (int j = m; j >= 1; --j) {
      while (top > 0 && h[st[top]] >= h[j]) --top;
      int r = top == 0 ? m + 1 : st[top];
      ans = max(ans, h[j] * (r - l[j] - 1));
      st[++top] = j;
    }
  }
  cout << 3 * ans << '\n';
  return 0;
}
